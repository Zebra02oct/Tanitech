<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\BuyerProfile;
use App\Models\Commodity;
use App\Models\Favorite;
use App\Models\Price;
use App\Models\Review;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BuyerController extends Controller
{
    /**
     * Display a listing of buyers.
     */
    public function index(Request $request): Response
    {
        $commodityId = $request->integer('commodity');
        $query = BuyerProfile::publiclyVisible()
            ->select(['id', 'business_name', 'village', 'district', 'regency', 'verification_status'])
            ->with([
                'service',
                'buyerCommodities' => fn ($commodities) => $commodities
                    ->where('is_active', true)
                    ->when($commodityId > 0, fn ($offers) => $offers->where('commodity_id', $commodityId))
                    ->whereHas('commodity', fn ($commodity) => $commodity->active()),
                'buyerCommodities.commodity',
                'buyerCommodities.grades' => fn ($grades) => $grades->where('is_active', true),
                'buyerCommodities.grades.latestPrice' => fn ($prices) => $prices
                    ->where('confirmed_at', '>=', now()->subDays(Price::EXPIRATION_DAYS)),
            ]);

        // Filter by verified_only
        if ($request->get('verified_only') === '1') {
            $query->where('verification_status', 'approved');
        }

        // Filter by commodity
        if ($commodityId > 0) {
            $query->whereHas('buyerCommodities', function ($q) use ($commodityId) {
                $q->where('commodity_id', $commodityId)
                    ->whereHas('commodity', fn ($commodity) => $commodity->active())
                    ->where('is_active', true);
            });
        }

        // Filter by location
        if ($request->filled('regency')) {
            $query->where('regency', $request->string('regency')->value());
        }

        if ($request->filled('district')) {
            $query->where('district', $request->string('district')->value());
        }

        // Sorting options
        $sortBy = $request->get('sort', 'created_at');
        $sortDir = $request->get('direction') === 'asc' ? 'asc' : 'desc';

        switch ($sortBy) {
            case 'rating':
                $query->orderByDesc(Review::query()
                    ->selectRaw('avg(reviews.overall_rating)')
                    ->join('transactions', 'transactions.id', '=', 'reviews.transaction_id')
                    ->whereColumn('transactions.buyer_id', 'buyer_profiles.id')
                    ->where('transactions.status', Transaction::STATUS_CONFIRMED));
                break;
            case 'price_low':
            case 'price_high':
            case 'recent':
                $prices = Price::query()
                    ->join('grades', 'grades.id', '=', 'prices.grade_id')
                    ->join('buyer_commodities', 'buyer_commodities.id', '=', 'grades.buyer_commodity_id')
                    ->join('commodities', 'commodities.id', '=', 'buyer_commodities.commodity_id')
                    ->whereColumn('buyer_commodities.buyer_profile_id', 'buyer_profiles.id')
                    ->where('buyer_commodities.is_active', true)
                    ->where('commodities.is_active', true)
                    ->where('grades.is_active', true)
                    ->when($commodityId > 0, fn ($prices) => $prices->where('commodities.id', $commodityId));

                if ($sortBy === 'recent') {
                    $query->orderByDesc($prices->selectRaw('max(prices.confirmed_at)'));
                    break;
                }

                $prices->where('prices.confirmed_at', '>=', now()->subDays(Price::EXPIRATION_DAYS))
                    ->where('prices.id', DB::table('prices as latest')
                        ->select('latest.id')
                        ->whereColumn('latest.grade_id', 'prices.grade_id')
                        ->orderByDesc('latest.confirmed_at')
                        ->orderByDesc('latest.id')
                        ->limit(1));

                $query->addSelect(['catalog_price' => $prices->selectRaw('min(prices.price)')])
                    ->orderByRaw('CASE WHEN catalog_price IS NULL THEN 1 ELSE 0 END')
                    ->orderBy('catalog_price', $sortBy === 'price_low' ? 'asc' : 'desc');
                break;
            case 'pickup':
                $query->whereHas('service', function ($q) {
                    $q->where('pickup_available', true);
                })->orderBy('created_at', 'desc');
                break;
            case 'verified':
                $query->orderByRaw("CASE verification_status WHEN 'approved' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END");
                break;
            default:
                $query->orderBy('created_at', $sortDir);
                break;
        }

        $buyers = $query->orderByDesc('id')->paginate(12)->withQueryString();

        $commodities = Commodity::active()->orderBy('name')->get();

        return Inertia::render('public/buyers/index', [
            'buyers' => $buyers,
            'commodities' => $commodities,
            'filters' => $request->only(['commodity', 'regency', 'district', 'sort', 'direction', 'verified_only']),
        ]);
    }

    /**
     * Display a specific buyer.
     */
    public function show(BuyerProfile $buyer): Response
    {
        $buyer = BuyerProfile::publiclyVisible()->whereKey($buyer->id)->firstOrFail();

        $buyer->load([
            'service',
            'buyerCommodities' => fn ($commodities) => $commodities
                ->where('is_active', true)
                ->whereHas('commodity', fn ($commodity) => $commodity->active()),
            'buyerCommodities.commodity',
            'buyerCommodities.grades' => fn ($grades) => $grades->where('is_active', true),
            'buyerCommodities.grades.latestPrice',
        ]);

        // Transform buyer data with price expiry info
        $buyerData = [
            'id' => $buyer->id,
            'business_name' => $buyer->business_name,
            'description' => $buyer->description,
            'phone' => $buyer->phone,
            'village' => $buyer->village,
            'district' => $buyer->district,
            'regency' => $buyer->regency,
            'province' => $buyer->province,
            'verification_status' => $buyer->verification_status,
            'verified_at' => $buyer->verified_at?->toIso8601String(),
            'is_active' => $buyer->is_active,
            'buyer_commodities' => $buyer->buyerCommodities->toBase()->map(function ($bc) {
                return [
                    'commodity' => [
                        'id' => $bc->commodity->id,
                        'name' => $bc->commodity->name,
                        'unit' => $bc->commodity->unit,
                    ],
                    'grades' => $bc->grades->toBase()->map(function ($grade) {
                        $price = $grade->latestPrice;

                        return [
                            'id' => $grade->id,
                            'name' => $grade->name,
                            'description' => $grade->description,
                            'is_active' => $grade->is_active,
                            'latest_price' => $price ? [
                                'price' => (float) $price->price,
                                'unit' => $price->unit,
                                'confirmed_at' => $price->confirmed_at->toIso8601String(),
                                'days_since_confirm' => $price->confirmed_at->diffInDays(now()),
                                'is_expired' => $price->isExpired(),
                            ] : null,
                        ];
                    }),
                ];
            }),
            'service' => $buyer->service ? [
                'pickup_available' => $buyer->service->pickup_available,
                'weighing_available' => $buyer->service->weighing_available,
                'payment_method' => $buyer->service->payment_method,
                'minimum_quantity' => $buyer->service->minimum_quantity,
                'pickup_minimum_quantity' => $buyer->service->pickup_minimum_quantity,
                'pickup_notes' => $buyer->service->pickup_notes,
            ] : null,
        ];

        // Calculate average ratings
        $reviews = $buyer->transactions()
            ->where('status', 'confirmed')
            ->with('review')
            ->get()
            ->pluck('review')
            ->filter();

        $avgRatings = $reviews->isNotEmpty() ? [
            'price_rating' => round($reviews->avg('price_rating'), 1),
            'weighing_rating' => round($reviews->avg('weighing_rating'), 1),
            'payment_rating' => round($reviews->avg('payment_rating'), 1),
            'service_rating' => round($reviews->avg('service_rating'), 1),
            'overall_rating' => round($reviews->avg('overall_rating'), 1),
        ] : null;

        $verifiedTransactions = $buyer->transactions()
            ->where('status', 'confirmed')
            ->count();

        // Get recent reviews
        $recentReviews = $buyer->transactions()
            ->where('status', 'confirmed')
            ->with(['review', 'farmer.user'])
            ->get()
            ->pluck('review')
            ->filter()
            ->sortByDesc('created_at')
            ->take(5)
            ->values()
            ->map(function ($review) {
                return [
                    'id' => $review->id,
                    'price_rating' => $review->price_rating,
                    'weighing_rating' => $review->weighing_rating,
                    'payment_rating' => $review->payment_rating,
                    'service_rating' => $review->service_rating,
                    'overall_rating' => $review->overall_rating,
                    'comment' => $review->comment,
                    'created_at' => $review->created_at->toIso8601String(),
                    'farmer' => [
                        'user' => [
                            'name' => $review->transaction->farmer->user->name,
                        ],
                    ],
                ];
            });

        // Check if buyer is favorited by current user
        $isFavorite = false;
        if (auth()->check()) {
            $user = auth()->user();
            if ($user->farmerProfile) {
                $isFavorite = Favorite::where('farmer_id', $user->farmerProfile->id)
                    ->where('buyer_id', $buyer->id)
                    ->exists();
            }
        }

        return Inertia::render('public/buyers/show', [
            'buyer' => $buyerData,
            'avgRatings' => $avgRatings,
            'verifiedTransactions' => $verifiedTransactions,
            'isFavorite' => $isFavorite,
            'recentReviews' => $recentReviews,
        ]);
    }
}
