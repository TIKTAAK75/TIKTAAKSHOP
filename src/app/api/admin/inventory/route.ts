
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

// دریافت محصولات و موجودی
export async function GET(request: NextRequest) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { message: "دسترسی غیرمجاز است." },
        { status: 403 }
      );
    }

    const { data: products, error: productsError } =
      await supabaseAdmin
        .from("products")
        .select("id,name,slug,delivery_method")
        .order("created_at", { ascending: false });

    if (productsError) {
      console.error("Inventory products error:", productsError);

      return NextResponse.json(
        { message: "دریافت محصولات انجام نشد." },
        { status: 500 }
      );
    }

    const { data: inventory, error: inventoryError } =
      await supabaseAdmin
        .from("product_inventory")
        .select(
          "id,product_id,secret_value,status,order_id,created_at,delivered_at"
        )
        .order("created_at", { ascending: false })
        .limit(1000);

    if (inventoryError) {
      console.error("Inventory list error:", inventoryError);

      return NextResponse.json(
        { message: "دریافت موجودی انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      products: products || [],
      inventory: inventory || [],
    });
  } catch (error) {
    console.error("Inventory GET error:", error);

    return NextResponse.json(
      { message: "خطای غیرمنتظره در دریافت موجودی." },
      { status: 500 }
    );
  }
}

// افزودن کد یا لینک به انبار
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

    const productId = String(body.product_id || "").trim();
    const rawValues = String(body.values || "");

    if (!productId) {
      return NextResponse.json(
        { message: "محصول را انتخاب کنید." },
        { status: 400 }
      );
    }

    const values = [
      ...new Set(
        rawValues
          .split(/\r?\n/)
          .map((value: string) => value.trim())
          .filter(Boolean)
      ),
    ];

    if (values.length === 0 || values.length > 200) {
      return NextResponse.json(
        { message: "تعداد کدها باید بین ۱ تا ۲۰۰ باشد." },
        { status: 400 }
      );
    }

    if (values.some((value: string) => value.length > 5000)) {
      return NextResponse.json(
        { message: "طول یکی از کدها یا لینک‌ها بیش از حد مجاز است." },
        { status: 400 }
      );
    }

    const { data: product, error: productError } =
      await supabaseAdmin
        .from("products")
        .select("id")
        .eq("id", productId)
        .maybeSingle();

    if (productError || !product) {
      return NextResponse.json(
        { message: "محصول انتخاب‌شده معتبر نیست." },
        { status: 404 }
      );
    }

    const { data: existing, error: existingError } =
      await supabaseAdmin
        .from("product_inventory")
        .select("secret_value")
        .eq("product_id", productId);

    if (existingError) {
      console.error("Inventory duplicate check error:", existingError);

      return NextResponse.json(
        { message: "بررسی کدهای تکراری انجام نشد." },
        { status: 500 }
      );
    }

    const existingValues = new Set(
      (existing || []).map((item) => item.secret_value)
    );

    const newValues = values.filter(
      (value: string) => !existingValues.has(value)
    );

    if (newValues.length === 0) {
      return NextResponse.json(
        { message: "تمام کدهای واردشده قبلاً در انبار وجود دارند." },
        { status: 409 }
      );
    }

    const rows = newValues.map((value: string) => ({
      product_id: productId,
      secret_value: value,
      status: "available",
    }));

    const { error: insertError } = await supabaseAdmin
      .from("product_inventory")
      .insert(rows);

    if (insertError) {
      console.error("Inventory insert error:", insertError);

      return NextResponse.json(
        { message: "ذخیره موجودی انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${newValues.length} کد یا لینک به انبار اضافه شد.`,
      added: newValues.length,
      duplicates: values.length - newValues.length,
    });
  } catch (error) {
    console.error("Inventory POST error:", error);

    return NextResponse.json(
      { message: "خطای غیرمنتظره در افزودن موجودی." },
      { status: 500 }
    );
  }
}

// حذف کد استفاده‌نشده
export async function DELETE(request: NextRequest) {
  try {
    const admin = await getAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { message: "دسترسی غیرمجاز است." },
        { status: 403 }
      );
    }

    const { id } = await request.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { message: "شناسه موجودی معتبر نیست." },
        { status: 400 }
      );
    }

    const { data: item, error: lookupError } =
      await supabaseAdmin
        .from("product_inventory")
        .select("id,status")
        .eq("id", id)
        .maybeSingle();

    if (lookupError || !item) {
      return NextResponse.json(
        { message: "مورد موردنظر پیدا نشد." },
        { status: 404 }
      );
    }

    if (item.status !== "available") {
      return NextResponse.json(
        { message: "کد تحویل‌شده قابل حذف نیست." },
        { status: 400 }
      );
    }

    const { error: deleteError } = await supabaseAdmin
      .from("product_inventory")
      .delete()
      .eq("id", id)
      .eq("status", "available");

    if (deleteError) {
      console.error("Inventory delete error:", deleteError);

      return NextResponse.json(
        { message: "حذف موجودی انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "مورد انتخاب‌شده حذف شد.",
    });
  } catch (error) {
    console.error("Inventory DELETE error:", error);

    return NextResponse.json(
      { message: "خطای غیرمنتظره در حذف موجودی." },
      { status: 500 }
    );
  }
}
