<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryItem extends Model
{
    public const CATEGORIES = [
        'Hair care',
        'Skin care',
        'Nail care',
        'Makeup',
        'Tools & equipment',
        'Consumables',
        'Other',
    ];

    protected $fillable = [
        'name',
        'sku',
        'category',
        'unit',
        'quantity',
        'reorder_level',
        'cost_price',
        'supplier',
        'notes',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'reorder_level' => 'integer',
        'cost_price' => 'decimal:2',
    ];

    public function movements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function isLow(): bool
    {
        return $this->quantity <= $this->reorder_level;
    }

    public function toPage(): array
    {
        return array_merge($this->toArray(), [
            'low' => $this->isLow(),
            'value' => round($this->quantity * (float) $this->cost_price, 2),
        ]);
    }
}
