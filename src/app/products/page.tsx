"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ArrowLeft,
  Zap,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const categories = [
  "همه محصولات",
  "اکانت و اشتراک",
  "خدمات اینترنتی",
  "نرم‌افزار و لایسنس",
  "محصولات دانلودی",
];

const products = [
  {
    id: 1,
    title: "اشتراک ویژه اینترنت",
    category: "خدمات اینترنتی",
    description: "اتصال سریع، پایدار و پرسرعت",
    price: "از ۲۰۰,۰۰۰ تومان",
    icon: "🌐",
    color: "blue",
    tag: "محبوب",
  },
  {
    id: 2,
    title: "اکانت‌های پریمیوم",
    category: "اکانت و اشتراک",
    description: "دسترسی به سرویس‌های ویژه",
    price: "به‌زودی",
    icon: "👑",
    color: "purple",
    tag: "ویژه",
  },
  {
    id: 3,
    title: "لایسنس نرم‌افزار",
    category: "نرم‌افزار و لایسنس",
    description: "نسخه‌های اصلی و کاربردی",
    price: "به‌زودی",
    icon: "💻",
    color: "green",
    tag: "جدید",
  },
  {
    id: 4,
    title: "محصولات دانلودی",
    category: "محصولات دانلودی",
    description: "فایل‌ها و محصولات دیجیتال",
    price: "به‌زودی",
    icon: "📦",
    color: "orange",
    tag: "دیجیتال",
  },
];

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState("همه محصولات");
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "همه محصولات" ||
        product.category === activeCategory;

      const matchesSearch =
        product.title.includes(search.trim()) ||
        product.description.includes(search.trim());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  return (
    <main className="products-page">
      <header className="products-header">
        <Link href="/" className="back-home">
          <ArrowLeft size={18} />
          بازگشت به خانه
        </Link>

        <Link href="/" className="products-logo">
          TIKTAAK<span>SHOP</span>
        </Link>

        <div className="products-header-icon">
          <ShoppingBag size={21} />
        </div>
      </header>

      <section className="products-hero">
        <div className="products-glow" />

        <span className="products-eyebrow">
          <Sparkles size={15} />
          DIGITAL EXPERIENCE
        </span>

        <h1>
          دنیای محصولات
          <span> دیجیتال</span>
        </h1>

        <p>
          هر چیزی که برای تجربه بهتر دنیای دیجیتال نیاز داری،
          اینجاست.
        </p>

        <div className="products-search">
          <Search size={20} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="دنبال چی می‌گردی؟"
          />
        </div>
      </section>

      <section className="products-content">
        <div className="products-section-title">
          <div>
            <span>EXPLORE STORE</span>
            <h2>فروشگاه محصولات</h2>
          </div>

          <div className="products-count">
            {filteredProducts.length} محصول
          </div>
        </div>

        <div className="products-categories">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={
                activeCategory === category ? "active" : ""
              }
            >
              {category}
            </button>
          ))}
        </div>

        <div className="products-grid">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className={`product-card ${product.color}`}
            >
              <div className="product-card-top">
                <span className="product-tag">{product.tag}</span>
                <span className="product-icon">{product.icon}</span>
              </div>

              <div className="product-card-info">
                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.title}</h3>
                <p>{product.description}</p>
              </div>

              <div className="product-card-bottom">
                <strong>{product.price}</strong>

                <button
                  className="product-buy-button"
                  onClick={() =>
                    alert("این محصول به‌زودی قابل خرید خواهد بود.")
                  }
                >
                  مشاهده
                  <ArrowLeft size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="products-empty">
            محصولی با این مشخصات پیدا نشد.
          </div>
        )}
      </section>

      <section className="products-benefits">
        <div>
          <Zap size={23} />
          <span>تجربه سریع و آسان</span>
        </div>

        <div>
          <ShieldCheck size={23} />
          <span>خرید مطمئن</span>
        </div>

        <div>
          <ShoppingBag size={23} />
          <span>محصولات دیجیتال</span>
        </div>
      </section>

      <footer className="products-footer">
        © 2026 TIKTAAK SHOP
        <span>YOUR DIGITAL WORLD</span>
      </footer>
    </main>
  );
}
