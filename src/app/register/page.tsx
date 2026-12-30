
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    if (password !== confirmPassword) {
      setError("تکرار رمز عبور با رمز اصلی یکسان نیست.");
      return;
    }

    setLoading(true);

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login?verified=1`,
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      setSuccess(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "ثبت‌نام انجام نشد.";

      setError(message);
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
          className="block text-center text-3xl font-black tracking-tight mb-3"
        >
          TIKTAAK <span className="text-cyan-400">SHOP</span>
        </Link>

        <p className="text-center text-gray-400 mb-8">
          ساخت حساب کاربری و ورود به دنیای تیکتاک
        </p>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 sm:p-8 shadow-2xl">
          {success ? (
            <div className="text-center py-6">
              <div className="text-5xl mb-5">✉️</div>

              <h1 className="text-2xl font-black mb-4">
                ثبت‌نام انجام شد!
              </h1>

              <p className="text-gray-300 leading-8 mb-6">
                لینک تأیید حساب به ایمیل شما ارسال شده است.
                ایمیل خود را بررسی کنید و روی لینک تأیید بزنید.
                سپس می‌توانید وارد حساب خود شوید.
              </p>

              <Link
                href="/login"
                className="block w-full rounded-xl bg-cyan-400 text-black font-bold py-3 hover:bg-cyan-300 transition"
              >
                رفتن به صفحه ورود
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-black mb-2">
                ایجاد حساب کاربری
              </h1>

              <p className="text-sm text-gray-400 mb-7">
                اطلاعات ورود خود را وارد کنید.
              </p>

              <form onSubmit={handleRegister} className="space-y-5">
                <div>
                  <label className="block text-sm mb-2 text-gray-300">
                    آدرس ایمیل
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="example@gmail.com"
                    className="w-full rounded-xl bg-[#080e1b] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-left"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2 text-gray-300">
                    رمز عبور
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="حداقل ۸ کاراکتر"
                    className="w-full rounded-xl bg-[#080e1b] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-left"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2 text-gray-300">
                    تکرار رمز عبور
                  </label>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    placeholder="رمز عبور را دوباره وارد کنید"
                    className="w-full rounded-xl bg-[#080e1b] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-left"
                    dir="ltr"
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
                  {loading ? "در حال ثبت‌نام..." : "ساخت حساب کاربری"}
                </button>
              </form>

              <div className="text-center text-sm text-gray-400 mt-7">
                قبلاً حساب ساخته‌ای؟
                {" "}
                <Link
                  href="/login"
                  className="text-cyan-400 font-bold hover:text-cyan-300"
                >
                  ورود به حساب
                </Link>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          با ساخت حساب، قوانین و شرایط استفاده از فروشگاه را می‌پذیرید.
        </p>
      </div>
    </main>
  );
}
