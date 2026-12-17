<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Service;
use App\Models\Stylist;
use Carbon\Carbon;

class AvailabilityService
{
    /**
     * Free start times for a stylist + service on a given date.
     * Respects the salon's closed days and the stylist's own working days / hours.
     *
     * @return array<int, array{time: string, label: string}>
     */
    public function slots(Stylist $stylist, Service $service, Carbon $date): array
    {
        $day = $date->copy()->startOfDay();

        if (in_array($day->dayOfWeek, config('salon.closed_days', []), true)) {
            return [];
        }

        if (! in_array($day->dayOfWeek, $stylist->workingDays(), true)) {
            return [];
        }

        [$openH, $openM] = array_map('intval', explode(':', $stylist->work_start ?: config('salon.open')));
        [$closeH, $closeM] = array_map('intval', explode(':', $stylist->work_end ?: config('salon.close')));

        $open = $day->copy()->setTime($openH, $openM);
        $close = $day->copy()->setTime($closeH, $closeM);
        $step = max(5, (int) config('salon.interval', 30));
        $duration = (int) $service->duration_minutes;

        $existing = Appointment::query()
            ->where('stylist_id', $stylist->id)
            ->where('status', '!=', 'cancelled')
            ->where('starts_at', '<', $close)
            ->where('ends_at', '>', $open)
            ->get(['starts_at', 'ends_at']);

        $slots = [];

        for ($start = $open->copy();; $start = $start->copy()->addMinutes($step)) {
            $end = $start->copy()->addMinutes($duration);

            if ($end->gt($close)) {
                break;
            }

            if ($start->lte(now())) {
                continue;
            }

            $clash = $existing->contains(
                fn($a) => $a->starts_at->lt($end) && $a->ends_at->gt($start)
            );

            if (! $clash) {
                $slots[] = [
                    'time' => $start->format('H:i'),
                    'label' => $start->format('g:i A'),
                ];
            }
        }

        return $slots;
    }

    public function isAvailable(Stylist $stylist, Service $service, Carbon $start): bool
    {
        return collect($this->slots($stylist, $service, $start))
            ->contains('time', $start->format('H:i'));
    }
}
