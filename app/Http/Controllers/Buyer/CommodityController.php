<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\BuyerCommodity;
use App\Models\Commodity;
use App\Models\Grade;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CommodityController extends Controller
{
    /**
     * Display the commodities management page.
     */
    public function index(): Response
    {
        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        $buyerCommodities = BuyerCommodity::where('buyer_profile_id', $buyer->id)
            ->with(['commodity', 'grades.latestPrice'])
            ->get();

        $availableCommodities = Commodity::active()
            ->whereNotIn('id', $buyerCommodities->pluck('commodity_id'))
            ->get();

        return Inertia::render('buyer/commodities/index', [
            'buyerCommodities' => $buyerCommodities,
            'availableCommodities' => $availableCommodities,
        ]);
    }

    /**
     * Add a new commodity with grades.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'commodity_id' => 'required|exists:commodities,id',
            'grades' => 'required|array|min:1',
            'grades.*.name' => 'required|string|max:100',
            'grades.*.price' => 'required|numeric|min:0|max:9999999999.99',
            'grades.*.description' => 'nullable|string',
        ]);

        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        $created = DB::transaction(function () use ($buyer, $data): bool {
            $commodity = Commodity::query()->whereKey($data['commodity_id'])->firstOrFail();
            $buyerCommodity = $buyer->buyerCommodities()->firstOrCreate([
                'commodity_id' => $commodity->id,
            ], ['is_active' => true]);

            if (! $buyerCommodity->wasRecentlyCreated) {
                return false;
            }

            foreach ($data['grades'] as $gradeData) {
                $grade = $buyerCommodity->grades()->create([
                    'name' => $gradeData['name'],
                    'description' => $gradeData['description'] ?? null,
                    'is_active' => true,
                ]);
                $grade->prices()->create([
                    'price' => $gradeData['price'],
                    'unit' => $commodity->unit,
                    'confirmed_at' => now(),
                ]);
            }

            return true;
        });

        if (! $created) {
            return back()->with('error', 'Komoditas ini sudah ada.');
        }

        return back()->with('success', 'Komoditas berhasil ditambahkan.');
    }

    /**
     * Add a new grade to existing commodity.
     */
    public function addGrade(Request $request, BuyerCommodity $commodity): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'price' => 'required|numeric|min:0|max:9999999999.99',
            'description' => 'nullable|string',
        ]);

        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        if ($commodity->buyer_profile_id !== $buyer->id) {
            abort(403);
        }

        DB::transaction(function () use ($commodity, $request): void {
            $grade = $commodity->grades()->create([
                'name' => $request->name,
                'description' => $request->description,
                'is_active' => true,
            ]);

            $grade->prices()->create([
                'price' => $request->price,
                'unit' => $commodity->commodity->unit,
                'confirmed_at' => now(),
            ]);
        });

        return back()->with('success', 'Grade berhasil ditambahkan.');
    }

    /**
     * Update a grade.
     */
    public function updateGrade(Request $request, Grade $grade): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        if ($grade->buyerCommodity->buyer_profile_id !== $buyer->id) {
            abort(403);
        }

        $grade->update([
            'name' => $request->name,
            'description' => $request->description,
            'is_active' => $request->is_active ?? true,
        ]);

        return back()->with('success', 'Grade berhasil diperbarui.');
    }

    /**
     * Delete a grade.
     */
    public function deleteGrade(Grade $grade): RedirectResponse
    {
        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        if ($grade->buyerCommodity->buyer_profile_id !== $buyer->id) {
            abort(403);
        }

        $grade->delete();

        return back()->with('success', 'Grade berhasil dihapus.');
    }

    /**
     * Update a commodity.
     */
    public function update(Request $request, BuyerCommodity $commodity): RedirectResponse
    {
        $request->validate([
            'is_active' => 'boolean',
        ]);

        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        if ($commodity->buyer_profile_id !== $buyer->id) {
            abort(403);
        }

        $commodity->update([
            'is_active' => $request->is_active ?? true,
        ]);

        return back()->with('success', 'Komoditas berhasil diperbarui.');
    }

    /**
     * Remove a commodity.
     */
    public function destroy(BuyerCommodity $commodity): RedirectResponse
    {
        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        if ($commodity->buyer_profile_id !== $buyer->id) {
            abort(403);
        }

        $commodity->delete();

        return back()->with('success', 'Komoditas berhasil dihapus.');
    }
}
