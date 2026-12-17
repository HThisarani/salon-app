<?php

use App\Http\Controllers\Admin\AppointmentController as AdminAppointmentController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\InventoryController as AdminInventoryController;
use App\Http\Controllers\Admin\ServiceController as AdminServiceController;
use App\Http\Controllers\Admin\StylistController as AdminStylistController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MyAppointmentController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StaffController;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\EnsureUserIsStylist;
use Illuminate\Support\Facades\Route;

// Public pages
Route::get('/', HomeController::class)->name('home');
Route::get('/services', [PageController::class, 'services'])->name('public.services');
Route::get('/stylists', [PageController::class, 'stylists'])->name('public.stylists');
Route::get('/about', [PageController::class, 'about'])->name('public.about');

Route::middleware('auth')->group(function () {
    // Breeze redirects here after login: send people to the right place.
    Route::get('/dashboard', function () {
        $user = auth()->user();

        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        if ($user->isStylist()) {
            return redirect()->route('staff.dashboard');
        }

        return redirect()->route('appointments.index');
    })->name('dashboard');

    // Customer
    Route::get('/book', [BookingController::class, 'create'])->name('booking.create');
    Route::get('/book/slots', [BookingController::class, 'slots'])->name('booking.slots');
    Route::post('/book', [BookingController::class, 'store'])->name('booking.store');

    Route::get('/my-appointments', [MyAppointmentController::class, 'index'])->name('appointments.index');
    Route::patch('/my-appointments/{appointment}/cancel', [MyAppointmentController::class, 'cancel'])->name('appointments.cancel');

    // Profile (from Breeze)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Beautician portal
Route::middleware(['auth', EnsureUserIsStylist::class])->prefix('staff')->name('staff.')->group(function () {
    Route::get('/', [StaffController::class, 'index'])->name('dashboard');
    Route::patch('/appointments/{appointment}', [StaffController::class, 'update'])->name('appointments.update');
});

// Admin
Route::middleware(['auth', EnsureUserIsAdmin::class])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', AdminDashboardController::class)->name('dashboard');

    Route::get('/services', [AdminServiceController::class, 'index'])->name('services.index');
    Route::post('/services', [AdminServiceController::class, 'store'])->name('services.store');
    Route::put('/services/{service}', [AdminServiceController::class, 'update'])->name('services.update');
    Route::delete('/services/{service}', [AdminServiceController::class, 'destroy'])->name('services.destroy');

    Route::get('/stylists', [AdminStylistController::class, 'index'])->name('stylists.index');
    Route::post('/stylists', [AdminStylistController::class, 'store'])->name('stylists.store');
    Route::put('/stylists/{stylist}', [AdminStylistController::class, 'update'])->name('stylists.update');
    Route::delete('/stylists/{stylist}', [AdminStylistController::class, 'destroy'])->name('stylists.destroy');

    Route::get('/appointments', [AdminAppointmentController::class, 'index'])->name('appointments.index');
    Route::patch('/appointments/{appointment}', [AdminAppointmentController::class, 'update'])->name('appointments.update');

    // Salon items (inventory)
    Route::get('/inventory', [AdminInventoryController::class, 'index'])->name('inventory.index');
    Route::get('/inventory/log', [AdminInventoryController::class, 'movements'])->name('inventory.log');
    Route::post('/inventory', [AdminInventoryController::class, 'store'])->name('inventory.store');
    Route::put('/inventory/{item}', [AdminInventoryController::class, 'update'])->name('inventory.update');
    Route::post('/inventory/{item}/adjust', [AdminInventoryController::class, 'adjust'])->name('inventory.adjust');
    Route::delete('/inventory/{item}', [AdminInventoryController::class, 'destroy'])->name('inventory.destroy');
});

require __DIR__ . '/auth.php';
