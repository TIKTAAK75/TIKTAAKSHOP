
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type UserInfo = {
  email: string;
  createdAt: string;
};

export default function AccountPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadAccount() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error || !user) {
        router.replace("/login");
        return;
      }

      setUser({
        email: user.email || "",
        createdAt: user.created_at,
      });

      setLoading(false);
    }

    loadAccount();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_OUT" || !session) {
        router.replace("/login");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("خروج از حساب انجام نشد. دوباره تلاش کن.");
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#070b14] flex items-center justify-center text-white"
      >
        در حال بارگذاری حساب کاربری...
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#070b14] text-white px-4 py-8"
    >
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between gap-4 mb-10">
          <Link href="/" className="text-2xl font-black">
            TIKTAAK <span className="text-cyan-400">SHOP</span>
          </Link>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-xl border border-red-500/30 text-red-400 px-4 py-2 text-sm hover:bg-red-500/10 transition disabled:opacity-50"
          >
            {loggingOut ? "در حال خروج..." : "خروج از حساب"}
          </button>
        </header>

        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#142238] to-[#111827] p-6 sm:p-9 mb-7">
          <div className="text-4xl mb-5">👋</div>

          <p className="text-cyan-400 text-sm font-bold mb-2">
            پنل اختصاصی مشتری
          </p>

          <h1 className="text-3xl sm:text-4xl font-black mb-4">
            خوش اومدی!
          </h1>

          <p className="text-gray-300 break-all" dir="ltr">
            {user?.email}
          </p>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/products"
            className="rounded-2xl border border-white/10 bg-[#111827] p-6 hover:border-cyan-400/50 transition"
          >
            <div className="text-3xl mb-4">🛍️</div>
            <h2 className="font-black text-lg mb-2">فروشگاه</h2>
            <p className="text-sm text-gray-400">
              مشاهده و خرید محصولات دیجیتال
            </p>
          </Link>

          <Link
            href="/cart"
            className="rounded-2xl border border-white/10 bg-[#111827] p-6 hover:border-cyan-400/50 transition"
          >
            <div className="text-3xl mb-4">🛒</div>
            <h2 className="font-black text-lg mb-2">سبد خرید</h2>
            <p className="text-sm text-gray-400">
              مشاهده محصولات انتخاب‌شده
            </p>
          </Link>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
            <div className="text-3xl mb-4">🛡️</div>
            <h2 className="font-black text-lg mb-2">احراز هویت</h2>
            <p className="text-sm text-yellow-400">
              تکمیل اطلاعات هویتی در مرحله بعد
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
            <div className="text-3xl mb-4">📦</div>
            <h2 className="font-black text-lg mb-2">سفارش‌های من</h2>
            <p className="text-sm text-gray-400">
              مشاهده سوابق سفارش‌ها پس از فعال‌سازی سفارش
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
            <div className="text-3xl mb-4">📅</div>
            <h2 className="font-black text-lg mb-2">عضویت</h2>
            <p className="text-sm text-gray-400">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("fa-IR")
                : "نامشخص"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="text-right rounded-2xl border border-red-500/20 bg-red-500/5 p-6 hover:bg-red-500/10 transition"
          >
            <div className="text-3xl mb-4">🚪</div>
            <h2 className="font-black text-lg mb-2 text-red-400">
              خروج از حساب
            </h2>
            <p className="text-sm text-gray-400">
              خروج امن از حساب کاربری
            </p>
          </button>
        </div>

        <footer className="text-center text-xs text-gray-600 mt-12">
          TIKTAAK SHOP · پنل مشتریان
        </footer>
      </div>
    </main>
  );
}
