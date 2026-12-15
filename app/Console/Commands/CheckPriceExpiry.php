<?php

namespace App\Console\Commands;

use App\Mail\PriceExpiryReminder;
use App\Models\BuyerProfile;
use App\Models\Price;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class CheckPriceExpiry extends Command
{
    protected $signature = 'prices:check-expiry {--dry-run : Show what would be notified without sending}';

    protected $description = 'Check for expiring prices and notify buyers';

    private const WARNING_DAYS = 25;

    public function handle(): int
    {
        $cutoff = now()->subDays(self::WARNING_DAYS);
        $activeGradesDue = fn ($grades) => $grades->where('is_active', true)
            ->whereHas('latestPrice', fn ($prices) => $prices->where('confirmed_at', '<=', $cutoff));
        $activeCommoditiesDue = fn ($commodities) => $commodities->where('is_active', true)
            ->whereHas('commodity', fn ($commodity) => $commodity->active())
            ->whereHas('grades', $activeGradesDue);

        $buyers = BuyerProfile::publiclyVisible()
            ->whereHas('user', fn ($user) => $user->whereNotNull('email_verified_at'))
            ->whereHas('buyerCommodities', $activeCommoditiesDue)
            ->with([
                'user:id,email',
                'buyerCommodities' => $activeCommoditiesDue,
                'buyerCommodities.grades' => $activeGradesDue,
                'buyerCommodities.grades.latestPrice',
            ])
            ->lazyById(100);

        $failures = 0;
        foreach ($buyers as $buyer) {
            $prices = $buyer->buyerCommodities
                ->flatMap(fn ($commodity) => $commodity->grades)
                ->pluck('latestPrice')
                ->filter();
            $expired = $prices->filter(fn (Price $price) => $price->isExpired())->count();
            $stale = $prices->count() - $expired;

            if ($this->option('dry-run')) {
                $this->line("Buyer #{$buyer->id}: {$stale} stale, {$expired} expired");

                continue;
            }

            try {
                Mail::to($buyer->user->email)->send(new PriceExpiryReminder($buyer, $stale, $expired));
            } catch (Throwable $exception) {
                $failures++;
                Log::error('Price expiry reminder failed', ['buyer_id' => $buyer->id, 'exception' => $exception]);
            }
        }

        return $failures > 0 ? self::FAILURE : self::SUCCESS;
    }
}
