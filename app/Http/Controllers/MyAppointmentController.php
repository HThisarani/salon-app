<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MyAppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        $appointments = $request->user()->appointments()
            ->with(['service', 'stylist'])
            ->orderByDesc('starts_at')
            ->get()
            ->map->toPage();

        return Inertia::render('Appointments/Index', ['appointments' => $appointments]);
    }

    public function cancel(Request $request, Appointment $appointment): RedirectResponse
    {
        abort_unless($appointment->user_id === $request->user()->id, 403);

        if (! in_array($appointment->status, ['pending', 'confirmed'], true) || $appointment->starts_at->isPast()) {
            return back()->with('error', 'This appointment can no longer be cancelled.');
        }

        $appointment->update(['status' => 'cancelled']);

        return back()->with('success', 'Appointment cancelled.');
    }
}
