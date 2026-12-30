
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type RequestedItem = {
  id: string;
  quantity: number;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;

async function getAuthenticatedUser(request: NextRequest) {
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

  return user;
}

// دریافت سفارش‌ها و تحویل‌های متعلق به مشتری
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { message: "برای مشاهده سفارش‌ها وارد حساب شوید." },
        { status: 401 }
      );
    }

    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id,created_at,total_amount,payment_status,order_status,items,customer_note"
      )
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Get orders error:", error);

      return NextResponse.json(
        { message: "دریافت سفارش‌ها انجام نشد." },
        { status: 500 }
      );
    }

    const customerOrders = orders || [];

    const paidOrderIds = customerOrders
      .filter((order) => order.payment_status === "paid")
      .map((order) => order.id);

    let deliveries: {
      id: string;
      order_id: string;
      product_id: string;
      delivery_type: string;
      delivery_content: string;
      quantity: number;
      created_at: string;
    }[] = [];

    if (paidOrderIds.length > 0) {
      const { data: deliveryData, error: deliveryError } =
        await supabaseAdmin
          .from("order_deliveries")
          .select(
            "id,order_id,product_id,delivery_type,delivery_content,quantity,created_at"
          )
          .eq("customer_id", user.id)
          .in("order_id", paidOrderIds)
          .order("created_at", { ascending: true });

      if (deliveryError) {
        console.error("Get deliveries error:", deliveryError);

        return NextResponse.json(
          { message: "دریافت اطلاعات تحویل سفارش‌ها انجام نشد." },
          { status: 500 }
        );
      }

      deliveries = deliveryData || [];
    }

    const ordersWithDeliveries = customerOrders.map((order) => ({
      ...order,
      deliveries:
        order.payment_status === "paid"
          ? deliveries.filter(
              (delivery) => delivery.order_id === order.id
            )
          : [],
    }));

    return NextResponse.json({
      success: true,
      orders: ordersWithDeliveries,
    });
  } catch (error) {
    console.error("Orders GET error:", error);

    return NextResponse.json(
      { message: "خطای غیرمنتظره در دریافت سفارش‌ها." },
      { status: 500 }
    );
  }
}

