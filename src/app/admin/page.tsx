
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  LayoutDashboard, Package, ShoppingCart, Plus, Search, Pencil,
  Trash2, Power, LogOut, X, Loader2, TrendingUp, Boxes, RefreshCw
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  image_url: string | null;
  price: number | null;
  pricing_type: "fixed" | "quantity" | "custom";
  min_quantity: number | null;
  active: boolean;
  delivery_method: "manual" | "automatic";
};

type Order = {
  id: string;
  customer_name: string;
  total_amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
};

const emptyForm = {
  name: "",
  slug: "",
  category: "محصولات تلگرام",
  description: "",
  price: "",
  pricing_type: "fixed" as "fixed" | "quantity" | "custom",
  min_quantity: "1",
  image_url: "",
  active: true,
  delivery_method: "manual" as "manual" | "automatic",
};

export default function AdminPage() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<"dashboard" | "products" | "orders">("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    setChecking(true);

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      window.location.href = "/admin";
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      window.location.href = "/admin";
      return;
    }

    setAuthorized(true);
    setChecking(false);
    await loadData();
  }

  async function loadData() {
    setLoading(true);
    setError("");

    const [productResult, orderResult] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
    ]);

    if (productResult.error) {
      setError("خطا در دریافت محصولات: " + productResult.error.message);
    } else {
      setProducts(productResult.data || []);
    }

    if (!orderResult.error) {
      setOrders(orderResult.data || []);
    }

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/admin";
  }

  function openNewProduct() {
    setEditing(null);
    setForm({ ...emptyForm });
    setError("");
    setModal(true);
  }

  function openEditProduct(product: Product) {
    setEditing(product);
    setError("");
    setForm({
      name: product.name,
      slug: product.slug,
      category: product.category,
      description: product.description || "",
      image_url: product.image_url || "",
      price: product.price?.toString() || "",
      pricing_type: product.pricing_type,
      min_quantity: product.min_quantity?.toString() || "1",
      active: product.active,
      delivery_method: product.delivery_method || "manual",
    });
    setModal(true);
  }

  async function uploadProductImage(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      alert("حجم عکس نباید بیشتر از ۵ مگابایت باشد");
      return;
    }

    setUploadingImage(true);

    try {
      const extension = file.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}.${extension}`;

      const { error } = await supabase.storage
        .from("product-images")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      setForm((prev) => ({
        ...prev,
        image_url: data.publicUrl,
      }));

      alert("عکس با موفقیت آپلود شد");
    } catch (error: any) {
      alert(error.message || "خطا در آپلود عکس");
    } finally {
      setUploadingImage(false);
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim() || null,
      price: form.pricing_type === "custom" || form.price === ""
        ? null
        : Number(form.price),
      pricing_type: form.pricing_type,
      min_quantity: Number(form.min_quantity) || 1,
      active: form.active,
      delivery_method: form.delivery_method,
      updated_at: new Date().toISOString(),
    };

    if (
      !payload.name ||
      !payload.slug ||
      (payload.price !== null &&
        (!Number.isFinite(payload.price) || payload.price < 0))
    ) {
      setError("نام، شناسه و قیمت معتبر را وارد کن.");
      setSaving(false);
      return;
    }

    const result = editing
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);

    if (result.error) {
      setError("خطا در ذخیره محصول: " + result.error.message);
      setSaving(false);
      return;
    }

    setModal(false);
    setSaving(false);
    await loadData();
  }

  async function toggleProduct(product: Product) {
    const { error } = await supabase
      .from("products")
      .update({
        active: !product.active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", product.id);

    if (error) {
      setError("خطا در تغییر وضعیت محصول: " + error.message);
      return;
    }

    await loadData();
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(`محصول «${product.name}» حذف شود؟`);
    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setError("خطا در حذف محصول: " + error.message);
      return;
    }

    await loadData();
  }

  const filteredProducts = products.filter((p) =>
    `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())
  );

  const activeProducts = products.filter((p) => p.active).length;
  const totalSales = orders
    .filter((o) => o.payment_status === "paid")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#080d18] flex items-center justify-center text-cyan-300">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <main dir="rtl" className="min-h-screen bg-[#080d18] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden md:flex w-64 shrink-0 flex-col border-l border-white/10 bg-[#0d1422] p-5">
          <div className="mb-10">
            <h1 className="text-xl font-black tracking-wide">
              TIKTAAK <span className="text-cyan-400">SHOP</span>
            </h1>
            <p className="mt-2 text-xs text-gray-500">پنل مدیریت فروشگاه</p>
          </div>

          <nav className="space-y-2">
            {[
              { id: "dashboard", label: "داشبورد", icon: LayoutDashboard },
              { id: "products", label: "مدیریت محصولات", icon: Package },
              { id: "orders", label: "سفارش‌ها", icon: ShoppingCart },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    tab === item.id
                      ? "bg-cyan-400/10 text-cyan-300 border border-cyan-400/20"
                      : "text-gray-400 hover:bg-white/5"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 hover:bg-red-400/10"
            >
              <LogOut size={19} />
              خروج از حساب
            </button>
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-4 md:p-8">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">مدیریت فروشگاه</p>
              <h2 className="mt-1 text-2xl font-black">
                {tab === "dashboard" ? "داشبورد" : tab === "products" ? "مدیریت محصولات" : "سفارش‌ها"}
              </h2>
            </div>

            <div className="flex gap-2">
              <button
                onClick={loadData}
                className="rounded-xl border border-white/10 p-3 text-gray-300 hover:bg-white/5"
                title="بروزرسانی"
              >
                <RefreshCw size={18} />
              </button>
              <button
                onClick={logout}
                className="rounded-xl border border-red-400/20 p-3 text-red-400 md:hidden"
                title="خروج"
              >
                <LogOut size={18} />
              </button>
            </div>
          </header>

          <div className="mb-6 flex gap-2 overflow-x-auto md:hidden">
            <button onClick={() => setTab("dashboard")} className="rounded-xl bg-white/5 px-4 py-2 text-sm">داشبورد</button>
            <button onClick={() => setTab("products")} className="rounded-xl bg-white/5 px-4 py-2 text-sm">محصولات</button>
            <button onClick={() => setTab("orders")} className="rounded-xl bg-white/5 px-4 py-2 text-sm">سفارش‌ها</button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {loading && (
            <div className="mb-5 flex items-center gap-2 text-sm text-cyan-300">
              <Loader2 className="animate-spin" size={18} />
              در حال دریافت اطلاعات...
            </div>
          )}

          {tab === "dashboard" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { title: "کل محصولات", value: products.length, icon: Boxes },
                  { title: "محصولات فعال", value: activeProducts, icon: Package },
                  { title: "کل سفارش‌ها", value: orders.length, icon: ShoppingCart },
                  { title: "فروش پرداخت‌شده", value: totalSales.toLocaleString("fa-IR") + " تومان", icon: TrendingUp },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.title} className="rounded-2xl border border-white/10 bg-[#101a2b] p-5">
                      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                        <Icon size={22} />
                      </div>
                      <p className="text-sm text-gray-400">{stat.title}</p>
                      <p className="mt-2 break-words text-2xl font-black">{stat.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 rounded-2xl border border-white/10 bg-[#101a2b] p-5">
                <h3 className="mb-5 font-bold">آخرین محصولات</h3>
                {products.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between gap-3 border-b border-white/5 py-4 last:border-0">
                    <div>
                      <p className="font-bold">{product.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{product.category}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs ${product.active ? "bg-green-400/10 text-green-300" : "bg-gray-400/10 text-gray-400"}`}>
                      {product.active ? "فعال" : "غیرفعال"}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "products" && (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="absolute right-3 top-3 text-gray-500" size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="جستجوی محصول..."
                    className="w-full rounded-xl border border-white/10 bg-[#101a2b] py-3 pr-10 pl-4 outline-none focus:border-cyan-400"
                  />
                </div>

                <button
                  onClick={openNewProduct}
                  className="flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-[#07111d] hover:bg-cyan-300"
                >
                  <Plus size={18} />
                  افزودن محصول
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a2b]">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 p-4 last:border-0">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{product.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{product.category} · {product.slug}</p>
                      <p className="mt-1 text-sm text-cyan-300">
                        {product.price !== null ? Number(product.price).toLocaleString("fa-IR") + " تومان" : "قیمت توافقی"}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        روش تحویل: {product.delivery_method === "automatic" ? "خودکار از انبار" : "دستی توسط مدیر"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleProduct(product)} className={`rounded-lg p-2 ${product.active ? "bg-green-400/10 text-green-300" : "bg-gray-400/10 text-gray-400"}`} title="تغییر وضعیت">
                        <Power size={17} />
                      </button>
                      <button onClick={() => openEditProduct(product)} className="rounded-lg bg-blue-400/10 p-2 text-blue-300" title="ویرایش">
                        <Pencil size={17} />
                      </button>
                      <button onClick={() => deleteProduct(product)} className="rounded-lg bg-red-400/10 p-2 text-red-300" title="حذف">
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}

                {!loading && filteredProducts.length === 0 && (
                  <p className="p-8 text-center text-sm text-gray-500">محصولی پیدا نشد.</p>
                )}
              </div>
            </>
          )}

          {tab === "orders" && (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#101a2b]">
              <table className="w-full min-w-[650px] text-right text-sm">
                <thead className="bg-white/5 text-gray-400">
                  <tr>
                    <th className="p-4">مشتری</th>
                    <th className="p-4">مبلغ</th>
                    <th className="p-4">پرداخت</th>
                    <th className="p-4">وضعیت سفارش</th>
                    <th className="p-4">تاریخ</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-t border-white/5">
                      <td className="p-4">{order.customer_name}</td>
                      <td className="p-4">{Number(order.total_amount).toLocaleString("fa-IR")} تومان</td>
                      <td className="p-4">{order.payment_status}</td>
                      <td className="p-4">{order.order_status}</td>
                      <td className="p-4">{new Date(order.created_at).toLocaleDateString("fa-IR")}</td>
                    </tr>
                  ))}
                  {!loading && orders.length === 0 && (
                    <tr><td colSpan={5} className="p-8 text-center text-gray-500">هنوز سفارشی ثبت نشده است.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-xl rounded-3xl border border-white/10 bg-[#101a2b] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-black">{editing ? "ویرایش محصول" : "افزودن محصول جدید"}</h3>
              <button onClick={() => setModal(false)} className="rounded-lg bg-white/5 p-2 text-gray-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">نام محصول</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">شناسه انگلیسی (Slug)</label>
                <input required dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="telegram-stars" className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-left outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">دسته‌بندی</label>
                <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">توضیحات</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">تصویر محصول</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploadingImage}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadProductImage(file);
                    e.target.value = "";
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3"
                />

                {uploadingImage && (
                  <p className="mt-2 text-sm text-cyan-400">در حال آپلود تصویر...</p>
                )}

                {form.image_url && (
                  <img
                    src={form.image_url}
                    alt="پیش‌نمایش محصول"
                    className="mt-3 h-32 w-full rounded-xl border border-white/10 object-contain"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">روش تحویل محصول</label>
                <select
                  value={form.delivery_method}
                  onChange={(e) => setForm({
                    ...form,
                    delivery_method: e.target.value as "manual" | "automatic"
                  })}
                  className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3"
                >
                  <option value="manual">تحویل دستی توسط مدیر</option>
                  <option value="automatic">تحویل خودکار از انبار</option>
                </select>
                <p className="mt-2 text-xs leading-6 text-gray-500">
                  محصولات خودکار پس از تکمیل اتصال سیستم پرداخت و تحویل، از موجودی انبار به مشتری تحویل داده می‌شوند.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">نوع قیمت‌گذاری</label>
                <select
                  value={form.pricing_type}
                  onChange={(e) => setForm({ ...form, pricing_type: e.target.value as typeof form.pricing_type })}
                  className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3"
                >
                  <option value="fixed">قیمت ثابت</option>
                  <option value="quantity">بر اساس تعداد</option>
                  <option value="custom">قیمت توافقی</option>
                </select>
              </div>

              {form.pricing_type !== "custom" && (
                <div>
                  <label className="mb-2 block text-sm text-gray-300">قیمت (تومان)</label>
                  <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="مثلاً 200000" className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400" />
                </div>
              )}

              {form.pricing_type === "quantity" && (
                <div>
                  <label className="mb-2 block text-sm text-gray-300">حداقل تعداد</label>
                  <input type="number" min="1" value={form.min_quantity} onChange={(e) => setForm({ ...form, min_quantity: e.target.value })} className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 outline-none focus:border-cyan-400" />
                </div>
              )}

              <label className="flex items-center gap-3 text-sm text-gray-300">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                نمایش محصول در فروشگاه
              </label>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                disabled={saving || uploadingImage}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 font-black text-[#07111d] disabled:opacity-50"
              >
                {saving ? <Loader2 className="animate-spin" size={20} /> : <Plus size={19} />}
                {saving ? "در حال ذخیره..." : editing ? "ذخیره تغییرات" : "ثبت محصول"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
