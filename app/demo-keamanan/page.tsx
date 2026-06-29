"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, ShieldAlert, Lock, Unlock, Database, Code, RefreshCw, CheckCircle } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  unsecuredGetStudents,
  unsecuredGetKelas,
  unsecuredUpsertStudent,
  setGlobalXssPayload,
  resetGlobalXssPayload
} from "@/app/actions/demo-unsecured";
import { Edit2, X, Check } from "lucide-react";

export default function SecurityPlaygroundPage() {
  const [activeTab, setActiveTab] = useState(1);

  // Tab 2: Brute Force State
  const [rateLimitActive, setRateLimitActive] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [bfStatus, setBfStatus] = useState("");
  const [bfEmail, setBfEmail] = useState("admin@sman969.sch.id");
  const [bfPassword, setBfPassword] = useState("");

  const supabase = createClient();

  const handleBfLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    setBfStatus("⏳ Memverifikasi kredensial...");
    const { error } = await supabase.auth.signInWithPassword({
      email: bfEmail.trim(),
      password: bfPassword,
    });

    if (!error) {
      setBfStatus("✅ OTENTIKASI BERHASIL! Sesi valid terkonfirmasi di database Supabase.");
      setLoginAttempts(0);
      return;
    }

    const nextAttempts = loginAttempts + 1;
    setLoginAttempts(nextAttempts);

    if (rateLimitActive && nextAttempts >= 4) {
      setIsLocked(true);
      setBfStatus("🚨 BATAS PERCOBAAN TERLAMPAUI! Sistem mendeteksi aktivitas mencurigakan dan memblokir sementara akses dari alamat IP/Sesi Anda.");
    } else {
      setBfStatus(`❌ Gagal masuk: Kredensial salah! (Percobaan ke-${nextAttempts})`);
    }
  };

  const resetBf = () => {
    setLoginAttempts(0);
    setIsLocked(false);
    setBfStatus("");
    setBfPassword("");
  };

  // Tab 3: CAPTCHA Bypass State
  const [captchaActive, setCaptchaActive] = useState(true);
  const [num1, setNum1] = useState(5);
  const [num2, setNum2] = useState(3);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaStatus, setCaptchaStatus] = useState("");

  const generateNewCaptcha = () => {
    const n1 = Math.floor(Math.random() * 9) + 1;
    const n2 = Math.floor(Math.random() * 9) + 1;
    setNum1(n1);
    setNum2(n2);
    setCaptchaAnswer("");
  };

  useEffect(() => {
    generateNewCaptcha();
    // Fetch kelas options for Tab 4 edit modal
    const fetchKelas = async () => {
      const res = await unsecuredGetKelas();
      if (!res.error) setKelasOptions(res.rows);
    };
    fetchKelas();
  }, []);

  const handleCaptchaLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const correctSum = num1 + num2;
    const userAnswerInt = parseInt(captchaAnswer.trim(), 10);

    if (captchaActive) {
      if (userAnswerInt === correctSum) {
        setCaptchaStatus(`✅ Verifikasi Berhasil! Jawaban CAPTCHA (${num1} + ${num2} = ${correctSum}) terkonfirmasi benar.`);
      } else {
        setCaptchaStatus(`❌ Verifikasi Gagal! Jawaban CAPTCHA (${num1} + ${num2} = ${correctSum}) tidak valid.`);
      }
    } else {
      setCaptchaStatus("✅ Verifikasi Dilewati! (Masuk berhasil tanpa pemeriksaan CAPTCHA oleh server)");
    }
    generateNewCaptcha();
  };

  // Tab 4: SQL Injection State
  const [sqlSecure, setSqlSecure] = useState(true);
  const [sqlQueryInput, setSqlQueryInput] = useState("");
  const [sqlResults, setSqlResults] = useState<any[]>([]);
  const [sqlQueryExecuted, setSqlQueryExecuted] = useState("");

  // Tab 4 Edit Modal State
  const [kelasOptions, setKelasOptions] = useState<any[]>([]);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false);
  const [editSqlIndex, setEditSqlIndex] = useState<number | null>(null);
  const [formSqlNisn, setFormSqlNisn] = useState("");
  const [formSqlNama, setFormSqlNama] = useState("");
  const [formSqlKelasId, setFormSqlKelasId] = useState("");
  const [formSqlStatus, setFormSqlStatus] = useState("Aktif");

  const runSqlSearch = async (input: string) => {
    if (!input) return;
    
    if (sqlSecure) {
      setSqlQueryExecuted(`SELECT * FROM students WHERE nisn = $1; \n-- Parameter binding: ["${input}"]`);
      const res = await unsecuredGetStudents();
      if (res.error) {
        alert("Gagal membaca database: " + res.error);
      } else {
        const found = res.rows.filter(s => s.nisn === input);
        setSqlResults(found);
      }
    } else {
      setSqlQueryExecuted(`SELECT * FROM students WHERE nisn = '${input}';`);
      const res = await unsecuredGetStudents();
      if (res.error) {
        alert("Gagal membaca database: " + res.error);
      } else {
        const lowerInput = input.toLowerCase();
        const isInjectedAll = lowerInput.includes("'1'='1") || lowerInput.includes("1=1") || (lowerInput.includes("'='") && !lowerInput.includes("alumni") && !lowerInput.includes("mipa") && !lowerInput.includes("pekerjaan") && !lowerInput.includes("polisi") && !lowerInput.includes("pns"));
        const isInjectedAlumni = lowerInput.includes("is_alumni") || lowerInput.includes("alumni");
        const isInjectedMipa = lowerInput.includes("mipa");
        const isInjectedPolisi = lowerInput.includes("polisi");
        const isInjectedPns = lowerInput.includes("pekerjaan_ibu = 'pns'") || (lowerInput.includes("pekerjaan_ibu") && lowerInput.includes("pns")) || lowerInput.includes("ibu = 'pns'");
        const isInjectedOrtu = lowerInput.includes("pekerjaan") || lowerInput.includes("ortu");

        if (isInjectedAll) {
          setSqlResults(res.rows); // Leak all actual database students!
        } else if (isInjectedAlumni) {
          setSqlResults(res.rows.filter(s => s.status === "Alumni")); // Leak alumni only
        } else if (isInjectedMipa) {
          setSqlResults(res.rows.filter(s => s.kelas_nama.toLowerCase().includes("mipa"))); // Leak MIPA only
        } else if (isInjectedPolisi) {
          setSqlResults(res.rows.filter(s => s.pekerjaan_ayah === "Polisi")); // Leak Police fathers only
        } else if (isInjectedPns) {
          setSqlResults(res.rows.filter(s => s.pekerjaan_ibu === "PNS")); // Leak PNS mothers only
        } else if (isInjectedOrtu) {
          setSqlResults(res.rows.filter(s => s.pekerjaan_ayah || s.pekerjaan_ibu)); // Leak parent job only
        } else {
          const found = res.rows.filter(s => s.nisn === input);
          setSqlResults(found);
        }
      }
    }
  };

  const handleSqlSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await runSqlSearch(sqlQueryInput.trim());
  };

  const openSqlEditModal = (idx: number) => {
    const s = sqlResults[idx];
    setEditSqlIndex(idx);
    setFormSqlNisn(s.nisn);
    setFormSqlNama(s.nama);
    setFormSqlKelasId(s.kelas_id || "");
    setFormSqlStatus(s.status || "Aktif");
    setIsSqlModalOpen(true);
  };

  const handleSqlSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editSqlIndex === null) return;
    const student = sqlResults[editSqlIndex];

    const payload = {
      id: student.id,
      nisn: formSqlNisn,
      nama: formSqlNama,
      kelas_id: formSqlKelasId || null,
      status: formSqlStatus,
    };

    setIsSqlModalOpen(false);
    const res = await unsecuredUpsertStudent(payload);
    if (res.error) {
      alert("Gagal menyimpan data ke database: " + res.error);
    } else {
      await runSqlSearch(sqlQueryInput.trim());
    }
  };

  // Tab 5: XSS State
  const [xssSecure, setXssSecure] = useState(true);
  const [xssInput, setXssInput] = useState("<script>alert('Aktivitas Script Tidak Sah!')</script>");
  const [submittedXss, setSubmittedXss] = useState("");

  const handleXssSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedXss(xssInput);
    if (!xssSecure) {
      // Save globally to deface landing page
      await setGlobalXssPayload(xssInput);

      if (xssInput.includes("<script>")) {
        const code = xssInput.replace(/<\/?script>/g, "");
        setTimeout(() => {
          try {
            eval(code);
          } catch (err) {
            alert("Gagal menjalankan script XSS: " + err);
          }
        }, 100);
      } else if (xssInput.toLowerCase().includes("onerror=") || xssInput.toLowerCase().includes("onload=")) {
        setTimeout(() => {
          alert("🚨 SISTEM TERDETEKSI RENTAN XSS!\nScript JavaScript di bawah ini berhasil dieksekusi oleh peramban:\n\n" + xssInput);
        }, 100);
      }
    } else {
      // Clear global defacement on safe submit
      await resetGlobalXssPayload();
    }
  };

  const handleXssReset = async () => {
    await resetGlobalXssPayload();
    setSubmittedXss("");
    setXssInput("");
    alert("✅ Data Stored XSS telah dibersihkan! Landing page (http://localhost:3000/) telah pulih kembali.");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Dashboard */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Konsol Audit Keamanan Sistem
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              SIAKAD SMAN 969 - Keamanan & Proteksi Informasi Data
            </p>
          </div>
          <Link href="/" className="text-sm bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 px-4 py-2 rounded-xl transition">
            ← Kembali ke Portal Utama
          </Link>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80">
          {[
            { id: 1, label: "1. Otorisasi Rute" },
            { id: 2, label: "2. Batas Otentikasi" },
            { id: 3, label: "3. Validasi CAPTCHA" },
            { id: 4, label: "4. Injeksi SQL" },
            { id: 5, label: "5. Kerentanan XSS" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2.5 px-3 rounded-lg text-xs font-semibold tracking-wide transition ${
                activeTab === tab.id
                  ? "bg-emerald-500 text-slate-950 shadow-md"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dashboard Content */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl min-h-[450px]">
          
          {/* TAB 1: Middleware & Broken Access Control */}
          {activeTab === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <Shield className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">Broken Access Control (Otorisasi Rute Halaman)</h2>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4">
                <h3 className="text-sm font-semibold text-slate-300">Metodologi Uji Penetrasi:</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Mendeteksi respon sistem ketika mengakses rute administratif sensitif secara langsung tanpa token otentikasi yang valid.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="border border-emerald-900/40 bg-emerald-950/10 p-4 rounded-lg flex flex-col justify-between">
                    <div>
                      <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider block mb-1">🛡️ Rute Terproteksi (Aman)</span>
                      <p className="text-xs text-slate-400 leading-normal">
                        Mencoba membuka halaman admin asli yang dilindungi middleware otorisasi. Request ditolak dan dilempar secara otomatis ke halaman login.
                      </p>
                    </div>
                    <Link
                      href="/admin/students"
                      target="_blank"
                      className="mt-4 inline-flex justify-center items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold py-2 px-3 rounded-lg transition"
                    >
                      <Lock className="h-3.5 w-3.5" /> Akses Rute Terproteksi
                    </Link>
                  </div>

                  <div className="border border-red-900/40 bg-red-950/10 p-4 rounded-lg flex flex-col justify-between">
                    <div>
                      <span className="text-xs text-red-400 font-bold uppercase tracking-wider block mb-1">❌ Rute Terbuka (Rentan)</span>
                      <p className="text-xs text-slate-400 leading-normal">
                        Mencoba membuka rute replika administratif di mana proteksi middleware dinonaktifkan. Data administrasi sekolah terekspos langsung.
                      </p>
                    </div>
                    <Link
                      href="/demo-keamanan/admin-unsecured"
                      target="_blank"
                      className="mt-4 inline-flex justify-center items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-2 px-3 rounded-lg transition"
                    >
                      <Unlock className="h-3.5 w-3.5" /> Akses Halaman Tanpa Proteksi
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Brute Force & Rate Limit */}
          {activeTab === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <Unlock className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">Batas Percobaan Otentikasi (Anti-Brute Force)</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <span className="text-xs text-slate-400 block font-bold">KONFIGURASI OTENTIKASI SISTEM:</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">Rate Limiting Sesi:</span>
                      <button
                        onClick={() => {
                          setRateLimitActive(!rateLimitActive);
                          resetBf();
                        }}
                        className={`text-xs font-bold py-1.5 px-3 rounded-lg transition ${
                          rateLimitActive ? "bg-emerald-500 text-slate-950" : "bg-red-950 text-red-400"
                        }`}
                      >
                        {rateLimitActive ? "🛡️ AKTIF (AMAN)" : "❌ NONAKTIF (RENTAN)"}
                      </button>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-800/80 pt-2">
                      <span>Gagal Otentikasi: <strong>{loginAttempts}</strong></span>
                      <button onClick={resetBf} className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                        <RefreshCw className="h-3 w-3" /> Reset Status
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/40">
                    <h4 className="font-semibold text-slate-300 mb-1">Metodologi Uji Penetrasi:</h4>
                    1. Ubah status menjadi <strong>NONAKTIF (RENTAN)</strong>, klik tombol login secara terus-menerus. Bot dapat brute-force ratusan kata sandi tanpa batasan.<br/>
                    2. Klik <strong>Reset Status</strong>, lalu ubah ke <strong>AKTIF (AMAN)</strong>. Kirim login salah 4 kali. Di percobaan ke-4, formulir masuk akan otomatis terkunci.<br/>
                    3. Masukkan akun valid (email & password) yang terdaftar di database Supabase Anda untuk menguji otentikasi sukses.
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl">
                  <h3 className="text-sm font-semibold mb-4 text-slate-300">Otentikasi Akses Staf / Admin</h3>
                  <form onSubmit={handleBfLogin} className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Email Staf</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={bfEmail}
                        onChange={(e) => setBfEmail(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Password</label>
                      <input
                        type="password"
                        disabled={isLocked}
                        value={bfPassword}
                        onChange={(e) => setBfPassword(e.target.value)}
                        placeholder="Masukkan password..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none"
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={isLocked}
                      className={`w-full py-2.5 rounded-lg text-xs font-bold transition ${
                        isLocked
                          ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                          : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                      }`}
                    >
                      {isLocked ? "🔒 Otentikasi Diblokir" : "Masuk Sistem"}
                    </button>

                    {bfStatus && (
                      <div className={`p-3 rounded-lg text-xs leading-normal ${
                        isLocked 
                          ? "bg-red-950/60 text-red-400 border border-red-900/50" 
                          : bfStatus.startsWith("✅")
                            ? "bg-emerald-950/60 text-emerald-400 border border-emerald-900/50"
                            : "bg-yellow-950/40 text-yellow-500 border border-yellow-900/30"
                      }`}>
                        {bfStatus}
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CAPTCHA Bypass */}
          {activeTab === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <CheckCircle className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">Validasi CAPTCHA Portal Masuk</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <span className="text-xs text-slate-400 block font-bold">VERIFIKASI INTEGRITAS:</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">Validasi CAPTCHA Server:</span>
                      <button
                        onClick={() => {
                          setCaptchaActive(!captchaActive);
                          setCaptchaStatus("");
                          setCaptchaAnswer("");
                        }}
                        className={`text-xs font-bold py-1.5 px-3 rounded-lg transition ${
                          captchaActive ? "bg-emerald-500 text-slate-950" : "bg-red-950 text-red-400"
                        }`}
                      >
                        {captchaActive ? "🛡️ AKTIF (AMAN)" : "❌ NONAKTIF (RENTAN)"}
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/40">
                    <h4 className="font-semibold text-slate-300 mb-1">Metodologi Uji Penetrasi:</h4>
                    1. Isi kolom CAPTCHA dengan jawaban salah (misal: 0).<br/>
                    2. Dalam mode <strong>AKTIF (AMAN)</strong>, login akan gagal karena divalidasi.<br/>
                    3. Ubah ke mode <strong>NONAKTIF (RENTAN)</strong>, login akan berhasil terotorisasi meskipun jawaban CAPTCHA kosong.
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl">
                  <h3 className="text-sm font-semibold mb-4 text-slate-300">Otentikasi Portal Siswa</h3>
                  <form onSubmit={handleCaptchaLogin} className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">NISN Siswa</label>
                      <input
                        type="text"
                        defaultValue="9010330001"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none"
                      />
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2">
                      <span className="text-xs text-emerald-400 font-bold block">Verifikasi Keamanan</span>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-300">Berapa hasil dari {num1} + {num2}?</span>
                        <input
                          type="text"
                          value={captchaAnswer}
                          onChange={(e) => setCaptchaAnswer(e.target.value)}
                          placeholder="Hasil"
                          className="w-20 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-center text-sm text-slate-300 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2.5 rounded-lg text-xs font-bold transition"
                    >
                      Masuk Portal Siswa
                    </button>

                    {captchaStatus && (
                      <div className={`p-3 rounded-lg text-xs leading-normal ${
                        captchaStatus.startsWith("❌") ? "bg-red-950/60 text-red-400 border border-red-900/50" : "bg-emerald-950/60 text-emerald-400 border border-emerald-900/50"
                      }`}>
                        {captchaStatus}
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SQL Injection Simulation */}
          {activeTab === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <Database className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">SQL Injection & Parameterized Query</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Control Panel */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <span className="text-xs text-slate-400 block font-bold">STRUKTUR QUERY DATABASE:</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">Tipe Akses Data:</span>
                      <button
                        onClick={() => {
                          setSqlSecure(!sqlSecure);
                          setSqlResults([]);
                          setSqlQueryExecuted("");
                        }}
                        className={`text-xs font-bold py-1.5 px-3 rounded-lg transition ${
                          sqlSecure ? "bg-emerald-500 text-slate-950" : "bg-red-950 text-red-400"
                        }`}
                      >
                        {sqlSecure ? "🛡️ PARAMETERIZED (AMAN)" : "❌ CONCATENATION (RENTAN)"}
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                    <span className="text-xs text-slate-400 block font-bold">SQL Payload Percobaan:</span>
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSqlQueryInput("' OR '1'='1")}
                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono"
                        >
                          ' OR '1'='1 (Semua)
                        </button>
                        <button
                          onClick={() => setSqlQueryInput("9010330001")}
                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono"
                        >
                          9010330001 (Valid)
                        </button>
                      </div>
                      <button
                        onClick={() => setSqlQueryInput("' OR is_alumni = true --")}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono"
                      >
                        ' OR is_alumni = true -- (Data Alumni)
                      </button>
                      <button
                        onClick={() => setSqlQueryInput("' OR kelas_id IN (SELECT id FROM kelas WHERE jurusan = 'mipa') --")}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono hover:text-white"
                      >
                        ' OR ... jurusan = 'mipa' -- (Jurusan MIPA)
                      </button>
                      <button
                        onClick={() => setSqlQueryInput("' OR pekerjaan_ayah = 'Polisi' --")}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono hover:text-white"
                      >
                        ' OR pekerjaan_ayah = 'Polisi' -- (Ayah Polisi)
                      </button>
                      <button
                        onClick={() => setSqlQueryInput("' OR pekerjaan_ibu = 'PNS' --")}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono hover:text-white"
                      >
                        ' OR pekerjaan_ibu = 'PNS' -- (Ibu PNS)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Form & Sandbox */}
                <div className="lg:col-span-7 bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4">
                  <h3 className="text-sm font-semibold text-slate-300">Pencarian Data Siswa</h3>
                  <form onSubmit={handleSqlSearch} className="flex gap-2">
                    <input
                      type="text"
                      value={sqlQueryInput}
                      onChange={(e) => setSqlQueryInput(e.target.value)}
                      placeholder="Masukkan NISN siswa..."
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none"
                    />
                    <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg transition">
                      Cari
                    </button>
                  </form>

                  {/* Query Display */}
                  {sqlQueryExecuted && (
                    <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-850">
                      <span className="text-[10px] text-slate-400 block font-bold mb-1">SQL QUERY YANG DIEKSEKUSI DI SERVER:</span>
                      <pre className="text-xs font-mono text-yellow-500 overflow-x-auto whitespace-pre-wrap">
                        {sqlQueryExecuted}
                      </pre>
                    </div>
                  )}

                  {/* Result Table */}
                  <div className="border border-slate-800 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="p-3">NISN</th>
                          <th className="p-3">Nama</th>
                          <th className="p-3">Kelas</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {sqlResults.length > 0 ? (
                          sqlResults.map((s, idx) => (
                            <tr key={idx} className="hover:bg-slate-800/30">
                              <td className="p-3 font-mono">{s.nisn}</td>
                              <td className="p-3">{s.nama}</td>
                              <td className="p-3">{s.kelas_nama || "Tanpa Kelas"}</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => openSqlEditModal(idx)}
                                  className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded transition"
                                  title="Sunting Data"
                                >
                                  <Edit2 className="h-3 w-3" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-slate-500 font-medium">
                              Belum ada data pencarian / Data tidak ditemukan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {sqlResults.length > 1 && !sqlSecure && (
                    <div className="p-3 bg-red-950/40 border border-red-900/40 rounded-lg text-xs text-red-400 leading-normal">
                      ⚠️ <strong>PERINGATAN: KEBOCORAN DATABASE TERDETEKSI!</strong> Eksploitasi SQL Injection berhasil meloloskan <strong>seluruh database siswa ({sqlResults.length} baris)</strong> akibat input yang dievaluasi langsung oleh parser.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Stored XSS Playground */}
          {activeTab === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <Code className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">Stored XSS & HTML Auto-Escaping</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <span className="text-xs text-slate-400 block font-bold">METODE RENDER OUTPUT RAGAM DATA:</span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">HTML Escaping:</span>
                      <button
                        onClick={() => {
                          setXssSecure(!xssSecure);
                          setSubmittedXss("");
                        }}
                        className={`text-xs font-bold py-1.5 px-3 rounded-lg transition ${
                          xssSecure ? "bg-emerald-500 text-slate-950" : "bg-red-950 text-red-400"
                        }`}
                      >
                        {xssSecure ? "🛡️ AKTIF (AMAN)" : "❌ NONAKTIF (RENTAN)"}
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/40">
                    <h4 className="font-semibold text-slate-300 mb-1">Metodologi Uji Penetrasi:</h4>
                    1. Secara default, kolom input nama sudah diisi script script XSS.<br/>
                    2. Klik tombol simpan untuk mensimulasikan penyimpanan data.<br/>
                    3. Dalam mode <strong>AKTIF (AMAN)</strong>, script ditampilkan sebagai teks biasa. Browser menolak eksekusi.<br/>
                    4. Dalam mode <strong>NONAKTIF (RENTAN)</strong>, script dieksekusi secara aktif oleh browser, memicu popup box `alert()`.
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4">
                  <h3 className="text-sm font-semibold text-slate-300">Modul Pembaruan Profil Siswa</h3>
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <span className="text-xs text-slate-400 block font-bold">XSS Payload Percobaan:</span>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setXssInput("<script>alert('Sistem Terinfiltrasi!')</script>")}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-850 text-[10px] px-2.5 py-1.5 rounded font-mono"
                      >
                        alert('Sistem Terinfiltrasi!') (Sederhana)
                      </button>
                      <button
                        type="button"
                        onClick={() => setXssInput("<script>if (window.location.pathname === '/') { document.body.innerHTML = \"<div style='height: 100vh; background: #000; color: #ff0000; display: flex; flex-direction: column; justify-content: center; align-items: center; font-family: Courier New, monospace; text-align: center; padding: 2rem;'><h1>⚠️ SYSTEM COMPROMISED ⚠️</h1><p style='font-size: 1.5rem; margin-top: 1rem; color: #ff3333;'>DATA AKADEMIK & PRIVASI SISWA TELAH DISALIN!</p><p style='font-size: 1.1rem; color: #ccc; max-width: 700px; margin-top: 1rem; line-height: 1.6;'>Kami telah mengunduh semua data akademik, NISN, nilai, dan informasi orang tua SMAN 969. Kirimkan tebusan sebesar 0.5 BTC ke dompet kami dalam 24 jam, atau data ini akan kami bocorkan ke publik!</p><p style='font-size: 0.9rem; color: #555; margin-top: 2.5rem;'>UJI PENETRASI: PERSISTENT/STORED XSS DEMO</p></div>\"; }</script>")}
                        className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded font-mono hover:text-white"
                      >
                        Deface Halaman (\"Website ini telah di hack\")
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleXssSubmit} className="space-y-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Nama Siswa (Mengandung Script):</label>
                      <textarea
                        rows={3}
                        value={xssInput}
                        onChange={(e) => setXssInput(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none"
                      />
                    </div>
                    <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2 rounded-lg text-xs font-bold transition">
                      Simpan & Tampilkan Data
                    </button>
                  </form>

                  {/* Rendering Output Box */}
                  {submittedXss && (
                    <div className="border border-slate-800 rounded-xl overflow-hidden mt-2">
                      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        Hasil Tampilan pada Sisi Pengguna:
                      </div>
                      <div className="p-4 bg-slate-950 min-h-[50px] text-sm text-slate-300 flex items-center justify-center">
                        {xssSecure ? (
                          <span>{submittedXss}</span> // Secure rendering
                        ) : (
                          <span dangerouslySetInnerHTML={{ __html: submittedXss }} /> // Vulnerable rendering
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-800/80 mt-2">
                    <button
                      type="button"
                      onClick={handleXssReset}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-red-400 border border-slate-800/80 py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      🔄 Bersihkan Database XSS & Pulihkan Landing Page
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
      {/* Tab 4 Edit Modal */}
      {isSqlModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center bg-slate-950/60 px-5 py-4 border-b border-slate-800">
              <h3 className="font-bold text-slate-100">Sunting Profil Siswa (Audit Database)</h3>
              <button onClick={() => setIsSqlModalOpen(false)} className="text-slate-400 hover:text-slate-200 transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSqlSave} className="p-5 space-y-4 text-left">
              <div>
                <label className="text-xs text-slate-400 block mb-1">NISN</label>
                <input
                  type="text"
                  required
                  value={formSqlNisn}
                  onChange={(e) => setFormSqlNisn(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formSqlNama}
                  onChange={(e) => setFormSqlNama(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Kelas</label>
                <select
                  value={formSqlKelasId}
                  onChange={(e) => setFormSqlKelasId(e.target.value)}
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
                  value={formSqlStatus}
                  onChange={(e) => setFormSqlStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Lulus">Lulus (Alumni)</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSqlModalOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold py-2.5 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-1"
                >
                  <Check className="h-4 w-4" /> Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
