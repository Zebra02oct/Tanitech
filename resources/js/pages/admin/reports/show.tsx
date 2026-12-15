import { Head, Link, usePage } from '@inertiajs/react';
import {
    Scale,
    AlertTriangle,
    CheckCircle,
    Clock,
    XCircle,
    Eye,
    ArrowLeft,
    User,
    Store,
    Receipt,
} from 'lucide-react';
import { useState } from 'react';

interface Report {
    id: number;
    type: string;
    type_label: string;
    status: string;
    status_label: string;
    description: string;
    admin_note: string | null;
    resolved_at: string | null;
    created_at: string;
    reporter: {
        id: number;
        name: string;
        email: string;
    };
    buyer: {
        id: number;
        user: {
            name: string;
            email: string;
        };
        business_name: string;
        phone: string;
    } | null;
    transaction: {
        id: number;
        quantity: number;
        transaction_date: string;
        status: string;
        farmer: {
            user: {
                name: string;
            };
        };
        commodity: {
            name: string;
        };
    } | null;
}

interface PageProps {
    [key: string]: unknown;
    report: Report;
}

export default function ReportShow() {
    const { report } = usePage<PageProps>().props;
    const [adminNote, setAdminNote] = useState(report.admin_note || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const getStatusBadge = (status: string) => {
        const badges: Record<string, { bg: string; text: string; icon: any }> =
            {
                pending: {
                    bg: 'bg-yellow-100 text-yellow-800',
                    text: 'Menunggu',
                    icon: Clock,
                },
                reviewing: {
                    bg: 'bg-blue-100 text-blue-800',
                    text: 'Sedang Ditinjau',
                    icon: Eye,
                },
                resolved: {
                    bg: 'bg-green-100 text-green-800',
                    text: 'Selesai',
                    icon: CheckCircle,
                },
                dismissed: {
                    bg: 'bg-gray-100 text-gray-600',
                    text: 'Ditolak',
                    icon: XCircle,
                },
            };
        const badge = badges[status] || badges.pending;
        const Icon = badge.icon;
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${badge.bg}`}
            >
                <Icon className="h-4 w-4" />
                {badge.text}
            </span>
        );
    };

    const getTypeBadge = (type: string) => {
        const colors: Record<string, string> = {
            false_information: 'bg-red-100 text-red-800',
            transaction_dispute: 'bg-orange-100 text-orange-800',
            price_issue: 'bg-purple-100 text-purple-800',
            fraud_suspected: 'bg-red-100 text-red-800',
            inappropriate_behavior: 'bg-yellow-100 text-yellow-800',
            other: 'bg-gray-100 text-gray-600',
        };
        return colors[type] || colors.other;
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleStatusUpdate = async (newStatus: string) => {
        setIsSubmitting(true);
        // Form will be submitted via standard POST
    };

    return (
        <>
            <Head title={`Laporan #${report.id} - Admin TANI TECH`} />

            <div className="bg-background min-h-screen">
                {/* Header */}
                <header className="sticky top-0 z-50 border-b bg-white dark:bg-zinc-900">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="flex items-center gap-2">
                                <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                    <Scale className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-tani-green text-xl font-bold">
                                    TANI TECH
                                </span>
                            </Link>
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/admin/reports"
                                    className="text-muted-foreground hover:text-tani-green flex items-center gap-1 text-sm"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Kembali
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto max-w-4xl px-4 py-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <div className="mb-2 flex items-center gap-3">
                            <span
                                className={`rounded-full px-2 py-1 text-xs font-medium ${getTypeBadge(report.type)}`}
                            >
                                {report.type_label}
                            </span>
                            {getStatusBadge(report.status)}
                        </div>
                        <h1 className="text-2xl font-bold">
                            Laporan #{report.id}
                        </h1>
                        <p className="text-muted-foreground">
                            Dilaporkan pada {formatDate(report.created_at)}
                        </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main Content */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Report Description */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <h2 className="mb-4 font-semibold">
                                    Deskripsi Laporan
                                </h2>
                                <p className="text-foreground whitespace-pre-wrap">
                                    {report.description}
                                </p>
                            </div>

                            {/* Reporter Info */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <h2 className="mb-4 flex items-center gap-2 font-semibold">
                                    <User className="text-muted-foreground h-5 w-5" />
                                    Pelapor
                                </h2>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Nama
                                        </span>
                                        <span className="font-medium">
                                            {report.reporter.name}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Email
                                        </span>
                                        <span className="font-medium">
                                            {report.reporter.email}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Buyer Info */}
                            {report.buyer && (
                                <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                    <h2 className="mb-4 flex items-center gap-2 font-semibold">
                                        <Store className="text-muted-foreground h-5 w-5" />
                                        Buyer yang Dilaporkan
                                    </h2>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Nama Bisnis
                                            </span>
                                            <span className="font-medium">
                                                {report.buyer.business_name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Pemilik
                                            </span>
                                            <span className="font-medium">
                                                {report.buyer.user.name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Telepon
                                            </span>
                                            <span className="font-medium">
                                                {report.buyer.phone}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <Link
                                            href={`/buyers/${report.buyer.id}`}
                                            target="_blank"
                                            className="text-tani-green text-sm hover:underline"
                                        >
                                            Lihat Profil Buyer →
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {/* Transaction Info */}
                            {report.transaction && (
                                <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                    <h2 className="mb-4 flex items-center gap-2 font-semibold">
                                        <Receipt className="text-muted-foreground h-5 w-5" />
                                        Transaksi Terkait
                                    </h2>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                ID Transaksi
                                            </span>
                                            <span className="font-medium">
                                                #{report.transaction.id}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Komoditas
                                            </span>
                                            <span className="font-medium">
                                                {
                                                    report.transaction.commodity
                                                        .name
                                                }
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Jumlah
                                            </span>
                                            <span className="font-medium">
                                                {report.transaction.quantity} kg
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Tanggal
                                            </span>
                                            <span className="font-medium">
                                                {formatDate(
                                                    report.transaction
                                                        .transaction_date,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Status
                                            </span>
                                            <span
                                                className={`font-medium ${
                                                    report.transaction
                                                        .status === 'confirmed'
                                                        ? 'text-green-600'
                                                        : report.transaction
                                                                .status ===
                                                            'rejected'
                                                          ? 'text-red-600'
                                                          : 'text-yellow-600'
                                                }`}
                                            >
                                                {report.transaction.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar - Actions */}
                        <div className="space-y-6">
                            {/* Status Update */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <h2 className="mb-4 font-semibold">
                                    Update Status
                                </h2>
                                <form
                                    action={`/admin/reports/${report.id}`}
                                    method="post"
                                >
                                    <input
                                        type="hidden"
                                        name="_method"
                                        value="PUT"
                                    />
                                    <div className="space-y-4">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium">
                                                Status Baru
                                            </label>
                                            <select
                                                name="status"
                                                className="bg-background w-full rounded-lg border px-3 py-2"
                                            >
                                                <option
                                                    value="pending"
                                                    selected={
                                                        report.status ===
                                                        'pending'
                                                    }
                                                >
                                                    Menunggu
                                                </option>
                                                <option
                                                    value="reviewing"
                                                    selected={
                                                        report.status ===
                                                        'reviewing'
                                                    }
                                                >
                                                    Sedang Ditinjau
                                                </option>
                                                <option
                                                    value="resolved"
                                                    selected={
                                                        report.status ===
                                                        'resolved'
                                                    }
                                                >
                                                    Selesai
                                                </option>
                                                <option
                                                    value="dismissed"
                                                    selected={
                                                        report.status ===
                                                        'dismissed'
                                                    }
                                                >
                                                    Ditolak
                                                </option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium">
                                                Catatan Admin
                                            </label>
                                            <textarea
                                                name="admin_note"
                                                value={adminNote}
                                                onChange={(e) =>
                                                    setAdminNote(e.target.value)
                                                }
                                                placeholder="Tambahkan catatan tentang penanganan laporan ini..."
                                                className="bg-background w-full resize-none rounded-lg border px-3 py-2"
                                                rows={4}
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            className="bg-tani-green hover:bg-tani-green/90 w-full rounded-lg px-4 py-2.5 font-medium text-white transition-colors"
                                        >
                                            Simpan Perubahan
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Quick Actions */}
                            {report.buyer && (
                                <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                    <h2 className="mb-4 font-semibold">
                                        Aksi Cepat
                                    </h2>
                                    <div className="space-y-2">
                                        <Link
                                            href={`/admin/verifications?buyer=${report.buyer.id}`}
                                            className="hover:bg-muted block w-full rounded-lg border px-4 py-2 text-center text-sm transition-colors"
                                        >
                                            Lihat Verifikasi Buyer
                                        </Link>
                                        <button
                                            onClick={() => {
                                                if (
                                                    confirm(
                                                        'Yakin ingin menonaktifkan buyer ini?',
                                                    )
                                                ) {
                                                    // TODO: Implement buyer suspension
                                                    alert(
                                                        'Fitur belum tersedia',
                                                    );
                                                }
                                            }}
                                            className="block w-full rounded-lg border border-red-200 px-4 py-2 text-center text-sm text-red-600 transition-colors hover:bg-red-50"
                                        >
                                            Nonaktifkan Buyer
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
