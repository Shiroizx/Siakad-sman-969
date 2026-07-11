# 👶 Cara Menghitung Nilai Siswa Terbaik (Metode SAW)
*Penjelasan Super Gampang untuk Anak SD (Tanpa Perumpamaan)*

Di sekolah, guru ingin memilih **siswa paling hebat** (Siswa Terbaik) berdasarkan tiga hal:
1.  Nilai Ujian (contoh: 85)
2.  Kerajinan Masuk Sekolah (contoh: 98%)
3.  Total Poin Pelanggaran / Catatan Hukuman (contoh: 5 poin)

Kita tidak boleh langsung menambahkan angka-angka ini karena jenis angkanya berbeda (ada angka biasa, ada persen, dan ada poin kesalahan). Jadi, kita harus mengubah semua angka tersebut menjadi **Skor Baru antara 0 sampai 1**.

---

## 1. Arti Huruf-Huruf di Rumus
*   **x** = Angka asli siswa yang tertulis di buku raport, absen, atau total poin pelanggaran BK.
*   **max(x)** = Angka paling tinggi yang didapat oleh siswa di kelas itu.
*   **r** = Skor baru setelah angkanya diubah (hasilnya pasti antara 0 sampai 1).
*   **w** = Pentingnya nilai itu (Bobot). Nilai ujian pentingnya 50%, Masuk kelas pentingnya 30%, Poin nakal pentingnya 20%.
*   **V** = Skor akhir setelah semuanya dihitung dan digabung.

---

## 2. Cara Mengubah Angka Menjadi Skor Baru (0 sampai 1)

### 🟢 Untuk Nilai Ujian & Kerajinan Masuk
Sistem akan membagi angka Anda dengan angka tertinggi di kelas.

Rumus: Skor Baru Anda = Angka Anda : Angka Paling Tinggi di Kelas

*   **Contoh:** Angka ujian paling tinggi di kelas adalah **92**.
    *   Jika nilai ujian Anda adalah **92**, maka skor baru Anda: 92 : 92 = **1.0** (Skor Sempurna).
    *   Jika nilai ujian Anda adalah **85**, maka skor baru Anda: 85 : 92 = **0.92**.

### 🔴 Untuk Poin Pelanggaran (Nakal)
Sistem menggunakan aturan ini:
*   Jika total poin pelanggaran Anda adalah **0 poin**, skor baru Anda langsung **1.0** (Sangat Baik).
*   Jika total poin pelanggaran Anda lebih besar dari 0 (misalnya **5 poin**), skor baru Anda langsung **0.0** (Jelek).

---

## 3. Cara Menghitung Skor Akhir & Menentukan Juara

Kita kalikan skor baru tadi dengan tingkat pentingnya (bobot), lalu kita jumlahkan:

Rumus: Skor Akhir = (Skor Ujian x 50%) + (Skor Masuk x 30%) + (Skor Pelanggaran x 20%)

### Dari Data Laporan: Mari Kita Hitung Nilai Ahmad & Budi

#### **1. Data Skor Baru Ahmad:**
*   Skor Ujian: **0.92**
*   Skor Masuk: **1.0**
*   Skor Pelanggaran (Total poin pelanggaran Ahmad adalah 0): **1.0**
*   **Cara Hitung Skor Akhir Ahmad:**
    *   (0.92 x 50%) + (1.0 x 30%) + (1.0 x 20%)
    *   0.46 + 0.30 + 0.20 = **0.96**

#### **2. Data Skor Baru Budi:**
*   Skor Ujian: **1.0**
*   Skor Masuk: **0.95**
*   Skor Pelanggaran (Total poin pelanggaran Budi adalah 5): **0.0**
*   **Cara Hitung Skor Akhir Budi:**
    *   (1.0 x 50%) + (0.95 x 30%) + (0.0 x 20%)
    *   0.50 + 0.28 + 0.0 = **0.78**

---

## 4. Hasil Akhir
*   Skor Akhir Ahmad = **0.96**
*   Skor Akhir Budi = **0.78**

Ahmad memenangkan **Juara 1 (Siswa Terbaik)** karena skor akhirnya paling besar. Meskipun nilai ujian Budi lebih tinggi, skor Budi berkurang banyak karena Budi pernah melanggar aturan sekolah.
