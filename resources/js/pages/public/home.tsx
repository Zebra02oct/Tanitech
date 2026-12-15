import { Head, Link, usePage } from '@inertiajs/react';
import {
    Leaf,
    MapPin,
    Scale,
    Star,
    ArrowRight,
    Phone,
    MessageSquare,
    Shield,
    Users,
} from 'lucide-react';

interface Commodity {
    id: number;
    name: string;
    slug: string;
    description: string;
    unit: string;
    buyer_commodities_count: number;
}

interface Stats {
    commodities: number;
    buyers: number;
}

interface PageProps {
    [key: string]: unknown;
    featuredCommodities: Commodity[];
    stats: Stats;
    auth: {
        user: any;
    };
}

export default function Home() {
    const { featuredCommodities, stats, auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="TANI TECH - Connect. Compare. Trade." />

            <div className="bg-background min-h-screen">
                {/* Header */}
                <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm dark:bg-zinc-900/80">
                    <div className="container mx-auto px-4 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                    <Leaf className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-tani-green dark:text-tani-green text-xl font-bold">
                                    TANI TECH
                                </span>
                            </div>
                            <nav className="hidden items-center gap-6 md:flex">
                                <Link
                                    href="/buyers"
                                    className="text-muted-foreground hover:text-tani-green text-sm font-medium transition-colors"
                                >
                                    Cari Pembeli
                                </Link>
                                {auth.user ? (
                                    <Link
                                        href="/dashboard"
                                        className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <Link
                                            href="/login"
                                            className="text-muted-foreground hover:text-tani-green text-sm font-medium transition-colors"
                                        >
                                            Masuk
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
                                        >
                                            Daftar
                                        </Link>
                                    </div>
                                )}
                            </nav>
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="relative overflow-hidden py-20 lg:py-32">
                    <div className="from-tani-green/5 to-tani-gold/5 absolute inset-0 bg-gradient-to-br via-transparent" />
                    <div className="relative container mx-auto px-4">
                        <div className="mx-auto max-w-3xl text-center">
                            <div className="bg-tani-green/10 text-tani-green mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
                                <MapPin className="h-4 w-4" />
                                Platform Informasi Pertanian Indonesia
                            </div>
                            <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                                <span className="text-tani-green">
                                    Connect.
                                </span>{' '}
                                <span className="text-tani-earth">
                                    Compare.
                                </span>{' '}
                                <span className="text-tani-gold">Trade.</span>
                            </h1>
                            <p className="text-muted-foreground mx-auto mb-8 max-w-2xl text-lg md:text-xl">
                                TANI TECH membantu petani menemukan dan
                                membandingkan pembeli komoditas pertanian dengan
                                informasi harga, lokasi, dan reputasi yang
                                transparan.
                            </p>
                            <div className="flex flex-col justify-center gap-4 sm:flex-row">
                                <Link
                                    href="/buyers"
                                    className="bg-tani-green hover:bg-tani-green/90 inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3 text-base font-medium text-white transition-colors"
                                >
                                    Cari Pembeli
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                {!auth.user && (
                                    <Link
                                        href="/register"
                                        className="border-tani-green text-tani-green hover:bg-tani-green/10 inline-flex items-center justify-center gap-2 rounded-lg border px-8 py-3 text-base font-medium transition-colors"
                                    >
                                        Daftar Sekarang
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className="bg-white py-12 dark:bg-zinc-900">
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                            <div className="text-center">
                                <div className="text-tani-green mb-2 text-3xl font-bold md:text-4xl">
                                    {stats.buyers}
                                </div>
                                <div className="text-muted-foreground text-sm">
                                    Pembeli Terdaftar
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-tani-earth mb-2 text-3xl font-bold md:text-4xl">
                                    {stats.commodities}
                                </div>
                                <div className="text-muted-foreground text-sm">
                                    Jenis Komoditas
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-tani-gold mb-2 text-3xl font-bold md:text-4xl">
                                    4
                                </div>
                                <div className="text-muted-foreground text-sm">
                                    Komoditas Utama
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-tani-green mb-2 text-3xl font-bold md:text-4xl">
                                    100%
                                </div>
                                <div className="text-muted-foreground text-sm">
                                    Gratis & Transparan
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-20">
                    <div className="container mx-auto px-4">
                        <div className="mb-12 text-center">
                            <h2 className="mb-4 text-3xl font-bold">
                                Mengapa TANI TECH?
                            </h2>
                            <p className="text-muted-foreground mx-auto max-w-2xl">
                                Kami membantu mempersingkat rantai informasi
                                antara petani dan pembeli.
                            </p>
                        </div>
                        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
                            <div className="bg-card rounded-xl border p-6 transition-shadow hover:shadow-lg">
                                <div className="bg-tani-green/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                                    <MapPin className="text-tani-green h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Temukan Pembeli Terdekat
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Cari pembeli berdasarkan lokasi Anda.
                                    ketahui jarak dan temukan yang paling dekat
                                    dengan mudah.
                                </p>
                            </div>
                            <div className="bg-card rounded-xl border p-6 transition-shadow hover:shadow-lg">
                                <div className="bg-tani-earth/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                                    <Scale className="text-tani-earth h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Bandingkan Harga
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Lihat dan bandingkan harga dari berbagai
                                    pembeli. Pilih yang terbaik untuk Anda.
                                </p>
                            </div>
                            <div className="bg-card rounded-xl border p-6 transition-shadow hover:shadow-lg">
                                <div className="bg-tani-gold/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                                    <Star className="text-tani-gold h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-lg font-semibold">
                                    Reputasi Terverifikasi
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Lihat rating dan review dari petani lain
                                    yang sudah bertransaksi. Pilihan lebih
                                    bijak.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="bg-white py-20 dark:bg-zinc-900">
                    <div className="container mx-auto px-4">
                        <div className="mb-12 text-center">
                            <h2 className="mb-4 text-3xl font-bold">
                                Cara Kerja TANI TECH
                            </h2>
                            <p className="text-muted-foreground mx-auto max-w-2xl">
                                Platform kami menghubungkan petani dengan
                                pembeli secara transparan dan efisien.
                            </p>
                        </div>
                        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-4">
                            <div className="text-center">
                                <div className="bg-tani-green/10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                    <Users className="text-tani-green h-8 w-8" />
                                </div>
                                <div className="text-tani-green mb-2 text-2xl font-bold">
                                    1
                                </div>
                                <h3 className="mb-2 font-semibold">
                                    Daftar & Lengkapi Profil
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Buat akun dan tentukan apakah Anda petani
                                    atau pembeli.
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="bg-tani-green/10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                    <MapPin className="text-tani-green h-8 w-8" />
                                </div>
                                <div className="text-tani-green mb-2 text-2xl font-bold">
                                    2
                                </div>
                                <h3 className="mb-2 font-semibold">
                                    Cari & Bandingkan
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Temukan pembeli berdasarkan lokasi, harga,
                                    dan rating.
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="bg-tani-green/10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                    <MessageSquare className="text-tani-green h-8 w-8" />
                                </div>
                                <div className="text-tani-green mb-2 text-2xl font-bold">
                                    3
                                </div>
                                <h3 className="mb-2 font-semibold">
                                    Hubungi via WhatsApp
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Komunikasikan detail transaksi langsung
                                    dengan pembeli.
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="bg-tani-gold/10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                                    <Shield className="text-tani-gold h-8 w-8" />
                                </div>
                                <div className="text-tani-gold mb-2 text-2xl font-bold">
                                    4
                                </div>
                                <h3 className="mb-2 font-semibold">
                                    Lapor & Review
                                </h3>
                                <p className="text-muted-foreground text-sm">
                                    Laporkan transaksi dan berikan review untuk
                                    transparansi.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Testimonials Section */}
                <section className="py-20">
                    <div className="container mx-auto px-4">
                        <div className="mb-12 text-center">
                            <h2 className="mb-4 text-3xl font-bold">
                                Apa Kata Mereka
                            </h2>
                            <p className="text-muted-foreground mx-auto max-w-2xl">
                                听听 dari petani dan pembeli yang sudah
                                menggunakan TANI TECH.
                            </p>
                        </div>
                        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
                            <div className="bg-card rounded-xl border p-6">
                                <div className="mb-4 flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className="h-5 w-5 fill-yellow-400 text-yellow-400"
                                        />
                                    ))}
                                </div>
                                <p className="text-muted-foreground mb-4 text-sm italic">
                                    "TANI TECH sangat membantu saya menemukan
                                    pembeli yang dekat dengan sawah saya. Harga
                                    yang transparan membuat saya bisa memilih
                                    yang terbaik."
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="bg-tani-green/10 flex h-10 w-10 items-center justify-center rounded-full">
                                        <Leaf className="text-tani-green h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="font-medium">
                                            Budi Santoso
                                        </div>
                                        <div className="text-muted-foreground text-xs">
                                            Petani Padi, Jawa Barat
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-card rounded-xl border p-6">
                                <div className="mb-4 flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className="h-5 w-5 fill-yellow-400 text-yellow-400"
                                        />
                                    ))}
                                </div>
                                <p className="text-muted-foreground mb-4 text-sm italic">
                                    "Sebagai pembeli, saya bisa membandingkan
                                    harga dari berbagai petani. Sistem review
                                    juga membantu saya menemukan petani
                                    terpercaya."
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="bg-tani-gold/10 flex h-10 w-10 items-center justify-center rounded-full">
                                        <Scale className="text-tani-gold h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="font-medium">
                                            Siti Rahayu
                                        </div>
                                        <div className="text-muted-foreground text-xs">
                                            Pengelola Pasar, Semarang
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-card rounded-xl border p-6">
                                <div className="mb-4 flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className="h-5 w-5 fill-yellow-400 text-yellow-400"
                                        />
                                    ))}
                                </div>
                                <p className="text-muted-foreground mb-4 text-sm italic">
                                    "Fitur favorites sangat membantu saya
                                    memantau buyer favorit. Harga yang expired
                                    juga ditandai dengan jelas, jadi informasi
                                    selalu akurat."
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="bg-tani-earth/10 flex h-10 w-10 items-center justify-center rounded-full">
                                        <MapPin className="text-tani-earth h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="font-medium">
                                            Ahmad Hidayat
                                        </div>
                                        <div className="text-muted-foreground text-xs">
                                            Petani Cabai, Lombok
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Commodities Section */}
                <section className="bg-white py-20 dark:bg-zinc-900">
                    <div className="container mx-auto px-4">
                        <div className="mb-12 text-center">
                            <h2 className="mb-4 text-3xl font-bold">
                                Komoditas yang Kami Dukung
                            </h2>
                            <p className="text-muted-foreground mx-auto max-w-2xl">
                                Saat ini kami fokus pada komoditas pertanian
                                utama yang banyak diperdagangkan.
                            </p>
                        </div>
                        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {featuredCommodities.map((commodity) => (
                                <Link
                                    key={commodity.id}
                                    href={`/buyers?commodity=${commodity.slug}`}
                                    className="group bg-card hover:border-tani-green/50 rounded-xl border p-6 transition-all hover:shadow-lg"
                                >
                                    <div className="bg-tani-green/10 group-hover:bg-tani-green mb-4 flex h-14 w-14 items-center justify-center rounded-xl transition-colors group-hover:text-white">
                                        <Leaf className="text-tani-green h-7 w-7 group-hover:text-white" />
                                    </div>
                                    <h3 className="group-hover:text-tani-green mb-2 text-lg font-semibold transition-colors">
                                        {commodity.name}
                                    </h3>
                                    <p className="text-muted-foreground line-clamp-2 text-sm">
                                        {commodity.description}
                                    </p>
                                    <div className="text-tani-green mt-4 text-sm font-medium">
                                        {commodity.buyer_commodities_count}{' '}
                                        pembeli tersedia
                                    </div>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-8 text-center">
                            <Link
                                href="/buyers"
                                className="text-tani-green inline-flex items-center gap-2 font-medium hover:underline"
                            >
                                Lihat semua pembeli
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="bg-tani-gradient py-20 text-white">
                    <div className="container mx-auto px-4 text-center">
                        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                            Siap Memulai?
                        </h2>
                        <p className="mx-auto mb-8 max-w-2xl text-white/80">
                            Bergabunglah dengan TANI TECH dan temukan pembeli
                            terbaik untuk hasil panen Anda.
                        </p>
                        {!auth.user && (
                            <div className="flex flex-col justify-center gap-4 sm:flex-row">
                                <Link
                                    href="/register?role=farmer"
                                    className="text-tani-green inline-flex items-center justify-center gap-2 rounded-lg bg-white px-8 py-3 text-base font-medium transition-colors hover:bg-white/90"
                                >
                                    <Leaf className="h-4 w-4" />
                                    Daftar sebagai Petani
                                </Link>
                                <Link
                                    href="/register?role=buyer"
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white px-8 py-3 text-base font-medium text-white transition-colors hover:bg-white/10"
                                >
                                    <Scale className="h-4 w-4" />
                                    Daftar sebagai Pembeli
                                </Link>
                            </div>
                        )}
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t bg-white py-12 dark:bg-zinc-900">
                    <div className="container mx-auto px-4">
                        <div className="mb-8 grid gap-8 md:grid-cols-4">
                            {/* Brand */}
                            <div>
                                <div className="mb-4 flex items-center gap-2">
                                    <div className="bg-tani-green flex h-10 w-10 items-center justify-center rounded-xl">
                                        <Leaf className="h-6 w-6 text-white" />
                                    </div>
                                    <span className="text-tani-green text-xl font-bold">
                                        TANI TECH
                                    </span>
                                </div>
                                <p className="text-muted-foreground mb-4 text-sm">
                                    Platform pertanian Indonesia yang
                                    menghubungkan petani dengan pembeli secara
                                    transparan.
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    Connect. Compare. Trade.
                                </p>
                            </div>

                            {/* Quick Links */}
                            <div>
                                <h4 className="mb-4 font-semibold">
                                    Tautan Cepat
                                </h4>
                                <ul className="text-muted-foreground space-y-2 text-sm">
                                    <li>
                                        <Link
                                            href="/buyers"
                                            className="hover:text-tani-green transition-colors"
                                        >
                                            Cari Pembeli
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/register?role=farmer"
                                            className="hover:text-tani-green transition-colors"
                                        >
                                            Daftar sebagai Petani
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/register?role=buyer"
                                            className="hover:text-tani-green transition-colors"
                                        >
                                            Daftar sebagai Pembeli
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            {/* Legal */}
                            <div>
                                <h4 className="mb-4 font-semibold">Legal</h4>
                                <ul className="text-muted-foreground space-y-2 text-sm">
                                    <li>
                                        <Link
                                            href="/privacy-policy"
                                            className="hover:text-tani-green transition-colors"
                                        >
                                            Kebijakan Privasi
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/terms-of-service"
                                            className="hover:text-tani-green transition-colors"
                                        >
                                            Syarat & Ketentuan
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            {/* Contact */}
                            <div>
                                <h4 className="mb-4 font-semibold">
                                    Hubungi Kami
                                </h4>
                                <div className="text-muted-foreground mb-2 flex items-center gap-2 text-sm">
                                    <Phone className="h-4 w-4" />
                                    <span>+62 812 3456 7890</span>
                                </div>
                                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                                    <Scale className="h-4 w-4" />
                                    <span>info@tanitech.id</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-muted-foreground border-t pt-8 text-center text-sm">
                            <p>&copy; 2026 TANI TECH. Hak cipta dilindungi.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
