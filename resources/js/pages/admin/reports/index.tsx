import { Head, Link, usePage } from '@inertiajs/react';
import {
    Scale,
    AlertTriangle,
    CheckCircle,
    Clock,
    XCircle,
    Eye,
    Filter,
} from 'lucide-react';

interface Report {
    id: number;
    type: string;
    type_label: string;
    status: string;
    status_label: string;
    description: string;
    admin_note: string | null;
    created_at: string;
    reporter: {
        name: string;
    };
    buyer: {
        id: number;
        user: {
            name: string;
        };
        business_name: string;
    } | null;
    transaction: {
        id: number;
    } | null;
}

interface PageProps {
    [key: string]: unknown;
    reports: {
        data: Report[];
        total: number;
        links: any;
    };
    stats: {
        total: number;
        pending: number;
        reviewing: number;
        resolved: number;
        dismissed: number;
    };
    filters: {
        status?: string;
        type?: string;
    };
}

export default function ReportsIndex() {
    const { reports, stats, filters } = usePage<PageProps>().props;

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
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${badge.bg}`}
            >
                <Icon className="h-3 w-3" />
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
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const statCards = [
        {
            label: 'Total',
            value: stats.total,
            icon: AlertTriangle,
            color: 'text-gray-600',
        },
        {
            label: 'Menunggu',
            value: stats.pending,
            icon: Clock,
            color: 'text-yellow-600',
        },
        {
            label: 'Ditinjau',
            value: stats.reviewing,
            icon: Eye,
            color: 'text-blue-600',
        },
        {
            label: 'Selesai',
            value: stats.resolved,
            icon: CheckCircle,
            color: 'text-green-600',
        },
        {
            label: 'Ditolak',
            value: stats.dismissed,
            icon: XCircle,
            color: 'text-gray-500',
        },
    ];

    return (
        <>
            <Head title="Laporan - Admin TANI TECH" />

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
                                    href="/admin/dashboard"
                                    className="text-muted-foreground hover:text-tani-green text-sm"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/admin/verifications"
                                    className="text-muted-foreground hover:text-tani-green text-sm"
                                >
                                    Verifikasi
                                </Link>
                                <Link
                                    href="/admin/reports"
                                    className="text-tani-green text-sm font-medium"
                                >
                                    Laporan
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold">
                            Manajemen Laporan
                        </h1>
                        <p className="text-muted-foreground">
                            Tinjau dan kelola laporan dari petani
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;
                            return (
                                <div
                                    key={stat.label}
                                    className="rounded-xl border bg-white p-4 dark:bg-zinc-800"
                                >
                                    <div
                                        className={`mb-2 flex items-center gap-2 ${stat.color}`}
                                    >
                                        <Icon className="h-5 w-5" />
                                        <span className="text-sm font-medium">
                                            {stat.label}
                                        </span>
                                    </div>
                                    <div className="text-3xl font-bold">
                                        {stat.value}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Filters */}
                    <div className="mb-6 rounded-xl border bg-white p-4 dark:bg-zinc-800">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="text-muted-foreground h-4 w-4" />
                                <span className="text-sm font-medium">
                                    Filter:
                                </span>
                            </div>
                            <div className="flex gap-2">
                                <Link
                                    href="/admin/reports"
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                        !filters.status ||
                                        filters.status === 'all'
                                            ? 'bg-tani-green text-white'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                                >
                                    Semua
                                </Link>
                                <Link
                                    href="/admin/reports?status=pending"
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                        filters.status === 'pending'
                                            ? 'bg-yellow-500 text-white'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                                >
                                    Menunggu ({stats.pending})
                                </Link>
                                <Link
                                    href="/admin/reports?status=reviewing"
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                        filters.status === 'reviewing'
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                                >
                                    Ditinjau ({stats.reviewing})
                                </Link>
                                <Link
                                    href="/admin/reports?status=resolved"
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                        filters.status === 'resolved'
                                            ? 'bg-green-500 text-white'
                                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                    }`}
                                >
                                    Selesai
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Reports List */}
                    <div className="overflow-hidden rounded-xl border bg-white dark:bg-zinc-800">
                        {reports.data.length === 0 ? (
                            <div className="p-12 text-center">
                                <AlertTriangle className="text-muted-foreground/50 mx-auto mb-4 h-12 w-12" />
                                <h3 className="mb-2 text-lg font-semibold">
                                    Belum Ada Laporan
                                </h3>
                                <p className="text-muted-foreground">
                                    Belum ada laporan dari petani saat ini.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {reports.data.map((report) => (
                                    <div
                                        key={report.id}
                                        className="hover:bg-muted/30 p-6 transition-colors"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="mb-2 flex items-center gap-3">
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-xs font-medium ${getTypeBadge(report.type)}`}
                                                    >
                                                        {report.type_label}
                                                    </span>
                                                    {getStatusBadge(
                                                        report.status,
                                                    )}
                                                </div>
                                                <p className="text-foreground mb-3 line-clamp-2 text-sm">
                                                    {report.description}
                                                </p>
                                                <div className="text-muted-foreground flex items-center gap-4 text-xs">
                                                    <span>
                                                        Dilaporkan oleh:{' '}
                                                        {report.reporter.name}
                                                    </span>
                                                    {report.buyer && (
                                                        <span>
                                                            Buyer:{' '}
                                                            {
                                                                report.buyer
                                                                    .business_name
                                                            }
                                                        </span>
                                                    )}
                                                    <span>
                                                        {formatDate(
                                                            report.created_at,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                            <Link
                                                href={`/admin/reports/${report.id}`}
                                                className="bg-tani-green hover:bg-tani-green/90 ml-4 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
                                            >
                                                Detail
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {reports.links && reports.data.length > 0 && (
                            <div className="border-t p-4 dark:border-zinc-700">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground text-sm">
                                        Menampilkan {reports.data.length} dari{' '}
                                        {reports.total || reports.data.length}{' '}
                                        laporan
                                    </span>
                                    <div className="flex gap-2">
                                        {reports.links.prev && (
                                            <Link
                                                href={reports.links.prev}
                                                className="hover:bg-muted rounded-lg border px-3 py-1.5 text-sm"
                                            >
                                                ←
                                            </Link>
                                        )}
                                        {reports.links.next && (
                                            <Link
                                                href={reports.links.next}
                                                className="hover:bg-muted rounded-lg border px-3 py-1.5 text-sm"
                                            >
                                                →
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
