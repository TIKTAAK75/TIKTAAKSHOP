
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ArrowLeft,
  Zap,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number | null;
  pricing_type: string;
  image_url: string | null;
};

const icons: Record<string, string> = {
  "telegram-stars": "⭐",
  "telegram-premium": "💎",
  "gram-token": "🪙",
  "telegram-ads": "📢",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("همه محصولات");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false });

      if (error) {
        setError("دریافت محصولات با مشکل مواجه شد.");
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  const categories = useMemo(
    () => [
      "همه محصولات",
      ...Array.from(new Set(products.map((p) => p.category))),
    ],
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        activeCategory === "همه محصولات" ||
        product.category === activeCategory;

      const searchMatch =
        product.name.includes(search.trim()) ||
        product.description.includes(search.trim());

      return categoryMatch && searchMatch;
    });
  }, [products, activeCategory, search]);

  function formatPrice(price: number | null) {
    if (price === null) return "استعلام قیمت";
    return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
  }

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
          محصولات و خدمات دیجیتال موردنیازت رو از اینجا پیدا کن.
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
              className={activeCategory === category ? "active" : ""}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="products-empty">در حال دریافت محصولات...</div>
        ) : error ? (
          <div className="products-empty">{error}</div>
        ) : (
          <>
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="product-card blue overflow-hidden"
                >
                  <Link
                    href={`/products/${encodeURIComponent(product.slug)}`}
                    className="block"
                    aria-label={`مشاهده ${product.name}`}
                  >
                    <div className="product-card-top">
                      <span className="product-tag">جدید</span>

                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-40 w-full rounded-2xl object-cover transition-transform duration-500 hover:scale-105"
                        />
                      ) : (
                        <span className="product-icon">
                          {icons[product.slug] || "✨"}
                        </span>
                      )}
                    </div>

                    <div className="product-card-info">
                      <span className="product-category">
                        {product.category}
                      </span>

                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                    </div>
                  </Link>

                  <div className="product-card-bottom">
                    <strong>{formatPrice(product.price)}</strong>

                    <Link
                      href={`/products/${encodeURIComponent(product.slug)}`}
                      className="product-buy-button"
                    >
                      مشاهده
                      <ArrowLeft size={17} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="products-empty">
                محصولی با این مشخصات پیدا نشد.
              </div>
            )}
          </>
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
