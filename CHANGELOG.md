# Changelog & Panduan Versi — DompetKu

Dokumen ini mencatat riwayat perubahan pada setiap rilis **DompetKu** serta aturan penomoran versi (*Semantic Versioning*) yang digunakan oleh aplikasi Web, Android APK, dan sistem *In-App Auto-Update*.

---

## Panduan Format Versi (`XX.YY.ZZ`)

DompetKu menggunakan standar **Semantic Versioning (`XX.YY.ZZ`)**, di mana setiap segmen angka memiliki arti sebagai berikut:

| Segmen | Nama | Arti & Kapan Digunakan | Contoh Perubahan | Perintah Bump Manual | Konvensi Commit Otomatis (CI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`XX`** | **Major Update** | Perubahan besar, perombakan arsitektur, atau perubahan yang tidak kompatibel mundur (*breaking changes*) dengan versi sebelumnya. | `1.0.0` → `2.0.0` | `npm run version:major` | `BREAKING CHANGE:` atau `feat!:` / `fix!:` |
| **`YY`** | **Minor Update** | Penambahan fitur baru secara kompatibel tanpa merusak fitur, API, atau struktur data yang sudah ada. | `1.0.0` → `1.1.0` | `npm run version:minor` | `feat:` atau `feat(scope):` |
| **`ZZ`** | **Patch Update** | Perbaikan *bug* (*bug fix*), peningkatan keamanan, optimasi performa, atau penyempurnaan antarmuka kecil. | `1.0.0` → `1.0.1` | `npm run version:patch` | `fix:`, `chore:`, `docs:`, `refactor:` |

### Integrasi Otomatis ke Android & In-App Update
- **Android `versionName`**: Mengikuti langsung versi `XX.YY.ZZ` pada `package.json`.
- **Android `versionCode`**: Dihitung deterministik dengan rumus `XX * 1.000.000 + YY * 1.000 + ZZ` (contoh: `1.0.0` = `1000000`, `1.2.3` = `1002003`) agar selalu meningkat di setiap rilis.
- **Pop-up Update di Aplikasi Android**: Ketika GitHub Release baru dengan tag `vXX.YY.ZZ` dipublikasikan, aplikasi Android akan mendeteksi versi lebih baru, menampilkan **pop-up pembaruan** beserta catatan rilis dari dokumen ini, mengunduh APK langsung di dalam aplikasi, dan membuka installer Android secara otomatis.

---

## Riwayat Versi

## [1.1.2] - 2026-12-01 — Patch Update
- Menyamakan favicon web (`icon.svg`, `favicon.ico`, `apple-icon.png`) dan ikon launcher aplikasi Android (adaptive icon & mipmap PNG) dengan logo **DompetKu** (`#eff6ee` + ikon `Wallet2` `#273043`).

## [1.1.1] - 2026-12-01 — Patch Update
- Mengaktifkan **signing keystore rilis permanen** (PKCS#12) di GitHub Actions Secrets dan Gradle (`storeType "PKCS12"`) agar signature APK selalu konsisten di setiap rilis dan *in-app update* Android tidak mengalami konflik paket (`App not installed as package conflicts with an existing package`).

## [1.1.0] - 2026-12-01 — Minor Update
- Perombakan menyeluruh antarmuka (UI/UX) mengikuti konvensi `ui-ux-pro-max` dengan sistem **3 warna editorial (`#273043`, `#9197ae`, `#eff6ee`)** dan dukungan penuh **Light Mode** & **Dark Mode** (`design-system/MASTER.md`).
- Penggantian seluruh ikon kategori berbasis emoji dengan ikon vektor `lucide-react` yang konsisten melalui `CategoryIcon` (tetap kompatibel dengan data kategori/emoji lama).
- Pembaruan tipografi menggunakan `Inter` dan `JetBrains Mono` dengan `tabular-nums` untuk seluruh nominal Rupiah, peningkatan target sentuh (`40–44px`), serta dukungan `prefers-reduced-motion`.
- Penyesuaian seluruh halaman (`Beranda`, `Riwayat`, `Struk`, `Dompet`, `Masuk`, `Daftar`) dan seluruh modal tanpa menghilangkan fungsi aplikasi.

## [1.0.0] - 2026-11-30 — Major Update
- Standarisasi **Semantic Versioning (`XX.YY.ZZ`)** yang terpusat di `package.json` dan tersinkronisasi otomatis ke Android `versionName`, `versionCode`, serta GitHub Release tag (`v1.0.0`).
- Penambahan fitur **In-App Self-Update Android** (`AppUpdaterPlugin` + pop-up `AppUpdateModal`) sehingga pengguna dapat mengunduh dan memasang pembaruan APK langsung dari aplikasi tanpa membuka GitHub secara manual.
- Penambahan informasi versi aplikasi dan tombol **Cek Pembaruan** pada modal Profil (`ProfileModal`).
- Pembaruan workflow GitHub Actions (`android-apk.yml`) untuk merilis APK bertag SemVer dengan dukungan *release signing keystore*.

## [0.4.1] - 2026-11-28 — Patch Update
- Perbaikan konektivitas HTTP/LAN/Tailscale pada aplikasi Android Capacitor dengan autentikasi Bearer Token dan `CapacitorHttp`.

## [0.4.0] - 2026-11-27 — Minor Update
- Integrasi Capacitor Android (`DompetKu`) dengan penyimpanan *offline-first* dan sinkronisasi cloud otomatis.
- Penambahan manajemen kategori mandiri (tambah, ubah, dan hapus kategori transaksi).
- Penambahan workflow GitHub Actions untuk build APK Android otomatis.

## [0.3.1] - 2026-11-08 — Patch Update
- Perbaikan sesi akun HTTP dan sinkronisasi cloud.
- Audit keamanan autentikasi serta perhitungan laporan keuangan.
- Penyederhanaan skrip pembaruan server VPS (`update.sh`).

## [0.3.0] - 2026-11-07 — Minor Update
- Penggantian sistem login Google dengan akun lokal mandiri (email dan kata sandi).
- Penambahan skrip helper pembaruan dari GitHub.

## [0.2.0] - 2026-11-02 — Minor Update
- Penambahan konfigurasi deployment VPS (Docker dan PM2 pada port `3100`).
- Perampingan beban server dengan menghapus modul OCR struk.

## [0.1.0] - 2026-09-09 — Initial Release
- Rilis awal aplikasi pencatat keuangan pribadi **DompetKu** (`finance-note`).
- Fitur dasar pencatatan pemasukan, pengeluaran, transfer antar-dompet, mode tamu lokal, dan laporan keuangan bergaya struk digital.
