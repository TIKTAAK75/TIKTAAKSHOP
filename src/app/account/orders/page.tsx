
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  Package,
  Clock,
  CreditCard,
  Copy,
  Check,
  KeyRound,
  Truck,
  Upload,
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";

type OrderItem = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type Delivery = {
  id: string;
  order_id: string;
  product_id: string;
  delivery_type: "automatic" | "manual";
  delivery_content: string;
  quantity: number;
  created_at: string;
};

type Order = {
  id: string;
  created_at: string;
  total_amount: number;
  payment_status: string;
  order_status: string;
  items: OrderItem[];
  customer_note: string | null;
  deliveries: Delivery[];
  receipt_path?: string | null;
};

function paymentLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "در انتظار پرداخت",
    paid: "پرداخت‌شده",
    failed: "پرداخت ناموفق",
    refunded: "مستردشده",
  };

  return labels[status] || "نامشخص";
}

function orderLabel(status: string) {
  const labels: Record<string, string> = {
    new: "ثبت‌شده",
    processing: "در حال پردازش",
    completed: "تکمیل‌شده",
    cancelled: "لغوشده",
  };

  return labels[status] || "نامشخص";
}

function paymentColor(status: string) {
  if (status === "paid") return "text-green-400 bg-green-500/10";
  if (status === "failed") return "text-red-400 bg-red-500/10";
  if (status === "refunded") return "text-amber-400 bg-amber-500/10";
  return "text-yellow-400 bg-yellow-500/10";
}

