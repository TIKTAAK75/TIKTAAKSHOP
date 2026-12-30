
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
} from "lucide-react";

import {
  CartItem,
  getCart,
  saveCart,
  removeFromCart,
} from "../../lib/cart";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(getCart());
    setLoaded(true);

    const update = () => setItems(getCart());

    window.addEventListener("cart-updated", update);

    return () => {
      window.removeEventListener("cart-updated", update);
    };
  }, []);

  function changeQuantity(id: string, amount: number) {
    const updated = items
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter((item) => item.quantity > 0);

    setItems(updated);
    saveCart(updated);
  }

  function deleteItem(id: string) {
    removeFromCart(id);
    setItems(getCart());
  }

  function formatPrice(price: number | null) {
    if (price === null) return "استعلام قیمت";

    return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
  }

  const total = items.reduce(
    (sum, item) => sum + (item.price ?? 0) * item.quantity,
    0
  );

  const hasCustomPrice = items.some(
    (item) => item.price === null
  );

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#070b14] text-white flex items-center justify-center">
        در حال بارگذاری سبد خرید...
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#070b14] text-white"
    >
      <header className="border-b border-white/10 bg-[#0b1220]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link
            href="/products"
            className="flex items-center gap-2 text-sm text-gray-300 hover:text-cyan-400"
          >
            <ArrowRight size={18} />
            ادامه خرید
          </Link>

          <Link href="/" className="text-xl font-black">
            TIKTAAK<span className="text-cyan-400"> SHOP</span>
          </Link>

          <ShoppingBag className="text-cyan-400" size={23} />
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="mb-10">
          <span className="text-xs font-bold tracking-widest text-cyan-400">
            YOUR SHOPPING CART
          </span>

          <h1 className="mt-3 text-3xl font-black md:text-4xl">
            سبد خرید شما
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            محصولات انتخاب‌شده رو اینجا مدیریت کن.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-16 text-center">
            <ShoppingCart
              size={55}
              className="mx-auto mb-5 text-cyan-400"
            />

            <h2 className="mb-3 text-xl font-bold">
              سبد خریدت خالیه!
            </h2>

            <p className="mb-7 text-sm text-gray-400">
              هنوز محصولی به سبد خرید اضافه نکردی.
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-7 py-3 font-bold text-black"
            >
              مشاهده محصولات
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#142238]">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ShoppingBag
                        size={35}
                        className="text-cyan-400"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.name}</h3>

                    <p className="mt-2 text-sm text-gray-400">
                      {formatPrice(item.price)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2">
                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          aria-label="افزایش تعداد"
                        >
                          <Plus size={16} />
                        </button>

                        <span className="min-w-5 text-center">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          aria-label="کاهش تعداد"
                        >
                          <Minus size={16} />
                        </button>
                      </div>

                      <button
                        onClick={() => deleteItem(item.id)}
                        className="flex items-center gap-2 text-sm text-red-400"
                      >
                        <Trash2 size={16} />
                        حذف
                      </button>
                    </div>
                  </div>

                  <div className="font-bold text-cyan-300 sm:text-left">
                    {item.price === null
                      ? "استعلام قیمت"
                      : formatPrice(item.price * item.quantity)}
                  </div>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h2 className="mb-6 text-lg font-bold">
                خلاصه سفارش
              </h2>

              <div className="mb-4 flex justify-between text-sm text-gray-400">
                <span>تعداد اقلام</span>
                <span>
                  {new Intl.NumberFormat("fa-IR").format(
                    items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    )
                  )}
                </span>
              </div>

              <div className="mb-5 flex justify-between border-t border-white/10 pt-5">
                <span className="font-bold">مبلغ کل</span>
                <strong className="text-cyan-300">
                  {formatPrice(total)}
                </strong>
              </div>

              {hasCustomPrice && (
                <p className="mb-5 text-xs leading-6 text-amber-300">
                  بعضی محصولات نیاز به استعلام قیمت دارند. مبلغ نهایی پس از بررسی مشخص می‌شود.
                </p>
              )}

              <Link
                href="/checkout"
                className="block w-full rounded-xl bg-cyan-400 py-4 text-center font-black text-black transition hover:bg-cyan-300"
              >
                ادامه و ثبت سفارش
              </Link>

              <p className="mt-4 text-center text-xs text-gray-500">
                پرداخت آنلاین هنوز فعال نشده است.
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
