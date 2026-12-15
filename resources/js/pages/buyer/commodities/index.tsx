import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Scale, Plus, Trash2, Edit2, X, Check } from 'lucide-react';

interface Grade {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    latest_price: {
        price: number;
        unit: string;
        confirmed_at: string;
    } | null;
}

interface Commodity {
    id: number;
    name: string;
    unit: string;
}

interface BuyerCommodity {
    id: number;
    is_active: boolean;
    commodity: Commodity;
    grades: Grade[];
}

interface PageProps {
    [key: string]: unknown;
    buyerCommodities: BuyerCommodity[];
    availableCommodities: Commodity[];
}

export default function CommoditiesIndex() {
    const { buyerCommodities, availableCommodities } =
        usePage<PageProps>().props;
    const [showAddModal, setShowAddModal] = useState(false);
    const [showAddGradeModal, setShowAddGradeModal] = useState<number | null>(
        null,
    );
    const [editingGrades, setEditingGrades] = useState<
        Record<string, { name: string; description: string }>
    >({});

    return (
        <>
            <Head title="Komoditas - TANI TECH" />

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
                                className="text-muted-foreground hover:text-tani-green text-sm"
                            >
                                Kembali ke Dashboard
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto px-4 py-8">
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">
                                Kelola Komoditas
                            </h1>
                            <p className="text-muted-foreground">
                                Atur komoditas dan harga yang Anda beli
                            </p>
                        </div>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-medium text-white transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Komoditas
                        </button>
                    </div>

                    {/* Active Commodities */}
                    <div className="space-y-6">
                        {buyerCommodities.length === 0 ? (
                            <div className="rounded-xl border bg-white p-12 text-center dark:bg-zinc-800">
                                <div className="bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                    <Scale className="text-muted-foreground h-8 w-8" />
                                </div>
                                <p className="text-muted-foreground mb-2">
                                    Belum ada komoditas.
                                </p>
                                <p className="text-muted-foreground mb-6 text-sm">
                                    Tambahkan komoditas yang Anda beli untuk
                                    mulai menerima petani.
                                </p>
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-white transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                    Tambah Komoditas Pertama
                                </button>
                            </div>
                        ) : (
                            buyerCommodities.map((bc) => (
                                <div
                                    key={bc.id}
                                    className="overflow-hidden rounded-xl border bg-white dark:bg-zinc-800"
                                >
                                    {/* Header */}
                                    <div className="flex items-center justify-between border-b p-6">
                                        <div className="flex items-center gap-4">
                                            <div>
                                                <h3 className="text-lg font-semibold">
                                                    {bc.commodity.name}
                                                </h3>
                                                <p className="text-muted-foreground text-sm">
                                                    per {bc.commodity.unit}
                                                </p>
                                            </div>
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    bc.is_active
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-600'
                                                }`}
                                            >
                                                {bc.is_active
                                                    ? 'Aktif'
                                                    : 'Nonaktif'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Link
                                                href={`/buyer/prices`}
                                                className="bg-tani-green hover:bg-tani-green/90 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
                                            >
                                                Update Harga
                                            </Link>
                                            <form
                                                action={`/buyer/commodities/${bc.id}`}
                                                method="post"
                                            >
                                                <input
                                                    type="hidden"
                                                    name="_method"
                                                    value="DELETE"
                                                />
                                                <button
                                                    type="submit"
                                                    className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                                                    onClick={(e) => {
                                                        if (
                                                            !confirm(
                                                                'Hapus komoditas ini?',
                                                            )
                                                        ) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </form>
                                        </div>
                                    </div>

                                    {/* Grades */}
                                    <div className="p-6">
                                        <div className="mb-4 flex items-center justify-between">
                                            <h4 className="font-medium">
                                                Grade
                                            </h4>
                                            <button
                                                onClick={() =>
                                                    setShowAddGradeModal(bc.id)
                                                }
                                                className="text-tani-green flex items-center gap-1 text-sm font-medium hover:underline"
                                            >
                                                <Plus className="h-3 w-3" />
                                                Tambah Grade
                                            </button>
                                        </div>

                                        {bc.grades.length === 0 ? (
                                            <div className="text-muted-foreground py-4 text-center">
                                                <p className="text-sm">
                                                    Belum ada grade. Tambahkan
                                                    grade untuk menampilkan
                                                    harga.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {bc.grades.map((grade) => {
                                                    const editData =
                                                        editingGrades[grade.id];
                                                    const isEditing =
                                                        !!editData;

                                                    return (
                                                        <div
                                                            key={grade.id}
                                                            className="bg-muted/50 flex items-center gap-4 rounded-lg border p-4"
                                                        >
                                                            {isEditing ? (
                                                                <form
                                                                    action={`/buyer/grades/${grade.id}`}
                                                                    method="post"
                                                                    className="flex flex-1 items-center gap-2"
                                                                >
                                                                    <input
                                                                        type="hidden"
                                                                        name="_method"
                                                                        value="PUT"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        name="name"
                                                                        defaultValue={
                                                                            grade.name
                                                                        }
                                                                        className="flex-1 rounded border px-3 py-2 text-sm"
                                                                        required
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        name="description"
                                                                        defaultValue={
                                                                            grade.description ||
                                                                            ''
                                                                        }
                                                                        placeholder="Deskripsi (opsional)"
                                                                        className="flex-1 rounded border px-3 py-2 text-sm"
                                                                    />
                                                                    <button
                                                                        type="submit"
                                                                        className="rounded bg-green-500 p-2 text-white hover:bg-green-600"
                                                                    >
                                                                        <Check className="h-4 w-4" />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const newEditing =
                                                                                {
                                                                                    ...editingGrades,
                                                                                };
                                                                            delete newEditing[
                                                                                grade
                                                                                    .id
                                                                            ];
                                                                            setEditingGrades(
                                                                                newEditing,
                                                                            );
                                                                        }}
                                                                        className="rounded bg-gray-200 p-2 hover:bg-gray-300"
                                                                    >
                                                                        <X className="h-4 w-4" />
                                                                    </button>
                                                                </form>
                                                            ) : (
                                                                <>
                                                                    <div className="flex-1">
                                                                        <div className="font-medium">
                                                                            {
                                                                                grade.name
                                                                            }
                                                                        </div>
                                                                        {grade.description && (
                                                                            <div className="text-muted-foreground text-sm">
                                                                                {
                                                                                    grade.description
                                                                                }
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div className="text-right">
                                                                        {grade.latest_price ? (
                                                                            <>
                                                                                <div className="text-tani-green font-bold">
                                                                                    Rp{' '}
                                                                                    {grade.latest_price.price.toLocaleString(
                                                                                        'id-ID',
                                                                                    )}{' '}
                                                                                    /{' '}
                                                                                    {
                                                                                        grade
                                                                                            .latest_price
                                                                                            .unit
                                                                                    }
                                                                                </div>
                                                                                <div className="text-muted-foreground text-xs">
                                                                                    Update{' '}
                                                                                    {new Date(
                                                                                        grade
                                                                                            .latest_price
                                                                                            .confirmed_at,
                                                                                    ).toLocaleDateString(
                                                                                        'id-ID',
                                                                                    )}
                                                                                </div>
                                                                            </>
                                                                        ) : (
                                                                            <div className="text-sm text-red-500">
                                                                                Belum
                                                                                ada
                                                                                harga
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-1">
                                                                        <button
                                                                            onClick={() =>
                                                                                setEditingGrades(
                                                                                    {
                                                                                        ...editingGrades,
                                                                                        [grade.id]:
                                                                                            {
                                                                                                name: grade.name,
                                                                                                description:
                                                                                                    grade.description ||
                                                                                                    '',
                                                                                            },
                                                                                    },
                                                                                )
                                                                            }
                                                                            className="hover:bg-muted rounded p-2"
                                                                        >
                                                                            <Edit2 className="h-4 w-4" />
                                                                        </button>
                                                                        <form
                                                                            action={`/buyer/grades/${grade.id}`}
                                                                            method="post"
                                                                        >
                                                                            <input
                                                                                type="hidden"
                                                                                name="_method"
                                                                                value="DELETE"
                                                                            />
                                                                            <button
                                                                                type="submit"
                                                                                className="rounded p-2 text-red-500 hover:bg-red-50"
                                                                                onClick={(
                                                                                    e,
                                                                                ) => {
                                                                                    if (
                                                                                        !confirm(
                                                                                            'Hapus grade ini?',
                                                                                        )
                                                                                    ) {
                                                                                        e.preventDefault();
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <Trash2 className="h-4 w-4" />
                                                                            </button>
                                                                        </form>
                                                                    </div>
                                                                </>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Add Commodity Modal */}
            {showAddModal && (
                <AddCommodityModal
                    availableCommodities={availableCommodities}
                    onClose={() => setShowAddModal(false)}
                />
            )}

            {/* Add Grade Modal */}
            {showAddGradeModal !== null && (
                <AddGradeModal onClose={() => setShowAddGradeModal(null)} />
            )}
        </>
    );
}

function AddCommodityModal({
    availableCommodities,
    onClose,
}: {
    availableCommodities: Commodity[];
    onClose: () => void;
}) {
    const [commodityId, setCommodityId] = useState('');
    const [grades, setGrades] = useState<
        { name: string; price: string; description: string }[]
    >([{ name: '', price: '', description: '' }]);

    const addGrade = () => {
        setGrades([...grades, { name: '', price: '', description: '' }]);
    };

    const removeGrade = (index: number) => {
        if (grades.length > 1) {
            setGrades(grades.filter((_, i) => i !== index));
        }
    };

    const updateGrade = (index: number, field: string, value: string) => {
        const newGrades = [...grades];
        (newGrades[index] as any)[field] = value;
        setGrades(newGrades);
    };

    return (
        <>
            <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div
                    className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between border-b p-6">
                        <h2 className="text-lg font-bold">Tambah Komoditas</h2>
                        <button
                            onClick={onClose}
                            className="hover:bg-muted rounded-lg p-2"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <form
                        action="/buyer/commodities"
                        method="post"
                        className="space-y-4 p-6"
                        onSubmit={(e) => {
                            if (!commodityId) {
                                e.preventDefault();
                                alert('Pilih komoditas');
                                return;
                            }
                            const validGrades = grades.filter(
                                (g) => g.name && g.price,
                            );
                            if (validGrades.length === 0) {
                                e.preventDefault();
                                alert('Tambahkan minimal 1 grade');
                                return;
                            }
                        }}
                    >
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Komoditas
                            </label>
                            <select
                                name="commodity_id"
                                value={commodityId}
                                onChange={(e) => setCommodityId(e.target.value)}
                                className="bg-background w-full rounded-lg border px-4 py-2.5"
                                required
                            >
                                <option value="">Pilih Komoditas</option>
                                {availableCommodities.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <div className="mb-2 flex items-center justify-between">
                                <label className="text-sm font-medium">
                                    Grade
                                </label>
                                <button
                                    type="button"
                                    onClick={addGrade}
                                    className="text-tani-green text-sm font-medium"
                                >
                                    + Tambah Grade
                                </button>
                            </div>
                            <div className="space-y-3">
                                {grades.map((grade, index) => (
                                    <div
                                        key={index}
                                        className="bg-muted/50 rounded-lg border p-4"
                                    >
                                        <div className="mb-2 grid grid-cols-3 gap-2">
                                            <input
                                                type="text"
                                                name={`grades[${index}][name]`}
                                                value={grade.name}
                                                onChange={(e) =>
                                                    updateGrade(
                                                        index,
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Nama grade"
                                                className="rounded border px-3 py-2 text-sm"
                                                required
                                            />
                                            <input
                                                type="number"
                                                name={`grades[${index}][price]`}
                                                value={grade.price}
                                                onChange={(e) =>
                                                    updateGrade(
                                                        index,
                                                        'price',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Harga"
                                                className="rounded border px-3 py-2 text-sm"
                                                required
                                            />
                                            <input
                                                type="text"
                                                name={`grades[${index}][description]`}
                                                value={grade.description}
                                                onChange={(e) =>
                                                    updateGrade(
                                                        index,
                                                        'description',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Deskripsi"
                                                className="rounded border px-3 py-2 text-sm"
                                            />
                                        </div>
                                        {grades.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeGrade(index)
                                                }
                                                className="text-sm text-red-500 hover:underline"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="hover:bg-muted flex-1 rounded-lg border px-4 py-2.5"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="bg-tani-green hover:bg-tani-green/90 flex-1 rounded-lg px-4 py-2.5 font-medium text-white"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

function AddGradeModal({ onClose }: { onClose: () => void }) {
    return (
        <>
            <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div
                    className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between border-b p-6">
                        <h2 className="text-lg font-bold">Tambah Grade</h2>
                        <button
                            onClick={onClose}
                            className="hover:bg-muted rounded-lg p-2"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <form action="" method="post" className="space-y-4 p-6">
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Nama Grade
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Contoh: Super, Grade A, Standard"
                                className="bg-background w-full rounded-lg border px-4 py-2.5"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Harga per Unit
                            </label>
                            <input
                                type="number"
                                name="price"
                                placeholder="Contoh: 15000"
                                className="bg-background w-full rounded-lg border px-4 py-2.5"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Deskripsi (Opsional)
                            </label>
                            <input
                                type="text"
                                name="description"
                                placeholder="Kriteria grade"
                                className="bg-background w-full rounded-lg border px-4 py-2.5"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="hover:bg-muted flex-1 rounded-lg border px-4 py-2.5"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="bg-tani-green hover:bg-tani-green/90 flex-1 rounded-lg px-4 py-2.5 font-medium text-white"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
