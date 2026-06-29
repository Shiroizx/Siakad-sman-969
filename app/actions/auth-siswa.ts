"use server";

import {
  createSiswaMathChallenge,
  verifySiswaMathChallenge,
} from "@/lib/auth/math-captcha-siswa";
import {
  isIsoDateOnly,
  normalizeNisnInput,
  siswaSyntheticEmail,
  tanggalLahirCocok,
} from "@/lib/auth/siswa";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type LoginSiswaState = {
  error: string | null;
  id?: number;
};

export type SiswaMathChallenge =
  | { n1: number; n2: number; token: string }
  | { error: string };

/** Dipanggil dari halaman login siswa untuk menampilkan soal penjumlahan. */
export async function getSiswaMathChallenge(): Promise<SiswaMathChallenge> {
  return createSiswaMathChallenge();
}

const ATTEMPTS_COOKIE = "_siswa_login_attempts";
const MAX_ATTEMPTS = 4;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000;

async function recordFailedAttempt() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  let attempts = { count: 0, lockedUntil: null as number | null };
  
  const cookieVal = cookieStore.get(ATTEMPTS_COOKIE)?.value;
  if (cookieVal) {
    try {
      attempts = JSON.parse(cookieVal);
      // Reset count if lockout period has expired previously
      if (attempts.lockedUntil && Date.now() > attempts.lockedUntil) {
        attempts.count = 0;
        attempts.lockedUntil = null;
      }
    } catch (e) {}
  }
  
  attempts.count += 1;
  if (attempts.count >= MAX_ATTEMPTS) {
    attempts.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
  }
  
  cookieStore.set(ATTEMPTS_COOKIE, JSON.stringify(attempts), { 
    httpOnly: true, 
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 // 1 hour
  });
}

async function clearFailedAttempts() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete(ATTEMPTS_COOKIE);
}

export async function loginSiswa(
  _prev: LoginSiswaState,
  formData: FormData
): Promise<LoginSiswaState> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(ATTEMPTS_COOKIE)?.value;
  if (cookieVal) {
    try {
      const attempts = JSON.parse(cookieVal);
      if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
        const remainingMins = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
        return { error: `Terlalu banyak percobaan masuk (salah 4x berturut-turut). Demi keamanan, akun Anda dikunci sementara. Silakan coba lagi dalam ${remainingMins} menit.` };
      }
    } catch (e) {}
  }

  const mathToken = String(formData.get("math_token") ?? "").trim();
  const mathAnswer = String(formData.get("math_answer") ?? "").trim();
  const captcha = verifySiswaMathChallenge(mathToken, mathAnswer);
  if (!captcha.ok) {
    return { error: captcha.message, id: Date.now() };
  }

  const nisn = normalizeNisnInput(formData.get("nisn"));
  const tanggalLahir = String(formData.get("tanggal_lahir") ?? "").trim();

  if (!nisn) {
    await recordFailedAttempt();
    return { error: "NISN wajib diisi (10 digit).", id: Date.now() };
  }
  if (nisn.length !== 10) {
    await recordFailedAttempt();
    return { error: "NISN harus 10 digit.", id: Date.now() };
  }
  if (!tanggalLahir || !isIsoDateOnly(tanggalLahir)) {
    await recordFailedAttempt();
    return {
      error: "Tanggal lahir wajib format tahun-bulan-tanggal (YYYY-MM-DD).",
      id: Date.now()
    };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return {
      error:
        e instanceof Error
          ? e.message
          : "Server belum mengatur SUPABASE_SERVICE_ROLE_KEY.",
      id: Date.now()
    };
  }

  const { data: row, error: qErr } = await admin
    .from("students")
    .select("id, nisn, nama, tanggal_lahir, is_alumni")
    .eq("nisn", nisn)
    .maybeSingle();

  if (qErr) {
    return { error: qErr.message, id: Date.now() };
  }
  if (!row) {
    await recordFailedAttempt();
    return { error: "NISN tidak terdaftar.", id: Date.now() };
  }

  const dbTgl = row.tanggal_lahir as string | null;
  if (!dbTgl) {
    return {
      error:
        "Data tanggal lahir siswa belum diisi di database. Hubungi admin.",
      id: Date.now()
    };
  }
  if (!tanggalLahirCocok(dbTgl, tanggalLahir)) {
    await recordFailedAttempt();
    return { error: "Tanggal lahir tidak sesuai dengan data sekolah.", id: Date.now() };
  }

  const email = siswaSyntheticEmail(nisn);
  const password = tanggalLahir;

  const { error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: {
      role: "siswa",
    },
    user_metadata: {
      role: "siswa",
      student_id: row.id as string,
      nisn: row.nisn as string,
      nama: String(row.nama ?? ""),
    },
  });

  if (
    createErr &&
    !String(createErr.message).toLowerCase().includes("already") &&
    !String(createErr.message).toLowerCase().includes("registered")
  ) {
    return { error: createErr.message, id: Date.now() };
  }

  const supabase = await createClient();
  const { error: signErr } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signErr) {
    if (signErr.status === 429 || signErr.message?.toLowerCase().includes("rate limit") || signErr.message?.toLowerCase().includes("too many requests")) {
      return { error: "Terlalu banyak percobaan masuk. Demi keamanan, akun Anda dikunci sementara. Silakan coba lagi dalam 15 menit.", id: Date.now() };
    }
    
    await recordFailedAttempt();
    return {
      error:
        signErr.message === "Invalid login credentials"
          ? "NISN atau tanggal lahir salah."
          : signErr.message,
      id: Date.now()
    };
  }
  
  await clearFailedAttempts();

  const { data: sessionUser } = await supabase.auth.getUser();
  if (sessionUser.user) {
    await admin
      .from("students")
      .update({ user_id: sessionUser.user.id })
      .eq("id", row.id as string);
  }

  revalidatePath("/", "layout");
  redirect(Boolean(row.is_alumni) ? "/siswa/arsip-alumni" : "/siswa/beranda");
}
