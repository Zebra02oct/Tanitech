<?php

namespace App\Http\Controllers\Farmer;

use App\Http\Controllers\Controller;
use App\Models\BuyerProfile;
use App\Models\Commodity;
use App\Models\Favorite;
use App\Models\SaleRequest;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    /**
     * Display the farmer's transactions.
     */
    public function index(): Response|RedirectResponse
    {
        $user = auth()->user();
        $farmer = $user->farmerProfile;

        if (! $farmer) {
            return redirect('/');
        }

        $transactions = Transaction::where('farmer_id', $farmer->id)
            ->with(['buyer:id,business_name', 'commodity', 'review'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        // Get all active commodities
        $commodities = Commodity::active()->orderBy('name')->get(['id', 'name', 'unit']);

        // Include buyers contacted through a sale request before an offline transaction.
        $recentBuyerIds = Transaction::where('farmer_id', $farmer->id)
            ->distinct()
            ->pluck('buyer_id');

        $favoriteBuyerIds = Favorite::where('farmer_id', $farmer->id)
            ->pluck('buyer_id');

        $saleRequests = SaleRequest::where('farmer_id', $farmer->id);
        $contactedBuyerIds = (clone $saleRequests)
            ->distinct()
            ->pluck('buyer_id');

        $allBuyerIds = $recentBuyerIds->merge($favoriteBuyerIds)->merge($contactedBuyerIds)->unique();

        $recentBuyers = BuyerProfile::publiclyVisible()->whereIn('id', $allBuyerIds)
            ->where('verification_status', 'approved')
            ->get(['id', 'business_name']);

        return Inertia::render('farmer/transactions', [
            'transactions' => $transactions,
            'commodities' => $commodities,
            'recentBuyers' => $recentBuyers,
            'saleRequests' => $saleRequests->with(['buyer:id,business_name', 'commodity:id,name,unit'])
                ->latest()
                ->limit(10)
                ->get(['id', 'buyer_id', 'commodity_id', 'status', 'estimated_quantity', 'decline_reason']),
        ]);
    }

    /**
     * Store a new transaction report.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'buyer_id' => 'required|exists:buyer_profiles,id',
            'commodity_id' => 'required|exists:commodities,id',
            'quantity' => 'required|numeric|min:0.01|max:9999999999.99|decimal:0,2',
            'transaction_date' => 'required|date|before_or_equal:'.now(config()->string('app.business_timezone'))->toDateString(),
            'notes' => 'nullable|string|max:1000',
            'submission_key' => ['nullable', 'string', 'regex:/\A[0-9a-f]{32}\z/'],
        ]);

        $user = auth()->user();
        $farmer = $user->farmerProfile;

        if (! $farmer) {
            return back()->with('error', 'Silakan lengkapi profil Anda terlebih dahulu.');
        }

        // Check if buyer exists and is active
        $submissionKey = $data['submission_key'] ?? null;
        $transactions = $farmer->transactions();

        if ($submissionKey !== null && (clone $transactions)->where('submission_key', $submissionKey)->exists()) {
            return back()->with('success', 'Laporan transaksi ini sudah diterima.');
        }

        $buyer = BuyerProfile::publiclyVisible()
            ->where('verification_status', BuyerProfile::STATUS_APPROVED)
            ->whereKey($data['buyer_id'])
            ->first();
        if (! $buyer) {
            throw ValidationException::withMessages([
                'buyer_id' => 'Pilih pembeli aktif yang sudah terverifikasi.',
            ]);
        }

        $attributes = [
            'buyer_id' => $buyer->id,
            'commodity_id' => $data['commodity_id'],
            'quantity' => $data['quantity'],
            'transaction_date' => $data['transaction_date'],
            'notes' => $data['notes'] ?? null,
            'status' => Transaction::STATUS_PENDING,
            'reported_at' => now(),
        ];

        if ($submissionKey === null) {
            $transactions->create($attributes);
        } else {
            $transactions->firstOrCreate(['submission_key' => $submissionKey], $attributes);
        }

        return back()->with('success', 'Transaksi berhasil dilaporkan. Menunggu konfirmasi dari pembeli.');
    }

    /**
     * Withdraw a pending transaction.
     */
    public function withdraw(Transaction $transaction): RedirectResponse
    {
        $user = auth()->user();
        $farmer = $user->farmerProfile;

        if (! $farmer || $transaction->farmer_id !== $farmer->id) {
            abort(403);
        }

        if (! $transaction->transitionFromPending(['status' => Transaction::STATUS_WITHDRAWN])) {
            return back()->with('error', 'Hanya transaksi pending yang dapat dibatalkan.');
        }

        return back()->with('success', 'Transaksi berhasil dibatalkan.');
    }
}
