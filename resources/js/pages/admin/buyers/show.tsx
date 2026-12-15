import { Head, Link } from '@inertiajs/react';

type Buyer = {
    business_name: string;
    phone: string;
    description: string | null;
    verification_status: string;
    suspension_status: string;
    suspension_reason: string | null;
    user: { name: string; email: string };
    transactions: {
        id: number;
        transaction_date: string;
        status: string;
        quantity: string;
        farmer: { user: { name: string } };
        commodity: { name: string; unit: string };
    }[];
};

export default function BuyerDetails({ buyer }: { buyer: Buyer }) {
    return (
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
            <Head title={buyer.business_name} />
            <Link
                href="/admin/buyers"
                className="text-muted-foreground text-sm hover:underline"
            >
                Kembali ke daftar pembeli
            </Link>
            <section className="bg-card space-y-3 rounded-xl border p-5">
                <h1 className="text-2xl font-semibold">
                    {buyer.business_name}
                </h1>
                {buyer.description && <p>{buyer.description}</p>}
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                        <dt className="text-muted-foreground">Pengelola</dt>
                        <dd>{buyer.user.name}</dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Email akun</dt>
                        <dd>{buyer.user.email}</dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Telepon</dt>
                        <dd>{buyer.phone || 'Belum diisi'}</dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Verifikasi</dt>
                        <dd>{buyer.verification_status}</dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Penangguhan</dt>
                        <dd>{buyer.suspension_status}</dd>
                    </div>
                    {buyer.suspension_reason && (
                        <div>
                            <dt className="text-muted-foreground">
                                Alasan penangguhan
                            </dt>
                            <dd>{buyer.suspension_reason}</dd>
                        </div>
                    )}
                </dl>
            </section>
            <section className="space-y-3">
                <h2 className="text-lg font-medium">Transaksi terbaru</h2>
                {buyer.transactions.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                        Belum ada transaksi.
                    </p>
                ) : (
                    <ul className="bg-card divide-y rounded-xl border">
                        {buyer.transactions.map((transaction) => (
                            <li
                                key={transaction.id}
                                className="space-y-1 p-4 text-sm"
                            >
                                <p className="font-medium">
                                    {transaction.commodity.name} ·{' '}
                                    {transaction.quantity}{' '}
                                    {transaction.commodity.unit}
                                </p>
                                <p className="text-muted-foreground">
                                    {transaction.farmer.user.name} ·{' '}
                                    {transaction.transaction_date.slice(0, 10)}{' '}
                                    · {transaction.status}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    );
}
