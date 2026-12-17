<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\InventoryItem;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $today = Appointment::with(['service', 'stylist', 'user'])
            ->whereDate('starts_at', today())
            ->where('status', '!=', 'cancelled')
            ->orderBy('starts_at')
            ->get()
            ->map->toPage();

        $lowStock = InventoryItem::whereColumn('quantity', '<=', 'reorder_level')
            ->orderBy('quantity')
            ->get(['id', 'name', 'unit', 'quantity', 'reorder_level']);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'today' => $today->count(),
                'pending' => Appointment::where('status', 'pending')->count(),
                'customers' => User::where('role', 'customer')->count(),
                'revenue' => number_format((float) Appointment::where('status', 'completed')->sum('price'), 2),
            ],
            'today' => $today,
            'lowStock' => $lowStock,
        ]);
    }
}
