<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BuyerProfile;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VerificationController extends Controller
{
    /**
     * Display the verifications page.
     */
    public function index(): Response
    {
        $pendingVerifications = BuyerProfile::with('user')
            ->where('verification_status', 'pending')
            ->orderBy('created_at', 'asc')
            ->paginate(10, pageName: 'pending')->withQueryString();

        $revisionVerifications = BuyerProfile::with('user')
            ->where('verification_status', 'revision')
            ->orderBy('updated_at', 'desc')
            ->paginate(10, pageName: 'revision')->withQueryString();

        return Inertia::render('admin/verifications/index', [
            'pendingVerifications' => $pendingVerifications,
            'revisionVerifications' => $revisionVerifications,
        ]);
    }

    /**
     * Update verification status.
     */
    public function update(Request $request, BuyerProfile $buyer): RedirectResponse
    {
        $request->validate([
            'status' => 'required|in:approved,revision,rejected',
            'admin_note' => 'nullable|string|max:1000',
        ]);

        return DB::transaction(function () use ($request, $buyer): RedirectResponse {
            $buyer = BuyerProfile::query()->whereKey($buyer->getKey())->lockForUpdate()->firstOrFail();
            $admin = auth()->user();

            $updateData = [
                'verification_status' => $request->status,
                'verified_at' => null,
                'verified_by' => null,
            ];

            if ($request->status === 'approved') {
                $updateData['verified_at'] = now();
                $updateData['verified_by'] = auth()->id();
                $updateData['is_active'] = $buyer->suspension_status === BuyerProfile::SUSPENSION_ACTIVE;
            }

            if ($request->status === 'rejected') {
                $updateData['is_active'] = false;
            }

            $buyer->forceFill($updateData)->save();

            // Log the verification action
            $actionDescriptions = [
                'approved' => "Admin approved buyer verification for {$buyer->business_name}",
                'revision' => "Admin requested revision for {$buyer->business_name}",
                'rejected' => "Admin rejected buyer verification for {$buyer->business_name}",
            ];

            $description = $actionDescriptions[$request->status];

            if ($request->filled('admin_note')) {
                $description .= ' — '.$request->string('admin_note');
            }

            AuditLogService::logAction(
                $admin,
                $request->status,
                $buyer,
                $description,
            );

            return back()->with('success', 'Status verifikasi berhasil diperbarui.');
        });
    }
}
