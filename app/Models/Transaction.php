<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Transaction extends Model
{
    protected $hidden = ['submission_key'];

    /** @use HasFactory<Factory<static>> */
    use HasFactory;

    protected $fillable = [
        'farmer_id',
        'submission_key',
        'buyer_id',
        'commodity_id',
        'quantity',
        'transaction_date',
        'notes',
        'status',
        'reported_at',
        'confirmed_at',
        'responded_by',
        'rejection_reason',
    ];

    protected $casts = [
        'quantity' => 'decimal:2',
        'transaction_date' => 'date',
        'reported_at' => 'datetime',
        'confirmed_at' => 'datetime',
    ];

    /**
     * Status constants.
     */
    public const STATUS_PENDING = 'pending';

    public const STATUS_CONFIRMED = 'confirmed';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_WITHDRAWN = 'withdrawn';

    /**
     * Get the farmer profile.
     *
     * @return BelongsTo<FarmerProfile, $this>
     */
    public function farmer(): BelongsTo
    {
        return $this->belongsTo(FarmerProfile::class, 'farmer_id');
    }

    /**
     * Get the buyer profile.
     *
     * @return BelongsTo<BuyerProfile, $this>
     */
    public function buyer(): BelongsTo
    {
        return $this->belongsTo(BuyerProfile::class, 'buyer_id');
    }

    /**
     * Get the commodity.
     *
     * @return BelongsTo<Commodity, $this>
     */
    public function commodity(): BelongsTo
    {
        return $this->belongsTo(Commodity::class);
    }

    /**
     * Get the user who responded (confirmed or rejected).
     *
     * @return BelongsTo<User, $this>
     */
    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responded_by');
    }

    /**
     * Get the review.
     *
     * @return HasOne<Review, $this>
     */
    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

    /**
     * Check if confirmed.
     */
    public function isConfirmed(): bool
    {
        return $this->status === self::STATUS_CONFIRMED;
    }

    /**
     * Check if can be reviewed.
     */
    public function canBeReviewed(): bool
    {
        return $this->isConfirmed() && ! $this->review;
    }

    /**
     * Check if pending.
     */
    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    /** @param array<string, mixed> $changes */
    public function transitionFromPending(array $changes): bool
    {
        return static::whereKey($this->getKey())
            ->where('status', self::STATUS_PENDING)
            ->update($changes) === 1;
    }
}
