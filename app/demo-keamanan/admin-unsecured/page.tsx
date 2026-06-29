"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit2, Trash2, X, Check, Loader2 } from "lucide-react";
import {
  unsecuredGetStudents,
  unsecuredGetKelas,
  unsecuredUpsertStudent,
  unsecuredDeleteStudent
} from "@/app/actions/demo-unsecured";

type Student = {
  id: string;
  nisn: string;
  nama: string;
  kelas_id: string | null;
  kelas_nama: string;
  status: string;
};

type KelasOption = {
  id: string;
  nama: string;
};

export default function UnsecuredAdminPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [kelasOptions, setKelasOptions] = useState<KelasOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [isOpenModal, setIsOpenModal] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  
  // Form states
  const [formNisn, setFormNisn] = useState("");
  const [formNama, setFormNama] = useState("");
  const [formKelasId, setFormKelasId] = useState("");
  const [formStatus, setFormStatus] = useState("Aktif");

  const loadData = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const resStudents = await unsecuredGetStudents();
      const resKelas = await unsecuredGetKelas();
      
      if (resStudents.error) setErrorMsg(resStudents.error);
      if (resKelas.error) setErrorMsg(resKelas.error);

      setStudents(resStudents.rows);
      setKelasOptions(resKelas.rows);
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditIndex(null);
    setFormNisn("");
    setFormNama("");
    setFormKelasId("");
    setFormStatus("Aktif");
    setIsOpenModal(true);
  };

  const openEditModal = (idx: number) => {
    const s = students[idx];
    setEditIndex(idx);
    setFormNisn(s.nisn);
    setFormNama(s.nama);
    setFormKelasId(s.kelas_id || "");
    setFormStatus(s.status);
    setIsOpenModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNisn || !formNama) return;

    const payload = {
      id: editIndex !== null ? students[editIndex].id : undefined,
      nisn: formNisn,
      nama: formNama,
      kelas_id: formKelasId || null,
      status: formStatus,
    };

    setIsOpenModal(false);
    setLoading(true);
    const res = await unsecuredUpsertStudent(payload);
    if (res.error) {
      alert("Gagal menyimpan data: " + res.error);
      setLoading(false);
    } else {
      await loadData();
    }
  };

  const handleDelete = async (idx: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus data siswa ini secara permanen dari database?")) {
      setLoading(true);
      const res = await unsecuredDeleteStudent(students[idx].id);
      if (res.error) {
        alert("Gagal menghapus data: " + res.error);
        setLoading(false);
      } else {
        await loadData();
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-4 gap-4">
          <div>
            <span className="text-xs bg-red-955 text-red-400 px-2.5 py-1 rounded font-mono font-bold uppercase tracking-wider">
              ⚠️ Mode Pengujian: Akses Terbuka (Vulnerable Mode)
            </span>
            <h1 className="text-2xl font-bold text-slate-100 mt-2">Dashboard Admin: Manajemen Siswa</h1>
          </div>
          <Link href="/demo-keamanan" className="text-sm bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-xl transition">
            ← Kembali ke Konsol Audit
          </Link>
        </div>

        {/* Info panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-400">
              Sistem mendeteksi akses langsung tanpa sesi otentikasi aktif pada modul administratif ini. Halaman memuat data administratif karena proteksi otorisasi dinonaktifkan pada rute ini.
            </p>
            <button
              onClick={openAddModal}
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-450 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold py-2.5 px-4 rounded-lg flex items-center gap-1.5 transition whitespace-nowrap self-start sm:self-auto"
            >
              <Plus className="h-4 w-4 text-slate-950" /> Tambah Siswa Baru
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-900/40 rounded-lg text-xs text-red-400 leading-normal">
              Error Database: {errorMsg}
            </div>
          )}

          {/* Student Table */}
          <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950 relative min-h-[200px]">
            {loading && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[1px] flex items-center justify-center z-10">
                <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
              </div>
            )}

            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase text-xs tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">NISN</th>
                  <th className="p-4">Nama</th>
                  <th className="p-4">Kelas</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {students.length > 0 ? (
                  students.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-slate-900/40 transition">
                      <td className="p-4 font-mono text-slate-300">{s.nisn}</td>
                      <td className="p-4 text-slate-200">{s.nama}</td>
                      <td className="p-4 text-slate-400">{s.kelas_nama}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          s.status === "Aktif" ? "bg-emerald-950 text-emerald-400" : "bg-slate-800 text-slate-400"
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(idx)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition"
                          title="Edit Data"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(idx)}
                          className="p-1.5 bg-red-955/20 hover:bg-red-950 text-red-400 rounded-lg transition"
                          title="Hapus Data"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  !loading && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        Tidak ada data siswa ditemukan di database.
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Dialog */}
      {isOpenModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center bg-slate-950/60 px-5 py-4 border-b border-slate-800">
              <h3 className="font-bold text-slate-100">
                {editIndex === null ? "Tambah Siswa Baru" : "Edit Profil Siswa"}
              </h3>
              <button onClick={() => setIsOpenModal(false)} className="text-slate-400 hover:text-slate-200 transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">NISN</label>
                <input
                  type="text"
                  required
                  value={formNisn}
                  onChange={(e) => setFormNisn(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Kelas</label>
                <select
                  value={formKelasId}
                  onChange={(e) => setFormKelasId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Tanpa Kelas</option>
                  {kelasOptions.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Status Keaktifan</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Lulus">Lulus (Alumni)</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold py-2.5 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-1"
                >
                  <Check className="h-4 w-4" /> Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
