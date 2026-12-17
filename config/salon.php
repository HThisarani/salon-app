<?php

return [
    // Shown in emails and messages
    'name' => 'Glow Salon',

    // Opening hours (24h, app timezone)
    'open' => '09:00',
    'close' => '18:00',

    // Minutes between bookable start times
    'interval' => 30,

    // 0 = Sunday ... 6 = Saturday
    'closed_days' => [0],

    // How far ahead customers can book
    'max_days_ahead' => 60,

    // Optional WhatsApp messages through Twilio (leave the .env values empty to turn off)
    'whatsapp' => [
        'sid' => env('TWILIO_SID'),
        'token' => env('TWILIO_TOKEN'),
        'from' => env('TWILIO_WHATSAPP_FROM'), // e.g. +14155238886 (Twilio sandbox number)
    ],
];
