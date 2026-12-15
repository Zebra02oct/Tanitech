import { useRef, useState } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Spinner } from '@/components/ui/spinner';

interface Commodity {
    id: number;
    name: string;
    unit: string;
}

interface Buyer {
    id: number;
    business_name: string;
}

interface ReportTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    commodities: Commodity[];
    recentBuyers?: Buyer[];
}

export default function ReportTransactionModal({
    isOpen,
    onClose,
    commodities,
    recentBuyers = [],
}: ReportTransactionModalProps) {
    const submission = useRef<{ key: string; payload: string } | null>(null);
    const [buyerId, setBuyerId] = useState<string>('');
    const [commodityId, setCommodityId] = useState<string>('');
    const [quantity, setQuantity] = useState<string>('');
    const [transactionDate, setTransactionDate] = useState<string>(
        new Date().toISOString().split('T')[0],
    );
    const [notes, setNotes] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting || !buyerId || !commodityId || !quantity) return;

        const data = {
            buyer_id: buyerId,
            commodity_id: commodityId,
            quantity,
            transaction_date: transactionDate,
            notes,
        };
        const payload = JSON.stringify(data);
        if (submission.current?.payload !== payload) {
            submission.current = {
                key: Array.from(
                    crypto.getRandomValues(new Uint8Array(16)),
                    (byte) => byte.toString(16).padStart(2, '0'),
                ).join(''),
                payload,
            };
        }

        setIsSubmitting(true);
        setError(null);

        router.post(
            '/farmer/transactions',
            {
                ...data,
                submission_key: submission.current.key,
            },
            {
                onSuccess: () => {
                    submission.current = null;
                    onClose();
                    // Reset form
                    setBuyerId('');
                    setCommodityId('');
                    setQuantity('');
                    setTransactionDate(new Date().toISOString().split('T')[0]);
                    setNotes('');
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    setError(
                        typeof firstError === 'string'
                            ? firstError
                            : 'Terjadi kesalahan. Silakan coba lagi.',
                    );
                },
                onFinish: () => setIsSubmitting(false),
            },
        );
    };

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />

            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div
                    className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b p-6">
                        <div>
                            <h2 className="text-lg font-bold">
                                Laporkan Transaksi
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Laporkan transaksi yang sudah Anda lakukan
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="hover:bg-muted rounded-lg p-2 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4 p-6">
                        {/* Buyer Selection */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Pembeli *
                            </label>
                            {recentBuyers.length > 0 ? (
                                <select
                                    value={buyerId}
                                    onChange={(e) => setBuyerId(e.target.value)}
                                    className="bg-background w-full rounded-lg border px-4 py-2.5"
                                    required
                                >
                                    <option value="">Pilih Pembeli</option>
                                    {recentBuyers.map((buyer) => (
                                        <option key={buyer.id} value={buyer.id}>
                                            {buyer.business_name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={buyerId}
                                    onChange={(e) => setBuyerId(e.target.value)}
                                    className="bg-background w-full rounded-lg border px-4 py-2.5"
                                    placeholder="Nama pembeli"
                                    required
                                />
                            )}
                        </div>

                        {/* Commodity Selection */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Komoditas *
                            </label>
                            <select
                                value={commodityId}
                                onChange={(e) => setCommodityId(e.target.value)}
                                className="bg-background w-full rounded-lg border px-4 py-2.5"
                                required
                            >
                                <option value="">Pilih Komoditas</option>
                                {commodities.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Quantity & Date */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Jumlah *
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={quantity}
                                        onChange={(e) =>
                                            setQuantity(e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border px-4 py-2.5 pr-12"
                                        placeholder="0"
                                        min="1"
                                        required
                                    />
                                    {commodities.find(
                                        (c) => c.id.toString() === commodityId,
                                    ) && (
                                        <span className="text-muted-foreground absolute top-1/2 right-4 -translate-y-1/2 text-sm">
                                            {
                                                commodities.find(
                                                    (c) =>
                                                        c.id.toString() ===
                                                        commodityId,
                                                )?.unit
                                            }
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Tanggal *
                                </label>
                                <div className="relative">
                                    <Calendar className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <input
                                        type="date"
                                        value={transactionDate}
                                        onChange={(e) =>
                                            setTransactionDate(e.target.value)
                                        }
                                        className="bg-background w-full rounded-lg border py-2.5 pr-4 pl-10"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Notes */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Catatan (Opsional)
                            </label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="bg-background w-full resize-none rounded-lg border px-4 py-2.5"
                                rows={3}
                                placeholder="Tambahkan catatan tentang transaksi..."
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
                                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}

                        {/* Info Box */}
                        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                            <p className="text-sm text-yellow-800">
                                <strong>Catatan:</strong> Transaksi akan
                                menunggu konfirmasi dari pembeli sebelum
                                dianggap terverifikasi.
                            </p>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isSubmitting}
                                className="hover:bg-muted flex-1 rounded-lg border px-4 py-2.5 transition-colors disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    !buyerId ||
                                    !commodityId ||
                                    !quantity ||
                                    isSubmitting
                                }
                                className="bg-tani-green hover:bg-tani-green/90 flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Spinner className="h-4 w-4 text-white" />
                                        Mengirim...
                                    </>
                                ) : (
                                    'Laporkan Transaksi'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
