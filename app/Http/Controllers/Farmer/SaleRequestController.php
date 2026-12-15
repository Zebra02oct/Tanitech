<?php

namespace App\Http\Controllers\Farmer;

use App\Http\Controllers\Controller;
use App\Models\BuyerProfile;
use App\Models\SaleRequest;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class SaleRequestController extends Controller
{
    /**
     * Store a new sale request.
     */
    public function store(Request $request): Response
    {
        $data = $request->validate([
            'buyer_id' => 'required|exists:buyer_profiles,id',
            'commodity_id' => 'required|exists:commodities,id',
            'estimated_quantity' => 'required|numeric|min:0.01|max:9999999999.99|decimal:0,2',
            'message' => 'nullable|string|max:1000',
        ]);

        $user = auth()->user();
        $farmer = $user->farmerProfile;

        if (! $farmer) {
            return back()->with('error', 'Silakan lengkapi profil Anda terlebih dahulu.');
        }

        $buyer = BuyerProfile::publiclyVisible()->whereKey($data['buyer_id'])->first();
        if (! $buyer || ! preg_match('/^\+?[0-9][0-9 ()-]{7,19}$/', $buyer->phone)) {
            throw ValidationException::withMessages(['buyer_id' => 'Pembeli belum dapat dihubungi melalui WhatsApp.']);
        }

        $offersCommodity = $buyer->buyerCommodities()
            ->where('commodity_id', $data['commodity_id'])
            ->where('is_active', true)
            ->whereHas('commodity', fn ($commodity) => $commodity->active())
            ->exists();

        if (! $offersCommodity) {
            throw ValidationException::withMessages(['commodity_id' => 'Komoditas ini sedang tidak diterima pembeli.']);
        }

        $saleRequest = SaleRequest::create([
            'farmer_id' => $farmer->id,
            'buyer_id' => $buyer->id,
            'commodity_id' => $data['commodity_id'],
            'estimated_quantity' => $data['estimated_quantity'],
            'message' => $data['message'] ?? null,
            'status' => SaleRequest::STATUS_PENDING,
        ]);

        return Inertia::location($saleRequest->whatsapp_url);
    }
}
