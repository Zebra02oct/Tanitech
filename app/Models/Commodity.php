<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Commodity extends Model
{
    /** @use HasFactory<Factory<static>> */
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'unit',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Boot the model.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($commodity) {
            if (empty($commodity->slug)) {
                $commodity->slug = Str::slug($commodity->name);
            }
        });
    }

    /**
     * Get the buyer commodities for this commodity.
     *
     * @return HasMany<BuyerCommodity, $this>
     */
    public function buyerCommodities(): HasMany
    {
        return $this->hasMany(BuyerCommodity::class);
    }

    /**
     * Scope a query to only include active commodities.
     *
     * @param  Builder<Commodity>  $query
     * @return Builder<Commodity>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Get active commodities with buyer count.
     *
     * @return Collection<int, Commodity>
     */
    public static function getActiveWithBuyerCount(): Collection
    {
        return static::active()
            ->withCount('buyerCommodities')
            ->orderBy('name')
            ->get();
    }
}
