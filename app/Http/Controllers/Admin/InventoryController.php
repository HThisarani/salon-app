<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\InventoryItem;
use App\Models\StockMovement;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $category = $request->query('category', '');
        $low = $request->boolean('low');

        $items = InventoryItem::query()
            ->when($search !== '', fn($q) => $q->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")->orWhere('sku', 'like', "%{$search}%");
            }))
            ->when($category !== '', fn($q) => $q->where('category', $category))
            ->when($low, fn($q) => $q->whereColumn('quantity', '<=', 'reorder_level'))
            ->orderBy('name')
            ->get()
            ->map->toPage();

        $all = InventoryItem::all();

        return Inertia::render('Admin/Inventory', [
            'items' => $items,
            'categories' => InventoryItem::CATEGORIES,
            'filters' => ['search' => $search, 'category' => $category, 'low' => $low],
            'stats' => [
                'items' => $all->count(),
                'low' => $all->filter->isLow()->count(),
                'value' => number_format($all->sum(fn($i) => $i->quantity * (float) $i->cost_price), 2),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules() + [
            'quantity' => ['required', 'integer', 'min:0', 'max:1000000'],
        ]);

        DB::transaction(function () use ($data, $request) {
            $item = InventoryItem::create($data);

            if ($item->quantity > 0) {
                StockMovement::create([
                    'inventory_item_id' => $item->id,
                    'user_id' => $request->user()->id,
                    'type' => 'in',
                    'quantity' => $item->quantity,
                    'balance_after' => $item->quantity,
                    'note' => 'Opening stock',
                ]);
            }
        });

        return back()->with('success', 'Item added.');
    }

    public function update(Request $request, InventoryItem $item): RedirectResponse
    {
        $item->update($request->validate($this->rules($item->id)));

        return back()->with('success', 'Item updated.');
    }

    public function destroy(InventoryItem $item): RedirectResponse
    {
        $item->delete();

        return back()->with('success', 'Item deleted.');
    }

    /** Stock in (received) or stock out (used / sold / damaged). */
    public function adjust(Request $request, InventoryItem $item): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(['in', 'out'])],
            'quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($item, $data, $request) {
            $locked = InventoryItem::whereKey($item->id)->lockForUpdate()->firstOrFail();

            $new = $locked->quantity + ($data['type'] === 'in' ? $data['quantity'] : -$data['quantity']);

            if ($new < 0) {
                throw ValidationException::withMessages([
                    'quantity' => "Only {$locked->quantity} {$locked->unit} in stock.",
                ]);
            }

            $locked->update(['quantity' => $new]);

            StockMovement::create([
                'inventory_item_id' => $locked->id,
                'user_id' => $request->user()->id,
                'type' => $data['type'],
                'quantity' => $data['quantity'],
                'balance_after' => $new,
                'note' => $data['note'] ?? null,
            ]);
        });

        return back()->with('success', 'Stock updated.');
    }

    public function movements(): Response
    {
        $movements = StockMovement::with(['item', 'user'])
            ->latest()
            ->paginate(20)
            ->through(fn(StockMovement $m) => [
                'id' => $m->id,
                'item' => $m->item?->name,
                'unit' => $m->item?->unit,
                'type' => $m->type,
                'quantity' => $m->quantity,
                'balance_after' => $m->balance_after,
                'note' => $m->note,
                'by' => $m->user?->name,
                'when' => $m->created_at->format('d M Y, g:i A'),
            ]);

        return Inertia::render('Admin/InventoryLog', ['movements' => $movements]);
    }

    private function rules(?int $ignoreId = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:60', Rule::unique('inventory_items', 'sku')->ignore($ignoreId)],
            'category' => ['required', Rule::in(InventoryItem::CATEGORIES)],
            'unit' => ['required', 'string', 'max:20'],
            'reorder_level' => ['required', 'integer', 'min:0', 'max:1000000'],
            'cost_price' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'supplier' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
