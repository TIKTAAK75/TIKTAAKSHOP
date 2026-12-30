import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TIKTAAK SHOP | فروشگاه محصولات دیجیتال",
  description:
    "خرید آسان و سریع انواع محصولات دیجیتال، اشتراک‌ها و خدمات اینترنتی",
  keywords: [
    "فروشگاه دیجیتال",
    "خرید اشتراک",
    "محصولات دیجیتال",
    "TIKTAAK SHOP"
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
