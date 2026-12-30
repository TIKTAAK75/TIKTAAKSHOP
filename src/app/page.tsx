
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Zap,
  ShieldCheck,
  Headphones,
  Wifi,
  Download,
  Code2,
  Sparkles,
  ShoppingBag,
  Gamepad2,
  Monitor,
  Crown,
  ArrowUpLeft,
  Package,
} from "lucide-react";

import { supabase } from "../lib/supabase";

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  description: string | null;
  price: number;
  pricing_type: string;
  min_quantity: number | null;
  image_url: string | null;
};

const categories = [
  {
    title: "خدمات اینترنتی",
    desc: "سرویس‌های ارتباطی و اینترنتی",
    icon: Wifi,
    tag: "CONNECT",
  },
  {
    title: "اکانت و اشتراک",
    desc: "اشتراک سرویس‌های محبوب",
    icon: Crown,
    tag: "PREMIUM",
  },
  {
    title: "محصولات دانلودی",
    desc: "فایل‌ها و محصولات دیجیتال",
    icon: Download,
    tag: "DIGITAL",
  },
  {
    title: "نرم‌افزار و لایسنس",
    desc: "ابزارهای حرفه‌ای و کاربردی",
    icon: Code2,
    tag: "SOFTWARE",
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      setLoadingProducts(true);

      const { data, error } = await supabase
        .from("products")
        .select(
          "id, name, slug, category, description, price, pricing_type, min_quantity, image_url"
        )
        .eq("active", true)
        .order("created_at", { ascending: false })
        .limit(4);

      if (!mounted) return;

      if (error) {
        console.error("خطا در دریافت محصولات:", error);
        setProducts([]);
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoadingProducts(false);
    }

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("fa-IR").format(price);

  return (
    <main className="shop">
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" />
              THE NEXT DIGITAL EXPERIENCE
              <Sparkles size={15} />
            </div>

            <h1>
              دنیای دیجیتال
              <br />
              <span className="gradient-text">بدون مرز توئه!</span>
            </h1>

            <p className="hero-description">
              هر چیزی که برای دنیای دیجیتال لازم داری،
              یک‌جا پیدا کن. سریع، ساده و متفاوت.
            </p>

            <div className="hero-actions">
              <Link href="/products" className="primary-button">
                بزن بریم خرید <ArrowLeft size={19} />
              </Link>

              <a href="#features" className="secondary-button">
                بیشتر بشناس
              </a>
            </div>

            <div className="hero-proof">
              <span>
                <Zap size={17} /> دسترسی سریع
              </span>
              <span>
                <ShieldCheck size={17} /> خرید مطمئن
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="visual-glow" />

            <div className="floating-card card-top">
              <Crown size={22} />
              <span>PREMIUM ACCESS</span>
            </div>

            <div className="main-cube">
              <div className="cube-inner">
                <ShoppingBag size={86} strokeWidth={1.3} />
                <span>TT</span>
              </div>
            </div>

            <div className="floating-card card-bottom">
              <Sparkles size={20} />
              <span>YOUR DIGITAL WORLD</span>
            </div>

            <div className="mini-bubble bubble-one">
              <Gamepad2 />
            </div>
            <div className="mini-bubble bubble-two">
              <Wifi />
            </div>
            <div className="mini-bubble bubble-three">
              <Monitor />
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <span>SCROLL TO EXPLORE</span>
          <div />
          <span>01 / DIGITAL STORE</span>
        </div>
      </section>

      <section id="features" className="features">
        <div className="feature-item">
          <Zap />
          <div>
            <strong>تحویل سریع</strong>
            <span>دسترسی آسان به خرید</span>
          </div>
        </div>

        <div className="feature-item">
          <ShieldCheck />
          <div>
            <strong>خرید مطمئن</strong>
            <span>تجربه خرید ساده و شفاف</span>
          </div>
        </div>

        <div className="feature-item">
          <Headphones />
          <div>
            <strong>پشتیبانی</strong>
            <span>همراهت هستیم</span>
          </div>
        </div>
      </section>

      <section id="categories" className="categories-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">
              PICK YOUR EXPERIENCE
            </span>
            <h2>
              چی لازم داری؟ <span>اینجا پیداش می‌کنی.</span>
            </h2>
          </div>

          <Link href="/products">
            همه محصولات <ArrowUpLeft size={18} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((item, index) => {
            const Icon = item.icon;

            return (
              <Link
                href="/products"
                className={`category-card category-${index + 1}`}
                key={item.title}
              >
                <div className="category-top">
                  <span>{item.tag}</span>
                  <ArrowUpLeft size={20} />
                </div>

                <div className="category-icon">
                  <Icon size={34} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.desc}</p>

                <div className="category-footer">
                  <span>مشاهده محصولات</span>
                  <ArrowLeft size={17} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="section-kicker">
                LATEST PRODUCTS
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mt-3">
                تازه‌های فروشگاه
              </h2>
              <p className="text-gray-400 mt-2 text-sm">
                جدیدترین محصولات دیجیتال تیک‌تاک شاپ
              </p>
            </div>

            <Link
              href="/products"
              className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 shrink-0"
            >
              همه محصولات
              <ArrowLeft size={17} />
            </Link>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-white/10" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-white/10 rounded w-3/4" />
                    <div className="h-4 bg-white/10 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:border-cyan-400/40 overflow-hidden transition-all duration-300"
                >
                  <div className="aspect-square bg-white/5 relative overflow-hidden flex items-center justify-center">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <Package
                        size={55}
                        strokeWidth={1}
                        className="text-cyan-400/50"
                      />
                    )}

                    <span className="absolute top-3 right-3 text-[10px] bg-black/60 border border-white/10 rounded-full px-3 py-1 text-cyan-300">
                      {product.category || "محصول دیجیتال"}
                    </span>
                  </div>

                  <div className="p-3 sm:p-4">
                    <h3 className="font-bold text-sm sm:text-base line-clamp-2 min-h-10">
                      {product.name}
                    </h3>

                    <p className="text-gray-400 text-xs mt-2 line-clamp-2 min-h-8">
                      {product.description || "محصول دیجیتال از تیک‌تاک شاپ"}
                    </p>

                    <div className="border-t border-white/10 mt-4 pt-3">
                      {product.pricing_type === "custom" ? (
                        <span className="text-cyan-400 text-sm font-bold">
                          تماس برای قیمت
                        </span>
                      ) : product.pricing_type === "quantity" ? (
                        <div>
                          <span className="text-gray-400 text-xs">
                            شروع قیمت از
                          </span>
                          <div className="text-cyan-400 font-bold text-sm mt-1">
                            {formatPrice(product.price)} تومان
                          </div>
                        </div>
                      ) : (
                        <div className="text-cyan-400 font-bold text-sm">
                          {formatPrice(product.price)} تومان
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-gray-400 group-hover:text-cyan-300 transition-colors">
                      <span>مشاهده و خرید</span>
                      <ArrowLeft size={16} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
              <Package
                size={42}
                className="mx-auto text-gray-500 mb-4"
              />
              <h3 className="font-bold text-lg">
                هنوز محصولی ثبت نشده
              </h3>
              <p className="text-gray-400 text-sm mt-2">
                به‌زودی محصولات جدید اینجا نمایش داده می‌شن.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 mt-5 text-cyan-400 text-sm"
              >
                مشاهده فروشگاه
                <ArrowLeft size={17} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="promo-section">
        <div className="promo-content">
          <span className="section-kicker">
            UPGRADE YOUR DIGITAL LIFE
          </span>

          <h2>
            آماده‌ای یه تجربه
            <br />
            متفاوت داشته باشی؟
          </h2>

          <p>دنیای جدید محصولات دیجیتال منتظرته.</p>

          <Link href="/products" className="primary-button">
            ورود به فروشگاه <ArrowLeft size={18} />
          </Link>
        </div>

        <div className="promo-art">
          <Sparkles size={130} />
        </div>
      </section>

      <section id="support" className="support-section">
        <div>
          <span className="section-kicker">
            WE ARE HERE FOR YOU
          </span>

          <h2>یه سوال داری؟</h2>

          <p>
            برای پیگیری سفارش‌ها و مدیریت حساب کاربری از پنل خودت استفاده کن.
          </p>
        </div>

        <Link href="/account" className="primary-button">
          ورود به حساب کاربری <ArrowLeft size={18} />
        </Link>
      </section>
    </main>
  );
}
