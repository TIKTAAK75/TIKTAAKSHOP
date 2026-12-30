
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function IdentityPage() {
  const router = useRouter();

  const [nationalCode, setNationalCode] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    const cleanCode = nationalCode.replace(/\s/g, "");
    const cleanPhone = phone.replace(/\s/g, "");

    if (!/^\d{10}$/.test(cleanCode)) {
      setMessage("کد ملی باید ۱۰ رقم باشد.");
      return;
    }

    if (!/^09\d{9}$/.test(cleanPhone)) {
      setMessage("شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        router.push("/login");
        return;
      }

      const response = await fetch("/api/identity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          national_code: cleanCode,
          phone: cleanPhone,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          setMessage(
            "اطلاعات هویتی قبلاً ثبت شده است. برای تغییر آن با پشتیبانی تماس بگیرید."
          );
        } else if (response.status === 401) {
          setMessage("ابتدا ایمیل خود را تأیید کنید و دوباره وارد شوید.");
        } else {
          setMessage(result.message || "ثبت اطلاعات انجام نشد. دوباره تلاش کنید.");
        }
        return;
      }

      setSuccess(true);
      setMessage(
        "اطلاعات شما با موفقیت ثبت شد. تأیید نهایی هویت هنوز انجام نشده است."
      );
    } catch {
      setMessage("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-lg">
        <button
          onClick={() => router.push("/account")}
          className="mb-8 text-sm text-slate-400 hover:text-white"
        >
          ← بازگشت به حساب کاربری
        </button>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl sm:p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-2xl">
            🛡️
          </div>

          <h1 className="text-2xl font-black">
            احراز هویت مشتری
          </h1>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            برای ثبت سفارش، لطفاً شماره موبایل و کد ملی خود را وارد کنید.
            اطلاعات هویتی شما به‌صورت رمزنگاری‌شده ذخیره می‌شود.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                شماره موبایل
              </label>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={11}
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))
                }
                placeholder="09123456789"
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 text-left outline-none transition focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                کد ملی
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                value={nationalCode}
                onChange={(e) =>
                  setNationalCode(
                    e.target.value.replace(/\D/g, "").slice(0, 10)
                  )
                }
                placeholder="کد ملی ۱۰ رقمی"
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-4 text-left outline-none transition focus:border-blue-500"
                required
              />
            </div>

            <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs leading-6 text-slate-300">
              🔒 اطلاعات شما فقط برای ثبت و بررسی هویت مشتری دریافت می‌شود.
              تأیید تطابق شماره موبایل و کد ملی در مرحله اتصال سامانه شاهکار انجام خواهد شد.
            </div>

            {message && (
              <div
                className={`rounded-xl p-4 text-sm leading-6 ${
                  success
                    ? "border border-green-500/20 bg-green-500/10 text-green-300"
                    : "border border-red-500/20 bg-red-500/10 text-red-300"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || success}
              className="w-full rounded-xl bg-blue-600 px-5 py-4 font-bold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "در حال ثبت اطلاعات..."
                : success
                ? "اطلاعات ثبت شد"
                : "ثبت اطلاعات هویتی"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
