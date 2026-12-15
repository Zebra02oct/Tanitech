import { Head, usePage, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Leaf, Star, Send, ArrowLeft } from 'lucide-react';

interface Transaction {
    id: number;
    quantity: number;
    transaction_date: string;
    buyer: {
        id: number;
        business_name: string;
    };
    commodity: {
        id: number;
        name: string;
        unit: string;
    };
}

interface PageProps {
    [key: string]: unknown;
    transaction: Transaction;
}

function StarRating({
    value,
    onChange,
}: {
    value: number;
    onChange: (rating: number) => void;
}) {
    const [hover, setHover] = useState<number | null>(null);

    return (
        <div
            className="flex items-center gap-1"
            onMouseLeave={() => setHover(null)}
        >
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    aria-label={`${star} bintang`}
                    aria-pressed={star === value}
                    onClick={() => onChange(star)}
                    onMouseEnter={() => setHover(star)}
                    className="p-1 transition-transform hover:scale-110"
                >
                    <Star
                        className={`h-8 w-8 ${star <= (hover ?? value) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                </button>
            ))}
        </div>
    );
}

export default function CreateReview() {
    const { transaction } = usePage<PageProps>().props;

    const [ratings, setRatings] = useState({
        price_rating: 0,
        weighing_rating: 0,
        payment_rating: 0,
        service_rating: 0,
        overall_rating: 0,
    });
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const ratingCategories = [
        {
            key: 'price_rating',
            label: 'Harga',
            description: 'Apakah harga yang ditawarkan sudah sesuai?',
        },
        {
            key: 'weighing_rating',
            label: 'Penimbangan',
            description: 'Apakah proses penimbangan公正 dan akurat?',
        },
        {
            key: 'payment_rating',
            label: 'Pembayaran',
            description: 'Apakah pembayaran dilakukan dengan baik?',
        },
        {
            key: 'service_rating',
            label: 'Layanan',
            description: 'Bagaimana pelayanan keseluruhan?',
        },
    ];

    const overallCategories = [
        {
            key: 'overall_rating',
            label: 'Rating Keseluruhan',
            description: 'Rating keseluruhan pengalaman transaksi Anda',
        },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate all ratings are filled
        const allRatings = [...ratingCategories, ...overallCategories];
        const missingRatings = allRatings.filter(
            (r) => ratings[r.key as keyof typeof ratings] === 0,
        );
        if (missingRatings.length > 0) {
            alert('Mohon berikan rating untuk semua kategori.');
            return;
        }

        setIsSubmitting(true);

        router.post(
            `/farmer/reviews/${transaction.id}`,
            {
                price_rating: ratings.price_rating,
                weighing_rating: ratings.weighing_rating,
                payment_rating: ratings.payment_rating,
                service_rating: ratings.service_rating,
                overall_rating: ratings.overall_rating,
                comment: comment,
            },
            {
                onSuccess: () => {
                    setIsSubmitting(false);
                },
                onError: () => {
                    setIsSubmitting(false);
                },
            },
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
            <Head title="Beri Review - TANI TECH" />

            <div className="bg-background min-h-screen">
                <header className="border-b bg-white dark:bg-zinc-900">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <Link
                                href="/farmer/transactions"
                                className="flex items-center gap-2"
                            >
                                <ArrowLeft className="h-5 w-5" />
                                <span>Kembali</span>
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto max-w-2xl px-4 py-8">
                    <div className="mb-8">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="bg-tani-green/10 flex h-12 w-12 items-center justify-center rounded-full">
                                <Star className="text-tani-green h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">
                                    Beri Review
                                </h1>
                                <p className="text-muted-foreground">
                                    Bagikan pengalaman transaksi Anda
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Transaction Info */}
                    <div className="mb-6 rounded-xl border bg-white p-6 dark:bg-zinc-800">
                        <h3 className="mb-3 font-semibold">Detail Transaksi</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-muted-foreground">
                                    Pembeli
                                </span>
                                <p className="font-medium">
                                    {transaction.buyer.business_name}
                                </p>
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Komoditas
                                </span>
                                <p className="font-medium">
                                    {transaction.commodity.name}
                                </p>
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Jumlah
                                </span>
                                <p className="font-medium">
                                    {transaction.quantity}{' '}
                                    {transaction.commodity.unit}
                                </p>
                            </div>
                            <div>
                                <span className="text-muted-foreground">
                                    Tanggal
                                </span>
                                <p className="font-medium">
                                    {formatDate(transaction.transaction_date)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Rating Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Category Ratings */}
                        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                            <h3 className="mb-4 font-semibold">
                                Rating Kategori
                            </h3>
                            <div className="space-y-6">
                                {ratingCategories.map((category) => (
                                    <div
                                        key={category.key}
                                        className="flex items-start justify-between"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {category.label}
                                            </p>
                                            <p className="text-muted-foreground text-sm">
                                                {category.description}
                                            </p>
                                        </div>
                                        <StarRating
                                            value={
                                                ratings[
                                                    category.key as keyof typeof ratings
                                                ]
                                            }
                                            onChange={(val) =>
                                                setRatings({
                                                    ...ratings,
                                                    [category.key]: val,
                                                })
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Overall Rating */}
                        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                            <h3 className="mb-4 font-semibold">
                                Rating Keseluruhan
                            </h3>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">
                                        {overallCategories[0].label}
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                        {overallCategories[0].description}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <div className="text-tani-green text-3xl font-bold">
                                        {ratings.overall_rating > 0
                                            ? ratings.overall_rating.toFixed(1)
                                            : '-'}
                                    </div>
                                    <StarRating
                                        value={ratings.overall_rating}
                                        onChange={(val) =>
                                            setRatings({
                                                ...ratings,
                                                overall_rating: val,
                                            })
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Comment */}
                        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                            <h3 className="mb-4 font-semibold">
                                Komentar (Opsional)
                            </h3>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                className="bg-background w-full resize-none rounded-lg border px-4 py-3"
                                rows={4}
                                placeholder="Ceritakan pengalaman Anda bertransaksi dengan pembeli ini..."
                                maxLength={1000}
                            />
                            <p className="text-muted-foreground mt-2 text-right text-sm">
                                {comment.length}/1000 karakter
                            </p>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                Object.values(ratings).some((r) => r === 0)
                            }
                            className="bg-tani-green hover:bg-tani-green/90 flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                'Mengirim...'
                            ) : (
                                <>
                                    <Send className="h-4 w-4" />
                                    Kirim Review
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
