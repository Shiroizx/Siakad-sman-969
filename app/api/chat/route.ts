import { createClient } from "@/utils/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Akses Ditolak: Anda harus login terlebih dahulu." },
      { status: 401 }
    );
  }

  return NextResponse.json(
    { message: "API Chat aktif dan aman. Gunakan metode POST untuk mengirim pesan." },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { error: "Layanan asisten AI saat ini dinonaktifkan." },
    { status: 503 }
  );
}
