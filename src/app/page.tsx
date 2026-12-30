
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
} from "lucide-react";

import Link from "next/link";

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
