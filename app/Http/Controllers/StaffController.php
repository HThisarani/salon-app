<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(Request $request): Response
    {
        $stylist = $request->user()->stylist;

        $date = $request->query('date');
        try {
            $date = $date ? Carbon::createFromFormat('Y-m-d', $date)->toDateString() : today()->toDateString();
        } catch (\Throwable $e) {
            $date = today()->toDateString();
        }

        $appointments = Appointment::with(['service', 'user'])
            ->where('stylist_id', $stylist->id)
            ->whereDate('starts_at', $date)
            ->orderBy('starts_at')
            ->get()
            ->map->toPage();

        return Inertia::render('Staff/Schedule', [
            'stylist' => $stylist->toPage(),
            'date' => $date,
            'appointments' => $appointments,
            'stats' => [
                'today' => Appointment::where('stylist_id', $stylist->id)
                    ->whereDate('starts_at', today())->where('status', '!=', 'cancelled')->count(),
                'upcoming' => Appointment::where('stylist_id', $stylist->id)
                    ->where('starts_at', '>', now())->whereIn('status', ['pending', 'confirmed'])->count(),
                'completed_month' => Appointment::where('stylist_id', $stylist->id)
                    ->where('status', 'completed')
                    ->whereBetween('starts_at', [now()->startOfMonth(), now()->endOfMonth()])->count(),
            ],
        ]);
    }

    public function update(Request $request, Appointment $appointment): RedirectResponse
    {
        abort_unless($appointment->stylist_id === $request->user()->stylist?->id, 403);

        $data = $request->validate([
            'status' => ['required', Rule::in(['confirmed', 'completed', 'cancelled'])],
        ]);

        $appointment->update($data);

        return back()->with('success', 'Appointment marked as ' . $data['status'] . '.');
    }
}
