<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\Stylist;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function services(): Response
    {
        return Inertia::render('Services', [
            'services' => Service::where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function stylists(): Response
    {
        return Inertia::render('Stylists', [
            'stylists' => Stylist::where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function about(): Response
    {
        $days = Carbon::getDays();

        return Inertia::render('About', [
            'open' => Carbon::createFromFormat('H:i', config('salon.open'))->format('g:i A'),
            'close' => Carbon::createFromFormat('H:i', config('salon.close'))->format('g:i A'),
            'closedDays' => collect(config('salon.closed_days', []))
                ->map(fn ($d) => $days[$d] ?? null)
                ->filter()
                ->values(),
        ]);
    }
}
