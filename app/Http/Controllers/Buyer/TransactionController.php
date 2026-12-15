<?php

namespace App\Http\Controllers\Buyer;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    /**
     * Display pending transactions for confirmation.
     */
    public function index(): Response|RedirectResponse
    {
        $user = auth()->user();
        $buyer = $user->buyerProfile;

        if (! $buyer) {
            return redirect('/');
        }

        $pendingTransactions = Transaction::where('buyer_id', $buyer->id)
            ->where('status', Transaction::STATUS_PENDING)
            ->with(['farmer:id,user_id', 'farmer.user:id,name', 'commodity'])
            ->orderBy('created_at', 'desc')
            ->get();

        $allTransactions = Transaction::where('buyer_id', $buyer->id)
            ->with(['farmer:id,user_id', 'farmer.user:id,name', 'commodity'])
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('buyer/sales/index', [
            'pendingTransactions' => $pendingTransactions,
            'allTransactions' => $allTransactions,
        ]);
    }

    /**
     * Confirm a pending transaction.
     */
    public function confirm(Transaction $transaction): RedirectResponse
    {
        $user = auth()->user();
        $buyer = $user->buyerProfile;

        if (! $buyer) {
            abort(403);
        }

        if ($transaction->buyer_id !== $buyer->id) {
            abort(403);
        }

        $confirmed = DB::transaction(function () use ($transaction, $buyer, $user): bool {
            $confirmedAt = now();
            if (! $transaction->transitionFromPending([
                'status' => Transaction::STATUS_CONFIRMED,
                'confirmed_at' => $confirmedAt,
                'responded_by' => $user->id,
            ])) {
                return false;
            }

            AuditLogService::logConfirm($user, $transaction, "Buyer {$buyer->business_name} confirmed transaction #{$transaction->id}", $confirmedAt);

            return true;
        });

        if (! $confirmed) {
            return back()->with('error', 'Hanya transaksi pending yang dapat dikonfirmasi.');
        }

        return back()->with('success', 'Transaksi berhasil dikonfirmasi. Petani dapat memberikan review.');
    }

    /**
     * Reject a pending transaction.
     * MUST have a reason - per consultant recommendation.
     */
    public function reject(Request $request, Transaction $transaction): RedirectResponse
    {
        $data = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $user = auth()->user();
        $buyer = $user->buyerProfile;

        if (! $buyer) {
            abort(403);
        }

        if ($transaction->buyer_id !== $buyer->id) {
            abort(403);
        }

        $reason = $data['reason'];
        $rejected = DB::transaction(function () use ($transaction, $user, $reason): bool {
            if (! $transaction->transitionFromPending([
                'status' => Transaction::STATUS_REJECTED,
                'rejection_reason' => $reason,
                'responded_by' => $user->id,
            ])) {
                return false;
            }

            AuditLogService::logReject($user, $transaction, $reason);

            return true;
        });

        if (! $rejected) {
            return back()->with('error', 'Hanya transaksi pending yang dapat ditolak.');
        }

        return back()->with('success', 'Transaksi ditolak dengan alasan: '.$reason);
    }
}
