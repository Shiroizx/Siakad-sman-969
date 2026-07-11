# 📝 Hitung Cepat SAW (Ahmad vs Citra)

Berikut perbandingan hitung cepat antara siswa tanpa pelanggaran (**Ahmad**) dengan siswa yang memiliki pelanggaran (**Citra**).

---

## PERBANDINGAN 1: AHMAD FAUZI (Tanpa Pelanggaran)

### 1. Data Asli
*   **Nilai Ujian:** 85 (Nilai tertinggi kelas: **92**)
*   **Kehadiran:** 98% (Kehadiran tertinggi kelas: **100%**)
*   **Pelanggaran:** 0 (Tidak ada pelanggaran)

### 2. Langkah 1: Ubah ke Skor 0 - 1
*   **Skor Ujian:** 85 : 92 = **0.92**
*   **Skor Kehadiran:** 98 : 100 = **0.98**
*   **Skor Pelanggaran:** 0 pelanggaran = **1.0** (Terbaik)

### 3. Langkah 2: Kalikan Bobot & Jumlahkan
(Skor Ujian x 50%) + (Skor Kehadiran x 30%) + (Skor Pelanggaran x 20%)
*   Nilai Ujian: 0.92 x 0.5 = **0.46**
*   Kehadiran: 0.98 x 0.3 = **0.29**
*   Pelanggaran: 1.0 x 0.2 = **0.20**

**Skor Akhir Ahmad:** 0.46 + 0.29 + 0.20 = **0.95** (Peringkat 2)

---

## PERBANDINGAN 2: CITRA DEWI (Ada Poin Pelanggaran)

### 1. Data Asli
*   **Nilai Ujian:** 92 (Nilai tertinggi kelas: **92**)
*   **Kehadiran:** 95% (Kehadiran tertinggi kelas: **100%**)
*   **Pelanggaran:** 5 (Total akumulasi 5 poin pelanggaran di database)

### 2. Langkah 1: Ubah ke Skor 0 - 1
*   **Skor Ujian:** 92 : 92 = **1.0** (Terbaik)
*   **Skor Kehadiran:** 95 : 100 = **0.95**
*   **Skor Pelanggaran:** Karena total poin pelanggaran lebih besar dari 0 (memiliki catatan pelanggaran), skor pelanggarannya jatuh ke **0.0** (Terendah)

### 3. Langkah 2: Kalikan Bobot & Jumlahkan
(Skor Ujian x 50%) + (Skor Kehadiran x 30%) + (Skor Pelanggaran x 20%)
*   Nilai Ujian: 1.0 x 0.5 = **0.50**
*   Kehadiran: 0.95 x 0.3 = **0.285**
*   Pelanggaran: 0.0 x 0.2 = **0.00**

**Skor Akhir Citra:** 0.50 + 0.285 + 0.00 = **0.78** (Peringkat 3)

---

### Kesimpulan Logika:
Meskipun Citra memiliki nilai ujian sempurna (**92** / skor `1.0`), peringkatnya dikalahkan oleh Ahmad karena Citra memiliki **total 5 poin pelanggaran** yang membuat skor pelanggarannya bernilai **0.0** (tidak mendapat poin tambahan dari bobot pelanggaran 20%).
