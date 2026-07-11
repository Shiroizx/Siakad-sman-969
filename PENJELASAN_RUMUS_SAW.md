# 📊 Panduan Rumus SAW (Simple Additive Weighting)
*Penjelasan sederhana untuk pemula & non-matematikawan (SIAKAD SMAN 969)*

Dokumen ini menjelaskan alur perhitungan matematika di balik pemilihan siswa terbaik menggunakan metode **SAW** secara mudah, menggunakan analogi sederhana tanpa istilah matematika yang rumit.

---

## 1. Mengapa Kita Butuh Rumus SPK?
Bayangkan Anda ditugaskan memilih siswa terbaik di sekolah berdasarkan 3 hal ini:
*   Nilai Ujian (misal: 85)
*   Persentase Kehadiran (misal: 98%)
*   Poin Pelanggaran BK (misal: 5 poin)

Secara matematika, kita tidak bisa langsung menjumlahkan **`85 + 98% + 5`** karena satuannya berbeda. 

> [!NOTE]
> **Fungsi Utama Metode SAW:**  
> Menyamakan semua satuan nilai yang berbeda tersebut menjadi satu standar nilai universal yang adil, yaitu berada di kisaran angka **0 hingga 1** (semakin mendekati 1, artinya semakin bagus).

---

## 2. Mengenal Sifat Kriteria: Benefit & Cost
Kriteria penilaian dibagi menjadi dua sifat yang bertolak belakang:

### 🟢 Benefit (Keuntungan)
*Semakin besar angkanya, semakin bagus untuk siswa.*
*   **Kriteria:** Nilai Rata-rata (C1) dan Kehadiran (C2).
*   **Tujuan:** Kita mencari siswa yang nilainya setinggi-tingginya dan kehadirannya serajin-rajinnya.

### 🔴 Cost (Beban/Biaya)
*Semakin besar angkanya, semakin buruk untuk siswa.*
*   **Kriteria:** Poin Pelanggaran (C3).
*   **Tujuan:** Kita mencari siswa yang poin pelanggarannya sekecil-kecilnya (kalau bisa **0** pelanggaran).

---

## 3. Langkah 1: Normalisasi (Menyamakan Standar Nilai)
Normalisasi adalah cara menyamakan skala agar semua kriteria memiliki rentang **0 sampai 1**.

### 📐 Rumus Normalisasi Kriteria Benefit (Nilai & Kehadiran)
Cara menghitung skor standar untuk nilai dan kehadiran:

Skor Standar = Nilai Siswa tersebut : Nilai Paling Tinggi di Kelas

*   **Contoh:** Nilai tertinggi di kelas adalah **92**.
    *   Siswa dengan nilai **92** otomatis mendapat skor sempurna: 92 : 92 = **1.0**.
    *   Siswa dengan nilai **85** mendapat skor: 85 : 92 = **0.92**.

### 📐 Rumus Normalisasi Kriteria Cost (Pelanggaran)
Karena ini adalah hal buruk, logikanya dibalik:
*   Siswa dengan **0 pelanggaran** langsung mendapat skor terbaik/sempurna, yaitu **1.0**.
*   Siswa dengan **banyak pelanggaran** akan mendapat nilai yang sangat kecil mendekati **0** (bahkan langsung di-nolkan untuk mendiskualifikasi kelayakan mereka).

---

## 4. Langkah 2: Menggabungkan Nilai dengan Porsi Bobot
Setelah semua kriteria diubah menjadi skor berskala 0-1, kita gabungkan berdasarkan porsi kepentingan (**Bobot**) masing-masing:

*   Nilai Rata-rata: Porsi pengaruhnya **50%** (paling penting).
*   Kehadiran: Porsi pengaruhnya **30%**.
*   Pelanggaran: Porsi pengaruhnya **20%**.

> **Rumus Gabungan Akhir:**  
> Skor Akhir = (Skor Nilai x 50%) + (Skor Kehadiran x 30%) + (Skor Pelanggaran x 20%)

Siswa dengan total hasil penjumlahan tertinggi akan menempati peringkat **Peringkat 1 (Siswa Terbaik)**.

---

## 5. Simulasi Perhitungan Nyata
Mari kita bandingkan dua siswa:

| Nama Siswa | Nilai Rata-rata (C1) | Kehadiran (C2) | Pelanggaran (C3) |
| :--- | :---: | :---: | :---: |
| **Ahmad** | 85 (Skor: 0.92) | 98% (Skor: 0.98) | 0 (Skor: 1.0) |
| **Citra** | 92 (Skor: 1.0) | 95% (Skor: 0.95) | 5 (Skor: 0.0) |

### Perhitungan Skor Akhir:
*   **Ahmad:**
    *   (0.92 x 0.50) + (0.98 x 0.30) + (1.0 \times 0.20)
    *   0.46 + 0.294 + 0.20 = **0.954**
*   **Citra:**
    *   (1.0 x 0.50) + (0.95 x 0.30) + (0.0 x 0.20)
    *   0.50 + 0.285 + 0.0 = **0.785**

**Hasil Akhir:** Meskipun nilai ujian Citra lebih tinggi (92), **Ahmad terpilih menjadi peringkat 1** karena Ahmad memiliki kehadiran yang lebih baik dan tidak pernah melanggar aturan sekolah (0 pelanggaran).
