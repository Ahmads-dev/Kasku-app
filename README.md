# KasKu — Aplikasi Pencatatan Keuangan Pribadi & Keluarga

**KasKu** adalah aplikasi web pencatatan pemasukan dan pengeluaran yang simpel, ringan, dan nyaman digunakan sehari-hari. Aplikasi ini bisa langsung dipasang di layar utama HP (*PWA*) tanpa perlu repot daftar akun atau login. Semua catatan keuangan tersimpan langsung di perangkat Anda sendiri, sehingga privasi tetap aman terjaga.

---

## Fitur Utama

- **Multi-Profil (Multi-Akun):** Pisahkan catatan keuangan pribadi dengan keuangan keluarga atau usaha kecil dalam satu aplikasi agar saldo dan laporan tidak saling tercampur.
- **Scan Struk Otomatis (AI):** Cukup foto struk belanja, sistem AI (Gemini) akan membantu membaca dan mengisi detail transaksi secara otomatis.
- **Multi-Mata Uang:** Mendukung pencatatan dalam berbagai mata uang (termasuk **IDR** , **USD** , **JPY** dan lain sebagainya).
- **Laporan & Analitik Arus Kas:** Pantau ringkasan pemasukan, pengeluaran, dan sisa saldo bulanan lewat tampilan grafik dan kategori yang jelas.
- **Ekspor & Impor Excel:** Cadangkan (*backup*) atau olah data transaksi kapan saja ke file Excel (`.xlsx`) sesuai profil yang sedang aktif.
- **Tampilan Modern & Nyaman:** Desain *Liquid Glass* yang mendukung *Mode Terang (Light Mode)* dan *Mode Gelap (Dark Mode)* serta responsif di layar HP.
- **Privasi Terjaga:** Semua data transaksi disimpan secara lokal di browser perangkat masing-masing (`localStorage`).

---

## Cara Menggunakan

1. Buka aplikasi **KasKu** di browser HP atau laptop Anda.
2. *(Opsional)* Tambahkan ke layar utama HP (*Add to Home Screen*) agar bisa dibuka cepat seperti aplikasi bawaan.
3. Buat atau pilih profil keuangan sesuai kebutuhan (misalnya **Pribadi** atau **Keuangan Keluarga**).
4. Mulai catat pemasukan dan pengeluaran secara manual, atau gunakan fitur **Scan Struk** agar lebih praktis.

---

## Riwayat Pembaruan (Changelog)

### `v2.10` (Terbaru — Desember 2026)
- **Fitur Multi-Profile / Multi-Akun:** Pengguna kini bisa membuat lebih dari satu profil arus kas terpisah (misalnya *Pribadi* dan *Keuangan Keluarga*) tanpa saling mencampur data.
- **Perbaikan Tampilan Header Mobile:** Posisi logo **KasKu**, tombol ganti profil (*Profile Switcher*), dan pemilih bulan (*Month Selector*) dirapikan menjadi 2 baris di layar HP agar tidak saling bertumpuk.
- **Migrasi Data Otomatis:** Data pengguna lama otomatis aman masuk ke profil default *Pribadi*.

### `v2.0.0` (Desember 2026)
- **Rilis Publik & Redesign UI *Liquid Glass*:** Tampilan baru yang lebih modern dengan dukungan *Light Mode* dan *Dark Mode*.
- **Fitur AI Receipt Scanning:** Integrasi pemindaian foto struk belanja otomatis menggunakan AI (Gemini).
- **Dukungan Multi-Mata Uang:** Penambahan pilihan mata uang asing termasuk **IDR** dan **EGP**.
- **Penyempurnaan UX & Validasi:** Perbaikan animasi transisi menu/modal agar tidak tertutup navigasi bawah, serta pembatasan agar tidak bisa memasukkan transaksi di bulan mendatang.

### `v1.0.0` (Rilis Awal)
- Aplikasi pencatatan keuangan pribadi berbasis web (PWA) dengan penyimpanan lokal (`localStorage`).
- Fitur dasar catat pemasukan/pengeluaran, ringkasan saldo bulanan, analitik arus kas, serta *Export/Import* file Excel.

---

## Untuk Developer (Menjalankan Secara Lokal)

**Teknologi utama:** Next.js, TypeScript, Tailwind CSS, dan Gemini API.

1. Clone repository ini dan masuk ke folder proyek:
   ```bash
   git clone https://github.com/Ahmads-dev/Kasku-app.git
   cd Kasku-app
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Buat file `.env.local` di root folder `Kasku-app` dan isi API key Gemini:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser.
