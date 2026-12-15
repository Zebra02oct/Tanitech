import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    Leaf,
    Plus,
    CheckCircle,
    Clock,
    XCircle,
    AlertCircle,
} from 'lucide-react';
import ReportTransactionModal from '@/components/report-transaction-modal';

interface Commodity {
    id: number;
    name: string;
    unit: string;
}

interface Buyer {
    id: number;
    business_name: string;
}

interface Review {
    id: number;
    overall_rating: number;
    comment: string | null;
}

interface Transaction {
    id: number;
    status: string;
    quantity: number;
    transaction_date: string;
    created_at: string;
    notes: string | null;
    buyer: Buyer;
    commodity: Commodity;
    review?: Review;
}

interface SaleRequest {
    id: number;
    estimated_quantity: string;
    status: string;
    decline_reason: string | null;
    buyer: Buyer;
    commodity: Commodity;
}

const saleStatusLabels: Record<string, string> = {
    pending: 'Menunggu tanggapan',
    accepted: 'Diterima',
    declined: 'Ditolak',
    cancelled: 'Dibatalkan',
    completed: 'Selesai',
};

interface PageProps {
    [key: string]: unknown;
    transactions: {
        data: Transaction[];
    };
    commodities: Commodity[];
    recentBuyers: Buyer[];
    saleRequests: SaleRequest[];
}

