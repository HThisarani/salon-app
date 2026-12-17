<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Sends WhatsApp messages through the Twilio API.
 * Does nothing unless TWILIO_SID, TWILIO_TOKEN and TWILIO_WHATSAPP_FROM are set in .env.
 */
class WhatsAppService
{
    public function enabled(): bool
    {
        return filled(config('salon.whatsapp.sid'))
            && filled(config('salon.whatsapp.token'))
            && filled(config('salon.whatsapp.from'));
    }

    /** Turn 0771234567 / 94771234567 / +94 77 123 4567 into +94771234567 (Sri Lanka). */
    public function normalise(string $phone): ?string
    {
        $digits = preg_replace('/\D+/', '', $phone);

        if ($digits === '' || $digits === null) {
            return null;
        }

        if (str_starts_with($digits, '0')) {
            $digits = '94' . substr($digits, 1);
        } elseif (strlen($digits) === 9) {
            $digits = '94' . $digits;
        }

        return strlen($digits) >= 10 && strlen($digits) <= 15 ? '+' . $digits : null;
    }

    public function send(string $phone, string $message): bool
    {
        if (! $this->enabled()) {
            return false;
        }

        $to = $this->normalise($phone);

        if (! $to) {
            return false;
        }

        $sid = config('salon.whatsapp.sid');

        $response = Http::asForm()
            ->withBasicAuth($sid, config('salon.whatsapp.token'))
            ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                'From' => 'whatsapp:' . config('salon.whatsapp.from'),
                'To' => 'whatsapp:' . $to,
                'Body' => $message,
            ]);

        if ($response->failed()) {
            Log::warning('WhatsApp message failed', ['to' => $to, 'status' => $response->status(), 'body' => $response->body()]);

            return false;
        }

        return true;
    }
}
