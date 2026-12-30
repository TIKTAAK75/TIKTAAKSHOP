
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function getAdmin(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    return null;
  }

  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);

  if (error || !user || !user.email_confirmed_at) {
    return null;
  }

  const { data: profile, error: profileError } =
    await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || profile?.role !== "admin") {
    return null;
  }

  return user;
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { message: "دسترسی غیرمجاز است." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const orderId = String(body?.order_id || "").trim();

    if (!UUID_REGEX.test(orderId)) {
      return NextResponse.json(
        { message: "شناسه سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .select("id,customer_id,receipt_path")
        .eq("id", orderId)
        .maybeSingle();

    if (orderError) {
      console.error("Receipt order lookup error:", orderError);

      return NextResponse.json(
        { message: "دریافت اطلاعات سفارش ناموفق بود." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { message: "سفارش موردنظر پیدا نشد." },
        { status: 404 }
      );
    }

    if (!order.receipt_path) {
      return NextResponse.json(
        { message: "برای این سفارش هنوز رسیدی ثبت نشده است." },
        { status: 404 }
      );
    }

    const expectedPrefix = `${order.customer_id}/${order.id}/`;

    if (!order.receipt_path.startsWith(expectedPrefix)) {
      console.error("Invalid receipt path for order:", order.id);

      return NextResponse.json(
        { message: "مسیر فایل رسید معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: signedUrlData, error: signedUrlError } =
      await supabaseAdmin.storage
        .from("payment-receipts")
        .createSignedUrl(order.receipt_path, 120);

    if (signedUrlError || !signedUrlData?.signedUrl) {
      console.error("Create receipt signed URL error:", signedUrlError);

      return NextResponse.json(
        { message: "ساخت لینک امن مشاهده رسید ناموفق بود." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      signed_url: signedUrlData.signedUrl,
      expires_in: 120,
    });
  } catch (error) {
    console.error("Admin receipt API error:", error);

    return NextResponse.json(
      { message: "خطای غیرمنتظره در دریافت رسید." },
      { status: 500 }
    );
  }
}
