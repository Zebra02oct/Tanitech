import { useState } from 'react';
import { X, MessageSquare, ArrowRight } from 'lucide-react';
import { router } from '@inertiajs/react';

interface GradeData {
    id: number;
    name: string;
}

interface CommodityData {
    id: number;
    name: string;
    unit: string;
}

interface BuyerCommodityData {
    commodity: CommodityData;
    grades: GradeData[];
}

interface BuyerData {
    id: number;
    business_name: string;
    phone: string;
    buyer_commodities: BuyerCommodityData[];
}

interface SaleRequestModalProps {
    buyer: BuyerData;
    isOpen: boolean;
    onClose: () => void;
}

export default function SaleRequestModal({
    buyer,
    isOpen,
    onClose,
}: SaleRequestModalProps) {
    const [selectedCommodityId, setSelectedCommodityId] = useState<string>('');
    const [quantity, setQuantity] = useState<string>('');
    const [message, setMessage] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const selectedBuyerCommodity = buyer.buyer_commodities.find(
        (bc) => bc.commodity.id.toString() === selectedCommodityId,
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedCommodityId || !quantity) return;

        setIsSubmitting(true);
        setError(null);

        router.post(
            '/sale-request',
            {
                buyer_id: buyer.id,
                commodity_id: selectedCommodityId,
                estimated_quantity: quantity,
                message: message,
            },
            {
                onError: (errors) =>
                    setError(
                        Object.values(errors)[0] ?? 'Permintaan gagal dikirim.',
                    ),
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
                                Ajukan Penjualan
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Kepada: {buyer.business_name}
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
                        {error && (
                            <p
                                role="alert"
                                className="text-destructive text-sm"
                            >
                                {error}
                            </p>
                        )}
                        {/* Commodity Selection */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Komoditas *
                            </label>
                            <select
                                value={selectedCommodityId}
                                onChange={(e) =>
                                    setSelectedCommodityId(e.target.value)
                                }
                                className="bg-background w-full rounded-lg border px-4 py-2.5"
                                required
                            >
                                <option value="">Pilih Komoditas</option>
                                {buyer.buyer_commodities.map((bc) => (
                                    <option
                                        key={bc.commodity.id}
                                        value={bc.commodity.id}
                                    >
                                        {bc.commodity.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Quantity */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Perkiraan Jumlah *
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={quantity}
                                    onChange={(e) =>
                                        setQuantity(e.target.value)
                                    }
                                    className="bg-background w-full rounded-lg border px-4 py-2.5 pr-16"
                                    placeholder="0"
                                    min="1"
                                    required
                                />
                                {selectedBuyerCommodity && (
                                    <span className="text-muted-foreground absolute top-1/2 right-4 -translate-y-1/2 text-sm">
                                        {selectedBuyerCommodity.commodity.unit}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Message */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Pesan (Opsional)
                            </label>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                className="bg-background w-full resize-none rounded-lg border px-4 py-2.5"
                                rows={3}
                                placeholder="Tambahkan catatan untuk pembeli..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className="bg-tani-green/5 border-tani-green/20 rounded-lg border p-4">
                            <div className="flex items-start gap-3">
                                <div className="bg-tani-green/10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full">
                                    <MessageSquare className="text-tani-green h-4 w-4" />
                                </div>
                                <div className="text-sm">
                                    <p className="text-tani-green mb-1 font-medium">
                                        Catatan
                                    </p>
                                    <p className="text-muted-foreground">
                                        Setelah提交, Anda akan diarahkan ke
                                        WhatsApp untuk berkomunikasi langsung
                                        dengan pembeli.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="hover:bg-muted flex-1 rounded-lg border px-4 py-2.5 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    !selectedCommodityId ||
                                    !quantity ||
                                    isSubmitting
                                }
                                className="bg-tani-green hover:bg-tani-green/90 flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    'Mengirim...'
                                ) : (
                                    <>
                                        Hubungi via WhatsApp
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
