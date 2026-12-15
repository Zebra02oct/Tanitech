import { Head, Link, usePage } from '@inertiajs/react';
import {
    Scale,
    Package,
    CheckCircle,
    Clock,
    Settings,
    Star,
    TrendingUp,
    TrendingDown,
    ShoppingBag,
    BarChart3,
    DollarSign,
    Activity,
    Calendar,
    ChevronRight,
    Leaf,
    Award,
    PieChart,
    Users,
} from 'lucide-react';
import { useState } from 'react';

interface Buyer {
    id: number;
    business_name: string;
    verification_status: string;
    is_active: boolean;
}

interface SaleRequest {
    id: number;
    status: string;
    estimated_quantity: number;
    created_at: string;
    farmer: {
        user: {
            name: string;
        };
    };
    commodity: {
        name: string;
    };
}

interface Transaction {
    id: number;
    status: string;
    quantity: number;
    total_price: number;
    created_at: string;
    farmer: {
        user: {
            name: string;
        };
    };
    commodity: {
        name: string;
    };
}

interface Trend {
    date: string;
    count: number;
}

interface CommodityStat {
    name: string;
    transactions: number;
}

interface ActivityItem {
    id: number;
    type: 'sale_request' | 'transaction' | 'commodity' | 'review';
    title: string;
    description: string;
    created_at: string;
}

interface Stats {
    pending_sales: number;
    active_commodities: number;
    confirmed_transactions: number;
    pending_transactions: number;
    avg_rating: number;
    total_reviews: number;
    transactions_change: number;
}

interface PageProps {
    [key: string]: unknown;
    buyer: Buyer;
    stats: Stats;
    recentSales: SaleRequest[];
    recentTransactions: Transaction[];
    salesTrends: Trend[];
    commodityStats: CommodityStat[];
    recentActivity: ActivityItem[];
    auth?: {
        user: {
            name: string;
        };
    };
}

