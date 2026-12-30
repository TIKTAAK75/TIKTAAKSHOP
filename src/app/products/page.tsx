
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
    let mounted = true;

    async function loadProducts() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select(
          "id,name,slug,category,description,price,pricing_type,image_url"
        )
        .eq("active", true)
        .order("created_at", { ascending: false });

      if (!mounted) return;

      if (error) {
        console.error("Load products error:", error);
        setError("دریافت محصولات با مشکل مواجه شد. لطفاً دوباره تلاش کن.");
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(
    () => [
      "همه محصولات",
      ...Array.from(
        new Set(
          products
            .map((product) => product.category)
            .filter((category): category is string =>
              Boolean(category?.trim())
            )
        )
      ),
    ],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return products.filter((product) => {
      const categoryMatch =
        activeCategory === "همه محصولات" ||
        product.category === activeCategory;

      const searchableText = [
        product.name,
        product.description,
        product.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();

      const searchMatch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return categoryMatch && searchMatch;
    });
  }, [products, activeCategory, search]);

  function formatPrice(price: number | null) {
    if (price === null) return "استعلام قیمت";

    return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
  }

  return (
    <main className="products-page">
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
            onChange={(event) => setSearch(event.target.value)}
            placeholder="دنبال چی می‌گردی؟"
            aria-label="جست‌وجوی محصولات"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-sm text-gray-400 hover:text-white"
            >
              پاک کردن
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-400 hover:text-cyan-400"
          >
            <ShoppingBag size={18} />
            سبد خرید
          </Link>

          <Link
            href="/account/orders"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-400 hover:text-cyan-400"
          >
            سفارش‌های من
            <ArrowLeft size={17} />
          </Link>
        </div>
      </section>

      <section className="products-content">
        <div className="products-section-title">
          <div>
            <span>EXPLORE STORE</span>
            <h2>فروشگاه محصولات</h2>
          </div>

          <div className="products-count">
            {loading
              ? "در حال بارگذاری"
              : `${new Intl.NumberFormat("fa-IR").format(
                  filteredProducts.length
                )} محصول`}
          </div>
        </div>

        {!loading && !error && categories.length > 1 && (
          <div className="products-categories">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={activeCategory === category ? "active" : ""}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="products-empty">
            در حال دریافت محصولات...
          </div>
        ) : error ? (
          <div className="products-empty">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-cyan-500 px-5 py-2 font-bold text-white"
            >
              تلاش دوباره
            </button>
          </div>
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
                      <span className="product-tag">محصول</span>

                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          loading="lazy"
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
    </main>
  );
}
