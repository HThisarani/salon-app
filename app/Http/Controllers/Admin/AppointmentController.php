<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status');
        $date = $request->query('date');

        $appointments = Appointment::with(['service', 'stylist', 'user'])
            ->when($status && in_array($status, Appointment::STATUSES, true), fn ($q) => $q->where('status', $status))
            ->when($date, fn ($q) => $q->whereDate('starts_at', $date))
            ->orderByDesc('starts_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Appointment $a) => $a->toPage());

        return Inertia::render('Admin/Appointments', [
            'appointments' => $appointments,
            'filters' => ['status' => $status ?? '', 'date' => $date ?? ''],
            'statuses' => Appointment::STATUSES,
        ]);
    }

    public function update(Request $request, Appointment $appointment): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Appointment::STATUSES)],
        ]);

        $appointment->update($data);

        return back()->with('success', 'Appointment status updated.');
    }
}
