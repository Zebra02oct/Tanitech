import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    MapPin,
    Phone,
    Star,
    Check,
    Truck,
    Scale,
    Clock,
    MessageSquare,
    Package,
    Heart,
    AlertTriangle,
    Info,
} from 'lucide-react';
import SaleRequestModal from '@/components/sale-request-modal';

interface Grade {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    latest_price: {
        price: number;
        unit: string;
        confirmed_at: string;
        days_since_confirm: number | null;
        is_expired: boolean;
    } | null;
}

interface BuyerCommodity {
    commodity: {
        id: number;
        name: string;
        unit: string;
    };
    grades: Grade[];
}

interface Review {
    id: number;
    price_rating: number;
    weighing_rating: number;
    payment_rating: number;
    service_rating: number;
    overall_rating: number;
    comment: string | null;
    created_at: string;
    farmer: {
        user: {
            name: string;
        };
    };
}

interface Buyer {
    id: number;
    business_name: string;
    description: string | null;
    phone: string;
    village: string;
    district: string;
    regency: string;
    province: string;
    verification_status: string;
    verified_at: string | null;
    is_active: boolean;
    buyer_commodities: BuyerCommodity[];
    service: {
        pickup_available: boolean;
        weighing_available: boolean;
        payment_method: string | null;
        minimum_quantity: number | null;
        pickup_minimum_quantity: number | null;
        pickup_notes: string | null;
    } | null;
}

interface Role {
    name: string;
}

interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: Role[];
}

interface PageProps {
    buyer: Buyer;
    avgRatings: {
        price_rating: number;
        weighing_rating: number;
        payment_rating: number;
        service_rating: number;
        overall_rating: number;
    } | null;
    verifiedTransactions: number;
    auth: {
        user: AuthUser | null;
    };
    isFavorite: boolean;
    recentReviews: Review[];
    [key: string]: unknown; // Index signature for Inertia PageProps constraint
}

