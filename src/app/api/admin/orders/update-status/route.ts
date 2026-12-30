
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

    const body = await request.json();
    const orderId = String(body.order_id || "").trim();
    const newStatus = String(body.order_status || "").trim();

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const allowedStatuses = [
      "new",
      "processing",
      "completed",
      "cancelled",
    ];

    if (!uuidPattern.test(orderId) || !allowedStatuses.includes(newStatus)) {
      return NextResponse.json(
        { success: false, message: "اطلاعات ارسالی معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .select("id, payment_status, order_status, items")
        .eq("id", orderId)
        .single();

    if (orderError || !order) {
      return NextResponse.json(
        { success: false, message: "سفارش پیدا نشد." },
        { status: 404 }
      );
    }

    if (newStatus === "completed") {
      if (order.payment_status !== "paid") {
        return NextResponse.json(
          {
            success: false,
            message: "سفارش پرداخت‌نشده قابل تکمیل نیست.",
          },
          { status: 400 }
        );
      }

      if (!Array.isArray(order.items)) {
        return NextResponse.json(
          {
            success: false,
            message: "اطلاعات محصولات سفارش معتبر نیست.",
          },
          { status: 400 }
        );
      }

      const quantities = new Map<string, number>();

      for (const item of order.items) {
        const productId = String(
          item.product_id || item.id || ""
        );

        const quantity = Number(item.quantity);

        if (
          !uuidPattern.test(productId) ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 100
        ) {
          return NextResponse.json(
            {
              success: false,
              message: "اطلاعات تعداد یا شناسه محصولات سفارش معتبر نیست.",
            },
            { status: 400 }
          );
        }

        quantities.set(
          productId,
          (quantities.get(productId) || 0) + quantity
        );
      }

      const productIds = [...quantities.keys()];

      if (productIds.length > 0) {
        const { data: products, error: productsError } =
          await supabaseAdmin
            .from("products")
            .select("id, delivery_method")
            .in("id", productIds);

        if (productsError) {
          throw productsError;
        }

        const productMap = new Map(
          (products || []).map((product) => [
            product.id,
            product.delivery_method,
          ])
        );

        const { data: deliveries, error: deliveriesError } =
          await supabaseAdmin
            .from("order_deliveries")
            .select("product_id, delivery_type, quantity")
            .eq("order_id", orderId);

        if (deliveriesError) {
          throw deliveriesError;
        }

        const deliveryMap = new Map(
          (deliveries || []).map((delivery) => [
            delivery.product_id,
            delivery,
          ])
        );

        for (const [productId, quantity] of quantities) {
          const method = productMap.get(productId);

          if (!method) {
            return NextResponse.json(
              {
                success: false,
                message: "یکی از محصولات سفارش پیدا نشد.",
              },
              { status: 400 }
            );
          }

          if (method === "manual") {
            const delivery = deliveryMap.get(productId);

            if (
              !delivery ||
              delivery.delivery_type !== "manual" ||
              Number(delivery.quantity) !== quantity
            ) {
              return NextResponse.json(
                {
                  success: false,
                  message:
                    "هنوز تحویل دستی تمام محصولات یا تعداد کامل آن‌ها ثبت نشده است.",
                },
                { status: 400 }
              );
            }
          }

          if (method === "automatic") {
            const delivery = deliveryMap.get(productId);

            if (
              !delivery ||
              delivery.delivery_type !== "automatic" ||
              Number(delivery.quantity) !== quantity
            ) {
              return NextResponse.json(
                {
                  success: false,
                  message:
                    "تحویل خودکار یکی از محصولات کامل نشده است.",
                },
                { status: 400 }
              );
            }
          }
        }
      }
    }

    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ order_status: newStatus })
      .eq("id", orderId);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({
      success: true,
      message: "وضعیت سفارش با موفقیت تغییر کرد.",
    });
  } catch (error) {
    console.error("Admin update order status error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "خطا در تغییر وضعیت سفارش.",
      },
      { status: 500 }
    );
  }
}
