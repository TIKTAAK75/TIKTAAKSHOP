
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  Package,
  Plus,
  Trash2,
  RefreshCw,
  Loader2,
  Copy,
  Check,
  Boxes,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  delivery_method: string;
};

type InventoryItem = {
  id: string;
  product_id: string;
  secret_value: string;
  status: "available" | "delivered";
  order_id: string | null;
  created_at: string;
  delivered_at: string | null;
};

export default function AdminInventoryPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [productId, setProductId] = useState("");
  const [values, setValues] = useState("");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  async function getToken() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return session?.access_token || null;
  }

  async function loadInventory() {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        router.replace("/admin");
        return;
      }

      const response = await fetch("/api/admin/inventory", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "دریافت اطلاعات ناموفق بود.");
      }

      setProducts(result.products || []);
      setInventory(result.inventory || []);

      if (!productId && result.products?.length) {
        setProductId(result.products[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطا در دریافت اطلاعات."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        router.replace("/admin");
        return;
      }

      setAuthorized(true);
      await loadInventory();
    }

    initialize();
  }, []);

  async function addInventory() {
    if (!productId || !values.trim()) {
      setError("محصول و حداقل یک کد یا لینک را وارد کنید.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        router.replace("/admin");
        return;
      }

      const response = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: productId,
          values,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "ذخیره موجودی انجام نشد.");
      }

      setMessage(
        `${result.message} تعداد تکراری: ${result.duplicates || 0}`
      );

      setValues("");
      await loadInventory();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطا در افزودن موجودی."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteInventory(id: string) {
    if (!confirm("از حذف این کد یا لینک مطمئن هستی؟")) {
      return;
    }

    setDeletingId(id);
    setMessage("");
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        router.replace("/admin");
        return;
      }

      const response = await fetch("/api/admin/inventory", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "حذف انجام نشد.");
      }

      setMessage(result.message);
      await loadInventory();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطا در حذف موجودی."
      );
    } finally {
      setDeletingId("");
    }
  }

  async function copyValue(item: InventoryItem) {
    try {
      await navigator.clipboard.writeText(item.secret_value);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      setError("کپی کردن انجام نشد.");
    }
  }

  const availableCount = inventory.filter(
    (item) => item.status === "available"
  ).length;

  const deliveredCount = inventory.filter(
    (item) => item.status === "delivered"
  ).length;

  const selectedProduct = products.find(
    (product) => product.id === productId
  );

  const filteredInventory = inventory.filter(
    (item) => item.product_id === productId
  );

  if (!authorized || loading && products.length === 0) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#080d18] text-cyan-300"
      >
        <Loader2 className="animate-spin" size={30} />
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#080d18] px-4 py-8 text-white sm:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => router.push("/admin")}
          className="mb-8 flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowRight size={17} />
          بازگشت به پنل مدیریت
        </button>

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-cyan-400">
              TIKTAAK SHOP
            </p>
            <h1 className="mt-2 text-3xl font-black">
              انبار محصولات
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              مدیریت کدها، لینک‌ها و موجودی محصولات دیجیتال
            </p>
          </div>

          <button
            onClick={loadInventory}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10"
          >
            <RefreshCw size={17} />
            بروزرسانی
          </button>
        </header>

        {message && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <Package className="text-cyan-400" size={25} />
            <p className="mt-4 text-sm text-gray-400">کل موارد موجود در انبار</p>
            <p className="mt-2 text-2xl font-black">
              {inventory.length.toLocaleString("fa-IR")}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <Boxes className="text-green-400" size={25} />
            <p className="mt-4 text-sm text-gray-400">کدهای آزاد</p>
            <p className="mt-2 text-2xl font-black text-green-400">
              {availableCount.toLocaleString("fa-IR")}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <Check className="text-blue-400" size={25} />
            <p className="mt-4 text-sm text-gray-400">تحویل‌شده</p>
            <p className="mt-2 text-2xl font-black text-blue-400">
              {deliveredCount.toLocaleString("fa-IR")}
            </p>
          </div>
        </div>

        <section className="mt-8 rounded-3xl border border-white/10 bg-[#101a2b] p-5 sm:p-7">
          <h2 className="text-xl font-black">
            افزودن موجودی جدید
          </h2>

          <p className="mt-2 text-sm leading-7 text-gray-400">
            هر کد، لینک یا اطلاعات تحویل را در یک خط وارد کن.
            امکان افزودن حداکثر ۲۰۰ مورد در هر بار وجود دارد.
          </p>

          <label className="mb-2 mt-6 block text-sm text-gray-300">
            انتخاب محصول
          </label>

          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400"
          >
            <option value="">انتخاب محصول</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          <label className="mb-2 mt-5 block text-sm text-gray-300">
            کدها و لینک‌ها
          </label>

          <textarea
            value={values}
            onChange={(e) => setValues(e.target.value)}
            rows={7}
            placeholder={"CODE-123456\nCODE-789012\nhttps://example.com/activation"}
            className="w-full rounded-xl border border-white/10 bg-[#080d18] p-4 font-mono text-sm leading-7 outline-none focus:border-cyan-400"
            dir="auto"
          />

          <button
            onClick={addInventory}
            disabled={saving || !productId || !values.trim()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-4 font-bold text-black transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={19} />
            ) : (
              <Plus size={19} />
            )}
            افزودن به انبار
          </button>
        </section>

        <section className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">
                موجودی ثبت‌شده
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                {selectedProduct?.name || "محصولی انتخاب نشده"}
              </p>
            </div>

            <span className="text-sm text-gray-400">
              {filteredInventory.length.toLocaleString("fa-IR")} مورد
            </span>
          </div>

          {!productId ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center text-gray-400">
              ابتدا یک محصول انتخاب کن.
            </div>
          ) : filteredInventory.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center text-gray-400">
              هنوز موجودی برای این محصول ثبت نشده است.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredInventory.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#101a2b] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-white/5 text-sm text-gray-400">
                        {(index + 1).toLocaleString("fa-IR")}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          item.status === "available"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-blue-500/10 text-blue-400"
                        }`}
                      >
                        {item.status === "available"
                          ? "آزاد"
                          : "تحویل‌شده"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => copyValue(item)}
                        className="rounded-lg border border-white/10 p-2 text-gray-300 hover:bg-white/10"
                        title="کپی اطلاعات"
                      >
                        {copiedId === item.id ? (
                          <Check size={17} className="text-green-400" />
                        ) : (
                          <Copy size={17} />
                        )}
                      </button>

                      {item.status === "available" && (
                        <button
                          onClick={() => deleteInventory(item.id)}
                          disabled={deletingId === item.id}
                          className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                          title="حذف"
                        >
                          {deletingId === item.id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    className="mt-4 break-all rounded-xl bg-black/30 p-3 font-mono text-sm leading-7 text-gray-300"
                    dir="auto"
                  >
                    {item.secret_value}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>
                      ثبت: {new Date(item.created_at).toLocaleDateString("fa-IR")}
                    </span>
                    {item.order_id && (
                      <span className="break-all">
                        سفارش: {item.order_id}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
