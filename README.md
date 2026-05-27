# SIAKAD SMAN 969 - Sistem Informasi Akademik

SIAKAD SMAN 969 adalah sebuah platform Sistem Informasi Akademik modern yang dibangun dengan Next.js. Sistem ini tidak hanya berfokus pada manajemen data sekolah, tetapi juga mengintegrasikan kecerdasan buatan (AI), analisis pengambilan keputusan (SPK), dan arsitektur keamanan berlapis yang kuat.

## 🚀 Fitur Utama

- **Dashboard Peran Ganda**: Antarmuka terpisah dan aman untuk Admin, Guru BK (Staf), dan Siswa.
- **Analisis SPK (Sistem Pendukung Keputusan)**: Perankingan siswa terbaik menggunakan metode **SAW (Simple Additive Weighting)** berdasarkan kriteria nilai akademik (benefit), kehadiran (benefit), dan poin pelanggaran (cost).
- **Asisten AI Terintegrasi**: Chatbot cerdas bertenaga **Google Gemini AI** yang disetel secara khusus untuk menjawab seputar akademik, rekomendasi peminatan, dan sistem *Early Warning* bagi siswa.
- **Tampilan Modern & Responsif**: Dibangun dengan Tailwind CSS menghadirkan desain visual yang mewah (Glassmorphism, animasi interaktif, dan *dark mode* elegan).

## 🛡️ Arsitektur Keamanan Berlapis (Defense in Depth)

Sistem ini menerapkan standar keamanan ketat yang terdiri dari 4 lapisan pelindung utama:

1. **Layer 1: Proteksi Frontend & Anti-Bot**
   - **Cloudflare Turnstile**: Digunakan pada halaman login Staf/Admin untuk menangkal intervensi bot otomatis.
   - **Math CAPTCHA Dinamis**: Tantangan matematika kustom pada login Siswa yang otomatis me-reset setiap kali gagal.
   - Validasi format data berlapis menggunakan HTML5 dan JavaScript.
2. **Layer 2: Edge Network & Middleware**
   - **Next.js Middleware**: Memeriksa eksistensi dan validitas token *cookie* di setiap perpindahan halaman (rute). Pengguna tanpa sesi akan otomatis dialihkan kembali ke halaman login.
3. **Layer 3: Application Logic (Rate Limiter)**
   - **Sistem Pembatasan Kustom**: Mengunci akses login selama 5 menit apabila terjadi 4 kali percobaan login (NISN/Password) yang gagal secara beruntun.
   - **API Auth Verifier**: Endpoint backend (seperti `/api/chat`) dilindungi dari akses publik (*Broken Access Control* ditambal) untuk mencegah pencurian kuota layanan AI.
4. **Layer 4: Backend & Database**
   - **Supabase Authentication**: Verifikasi kredensial inti berbasis JWT (JSON Web Tokens).
   - **Supabase HTTP 429 Rate Limiter**: Penangkalan otomatis terhadap serangan *Brute Force* masif dari level infrastruktur.

## 💻 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Bahasa**: TypeScript
- **Styling**: Tailwind CSS
- **Database & Auth**: Supabase (PostgreSQL)
- **Kecerdasan Buatan**: Google Generative AI (Gemini 2.5 Flash-Lite)
- **Ikon & Komponen**: Lucide React

## ⚙️ Cara Menjalankan secara Lokal

1. Clone repositori ini dan masuk ke direktorinya.
2. Install semua dependensi menggunakan NPM:
   ```bash
   npm install
   ```
3. Pastikan Anda telah mengonfigurasi *Environment Variables* (`.env.local`) yang mencakup API Keys dari Supabase, Turnstile, dan Gemini.
4. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
5. Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---
*Dibuat khusus untuk keperluan Tugas Akhir / Skripsi - Pengembangan Sistem Informasi Akademik Berbasis Web.*
