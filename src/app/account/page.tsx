
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  User,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Package,
  LogOut,
  ArrowLeft,
} from "lucide-react";

export default function AccountPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function loadAccount() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email || "");
      setCreatedAt(
        user.created_at
          ? new Date(user.created_at).toLocaleDateString("fa-IR")
          : ""
      );

      setLoading(false);
    }

    loadAccount();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("خروج از حساب انجام نشد. دوباره تلاش کنید.");
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-slate-950 text-white"
      >
        در حال بارگذاری حساب کاربری...
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-950 px-4 py-10 text-white"
    >
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="text-sm text-slate-400 transition hover:text-white"
        >
          ← بازگشت به فروشگاه
        </Link>

        <div className="mt-8">
          <p className="text-sm font-bold text-blue-400">
            TIKTAAK SHOP
          </p>

          <h1 className="mt-2 text-3xl font-black">
            حساب کاربری من
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            مدیریت حساب، سفارش‌ها و اطلاعات هویتی شما
          </p>
        </div>

        <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
              <User size={28} />
            </div>

            <div className="min-w-0">
              <h2 className="font-bold">اطلاعات حساب</h2>

              <p className="mt-1 break-all text-sm text-slate-400">
                {email}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-xs text-slate-500">
              تاریخ ایجاد حساب
            </p>

            <p className="mt-2 text-sm font-medium">
              {createdAt || "نامشخص"}
            </p>
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-blue-500/20 bg-blue-500/[0.06] p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <ShieldCheck size={26} />
            </div>

            <div className="flex-1">
              <h2 className="font-bold">
                احراز هویت مشتری
              </h2>

              <p className="mt-2 text-sm leading-7 text-slate-400">
                اطلاعات شماره موبایل و کد ملی خود را ثبت کنید.
                تأیید تطابق اطلاعات در مرحله اتصال سامانه شاهکار انجام می‌شود.
              </p>

              <Link
                href="/account/identity"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold transition hover:bg-blue-500"
              >
                ثبت اطلاعات هویتی
                <ArrowLeft size={16} />
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link
            href="/account/orders"
            className="group rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-500/40 hover:bg-white/[0.07]"
          >
            <Package
              size={28}
              className="text-blue-400"
            />

            <h3 className="mt-4 font-bold">
              سفارش‌های من
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              مشاهده سفارش‌ها، مبالغ و وضعیت پردازش آن‌ها
            </p>

            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-400">
              مشاهده سفارش‌ها
              <ArrowLeft size={16} />
            </span>
          </Link>

          <Link
            href="/products"
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-500/40 hover:bg-white/[0.07]"
          >
            <ShoppingBag
              size={28}
              className="text-cyan-400"
            />

            <h3 className="mt-4 font-bold">
              مشاهده محصولات
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              محصولات و خدمات فروشگاه را بررسی کنید.
            </p>
          </Link>

          <Link
            href="/cart"
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-500/40 hover:bg-white/[0.07]"
          >
            <ShoppingCart
              size={28}
              className="text-green-400"
            />

            <h3 className="mt-4 font-bold">
              سبد خرید
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              مشاهده و مدیریت محصولات انتخاب‌شده
            </p>
          </Link>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
        >
          <LogOut size={18} />
          {loggingOut ? "در حال خروج..." : "خروج از حساب کاربری"}
        </button>
      </div>
    </main>
  );
}
