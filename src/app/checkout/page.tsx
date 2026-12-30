
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  getCart,
  clearCart,
  type CartItem,
} from "@/lib/cart";
import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  User,
  Phone,
  Send,
  FileText,
  Loader2,
  CheckCircle2,
  Package,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [telegramUsername, setTelegramUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email || "");

      const metadataName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        "";

      if (metadataName) {
        setCustomerName(String(metadataName));
      }

      const cart = getCart();
      setItems(cart);
      setLoading(false);
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [router]);

  const totalAmount = useMemo(
    () =>
      items.reduce((total, item) => {
        if (
          item.price === null ||
          !Number.isFinite(Number(item.price))
        ) {
          return total;
        }

        return total + Number(item.price) * item.quantity;
      }, 0),
    [items]
  );

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  function formatPrice(price: number) {
    return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
  }

  async function submitOrder(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    if (submitting) return;

    if (items.length === 0) {
      setMessage("سبد خرید شما خالی است.");
      return;
    }

    if (customerName.trim().length < 2) {
      setMessage("نام و نام خانوادگی را وارد کنید.");
      return;
    }

    if (
      !phone.trim() ||
      !/^[0-9+\-\s()]{8,20}$/.test(phone.trim())
    ) {
      setMessage("لطفاً شماره تماس معتبر وارد کنید.");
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
          phone: phone.trim(),
          telegram_username: telegramUsername
            .trim()
            .replace(/^@/, ""),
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
          result.message ||
            "ثبت سفارش انجام نشد. دوباره تلاش کنید."
        );
        return;
      }

      if (!result.order?.id) {
        setMessage(
          "پاسخ سرور کامل نبود. وضعیت سفارش را در بخش سفارش‌ها بررسی کنید."
        );
        return;
      }

      clearCart();
      setItems([]);
      setOrderId(result.order.id);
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
        className="flex min-h-[70vh] items-center justify-center bg-slate-950 text-white"
      >
        <Loader2 className="animate-spin ml-3" />
        در حال بارگذاری اطلاعات...
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-950 px-4 py-10 text-white"
    >
      <div className="mx-auto max-w-6xl">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowRight size={17} />
          بازگشت به سبد خرید
        </Link>

        <div className="mt-8">
          <p className="text-sm font-bold tracking-widest text-cyan-400">
            TIKTAAK SHOP
          </p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">
            تکمیل سفارش
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            اطلاعات سفارش و مشخصات تحویل را بررسی کنید.
          </p>
        </div>

        {success ? (
          <section className="mt-8 rounded-3xl border border-green-500/20 bg-green-500/[0.06] p-8 text-center sm:p-12">
            <CheckCircle2
              size={64}
              className="mx-auto text-green-400"
            />

            <h2 className="mt-6 text-2xl font-black">
              سفارش شما ثبت شد!
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-300">
              {message}
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-5">
              <p className="text-xs text-slate-400">
                شماره سفارش
              </p>
              <p className="mt-2 break-all font-mono text-sm text-cyan-300">
                {orderId}
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm leading-7 text-yellow-200">
              سفارش شما در وضعیت انتظار پرداخت قرار دارد.
              پرداخت آنلاین هنوز فعال نشده است.
            </div>

            <Link
              href="/account/orders"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-7 py-4 font-bold transition hover:bg-cyan-500"
            >
              مشاهده سفارش‌های من
              <ArrowLeft size={18} />
            </Link>
          </section>
        ) : items.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <ShoppingBag
              size={55}
              className="mx-auto text-slate-500"
            />
            <h2 className="mt-5 text-xl font-bold">
              سبد خرید خالی است
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              برای ثبت سفارش ابتدا محصولی به سبد خرید اضافه کنید.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex rounded-xl bg-cyan-600 px-6 py-3 font-bold hover:bg-cyan-500"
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
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
                  <User size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-black">
                    اطلاعات سفارش‌دهنده
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    مشخصات لازم برای پیگیری و تحویل سفارش
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    value={customerName}
                    onChange={(e) =>
                      setCustomerName(e.target.value)
                    }
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="نام کامل شما"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none transition focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Phone size={16} />
                    شماره تماس *
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    maxLength={20}
                    inputMode="tel"
                    placeholder="مثلاً 09123456789"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none transition focus:border-cyan-500"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    این شماره به‌صورت جداگانه در سفارش شما ذخیره می‌شود.
                  </p>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Send size={16} />
                    آیدی تلگرام
                  </label>
                  <input
                    value={telegramUsername}
                    onChange={(e) =>
                      setTelegramUsername(e.target.value)
                    }
                    maxLength={64}
                    placeholder="@username"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none transition focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <FileText size={16} />
                    توضیحات سفارش
                  </label>
                  <textarea
                    value={customerNote}
                    onChange={(e) =>
                      setCustomerNote(e.target.value)
                    }
                    maxLength={1000}
                    rows={4}
                    placeholder="اگر توضیحی درباره سفارش دارید بنویسید..."
                    className="w-full resize-y rounded-xl border border-white/10 bg-slate-900 px-4 py-4 outline-none transition focus:border-cyan-500"
                  />
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                  <p className="text-xs text-slate-400">
                    ایمیل حساب کاربری
                  </p>
                  <p className="mt-2 break-all text-sm text-slate-200">
                    {email || "ثبت نشده"}
                  </p>
                </div>
              </div>

              {message && (
                <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-300">
                  {message}
                </div>
              )}

              <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-xs leading-7 text-yellow-100">
                <ShieldCheck
                  size={18}
                  className="mb-2 text-yellow-400"
                />
                ثبت سفارش در این مرحله به معنی پرداخت نیست.
                سفارش پس از ثبت در پنل مدیریت قابل بررسی خواهد بود.
                پرداخت آنلاین هنوز به درگاه متصل نشده است.
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-4 font-bold transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    در حال ثبت سفارش...
                  </>
                ) : (
                  <>
                    تأیید و ثبت سفارش
                    <ArrowLeft size={19} />
                  </>
                )}
              </button>
            </form>

            <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
                  <ShoppingBag size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-black">
                    خلاصه سفارش
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {totalQuantity.toLocaleString("fa-IR")} عدد محصول
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b border-white/10 pb-4"
                  >
                    <div className="min-w-0">
                      <p className="font-bold">{item.name}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        تعداد: {item.quantity.toLocaleString("fa-IR")}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-slate-200">
                      {item.price === null
                        ? "استعلام قیمت"
                        : formatPrice(
                            Number(item.price) * item.quantity
                          )}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>تعداد اقلام</span>
                  <span>
                    {items.length.toLocaleString("fa-IR")} محصول
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>تعداد کل</span>
                  <span>
                    {totalQuantity.toLocaleString("fa-IR")}
                  </span>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold">
                      جمع کل تقریبی
                    </span>
                    <span className="text-xl font-black text-cyan-400">
                      {formatPrice(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-slate-900/70 p-4 text-xs leading-6 text-slate-400">
                <Package
                  size={19}
                  className="mb-2 text-cyan-400"
                />
                قیمت نهایی توسط سرور و بر اساس قیمت ثبت‌شده محصولات
                محاسبه می‌شود. در صورت وجود محصول با قیمت استعلامی،
                مبلغ نهایی باید توسط مدیریت مشخص شود.
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
