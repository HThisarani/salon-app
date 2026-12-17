<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\Stylist;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Home', [
            'services' => Service::where('is_active', true)->orderBy('id')->take(3)->get(),
            'stylistCount' => Stylist::where('is_active', true)->count(),
        ]);
    }
}
