# Laporan Misi SEC-01 TaniTech

**Baseline** `b0b305837159eebdb03f7c074a75231005eb2b8e` pada cabang `dev`  
**Tanggal** 15 Desember 2026

## 1. Executive Summary

SEC-01 memperketat kontrol akses dan integritas penulisan data, menutup advisori dependensi sesuai hasil pemindaian, dan memperluas pemeriksaan lokal serta CI. Laporan membedakan hasil baseline, hasil workspace, dan hasil GitHub Actions.

## 2. Baseline Verification

- Commit dan cabang sesuai mandat. Working tree bersih pada awal misi. Referensi yang diperiksa meliputi [laporan audit awal](LAPORAN-AUDIT-DAN-IMPLEMENTASI.md), [blueprint](BLUEPRINT-IMPROVEMENT.md), perubahan commit terakhir, rute, konfigurasi, dan lockfile.
- PHPUnit lulus 54/54 pada SQLite dan MySQL 8.0.30 uji. Instalasi dari database MySQL kosong lulus. TypeScript dan build juga lulus.
- PHPStan melaporkan 93 temuan. Formatter menandai 28 file pada commit baseline, sedangkan laporan terdahulu mencatat 26 sebelum laporan Markdown berikutnya diperhitungkan.
- Audit dari lockfile baseline melaporkan 37 advisori Composer termasuk dev, dengan 36 pada runtime dan satu pada Pint. Audit npm seluruh pohon melaporkan 13 entri package, lima berkategori kritis. Angka ini memakai cakupan dan pembaruan basis advisori yang berbeda dari snapshot sebelumnya.
- Run GitHub baseline `49488121285` mempunyai job `mysql` sukses dan job `ci` gagal pada langkah `Run CI Checks`. [GitHub Actions baseline](https://github.com/Zebra02oct/Tanitech/actions/runs/49488121285)

## 3. Scope of Work

WP-01 mencakup dependensi dan lockfile. WP-02 dan WP-03 mencakup pemeriksaan PHP serta frontend. WP-04 dan WP-05 mencakup otorisasi, expose data, idempotensi, dan integritas penulisan. WP-06 dan WP-07 mencakup regresi, MySQL dan CI. WP-08 mencakup konfigurasi produksi dan persyaratan staging.

## 4. Temuan Keamanan

| Temuan                                                                     | Dampak                                                                                                                                              | Perbaikan dan bukti                                                                                                                                                      |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identitas pengguna terkait dikirim sebagai model penuh pada beberapa props | Email akun petani atau buyer dapat ikut terserialisasi walaupun halaman hanya membutuhkan nama. Pivot role ikut terkirim pada props pengguna aktif. | Shared auth memakai allowlist. Data buyer dan petani lintas peran dibatasi menurut kebutuhan tampilan. Tes `test_buyer_sales_payload_uses_only_farmer_display_identity`. |
| Identitas rate limit login belum dinormalisasi secara konsisten            | Bentuk input yang berbeda dapat diperlakukan sebagai identitas berbeda oleh limiter pada alur yang sama.                                            | Limiter memakai identitas Fortify yang dinormalisasi dan tetap dipisahkan per IP. Tes `test_login_rate_limit_key_matches_normalized_identity`.                           |
| Status dapat tersimpan walau penulisan audit gagal                         | Riwayat pelaksanaan keputusan tidak konsisten dengan status yang dilihat pengguna.                                                                  | Keputusan transaksi dan moderasi dibungkus transaksi database. Tes rollback memaksa penulisan audit gagal dan memeriksa status lama tetap berlaku.                       |
| Kirim ulang laporan transaksi dapat membuat beberapa catatan               | Retry jaringan atau klik berulang dapat menambah transaksi untuk satu pengiriman formulir.                                                          | UI memakai kunci per pengiriman dan DB memakai constraint unik per petani. Dua pengiriman yang memang berbeda tetap dapat dicatat.                                       |

Referensi [Inertia middleware](app/Http/Middleware/HandleInertiaRequests.php), [rate limiting](app/Providers/AppServiceProvider.php), [audit log](app/Services/AuditLogService.php), [regresi keamanan](tests/Feature/SecurityHardeningTest.php).

## 5. Dependency Audit

Perintah audit `composer audit --locked --format=json` dan `npm audit --json` mencakup runtime dan development. Composer memakai versi kompatibel pada major yang sama. Vite Plus memerlukan pembaruan dari versi pra-1.0 ke 1.10.0 karena perbaikan server pengembangan dan paket Vitest terkait tersedia pada jalur yang lebih baru. Server pengembangan memakai default lokal. Produksi harus memakai aset hasil build, dengan toolchain dev dibatasi ke pengembangan dan CI. [Advisori server Vite](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7)

Audit lockfile final melaporkan 0 advisori Composer, 0 paket Composer yang ditandai _abandoned_, dan 0 entri package npm. Lockfile npm dibuat ulang dengan npm 11 setelah resolver lama gagal. Override Babel mengunci dependensi transitif ke `8.0.0-rc.5`, versi dengan perbaikan yang terverifikasi oleh audit. `concurrently` tetap digunakan oleh fallback Laravel dan dipertahankan.

| Package Composer    | Versi awal → versi terkunci | Jalur dan keterpaparan pada TaniTech                                                                                                                                                                             |
| ------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `guzzlehttp/guzzle` | 8.2.1 → 8.7.0               | Runtime melalui Laravel. Risiko terkait HTTP keluar, respons eksternal, stream handler, dan proxy. Akses pengguna ke konfigurasi proxy tidak ditemukan dari rute yang ditinjau.                                  |
| `laravel/framework` | 13.32.0 → 13.46.0           | Runtime langsung. Validasi formulir, input JSON, URL bertanda tangan, Blade dan email memang dipakai. Jalur yang memerlukan proxy, konfigurasi platform hosting, atau fitur spesifik bergantung pada deployment. |
| `nesbot/carbon`     | 3.14.2 → 3.15.2             | Runtime melalui Laravel. Tanggal dipakai secara luas dengan pola aplikasi. Tidak ditemukan format tanggal arbitrer atau parser interval publik dari rute yang ditinjau.                                          |
| `laravel/pint`      | 1.32.1 → 1.32.4             | Dev langsung. Dampak dibatasi ke mesin atau CI yang menjalankan formatter pada masukan proyek.                                                                                                                   |

Vite Plus 1.10.0 dipasangkan dengan alias `vite` ke `@voidzero-dev/vite-plus-core@8.4.2000` dan pin Vitest 5.1.2. Build pertama pada tahap ini menemukan ketidakcocokan dengan paket Vite langsung. Penyelarasan dilakukan pada manifest dan lockfile sesuai panduan resmi. Versi lain yang diaudit meliputi Babel Core 8.0.0-rc.5, concurrently 10.1.0, shell-quote 1.12.0, source-map-js 1.3.0, dan ws 8.23.2. [Panduan upgrade Vite Plus](https://viteplus.dev/guide/upgrade-project)

Advisori Laravel berkeparahan tinggi mendapat prioritas karena aplikasi menerima request JSON dan menjalankan aturan numerik pada formulir harga dan transaksi. Tautan verifikasi email memakai URL bertanda tangan. Pada audit source tidak ditemukan konfigurasi proxy yang memercayai semua host, pemanggilan deserializer skema JSON dari rute, atau operator query relasi yang diberikan oleh pengguna. Prasyarat yang bergantung pada konfigurasi staging tetap perlu diperiksa di lingkungan tersebut.

### Inventaris advisori Composer pada baseline

| Package             | ID advisori                                                                                                           | Severity | Area dampak                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------- |
| `guzzlehttp/guzzle` | [GHSA-q8xj-qg45-4pvq](https://github.com/guzzle/guzzle/security/advisories/GHSA-q8xj-qg45-4pvq)                       | low      | Parsing header respons saat memakai HTTP keluar       |
| `guzzlehttp/guzzle` | [GHSA-fhrc-5gm6-wm85](https://github.com/guzzle/guzzle/security/advisories/GHSA-fhrc-5gm6-wm85)                       | low      | Rahasia proxy pada stream handler                     |
| `guzzlehttp/guzzle` | [GHSA-2g6w-c7gx-fxj8](https://github.com/guzzle/guzzle/security/advisories/GHSA-2g6w-c7gx-fxj8)                       | medium   | Pemeriksaan host URL HTTP keluar                      |
| `guzzlehttp/guzzle` | [GHSA-q8h8-pjjq-cq2h](https://github.com/guzzle/guzzle/security/advisories/GHSA-q8h8-pjjq-cq2h)                       | medium   | Penegakan proxy pada HTTP keluar                      |
| `guzzlehttp/guzzle` | [GHSA-gqx6-m769-3x35](https://github.com/guzzle/guzzle/security/advisories/GHSA-gqx6-m769-3x35)                       | low      | Fragmen URI pada stream handler                       |
| `laravel/framework` | [GHSA-4829-mfp9-g3rr](https://github.com/laravel/framework/security/advisories/GHSA-4829-mfp9-g3rr)                   | medium   | Operator query dari nilai request                     |
| `laravel/framework` | [GHSA-mgcq-m6gm-6rf9](https://github.com/laravel/framework/security/advisories/GHSA-mgcq-m6gm-6rf9)                   | medium   | URL dan email reset di balik proxy                    |
| `laravel/framework` | [GHSA-95r9-r7qm-3h5q](https://github.com/laravel/framework/security/advisories/GHSA-95r9-r7qm-3h5q)                   | medium   | Biaya validasi array wildcard                         |
| `laravel/framework` | [GHSA-584h-q53v-xhgf](https://github.com/laravel/framework/security/advisories/GHSA-584h-q53v-xhgf)                   | medium   | URL dan email reset di balik proxy                    |
| `laravel/framework` | [GHSA-ghf7-h74p-xxrm](https://github.com/laravel/framework/security/advisories/GHSA-ghf7-h74p-xxrm)                   | medium   | Injeksi HTML tag aset di balik proxy                  |
| `laravel/framework` | [GHSA-fm9p-5jp3-v552](https://github.com/laravel/framework/security/advisories/GHSA-fm9p-5jp3-v552)                   | medium   | Pengalihan lintas origin                              |
| `laravel/framework` | [GHSA-58jq-583v-r2jw](https://github.com/laravel/framework/security/advisories/GHSA-58jq-583v-r2jw)                   | low      | Encoding HTML email Markdown                          |
| `laravel/framework` | [GHSA-hr84-34m6-4g4j](https://github.com/laravel/framework/security/advisories/GHSA-hr84-34m6-4g4j)                   | medium   | Alamat IP dan limit berbasis IP                       |
| `laravel/framework` | [GHSA-c7rh-m4h3-jw44](https://github.com/laravel/framework/security/advisories/GHSA-c7rh-m4h3-jw44)                   | medium   | Validasi distinct dengan kunci array                  |
| `laravel/framework` | [GHSA-jrc9-gpx2-4p3r](https://github.com/laravel/framework/security/advisories/GHSA-jrc9-gpx2-4p3r)                   | medium   | Biaya validasi distinct                               |
| `laravel/framework` | [GHSA-w89r-9vfr-qfrm](https://github.com/laravel/framework/security/advisories/GHSA-w89r-9vfr-qfrm)                   | medium   | Validasi distinct dengan kunci kosong                 |
| `laravel/framework` | [GHSA-c25c-x5r7-2v5m](https://github.com/laravel/framework/security/advisories/GHSA-c25c-x5r7-2v5m) · CVE-2026-142610 | high     | Biaya validasi numerik pada formulir                  |
| `laravel/framework` | [GHSA-ch34-gjmh-c4hp](https://github.com/laravel/framework/security/advisories/GHSA-ch34-gjmh-c4hp) · CVE-2026-142637 | medium   | Predikat pada validasi exists dan unique              |
| `laravel/framework` | [GHSA-h84h-g58v-xg2h](https://github.com/laravel/framework/security/advisories/GHSA-h84h-g58v-xg2h) · CVE-2026-142644 | medium   | Biaya validasi desimal pada formulir                  |
| `laravel/framework` | [GHSA-hxc4-wvjf-r59p](https://github.com/laravel/framework/security/advisories/GHSA-hxc4-wvjf-r59p) · CVE-2026-142641 | medium   | Pemisahan input biasa dan unggahan                    |
| `laravel/framework` | [GHSA-hv67-wfqj-w9xv](https://github.com/laravel/framework/security/advisories/GHSA-hv67-wfqj-w9xv) · CVE-2026-142642 | medium   | Encoding atribut Blade                                |
| `laravel/framework` | [GHSA-cgwv-q695-mj8g](https://github.com/laravel/framework/security/advisories/GHSA-cgwv-q695-mj8g) · CVE-2026-142623 | medium   | Biaya deserialisasi referensi skema JSON              |
| `laravel/framework` | [GHSA-wwq3-m3j5-wv66](https://github.com/laravel/framework/security/advisories/GHSA-wwq3-m3j5-wv66) · CVE-2026-142643 | medium   | Validasi exists pada MySQL                            |
| `laravel/framework` | [GHSA-9966-43cq-4mpr](https://github.com/laravel/framework/security/advisories/GHSA-9966-43cq-4mpr) · CVE-2026-142638 | medium   | Encoding atribut komponen Blade dinamis               |
| `laravel/framework` | [GHSA-5xc4-gpwg-p8wq](https://github.com/laravel/framework/security/advisories/GHSA-5xc4-gpwg-p8wq) · CVE-2026-142626 | low      | Encoding email Markdown dengan cache view             |
| `laravel/framework` | [GHSA-559m-v249-7qw2](https://github.com/laravel/framework/security/advisories/GHSA-559m-v249-7qw2) · CVE-2026-142635 | medium   | Alamat IP pada deteksi proxy hosting                  |
| `laravel/framework` | [GHSA-6pxv-c29g-cc5h](https://github.com/laravel/framework/security/advisories/GHSA-6pxv-c29g-cc5h) · CVE-2026-142634 | medium   | Pemetaan nama atribut saat mass assignment            |
| `laravel/framework` | [GHSA-cq3g-fj94-c8p3](https://github.com/laravel/framework/security/advisories/GHSA-cq3g-fj94-c8p3) · CVE-2026-142611 | medium   | Kedaluwarsa tautan bertanda tangan                    |
| `laravel/framework` | [GHSA-v5ch-g375-82r6](https://github.com/laravel/framework/security/advisories/GHSA-v5ch-g375-82r6) · CVE-2026-142645 | medium   | Kedaluwarsa tautan bertanda tangan                    |
| `laravel/framework` | [GHSA-6rv8-qj5v-p8ch](https://github.com/laravel/framework/security/advisories/GHSA-6rv8-qj5v-p8ch) · CVE-2026-142647 | medium   | Validasi array dengan kunci kosong                    |
| `laravel/framework` | [GHSA-f3ph-5p6j-34xr](https://github.com/laravel/framework/security/advisories/GHSA-f3ph-5p6j-34xr) · CVE-2026-142624 | medium   | Validasi aturan nested sometimes                      |
| `laravel/framework` | [GHSA-cvfq-f547-rv2g](https://github.com/laravel/framework/security/advisories/GHSA-cvfq-f547-rv2g) · CVE-2026-142625 | medium   | Biaya validasi domain email                           |
| `laravel/framework` | [GHSA-63hm-g96r-2m2q](https://github.com/laravel/framework/security/advisories/GHSA-63hm-g96r-2m2q) · CVE-2026-128083 | low      | Integritas output worker concurrency                  |
| `laravel/framework` | [GHSA-8h64-cpq2-9h2g](https://github.com/laravel/framework/security/advisories/GHSA-8h64-cpq2-9h2g) · CVE-2026-142612 | high     | Biaya parsing request JSON                            |
| `laravel/pint`      | [GHSA-x3fj-vxgr-g763](https://github.com/laravel/pint/security/advisories/GHSA-x3fj-vxgr-g763)                        | medium   | Penulisan file saat formatter memproses masukan lokal |
| `nesbot/carbon`     | [GHSA-2v85-79j8-g549](https://github.com/CarbonPHP/carbon/security/advisories/GHSA-2v85-79j8-g549) · CVE-2026-141398  | medium   | Biaya pemformatan tanggal dengan pola panjang         |
| `nesbot/carbon`     | [GHSA-5m4p-gmwq-gpww](https://github.com/CarbonPHP/carbon/security/advisories/GHSA-5m4p-gmwq-gpww) · CVE-2026-140253  | medium   | Biaya parsing interval dari teks panjang              |

### Inventaris advisori npm pada baseline

| Package                   | Advisori atau jalur turunan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Area dampak                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `@babel/core`             | [GHSA-4x5r-pxfx-6jf8](https://github.com/advisories/GHSA-4x5r-pxfx-6jf8) (low)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Pembacaan file saat Babel memproses sumber build yang tidak tepercaya |
| `@vitest/browser`         | Turunan dari `@vitest/mocker`, `vitest`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Risiko terbawa oleh rantai dependensi                                 |
| `@vitest/browser-preview` | Turunan dari `@vitest/browser`, `vitest`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Risiko terbawa oleh rantai dependensi                                 |
| `@vitest/mocker`          | [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) (moderate) · [GHSA-xp26-3454-mjgp](https://github.com/advisories/GHSA-xp26-3454-mjgp) (moderate)                                                                                                                                                                                                                                                                                                                                                                                                                                  | Perilaku mock dan browser runner saat menjalankan pengujian           |
| `concurrently`            | Turunan dari `shell-quote`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Risiko terbawa oleh rantai dependensi                                 |
| `oxfmt`                   | Turunan dari `tinypool`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Risiko terbawa oleh rantai dependensi                                 |
| `shell-quote`             | [GHSA-pqg4-j6r4-53mv](https://github.com/advisories/GHSA-pqg4-j6r4-53mv) (critical)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Keamanan pengutipan argumen shell di alat pengembangan                |
| `source-map-js`           | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) (high)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Pemrosesan source map saat build                                      |
| `tinypool`                | [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) (critical) · [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr) (critical)                                                                                                                                                                                                                                                                                                                                                                                                                                  | Isolasi dan stabilitas proses worker di toolchain                     |
| `vite`                    | [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv) (moderate) · [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw) (moderate) · [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm) (high) · [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) (low) · [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) (moderate) · [GHSA-vfpm-58rq-9qcg](https://github.com/advisories/GHSA-vfpm-58rq-9qcg) (moderate)                                                                                   | Pembatasan akses dan respons server pengembangan                      |
| `vite-plus`               | [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv) (moderate) · [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw) (moderate) · [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm) (high) · [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) (low) · [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) (moderate) · [GHSA-vfpm-58rq-9qcg](https://github.com/advisories/GHSA-vfpm-58rq-9qcg) (moderate) · [GHSA-5qr3-w62x-jmwx](https://github.com/advisories/GHSA-5qr3-w62x-jmwx) (high) | Keamanan server dan toolchain pengembangan                            |
| `vitest`                  | Turunan dari `@vitest/browser-preview`, `@vitest/mocker`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Risiko terbawa oleh rantai dependensi                                 |
| `ws`                      | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) (high)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Penggunaan memori saat menangani WebSocket                            |

Paket frontend yang terpengaruh berada pada jalur build, server dev, pengujian, atau CLI lokal. `concurrently` tetap digunakan sebagai fallback `php artisan dev` dan dipertahankan. `shell-quote` berasal dari `concurrently`. `@babel/core` berasal dari `@rolldown/plugin-babel`. `source-map-js` ditarik PostCSS dan Tailwind. `ws` ditarik Vitest Browser dan Ink. Paket Vitest, Oxfmt, serta Tinypool berada di bawah toolchain Vite Plus. Risiko terhadap proses developer dan CI tetap dinilai walaupun server dev tidak diperlukan untuk menyajikan aset produksi.

## 6. Backend Quality Improvements

Konfigurasi PHPStan level 7 dipertahankan. Perbaikan meliputi return type controller, relasi Eloquent, collection mapping, casting nilai desimal, penyimpanan audit, seed transaksi, dan signature notifikasi. Laporan kualitas tidak memakai baseline baru atau pengecualian analisis.

Upgrade Laravel menambahkan metode HTTP `QUERY` pada kumpulan metode rute redirect. Wayfinder 0.1.21 menghasilkan rute dengan metode tersebut, tetapi tipe TypeScript bawaannya belum mencakup `query`. Lockfile diperbarui ke Wayfinder 0.1.23 agar generator dan tipe bawaannya mendukung metode yang sama. [Wayfinder v0.1.23](https://github.com/laravel/wayfinder/releases/tag/v0.1.23)

## 7. Frontend Quality Improvements

Perubahan antarmuka dibatasi pada penyimpanan kunci pengiriman formulir transaksi dan koreksi kualitas tooling. Check, TypeScript, dan build dijalankan dengan konfigurasi proyek dan Node 22 yang kompatibel. Proyek memakai lint dan format yang dibundel oleh Vite Plus.

## 8. Authorization Audit

Rute marketplace dibatasi oleh autentikasi, verifikasi email, dan middleware role. Pemeriksaan pemilik resource tetap pada controller. Kontrol yang diperiksa meliputi Laravel CSRF pada grup web, rate limit Fortify, password reset, input yang divalidasi, dan penetapan role melalui registrasi. Pembatasan visibilitas buyer ditentukan oleh kebijakan katalog yang sudah berlaku. Bukti mencakup penolakan perubahan transaksi buyer lain, tarik transaksi atau pengaduan oleh petani lain, serta penolakan role admin saat registrasi publik. [Rute](routes/web.php) · [Registrasi](tests/Feature/Auth/RegistrationTest.php) · [Otorisasi](tests/Feature/SecurityHardeningTest.php)

## 9. Transaction Integrity Audit

- Konfirmasi dan penolakan memakai update bersyarat dengan status `pending`. Audit masuk ke transaksi DB yang sama. Penangguhan, aktivasi, dan verifikasi buyer menggunakan penguncian baris MySQL.
- `submission_key` bersifat nullable untuk data dan pemanggil lama. Constraint `farmer_id + submission_key` mencegah duplikasi dari pengiriman ulang formulir. Review tetap dibatasi oleh status konfirmasi dan indeks unik per transaksi.
- Pembuatan komoditas beserta grade/harga awal dibungkus dalam satu transaksi. Input harga dibatasi pada rentang kolom yang tersedia.
- Uji MySQL konkurensi memakai dua proses yang mengakses transaksi yang sama. SQLite melewati skenario ini karena test tersebut memerlukan dua koneksi MySQL.

[Migrasi idempotensi](database/migrations/2026_12_15_000002_add_submission_key_to_transactions_table.php) · [Uji konkurensi](tests/Feature/MySqlTransactionConcurrencyTest.php)

## 10. Automated Test Results

Perintah `php vendor/bin/phpunit --no-progress` lulus dengan 63 tes dan 307 assertion di SQLite. Satu tes konkurensi dilewati sesuai target engine. Di MySQL 8.0.30, seluruh 64 tes dan 310 assertion lulus, termasuk tes konkurensi.

Pengujian berjalan pada SQLite in-memory atau database MySQL loopback khusus pengujian. Test harness menolak konfigurasi target lain sebelum trait yang menjalankan migrasi. Percobaan rollback pertama menemukan bahwa InnoDB memakai indeks unik gabungan untuk foreign key petani. Migrasi sekarang menjamin indeks pengganti sebelum penghapusan. Rollback satu langkah dan migrasi ulang lulus pada database uji.

## 11. CI/CD Status

Workflow mencakup pemasangan dari lockfile, validasi Composer, format PHP, PHPStan, PHPUnit, format dan lint frontend, TypeScript, build, serta audit keamanan. Job MySQL melakukan migrasi dan pengujian pada database service terisolasi. Workflow juga dipicu untuk cabang `dev`. Perubahan kerja saat ini menunggu verifikasi remote setelah pengajuan resmi. [Workflow](.github/workflows/tests.yml)

## 12. Production Configuration Review

Pada konfigurasi uji, `php artisan schedule:list` menemukan `prices:check-expiry` pada 00.00 UTC, sesuai 08.00 Asia/Makassar. `php artisan route:list --path=up` mengonfirmasi endpoint health terdaftar.

- Aplikasi memakai `APP_DEBUG=false` pada produksi dan HTTPS dengan cookie sesi `Secure`, `HttpOnly`, serta `SameSite=Lax`. Produksi memerlukan `APP_KEY` dari secret store dan konfigurasi proxy yang dibatasi ke infrastruktur tepercaya. Job MySQL menghasilkan kunci aplikasi sementara untuk setiap run.
- Gunakan akun DB berhak minimum, SMTP yang sesuai, worker antrean, serta scheduler pada host yang ditentukan. Zona bisnis tetap `Asia/Makassar`. Uji jadwal dan pengiriman email di staging.
- Batasi web root ke `public/`, siapkan izin storage, rotasi log, redaksi data pribadi, dan pemantauan endpoint `/up`. Endpoint health menangani bootstrap aplikasi. Uji DB, antrean, dan SMTP tetap dilakukan terpisah.
- Buat cadangan dan uji restore pada salinan database sebelum upgrade produksi. Tinjau aturan retensi, penyimpanan log dan objek, pemulihan worker, serta prosedur rotasi kunci.
- Penelusuran nama file meliputi riwayat Git. Pemindaian pola credential yang diperiksa pada source terpilih tidak memberi kecocokan. Template lokal dan akun layanan MySQL pada pengujian adalah konfigurasi contoh. Pemeriksaan ini bukan hasil verifikasi secret store atau runtime produksi.

[Template lingkungan](.env.example) · [Konfigurasi sesi](config/session.php) · [Bootstrap dan health check](bootstrap/app.php)

## 13. Daftar File yang Diubah

<details>
<summary>File pada perubahan SEC-01</summary>

- `.env.example`
- `.github/workflows/tests.yml`
- `AUDIT-AUTHORIZATION.md`
- `AUDIT-DATABASE.md`
- `BLUEPRINT-IMPROVEMENT.md`
- `LAPORAN-AUDIT-DAN-IMPLEMENTASI.md`
- `LAPORAN-MISI-SEC-01.md`
- `LAPORAN-TEKNIS.md`
- `app/Console/Commands/InstallFeaturesCommand.php`
- `app/Http/Controllers/Admin/BuyerManagementController.php`
- `app/Http/Controllers/Admin/DashboardController.php`
- `app/Http/Controllers/Admin/VerificationController.php`
- `app/Http/Controllers/Buyer/CommodityController.php`
- `app/Http/Controllers/Buyer/DashboardController.php`
- `app/Http/Controllers/Buyer/PriceController.php`
- `app/Http/Controllers/Buyer/SalesController.php`
- `app/Http/Controllers/Buyer/TransactionController.php`
- `app/Http/Controllers/Farmer/DashboardController.php`
- `app/Http/Controllers/Farmer/FavoriteController.php`
- `app/Http/Controllers/Farmer/ReviewController.php`
- `app/Http/Controllers/Farmer/SaleRequestController.php`
- `app/Http/Controllers/Farmer/TransactionController.php`
- `app/Http/Controllers/Public/BuyerController.php`
- `app/Http/Middleware/CheckRole.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `app/Mail/PriceExpiryReminder.php`
- `app/Models/AuditLog.php`
- `app/Models/BuyerCommodity.php`
- `app/Models/BuyerProfile.php`
- `app/Models/BuyerService.php`
- `app/Models/Commodity.php`
- `app/Models/FarmerProfile.php`
- `app/Models/Favorite.php`
- `app/Models/Grade.php`
- `app/Models/Price.php`
- `app/Models/Report.php`
- `app/Models/Review.php`
- `app/Models/SaleRequest.php`
- `app/Models/Transaction.php`
- `app/Notifications/CustomNotification.php`
- `app/Notifications/SaleRequestAcceptedNotification.php`
- `app/Notifications/SaleRequestDeclinedNotification.php`
- `app/Notifications/TransactionConfirmedNotification.php`
- `app/Notifications/TransactionRejectedNotification.php`
- `app/Providers/AppServiceProvider.php`
- `app/Services/AuditLogService.php`
- `app/Services/NotificationService.php`
- `composer.json`
- `composer.lock`
- `config/session.php`
- `database/factories/AdminUserFactory.php`
- `database/migrations/2025_09_19_000012_create_reports_table.php`
- `database/migrations/2026_09_24_000003_add_suspend_fields_to_buyer_profiles.php`
- `database/migrations/2026_12_15_000002_add_submission_key_to_transactions_table.php`
- `database/seeders/BuyerCommoditySeeder.php`
- `database/seeders/TransactionSeeder.php`
- `package-lock.json`
- `package.json`
- `resources/css/app.css`
- `resources/js/components/auth-header.tsx`
- `resources/js/components/report-transaction-modal.tsx`
- `resources/js/pages/admin/buyers/index.tsx`
- `resources/js/pages/admin/dashboard.tsx`
- `resources/js/pages/admin/reports/show.tsx`
- `resources/js/pages/admin/verifications/index.tsx`
- `resources/js/pages/auth/forgot-password.tsx`
- `resources/js/pages/auth/login.tsx`
- `resources/js/pages/auth/register.tsx`
- `resources/js/pages/auth/reset-password.tsx`
- `resources/js/pages/buyer/commodities/index.tsx`
- `resources/js/pages/buyer/dashboard.tsx`
- `resources/js/pages/buyer/prices/index.tsx`
- `resources/js/pages/buyer/profile/edit.tsx`
- `resources/js/pages/buyer/sales/index.tsx`
- `resources/js/pages/farmer/dashboard.tsx`
- `resources/js/pages/farmer/favorites.tsx`
- `resources/js/pages/farmer/reviews/create.tsx`
- `resources/js/pages/legal/privacy-policy.tsx`
- `resources/js/pages/legal/terms-of-service.tsx`
- `resources/js/pages/public/buyers/index.tsx`
- `resources/js/pages/public/buyers/show.tsx`
- `resources/js/pages/public/home.tsx`
- `resources/js/pages/settings/profile.tsx`
- `resources/js/pages/settings/security.tsx`
- `tests/Feature/MySqlTransactionConcurrencyTest.php`
- `tests/Feature/SecurityHardeningTest.php`
- `tests/TestCase.php`

</details>

## 14. Technical Debt yang Tersisa

Validasi staging untuk SMTP, scheduler, health monitoring, backup dan restore masih diperlukan. Tinjau retensi riwayat transaksi dan pemetaan akun lama sebelum migrasi produksi.

Build produksi lulus. Vite melaporkan chunk utama 577 kB setelah minifikasi dan fallback font opsional yang belum dioptimalkan.

## 15. Blockers dan Limitations

Pengujian menggunakan data dan database terisolasi. UAT browser, integrasi eksternal nyata, akses credential produksi, dan proses deployment berada di luar bukti lokal. Hasil remote untuk commit baseline tersedia, sedangkan workspace SEC-01 belum dikirim ke GitHub untuk menjalankan CI.

Audit otomatis pada pembaruan Wayfinder melaporkan nol advisori. Pemanggilan audit Composer terpisah sesudahnya mengalami timeout pada Packagist. Audit terpisah sebelum pembaruan Wayfinder telah lulus dengan nol advisori.

## 16. Product Decisions Required

1. Tentukan definisi duplikat transaksi offline dari dua pencatatan yang berbeda. Kunci pengiriman melindungi retry teknis dan tidak menyamakan transaksi berdasarkan harga, tanggal, atau jumlah.
2. Tentukan protokol pencatatan aktual dan konfirmasi dua pihak, toleransi kuantitas atau kualitas, perubahan harga setelah negosiasi, kode verifikasi, dan retensi riwayat sesuai roadmap.

## 17. Before vs After Comparison

| Quality gate                    | Baseline                      | Setelah implementasi                                                               |
| ------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------- |
| PHPUnit SQLite                  | 54/54 lulus                   | 63 lulus dan 1 tes khusus MySQL dilewati                                           |
| PHPUnit MySQL 8.0.30            | 54/54 lulus                   | 64/64 lulus                                                                        |
| Migrasi MySQL                   | Instalasi kosong lulus        | Instalasi bersih teruji dalam suite. Rollback terakhir dan penerapan kembali lulus |
| PHPStan level 7                 | 93 temuan                     | 0 temuan                                                                           |
| Backend formatting              | Utang format tercatat         | Pint lulus                                                                         |
| TypeScript dan build            | Lulus                         | Keduanya lulus setelah pembaruan Wayfinder                                         |
| Frontend formatting dan lint    | 28 file ditandai formatter    | Format dan lint lulus pada 87 file                                                 |
| Composer validation             | Peringatan wildcard Spatie    | Lulus dengan `--strict --no-check-publish`                                         |
| Audit Composer seluruh lockfile | 37 advisori                   | 0 advisori                                                                         |
| Audit npm seluruh lockfile      | 13 entri package, 5 kritis    | 0 entri package                                                                    |
| GitHub Actions                  | Job MySQL lulus. Job CI gagal | NOT VERIFIED untuk perubahan SEC-01                                                |

## 18. Definition of Done Checklist

- **PASS** PHPUnit SQLite dan MySQL, migrasi MySQL, rollback dan penerapan ulang, PHPStan, Pint, Composer validation, serta kedua audit dependensi.
- **PASS** Skenario kontrol akses serta integritas transaksi yang diuji, termasuk rollback saat audit gagal dan konkurensi dua sesi MySQL.
- **PASS** Format, lint, TypeScript, dan build produksi.
- **NOT VERIFIED** Eksekusi CI remote atas perubahan SEC-01, UAT browser staging, dan pemulihan backup.
- **PRODUCT DECISION REQUIRED** Duplikasi bisnis tanpa kunci pengiriman, kebijakan pencatatan dan konfirmasi offline, serta retensi.

## 19. Rekomendasi Misi Berikutnya

Jalankan CI remote untuk perubahan SEC-01, lalu UAT staging tiga peran. Sertakan verifikasi kebijakan suspend, operasi worker dan scheduler, serta restore dari backup sebelum pilot.

## 20. Final Mission Status

**NOT VERIFIED** untuk CI remote dan staging. Perubahan tersedia untuk review di workspace lokal.
