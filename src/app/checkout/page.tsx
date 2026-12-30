
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  getCart,
  clearCart,
  type CartItem,
} from "@/lib/cart";

export default function CheckoutPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [telegramUsername, setTelegramUsername] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const cart = getCart();
      setItems(cart);
      setLoading(false);
    }

    initialize();
  }, [router]);

  const totalAmount = items.reduce((total, item) => {
    if (item.price === null || !Number.isFinite(Number(item.price))) {
      return total;
    }

    return total + Number(item.price) * item.quantity;
  }, 0);

  async function submitOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (items.length === 0) {
      setMessage("سبد خرید شما خالی است.");
      return;
    }

    if (customerName.trim().length < 2) {
      setMessage("نام و نام خانوادگی را وارد کنید.");
      return;
    }

    setSubmitting(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          telegram_username: telegramUsername.trim().replace(/^@/, ""),
          customer_note: customerNote.trim(),
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.message || "ثبت سفارش انجام نشد. دوباره تلاش کنید."
        );
        return;
      }

      clearCart();
      setItems([]);
      setOrderId(result.order?.id || "");
      setSuccess(true);
      setMessage(result.message || "سفارش با موفقیت ثبت شد.");
    } catch {
      setMessage("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-slate-950 text-white"
      >
        در حال بارگذاری...
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-950 px-4 py-10 text-white"
    >
      <div className="mx-auto max-w-5xl">
        <Link
          href="/cart"
          className="text-sm text-slate-400 hover:text-white"
        >
          ← بازگشت به سبد خرید
        </Link>

        <div className="mt-8">
          <p className="text-sm font-bold text-blue-400">
            TIKTAAK SHOP
          </p>
          <h1 className="mt-2 text-3xl font-black">
            تسویه‌حساب
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            اطلاعات سفارش خود را بررسی و تکمیل کنید.
          </p>
        </div>

        {success ? (
          <section className="mt-8 rounded-3xl border border-green-500/20 bg-green-500/[0.06] p-8 text-center">
            <div className="text-5xl">🎉</div>
            <h2 className="mt-5 text-2xl font-black">
              سفارش ثبت شد!
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {message}
            </p>

            {orderId && (
              <div className="mt-5 break-all rounded-xl bg-black/20 p-4 text-xs text-slate-400">
                شماره سفارش: {orderId}
              </div>
            )}

            <Link
              href="/account"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold hover:bg-blue-500"
            >
              بازگشت به حساب کاربری
            </Link>
          </section>
        ) : items.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
            <div className="text-5xl">🛒</div>
            <h2 className="mt-5 text-xl font-bold">
              سبد خرید خالی است
            </h2>
            <Link
              href="/products"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold hover:bg-blue-500"
            >
              مشاهده محصولات
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
            <form
              onSubmit={submitOrder}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
            >
              <h2 className="text-xl font-black">
                اطلاعات سفارش‌دهنده
              </h2>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    نام و نام خانوادگی
                  </label>
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="نام کامل شما"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    آیدی تلگرام (اختیاری)
                  </label>
                  <input
                    value={telegramUsername}
                    onChange={(e) => setTelegramUsername(e.target.value)}
                    maxLength={64}
                    placeholder="@username"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    توضیحات سفارش (اختیاری)
                  </label>
                  <textarea
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    maxLength={1000}
                    rows={4}
                    placeholder="اگر توضیحی درباره سفارش دارید بنویسید..."
                    className="w-full resize-y rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs leading-6 text-slate-300">
                ثبت سفارش در این مرحله به معنی پرداخت نیست.
                پرداخت آنلاین را در مرحله بعد اضافه می‌کنیم.
              </div>

              {message && (
                <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-300">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-4 font-bold transition hover:bg-blue-500 disabled:opacity-50"
              >
                {submitting
                  ? "در حال ثبت سفارش..."
                  : "ثبت نهایی سفارش"}
              </button>
            </form>

            <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <h2 className="text-xl font-black">
                خلاصه سفارش
              </h2>

              <div className="mt-6 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b border-white/10 pb-4"
                  >
                    <div className="min-w-0">
                      <p className="font-bold">{item.name}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        تعداد: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold">
                      {item.price === null
                        ? "استعلام قیمت"
                        : (
                            Number(item.price) * item.quantity
                          ).toLocaleString("fa-IR") + " تومان"}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">
                  جمع کل تقریبی
                </span>
                <span className="text-xl font-black text-blue-400">
                  {totalAmount.toLocaleString("fa-IR")} تومان
                </span>
              </div>

              <p className="mt-4 text-xs leading-6 text-slate-500">
                مبلغ نهایی سفارش توسط سرور و بر اساس قیمت ثبت‌شده محصولات
                محاسبه می‌شود.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