// ثبت سفارش جدید
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        {
          message:
            "برای ثبت سفارش باید وارد حساب شوید و ایمیل خود را تأیید کنید.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "اطلاعات سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    const customerName = String(body.customer_name || "").trim();
    const telegramUsername = String(body.telegram_username || "")
      .trim()
      .replace(/^@/, "");
    const customerNote = String(body.customer_note || "").trim();
    const submittedPhone = String(body.phone || "").trim();

    if (customerName.length < 2 || customerName.length > 100) {
      return NextResponse.json(
        { message: "نام و نام خانوادگی معتبر وارد کنید." },
        { status: 400 }
      );
    }

    if (
      telegramUsername.length > 64 ||
      customerNote.length > 1000
    ) {
      return NextResponse.json(
        { message: "اطلاعات واردشده بیش از حد مجاز است." },
        { status: 400 }
      );
    }

    if (submittedPhone && !PHONE_REGEX.test(submittedPhone)) {
      return NextResponse.json(
        { message: "شماره تماس واردشده معتبر نیست." },
        { status: 400 }
      );
    }

    const requestedItems: RequestedItem[] = body.items;

    if (
      !Array.isArray(requestedItems) ||
      requestedItems.length === 0 ||
      requestedItems.length > 50
    ) {
      return NextResponse.json(
        { message: "سبد خرید معتبر نیست." },
        { status: 400 }
      );
    }

    const quantities = new Map<string, number>();

    for (const item of requestedItems) {
      const id = String(item?.id || "").trim();
      const quantity = Number(item?.quantity);

      if (
        !UUID_REGEX.test(id) ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return NextResponse.json(
          { message: "تعداد یا مشخصات محصول معتبر نیست." },
          { status: 400 }
        );
      }

      const newQuantity = (quantities.get(id) || 0) + quantity;

      if (newQuantity > 100) {
        return NextResponse.json(
          {
            message:
              "حداکثر تعداد سفارش هر محصول ۱۰۰ واحد است.",
          },
          { status: 400 }
        );
      }

      quantities.set(id, newQuantity);
    }

    const productIds = [...quantities.keys()];

    if (productIds.length > 50) {
      return NextResponse.json(
        { message: "تعداد محصولات سفارش بیش از حد مجاز است." },
        { status: 400 }
      );
    }

    const { data: identity, error: identityError } =
      await supabaseAdmin
        .from("customer_identity")
        .select("phone")
        .eq("user_id", user.id)
        .maybeSingle();

    if (identityError) {
      console.error("Identity lookup error:", identityError);

      return NextResponse.json(
        { message: "بررسی اطلاعات هویتی انجام نشد." },
        { status: 500 }
      );
    }

    if (!identity) {
      return NextResponse.json(
        { message: "ابتدا اطلاعات هویتی خود را ثبت کنید." },
        { status: 403 }
      );
    }

    const orderPhone = submittedPhone || identity.phone;

    if (!orderPhone || !PHONE_REGEX.test(orderPhone)) {
      return NextResponse.json(
        {
          message:
            "شماره تماس معتبر در اطلاعات هویتی یا فرم سفارش ثبت نشده است.",
        },
        { status: 400 }
      );
    }

    const { data: products, error: productsError } =
      await supabaseAdmin
        .from("products")
        .select(
          "id,name,slug,category,description,price,pricing_type,min_quantity,image_url"
        )
        .in("id", productIds)
        .eq("active", true);

    if (productsError) {
      console.error("Products lookup error:", productsError);

      return NextResponse.json(
        { message: "دریافت اطلاعات محصولات ناموفق بود." },
        { status: 500 }
      );
    }

    if (!products || products.length !== productIds.length) {
      return NextResponse.json(
        { message: "یکی از محصولات دیگر موجود یا فعال نیست." },
        { status: 400 }
      );
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const product of products) {
      const quantity = quantities.get(product.id) || 0;
      const price = Number(product.price);

      if (
        product.pricing_type === "custom" ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        return NextResponse.json(
          {
            message: `قیمت محصول «${product.name}» نیاز به استعلام دارد.`,
          },
          { status: 400 }
        );
      }

      const minimum = Math.max(
        1,
        Number(product.min_quantity) || 1
      );

      if (quantity < minimum) {
        return NextResponse.json(
          {
            message: `حداقل تعداد سفارش محصول «${product.name}» برابر ${minimum} است.`,
          },
          { status: 400 }
        );
      }

      const lineTotal = price * quantity;

      if (
        !Number.isFinite(lineTotal) ||
        !Number.isFinite(totalAmount + lineTotal)
      ) {
        return NextResponse.json(
          { message: "محاسبه قیمت سفارش نامعتبر است." },
          { status: 400 }
        );
      }

      totalAmount += lineTotal;

      orderItems.push({
        product_id: product.id,
        name: product.name,
        slug: product.slug,
        category: product.category,
        description: product.description,
        image_url: product.image_url,
        unit_price: price,
        quantity,
        line_total: lineTotal,
      });
    }

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return NextResponse.json(
        { message: "مبلغ سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .insert({
          customer_id: user.id,
          customer_name: customerName,
          telegram_username: telegramUsername || null,
          phone: orderPhone,
          items: orderItems,
          total_amount: totalAmount,
          payment_status: "pending",
          order_status: "new",
          customer_note: customerNote || null,
        })
        .select(
          "id,created_at,total_amount,payment_status,order_status"
        )
        .single();

    if (orderError) {
      console.error("Order insert error:", orderError);

      return NextResponse.json(
        { message: "ثبت سفارش در دیتابیس انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "سفارش با موفقیت ثبت شد.",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      { message: "خطای غیرمنتظره در ثبت سفارش." },
      { status: 500 }
    );
  }
}
