
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

async function getAdmin(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7).trim();

  const {
    data: { user },
    error: authError,
  } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user || !user.email_confirmed_at) {
    return null;
  }

  const { data: profile, error: profileError } = await supabaseAdmin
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

    const orderId = String(body.order_id || "").trim();
    const productId = String(body.product_id || "").trim();
    const deliveryContent = String(body.delivery_content || "").trim();

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(orderId) || !uuidRegex.test(productId)) {
      return NextResponse.json(
        { message: "شناسه سفارش یا محصول معتبر نیست." },
        { status: 400 }
      );
    }

    if (!deliveryContent || deliveryContent.length > 50000) {
      return NextResponse.json(
        { message: "اطلاعات تحویل خالی است یا بیش از حد مجاز طول دارد." },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("id, customer_id, payment_status, items")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json(
        { message: "سفارش پیدا نشد." },
        { status: 404 }
      );
    }

    if (order.payment_status !== "paid") {
      return NextResponse.json(
        { message: "فقط سفارش‌های پرداخت‌شده قابل تحویل هستند." },
        { status: 400 }
      );
    }

    if (!order.customer_id) {
      return NextResponse.json(
        { message: "مشتری این سفارش مشخص نیست." },
        { status: 400 }
      );
    }

    if (!Array.isArray(order.items)) {
      return NextResponse.json(
        { message: "اطلاعات محصولات سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    let quantity = 0;

    for (const item of order.items) {
      const itemProductId = String(
        item.product_id || item.id || ""
      );

      if (itemProductId !== productId) {
        continue;
      }

      const itemQuantity = Number(item.quantity);

      if (
        !Number.isInteger(itemQuantity) ||
        itemQuantity < 1 ||
        itemQuantity > 100
      ) {
        return NextResponse.json(
          { message: "تعداد محصول در سفارش معتبر نیست." },
          { status: 400 }
        );
      }

      quantity += itemQuantity;
    }

    if (quantity < 1 || quantity > 100) {
      return NextResponse.json(
        { message: "این محصول در سفارش وجود ندارد یا تعداد آن معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: product, error: productError } = await supabaseAdmin
      .from("products")
      .select("id, delivery_method")
      .eq("id", productId)
      .maybeSingle();

    if (productError || !product) {
      return NextResponse.json(
        { message: "محصول پیدا نشد." },
        { status: 404 }
      );
    }

    if (product.delivery_method !== "manual") {
      return NextResponse.json(
        {
          message:
            "روش تحویل این محصول خودکار است و نباید دستی ثبت شود.",
        },
        { status: 400 }
      );
    }

    const { data: existingDelivery, error: existingError } =
      await supabaseAdmin
        .from("order_deliveries")
        .select("id, delivery_type")
        .eq("order_id", orderId)
        .eq("product_id", productId)
        .maybeSingle();

    if (existingError) {
      return NextResponse.json(
        { message: "بررسی اطلاعات تحویل قبلی ناموفق بود." },
        { status: 500 }
      );
    }

    if (existingDelivery?.delivery_type === "automatic") {
      return NextResponse.json(
        {
          message:
            "برای این محصول قبلاً تحویل خودکار ثبت شده است.",
        },
        { status: 409 }
      );
    }

    const { data: delivery, error: deliveryError } =
      await supabaseAdmin
        .from("order_deliveries")
        .upsert(
          {
            order_id: orderId,
            customer_id: order.customer_id,
            product_id: productId,
            delivery_type: "manual",
            delivery_content: deliveryContent,
            quantity,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "order_id,product_id",
          }
        )
        .select(
          "id, order_id, product_id, delivery_type, quantity, created_at"
        )
        .single();

    if (deliveryError) {
      console.error("Manual delivery error:", deliveryError);

      return NextResponse.json(
        { message: "ثبت اطلاعات تحویل انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "اطلاعات تحویل دستی با موفقیت ثبت شد.",
      delivery,
    });
  } catch (error) {
    console.error("Manual delivery API error:", error);

    return NextResponse.json(
      { message: "خطای داخلی سرور رخ داد." },
      { status: 500 }
    );
  }
}