export default function Transactions() {
    const { transactions, commodities, recentBuyers, saleRequests } =
        usePage<PageProps>().props;
    const [showReportModal, setShowReportModal] = useState(false);

    const getStatusBadge = (status: string) => {
        const badges: Record<
            string,
            { bg: string; text: string; icon: typeof Clock }
        > = {
            pending: {
                bg: 'bg-yellow-100 text-yellow-800',
                text: 'Menunggu',
                icon: Clock,
            },
            confirmed: {
                bg: 'bg-green-100 text-green-800',
                text: 'Dikonfirmasi',
                icon: CheckCircle,
            },
            rejected: {
                bg: 'bg-red-100 text-red-800',
                text: 'Ditolak',
                icon: XCircle,
            },
            withdrawn: {
                bg: 'bg-gray-100 text-gray-600',
                text: 'Dibatalkan',
                icon: AlertCircle,
            },
        };
        const badge = badges[status] || badges.pending;
        const Icon = badge.icon;

        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${badge.bg}`}
            >
                <Icon className="h-3.5 w-3.5" />
                {badge.text}
            </span>
        );
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head title="Transaksi - TANI TECH" />

            <div className="bg-background min-h-screen">
                <header className="border-b bg-white dark:bg-zinc-900">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="flex items-center gap-2">
                                <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                    <Leaf className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-tani-green text-xl font-bold">
                                    TANI TECH
                                </span>
                            </Link>
                            <Link
                                href="/farmer/dashboard"
                                className="text-muted-foreground hover:text-tani-green text-sm"
                            >
                                Kembali ke Dashboard
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-8">
                    {saleRequests.length > 0 && (
                        <section className="bg-card mb-6 rounded-xl border p-4">
                            <h2 className="font-semibold">
                                Permintaan jual terbaru
                            </h2>
                            <ul className="mt-2 divide-y">
                                {saleRequests.map((sale) => (
                                    <li key={sale.id} className="py-2 text-sm">
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <span>
                                                {sale.buyer.business_name} ·{' '}
                                                {sale.commodity.name} ·{' '}
                                                {sale.estimated_quantity}{' '}
                                                {sale.commodity.unit}
                                            </span>
                                            <span className="font-medium">
                                                {saleStatusLabels[
                                                    sale.status
                                                ] ?? sale.status}
                                            </span>
                                        </div>
                                        {sale.decline_reason && (
                                            <p className="text-muted-foreground mt-1">
                                                {sale.decline_reason}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">
                                Transaksi Saya
                            </h1>
                            <p className="text-muted-foreground">
                                Riwayat transaksi Anda dengan pembeli
                            </p>
                        </div>
                        <button
                            onClick={() => setShowReportModal(true)}
                            className="bg-tani-green hover:bg-tani-green/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-medium text-white transition-colors sm:w-auto"
                        >
                            <Plus className="h-4 w-4" />
                            Laporkan Transaksi
                        </button>
                    </div>

                    {/* Stats Summary */}
                    <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold">
                                {transactions.data.length}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Total
                            </div>
                        </div>
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold text-yellow-600">
                                {
                                    transactions.data.filter(
                                        (t) => t.status === 'pending',
                                    ).length
                                }
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Menunggu
                            </div>
                        </div>
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold text-green-600">
                                {
                                    transactions.data.filter(
                                        (t) => t.status === 'confirmed',
                                    ).length
                                }
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Dikonfirmasi
                            </div>
                        </div>
                        <div className="rounded-xl border bg-white p-4 dark:bg-zinc-800">
                            <div className="text-2xl font-bold text-red-600">
                                {
                                    transactions.data.filter(
                                        (t) => t.status === 'rejected',
                                    ).length
                                }
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Ditolak
                            </div>
                        </div>
                    </div>

                    {/* Transactions List */}
                    <div className="overflow-hidden rounded-xl border bg-white dark:bg-zinc-800">
                        {transactions.data.length === 0 ? (
                            <div className="p-12 text-center">
                                <div className="bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                    <Leaf className="text-muted-foreground h-8 w-8" />
                                </div>
                                <p className="text-muted-foreground mb-4">
                                    Belum ada transaksi.
                                </p>
                                <p className="text-muted-foreground mb-6 text-sm">
                                    Setelah menjual komoditas, laporkan
                                    transaksi Anda di sini.
                                </p>
                                <button
                                    onClick={() => setShowReportModal(true)}
                                    className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-white transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                    Laporkan Transaksi Pertama
                                </button>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {transactions.data.map((transaction) => (
                                    <div
                                        key={transaction.id}
                                        className="hover:bg-muted/30 p-6 transition-colors"
                                    >
                                        <div className="mb-3 flex items-start justify-between">
                                            <div>
                                                <h3 className="text-lg font-semibold">
                                                    {
                                                        transaction.buyer
                                                            .business_name
                                                    }
                                                </h3>
                                                <p className="text-muted-foreground text-sm">
                                                    {transaction.commodity.name}{' '}
                                                    • {transaction.quantity}{' '}
                                                    {transaction.commodity.unit}
                                                </p>
                                                <p className="text-muted-foreground mt-1 text-xs">
                                                    Tanggal:{' '}
                                                    {formatDate(
                                                        transaction.transaction_date,
                                                    )}
                                                </p>
                                                {transaction.notes && (
                                                    <p className="text-muted-foreground mt-2 text-sm italic">
                                                        "{transaction.notes}"
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                {getStatusBadge(
                                                    transaction.status,
                                                )}
                                                {transaction.status ===
                                                    'pending' && (
                                                    <Link
                                                        method="delete"
                                                        as="button"
                                                        href={`/farmer/transactions/${transaction.id}/withdraw`}
                                                        className="text-destructive text-xs hover:underline"
                                                        onBefore={() =>
                                                            window.confirm(
                                                                'Batalkan laporan transaksi ini?',
                                                            )
                                                        }
                                                    >
                                                        Batalkan laporan
                                                    </Link>
                                                )}
                                            </div>
                                        </div>

                                        {/* Review Section */}
                                        {transaction.status === 'confirmed' &&
                                            transaction.review && (
                                                <div className="mt-4 rounded-lg border border-green-100 bg-green-50 p-4">
                                                    <div className="mb-2 flex items-center gap-2">
                                                        <span className="font-medium text-green-800">
                                                            Rating Anda:
                                                        </span>
                                                        <div className="flex items-center gap-1">
                                                            {Array.from({
                                                                length: 5,
                                                            }).map((_, i) => (
                                                                <span
                                                                    key={i}
                                                                    className={`text-lg ${
                                                                        i <
                                                                        transaction
                                                                            .review!
                                                                            .overall_rating
                                                                            ? 'text-yellow-400'
                                                                            : 'text-gray-300'
                                                                    }`}
                                                                >
                                                                    ★
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    {transaction.review
                                                        .comment && (
                                                        <p className="text-sm text-green-700">
                                                            "
                                                            {
                                                                transaction
                                                                    .review
                                                                    .comment
                                                            }
                                                            "
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                        {transaction.status === 'confirmed' &&
                                            !transaction.review && (
                                                <div className="mt-4">
                                                    <Link
                                                        href={`/farmer/reviews/${transaction.id}/create`}
                                                        className="text-tani-green text-sm font-medium hover:underline"
                                                    >
                                                        Beri rating & review →
                                                    </Link>
                                                </div>
                                            )}

                                        {['confirmed', 'rejected'].includes(
                                            transaction.status,
                                        ) && (
                                            <details className="mt-4 text-sm">
                                                <summary className="text-muted-foreground cursor-pointer">
                                                    Ajukan pengaduan
                                                </summary>
                                                <Form
                                                    action={`/farmer/transactions/${transaction.id}/reports`}
                                                    method="post"
                                                    resetOnSuccess
                                                    className="mt-2 max-w-md space-y-2"
                                                >
                                                    {({
                                                        errors,
                                                        processing,
                                                    }) => (
                                                        <>
                                                            <label className="block">
                                                                Jelaskan masalah
                                                                transaksi
                                                                <textarea
                                                                    name="description"
                                                                    maxLength={
                                                                        2000
                                                                    }
                                                                    required
                                                                    className="mt-1 block w-full rounded-md border p-2"
                                                                />
                                                            </label>
                                                            {errors.description && (
                                                                <p
                                                                    role="alert"
                                                                    className="text-destructive"
                                                                >
                                                                    {
                                                                        errors.description
                                                                    }
                                                                </p>
                                                            )}
                                                            <button
                                                                type="submit"
                                                                disabled={
                                                                    processing
                                                                }
                                                                className="rounded-md border px-3 py-2"
                                                            >
                                                                Kirim pengaduan
                                                            </button>
                                                        </>
                                                    )}
                                                </Form>
                                            </details>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Report Transaction Modal */}
            <ReportTransactionModal
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
                commodities={commodities}
                recentBuyers={recentBuyers}
            />
        </>
    );
}
