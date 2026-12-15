import { Head, Link } from '@inertiajs/react';
import { Scale } from 'lucide-react';

export default function TermsOfService() {
    return (
        <>
            <Head title="Syarat dan Ketentuan - TANI TECH" />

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
                                href="/"
                                className="text-muted-foreground hover:text-tani-green text-sm"
                            >
                                Kembali ke Beranda
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="container mx-auto max-w-4xl px-4 py-12">
                    <h1 className="mb-2 text-3xl font-bold">
                        Syarat dan Ketentuan
                    </h1>
                    <p className="text-muted-foreground mb-8">
                        Terakhir diperbarui: 20 September 2026
                    </p>

                    <div className="prose prose-lg dark:prose-invert max-w-none">
                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                1. Pendahuluan
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                Selamat datang di TANI TECH. Dengan mengakses
                                atau menggunakan platform TANI TECH, Anda
                                menyetujui untuk terikat dengan Syarat dan
                                Ketentuan ini. Jika Anda tidak setuju dengan
                                syarat ini, silakan jangan gunakan platform
                                kami.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                2. Definisi
                            </h2>
                            <ul className="text-muted-foreground mb-4 list-disc space-y-2 pl-6">
                                <li>
                                    <strong>"Platform"</strong> berarti situs
                                    web dan aplikasi TANI TECH
                                </li>
                                <li>
                                    <strong>"Pengguna"</strong> berarti siapa
                                    pun yang menggunakan Platform
                                </li>
                                <li>
                                    <strong>"Petani"</strong> berarti pengguna
                                    yang menjual hasil pertanian
                                </li>
                                <li>
                                    <strong>"Pembeli"</strong> berarti pengguna
                                    yang membeli hasil pertanian
                                </li>
                                <li>
                                    <strong>"Transaksi"</strong> berarti
                                    penjualan aktual antara Petani dan Pembeli
                                </li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                3. Sifat Platform
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                TANI TECH adalah{' '}
                                <strong>platform koneksi</strong>, bukan
                                marketplace. Kami menyediakan layanan untuk
                                menghubungkan Petani dengan Pembeli.
                                <strong>
                                    Transaksi aktual terjadi secara offline
                                </strong>{' '}
                                antara Petani dan Pembeli.
                            </p>
                            <p className="text-muted-foreground mb-4">
                                TANI TECH tidak bertanggung jawab atas:
                            </p>
                            <ul className="text-muted-foreground mb-4 list-disc space-y-2 pl-6">
                                <li>Kualitas produk yang dijual</li>
                                <li>Penyerahan pembayaran antara pihak</li>
                                <li>
                                    Perselisihan yang timbul dari transaksi
                                    offline
                                </li>
                                <li>
                                    Kerugian akibat informasi harga yang sudah
                                    expired
                                </li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                4. Akun Pengguna
                            </h2>
                            <h3 className="mb-2 text-lg font-medium">
                                4.1 Pendaftaran
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Untuk menggunakan Platform, Anda harus:
                            </p>
                            <ul className="text-muted-foreground mb-4 list-disc space-y-2 pl-6">
                                <li>Berusia minimal 18 tahun</li>
                                <li>
                                    Menyediakan informasi yang akurat dan
                                    lengkap
                                </li>
                                <li>Menjaga keamanan akun Anda</li>
                                <li>
                                    Bertanggung jawab atas semua aktivitas di
                                    akun Anda
                                </li>
                            </ul>

                            <h3 className="mb-2 text-lg font-medium">
                                4.2 Verifikasi Pembeli
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Pembeli dapat diverifikasi oleh admin kami.
                                Status "terverifikasi" berarti data telah
                                diperiksa oleh admin,{' '}
                                <strong>bukan jaminan</strong> bahwa transaksi
                                akan selalu berjalan lancar.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                5. Harga dan Informasi
                            </h2>
                            <h3 className="mb-2 text-lg font-medium">
                                5.1 Akurasi Harga
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Pembeli bertanggung jawab untuk memastikan harga
                                yang ditampilkan akurat dan terkini. Harga yang
                                tidak dikonfirmasi dalam 30 hari akan ditandai
                                sebagai "kedaluwarsa".
                            </p>

                            <h3 className="mb-2 text-lg font-medium">
                                5.2 Transparansi
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Semua informasi yang ditampilkan, termasuk
                                harga, lokasi, dan layanan, harus akurat.
                                Informasi yang menyesatkan dapat mengakibatkan
                                penangguhan akun.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                6. Transaksi
                            </h2>
                            <h3 className="mb-2 text-lg font-medium">
                                6.1 Proses Transaksi
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Transaksi dilakukan secara offline antara Petani
                                dan Pembeli. TANI TECH tidak memproses
                                pembayaran atau mengatur pengiriman.
                            </p>

                            <h3 className="mb-2 text-lg font-medium">
                                6.2 Pelaporan Transaksi
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Petani dapat melaporkan transaksi yang telah
                                dilakukan. Pembeli dapat menerima atau menolak
                                laporan dengan alasan.
                            </p>

                            <h3 className="mb-2 text-lg font-medium">
                                6.3 Review
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Review hanya dapat diberikan untuk transaksi
                                yang telah dikonfirmasi. Review harus didasarkan
                                pada pengalaman nyata.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                7. Larangan
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                Pengguna dilarang:
                            </p>
                            <ul className="text-muted-foreground mb-4 list-disc space-y-2 pl-6">
                                <li>
                                    Menyediakan informasi palsu atau menyesatkan
                                </li>
                                <li>Menggunakan platform untuk penipuan</li>
                                <li>
                                    Melanggar hak kekayaan intelektual pihak
                                    lain
                                </li>
                                <li>Mengirim spam atau konten ilegal</li>
                                <li>Mengakses akun orang lain tanpa izin</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                8. Penangguhan dan Penghentian
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                TANI TECH berhak menangguhkan atau menghentikan
                                akun yang:
                            </p>
                            <ul className="text-muted-foreground mb-4 list-disc space-y-2 pl-6">
                                <li>Melanggar Syarat dan Ketentuan</li>
                                <li>Melakukan aktivitas ilegal</li>
                                <li>Memberikan informasi palsu</li>
                                <li>
                                    Dilaporkan berulang kali oleh pengguna lain
                                </li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                9. Batasan Tanggung Jawab
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                TANI TECH tidak bertanggung jawab atas:
                            </p>
                            <ul className="text-muted-foreground mb-4 list-disc space-y-2 pl-6">
                                <li>Transaksi yang terjadi di luar platform</li>
                                <li>Kerugian akibat informasi yang outdated</li>
                                <li>Tindakan pengguna lain di platform</li>
                                <li>Gangguan teknis di luar kendali kami</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                10. Perubahan Layanan
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                TANI TECH berhak mengubah atau menghentikan
                                layanan kapan saja. Kami akan menginformasikan
                                perubahan signifikan sebelumnya.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                11. Hukum yang Berlaku
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                Syarat dan Ketentuan ini diatur oleh hukum
                                Republik Indonesia. Setiap perselisihan akan
                                diselesaikan melalui pengadilan yang berwenang.
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="mb-4 text-xl font-semibold">
                                12. Hubungi Kami
                            </h2>
                            <p className="text-muted-foreground mb-4">
                                Untuk pertanyaan tentang Syarat dan Ketentuan
                                ini, silakan hubungi kami:
                            </p>
                            <div className="bg-muted rounded-lg p-4">
                                <p className="font-medium">TANI TECH</p>
                                <p className="text-muted-foreground">
                                    Email: legal@tanitech.id
                                </p>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}
