<?php

namespace App\Http\Controllers\Farmer;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function store(Request $request, Transaction $transaction): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->farmerProfile?->getKey() === $transaction->farmer_id, 403);
        abort_unless(in_array($transaction->status, [Transaction::STATUS_CONFIRMED, Transaction::STATUS_REJECTED], true), 409);

        $validated = $request->validate(['description' => 'required|string|max:2000']);

        Report::create([
            'reporter_id' => $user->id,
            'buyer_id' => $transaction->buyer_id,
            'transaction_id' => $transaction->id,
            'type' => Report::TYPE_TRANSACTION_DISPUTE,
            'description' => $validated['description'],
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaduan dikirim ke admin.']);

        return back();
    }
}
