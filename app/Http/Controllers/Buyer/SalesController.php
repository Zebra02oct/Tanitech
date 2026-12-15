<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\SaleRequest;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SalesController extends Controller
{
    /**
     * Display the sales requests page.
     */
    public function index(): Response
    {
        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        $saleRequests = SaleRequest::where('buyer_id', $buyer->id)
            ->with('farmer:id,user_id', 'farmer.user:id,name', 'commodity')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        $pendingTransactions = Transaction::where('buyer_id', $buyer->id)
            ->where('status', 'pending')
            ->with('farmer:id,user_id', 'farmer.user:id,name', 'commodity')
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('buyer/sales/index', [
            'saleRequests' => $saleRequests,
            'pendingTransactions' => $pendingTransactions,
        ]);
    }

    /**
     * Update a sale request status.
     * Decline MUST have a reason - per consultant recommendation.
     */
    public function update(Request $request, SaleRequest $saleRequest): RedirectResponse
    {
        $request->validate([
            'status' => 'required|in:accepted,declined',
            'decline_reason' => 'required_if:status,declined|nullable|string|max:500',
        ]);

        // Verify buyer owns this request
        $user = auth()->user();
        $buyer = $user->buyerProfile;
        abort_unless($buyer !== null, 403);

        if ($saleRequest->buyer_id !== $buyer->id) {
            abort(403);
        }

        $updated = SaleRequest::whereKey($saleRequest->getKey())
            ->where('status', SaleRequest::STATUS_PENDING)
            ->update([
                'status' => $request->status,
                'decline_reason' => $request->status === SaleRequest::STATUS_DECLINED ? $request->decline_reason : null,
            ]);

        if (! $updated) {
            return back()->with('error', 'Permintaan penjualan sudah diproses.');
        }

        return back()->with('success', 'Status permintaan penjualan berhasil diperbarui.');
    }
}
