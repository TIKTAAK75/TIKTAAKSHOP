
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "دسترسی غیرمجاز است." },
        { status: 401 }
      );
    }

    const token = authorization.slice(7).trim();

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "نشست کاربری معتبر نیست." },
        { status: 401 }
      );
    }

    const formData = await request.formData();

    const orderId = String(formData.get("order_id") || "").trim();
    const file = formData.get("receipt");

    if (!UUID_REGEX.test(orderId)) {
      return NextResponse.json(
        { success: false, message: "شماره سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "تصویر رسید انتخاب نشده است." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "حجم تصویر باید بیشتر از صفر و حداکثر ۵ مگابایت باشد.",
        },
        { status: 400 }
      );
    }

    const extension = ALLOWED_TYPES[file.type];

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          message: "فرمت تصویر باید JPG، PNG یا WebP باشد.",
        },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("id, customer_id, payment_status, receipt_path")
      .eq("id", orderId)
      .eq("customer_id", user.id)
      .maybeSingle();

    if (orderError) {
      console.error("Receipt order lookup error:", orderError);

      return NextResponse.json(
        { success: false, message: "بررسی سفارش ناموفق بود." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { success: false, message: "سفارش موردنظر پیدا نشد." },
        { status: 404 }
      );
    }

    if (order.payment_status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "فقط سفارش‌های در انتظار پرداخت امکان ارسال رسید دارند.",
        },
        { status: 400 }
      );
    }

    const receiptPath =
      `${user.id}/${orderId}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("payment-receipts")
      .upload(receiptPath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Receipt upload error:", uploadError);

      return NextResponse.json(
        { success: false, message: "آپلود تصویر رسید ناموفق بود." },
        { status: 500 }
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ receipt_path: receiptPath })
      .eq("id", orderId)
      .eq("customer_id", user.id)
      .eq("payment_status", "pending");

    if (updateError) {
      await supabaseAdmin.storage
        .from("payment-receipts")
        .remove([receiptPath]);

      console.error("Receipt path update error:", updateError);

      return NextResponse.json(
        { success: false, message: "ذخیره اطلاعات رسید ناموفق بود." },
        { status: 500 }
      );
    }

    if (order.receipt_path) {
      const { error: removeError } = await supabaseAdmin.storage
        .from("payment-receipts")
        .remove([order.receipt_path]);

      if (removeError) {
        console.error("Old receipt cleanup error:", removeError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "تصویر رسید با موفقیت ارسال شد.",
    });
  } catch (error) {
    console.error("Receipt API error:", error);

    return NextResponse.json(
      { success: false, message: "خطای غیرمنتظره در ارسال رسید." },
      { status: 500 }
    );
  }
}
