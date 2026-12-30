
"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { LockKeyhole, ShieldCheck, Loader2 } from "lucide-react";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError || !data.user) {
      setError("ایمیل یا رمز عبور اشتباه است.");
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      setError("شما دسترسی مدیریت ندارید.");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-[#070b14] text-white flex items-center justify-center px-5">
      <div className="w-full max-w-md rounded-3xl border border-cyan-400/20 bg-[#101827] p-8 shadow-2xl shadow-cyan-950/30">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
            {success ? (
              <ShieldCheck size={32} />
            ) : (
              <LockKeyhole size={32} />
            )}
          </div>

          <h1 className="text-2xl font-black">
            TIKTAAK SHOP
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            پنل مدیریت فروشگاه
          </p>
        </div>

        {success ? (
          <div className="rounded-2xl border border-green-400/20 bg-green-400/10 p-5 text-center">
            <p className="font-bold text-green-300">
              ورود مدیر با موفقیت انجام شد
            </p>
            <p className="mt-2 text-sm text-gray-400">
              مرحله بعد ساخت داشبورد مدیریت است.
            </p>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                ایمیل مدیر
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#080f1c] px-4 py-3 outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                رمز عبور
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور"
                className="w-full rounded-xl border border-white/10 bg-[#080f1c] px-4 py-3 outline-none focus:border-cyan-400"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 font-black text-[#07111d] transition hover:bg-cyan-300 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  در حال بررسی...
                </>
              ) : (
                "ورود به پنل مدیریت"
              )}
            </button>
          </form>
        )}

        <p className="mt-8 text-center text-xs text-gray-500">
          TIKTAAK SHOP · ADMIN PANEL
        </p>
      </div>
    </main>
  );
}
