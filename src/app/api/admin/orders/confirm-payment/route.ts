
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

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
        { success: false, message: "دسترسی غیرمجاز است." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);

    const orderId =
      typeof body?.order_id === "string"
        ? body.order_id.trim()
        : "";

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(orderId)) {
      return NextResponse.json(
        { success: false, message: "شناسه سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .select("id,payment_status")
        .eq("id", orderId)
        .maybeSingle();

    if (orderError) {
      console.error("Confirm payment order lookup error:", orderError);

      return NextResponse.json(
        { success: false, message: "بررسی سفارش انجام نشد." },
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
          message: "وضعیت این سفارش در انتظار پرداخت نیست.",
        },
        { status: 409 }
      );
    }

    const { data: result, error: deliveryError } =
      await supabaseAdmin.rpc("admin_confirm_order_payment", {
        p_order_id: orderId,
      });

    if (deliveryError) {
      console.error("Confirm payment RPC error:", deliveryError);

      return NextResponse.json(
        {
          success: false,
          message:
            deliveryError.message === "Insufficient inventory"
              ? "موجودی انبار برای تحویل کامل این سفارش کافی نیست."
              : "تأیید پرداخت و تحویل سفارش انجام نشد.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "پرداخت تأیید و سفارش پردازش شد.",
      delivery: result,
    });
  } catch (error) {
    console.error("Confirm payment API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "خطای غیرمنتظره در تأیید پرداخت.",
      },
      { status: 500 }
    );
  }
}
