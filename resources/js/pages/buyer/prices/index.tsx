import { Head, usePage, Link } from '@inertiajs/react';
import { Scale, Save, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface PriceData {
    price: number;
    unit: string;
    confirmed_at: string;
    is_expired: boolean;
    days_since_confirm: number;
}

interface Grade {
    id: number;
    name: string;
    latest_price: PriceData | null;
}

interface BuyerCommodity {
    id: number;
    commodity: {
        name: string;
    };
    grades: Grade[];
}

interface PageProps {
    [key: string]: unknown;
    commodities: BuyerCommodity[];
}

export default function PricesIndex() {
    const { commodities } = usePage<PageProps>().props;

    const getPriceStatus = (days: number) => {
        if (days > 30)
            return {
                status: 'expired',
                label: 'Kedaluwarsa',
                icon: AlertTriangle,
                color: 'text-red-600 bg-red-50',
            };
        if (days > 25)
            return {
                status: 'stale',
                label: 'Perlu konfirmasi',
                icon: Clock,
                color: 'text-yellow-600 bg-yellow-50',
            };
        return {
            status: 'active',
            label: 'Aktif',
            icon: CheckCircle,
            color: 'text-green-600 bg-green-50',
        };
    };

    const formatDaysSince = (days: number) => {
        if (days === 0) return 'Hari ini';
        if (days === 1) return '1 hari lalu';
        return `${days} hari lalu`;
    };

    return (
        <>
            <Head title="Update Harga - TANI TECH" />

            <div className="bg-background min-h-screen">
                <header className="border-b bg-white dark:bg-zinc-900">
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
                            <Link
                                href="/buyer/dashboard"
                                className="text-muted-foreground text-sm"
                            >
                                Kembali
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold">Update Harga</h1>
                        <p className="text-muted-foreground">
                            Perbarui harga komoditas Anda
                        </p>
                    </div>

                    {/* Info Banner */}
                    <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
                        <p className="text-sm text-blue-800">
                            <strong>Tip:</strong> Harga yang tidak dikonfirmasi
                            lebih dari 30 hari akan ditandai sebagai kedaluwarsa
                            dan tidak akan ditampilkan kepada petani sebagai
                            harga aktif.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {commodities.map((bc) => (
                            <div
                                key={bc.id}
                                className="rounded-xl border bg-white dark:bg-zinc-800"
                            >
                                <div className="border-b p-6">
                                    <h2 className="text-lg font-semibold">
                                        {bc.commodity.name}
                                    </h2>
                                </div>
                                <div className="p-6">
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {bc.grades.map((grade) => {
                                            const days =
                                                grade.latest_price
                                                    ?.days_since_confirm || 0;
                                            const priceStatus =
                                                getPriceStatus(days);
                                            const StatusIcon = priceStatus.icon;

                                            return (
                                                <form
                                                    key={grade.id}
                                                    action={`/buyer/prices/${grade.id}`}
                                                    method="post"
                                                    className={`rounded-lg border p-4 ${
                                                        priceStatus.status ===
                                                        'expired'
                                                            ? 'border-red-300 bg-red-50/30'
                                                            : priceStatus.status ===
                                                                'stale'
                                                              ? 'border-yellow-300 bg-yellow-50/30'
                                                              : 'border-gray-200'
                                                    }`}
                                                >
                                                    <input
                                                        type="hidden"
                                                        name="_method"
                                                        value="PUT"
                                                    />
                                                    <div className="mb-3">
                                                        <span className="font-medium">
                                                            {grade.name}
                                                        </span>
                                                        {grade.latest_price && (
                                                            <>
                                                                <div className="text-muted-foreground text-xs">
                                                                    Terakhir: Rp{' '}
                                                                    {grade.latest_price.price.toLocaleString(
                                                                        'id-ID',
                                                                    )}
                                                                    /
                                                                    {
                                                                        grade
                                                                            .latest_price
                                                                            .unit
                                                                    }
                                                                </div>
                                                                <div
                                                                    className={`mt-1 flex items-center gap-1 text-xs ${priceStatus.color}`}
                                                                >
                                                                    <StatusIcon className="h-3 w-3" />
                                                                    <span>
                                                                        {formatDaysSince(
                                                                            days,
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="number"
                                                            name="price"
                                                            defaultValue={
                                                                grade
                                                                    .latest_price
                                                                    ?.price ||
                                                                ''
                                                            }
                                                            placeholder="Harga baru"
                                                            className="bg-background flex-1 rounded-lg border px-3 py-2 text-sm"
                                                            min="0"
                                                            required
                                                        />
                                                        <button
                                                            type="submit"
                                                            className="bg-tani-green hover:bg-tani-green/90 rounded-lg px-4 py-2 text-sm font-medium text-white"
                                                        >
                                                            <Save className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                    {priceStatus.status !==
                                                        'active' && (
                                                        <div className="mt-2 flex items-center gap-1 text-xs text-yellow-700">
                                                            <AlertTriangle className="h-3 w-3" />
                                                            {priceStatus.status ===
                                                            'expired'
                                                                ? 'Harga kedaluwarsa - perlu diperbarui'
                                                                : 'Harga perlu dikonfirmasi'}
                                                        </div>
                                                    )}
                                                </form>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {commodities.length === 0 && (
                            <div className="rounded-xl border bg-white p-12 text-center dark:bg-zinc-800">
                                <p className="text-muted-foreground mb-4">
                                    Belum ada komoditas aktif. Tambahkan
                                    komoditas terlebih dahulu.
                                </p>
                                <Link
                                    href="/buyer/commodities"
                                    className="text-tani-green font-medium hover:underline"
                                >
                                    Tambah Komoditas
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
