<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Service;
use App\Models\Stylist;
use App\Services\AppointmentNotifier;
use App\Services\AvailabilityService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('Booking/Create', [
            'services' => Service::where('is_active', true)->orderBy('name')->get(),
            'stylists' => Stylist::where('is_active', true)->orderBy('name')->get(),
            'selectedService' => $request->integer('service') ?: null,
            'minDate' => today()->toDateString(),
            'maxDate' => today()->addDays((int) config('salon.max_days_ahead'))->toDateString(),
            'hours' => config('salon.open') . ' - ' . config('salon.close'),
        ]);
    }

    public function slots(Request $request, AvailabilityService $availability): JsonResponse
    {
        $data = $request->validate([
            'service_id' => ['required', 'exists:services,id'],
            'stylist_id' => ['required', 'exists:stylists,id'],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        $service = Service::where('is_active', true)->findOrFail($data['service_id']);
        $stylist = Stylist::where('is_active', true)->findOrFail($data['stylist_id']);

        return response()->json([
            'slots' => $availability->slots($stylist, $service, Carbon::createFromFormat('Y-m-d', $data['date'])),
        ]);
    }

    public function store(Request $request, AvailabilityService $availability, AppointmentNotifier $notifier): RedirectResponse
    {
        $maxDate = today()->addDays((int) config('salon.max_days_ahead'))->toDateString();

        $data = $request->validate([
            'service_id' => ['required', 'exists:services,id'],
            'stylist_id' => ['required', 'exists:stylists,id'],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today', 'before_or_equal:' . $maxDate],
            'time' => ['required', 'date_format:H:i'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^\+?[0-9 ]{9,15}$/'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $service = Service::where('is_active', true)->findOrFail($data['service_id']);
        $stylist = Stylist::where('is_active', true)->findOrFail($data['stylist_id']);
        $start = Carbon::createFromFormat('Y-m-d H:i', $data['date'] . ' ' . $data['time']);

        $appointment = DB::transaction(function () use ($availability, $stylist, $service, $start, $data, $request) {
            // Lock the stylist row so two people cannot take the same slot at once.
            Stylist::whereKey($stylist->id)->lockForUpdate()->first();

            if (! $availability->isAvailable($stylist, $service, $start)) {
                throw ValidationException::withMessages([
                    'time' => 'That time is no longer available. Please choose another.',
                ]);
            }

            return Appointment::create([
                'user_id' => $request->user()->id,
                'service_id' => $service->id,
                'stylist_id' => $stylist->id,
                'starts_at' => $start,
                'ends_at' => $start->copy()->addMinutes($service->duration_minutes),
                'price' => $service->price,
                'status' => 'pending',
                'notes' => $data['notes'] ?? null,
            ]);
        });

        // Remember the phone number for WhatsApp reminders.
        if (! empty($data['phone'])) {
            $request->user()->update(['phone' => $data['phone']]);
        }

        // Booking confirmation by email (and WhatsApp when it is set up).
        $notifier->confirmation($appointment->load(['user', 'service', 'stylist']));

        return redirect()->route('appointments.index')
            ->with('success', 'Appointment booked successfully. A confirmation was sent to you.');
    }
}