function orderColor(status: string) {
  if (status === "completed") return "text-green-400";
  if (status === "cancelled") return "text-red-400";
  if (status === "processing") return "text-blue-400";
  return "text-yellow-400";
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | null>
  >({});

  const [receiptMessages, setReceiptMessages] = useState<
    Record<string, string>
  >({});

  const [uploadingId, setUploadingId] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch("/api/orders", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          setError(result.message || "دریافت سفارش‌ها ناموفق بود.");
          return;
        }

        setOrders(
          (result.orders || []).map((order: Order) => ({
            ...order,
            deliveries: order.deliveries || [],
          }))
        );
      } catch {
        setError("ارتباط با سرور برقرار نشد.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  async function copyDelivery(delivery: Delivery) {
    try {
      await navigator.clipboard.writeText(delivery.delivery_content);
      setCopiedId(delivery.id);

      window.setTimeout(() => {
        setCopiedId((current) =>
          current === delivery.id ? "" : current
        );
      }, 2000);
    } catch {
      setError("کپی انجام نشد. لطفاً متن را دستی کپی کنید.");
    }
  }

  function selectReceipt(orderId: string, file: File | null) {
    setReceiptMessages((current) => ({
      ...current,
      [orderId]: "",
    }));

    if (!file) {
      setSelectedFiles((current) => ({
        ...current,
        [orderId]: null,
      }));
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setReceiptMessages((current) => ({
        ...current,
        [orderId]: "فقط تصاویر JPG، PNG و WebP قابل قبول هستند.",
      }));
      return;
    }

    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setReceiptMessages((current) => ({
        ...current,
        [orderId]: "حجم تصویر باید حداکثر ۵ مگابایت باشد.",
      }));
      return;
    }

    setSelectedFiles((current) => ({
      ...current,
      [orderId]: file,
    }));
  }

  async function uploadReceipt(orderId: string) {
    const file = selectedFiles[orderId];

    if (!file) {
      setReceiptMessages((current) => ({
        ...current,
        [orderId]: "ابتدا تصویر رسید را انتخاب کنید.",
      }));
      return;
    }

    setUploadingId(orderId);

    setReceiptMessages((current) => ({
      ...current,
      [orderId]: "",
    }));

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error("نشست کاربری منقضی شده است. دوباره وارد شوید.");
      }

      const formData = new FormData();
      formData.append("order_id", orderId);
      formData.append("receipt", file);

      const response = await fetch("/api/orders/receipt", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "ارسال رسید ناموفق بود."
        );
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? {
                ...order,
                receipt_path: "uploaded",
              }
            : order
        )
      );

      setSelectedFiles((current) => ({
        ...current,
        [orderId]: null,
      }));

      setReceiptMessages((current) => ({
        ...current,
        [orderId]: "رسید شما با موفقیت ارسال شد و منتظر بررسی مدیریت است.",
      }));
    } catch (err) {
      setReceiptMessages((current) => ({
        ...current,
        [orderId]:
          err instanceof Error
            ? err.message
            : "خطای غیرمنتظره در ارسال رسید.",
      }));
    } finally {
      setUploadingId("");
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-950 px-4 py-10 text-white"
    >
      <div className="mx-auto max-w-4xl">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowRight size={17} />
          بازگشت به حساب کاربری
        </Link>

        <div className="mt-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
            <Package size={28} />
          </div>

          <h1 className="mt-5 text-3xl font-black">
            سفارش‌های من
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            وضعیت سفارش‌ها، ارسال رسید و اطلاعات تحویل خود را مشاهده کنید.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center text-slate-400">
            در حال دریافت سفارش‌ها...
          </div>
        ) : error ? (
          <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-300">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <Package
              size={48}
              className="mx-auto text-slate-500"
            />

            <h2 className="mt-5 text-xl font-bold">
              هنوز سفارشی ثبت نکرده‌اید
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              بعد از ثبت سفارش، اطلاعات آن در این قسمت نمایش داده می‌شود.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold hover:bg-blue-500"
            >
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {orders.map((order) => {
              const orderDeliveries = order.deliveries || [];

              return (
                <article
                  key={order.id}
                  className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        شماره سفارش
                      </p>
                      <p className="mt-2 break-all text-sm font-bold">
                        {order.id}
                      </p>
                    </div>

                    <div className="text-left">
                      <p className="text-xs text-slate-500">
                        تاریخ ثبت
                      </p>
                      <p className="mt-2 text-sm">
                        {new Date(order.created_at).toLocaleDateString("fa-IR")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <span
                      className={`rounded-full px-3 py-2 text-xs font-bold ${paymentColor(order.payment_status)}`}
                    >
                      <CreditCard size={13} className="ml-1 inline" />
                      {paymentLabel(order.payment_status)}
                    </span>

                    <span
                      className={`rounded-full bg-white/5 px-3 py-2 text-xs font-bold ${orderColor(order.order_status)}`}
                    >
                      <Clock size={13} className="ml-1 inline" />
                      {orderLabel(order.order_status)}
                    </span>
                  </div>

                  {order.payment_status === "pending" && (
                    <div className="mt-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/[0.05] p-4 sm:p-5">
                      <div className="flex items-center gap-2">
                        <CreditCard size={20} className="text-yellow-400" />
                        <h3 className="font-bold text-yellow-300">
                          ارسال رسید پرداخت
                        </h3>
                      </div>

                      <p className="mt-3 text-sm leading-7 text-slate-400">
                        پس از واریز وجه، تصویر رسید پرداخت را انتخاب و ارسال کنید.
                        رسید شما به‌صورت خصوصی ذخیره می‌شود و توسط مدیریت بررسی خواهد شد.
                      </p>

                      {order.receipt_path && (
                        <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-500/10 p-3 text-sm text-green-300">
                          <CheckCircle2 size={18} />
                          رسید قبلی ارسال شده است. در صورت نیاز می‌توانید رسید جدید بفرستید.
                        </div>
                      )}

                      <label className="mt-5 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 bg-slate-950/60 p-6 text-center transition hover:border-cyan-400">
                        <ImageIcon size={30} className="text-cyan-400" />

                        <span className="text-sm font-bold">
                          انتخاب تصویر رسید
                        </span>

                        <span className="text-xs text-slate-500">
                          JPG، PNG یا WebP - حداکثر ۵ مگابایت
                        </span>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          disabled={uploadingId === order.id}
                          onChange={(e) =>
                            selectReceipt(
                              order.id,
                              e.target.files?.[0] || null
                            )
                          }
                        />
                      </label>

                      {selectedFiles[order.id] && (
                        <div className="mt-3 rounded-lg bg-white/[0.04] p-3 text-xs text-slate-300">
                          فایل انتخاب‌شده: {selectedFiles[order.id]?.name}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => uploadReceipt(order.id)}
                        disabled={
                          uploadingId === order.id ||
                          !selectedFiles[order.id]
                        }
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 font-bold transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {uploadingId === order.id ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            در حال ارسال رسید...
                          </>
                        ) : (
                          <>
                            <Upload size={18} />
                            ارسال رسید پرداخت
                          </>
                        )}
                      </button>

                      {receiptMessages[order.id] && (
                        <p className="mt-4 rounded-lg bg-white/[0.04] p-3 text-sm leading-7 text-cyan-200">
                          {receiptMessages[order.id]}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <h3 className="mb-4 text-sm font-bold">
                      محصولات سفارش
                    </h3>

                    <div className="space-y-3">
                      {(order.items || []).map((item, index) => (
                        <div
                          key={`${item.product_id}-${index}`}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="text-slate-300">
                            {item.name} × {item.quantity}
                          </span>

                          <span className="shrink-0 text-slate-400">
                            {Number(item.line_total).toLocaleString("fa-IR")} تومان
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.payment_status === "paid" && (
                    <div className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.06] p-4 sm:p-5">
                      <div className="flex items-center gap-2">
                        <KeyRound size={19} className="text-cyan-400" />
                        <h3 className="font-bold text-cyan-300">
                          اطلاعات تحویل سفارش
                        </h3>
                      </div>

                      {orderDeliveries.length === 0 ? (
                        <div className="mt-4 flex items-start gap-3 text-sm leading-7 text-slate-400">
                          <Truck size={19} className="mt-1 shrink-0" />
                          پرداخت ثبت شده است؛ اطلاعات تحویل هنوز آماده نشده یا نیازمند بررسی مدیر است.
                        </div>
                      ) : (
                        <div className="mt-5 space-y-4">
                          {orderDeliveries.map((delivery, index) => (
                            <div
                              key={delivery.id}
                              className="rounded-xl border border-white/10 bg-slate-950/70 p-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-300">
                                  تحویل شماره {(index + 1).toLocaleString("fa-IR")}
                                </span>

                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-cyan-300">
                                    {delivery.delivery_type === "automatic"
                                      ? "تحویل خودکار"
                                      : "تحویل دستی"}
                                  </span>

                                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-300">
                                    {(Number(delivery.quantity) || 1).toLocaleString("fa-IR")} عدد
                                  </span>
                                </div>
                              </div>

                              <pre
                                dir="auto"
                                className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-black/30 p-3 text-sm leading-7 text-green-300"
                              >
                                {delivery.delivery_content}
                              </pre>

                              <button
                                type="button"
                                onClick={() => copyDelivery(delivery)}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-500/15 px-4 py-2 text-sm font-bold text-cyan-300 transition hover:bg-cyan-500/25"
                              >
                                {copiedId === delivery.id ? (
                                  <>
                                    <Check size={16} />
                                    کپی شد
                                  </>
                                ) : (
                                  <>
                                    <Copy size={16} />
                                    کپی اطلاعات
                                  </>
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {order.customer_note && (
                    <div className="mt-5 rounded-xl bg-white/[0.03] p-4 text-sm leading-7 text-slate-400">
                      توضیحات: {order.customer_note}
                    </div>
                  )}

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-sm text-slate-400">
                      مبلغ کل
                    </span>

                    <strong className="text-lg text-blue-400">
                      {Number(order.total_amount).toLocaleString("fa-IR")} تومان
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
