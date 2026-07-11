"use client";

import { getMyWaliKelas, getWaliKelasStudents, getWaliKelasStudentDetail, type WaliKelasStudentDetail } from "@/app/actions/wali-kelas";
import { Users, Eye, X, Mail, Phone, MapPin, Calendar, Heart, Shield } from "lucide-react";
import { useEffect, useState } from "react";

export default function WaliKelasStudentsPage() {
  const [kelas, setKelas] = useState<{ id: string; nama: string }[]>([]);
  const [kelasId, setKelasId] = useState("");
  const [kelasLoaded, setKelasLoaded] = useState(false);
  const [students, setStudents] = useState<{ id: string; nisn: string; nama: string; jenis_kelamin: string | null }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // State untuk modal detail siswa
  const [selectedStudent, setSelectedStudent] = useState<WaliKelasStudentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const { kelas: k } = await getMyWaliKelas();
      setKelas(k);
      setKelasLoaded(true);
      if (k.length > 0) setKelasId(k[0].id);
    }
    void load();
  }, []);

  useEffect(() => {
    if (!kelasId) return;
    setLoading(true);
    getWaliKelasStudents(kelasId).then(({ students: s, error: e }) => {
      setStudents(s);
      setError(e);
      setLoading(false);
    });
  }, [kelasId]);

  const filtered = students.filter((s) =>
    !query.trim() || s.nama.toLowerCase().includes(query.toLowerCase()) || s.nisn.includes(query)
  );

  async function handleShowDetail(studentId: string) {
    setDetailLoading(true);
    const { student, error: e } = await getWaliKelasStudentDetail(studentId);
    setDetailLoading(false);
    if (e) {
      setError(e);
      return;
    }
    setSelectedStudent(student);
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center gap-2 text-amber-600 dark:text-amber-400">
          <Users className="h-6 w-6" />
          <span className="text-xs font-bold uppercase tracking-widest">Wali Kelas</span>
        </div>
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Data Siswa</h1>
        <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">Daftar siswa di kelas yang Anda ampu (view-only).</p>

        {/* Filter kelas */}
        <div className="mb-6 flex gap-3">
          <select
            value={kelasId}
            onChange={(e) => setKelasId(e.target.value)}
            disabled={!kelasLoaded || kelas.length === 0}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
          >
            {kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
            {kelas.length === 0 && <option>Tidak ada kelas</option>}
          </select>
          <input
            type="text"
            placeholder="Cari nama / NISN..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <table className="min-w-full divide-y divide-slate-100 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">No</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Nama</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">NISN</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">JK</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Memuat...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  {kelas.length === 0 ? "Anda belum ditugaskan ke kelas." : "Tidak ada data."}
                </td></tr>
              ) : filtered.map((s, i) => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{s.nama}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{s.nisn}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{s.jenis_kelamin === "L" ? "Laki-laki" : s.jenis_kelamin === "P" ? "Perempuan" : "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={detailLoading}
                      onClick={() => void handleShowDetail(s.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 transition hover:bg-indigo-100 dark:hover:bg-indigo-950 disabled:opacity-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length > 0 && (
            <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500 dark:border-slate-800">
              Menampilkan {filtered.length} dari {students.length} siswa
            </div>
          )}
        </div>
      </div>

      {/* MODAL DETAIL SISWA */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Detail Lengkap Siswa</h2>
                  <p className="text-xs text-slate-500">{selectedStudent.nama}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Seksi 1: Data Identitas Diri */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" />
                  Identitas Siswa
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Nama Lengkap</span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.nama}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">NISN</span>
                    <span className="text-sm font-mono text-slate-800 dark:text-slate-200">{selectedStudent.nisn}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">NIK</span>
                    <span className="text-sm font-mono text-slate-800 dark:text-slate-200">{selectedStudent.nik ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Jenis Kelamin</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200">
                      {selectedStudent.jenis_kelamin === "L" ? "Laki-laki" : selectedStudent.jenis_kelamin === "P" ? "Perempuan" : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Tempat, Tanggal Lahir</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {selectedStudent.tempat_lahir ?? "—"}, {selectedStudent.tanggal_lahir ?? "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Agama</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{selectedStudent.agama ?? "—"}</span>
                  </div>
                </div>
              </div>

              {/* Seksi 2: Informasi Kontak */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  Kontak & Alamat
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Nomor HP</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {selectedStudent.no_hp ?? "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Email</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {selectedStudent.email ?? "—"}
                    </span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Alamat</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200 flex items-start gap-1">
                      <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{selectedStudent.alamat ?? "—"}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Seksi 3: Data Orang Tua */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5" />
                  Keluarga & Wali
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Nama Ayah</span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.nama_ayah ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Pekerjaan Ayah</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{selectedStudent.pekerjaan_ayah ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Nama Ibu</span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.nama_ibu ?? "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Pekerjaan Ibu</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{selectedStudent.pekerjaan_ibu ?? "—"}</span>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Nomor HP Orang Tua</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {selectedStudent.no_hp_ortu ?? "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 px-6 py-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="rounded-xl bg-slate-200 dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-200 transition hover:bg-slate-300 dark:hover:bg-slate-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
