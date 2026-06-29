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

