
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { supabase } from "@/lib/supabase";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const verified = searchParams.get("verified") === "1";

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        if (loginError.message.toLowerCase().includes("email not confirmed")) {
          throw new Error(
            "ایمیل شما هنوز تأیید نشده است. ابتدا ایمیل خود را بررسی کنید."
          );
        }

        throw new Error("ایمیل یا رمز عبور اشتباه است.");
      }

      router.replace("/account");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "ورود انجام نشد. دوباره تلاش کنید."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#070b14] text-white flex items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="block text-center text-3xl font-black mb-3"
        >
          TIKTAAK <span className="text-cyan-400">SHOP</span>
        </Link>

        <p className="text-center text-gray-400 mb-8">
          به فروشگاه تیکتاک خوش برگشتی!
        </p>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 sm:p-8 shadow-2xl">
          <h1 className="text-2xl font-black mb-2">
            ورود به حساب
          </h1>

          <p className="text-sm text-gray-400 mb-7">
            ایمیل و رمز عبورت رو وارد کن.
          </p>

          {verified && (
            <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300 mb-5">
              ایمیل شما تأیید شد. حالا می‌تونی وارد حساب بشی.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                ایمیل
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="example@gmail.com"
                dir="ltr"
                className="w-full rounded-xl bg-[#080e1b] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-left"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                رمز عبور
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="رمز عبور"
                dir="ltr"
                className="w-full rounded-xl bg-[#080e1b] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-left"
              />
            </div>

            <div className="text-left">
              <Link
                href="/forgot-password"
                className="text-sm text-cyan-400 hover:text-cyan-300"
              >
                رمز عبورم رو فراموش کردم
              </Link>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-cyan-400 text-black font-black py-3.5 hover:bg-cyan-300 transition disabled:opacity-50"
            >
              {loading ? "در حال ورود..." : "ورود به حساب"}
            </button>
          </form>

          <div className="text-center text-sm text-gray-400 mt-7">
            هنوز حساب نداری؟
            {" "}
            <Link
              href="/register"
              className="text-cyan-400 font-bold hover:text-cyan-300"
            >
              ثبت‌نام کن
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          TIKTAAK SHOP · خرید آسان و مطمئن
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-white">
          در حال بارگذاری...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