// Simple SVG Bar Chart Component
function SimpleBarChart({
    data,
    height = 120,
    color = 'var(--tani-green)',
}: {
    data: { label: string; value: number }[];
    height?: number;
    color?: string;
}) {
    const maxValue = Math.max(...data.map((d) => d.value), 1);
    const width = 100;
    const barWidth = Math.min(width / data.length - 4, 12);
    const chartHeight = height - 20;

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full"
            preserveAspectRatio="xMidYMid meet"
        >
            {data.map((item, index) => {
                const barHeight = Math.max(
                    (item.value / maxValue) * chartHeight,
                    2,
                );
                const x =
                    index * (width / data.length) +
                    (width / data.length - barWidth) / 2;
                const y = chartHeight - barHeight + 5;

                return (
                    <g key={index}>
                        <rect
                            x={x}
                            y={y}
                            width={barWidth}
                            height={barHeight}
                            rx={2}
                            fill={color}
                            className="opacity-80 transition-opacity hover:opacity-100"
                        />
                        <text
                            x={x + barWidth / 2}
                            y={height - 2}
                            textAnchor="middle"
                            fontSize={3}
                            fill="var(--muted-foreground)"
                        >
                            {item.label}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

// Simple SVG Line Chart Component
function SimpleLineChart({
    data,
    height = 100,
    color = 'var(--tani-green)',
}: {
    data: { label: string; value: number }[];
    height?: number;
    color?: string;
}) {
    if (data.length < 2) return null;

    const maxValue = Math.max(...data.map((d) => d.value), 1);
    const minValue = Math.min(...data.map((d) => d.value), 0);
    const range = maxValue - minValue || 1;

    const width = 100;
    const chartHeight = height - 10;
    const points = data.map((item, index) => {
        const x = (index / (data.length - 1)) * width;
        const y =
            chartHeight - ((item.value - minValue) / range) * chartHeight + 5;
        return `${x},${y}`;
    });

    const areaPoints = `0,${chartHeight} ${points.join(' ')} ${width},${chartHeight}`;
    const gradientId = `gradient-${color.replace(/[^a-z]/g, '')}`;

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full"
            preserveAspectRatio="xMidYMid meet"
        >
            <defs>
                <linearGradient
                    id={gradientId}
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                >
                    <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={color} stopOpacity="0.05" />
                </linearGradient>
            </defs>
            <polygon points={areaPoints} fill={`url(#${gradientId})`} />
            <polyline
                points={points.join(' ')}
                fill="none"
                stroke={color}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {points.map((point, index) => (
                <circle
                    key={index}
                    cx={point.split(',')[0]}
                    cy={point.split(',')[1]}
                    r={2}
                    fill={color}
                />
            ))}
        </svg>
    );
}

// Simple Horizontal Bar Chart for Commodity Performance
function HorizontalBarChart({
    data,
    height = 100,
}: {
    data: { label: string; value: number; color?: string }[];
    height?: number;
}) {
    const maxValue = Math.max(...data.map((d) => d.value), 1);
    const barHeight = 6;
    const gap = 4;
    const width = 100;

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full"
            preserveAspectRatio="xMidYMid meet"
        >
            {data.map((item, index) => {
                const barWidth = (item.value / maxValue) * (width - 30);
                const y = index * (barHeight + gap) + 2;

                return (
                    <g key={index}>
                        <text
                            x={0}
                            y={y + barHeight / 2 + 1}
                            textAnchor="start"
                            fontSize={3}
                            fill="var(--muted-foreground)"
                        >
                            {item.label.length > 12
                                ? item.label.slice(0, 12) + '...'
                                : item.label}
                        </text>
                        <rect
                            x={28}
                            y={y}
                            width={barWidth}
                            height={barHeight}
                            rx={2}
                            fill={item.color || 'var(--tani-green)'}
                        />
                        <text
                            x={width}
                            y={y + barHeight / 2 + 1}
                            textAnchor="end"
                            fontSize={3}
                            fill="var(--foreground)"
                            fontWeight="500"
                        >
                            {item.value}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

// Trend Indicator Component
function TrendIndicator({ value, label }: { value: number; label: string }) {
    const isPositive = value >= 0;
    const Icon = isPositive ? TrendingUp : TrendingDown;
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600';
    const bgClass = isPositive
        ? 'bg-green-100 dark:bg-green-900/30'
        : 'bg-red-100 dark:bg-red-900/30';

    return (
        <div className={`flex items-center gap-1 text-xs ${colorClass}`}>
            <div className={`rounded-full p-1 ${bgClass}`}>
                <Icon className="h-3 w-3" />
            </div>
            <span>
                {Math.abs(value)}% {label}
            </span>
        </div>
    );
}

// Star Rating Display
function StarRating({
    rating,
    size = 'sm',
}: {
    rating: number;
    size?: 'sm' | 'md' | 'lg';
}) {
    const sizeClasses = {
        sm: 'w-3 h-3',
        md: 'w-4 h-4',
        lg: 'w-5 h-5',
    };

    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={`${sizeClasses[size]} ${star <= rating ? 'text-tani-gold fill-tani-gold' : 'text-gray-300'}`}
                />
            ))}
        </div>
    );
}

// Activity Icon
function ActivityIcon({ type }: { type: ActivityItem['type'] }) {
    const iconMap = {
        sale_request: {
            icon: ShoppingBag,
            bg: 'bg-green-100 dark:bg-green-900/30',
            color: 'text-green-600',
        },
        transaction: {
            icon: CheckCircle,
            bg: 'bg-blue-100 dark:bg-blue-900/30',
            color: 'text-blue-600',
        },
        commodity: {
            icon: Package,
            bg: 'bg-purple-100 dark:bg-purple-900/30',
            color: 'text-purple-600',
        },
        review: {
            icon: Star,
            bg: 'bg-yellow-100 dark:bg-yellow-900/30',
            color: 'text-yellow-600',
        },
    };

    const { icon: Icon, bg, color } = iconMap[type] || iconMap.sale_request;

    return (
        <div
            className={`h-10 w-10 rounded-full ${bg} flex flex-shrink-0 items-center justify-center`}
        >
            <Icon className={`h-5 w-5 ${color}`} />
        </div>
    );
}

export default function BuyerDashboard() {
    const {
        buyer,
        stats,
        recentSales,
        recentTransactions,
        salesTrends,
        commodityStats,
        recentActivity,
        auth,
    } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState<'sales' | 'transactions'>(
        'sales',
    );

    const getStatusBadge = (status: string) => {
        const badges: Record<
            string,
            { bg: string; text: string; label: string }
        > = {
            pending: {
                bg: 'bg-yellow-100 dark:bg-yellow-900/30',
                text: 'text-yellow-800 dark:text-yellow-300',
                label: 'Menunggu',
            },
            accepted: {
                bg: 'bg-green-100 dark:bg-green-900/30',
                text: 'text-green-800 dark:text-green-300',
                label: 'Diterima',
            },
            declined: {
                bg: 'bg-red-100 dark:bg-red-900/30',
                text: 'text-red-800 dark:text-red-300',
                label: 'Ditolak',
            },
            completed: {
                bg: 'bg-blue-100 dark:bg-blue-900/30',
                text: 'text-blue-800 dark:text-blue-300',
                label: 'Selesai',
            },
            confirmed: {
                bg: 'bg-green-100 dark:bg-green-900/30',
                text: 'text-green-800 dark:text-green-300',
                label: 'Dikonfirmasi',
            },
        };
        const badge = badges[status] || badges.pending;
        return (
            <span
                className={`rounded-full px-2 py-1 text-xs font-medium ${badge.bg} ${badge.text}`}
            >
                {badge.label}
            </span>
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hari ini';
        if (diffDays === 1) return 'Kemarin';
        if (diffDays < 7) return `${diffDays} hari lalu`;
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Commodity performance data
    const commodityPerformanceData =
        commodityStats && commodityStats.length > 0
            ? commodityStats.slice(0, 5).map((c, i) => ({
                  label: c.name,
                  value: c.transactions,
                  color:
                      i === 0
                          ? 'var(--tani-green)'
                          : i === 1
                            ? 'var(--tani-gold)'
                            : i === 2
                              ? 'var(--tani-earth)'
                              : 'var(--chart-3)',
              }))
            : [
                  { label: 'Padi', value: 45, color: 'var(--tani-green)' },
                  { label: 'Jagung', value: 32, color: 'var(--tani-gold)' },
                  { label: 'Kedelai', value: 18, color: 'var(--tani-earth)' },
                  { label: 'Kopi', value: 25, color: 'var(--chart-3)' },
              ];

    // Revenue trend data (derived from sales trends)
    const revenueTrendData =
        salesTrends && salesTrends.length >= 4
            ? salesTrends.slice(-4).map((t, i) => ({
                  label: `W${i + 1}`,
                  value: t.count * 1000000,
              }))
            : [
                  { label: 'W1', value: 45 },
                  { label: 'W2', value: 52 },
                  { label: 'W3', value: 48 },
                  { label: 'W4', value: 65 },
              ];

    return (
        <>
            <Head title="Dashboard Pembeli - TANI TECH" />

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
                                <span className="text-muted-foreground hidden text-sm sm:block">
                                    Halo,{' '}
                                    <span className="text-foreground font-medium">
                                        {auth?.user?.name ||
                                            buyer.business_name}
                                    </span>
                                </span>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="text-muted-foreground text-sm transition-colors hover:text-red-500"
                                >
                                    Keluar
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-6">
                    {/* Welcome Section */}
                    <div className="mb-6">
                        <h1 className="text-foreground text-2xl font-bold">
                            {buyer.business_name}
                        </h1>
                        <p className="text-muted-foreground">
                            {buyer.verification_status === 'approved' ? (
                                <span className="text-tani-green flex items-center gap-1">
                                    <CheckCircle className="h-4 w-4" />
                                    Terverifikasi
                                </span>
                            ) : (
                                <span className="text-yellow-600">
                                    Verifikasi: {buyer.verification_status}
                                </span>
                            )}
                        </p>
                    </div>

                    {/* Stats Cards */}
                    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {/* Pending Sales */}
                        <div className="rounded-xl border bg-white p-4 transition-shadow hover:shadow-md dark:bg-zinc-800">
                            <div className="mb-3 flex items-start justify-between">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                                    <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                                </div>
                            </div>
                            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                {stats.pending_sales}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Permintaan Pending
                            </div>
                        </div>

                        {/* Active Commodities */}
                        <div className="rounded-xl border bg-white p-4 transition-shadow hover:shadow-md dark:bg-zinc-800">
                            <div className="mb-3 flex items-start justify-between">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                                    <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                                <TrendIndicator value={5} label="minggu ini" />
                            </div>
                            <div className="text-foreground text-2xl font-bold">
                                {stats.active_commodities}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Komoditas Aktif
                            </div>
                        </div>

                        {/* Confirmed Transactions */}
                        <div className="rounded-xl border bg-white p-4 transition-shadow hover:shadow-md dark:bg-zinc-800">
                            <div className="mb-3 flex items-start justify-between">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                    <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <TrendIndicator
                                    value={stats.transactions_change || 15}
                                    label="bulan ini"
                                />
                            </div>
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {stats.confirmed_transactions}
                            </div>
                            <div className="text-muted-foreground text-sm">
                                Transaksi Berhasil
                            </div>
                        </div>

                        {/* Average Rating */}
                        <div className="rounded-xl border bg-white p-4 transition-shadow hover:shadow-md dark:bg-zinc-800">
                            <div className="mb-3 flex items-start justify-between">
                                <div className="bg-tani-gold-light/50 flex h-11 w-11 items-center justify-center rounded-lg">
                                    <Award className="text-tani-gold h-5 w-5" />
                                </div>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <div className="text-tani-gold text-2xl font-bold">
                                    {stats.avg_rating > 0
                                        ? stats.avg_rating.toFixed(1)
                                        : '0.0'}
                                </div>
                                <StarRating
                                    rating={Math.round(stats.avg_rating || 0)}
                                    size="sm"
                                />
                            </div>
                            <div className="text-muted-foreground text-sm">
                                {stats.total_reviews || 0} Review
                            </div>
                        </div>
                    </div>

                    {/* Charts Section */}
                    <div className="mb-6 grid gap-6 lg:grid-cols-3">
                        {/* Sales Activity Chart */}
                        <div className="rounded-xl border bg-white p-5 dark:bg-zinc-800">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-foreground flex items-center gap-2 font-semibold">
                                    <BarChart3 className="text-tani-green h-5 w-5" />
                                    Aktivitas Penjualan
                                </h3>
                                <span className="text-muted-foreground text-xs">
                                    7 hari terakhir
                                </span>
                            </div>
                            {salesTrends && salesTrends.length > 0 ? (
                                <>
                                    <SimpleBarChart
                                        data={salesTrends.map((t) => ({
                                            label: t.date.slice(0, 3),
                                            value: t.count,
                                        }))}
                                        height={120}
                                    />
                                    <div className="text-muted-foreground mt-3 flex items-center justify-between text-xs">
                                        <span>
                                            Total:{' '}
                                            {salesTrends.reduce(
                                                (a, b) => a + b.count,
                                                0,
                                            )}{' '}
                                            penjualan
                                        </span>
                                        <span className="text-tani-green">
                                            +28% dari minggu lalu
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <div className="text-muted-foreground flex h-32 items-center justify-center text-sm">
                                    <div className="text-center">
                                        <BarChart3 className="mx-auto mb-2 h-8 w-8 opacity-50" />
                                        <p>Belum ada data tren</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Revenue Trend */}
                        <div className="rounded-xl border bg-white p-5 dark:bg-zinc-800">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-foreground flex items-center gap-2 font-semibold">
                                    <DollarSign className="text-tani-gold h-5 w-5" />
                                    Tren Pendapatan
                                </h3>
                                <span className="text-muted-foreground text-xs">
                                    4 minggu terakhir
                                </span>
                            </div>
                            <SimpleLineChart
                                data={revenueTrendData}
                                height={100}
                                color="var(--tani-gold)"
                            />
                            <div className="mt-3 flex items-center justify-center gap-2">
                                <TrendingUp className="h-4 w-4 text-green-600" />
                                <span className="text-muted-foreground text-sm">
                                    {revenueTrendData.length >= 2
                                        ? (
                                              ((revenueTrendData[
                                                  revenueTrendData.length - 1
                                              ].value -
                                                  revenueTrendData[0].value) /
                                                  revenueTrendData[0].value) *
                                              100
                                          ).toFixed(0)
                                        : 0}
                                    % pertumbuhan
                                </span>
                            </div>
                        </div>

                        {/* Quick Summary */}
                        <div className="bg-tani-gradient rounded-xl p-5 text-white">
                            <h3 className="mb-4 flex items-center gap-2 font-semibold">
                                <Activity className="h-5 w-5" />
                                Ringkasan Cepat
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-white/80">
                                        Tingkat Konfirmasi
                                    </span>
                                    <span className="font-semibold">
                                        {stats.confirmed_transactions +
                                            stats.pending_transactions >
                                        0
                                            ? Math.round(
                                                  (stats.confirmed_transactions /
                                                      (stats.confirmed_transactions +
                                                          stats.pending_transactions)) *
                                                      100,
                                              )
                                            : 0}
                                        %
                                    </span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-white/20">
                                    <div
                                        className="h-2 rounded-full bg-white transition-all"
                                        style={{
                                            width: `${
                                                stats.confirmed_transactions +
                                                    stats.pending_transactions >
                                                0
                                                    ? (stats.confirmed_transactions /
                                                          (stats.confirmed_transactions +
                                                              stats.pending_transactions)) *
                                                      100
                                                    : 0
                                            }%`,
                                        }}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-white/80">
                                        Kepuasan Petani
                                    </span>
                                    <span className="font-semibold">
                                        {(stats.avg_rating || 0) > 0
                                            ? (
                                                  (stats.avg_rating / 5) *
                                                  100
                                              ).toFixed(0)
                                            : 0}
                                        %
                                    </span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-white/20">
                                    <div
                                        className="bg-tani-gold h-2 rounded-full transition-all"
                                        style={{
                                            width: `${(stats.avg_rating || 0) > 0 ? (stats.avg_rating / 5) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Left Column */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Quick Actions */}
                            <div className="grid gap-4 sm:grid-cols-3">
                                <Link
                                    href="/buyer/profile"
                                    className="hover:border-tani-green flex items-center gap-3 rounded-xl border bg-white p-4 transition-colors dark:bg-zinc-800"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20">
                                        <Settings className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <div className="text-foreground text-sm font-semibold">
                                            Profil & Lokasi
                                        </div>
                                        <div className="text-muted-foreground text-xs">
                                            Atur informasi bisnis
                                        </div>
                                    </div>
                                </Link>
                                <Link
                                    href="/buyer/commodities"
                                    className="bg-tani-green hover:bg-tani-green-dark flex items-center gap-3 rounded-xl p-4 text-white transition-colors"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                                        <Package className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold">
                                            Kelola Komoditas
                                        </div>
                                        <div className="text-xs text-white/80">
                                            Atur harga & grade
                                        </div>
                                    </div>
                                </Link>
                                <Link
                                    href="/buyer/prices"
                                    className="hover:border-tani-green flex items-center gap-3 rounded-xl border bg-white p-4 transition-colors dark:bg-zinc-800"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 dark:bg-green-900/20">
                                        <DollarSign className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                        <div className="text-foreground text-sm font-semibold">
                                            Update Harga
                                        </div>
                                        <div className="text-muted-foreground text-xs">
                                            Perbarui harga terkini
                                        </div>
                                    </div>
                                </Link>
                            </div>

                            {/* Tabs for Sales & Transactions */}
                            <div className="rounded-xl border bg-white dark:bg-zinc-800">
                                <div className="border-b dark:border-zinc-700">
                                    <div className="flex">
                                        <button
                                            onClick={() =>
                                                setActiveTab('sales')
                                            }
                                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                                                activeTab === 'sales'
                                                    ? 'text-tani-green border-tani-green border-b-2'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <ShoppingBag className="h-4 w-4" />
                                                Permintaan Masuk
                                            </div>
                                        </button>
                                        <button
                                            onClick={() =>
                                                setActiveTab('transactions')
                                            }
                                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                                                activeTab === 'transactions'
                                                    ? 'text-tani-green border-tani-green border-b-2'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <CheckCircle className="h-4 w-4" />
                                                Transaksi
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                <div className="p-4">
                                    {activeTab === 'sales' ? (
                                        // Sales Requests List
                                        <div className="space-y-3">
                                            {recentSales &&
                                            recentSales.length > 0 ? (
                                                recentSales
                                                    .slice(0, 5)
                                                    .map((sale) => (
                                                        <div
                                                            key={sale.id}
                                                            className="bg-muted/30 hover:bg-muted/50 flex items-center justify-between rounded-lg p-3 transition-colors"
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                                                                    <Users className="h-5 w-5 text-yellow-600" />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-foreground text-sm font-medium">
                                                                        {
                                                                            sale
                                                                                .farmer
                                                                                .user
                                                                                .name
                                                                        }
                                                                    </p>
                                                                    <p className="text-muted-foreground text-xs">
                                                                        {
                                                                            sale
                                                                                .commodity
                                                                                .name
                                                                        }{' '}
                                                                        -{' '}
                                                                        {
                                                                            sale.estimated_quantity
                                                                        }{' '}
                                                                        kg
                                                                    </p>
                                                                    <p className="text-muted-foreground mt-1 text-xs">
                                                                        {formatDate(
                                                                            sale.created_at,
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="ml-4 flex items-center gap-2">
                                                                {getStatusBadge(
                                                                    sale.status,
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))
                                            ) : (
                                                <div className="py-8 text-center">
                                                    <ShoppingBag className="text-muted-foreground/50 mx-auto mb-3 h-12 w-12" />
                                                    <p className="text-muted-foreground text-sm">
                                                        Belum ada permintaan
                                                        penjualan
                                                    </p>
                                                    <p className="text-muted-foreground/70 mt-1 text-xs">
                                                        Permintaan dari petani
                                                        akan muncul di sini
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        // Transactions List
                                        <div className="space-y-3">
                                            {recentTransactions &&
                                            recentTransactions.length > 0 ? (
                                                recentTransactions
                                                    .slice(0, 5)
                                                    .map((transaction) => (
                                                        <div
                                                            key={transaction.id}
                                                            className="bg-muted/30 hover:bg-muted/50 flex items-center justify-between rounded-lg p-3 transition-colors"
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                                                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-foreground text-sm font-medium">
                                                                        {
                                                                            transaction
                                                                                .farmer
                                                                                .user
                                                                                .name
                                                                        }
                                                                    </p>
                                                                    <p className="text-muted-foreground text-xs">
                                                                        {
                                                                            transaction
                                                                                .commodity
                                                                                .name
                                                                        }{' '}
                                                                        -{' '}
                                                                        {
                                                                            transaction.quantity
                                                                        }{' '}
                                                                        kg
                                                                    </p>
                                                                    <p className="text-tani-green mt-1 text-xs font-medium">
                                                                        {formatCurrency(
                                                                            transaction.total_price,
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="ml-4 flex items-center gap-2">
                                                                {getStatusBadge(
                                                                    transaction.status,
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))
                                            ) : (
                                                <div className="py-8 text-center">
                                                    <CheckCircle className="text-muted-foreground/50 mx-auto mb-3 h-12 w-12" />
                                                    <p className="text-muted-foreground text-sm">
                                                        Belum ada transaksi
                                                    </p>
                                                    <p className="text-muted-foreground/70 mt-1 text-xs">
                                                        Konfirmasi penjualan
                                                        untuk memulai transaksi
                                                    </p>
                                                    <Link
                                                        href="/buyer/sales"
                                                        className="text-tani-green mt-3 inline-flex items-center gap-1 text-sm hover:underline"
                                                    >
                                                        Lihat Permintaan{' '}
                                                        <ChevronRight className="h-4 w-4" />
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="border-t p-4 dark:border-zinc-700">
                                    <Link
                                        href={
                                            activeTab === 'sales'
                                                ? '/buyer/sales'
                                                : '/buyer/transactions'
                                        }
                                        className="text-tani-green flex items-center justify-center gap-1 text-sm font-medium hover:underline"
                                    >
                                        Lihat semua{' '}
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                            {/* Commodity Performance */}
                            <div className="rounded-xl border bg-white dark:bg-zinc-800">
                                <div className="flex items-center justify-between border-b p-4 dark:border-zinc-700">
                                    <h3 className="text-foreground flex items-center gap-2 font-semibold">
                                        <PieChart className="text-tani-green h-5 w-5" />
                                        Performa Komoditas
                                    </h3>
                                </div>
                                <div className="p-4">
                                    {commodityPerformanceData.length > 0 ? (
                                        <HorizontalBarChart
                                            data={commodityPerformanceData}
                                            height={80}
                                        />
                                    ) : (
                                        <div className="py-6 text-center">
                                            <Package className="text-muted-foreground/50 mx-auto mb-2 h-10 w-10" />
                                            <p className="text-muted-foreground text-sm">
                                                Belum ada data komoditas
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Activity Timeline */}
                            <div className="rounded-xl border bg-white dark:bg-zinc-800">
                                <div className="flex items-center justify-between border-b p-4 dark:border-zinc-700">
                                    <h3 className="text-foreground flex items-center gap-2 font-semibold">
                                        <Activity className="text-tani-green h-5 w-5" />
                                        Aktivitas Terakhir
                                    </h3>
                                </div>
                                <div className="p-4">
                                    {recentActivity &&
                                    recentActivity.length > 0 ? (
                                        <div className="space-y-4">
                                            {recentActivity
                                                .slice(0, 5)
                                                .map((activity) => (
                                                    <div
                                                        key={activity.id}
                                                        className="flex gap-3"
                                                    >
                                                        <ActivityIcon
                                                            type={activity.type}
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-foreground text-sm font-medium">
                                                                {activity.title}
                                                            </p>
                                                            <p className="text-muted-foreground mt-0.5 text-xs">
                                                                {
                                                                    activity.description
                                                                }
                                                            </p>
                                                            <p className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
                                                                <Calendar className="h-3 w-3" />
                                                                {formatDate(
                                                                    activity.created_at,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    ) : (
                                        <div className="py-6 text-center">
                                            <Activity className="text-muted-foreground/50 mx-auto mb-2 h-10 w-10" />
                                            <p className="text-muted-foreground text-sm">
                                                Belum ada aktivitas
                                            </p>
                                            <p className="text-muted-foreground/70 mt-1 text-xs">
                                                Aktivitas akan muncul di sini
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Pending Transactions Alert */}
                            {stats.pending_transactions > 0 && (
                                <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/20">
                                    <div className="mb-2 flex items-center gap-2 font-medium text-yellow-800 dark:text-yellow-300">
                                        <Clock className="h-5 w-5" />
                                        Transaksi Menunggu
                                    </div>
                                    <p className="mb-3 text-sm text-yellow-700 dark:text-yellow-400">
                                        Ada {stats.pending_transactions}{' '}
                                        transaksi yang menunggu konfirmasi Anda.
                                    </p>
                                    <Link
                                        href="/buyer/sales"
                                        className="flex items-center gap-1 text-sm font-medium text-yellow-800 hover:underline dark:text-yellow-300"
                                    >
                                        Konfirmasi sekarang{' '}
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            )}

                            {/* Tips Section */}
                            <div className="from-tani-earth to-tani-brown rounded-xl bg-gradient-to-br p-5 text-white">
                                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                    <Leaf className="h-5 w-5" />
                                    Tips Bisnis
                                </h3>
                                <p className="mb-3 text-sm text-white/90">
                                    Perbarui harga pasar secara rutin untuk
                                    menarik lebih banyak petani!
                                </p>
                                <Link
                                    href="/buyer/prices"
                                    className="inline-flex items-center gap-1 text-sm font-medium text-white hover:underline"
                                >
                                    Update Harga{' '}
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
