<?php

namespace Database\Seeders;

use App\Models\InventoryItem;
use App\Models\Service;
use App\Models\Stylist;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@salon.test'],
            ['name' => 'Salon Admin', 'password' => Hash::make('password'), 'role' => 'admin']
        );

        User::updateOrCreate(
            ['email' => 'customer@salon.test'],
            ['name' => 'Test Customer', 'password' => Hash::make('password'), 'role' => 'customer']
        );

        // Sample services - change names and prices in the admin panel.
        $services = [
            ['Haircut', 'Wash, cut and style.', 30, 1500],
            ['Hair Colouring', 'Full colour with wash and style.', 120, 6500],
            ['Facial', 'Cleansing facial treatment.', 60, 3500],
            ['Manicure', 'Nail shaping, care and polish.', 45, 2000],
            ['Bridal Makeup', 'Bridal makeup with trial consultation.', 120, 15000],
        ];

        foreach ($services as [$name, $description, $duration, $price]) {
            Service::firstOrCreate(
                ['name' => $name],
                ['description' => $description, 'duration_minutes' => $duration, 'price' => $price, 'is_active' => true]
            );
        }

        // Sample beauticians.
        $stylists = [
            ['Nadeesha', 'Hair stylist & colourist', 6, 'Loves creative colour and modern cuts.', [1, 2, 3, 4, 5, 6]],
            ['Isuri', 'Makeup & bridal artist', 4, 'Specialises in bridal and party makeup.', [2, 3, 4, 5, 6]],
            ['Tharindu', 'Barber & hair stylist', 8, 'Classic and modern cuts for everyone.', [1, 2, 3, 4, 5]],
        ];

        foreach ($stylists as [$name, $specialty, $years, $bio, $days]) {
            Stylist::updateOrCreate(
                ['name' => $name],
                ['specialty' => $specialty, 'experience_years' => $years, 'bio' => $bio, 'working_days' => $days, 'is_active' => true]
            );
        }

        // A sample beautician login linked to Nadeesha.
        $nadeesha = Stylist::where('name', 'Nadeesha')->first();

        if ($nadeesha && ! $nadeesha->user_id) {
            $user = User::updateOrCreate(
                ['email' => 'stylist@salon.test'],
                ['name' => 'Nadeesha', 'password' => Hash::make('password'), 'role' => 'stylist']
            );
            $nadeesha->update(['user_id' => $user->id]);
        }

        // Sample salon items - edit or delete them in the admin panel.
        $items = [
            ['Shampoo 1L', 'Hair care', 'bottle', 12, 5, 1800],
            ['Hair colour tube', 'Hair care', 'tube', 3, 6, 950],
            ['Face cream 250ml', 'Skin care', 'jar', 8, 3, 2400],
            ['Nail polish', 'Nail care', 'bottle', 20, 8, 450],
            ['Disposable gloves', 'Consumables', 'box', 4, 5, 700],
            ['Hair dryer', 'Tools & equipment', 'pcs', 3, 1, 12000],
        ];

        foreach ($items as [$name, $category, $unit, $qty, $reorder, $cost]) {
            InventoryItem::firstOrCreate(
                ['name' => $name],
                ['category' => $category, 'unit' => $unit, 'quantity' => $qty, 'reorder_level' => $reorder, 'cost_price' => $cost]
            );
        }
    }
}
