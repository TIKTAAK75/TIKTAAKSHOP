
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  encryptNationalCode,
  hashNationalCode,
  validateNationalCode,
  normalizeNationalCode,
} from "@/lib/identity";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "لطفاً وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const token = authorization.slice(7).trim();

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user || !user.email_confirmed_at) {
      return NextResponse.json(
        { error: "ابتدا ایمیل خود را تأیید کنید." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const nationalCode = normalizeNationalCode(
      String(body.national_code || "")
    );

    const phone = String(body.phone || "").trim();

    if (!validateNationalCode(nationalCode)) {
      return NextResponse.json(
        { error: "کد ملی معتبر نیست." },
        { status: 400 }
      );
    }

    if (!/^09\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: existing } = await supabaseAdmin
      .from("customer_identity")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        {
          error:
            "اطلاعات هویتی قبلاً ثبت شده است. برای اصلاح آن با پشتیبانی تماس بگیرید.",
        },
        { status: 409 }
      );
    }

    const encryptedCode = encryptNationalCode(nationalCode);
    const codeHash = hashNationalCode(nationalCode);

    const { error: saveError } = await supabaseAdmin
      .from("customer_identity")
      .insert({
        user_id: user.id,
        national_code_encrypted: encryptedCode,
        national_code_hash: codeHash,
        phone,
        phone_verified: false,
        shahkar_verified: false,
        verified_at: null,
      });

    if (saveError) {
      if (saveError.code === "23505") {
        return NextResponse.json(
          { error: "این کد ملی قبلاً ثبت شده است." },
          { status: 409 }
        );
      }

      console.error("Identity save error:", saveError.message);

      return NextResponse.json(
        { error: "ذخیره اطلاعات انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "اطلاعات دریافت شد و در انتظار احراز هویت است.",
      verified: false,
    });
  } catch (error) {
    console.error("Identity API error:", error);

    return NextResponse.json(
      { error: "خطای داخلی سرور." },
      { status: 500 }
    );
  }
}
