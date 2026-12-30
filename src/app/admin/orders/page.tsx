
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  RefreshCw,
  Package,
  Loader2,
} from "lucide-react";

type OrderItem = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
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
};

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
    } else {
      setOrders((data || []) as Order[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    checkAdmin();
  }, []);

  async function updateOrderStatus(
    order: Order,
    value: string
  ) {
    setSavingId(order.id);
    setMessage("");
    setError("");

    const { error: updateError } = await supabase
      .from("orders")
      .update({ order_status: value })
      .eq("id", order.id);

    if (updateError) {
      setError("تغییر وضعیت سفارش انجام نشد: " + updateError.message);
      setSavingId("");
      return;
    }

    setOrders((current) =>
      current.map((item) =>
        item.id === order.id
          ? { ...item, order_status: value }
          : item
      )
    );

    setMessage("وضعیت پردازش سفارش تغییر کرد.");
    setSavingId("");
  }

  async function updatePaymentStatus(
    order: Order,
    value: string
  ) {
    if (value === order.payment_status) return;

    if (value === "paid") {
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

      return;
    }

    setSavingId(order.id);
    setMessage("");
    setError("");

    const { error: updateError } = await supabase
      .from("orders")
      .update({ payment_status: value })
      .eq("id", order.id);

    if (updateError) {
      setError("تغییر وضعیت پرداخت انجام نشد: " + updateError.message);
      setSavingId("");
      return;
    }

    setOrders((current) =>
      current.map((item) =>
        item.id === order.id
          ? { ...item, payment_status: value }
          : item
      )
    );

    setMessage("وضعیت پرداخت تغییر کرد.");
    setSavingId("");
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
                        </span>
                        <span className="shrink-0 text-gray-400">
                          {Number(item.line_total).toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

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
    </main>
  );
}
