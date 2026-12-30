
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

      if (resetError) {
        throw resetError;
      }

      setSuccess(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "ارسال لینک بازیابی انجام نشد."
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
          بازیابی دسترسی به حساب کاربری
        </p>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 sm:p-8 shadow-2xl">
          {success ? (
            <div className="text-center py-6">
              <div className="text-5xl mb-5">📩</div>

              <h1 className="text-2xl font-black mb-4">
                درخواست ارسال شد
              </h1>

              <p className="text-gray-300 leading-8 mb-6">
                اگر حسابی با این ایمیل وجود داشته باشد،
                لینک بازیابی رمز عبور برای آن ارسال می‌شود.
                صندوق ورودی و پوشه Spam را بررسی کن.
              </p>

              <Link
                href="/login"
                className="block w-full rounded-xl bg-cyan-400 text-black font-bold py-3 hover:bg-cyan-300 transition"
              >
                بازگشت به ورود
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-black mb-3">
                رمز عبورت رو فراموش کردی؟
              </h1>

              <p className="text-sm text-gray-400 leading-7 mb-7">
                ایمیلی که باهاش ثبت‌نام کردی وارد کن
                تا لینک تغییر رمز برات ارسال بشه.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    آدرس ایمیل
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
                  {loading ? "در حال ارسال..." : "ارسال لینک بازیابی"}
                </button>
              </form>

              <div className="text-center mt-7">
                <Link
                  href="/login"
                  className="text-sm text-cyan-400 hover:text-cyan-300"
                >
                  بازگشت به صفحه ورود
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
