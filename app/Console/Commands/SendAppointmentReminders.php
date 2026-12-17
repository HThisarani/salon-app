<?php

namespace App\Console\Commands;

use App\Models\Appointment;
use App\Services\AppointmentNotifier;
use Illuminate\Console\Command;

class SendAppointmentReminders extends Command
{
    protected $signature = 'salon:send-reminders';

    protected $description = 'Send reminders for appointments starting within the next 24 hours';

    public function handle(AppointmentNotifier $notifier): int
    {
        $appointments = Appointment::with(['user', 'service', 'stylist'])
            ->whereIn('status', ['pending', 'confirmed'])
            ->whereNull('reminder_sent_at')
            ->where('starts_at', '>', now())
            ->where('starts_at', '<=', now()->addDay())
            // Skip bookings made in the last 2 hours: they just got a confirmation.
            ->where('created_at', '<=', now()->subHours(2))
            ->get();

        foreach ($appointments as $appointment) {
            $notifier->reminder($appointment);
            $appointment->update(['reminder_sent_at' => now()]);
        }

        $this->info("Sent {$appointments->count()} reminder(s).");

        return self::SUCCESS;
    }
}
