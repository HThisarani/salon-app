<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Appointment extends Model
{
    public const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

    protected $fillable = [
        'user_id',
        'service_id',
        'stylist_id',
        'starts_at',
        'ends_at',
        'price',
        'status',
        'reminder_sent_at',
        'notes',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'reminder_sent_at' => 'datetime',
        'price' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function stylist(): BelongsTo
    {
        return $this->belongsTo(Stylist::class);
    }

    /** Shape used by the React pages (formatted in the app timezone). */
    public function toPage(): array
    {
        return [
            'id' => $this->id,
            'service' => $this->service?->name,
            'stylist' => $this->stylist?->name,
            'customer' => $this->user?->name,
            'customer_email' => $this->user?->email,
            'date' => $this->starts_at->format('D, d M Y'),
            'time' => $this->starts_at->format('g:i A') . ' - ' . $this->ends_at->format('g:i A'),
            'price' => number_format((float) $this->price, 2),
            'status' => $this->status,
            'notes' => $this->notes,
            'can_cancel' => in_array($this->status, ['pending', 'confirmed'], true)
                && $this->starts_at->isFuture(),
        ];
    }
}
