"use server";

import { createAdminClient } from "@/utils/supabase/admin";

export async function unsecuredGetStudents() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("students")
    .select(`
      id,
      nisn,
      nama,
      jenis_kelamin,
      is_alumni,
      kelas_id,
      pekerjaan_ayah,
      pekerjaan_ibu,
      kelas:kelas_id(id, nama)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("unsecuredGetStudents error:", error);
    return { rows: [], error: error.message };
  }
  return {
    rows: (data ?? []).map((s: any) => ({
      id: s.id,
      nisn: s.nisn,
      nama: s.nama,
      kelas_id: s.kelas_id,
      kelas_nama: s.kelas?.nama ?? "Tanpa Kelas",
      status: s.is_alumni ? "Alumni" : "Aktif",
      pekerjaan_ayah: s.pekerjaan_ayah,
      pekerjaan_ibu: s.pekerjaan_ibu,
    })),
    error: null,
  };
}

export async function unsecuredGetKelas() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("kelas")
    .select("id, nama")
    .order("tingkat", { ascending: true })
    .order("nama", { ascending: true });

  if (error) return { rows: [], error: error.message };
  return { rows: data ?? [], error: null };
}

export async function unsecuredUpsertStudent(payload: {
  id?: string;
  nisn: string;
  nama: string;
  kelas_id: string | null;
  status: string;
}) {
  const supabase = createAdminClient();
  const isAlumni = payload.status === "Lulus" || payload.status === "Alumni";

  const dataToSave: any = {
    nisn: payload.nisn,
    nama: payload.nama,
    kelas_id: payload.kelas_id || null,
    is_alumni: isAlumni,
    jenis_kelamin: "L", // default
  };

  if (payload.id) {
    dataToSave.id = payload.id;
  }

  const { data, error } = await supabase
    .from("students")
    .upsert(dataToSave)
    .select("id")
    .single();

  if (error) return { error: error.message };
  return { data, error: null };
}

export async function unsecuredDeleteStudent(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("students")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };
  return { error: null };
}

export async function setGlobalXssPayload(payload: string) {
  const fs = require("fs");
  const path = require("path");
  const XSS_FILE_PATH = path.join(process.cwd(), "xss-payload.json");
  try {
    fs.writeFileSync(XSS_FILE_PATH, JSON.stringify({ payload }), "utf-8");
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function getGlobalXssPayload() {
  const fs = require("fs");
  const path = require("path");
  const XSS_FILE_PATH = path.join(process.cwd(), "xss-payload.json");
  try {
    if (fs.existsSync(XSS_FILE_PATH)) {
      const data = JSON.parse(fs.readFileSync(XSS_FILE_PATH, "utf-8"));
      return { payload: data.payload || "", error: null };
    }
  } catch (e: any) {
    console.error("Gagal membaca payload XSS:", e);
  }
  return { payload: "", error: null };
}

export async function resetGlobalXssPayload() {
  const fs = require("fs");
  const path = require("path");
  const XSS_FILE_PATH = path.join(process.cwd(), "xss-payload.json");
  try {
    if (fs.existsSync(XSS_FILE_PATH)) {
      fs.writeFileSync(XSS_FILE_PATH, JSON.stringify({ payload: "" }), "utf-8");
    }
    return { error: null };
  } catch (e: any) {
    return { error: e.message };
  }
}

export async function unsecuredGetStudentEws(nisn: string, tanggalLahir: string) {
  const supabase = createAdminClient();

  // 1. Fetch student
  const { data: student, error: studentError } = await supabase
    .from("students")
    .select(`
      id,
      nisn,
      nama,
      tanggal_lahir,
      kelas:kelas_id(id, nama)
    `)
    .eq("nisn", nisn)
    .maybeSingle();

  if (studentError || !student) {
    return { error: "Siswa tidak ditemukan." };
  }

  if (student.tanggal_lahir !== tanggalLahir) {
    return { error: "Tanggal lahir (Password) salah." };
  }

  // 2. Fetch EWS metrics
  const { data: activeYear } = await supabase
    .from("academic_years")
    .select("id")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();
  const activeYearId = activeYear?.id || null;

  // Attendance
  let attQ = supabase.from("attendance_records").select("alpa").eq("student_id", student.id);
  if (activeYearId) attQ = attQ.eq("academic_year_id", activeYearId);
  const { data: attRows } = await attQ;
  const totalAlpa = (attRows ?? []).reduce((acc: number, r: any) => acc + (Number(r.alpa) || 0), 0);

  // Violation
  let violQ = supabase.from("violation_records").select("poin").eq("student_id", student.id);
  if (activeYearId) violQ = violQ.eq("academic_year_id", activeYearId);
  const { data: violRows } = await violQ;
  const totalPoin = (violRows ?? []).reduce((acc: number, r: any) => acc + (Number(r.poin) || 0), 0);

  // Grades below KKM
  let acadQ = supabase.from("academic_records").select("nilai, subject_id").eq("student_id", student.id);
  if (activeYearId) acadQ = acadQ.eq("academic_year_id", activeYearId);
  const { data: acadRows } = await acadQ;

  let mapelDiBawahKkm = 0;
  if (acadRows && acadRows.length > 0) {
    const subjectIds = [...new Set(acadRows.map((r: any) => r.subject_id))];
    const { data: subjectRows } = await supabase
      .from("subjects")
      .select("id, kkm")
      .in("id", subjectIds);

    const kkmMap = new Map<string, number>();
    for (const s of subjectRows ?? []) {
      kkmMap.set(s.id, Number(s.kkm) || 75);
    }

    for (const r of acadRows) {
      const kkm = kkmMap.get(r.subject_id as string) ?? 75;
      if ((Number(r.nilai) || 0) < kkm) {
        mapelDiBawahKkm++;
      }
    }
  }

  const kObj = (student as any).kelas;
  const kelasNama = Array.isArray(kObj)
    ? (kObj[0]?.nama ?? "Tanpa Kelas")
    : (kObj?.nama ?? "Tanpa Kelas");

  return {
    student: {
      id: student.id,
      nisn: student.nisn,
      nama: student.nama,
      kelas: kelasNama,
      totalAlpa,
      totalPoinPelanggaran: totalPoin,
      jumlahMapelDiBawahKkm: mapelDiBawahKkm,
    },
    error: null,
  };
}


