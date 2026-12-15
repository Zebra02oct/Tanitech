import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    MapPin,
    Check,
    ArrowRight,
    SlidersHorizontal,
    Star,
} from 'lucide-react';

// Type definitions
interface Commodity {
    id: number;
    name: string;
    slug: string;
}

interface Grade {
    id: number;
    name: string;
    latest_price: {
        price: string;
        unit: string;
        confirmed_at: string;
    } | null;
}

interface BuyerCommodity {
    commodity: Commodity;
    grades: Grade[];
}

interface Service {
    pickup_available: boolean;
    weighing_available: boolean;
}

interface Buyer {
    id: number;
    business_name: string;
    village: string;
    district: string;
    regency: string;
    verification_status: string;
    buyer_commodities: BuyerCommodity[];
    service: Service | null;
    average_rating?: number;
    total_reviews?: number;
}

interface Filters {
    commodity?: string;
    regency?: string;
    district?: string;
    sort?: string;
    direction?: string;
    verified_only?: string;
}

interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: { name: string }[];
}

interface PageProps {
    buyers: {
        data: Buyer[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    commodities: Commodity[];
    filters: Filters;
    auth: {
        user: AuthUser | null;
    };
    [key: string]: unknown; // Index signature for Inertia PageProps constraint
}

// Sorting options based on LAPORAN-TEKNIS.md Section 4.7
const SORT_OPTIONS = [
    { value: 'created_at', label: 'Terbaru' },
    { value: 'rating', label: 'Rating Tertinggi' },
    { value: 'price_low', label: 'Harga Terendah' },
    { value: 'price_high', label: 'Harga Tertinggi' },
    { value: 'pickup', label: 'Layanan Pickup' },
    { value: 'recent', label: 'Harga Terbaru Diperbarui' },
    { value: 'verified', label: 'Terverifikasi' },
];

export default function BuyersIndex() {
    const { buyers, commodities, filters, auth } = usePage<PageProps>().props;
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

    const formatPrice = (price: number, unit: string) => {
        return `Rp ${price.toLocaleString('id-ID')}/${unit}`;
    };

    const getLowestPrice = (
        buyer: Buyer,
    ): { price: number; unit: string } | null => {
        let lowest: { price: number; unit: string } | null = null;
        buyer.buyer_commodities.forEach((bc) => {
            bc.grades.forEach((grade) => {
                if (grade.latest_price) {
                    const price = Number(grade.latest_price.price);
                    if (!lowest || price < lowest.price) {
                        lowest = { price, unit: grade.latest_price.unit };
                    }
                }
            });
        });
        return lowest;
    };

    return (
        <>
            <Head title="Cari Pembeli - TANI TECH" />

            <div className="bg-background min-h-screen">
                {/* Header */}
                <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm dark:bg-zinc-900/80">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="flex items-center gap-2">
                                <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                    <svg
                                        className="h-6 w-6 text-white"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path d="M12 2L12 22M12 2C9 5 7 9 7 12M12 2C15 5 17 9 17 12" />
                                    </svg>
                                </div>
                                <span className="text-tani-green text-xl font-bold">
                                    TANI TECH
                                </span>
                            </Link>
                            <nav className="flex items-center gap-4">
                                <Link
                                    href="/buyers"
                                    className="text-tani-green text-sm font-medium"
                                >
                                    Cari Pembeli
                                </Link>
                                {auth.user ? (
                                    <Link
                                        href="/dashboard"
                                        className="text-muted-foreground hover:text-tani-green text-sm font-medium"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <Link
                                            href="/login"
                                            className="text-muted-foreground hover:text-tani-green text-sm font-medium"
                                        >
                                            Masuk
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white"
                                        >
                                            Daftar
                                        </Link>
                                    </div>
                                )}
                            </nav>
                        </div>
                    </div>
                </header>

                {/* Search & Filter Bar */}
                <div className="border-b bg-white dark:bg-zinc-900">
                    <div className="container mx-auto px-4 py-6">
                        {/* Main Search Row */}
                        <form
                            action="/buyers"
                            method="get"
                            className="mb-4 flex flex-col gap-4 lg:flex-row"
                        >
                            <select
                                name="commodity"
                                defaultValue={filters.commodity || ''}
                                className="bg-background flex-1 rounded-lg border px-4 py-2.5 text-sm lg:w-48 lg:flex-none"
                            >
                                <option value="">Semua Komoditas</option>
                                {commodities.map((c) => (
                                    <option key={c.id} value={c.slug}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="text"
                                name="regency"
                                placeholder="Kabupaten/Kota..."
                                defaultValue={filters.regency || ''}
                                className="bg-background flex-1 rounded-lg border px-4 py-2.5 text-sm lg:w-64 lg:flex-none"
                            />
                            <button
                                type="submit"
                                className="bg-tani-green hover:bg-tani-green/90 rounded-lg px-6 py-2.5 text-sm font-medium text-white transition-colors"
                            >
                                Cari
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setShowAdvancedFilters(!showAdvancedFilters)
                                }
                                className="bg-background hover:bg-muted flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition-colors"
                            >
                                <SlidersHorizontal className="h-4 w-4" />
                                Filter
                            </button>
                        </form>

                        {/* Advanced Filters Row */}
                        {showAdvancedFilters && (
                            <div className="bg-muted/50 mt-4 flex flex-col items-center gap-4 rounded-lg p-4 md:flex-row">
                                <div className="flex items-center gap-2">
                                    <label className="text-sm font-medium">
                                        Urutkan:
                                    </label>
                                    <select
                                        name="sort"
                                        defaultValue={
                                            filters.sort || 'created_at'
                                        }
                                        className="bg-background rounded-lg border px-3 py-2 text-sm"
                                    >
                                        {SORT_OPTIONS.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <label className="flex cursor-pointer items-center gap-2">
                                    <input
                                        type="checkbox"
                                        name="verified_only"
                                        value="1"
                                        defaultChecked={
                                            filters.verified_only === '1'
                                        }
                                        className="text-tani-green focus:ring-tani-green h-4 w-4 rounded border-gray-300"
                                    />
                                    <span className="text-sm">
                                        Hanya terverifikasi
                                    </span>
                                </label>

                                {(filters.sort ||
                                    filters.verified_only === '1') && (
                                    <Link
                                        href="/buyers"
                                        className="text-tani-green ml-auto text-sm hover:underline"
                                    >
                                        Reset filter
                                    </Link>
                                )}
                            </div>
                        )}

                        {/* Active Filters Display */}
                        {(filters.sort ||
                            filters.commodity ||
                            filters.regency ||
                            filters.verified_only) && (
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                {filters.sort && (
                                    <span className="bg-tani-green/10 text-tani-green flex items-center gap-1 rounded-full px-2 py-1 text-xs">
                                        Urutan:{' '}
                                        {SORT_OPTIONS.find(
                                            (o) => o.value === filters.sort,
                                        )?.label || filters.sort}
                                    </span>
                                )}
                                {filters.commodity && (
                                    <span className="bg-tani-green/10 text-tani-green rounded-full px-2 py-1 text-xs">
                                        {commodities.find(
                                            (c) => c.slug === filters.commodity,
                                        )?.name || filters.commodity}
                                    </span>
                                )}
                                {filters.regency && (
                                    <span className="bg-tani-green/10 text-tani-green rounded-full px-2 py-1 text-xs">
                                        {filters.regency}
                                    </span>
                                )}
                                {filters.verified_only === '1' && (
                                    <span className="bg-tani-green/10 text-tani-green flex items-center gap-1 rounded-full px-2 py-1 text-xs">
                                        <Check className="h-3 w-3" />
                                        Terverifikasi
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Results */}
                <div className="container mx-auto px-4 py-8">
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold">
                            {buyers.total} Pembeli Ditemukan
                        </h1>
                    </div>

                    {buyers.data.length === 0 ? (
                        <div className="py-12 text-center">
                            <p className="text-muted-foreground mb-4">
                                Belum ada pembeli yang sesuai dengan kriteria
                                Anda.
                            </p>
                            <Link
                                href="/buyers"
                                className="text-tani-green font-medium hover:underline"
                            >
                                Lihat semua pembeli
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {buyers.data.map((buyer) => {
                                const lowestPrice = getLowestPrice(buyer);
                                return (
                                    <Link
                                        key={buyer.id}
                                        href={`/buyers/${buyer.id}`}
                                        className="group hover:border-tani-green/50 block rounded-xl border bg-white transition-all hover:shadow-lg dark:bg-zinc-800"
                                    >
                                        <div className="p-6">
                                            <div className="mb-4 flex items-start justify-between">
                                                <div>
                                                    <h3 className="group-hover:text-tani-green text-lg font-semibold transition-colors">
                                                        {buyer.business_name}
                                                    </h3>
                                                    <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
                                                        <MapPin className="h-4 w-4" />
                                                        <span>
                                                            {buyer.regency ||
                                                                buyer.district ||
                                                                buyer.village}
                                                        </span>
                                                    </div>
                                                </div>
                                                {buyer.verification_status ===
                                                    'approved' && (
                                                    <span className="bg-tani-green/10 text-tani-green inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium">
                                                        <Check className="h-3 w-3" />
                                                        Terverifikasi
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mb-4 space-y-2">
                                                <div className="text-muted-foreground text-sm">
                                                    {buyer.buyer_commodities
                                                        .map(
                                                            (bc) =>
                                                                bc.commodity
                                                                    .name,
                                                        )
                                                        .join(', ')}
                                                </div>
                                                {lowestPrice && (
                                                    <div className="text-tani-green font-bold">
                                                        {formatPrice(
                                                            lowestPrice.price,
                                                            lowestPrice.unit,
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between border-t pt-4">
                                                <div className="text-muted-foreground flex items-center gap-3 text-sm">
                                                    {buyer.service
                                                        ?.pickup_available && (
                                                        <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-700">
                                                            Pickup
                                                        </span>
                                                    )}
                                                    {buyer.service
                                                        ?.weighing_available && (
                                                        <span className="rounded bg-purple-100 px-2 py-1 text-xs text-purple-700">
                                                            Timbang
                                                        </span>
                                                    )}
                                                </div>
                                                <ArrowRight className="text-muted-foreground group-hover:text-tani-green h-4 w-4 transition-all group-hover:translate-x-1" />
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {buyers.last_page > 1 && (
                        <div className="mt-8 flex justify-center gap-2">
                            {Array.from(
                                { length: buyers.last_page },
                                (_, i) => i + 1,
                            ).map((page) => (
                                <Link
                                    key={page}
                                    href={`/buyers?page=${page}`}
                                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                        page === buyers.current_page
                                            ? 'bg-tani-green text-white'
                                            : 'hover:border-tani-green border bg-white'
                                    }`}
                                >
                                    {page}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
