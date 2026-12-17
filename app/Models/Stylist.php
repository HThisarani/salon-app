<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stylist extends Model
{
    protected $fillable = [
        'name',
        'specialty',
        'experience_years',
        'phone',
        'photo_url',
        'bio',
        'working_days',
        'work_start',
        'work_end',
        'is_active',
        'user_id',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'working_days' => 'array',
    ];

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Days this beautician works. 0 = Sunday ... 6 = Saturday. Defaults to Monday-Saturday. */
    public function workingDays(): array
    {
        $days = $this->working_days;

        return is_array($days) && count($days) > 0
            ? array_map('intval', $days)
            : [1, 2, 3, 4, 5, 6];
    }

    /** Shape used by the React pages. */
    public function toPage(): array
    {
        return array_merge($this->toArray(), [
            'working_days' => $this->workingDays(),
            'account_email' => $this->user?->email,
        ]);
    }
}