export default function BuyerShow() {
    const {
        buyer,
        avgRatings,
        verifiedTransactions,
        auth,
        isFavorite,
        recentReviews,
    } = usePage<PageProps>().props;
    const [showSaleRequest, setShowSaleRequest] = useState(false);

    const formatPrice = (price: number, unit: string) => {
        return `Rp ${price.toLocaleString('id-ID')}/${unit}`;
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getTimeAgo = (date: string) => {
        const seconds = Math.floor(
            (new Date().getTime() - new Date(date).getTime()) / 1000,
        );
        const days = Math.floor(seconds / 86400);
        if (days === 0) return 'Hari ini';
        if (days === 1) return 'Kemarin';
        if (days < 7) return `${days} hari lalu`;
        if (days < 30) return `${Math.floor(days / 7)} minggu lalu`;
        return formatDate(date);
    };

    const getWhatsAppUrl = () => {
        const phone = buyer.phone.replace(/[^0-9]/g, '');
        const formattedPhone = phone.startsWith('0')
            ? '62' + phone.slice(1)
            : phone;
        return `https://wa.me/${formattedPhone}`;
    };

    const isFarmer =
        auth.user?.roles?.some((r) => r.name === 'farmer') ?? false;

    const StarRating = ({
        rating,
        size = 'sm',
    }: {
        rating: number;
        size?: 'sm' | 'lg';
    }) => {
        const starSize = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
        return (
            <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`${starSize} ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                ))}
            </div>
        );
    };

    const RatingBar = ({ label, value }: { label: string; value: number }) => (
        <div className="flex items-center gap-3">
            <span className="text-muted-foreground w-24 text-sm">{label}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                <div
                    className="h-full rounded-full bg-yellow-400"
                    style={{ width: `${(value / 5) * 100}%` }}
                />
            </div>
            <span className="w-8 text-sm font-medium">{value.toFixed(1)}</span>
        </div>
    );

    return (
        <>
            <Head title={`${buyer.business_name} - TANI TECH`} />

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
                                    className="text-muted-foreground hover:text-tani-green text-sm font-medium"
                                >
                                    Kembali
                                </Link>
                                {auth.user ? (
                                    <Link
                                        href="/dashboard"
                                        className="text-muted-foreground hover:text-tani-green text-sm font-medium"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="text-tani-green text-sm font-medium"
                                    >
                                        Masuk
                                    </Link>
                                )}
                            </nav>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-8">
                    <div className="grid gap-8 lg:grid-cols-3">
                        {/* Main Content */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Profile Header */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <div className="mb-4 flex items-start justify-between">
                                    <div>
                                        <h1 className="text-2xl font-bold">
                                            {buyer.business_name}
                                        </h1>
                                        <div className="text-muted-foreground mt-1 flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            <span>
                                                {[
                                                    buyer.village,
                                                    buyer.district,
                                                    buyer.regency,
                                                ]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {buyer.verification_status ===
                                            'approved' && (
                                            <div className="group relative">
                                                <span className="bg-tani-green/10 text-tani-green inline-flex cursor-help items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium">
                                                    <Check className="h-4 w-4" />
                                                    Terverifikasi
                                                    <Info className="h-3 w-3 opacity-60" />
                                                </span>
                                                {/* Tooltip */}
                                                <div className="text-muted-foreground invisible absolute top-full right-0 z-50 mt-2 w-64 rounded-lg border bg-white p-3 text-xs opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100 dark:bg-zinc-800">
                                                    <p className="text-foreground mb-1 font-medium">
                                                        Apa arti terverifikasi?
                                                    </p>
                                                    <p>
                                                        Buyer terverifikasi
                                                        berarti data dan
                                                        identitas usahanya telah
                                                        diperiksa oleh Admin.
                                                        Status ini bukan jaminan
                                                        bahwa seluruh transaksi
                                                        akan selalu berjalan
                                                        tanpa masalah.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                        {auth.user && isFarmer && (
                                            <form
                                                action={`/farmer/favorites/${buyer.id}`}
                                                method="post"
                                            >
                                                <input
                                                    type="hidden"
                                                    name="_method"
                                                    value={
                                                        isFavorite
                                                            ? 'DELETE'
                                                            : 'POST'
                                                    }
                                                />
                                                <button
                                                    type="submit"
                                                    className={`rounded-lg p-2 transition-colors ${
                                                        isFavorite
                                                            ? 'bg-red-100 text-red-500 hover:bg-red-200'
                                                            : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                                                    }`}
                                                >
                                                    <Heart
                                                        className={`h-5 w-5 ${isFavorite ? 'fill-red-500' : ''}`}
                                                    />
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                </div>

                                {buyer.description && (
                                    <p className="text-muted-foreground mb-4">
                                        {buyer.description}
                                    </p>
                                )}

                                <div className="flex flex-wrap items-center gap-3">
                                    <a
                                        href={getWhatsAppUrl()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-4 py-2 font-medium text-white transition-colors hover:bg-green-600"
                                    >
                                        <Phone className="h-4 w-4" />
                                        Hubungi via WhatsApp
                                    </a>

                                    {auth.user && isFarmer && (
                                        <button
                                            onClick={() =>
                                                setShowSaleRequest(true)
                                            }
                                            className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-white transition-colors"
                                        >
                                            <Package className="h-4 w-4" />
                                            Ajukan Penjualan
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Commodities & Prices */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <h2 className="mb-4 text-lg font-semibold">
                                    Harga Komoditas
                                </h2>
                                {buyer.buyer_commodities.length === 0 ? (
                                    <div className="text-muted-foreground py-8 text-center">
                                        <Package className="mx-auto mb-3 h-12 w-12 opacity-50" />
                                        <p>
                                            Belum ada komoditas yang terdaftar
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {buyer.buyer_commodities.map((bc) => (
                                            <div
                                                key={bc.commodity.id}
                                                className="border-b pb-4 last:border-b-0 last:pb-0"
                                            >
                                                <h3 className="text-tani-green mb-2 font-medium">
                                                    {bc.commodity.name}
                                                </h3>
                                                <div className="space-y-2">
                                                    {bc.grades
                                                        .filter(
                                                            (g) =>
                                                                g.is_active !==
                                                                false,
                                                        )
                                                        .map((grade) => {
                                                            const days =
                                                                grade
                                                                    .latest_price
                                                                    ?.days_since_confirm ??
                                                                0;
                                                            const isExpired =
                                                                grade
                                                                    .latest_price
                                                                    ?.is_expired ??
                                                                false;
                                                            const isStale =
                                                                days > 25 &&
                                                                days <= 30;

                                                            return (
                                                                <div
                                                                    key={
                                                                        grade.id
                                                                    }
                                                                    className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                                                                        isExpired
                                                                            ? 'border border-red-200 bg-red-50'
                                                                            : isStale
                                                                              ? 'border border-yellow-200 bg-yellow-50'
                                                                              : 'bg-muted/50'
                                                                    }`}
                                                                >
                                                                    <div>
                                                                        <span className="font-medium">
                                                                            {
                                                                                grade.name
                                                                            }
                                                                        </span>
                                                                        {grade.description && (
                                                                            <span className="text-muted-foreground ml-2 text-sm">
                                                                                -{' '}
                                                                                {
                                                                                    grade.description
                                                                                }
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div className="text-right">
                                                                        {grade.latest_price ? (
                                                                            <>
                                                                                <div
                                                                                    className={`font-bold ${isExpired ? 'text-red-600' : 'text-tani-green'}`}
                                                                                >
                                                                                    {formatPrice(
                                                                                        grade
                                                                                            .latest_price
                                                                                            .price,
                                                                                        grade
                                                                                            .latest_price
                                                                                            .unit,
                                                                                    )}
                                                                                </div>
                                                                                {isExpired ? (
                                                                                    <div className="flex items-center justify-end gap-1 text-xs text-red-600">
                                                                                        <AlertTriangle className="h-3 w-3" />
                                                                                        Harga
                                                                                        kedaluwarsa
                                                                                    </div>
                                                                                ) : isStale ? (
                                                                                    <div className="flex items-center justify-end gap-1 text-xs text-yellow-600">
                                                                                        <Clock className="h-3 w-3" />
                                                                                        Perlu
                                                                                        konfirmasi
                                                                                    </div>
                                                                                ) : (
                                                                                    <div className="text-muted-foreground flex items-center justify-end gap-1 text-xs">
                                                                                        <Clock className="h-3 w-3" />
                                                                                        {getTimeAgo(
                                                                                            grade
                                                                                                .latest_price
                                                                                                .confirmed_at,
                                                                                        )}
                                                                                    </div>
                                                                                )}
                                                                            </>
                                                                        ) : (
                                                                            <span className="text-muted-foreground text-sm">
                                                                                Harga
                                                                                tidak
                                                                                tersedia
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Services */}
                            {buyer.service && (
                                <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                    <h2 className="mb-4 text-lg font-semibold">
                                        Layanan
                                    </h2>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div
                                            className={`flex items-center gap-3 rounded-lg p-4 ${buyer.service.pickup_available ? 'bg-tani-green/10' : 'bg-muted'}`}
                                        >
                                            <Truck
                                                className={`h-6 w-6 ${buyer.service.pickup_available ? 'text-tani-green' : 'text-muted-foreground'}`}
                                            />
                                            <div>
                                                <div
                                                    className={`font-medium ${buyer.service.pickup_available ? '' : 'text-muted-foreground'}`}
                                                >
                                                    Pickup Tersedia
                                                </div>
                                                {buyer.service
                                                    .pickup_available &&
                                                    buyer.service
                                                        .pickup_minimum_quantity && (
                                                        <div className="text-muted-foreground text-sm">
                                                            Min:{' '}
                                                            {
                                                                buyer.service
                                                                    .pickup_minimum_quantity
                                                            }{' '}
                                                            kg
                                                        </div>
                                                    )}
                                            </div>
                                        </div>
                                        <div
                                            className={`flex items-center gap-3 rounded-lg p-4 ${buyer.service.weighing_available ? 'bg-purple-50' : 'bg-muted'}`}
                                        >
                                            <Scale
                                                className={`h-6 w-6 ${buyer.service.weighing_available ? 'text-purple-600' : 'text-muted-foreground'}`}
                                            />
                                            <div>
                                                <div
                                                    className={`font-medium ${buyer.service.weighing_available ? '' : 'text-muted-foreground'}`}
                                                >
                                                    Penimbangan Tersedia
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {buyer.service.payment_method && (
                                        <div className="bg-muted mt-4 rounded-lg p-4">
                                            <div className="text-muted-foreground text-sm">
                                                Metode Pembayaran
                                            </div>
                                            <div className="font-medium">
                                                {buyer.service.payment_method}
                                            </div>
                                        </div>
                                    )}
                                    {buyer.service.minimum_quantity && (
                                        <div className="bg-muted mt-4 rounded-lg p-4">
                                            <div className="text-muted-foreground text-sm">
                                                Minimum Pembelian
                                            </div>
                                            <div className="font-medium">
                                                {buyer.service.minimum_quantity}{' '}
                                                kg
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Reviews Section */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-lg font-semibold">
                                        Ulasan ({recentReviews.length})
                                    </h2>
                                </div>

                                {avgRatings && (
                                    <div className="bg-muted/50 mb-6 rounded-lg p-4">
                                        <div className="mb-4 flex items-center gap-6">
                                            <div className="text-center">
                                                <div className="text-4xl font-bold text-yellow-500">
                                                    {avgRatings.overall_rating.toFixed(
                                                        1,
                                                    )}
                                                </div>
                                                <StarRating
                                                    rating={
                                                        avgRatings.overall_rating
                                                    }
                                                />
                                                <div className="text-muted-foreground mt-1 text-sm">
                                                    {verifiedTransactions}{' '}
                                                    transaksi
                                                </div>
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <RatingBar
                                                    label="Harga"
                                                    value={
                                                        avgRatings.price_rating
                                                    }
                                                />
                                                <RatingBar
                                                    label="Penimbangan"
                                                    value={
                                                        avgRatings.weighing_rating
                                                    }
                                                />
                                                <RatingBar
                                                    label="Pembayaran"
                                                    value={
                                                        avgRatings.payment_rating
                                                    }
                                                />
                                                <RatingBar
                                                    label="Layanan"
                                                    value={
                                                        avgRatings.service_rating
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {recentReviews.length === 0 ? (
                                    <div className="text-muted-foreground py-8 text-center">
                                        <MessageSquare className="mx-auto mb-3 h-12 w-12 opacity-50" />
                                        <p>Belum ada ulasan.</p>
                                        <p className="text-sm">
                                            Jadilah yang pertama memberikan
                                            ulasan!
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {recentReviews.map((review) => (
                                            <div
                                                key={review.id}
                                                className="rounded-lg border p-4"
                                            >
                                                <div className="mb-2 flex items-start justify-between">
                                                    <div>
                                                        <div className="font-medium">
                                                            {
                                                                review.farmer
                                                                    .user.name
                                                            }
                                                        </div>
                                                        <div className="text-muted-foreground text-sm">
                                                            {getTimeAgo(
                                                                review.created_at,
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                        <span className="font-medium">
                                                            {
                                                                review.overall_rating
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                                {review.comment && (
                                                    <p className="text-muted-foreground mt-2 text-sm">
                                                        {review.comment}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Contact Card */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <h3 className="mb-4 font-semibold">Kontak</h3>
                                <div className="space-y-3">
                                    <a
                                        href={getWhatsAppUrl()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 text-green-600 hover:text-green-700"
                                    >
                                        <Phone className="h-5 w-5" />
                                        <span>{buyer.phone}</span>
                                    </a>
                                </div>
                            </div>

                            {/* Stats Card */}
                            <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                <h3 className="mb-4 font-semibold">
                                    Statistik
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <div className="text-muted-foreground text-sm">
                                            Transaksi Terverifikasi
                                        </div>
                                        <div className="text-2xl font-bold">
                                            {verifiedTransactions}
                                        </div>
                                    </div>
                                    {avgRatings && (
                                        <div>
                                            <div className="text-muted-foreground text-sm">
                                                Rating Rata-rata
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-2xl font-bold">
                                                    {avgRatings.overall_rating.toFixed(
                                                        1,
                                                    )}
                                                </span>
                                                <StarRating
                                                    rating={
                                                        avgRatings.overall_rating
                                                    }
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* CTA Card */}
                            {auth.user && isFarmer && (
                                <div className="bg-tani-gradient rounded-xl p-6 text-white">
                                    <h3 className="mb-2 font-semibold">
                                        Siap Menjual?
                                    </h3>
                                    <p className="mb-4 text-sm text-white/80">
                                        Ajukan penjualan atau hubungi langsung
                                        via WhatsApp.
                                    </p>
                                    <div className="space-y-2">
                                        <button
                                            onClick={() =>
                                                setShowSaleRequest(true)
                                            }
                                            className="text-tani-green flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 font-medium transition-colors hover:bg-white/90"
                                        >
                                            <Package className="h-4 w-4" />
                                            Ajukan Penjualan
                                        </button>
                                        <a
                                            href={getWhatsAppUrl()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block w-full rounded-lg border border-white px-4 py-2.5 text-center font-medium text-white transition-colors hover:bg-white/10"
                                        >
                                            Chat Sekarang
                                        </a>
                                    </div>
                                </div>
                            )}

                            {!auth.user && (
                                <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                                    <h3 className="mb-2 font-semibold">
                                        Tertarik Bertransaksi?
                                    </h3>
                                    <p className="text-muted-foreground mb-4 text-sm">
                                        Daftar sebagai petani untuk mengajukan
                                        penjualan.
                                    </p>
                                    <Link
                                        href="/register?role=farmer"
                                        className="bg-tani-green hover:bg-tani-green/90 block w-full rounded-lg px-4 py-2.5 text-center font-medium text-white transition-colors"
                                    >
                                        Daftar sebagai Petani
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Sale Request Modal */}
            {auth.user && isFarmer && (
                <SaleRequestModal
                    buyer={buyer}
                    isOpen={showSaleRequest}
                    onClose={() => setShowSaleRequest(false)}
                />
            )}
        </>
    );
}
