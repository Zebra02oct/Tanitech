<?php

namespace App\Http\Controllers;

use App\Models\BuyerProfile;
use App\Models\Commodity;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display the home page.
     */
    public function index(): Response
    {
        $featuredCommodities = Commodity::active()
            ->withCount('buyerCommodities')
            ->orderBy('buyer_commodities_count', 'desc')
            ->limit(4)
            ->get();

        $stats = [
            'commodities' => Commodity::active()->count(),
            'buyers' => BuyerProfile::publiclyVisible()->count(),
        ];

        return Inertia::render('public/home', [
            'featuredCommodities' => $featuredCommodities,
            'stats' => $stats,
        ]);
    }
}
