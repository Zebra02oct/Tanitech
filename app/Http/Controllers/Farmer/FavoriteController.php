<?php

namespace App\Http\Controllers\Farmer;

use App\Http\Controllers\Controller;
use App\Models\BuyerProfile;
use App\Models\Favorite;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class FavoriteController extends Controller
{
    /**
     * Display the farmer's favorites.
     */
    public function index(): Response
    {
        $user = auth()->user();
        $farmer = $user->farmerProfile;
        abort_unless($farmer !== null, 403);

        $favorites = Favorite::where('farmer_id', $farmer->id)
            ->with('buyer:id,business_name')
            ->orderBy('created_at', 'desc')
            ->paginate(12);

        return Inertia::render('farmer/favorites', [
            'favorites' => $favorites,
        ]);
    }

    /**
     * Add a buyer to favorites.
     */
    public function store(BuyerProfile $buyer): RedirectResponse
    {
        $user = auth()->user();
        $farmer = $user->farmerProfile;
        abort_unless($farmer !== null, 403);
        abort_unless(BuyerProfile::publiclyVisible()->whereKey($buyer->id)->exists(), 404);

        Favorite::firstOrCreate([
            'farmer_id' => $farmer->id,
            'buyer_id' => $buyer->id,
        ]);

        return back()->with('success', 'Pembeli ditambahkan ke favorit.');
    }

    /**
     * Remove a buyer from favorites.
     */
    public function destroy(BuyerProfile $buyer): RedirectResponse
    {
        $user = auth()->user();
        $farmer = $user->farmerProfile;
        abort_unless($farmer !== null, 403);

        Favorite::where('farmer_id', $farmer->id)
            ->where('buyer_id', $buyer->id)
            ->delete();

        return back()->with('success', 'Pembeli dihapus dari favorit.');
    }
}
