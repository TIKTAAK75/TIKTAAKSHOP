
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  RefreshCw,
  Package,
  Loader2,
  Truck,
  Send,
  Receipt,
  X,
  ExternalLink,
} from "lucide-react";

type OrderItem = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  delivery_method?: "manual" | "automatic";
};

type Order = {
  id: string;
  customer_name: string;
  phone: string;
  telegram_username: string | null;
  total_amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
  items: OrderItem[];
  customer_note: string | null;
  receipt_path?: string | null;
};

type ReceiptPreview = {
  orderId: string;
  url: string;
};

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [deliveryValues, setDeliveryValues] = useState<
    Record<string, string>
  >({});
  const [deliverySaving, setDeliverySaving] = useState("");
  const [deliveryMessages, setDeliveryMessages] = useState<
    Record<string, string>
  >({});

  const [receiptLoading, setReceiptLoading] = useState("");
  const [receiptMessages, setReceiptMessages] = useState<
    Record<string, string>
  >({});
  const [receiptPreview, setReceiptPreview] =
    useState<ReceiptPreview | null>(null);

  async function getAccessToken() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return session?.access_token || null;
  }

  async function checkAdmin() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/admin");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      router.replace("/admin");
      return;
    }

    setAuthorized(true);
    await loadOrders();
  }

  async function loadOrders() {
    setLoading(true);
    setError("");

    const { data, error: loadError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (loadError) {
      setError("دریافت سفارش‌ها ناموفق بود: " + loadError.message);
      setLoading(false);
      return;
    }

    const loadedOrders = (data || []) as Order[];

    const productIds = [
      ...new Set(
        loadedOrders.flatMap((order) =>
          (order.items || [])
            .map((item) => item.product_id)
            .filter(Boolean)
        )
      ),
    ];

    let productMethods: Record<string, "manual" | "automatic"> = {};

    if (productIds.length > 0) {
      const { data: products, error: productsError } = await supabase
        .from("products")
        .select("id, delivery_method")
        .in("id", productIds);

      if (productsError) {
        setError(
          "دریافت روش تحویل محصولات ناموفق بود: " +
            productsError.message
        );
      } else {
        for (const product of products || []) {
          productMethods[product.id] =
            product.delivery_method === "automatic"
              ? "automatic"
              : "manual";
        }
      }
    }

    const enrichedOrders = loadedOrders.map((order) => ({
      ...order,
      items: (order.items || []).map((item) => ({
        ...item,
        delivery_method:
          productMethods[item.product_id] || "manual",
      })),
    }));

    setOrders(enrichedOrders);
    setLoading(false);
  }

  useEffect(() => {
    checkAdmin();
  }, []);

  function deliveryKey(orderId: string, productId: string) {
    return `${orderId}:${productId}`;
  }

  async function viewReceipt(order: Order) {
    if (!order.receipt_path) {
      setReceiptMessages((current) => ({
        ...current,
        [order.id]: "هنوز رسیدی برای این سفارش ثبت نشده است.",
      }));
      return;
    }

    setReceiptLoading(order.id);
    setReceiptMessages((current) => ({
      ...current,
      [order.id]: "",
    }));

    try {
      const token = await getAccessToken();

      if (!token) {
        throw new Error("نشست مدیر منقضی شده است. دوباره وارد شوید.");
      }

      const response = await fetch(
        "/api/admin/orders/receipt",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_id: order.id,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.signed_url) {
        throw new Error(
          result.message || "دریافت رسید پرداخت ناموفق بود."
        );
      }

      setReceiptPreview({
        orderId: order.id,
        url: result.signed_url,
      });
    } catch (err) {
      setReceiptMessages((current) => ({
        ...current,
        [order.id]:
          err instanceof Error
            ? err.message
            : "خطای غیرمنتظره در دریافت رسید.",
      }));
    } finally {
      setReceiptLoading("");
    }
  }

  async function submitManualDelivery(
    order: Order,
    item: OrderItem
  ) {
    const key = deliveryKey(order.id, item.product_id);
    const content = (deliveryValues[key] || "").trim();

    if (!content) {
      setDeliveryMessages((current) => ({
        ...current,
        [key]: "لطفاً اطلاعات تحویل را وارد کنید.",
      }));
      return;
    }

    if (order.payment_status !== "paid") {
      setDeliveryMessages((current) => ({
        ...current,
        [key]: "ابتدا باید پرداخت سفارش تأیید شود.",
      }));
      return;
    }

    const confirmed = window.confirm(
      "آیا از ثبت این اطلاعات برای مشتری مطمئن هستید؟\n\nدر صورت وجود تحویل قبلی، اطلاعات قبلی جایگزین می‌شود."
    );

    if (!confirmed) return;

    setDeliverySaving(key);
    setDeliveryMessages((current) => ({
      ...current,
      [key]: "",
    }));

    try {
      const token = await getAccessToken();

      if (!token) {
        throw new Error("نشست مدیر منقضی شده است. دوباره وارد شوید.");
      }

      const response = await fetch(
        "/api/admin/orders/manual-delivery",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_id: order.id,
            product_id: item.product_id,
            delivery_content: content,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "ثبت اطلاعات تحویل ناموفق بود."
        );
      }

      setDeliveryMessages((current) => ({
        ...current,
        [key]: `اطلاعات تحویل ${Number(
          result.quantity || item.quantity
        ).toLocaleString("fa-IR")} عدد با موفقیت برای مشتری ثبت شد.`,
      }));

      setDeliveryValues((current) => ({
        ...current,
        [key]: "",
      }));
    } catch (err) {
      setDeliveryMessages((current) => ({
        ...current,
        [key]:
          err instanceof Error
            ? err.message
            : "خطای غیرمنتظره در ثبت تحویل.",
      }));
    } finally {
      setDeliverySaving("");
    }
  }

  async function updateOrderStatus(
    order: Order,
    value: string
  ) {
    if (value === order.order_status) return;

    if (value === "completed") {
      const confirmed = window.confirm(
        "آیا مطمئن هستید که می‌خواهید این سفارش را تکمیل‌شده اعلام کنید؟\n\nسیستم ابتدا کامل بودن تحویل تمام محصولات را بررسی می‌کند."
      );

      if (!confirmed) return;
    }

    setSavingId(order.id);
    setMessage("");
    setError("");

    try {
      const token = await getAccessToken();

      if (!token) {
        throw new Error("نشست مدیر منقضی شده است. دوباره وارد شوید.");
      }

      const response = await fetch(
        "/api/admin/orders/update-status",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_id: order.id,
            order_status: value,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "تغییر وضعیت سفارش انجام نشد."
        );
      }

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? { ...item, order_status: value }
            : item
        )
      );

      setMessage(result.message || "وضعیت سفارش تغییر کرد.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطای غیرمنتظره در تغییر وضعیت سفارش."
      );
    } finally {
      setSavingId("");
    }
  }

  async function updatePaymentStatus(
    order: Order,
    value: string
  ) {
    if (value === order.payment_status) return;

    if (value !== "paid") {
      setError(
        "تغییر وضعیت پرداخت به‌صورت مستقیم غیرفعال است. برای استرداد یا اصلاح پرداخت باید فرایند امن جداگانه انجام شود."
      );
      return;
    }

    const confirmed = window.confirm(
      "آیا دریافت واقعی وجه این سفارش را بررسی و تأیید کرده‌ای؟\n\nپس از تأیید، کدهای محصولات خودکار از انبار تخصیص داده می‌شوند."
    );

    if (!confirmed) return;

    setSavingId(order.id);
    setMessage("");
    setError("");

    try {
      const token = await getAccessToken();

      if (!token) {
        throw new Error("نشست مدیر منقضی شده است. دوباره وارد شوید.");
      }

      const response = await fetch(
        "/api/admin/orders/confirm-payment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_id: order.id,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "تأیید پرداخت انجام نشد."
        );
      }

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? {
                ...item,
                payment_status: "paid",
                order_status: "processing",
              }
            : item
        )
      );

      const automatic = Number(
        result.delivery?.automatic_quantity || 0
      );
      const manual = Number(
        result.delivery?.manual_quantity || 0
      );

      setMessage(
        `پرداخت تأیید شد. ${automatic} واحد تحویل خودکار انجام شد و ${manual} واحد نیازمند تحویل دستی است.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطای غیرمنتظره در تأیید پرداخت."
      );
    } finally {
      setSavingId("");
    }
  }

  if (!authorized || (loading && orders.length === 0)) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#080d18] text-cyan-300"
      >
        <Loader2 className="animate-spin" size={30} />
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#080d18] px-4 py-8 text-white sm:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => router.push("/admin")}
          className="mb-8 flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowRight size={17} />
          بازگشت به پنل مدیریت
        </button>

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-cyan-400">
              TIKTAAK SHOP
            </p>
            <h1 className="mt-2 text-3xl font-black">
              مدیریت سفارش‌ها
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              مشاهده جزئیات و مدیریت وضعیت سفارش مشتریان
            </p>
          </div>

          <button
            onClick={loadOrders}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            بروزرسانی
          </button>
        </header>

        {message && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center gap-3">
            <Package className="text-cyan-400" size={25} />
            <span className="font-bold">کل سفارش‌ها</span>
          </div>
          <strong className="text-2xl text-cyan-400">
            {orders.length.toLocaleString("fa-IR")}
          </strong>
        </div>

        {loading && orders.length > 0 && (
          <p className="mt-5 text-sm text-cyan-300">
            در حال بروزرسانی...
          </p>
        )}

        {orders.length === 0 && !loading ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center text-gray-400">
            هنوز سفارشی ثبت نشده است.
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-3xl border border-white/10 bg-[#101a2b] p-5 sm:p-7"
              >
                <div className="flex flex-wrap justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="text-xs text-gray-500">
                      شماره سفارش
                    </p>
                    <p className="mt-2 break-all text-sm font-bold">
                      {order.id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      تاریخ ثبت
                    </p>
                    <p className="mt-2 text-sm">
                      {new Date(order.created_at).toLocaleString("fa-IR")}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">نام مشتری</p>
                    <p className="mt-2 font-bold">{order.customer_name}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      شماره موبایل ثبت‌شده
                    </p>
                    <p className="mt-2" dir="ltr">{order.phone}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">آیدی تلگرام</p>
                    <p className="mt-2">
                      {order.telegram_username
                        ? `@${order.telegram_username.replace(/^@/, "")}`
                        : "ثبت نشده"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">مبلغ سفارش</p>
                    <p className="mt-2 font-black text-cyan-300">
                      {Number(order.total_amount).toLocaleString("fa-IR")} تومان
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Receipt size={19} className="text-cyan-300" />
                      <h3 className="text-sm font-bold">
                        رسید پرداخت
                      </h3>
                    </div>

                    {order.receipt_path ? (
                      <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-300">
                        رسید ثبت شده
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
                        بدون رسید
                      </span>
                    )}
                  </div>

                  {order.receipt_path && (
                    <button
                      type="button"
                      onClick={() => viewReceipt(order)}
                      disabled={receiptLoading === order.id}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-bold hover:bg-cyan-500 disabled:opacity-50 sm:w-auto"
                    >
                      {receiptLoading === order.id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Receipt size={17} />
                      )}
                      مشاهده رسید پرداخت
                    </button>
                  )}

                  {receiptMessages[order.id] && (
                    <p className="mt-3 text-xs leading-6 text-amber-300">
                      {receiptMessages[order.id]}
                    </p>
                  )}

                  <p className="mt-3 text-xs leading-6 text-gray-500">
                    ثبت رسید به‌معنای تأیید پرداخت نیست. مبلغ را با تراکنش واقعی تطبیق دهید.
                  </p>
                </div>

                <div className="mt-6 rounded-2xl bg-black/20 p-4">
                  <h3 className="mb-4 text-sm font-bold">
                    محصولات سفارش
                  </h3>

                  <div className="space-y-3">
                    {(order.items || []).map((item, index) => (
                      <div
                        key={`${item.product_id}-${index}`}
                        className="flex justify-between gap-3 text-sm"
                      >
                        <span className="text-gray-300">
                          {item.name} × {item.quantity}
                          <span className="mr-2 text-xs text-gray-500">
                            {item.delivery_method === "automatic"
                              ? "(تحویل خودکار)"
                              : "(تحویل دستی)"}
                          </span>
                        </span>
                        <span className="shrink-0 text-gray-400">
                          {Number(item.line_total).toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {order.payment_status === "paid" &&
                  (order.items || []).some(
                    (item) => item.delivery_method === "manual"
                  ) && (
                    <div className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.05] p-4 sm:p-5">
                      <div className="flex items-center gap-2">
                        <Truck size={20} className="text-cyan-400" />
                        <h3 className="font-bold text-cyan-300">
                          تحویل دستی محصولات
                        </h3>
                      </div>

                      <p className="mt-2 text-xs leading-6 text-gray-400">
                        اطلاعات اکانت، کد فعال‌سازی یا لینک محصول را وارد کنید تا در حساب مشتری نمایش داده شود.
                      </p>

                      <div className="mt-5 space-y-5">
                        {order.items
                          .filter(
                            (item) =>
                              item.delivery_method === "manual"
                          )
                          .map((item, index) => {
                            const key = deliveryKey(
                              order.id,
                              item.product_id
                            );

                            return (
                              <div
                                key={`${item.product_id}-${index}`}
                                className="rounded-xl border border-white/10 bg-[#080d18] p-4"
                              >
                                <div className="flex flex-wrap justify-between gap-2">
                                  <span className="font-bold">
                                    {item.name}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    تعداد: {item.quantity.toLocaleString("fa-IR")}
                                  </span>
                                </div>

                                <textarea
                                  value={deliveryValues[key] || ""}
                                  onChange={(e) =>
                                    setDeliveryValues((current) => ({
                                      ...current,
                                      [key]: e.target.value,
                                    }))
                                  }
                                  rows={5}
                                  maxLength={50000}
                                  placeholder="اطلاعات تحویل را اینجا وارد کنید؛ مثلاً ایمیل و رمز عبور، کد فعال‌سازی یا لینک..."
                                  className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-black/30 p-4 text-sm leading-7 text-white outline-none placeholder:text-gray-600 focus:border-cyan-400"
                                />

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                  <span className="text-xs text-gray-500">
                                    {(deliveryValues[key] || "").length.toLocaleString("fa-IR")} / ۵۰٬۰۰۰
                                  </span>

                                  <button
                                    type="button"
                                    disabled={
                                      deliverySaving === key ||
                                      !deliveryValues[key]?.trim()
                                    }
                                    onClick={() =>
                                      submitManualDelivery(order, item)
                                    }
                                    className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-bold hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    {deliverySaving === key ? (
                                      <Loader2
                                        size={17}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Send size={17} />
                                    )}
                                    ثبت اطلاعات تحویل
                                  </button>
                                </div>

                                {deliveryMessages[key] && (
                                  <div className="mt-3 rounded-lg bg-white/[0.04] p-3 text-xs leading-6 text-cyan-200">
                                    {deliveryMessages[key]}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                {order.customer_note && (
                  <div className="mt-4 rounded-xl bg-black/20 p-4 text-sm leading-7 text-gray-400">
                    توضیحات مشتری: {order.customer_note}
                  </div>
                )}

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-gray-400">
                      وضعیت پرداخت
                    </label>

                    <select
                      value={order.payment_status}
                      disabled={savingId === order.id || order.payment_status === "paid"}
                      onChange={(e) =>
                        updatePaymentStatus(order, e.target.value)
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400 disabled:opacity-50"
                    >
                      <option value="pending">در انتظار پرداخت</option>
                      <option value="paid">پرداخت‌شده</option>
                      <option value="failed">پرداخت ناموفق</option>
                      <option value="refunded">مستردشده</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-400">
                      وضعیت پردازش سفارش
                    </label>

                    <select
                      value={order.order_status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        updateOrderStatus(order, e.target.value)
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400 disabled:opacity-50"
                    >
                      <option value="new">ثبت‌شده</option>
                      <option value="processing">در حال پردازش</option>
                      <option value="completed">تکمیل‌شده</option>
                      <option value="cancelled">لغوشده</option>
                    </select>
                  </div>
                </div>

                {savingId === order.id && (
                  <p className="mt-4 flex items-center gap-2 text-xs text-cyan-300">
                    <Loader2 className="animate-spin" size={15} />
                    در حال ذخیره تغییرات...
                  </p>
                )}

                <p className="mt-4 text-xs leading-6 text-amber-300">
                  توجه: فقط پس از اطمینان از دریافت واقعی وجه، پرداخت را تأیید کنید. تأیید پرداخت باعث تخصیص کدهای خودکار انبار می‌شود.
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      {receiptPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setReceiptPreview(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#101a2b] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4">
              <div>
                <h2 className="font-bold">رسید پرداخت مشتری</h2>
                <p className="mt-1 break-all text-xs text-gray-500">
                  سفارش: {receiptPreview.orderId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                aria-label="بستن"
              >
                <X size={22} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto bg-black/30 p-3">
              <img
                src={receiptPreview.url}
                alt="رسید پرداخت"
                className="mx-auto h-auto max-h-[65vh] max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 p-4">
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 hover:bg-white/5"
              >
                بستن
              </button>

              <a
                href={receiptPreview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-bold hover:bg-cyan-500"
              >
                <ExternalLink size={16} />
                باز کردن تصویر
              </a>
            </div>

            <p className="px-4 pb-4 text-center text-xs text-amber-300">
              لینک مشاهده رسید فقط ۲ دقیقه اعتبار دارد.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
