import { Head, Link, usePage } from '@inertiajs/react';
import { Leaf, MapPin, Trash2, ArrowRight, Heart } from 'lucide-react';
import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Spinner } from '@/components/ui/spinner';

interface Buyer {
    id: number;
    business_name: string;
    phone: string;
    village: string;
    district: string;
    regency: string;
}

interface Favorite {
    id: number;
    created_at: string;
    buyer: Buyer;
}

interface PageProps {
    favorites: {
        data: Favorite[];
    };
    [key: string]: unknown;
}

export default function Favorites() {
    const { favorites } = usePage<PageProps>().props;
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const handleDelete = (buyerId: number) => {
        if (deletingId !== null) return;
        setDeletingId(buyerId);

        router.delete(`/farmer/favorites/${buyerId}`, {
            onFinish: () => {
                setDeletingId(null);
            },
        });
    };

    return (
        <>
            <Head title="Favorit - TANI TECH" />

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
                                className="text-muted-foreground text-sm"
                            >
                                Kembali ke Dashboard
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold">Favorit Saya</h1>
                        <p className="text-muted-foreground">
                            Pembeli yang Anda simpan untuk kemudahan pemantauan
                        </p>
                    </div>

                    {favorites.data.length === 0 ? (
                        <div className="rounded-xl border bg-white p-12 text-center dark:bg-zinc-800">
                            <div className="bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                <Heart className="text-muted-foreground h-8 w-8" />
                            </div>
                            <h3 className="mb-2 text-lg font-semibold">
                                Belum Ada Favorit
                            </h3>
                            <p className="text-muted-foreground mx-auto mb-4 max-w-md">
                                Anda belum menyimpan pembeli favorit. Tambahkan
                                pembeli untuk memudahkan pemantauan harga dan
                                akses cepat.
                            </p>
                            <Link
                                href="/buyers"
                                className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center gap-2 rounded-lg px-6 py-3 font-medium text-white transition-colors"
                            >
                                <Heart className="h-4 w-4" />
                                Cari & Tambahkan Favorit
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {favorites.data.map((favorite) => (
                                <div
                                    key={favorite.id}
                                    className="rounded-xl border bg-white p-6 dark:bg-zinc-800"
                                >
                                    <div className="mb-4 flex items-start justify-between">
                                        <div>
                                            <h3 className="font-semibold">
                                                {favorite.buyer.business_name}
                                            </h3>
                                            <div className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
                                                <MapPin className="h-4 w-4" />
                                                <span>
                                                    {[
                                                        favorite.buyer.village,
                                                        favorite.buyer.district,
                                                        favorite.buyer.regency,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(', ')}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(favorite.buyer.id)
                                            }
                                            disabled={
                                                deletingId === favorite.buyer.id
                                            }
                                            className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {deletingId ===
                                            favorite.buyer.id ? (
                                                <Spinner className="h-4 w-4" />
                                            ) : (
                                                <Trash2 className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    <Link
                                        href={`/buyers/${favorite.buyer.id}`}
                                        className="text-tani-green inline-flex items-center gap-2 font-medium hover:underline"
                                    >
                                        Lihat Detail
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
