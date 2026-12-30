
"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setValidSession(true);
        setChecking(false);
      } else if (event === "SIGNED_OUT") {
        setValidSession(false);
        setChecking(false);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (!error && data.session) {
        setValidSession(true);
      }

      setChecking(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    if (password !== confirmPassword) {
      setError("تکرار رمز عبور یکسان نیست.");
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess(true);

      await supabase.auth.signOut();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "تغییر رمز عبور انجام نشد."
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
          بازیابی امنیت حساب کاربری
        </p>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 sm:p-8 shadow-2xl">
          {checking ? (
            <div className="text-center py-10 text-gray-300">
              در حال بررسی لینک بازیابی...
            </div>
          ) : success ? (
            <div className="text-center py-6">
              <div className="text-5xl mb-5">🔐</div>

              <h1 className="text-2xl font-black mb-4">
                رمز عبور تغییر کرد!
              </h1>

              <p className="text-gray-300 leading-8 mb-6">
                رمز جدید با موفقیت ذخیره شد.
                حالا می‌تونی با رمز جدید وارد حساب بشی.
              </p>

              <Link
                href="/login"
                className="block w-full rounded-xl bg-cyan-400 text-black font-bold py-3 hover:bg-cyan-300 transition"
              >
                ورود به حساب
              </Link>
            </div>
          ) : !validSession ? (
            <div className="text-center py-6">
              <div className="text-5xl mb-5">⚠️</div>

              <h1 className="text-2xl font-black mb-4">
                لینک معتبر نیست
              </h1>

              <p className="text-gray-300 leading-8 mb-6">
                لینک بازیابی منقضی شده یا معتبر نیست.
                دوباره درخواست بازیابی رمز بده.
              </p>

              <Link
                href="/forgot-password"
                className="block w-full rounded-xl bg-cyan-400 text-black font-bold py-3 hover:bg-cyan-300 transition"
              >
                درخواست لینک جدید
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-black mb-3">
                رمز عبور جدید
              </h1>

              <p className="text-sm text-gray-400 leading-7 mb-7">
                رمز جدیدت رو وارد کن. حداقل باید ۸ کاراکتر داشته باشه.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    رمز عبور جدید
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="حداقل ۸ کاراکتر"
                    dir="ltr"
                    className="w-full rounded-xl bg-[#080e1b] border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-left"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    تکرار رمز عبور
                  </label>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    placeholder="رمز جدید را تکرار کن"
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
                  {loading ? "در حال ذخیره..." : "ثبت رمز جدید"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
