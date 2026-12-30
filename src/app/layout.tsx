
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "TIKTAAK SHOP | فروشگاه محصولات دیجیتال",
  description:
    "خرید آسان و سریع انواع محصولات دیجیتال، اشتراک‌ها و خدمات اینترنتی",
  keywords: [
    "فروشگاه دیجیتال",
    "خرید اشتراک",
    "محصولات دیجیتال",
    "TIKTAAK SHOP",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#080b14] text-white">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080b14]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-black tracking-tight"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-lg text-white shadow-lg shadow-blue-500/20">
                T
              </span>
              <span>
                TIKTAAK
                <span className="text-cyan-400"> SHOP</span>
              </span>
            </Link>

            <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium text-gray-300">
              <Link
                href="/"
                className="transition hover:text-cyan-400"
              >
                خانه
              </Link>

              <Link
                href="/products"
                className="transition hover:text-cyan-400"
              >
                محصولات
              </Link>

              <Link
                href="/cart"
                className="transition hover:text-cyan-400"
              >
                سبد خرید
              </Link>

              <Link
                href="/account/orders"
                className="transition hover:text-cyan-400"
              >
                سفارش‌های من
              </Link>

              <Link
                href="/account"
                className="transition hover:text-cyan-400"
              >
                حساب کاربری
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-bold text-white transition hover:border-cyan-400 hover:text-cyan-400"
              >
                ورود
              </Link>

              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-l from-cyan-500 to-blue-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:opacity-90"
              >
                ثبت‌نام
              </Link>
            </div>
          </div>
        </header>

        <main className="min-h-[70vh]">{children}</main>

        <footer className="mt-16 border-t border-white/10 bg-[#060810]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-center sm:flex-row sm:text-right">
            <p className="font-black text-white">
              TIKTAAK <span className="text-cyan-400">SHOP</span>
            </p>
            <p className="text-xs text-gray-500">
              فروشگاه محصولات و خدمات دیجیتال
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
