# Laporan Audit dan Implementasi TaniTech

**Tanggal audit** 15 Desember 2026  
**Cakupan** Kode aplikasi, konfigurasi, migrasi, dependensi, dan pengujian lokal

## Ringkasan

Sebelum perbaikan, TaniTech sudah memiliki fondasi MVP berupa Laravel, Inertia, React, dan MySQL. Tiga peran pengguna, katalog buyer, harga per grade, pencatatan transaksi offline, dan review sudah tersedia. Hambatan utama ada pada instalasi MySQL, pembentukan profil pengguna baru, dan penyimpanan status buyer.

Pekerjaan setelah audit memulihkan jalur tersebut dan menghubungkan alur dari permintaan jual sampai pengaduan. Pengujian lokal lulus di SQLite dan MySQL. Kesiapan pilot masih bergantung pada penyelesaian temuan kualitas dan dependensi serta verifikasi di staging.

## Temuan audit dan tindak lanjut

| Area                           | Temuan awal                                                                                                                                                                                                              | Implementasi dan status                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalasi dan database         | Migrasi MySQL dari database kosong berhenti dengan `SQLSTATE 1093` saat deduplikasi membaca tabel yang sedang dihapus. Tes SQLite tidak menangkap kegagalan ini.                                                         | Migrasi memakai constraint unik yang sudah ada dan menambah indeks yang diperlukan tanpa menjalankan penghapusan duplikat otomatis. Instalasi baru serta upgrade dengan data uji lulus. [Migrasi constraint](database/migrations/2026_09_24_000001_add_database_constraints.php)                                                                                                                                     |
| Registrasi dan akses           | Jalur registrasi Fortify membuat akun tanpa role dan profil. Middleware verifikasi email belum efektif untuk model pengguna, dan beberapa layar Fortify mengembalikan 500.                                               | Registrasi petani dan buyer membentuk role serta profil dalam satu transaksi database. Verifikasi email, pemulihan akun, dan layar Fortify terkait tersambung. Setup mengisi role dasar dan akun demo dibatasi ke lingkungan lokal dan pengujian. [Registrasi](app/Actions/Fortify/CreateNewUser.php) · [Konfigurasi Fortify](app/Providers/FortifyServiceProvider.php)                                              |
| Moderasi dan visibilitas buyer | Aksi admin dapat menunjukkan pesan sukses tanpa menyimpan status. Detail publik belum mengikuti aturan visibilitas katalog.                                                                                              | Verifikasi dan penangguhan tersimpan serta dicatat dalam audit log. Aturan visibilitas dipakai pada daftar publik, detail publik, dan penerimaan permintaan jual. Halaman detail buyer untuk admin ditambahkan. [Moderasi buyer](app/Http/Controllers/Admin/BuyerManagementController.php) · [Katalog](app/Http/Controllers/Public/BuyerController.php)                                                              |
| Harga dan katalog              | Pembaruan harga memanggil relasi yang belum didefinisikan. Pengurutan harga masih memakai tanggal pembuatan buyer. Pengingat dapat menghitung harga historis.                                                            | Harga baru ditambahkan ke riwayat grade. Pengurutan dilakukan sebelum pagination. Pengingat memakai harga terbaru dari grade aktif dan zona waktu yang dapat dikonfigurasi. [Pembaruan harga](app/Http/Controllers/Buyer/PriceController.php) · [Pengingat harga](app/Console/Commands/CheckPriceExpiry.php)                                                                                                         |
| Transaksi dan pengaduan        | Pengalihan WhatsApp ditangani di dua tempat. Aksi berulang dapat menimpa sebagian status. Form menerima catatan transaksi, tetapi data belum tersimpan. Admin punya antrean pengaduan tanpa jalur pengajuan dari petani. | Pengalihan dipusatkan melalui Inertia. Perubahan status hanya berlaku selama permintaan atau transaksi masih menunggu. Catatan transaksi disimpan dan petani dapat mengajukan pengaduan untuk transaksi miliknya. Admin dapat membuka dan menyelesaikannya. [Alur transaksi petani](app/Http/Controllers/Farmer/TransactionController.php) · [Pengajuan pengaduan](app/Http/Controllers/Farmer/ReportController.php) |
| Kualitas dan rilis             | Pemeriksaan format, tipe, analisis statis, dan audit dependensi masih bermasalah. CI belum menguji MySQL.                                                                                                                | Job CI MySQL ditambahkan, lockfile npm diperbaiki, masalah tipe frontend ditangani, dan patch Composer diterapkan. Pemeriksaan format, PHPStan, dan advisori yang tersisa masih menjadi pekerjaan sebelum pilot. [Workflow CI](.github/workflows/tests.yml)                                                                                                                                                          |

