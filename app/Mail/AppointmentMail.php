<?php

namespace App\Mail;

use App\Models\Appointment;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class AppointmentMail extends Mailable
{
    /** @param string $kind 'confirmation' or 'reminder' */
    public function __construct(public Appointment $appointment, public string $kind = 'confirmation') {}

    public function envelope(): Envelope
    {
        $salon = config('salon.name');

        return new Envelope(
            subject: $this->kind === 'reminder'
                ? "Reminder: your appointment at {$salon}"
                : "Your appointment is booked - {$salon}",
        );
    }

    public function content(): Content
    {
        return new Content(view: 'emails.appointment');
    }
}
