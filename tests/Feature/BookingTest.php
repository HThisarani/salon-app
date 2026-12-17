<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Service;
use App\Models\Stylist;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    private function nextMonday(): string
    {
        return now()->next('Monday')->toDateString();
    }

    public function test_customer_can_book_a_free_slot(): void
    {
        $user = User::factory()->create();
        $service = Service::create(['name' => 'Haircut', 'duration_minutes' => 30, 'price' => 1500, 'is_active' => true]);
        $stylist = Stylist::create(['name' => 'Nadeesha', 'is_active' => true]);

        $this->actingAs($user)->post('/book', [
            'service_id' => $service->id,
            'stylist_id' => $stylist->id,
            'date' => $this->nextMonday(),
            'time' => '10:00',
        ])->assertRedirect(route('appointments.index'));

        $this->assertDatabaseCount('appointments', 1);
    }

    public function test_same_slot_cannot_be_booked_twice(): void
    {
        $user = User::factory()->create();
        $service = Service::create(['name' => 'Haircut', 'duration_minutes' => 30, 'price' => 1500, 'is_active' => true]);
        $stylist = Stylist::create(['name' => 'Nadeesha', 'is_active' => true]);

        $payload = [
            'service_id' => $service->id,
            'stylist_id' => $stylist->id,
            'date' => $this->nextMonday(),
            'time' => '10:00',
        ];

        $this->actingAs($user)->post('/book', $payload)->assertRedirect();
        $this->actingAs($user)->post('/book', $payload)->assertSessionHasErrors('time');

        $this->assertEquals(1, Appointment::count());
    }

    public function test_customers_cannot_open_admin_pages(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/admin')->assertForbidden();
    }
}