## Hasil verifikasi

| Pemeriksaan                    | Saat audit awal                                                   | Setelah implementasi                                                                                           |
| ------------------------------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| PHPUnit                        | 32 dari 48 lulus, dengan 7 kegagalan dan 9 error                  | **54 dari 54 lulus** pada SQLite dan MySQL 8.0.30 terisolasi                                                   |
| Migrasi MySQL                  | Instalasi kosong gagal pada migrasi constraint                    | **Instalasi baru dan upgrade lulus**. Grade, harga, favorit, transaksi, dan review pada data uji tetap terbaca |
| Frontend                       | Build lulus dan TypeScript mencatat 72 error pada instalasi lokal | **Instalasi bersih npm, TypeScript, dan build lulus**                                                          |
| PHPStan                        | 225 temuan                                                        | 93 temuan. Pemeriksaan masih gagal                                                                             |
| Format frontend                | 32 file ditandai                                                  | 26 file masih ditandai                                                                                         |
| Audit Composer runtime         | 41 advisori                                                       | 4 advisori tersisa                                                                                             |
| Audit npm tanpa dependensi dev | 6 advisori, termasuk 2 kritis                                     | 6 advisori, termasuk 2 kritis. Pembaruan otomatis terhambat galat resolver npm                                 |

Pengujian alur utama mencakup moderasi buyer, pembaruan dan pengurutan harga, pengingat harga, pengalihan WhatsApp, konfirmasi transaksi, review, serta penyelesaian pengaduan. Uji WhatsApp memverifikasi respons pengalihan aplikasi. Pengiriman pesan melalui aplikasi WhatsApp masih perlu diuji dalam UAT. [Tes alur utama](tests/Feature/MarketplaceFlowTest.php) · [Tes registrasi](tests/Feature/Auth/RegistrationTest.php)

## Keputusan implementasi

- Buyer aktif yang memiliki nomor kontak dapat tampil sebelum disetujui. Katalog menyediakan filter terverifikasi. Pencatatan transaksi baru memerlukan buyer aktif yang sudah disetujui.
- Harga tetap disimpan sebagai riwayat per grade. Tanggal konfirmasi menentukan harga terbaru.
- Pengingat memakai `APP_BUSINESS_TIMEZONE` dengan nilai awal `Asia/Makassar`.

## Pekerjaan sebelum pilot

1. Selesaikan advisori tersisa dan jalankan ulang audit Composer serta npm. Bereskan temuan PHPStan dan format hingga seluruh pemeriksaan CI lulus.
2. Jalankan UAT browser di staging untuk petani, buyer, dan admin. Verifikasi pengalihan WhatsApp pada perangkat pengguna, pengiriman email, worker antrean, dan scheduler.
3. Uji backup dan restore pada salinan data. Tinjau akun lama tanpa role serta kebijakan retensi transaksi sebelum upgrade produksi.

Seluruh verifikasi yang tercatat memakai lingkungan lokal dan database uji terisolasi. Data produksi, deployment staging, dan hasil CI di GitHub belum diverifikasi. Urutan pengerjaan dan kriteria tiap tahap tersedia di [blueprint implementasi](BLUEPRINT-IMPROVEMENT.md).
