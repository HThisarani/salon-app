<?php

namespace App\Services;

use App\Mail\AppointmentMail;
use App\Models\Appointment;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class AppointmentNotifier
{
    public function __construct(private WhatsAppService $whatsapp) {}

    /** Sent right after the customer books. */
    public function confirmation(Appointment $appointment): void
    {
        $this->send($appointment, 'confirmation');
    }

    /** Sent shortly before the appointment. */
    public function reminder(Appointment $appointment): void
    {
        $this->send($appointment, 'reminder');
    }

    private function send(Appointment $appointment, string $kind): void
    {
        $appointment->loadMissing(['user', 'service', 'stylist']);
        $user = $appointment->user;

        // A failed email or WhatsApp must never break the booking, so errors are only logged.
        try {
            if ($user?->email) {
                Mail::to($user->email)->send(new AppointmentMail($appointment, $kind));
            }
        } catch (\Throwable $e) {
            Log::warning('Appointment email failed: ' . $e->getMessage());
        }

        try {
            if ($user?->phone && $this->whatsapp->enabled()) {
                $this->whatsapp->send($user->phone, $this->text($appointment, $kind));
            }
        } catch (\Throwable $e) {
            Log::warning('Appointment WhatsApp failed: ' . $e->getMessage());
        }
    }

    private function text(Appointment $a, string $kind): string
    {
        $salon = config('salon.name');
        $when = $a->starts_at->format('l, d F Y') . ' at ' . $a->starts_at->format('g:i A');

        return $kind === 'reminder'
            ? "Hi {$a->user->name}, this is a reminder of your {$a->service->name} appointment with {$a->stylist->name} at {$salon} on {$when}. See you soon!"
            : "Hi {$a->user->name}, your {$a->service->name} appointment with {$a->stylist->name} at {$salon} is booked for {$when}. Thank you!";
    }
}
