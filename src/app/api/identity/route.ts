
import { NextRequest, NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase-admin";

import {
  encryptNationalCode,
  hashNationalCode,
  validateNationalCode,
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

    const accessToken = authorization.slice(7).trim();

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(accessToken);

    if (authError || !user || !user.email_confirmed_at) {
      return NextResponse.json(
        { error: "حساب کاربری تأیید نشده است." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const nationalCode = String(body.national_code || "");
    const phone = String(body.phone || "").trim();

    if (!validateNationalCode(nationalCode)) {
      return NextResponse.json(
        { error: "کد ملی واردشده معتبر نیست." },
        { status: 400 }
      );
    }

    if (!/^09\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر نیست." },
        { status: 400 }
      );
    }

    const encryptedCode = encryptNationalCode(nationalCode);
    const codeHash = hashNationalCode(nationalCode);

    const { error: saveError } = await supabaseAdmin
      .from("customer_identity")
      .upsert(
        {
          user_id: user.id,
          national_code_encrypted: encryptedCode,
          national_code_hash: codeHash,
          phone,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id",
        }
      );

    if (saveError) {
      if (saveError.code === "23505") {
        return NextResponse.json(
          { error: "این کد ملی قبلاً در حساب دیگری ثبت شده است." },
          { status: 409 }
        );
      }

      console.error("Identity save error:", saveError.message);

      return NextResponse.json(
        { error: "ذخیره اطلاعات هویتی انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "اطلاعات هویتی با موفقیت ذخیره شد.",
    });
  } catch (error) {
    console.error("Identity API error:", error);

    return NextResponse.json(
      { error: "خطای داخلی سرور." },
      { status: 500 }
    );
  }
}
