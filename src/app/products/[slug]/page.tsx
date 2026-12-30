
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Zap,
  Sparkles,
  Loader2,
  Plus,
  Minus,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { addToCart, getCartCount } from "../../../lib/cart";

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number | null;
  pricing_type: string;
  min_quantity: number | null;
  image_url: string | null;
};

const icons: Record<string, string> = {
  "telegram-stars": "⭐",
  "telegram-premium": "💎",
  "gram-token": "🪙",
  "telegram-ads": "📢",
};

export default function ProductDetailsPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .eq("active", true)
        .single();

      if (error || !data) {
        setError("این محصول پیدا نشد یا در حال حاضر فعال نیست.");
      } else {
        setProduct(data);
        setQuantity(data.min_quantity || 1);
      }

      setLoading(false);
    }

    if (slug) loadProduct();

    setCartCount(getCartCount());

    const updateCart = () => setCartCount(getCartCount());
    window.addEventListener("cart-updated", updateCart);

    return () => {
      window.removeEventListener("cart-updated", updateCart);
    };
  }, [slug]);

  function formatPrice(price: number | null) {
    if (price === null) return "استعلام قیمت";
    return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
  }

  function handleAddToCart() {
    if (!product) return;

    addToCart(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        category: product.category,
        description: product.description,
        price: product.price,
        pricing_type: product.pricing_type,
        image_url: product.image_url,
      },
      quantity
    );

    setCartCount(getCartCount());
    setAdded(true);

    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#070b14] text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link
            href="/products"
            className="flex items-center gap-2 text-sm text-gray-300 transition hover:text-cyan-400"
          >
            <ArrowRight size={18} />
            بازگشت به فروشگاه
          </Link>

          <Link href="/" className="text-xl font-black tracking-tight">
            TIKTAAK<span className="text-cyan-400"> SHOP</span>
          </Link>

          <Link
            href="/cart"
            className="relative rounded-xl border border-white/10 p-3 text-cyan-400"
          >
            <ShoppingBag size={22} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-400 px-1 text-xs font-black text-black">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {loading ? (
        <div className="flex min-h-[65vh] items-center justify-center gap-3 text-cyan-400">
          <Loader2 className="animate-spin" size={25} />
          در حال دریافت اطلاعات محصول...
        </div>
      ) : error ? (
        <div className="flex min-h-[65vh] flex-col items-center justify-center gap-5 px-5 text-center">
          <span className="text-5xl">😕</span>
          <h1 className="text-xl font-bold">{error}</h1>
          <Link
            href="/products"
            className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-black"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      ) : product ? (
        <>
          <section className="relative overflow-hidden px-5 py-12 md:py-20">
            <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />
            <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-blue-600/10 blur-[100px]" />

            <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
              <div className="order-2 md:order-1">
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold text-cyan-300">
                    {product.category}
                  </span>

                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Sparkles size={14} />
                    DIGITAL PRODUCT
                  </span>
                </div>

                <h1 className="mb-6 text-4xl font-black leading-tight md:text-6xl">
                  {product.name}
                </h1>

                <p className="mb-8 text-base leading-9 text-gray-400 md:text-lg">
                  {product.description || "اطلاعات بیشتر درباره این محصول به‌زودی اضافه می‌شود."}
                </p>

                <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <span className="mb-3 block text-sm text-gray-400">
                    قیمت محصول
                  </span>

                  <strong className="text-2xl font-black text-cyan-300">
                    {formatPrice(product.price)}
                  </strong>

                  {product.pricing_type === "quantity" && (
                    <p className="mt-3 text-sm text-gray-400">
                      حداقل مقدار سفارش: {product.min_quantity ?? 1}
                    </p>
                  )}
                </div>

                <div className="mb-6 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <span className="font-bold">تعداد</span>

                  <div className="flex items-center gap-5">
                    <button
                      onClick={() =>
                        setQuantity((q) =>
                          Math.max(product.min_quantity || 1, q - 1)
                        )
                      }
                      className="rounded-lg border border-white/10 p-2"
                      aria-label="کاهش تعداد"
                    >
                      <Minus size={18} />
                    </button>

                    <span className="min-w-6 text-center text-lg font-bold">
                      {quantity}
                    </span>

                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="rounded-lg border border-white/10 p-2"
                      aria-label="افزایش تعداد"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl bg-cyan-400 px-8 py-4 font-black text-black transition hover:bg-cyan-300"
                >
                  {added ? (
                    <>
                      <CheckCircle2 size={21} />
                      به سبد خرید اضافه شد
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={21} />
                      افزودن به سبد خرید
                    </>
                  )}
                </button>

                <Link
                  href="/cart"
                  className="mt-3 flex w-full items-center justify-center rounded-2xl border border-white/10 px-7 py-4 font-bold text-gray-300 transition hover:bg-white/5"
                >
                  مشاهده سبد خرید
                </Link>
              </div>

              <div className="order-1 md:order-2">
                <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-[#12243a] to-[#0b1220] p-3 shadow-2xl shadow-cyan-950/30">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="aspect-square w-full rounded-[25px] object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square items-center justify-center text-8xl">
                      {icons[product.slug] || "✨"}
                    </div>
                  )}

                  <div className="absolute bottom-7 left-7 rounded-full border border-white/10 bg-black/60 px-4 py-2 text-xs font-bold text-cyan-300 backdrop-blur">
                    TIKTAAK EXCLUSIVE
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="border-t border-white/10 bg-white/[0.02] px-5 py-12">
            <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <Zap className="mb-4 text-cyan-400" size={27} />
                <h3 className="mb-2 font-bold">تجربه سریع</h3>
                <p className="text-sm leading-7 text-gray-400">
                  فرایند سفارش ساده و راحت برای مشتریان.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <ShieldCheck className="mb-4 text-cyan-400" size={27} />
                <h3 className="mb-2 font-bold">خرید مطمئن</h3>
                <p className="text-sm leading-7 text-gray-400">
                  اطلاعات سفارش شما برای پیگیری ثبت می‌شود.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <ShoppingBag className="mb-4 text-cyan-400" size={27} />
                <h3 className="mb-2 font-bold">تنوع محصولات</h3>
                <p className="text-sm leading-7 text-gray-400">
                  محصولات دیجیتال در یک فروشگاه.
                </p>
              </div>
            </div>
          </section>
        </>
      ) : null}

      <footer className="border-t border-white/10 px-5 py-8 text-center text-xs text-gray-500">
        © 2026 TIKTAAK SHOP
        <p className="mt-2 tracking-widest">YOUR DIGITAL WORLD</p>
      </footer>
    </main>
  );
}
