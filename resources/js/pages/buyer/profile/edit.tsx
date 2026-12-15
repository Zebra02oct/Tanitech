import { Head, usePage, useForm } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Scale, Save } from 'lucide-react';

interface Buyer {
    id: number;
    business_name: string;
    description: string | null;
    phone: string;
    village: string;
    district: string;
    regency: string;
    province: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    service: {
        pickup_available: boolean;
        weighing_available: boolean;
        payment_method: string | null;
        minimum_quantity: number | null;
        pickup_minimum_quantity: number | null;
        pickup_notes: string | null;
    } | null;
}

interface PageProps {
    [key: string]: unknown;
    buyer: Buyer;
}

export default function BuyerProfileEdit() {
    const { buyer } = usePage<PageProps>().props;

    const { data, setData, post, processing, recentlySuccessful } = useForm({
        business_name: buyer.business_name || '',
        description: buyer.description || '',
        phone: buyer.phone || '',
        village: buyer.village || '',
        district: buyer.district || '',
        regency: buyer.regency || '',
        province: buyer.province || '',
        address: buyer.address || '',
        pickup_available: buyer.service?.pickup_available || false,
        weighing_available: buyer.service?.weighing_available || false,
        payment_method: buyer.service?.payment_method || '',
        minimum_quantity: buyer.service?.minimum_quantity || '',
        pickup_minimum_quantity: buyer.service?.pickup_minimum_quantity || '',
        pickup_notes: buyer.service?.pickup_notes || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/buyer/profile');
    };

    return (
        <>
            <Head title="Profil - TANI TECH" />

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

                <div className="container mx-auto max-w-2xl px-4 py-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold">Profil Bisnis</h1>
                        <p className="text-muted-foreground">
                            Kelola informasi bisnis Anda
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                            <h2 className="mb-4 font-semibold">
                                Informasi Bisnis
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Nama Bisnis *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.business_name}
                                        onChange={(e) =>
                                            setData(
                                                'business_name',
                                                e.target.value,
                                            )
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Deskripsi
                                    </label>
                                    <textarea
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                        rows={3}
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Nomor WhatsApp *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData('phone', e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                        placeholder="08xxxxxxxxxx"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                            <h2 className="mb-4 font-semibold">Lokasi</h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Provinsi
                                    </label>
                                    <input
                                        type="text"
                                        value={data.province}
                                        onChange={(e) =>
                                            setData('province', e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Kabupaten/Kota
                                    </label>
                                    <input
                                        type="text"
                                        value={data.regency}
                                        onChange={(e) =>
                                            setData('regency', e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Kecamatan
                                    </label>
                                    <input
                                        type="text"
                                        value={data.district}
                                        onChange={(e) =>
                                            setData('district', e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Desa/Kelurahan
                                    </label>
                                    <input
                                        type="text"
                                        value={data.village}
                                        onChange={(e) =>
                                            setData('village', e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium">
                                        Alamat Lengkap
                                    </label>
                                    <textarea
                                        value={data.address}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                        rows={2}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border bg-white p-6 dark:bg-zinc-800">
                            <h2 className="mb-4 font-semibold">Layanan</h2>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="pickup_available"
                                        checked={data.pickup_available}
                                        onChange={(e) =>
                                            setData(
                                                'pickup_available',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border-gray-300"
                                    />
                                    <label
                                        htmlFor="pickup_available"
                                        className="text-sm font-medium"
                                    >
                                        Menyediakan layanan penjemputan (Pickup)
                                    </label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="weighing_available"
                                        checked={data.weighing_available}
                                        onChange={(e) =>
                                            setData(
                                                'weighing_available',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border-gray-300"
                                    />
                                    <label
                                        htmlFor="weighing_available"
                                        className="text-sm font-medium"
                                    >
                                        Menyediakan layanan penimbangan
                                    </label>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Metode Pembayaran
                                    </label>
                                    <select
                                        value={data.payment_method}
                                        onChange={(e) =>
                                            setData(
                                                'payment_method',
                                                e.target.value,
                                            )
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2"
                                    >
                                        <option value="">Pilih metode</option>
                                        <option value="cash">Tunai</option>
                                        <option value="transfer">
                                            Transfer Bank
                                        </option>
                                        <option value="cod">
                                            COD (Bayar di Tempat)
                                        </option>
                                    </select>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-sm font-medium">
                                            Minimum Pembelian (kg)
                                        </label>
                                        <input
                                            type="number"
                                            value={data.minimum_quantity}
                                            onChange={(e) =>
                                                setData(
                                                    'minimum_quantity',
                                                    e.target.value,
                                                )
                                            }
                                            className="bg-background w-full rounded-lg border px-4 py-2"
                                            min="0"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium">
                                            Minimum Pickup (kg)
                                        </label>
                                        <input
                                            type="number"
                                            value={data.pickup_minimum_quantity}
                                            onChange={(e) =>
                                                setData(
                                                    'pickup_minimum_quantity',
                                                    e.target.value,
                                                )
                                            }
                                            className="bg-background w-full rounded-lg border px-4 py-2"
                                            min="0"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center gap-2 rounded-lg px-6 py-2.5 font-medium text-white disabled:opacity-50"
                            >
                                <Save className="h-4 w-4" />
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </button>
                            {recentlySuccessful && (
                                <span className="text-tani-green text-sm">
                                    Tersimpan!
                                </span>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
