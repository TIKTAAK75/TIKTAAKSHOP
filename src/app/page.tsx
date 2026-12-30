import {
  ArrowLeft,
  ShieldCheck,
  Zap,
  Headphones,
  Wifi,
  CreditCard,
  Download,
  Monitor,
  Search,
  ShoppingBag,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

const categories = [
  {
    title: "خدمات اینترنتی",
    description: "سرویس‌های اینترنتی و ارتباطی",
    icon: Wifi,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "اکانت و اشتراک",
    description: "اشتراک سرویس‌های محبوب",
    icon: Monitor,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "محصولات دانلودی",
    description: "فایل‌ها و محصولات دیجیتال",
    icon: Download,
    color: "bg-cyan-100 text-cyan-600",
  },
  {
    title: "نرم‌افزار و لایسنس",
    description: "ابزارهای کاربردی و تخصصی",
    icon: CreditCard,
    color: "bg-sky-100 text-sky-600",
  },
];

const features = [
  {
    title: "تحویل سریع",
    description: "دریافت محصولات در کوتاه‌ترین زمان",
    icon: Zap,
  },
  {
    title: "خرید مطمئن",
    description: "فرآیند خرید ساده و قابل پیگیری",
    icon: ShieldCheck,
  },
  {
    title: "پشتیبانی",
    description: "همراه شما در تمام مراحل خرید",
    icon: Headphones,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="/" className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <ShoppingBag size={23} />
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-slate-900">
                TIKTAAK <span className="text-blue-600">SHOP</span>
              </div>
              <div className="text-[10px] font-medium text-slate-400">
                DIGITAL STORE
              </div>
            </div>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="/" className="text-blue-600">صفحه اصلی</a>
            <a href="#categories" className="transition hover:text-blue-600">دسته‌بندی‌ها</a>
            <a href="#features" className="transition hover:text-blue-600">مزایای خرید</a>
            <a href="#support" className="transition hover:text-blue-600">پشتیبانی</a>
          </nav>

          <a
            href="#categories"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
          >
            فروشگاه
            <ArrowLeft size={16} />
          </a>
        </div>
      </header>

      <section className="relative px-5 pb-20 pt-16 md:pb-28 md:pt-24">
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-cyan-100/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold text-blue-600 shadow-sm">
              <Sparkles size={15} />
              تجربه‌ای متفاوت از خرید دیجیتال
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.7] text-slate-900 md:text-6xl">
              دنیای دیجیتال،
              <span className="block text-blue-600">
                خریدی آسان‌تر
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-9 text-slate-500 md:text-lg">
              مجموعه‌ای از محصولات و خدمات دیجیتال در یک فروشگاه.
              سریع، ساده و در دسترس؛ هر چیزی که برای دنیای دیجیتال
              نیاز داری.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#categories"
                className="flex items-center gap-3 rounded-2xl bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                مشاهده فروشگاه
                <ArrowLeft size={19} />
              </a>

              <a
                href="#features"
                className="rounded-2xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                چرا تیکتاک؟
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm font-medium text-slate-500">
              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-blue-600" />
                خرید آسان
              </span>
              <span className="flex items-center gap-2">
                <Zap size={18} className="text-blue-600" />
                دسترسی سریع
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute inset-5 rounded-[3rem] bg-blue-600/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2.5rem] border border-blue-100 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 p-8 text-white shadow-2xl shadow-blue-200 md:p-12">
              <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full border border-white/10" />

              <div className="relative">
                <div className="mb-12 flex items-center justify-between">
                  <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs">
                    DIGITAL WORLD
                  </span>
                  <Sparkles size={25} className="text-cyan-200" />
                </div>

                <div className="mb-8 flex justify-center">
                  <div className="flex h-40 w-40 items-center justify-center rounded-[2.5rem] border border-white/20 bg-white/10 shadow-2xl backdrop-blur">
                    <ShoppingBag size={78} strokeWidth={1.3} />
                  </div>
                </div>

                <h2 className="text-center text-3xl font-black">
                  TIKTAAK SHOP
                </h2>
                <p className="mt-3 text-center text-sm text-blue-100">
                  دنیای محصولات دیجیتال در یک جا
                </p>

                <div className="mt-10 grid grid-cols-3 gap-3">
                  {["سریع", "آسان", "مطمئن"].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-white/10 bg-white/10 py-3 text-center text-sm font-bold backdrop-blur"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-y border-slate-100 bg-white px-5 py-12">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Icon size={25} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="categories" className="px-5 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <span className="text-sm font-bold text-blue-600">
                EXPLORE STORE
              </span>
              <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
                دسته‌بندی محصولات
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                محصول مورد نظرت رو از میان دسته‌بندی‌ها پیدا کن.
              </p>
            </div>
            <Search size={28} className="hidden text-blue-600 md:block" />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <a
                  key={category.title}
                  href="#support"
                  className="group rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className={`mb-7 flex h-16 w-16 items-center justify-center rounded-2xl ${category.color}`}>
                    <Icon size={29} />
                  </div>

                  <h3 className="text-lg font-black text-slate-900">
                    {category.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {category.description}
                  </p>

                  <div className="mt-7 flex items-center justify-between text-sm font-bold text-blue-600">
                    <span>مشاهده محصولات</span>
                    <ChevronLeft size={19} className="transition group-hover:-translate-x-1" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section id="support" className="px-5 pb-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 rounded-[2rem] bg-slate-900 px-8 py-12 text-center text-white md:flex-row md:px-14 md:text-right">
          <div>
            <h2 className="text-2xl font-black md:text-3xl">
              سوالی داری؟ ما کنارت هستیم.
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              برای راهنمایی خرید و دریافت پشتیبانی با ما در ارتباط باش.
            </p>
          </div>

          <a
            href="https://t.me/noobvppn_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white transition hover:bg-blue-500"
          >
            ارتباط با پشتیبانی
            <ArrowLeft size={18} />
          </a>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-white px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center md:flex-row">
          <span className="font-black text-slate-900">
            TIKTAAK <span className="text-blue-600">SHOP</span>
          </span>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} TIKTAAK SHOP - تمامی حقوق محفوظ است.
          </p>
        </div>
      </footer>
    </main>
  );
}
