import { Head, Link, usePage } from '@inertiajs/react';
import {
    Scale,
    Search,
    Shield,
    ShieldOff,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Eye,
} from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Buyer {
    id: number;
    business_name: string;
    phone: string;
    regency: string;
    verification_status: string;
    is_active: boolean;
    suspension_status: string;
    suspended_at: string | null;
    suspension_reason: string | null;
    verified_at: string | null;
    user: User;
    transactions_count: number;
    favorites_count: number;
}

interface Stats {
    total: number;
    active: number;
    suspended: number;
    pending_verification: number;
}

interface PageProps {
    [key: string]: unknown;
    buyers: {
        data: Buyer[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    stats: Stats;
    filters: {
        status?: string;
        verification_status?: string;
        search?: string;
    };
}

export default function AdminBuyersIndex() {
    const { buyers, stats, filters } = usePage<PageProps>().props;
    const [showSuspendModal, setShowSuspendModal] = useState<number | null>(
        null,
    );
    const [suspendReason, setSuspendReason] = useState('');

    const getStatusBadge = (buyer: Buyer) => {
        if (buyer.suspension_status === 'suspended') {
            return (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
                    <ShieldOff className="h-3 w-3" />
                    Disuspenso
                </span>
            );
        }
        if (buyer.verification_status === 'pending') {
            return (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
                    <AlertTriangle className="h-3 w-3" />
                    Pending
                </span>
            );
        }
        if (buyer.verification_status === 'approved' && buyer.is_active) {
            return (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                    <CheckCircle className="h-3 w-3" />
                    Aktif
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
                <XCircle className="h-3 w-3" />
                Nonaktif
            </span>
        );
    };

    const formatDate = (date: string | null) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head title="Manajemen Buyer - Admin TANI TECH" />

            <div className="bg-background min-h-screen">
                <header className="border-b bg-white dark:bg-zinc-900">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                    <Scale className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold">
                                        Manajemen Buyer
                                    </h1>
                                    <p className="text-muted-foreground text-sm">
                                        Kelola dan suspenso buyer
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/admin/dashboard"
                                className="text-muted-foreground hover:text-tani-green text-sm"
                            >
                                Kembali ke Dashboard
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-6">
                    {/* Stats */}
                    <div className="mb-6 grid grid-cols-4 gap-4">
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold">
                                {stats.total}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Total Buyer
                            </div>
                        </div>
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold text-green-600">
                                {stats.active}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Aktif
                            </div>
                        </div>
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold text-yellow-600">
                                {stats.pending_verification}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Pending
                            </div>
                        </div>
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold text-red-600">
                                {stats.suspended}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Disuspenso
                            </div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="mb-6 rounded-xl border bg-white p-4 dark:bg-zinc-800">
                        <form
                            action="/admin/buyers"
                            method="get"
                            className="flex gap-4"
                        >
                            <div className="flex-1">
                                <input
                                    type="text"
                                    name="search"
                                    defaultValue={filters.search}
                                    placeholder="Cari nama bisnis..."
                                    className="bg-background w-full rounded-lg border px-4 py-2"
                                />
                            </div>
                            <select
                                name="status"
                                defaultValue={filters.status || ''}
                                className="bg-background rounded-lg border px-4 py-2"
                            >
                                <option value="">Semua Status</option>
                                <option value="active">Aktif</option>
                                <option value="suspended">Disuspenso</option>
                                <option value="pending">
                                    Pending Verifikasi
                                </option>
                            </select>
                            <button
                                type="submit"
                                className="bg-tani-green hover:bg-tani-green/90 rounded-lg px-6 py-2 font-medium text-white"
                            >
                                <Search className="h-4 w-4" />
                            </button>
                        </form>
                    </div>

                    {/* Buyers Table */}
                    <div className="overflow-hidden rounded-xl border bg-white dark:bg-zinc-800">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                                            Buyer
                                        </th>
                                        <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                                            Kontak
                                        </th>
                                        <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                                            Status
                                        </th>
                                        <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                                            Transaksi
                                        </th>
                                        <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                                            Bergabung
                                        </th>
                                        <th className="text-muted-foreground px-4 py-3 text-right text-xs font-medium tracking-wider uppercase">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {buyers.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="text-muted-foreground px-4 py-8 text-center"
                                            >
                                                Tidak ada buyer yang ditemukan
                                            </td>
                                        </tr>
                                    ) : (
                                        buyers.data.map((buyer) => (
                                            <tr
                                                key={buyer.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-4">
                                                    <div className="font-medium">
                                                        {buyer.business_name}
                                                    </div>
                                                    <div className="text-muted-foreground text-sm">
                                                        {buyer.user.name}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="text-sm">
                                                        {buyer.phone}
                                                    </div>
                                                    <div className="text-muted-foreground text-sm">
                                                        {buyer.regency}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    {getStatusBadge(buyer)}
                                                    {buyer.suspension_reason && (
                                                        <div
                                                            className="mt-1 max-w-[200px] truncate text-xs text-red-600"
                                                            title={
                                                                buyer.suspension_reason
                                                            }
                                                        >
                                                            Alasan:{' '}
                                                            {
                                                                buyer.suspension_reason
                                                            }
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="text-sm">
                                                        {
                                                            buyer.transactions_count
                                                        }{' '}
                                                        transaksi
                                                    </div>
                                                    <div className="text-muted-foreground text-sm">
                                                        {buyer.favorites_count}{' '}
                                                        favorit
                                                    </div>
                                                </td>
                                                <td className="text-muted-foreground px-4 py-4 text-sm">
                                                    {formatDate(
                                                        buyer.verified_at,
                                                    )}
                                                </td>
                                                <td className="px-4 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link
                                                            href={`/admin/buyers/${buyer.id}`}
                                                            className="hover:bg-muted rounded-lg p-2"
                                                            title="Lihat Detail"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                        {buyer.suspension_status !==
                                                        'suspended' ? (
                                                            <button
                                                                onClick={() =>
                                                                    setShowSuspendModal(
                                                                        buyer.id,
                                                                    )
                                                                }
                                                                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                                                title="Suspenso Buyer"
                                                            >
                                                                <ShieldOff className="h-4 w-4" />
                                                            </button>
                                                        ) : (
                                                            <form
                                                                action={`/admin/buyers/${buyer.id}/unsuspend`}
                                                                method="post"
                                                            >
                                                                <input
                                                                    type="hidden"
                                                                    name="_token"
                                                                />
                                                                <button
                                                                    type="submit"
                                                                    className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                                                                    title="Aktifkan Kembali"
                                                                >
                                                                    <Shield className="h-4 w-4" />
                                                                </button>
                                                            </form>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {buyers.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-4 py-3">
                                <div className="text-muted-foreground text-sm">
                                    Menampilkan {buyers.data.length} dari{' '}
                                    {buyers.total} buyer
                                </div>
                                <div className="flex gap-2">
                                    {Array.from(
                                        {
                                            length: Math.min(
                                                5,
                                                buyers.last_page,
                                            ),
                                        },
                                        (_, i) => {
                                            const page =
                                                buyers.current_page <= 3
                                                    ? i + 1
                                                    : buyers.current_page -
                                                      2 +
                                                      i;
                                            if (page > buyers.last_page)
                                                return null;
                                            return (
                                                <Link
                                                    key={page}
                                                    href={`/admin/buyers?page=${page}`}
                                                    className={`rounded-lg px-3 py-1 ${
                                                        page ===
                                                        buyers.current_page
                                                            ? 'bg-tani-green text-white'
                                                            : 'bg-muted hover:bg-muted/80'
                                                    }`}
                                                >
                                                    {page}
                                                </Link>
                                            );
                                        },
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Suspend Modal */}
            {showSuspendModal && (
                <>
                    <div
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setShowSuspendModal(null)}
                    />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="w-full max-w-md rounded-2xl bg-white shadow-2xl dark:bg-zinc-900"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="border-b p-6">
                                <h2 className="text-lg font-bold">
                                    Suspenso Buyer
                                </h2>
                                <p className="text-muted-foreground text-sm">
                                    Berikan alasan untuk suspenso ini
                                </p>
                            </div>
                            <form
                                action={`/admin/buyers/${showSuspendModal}/suspend`}
                                method="post"
                                className="space-y-4 p-6"
                            >
                                <input type="hidden" name="_token" />
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Alasan Suspenso *
                                    </label>
                                    <select
                                        name="reason"
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                        required
                                        onChange={(e) =>
                                            setSuspendReason(e.target.value)
                                        }
                                    >
                                        <option value="">
                                            Pilih alasan...
                                        </option>
                                        <option value="Melanggar kebijakan">
                                            Melanggar kebijakan
                                        </option>
                                        <option value="Tidak aktif dalam waktu lama">
                                            Tidak aktif dalam waktu lama
                                        </option>
                                        <option value="Komplain dari petani">
                                            Komplain dari petani
                                        </option>
                                        <option value="Data tidak valid">
                                            Data tidak valid
                                        </option>
                                        <option value="Aktivitas mencurigakan">
                                            Aktivitas mencurigakan
                                        </option>
                                        <option value="Lainnya">Lainnya</option>
                                    </select>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowSuspendModal(null)
                                        }
                                        className="hover:bg-muted flex-1 rounded-lg border px-4 py-2"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={!suspendReason}
                                        className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                                    >
                                        Suspenso
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
