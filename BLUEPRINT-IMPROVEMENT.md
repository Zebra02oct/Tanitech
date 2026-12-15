# Blueprint improvement TaniTech

Targetnya MVP yang dapat dipasang ulang dan dipakai dari registrasi sampai review transaksi offline. Baseline berasal dari audit 15 Desember 2026. Prioritas setiap tahap mengikuti ketergantungan alur pengguna.

| Tahap                             | Pekerjaan                                                                                                                | Kriteria selesai                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Fondasi yang dapat dipasang    | Migrasi MySQL, bootstrap role tanpa akun demo, registrasi petani dan buyer, verifikasi email, dan halaman pemulihan akun | Migrasi kosong dan upgrade dengan data representatif lulus. Registrasi membentuk profil dengan benar, verifikasi email mengatur akses, dan tes autentikasi lulus.                                        |
| 2. Katalog dan kepercayaan buyer  | Status verifikasi dan suspend, visibilitas buyer, harga per grade, pengurutan, dan pengingat harga                       | Perubahan status tersimpan beserta audit log. Katalog mengikuti kebijakan visibilitas yang sama pada daftar dan detail. Harga baru masuk riwayat dan harga aktif dipakai untuk pengurutan dan pengingat. |
| 3. Transaksi offline dan moderasi | Permintaan jual dan WhatsApp, konfirmasi atau penolakan, penarikan, review, serta pengaduan                              | Satu perjalanan petani–buyer lulus dari katalog sampai review. Status terminal konsisten, aksi berulang aman, dan pengaduan dapat ditangani admin.                                                       |
| 4. Staging dan pilot              | CI dengan MySQL, analisis statis dan audit dependensi, email, scheduler, observabilitas, backup dan restore              | Pemeriksaan CI lulus, perjalanan inti diuji di browser staging, dan restore berhasil pada salinan data.                                                                                                  |

## Keputusan implementasi awal

- Registrasi publik menerima petani dan buyer. Admin diprovisikan melalui proses deployment terpisah. Akun lama yang belum memiliki peran perlu dicocokkan dengan data onboarding sebelum diperbaiki.
- Buyer baru melengkapi profil dari dashboard. Katalog tetap mendukung filter terverifikasi. Buyer aktif dengan nomor kontak bisa tampil sebelum disetujui, sedangkan buyer yang ditolak atau ditangguhkan disembunyikan. Pencatatan transaksi baru memerlukan buyer aktif yang sudah disetujui.
- Harga tetap berupa riwayat per grade. Tanggal konfirmasi menentukan harga terbaru.
- Pengujian migrasi dan perjalanan pengguna memakai database uji. Upgrade data produksi, keputusan retensi, dan rilis staging mengikuti kondisi lingkungan masing-masing.

## Penerapan dan verifikasi

- Untuk checkout lokal baru, gunakan PHP 8.3 dan Node 22.18 atau lebih baru dalam seri Node 22, lalu jalankan `composer setup`. Setup memasang dependency dari lockfile, menjalankan migrasi, dan mengisi role dasar.
- Pada database yang sudah ada, gunakan konfigurasi lingkungan dan kunci aplikasi yang sudah disediakan. Jalankan `php artisan migrate --force` lalu `php artisan db:seed --class=RoleSeeder --force`. Untuk data referensi komoditas awal, jalankan `php artisan db:seed --class=CommoditySeeder --force`. Pada basis data dengan skema yang pernah diubah manual, selesaikan duplikat sebelum menambahkan indeks unik.
- Gunakan `php vendor/bin/phpunit` untuk verifikasi backend, `npm run types:check` untuk tipe frontend, dan `npm run build` untuk aset. Job CI MySQL memeriksa instalasi baru dan mengulang suite pada mesin database target.
- Pada staging, verifikasi email dengan mailer yang benar, nyalakan worker antrean dan scheduler, lalu jalankan `php artisan prices:check-expiry --dry-run`. Jadwal pengingat memakai `APP_BUSINESS_TIMEZONE`, dengan nilai awal `Asia/Makassar`.
- Sebelum pilot, uji perjalanan tiga peran di browser, triase advisori, dan uji restore dari backup. Tentukan pemetaan akun lama tanpa role dan kebijakan retensi transaksi sebelum menyentuh data produksi.

## Hasil implementasi di repo

- Fondasi registrasi, verifikasi akun, dan migrasi MySQL sudah diperbaiki. Upgrade diperiksa pada database uji berisi relasi grade, harga, favorit, transaksi, dan review.
- Status buyer digunakan secara konsisten pada daftar publik, detail publik, dan penerimaan permintaan jual. Harga terbaru diurutkan sebelum pagination. Pengingat memakai grade aktif dan riwayat harga terbaru.
- Alur uji mencakup pengalihan WhatsApp, penerimaan permintaan jual, pencatatan transaksi, konfirmasi, review, dan penyelesaian pengaduan oleh admin. Pengujian backend memeriksa pengalihan WhatsApp melalui Inertia. Pengiriman pesan tetap terjadi melalui aplikasi WhatsApp pengguna.
- Tahap staging masih memerlukan pemeriksaan di browser dan lingkungan deployment. Tinjauan data akun lama, retensi, dan restore backup dilakukan dengan data yang disediakan untuk staging.

### Bukti verifikasi lokal

| Pemeriksaan | Hasil                                                                                                                 |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| PHPUnit     | 54 dari 54 lulus pada SQLite dan MySQL 8.0.30 terisolasi                                                              |
| Migrasi     | Instalasi baru dan upgrade dengan data uji lulus pada MySQL                                                           |
| Frontend    | Instalasi bersih npm, TypeScript, dan build lulus                                                                     |
| PHPStan     | Temuan turun dari 225 menjadi 93. Gate masih gagal                                                                    |
| Format      | Gate frontend masih menemukan 26 file                                                                                 |
| Dependensi  | Patch Composer menurunkan advisori runtime dari 41 menjadi 4. Audit npm masih menemukan 6 advisori, termasuk 2 kritis |

Pembaruan npm otomatis terhambat galat resolver. Lockfile untuk instalasi bersih sudah diperbaiki. Selesaikan advisori yang tersisa dan jalankan kembali seluruh gate sebelum pilot.

## Progres SEC-01

SEC-01 menutup advisori Composer dan npm pada lockfile yang diaudit, serta menurunkan PHPStan level 7 dari 93 temuan menjadi nol. Operasi konfirmasi dan moderasi sekarang mengikat status dengan audit log di transaksi database yang sama. Pengiriman ulang formulir transaksi memakai kunci idempotensi per petani. Perubahan ini mempertahankan tahapan bisnis transaksi dan kebijakan visibilitas buyer yang sudah ditetapkan.

Verifikasi mencakup SQLite, MySQL 8.0.30, rollback migrasi terbaru, dan konkurensi dua proses MySQL. Job MySQL pada commit baseline sudah terverifikasi lulus di GitHub, sedangkan CI atas perubahan SEC-01 menunggu pengajuan commit sesuai proses review. Hasil, keputusan produk yang terbuka, dan checklist kesiapan tercatat di [Laporan Misi SEC-01](LAPORAN-MISI-SEC-01.md).
