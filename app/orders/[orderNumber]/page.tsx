
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Package,
  CheckCircle2,
  Clock3,
  Truck,
  XCircle,
  MapPin,
  AlertCircle,
  CreditCard,
  ShoppingBag,
  ShieldCheck,
  ExternalLink,
  CalendarDays,
  Receipt,
  Sparkles,
  RefreshCw,
  ChevronRight,
} from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import OrdersWelcomeModal from "../../components/OrdersWelcomeModal";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface OrderItem {
  productId: string;
  productName: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface OrderDetail {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  fulfilledAt: string | null;
  deliveredAt?: string | null;
  paymentReference: string | null;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  shippingNotes?: string;
  items: OrderItem[];
  trackingNumber?: string | null;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const formatCurrency = (amount: number, currency = "GBP") =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency || "GBP",
  }).format(amount);

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";

  const date = new Date(iso);

  return isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;
  if (url.startsWith("/api/uploads/")) return url;

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  const prefixed = url.match(
    /(?:products|suppliers)\/([^/]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (prefixed) {
    return `/api/uploads/${prefixed[1]}/${prefixed[2]}`;
  }

  const bare = url.match(
    /^\/([^/]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (bare) {
    return `/api/uploads/${bare[1]}/${bare[2]}`;
  }

  return "";
};

function trackingUrl(
  trackingNumber: string | null | undefined
): string | null {
  if (!trackingNumber) return null;

  const tracking = trackingNumber.toUpperCase().trim();

  if (/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(tracking)) {
    return `https://www.royalmail.com/track-your-item#/tracking-results/${tracking}`;
  }

  if (/^\d{14}$/.test(tracking)) {
    return `https://track.dpd.co.uk/parcels/${tracking}`;
  }

  if (/^\d{16}$/.test(tracking)) {
    return `https://www.evri.com/track/parcel/${tracking}`;
  }

  if (/^1Z[A-Z0-9]{16}$/.test(tracking)) {
    return `https://www.ups.com/track?tracknum=${tracking}`;
  }

  if (/^\d{12}$/.test(tracking)) {
    return `https://www.fedex.com/fedextrack/?trknbr=${tracking}`;
  }

  return null;
}

function getStatusConfig(status: string) {
  switch (status?.toUpperCase()) {
    case "PENDING_PAYMENT":
      return {
        label: "Awaiting payment",
        description: "Your order is awaiting payment confirmation.",
        icon: Clock3,
        color: "amber",
        className: "bg-amber-50 text-amber-800 border-amber-200",
      };

    case "PAID":
      return {
        label: "Payment confirmed",
        description: "Your payment was successful. Your order is being prepared.",
        icon: CheckCircle2,
        color: "emerald",
        className: "bg-emerald-50 text-emerald-800 border-emerald-200",
      };

    case "FULFILLED":
      return {
        label: "On its way",
        description: "Your order has been dispatched and is on its way.",
        icon: Truck,
        color: "blue",
        className: "bg-blue-50 text-blue-800 border-blue-200",
      };

    case "DELIVERED":
      return {
        label: "Delivered",
        description: "Your order has been successfully delivered.",
        icon: CheckCircle2,
        color: "emerald",
        className: "bg-emerald-50 text-emerald-800 border-emerald-200",
      };

    case "CANCELLED":
      return {
        label: "Cancelled",
        description: "This order has been cancelled.",
        icon: XCircle,
        color: "red",
        className: "bg-red-50 text-red-800 border-red-200",
      };

    case "REFUNDED":
      return {
        label: "Refunded",
        description: "A refund has been processed for this order.",
        icon: RefreshCw,
        color: "red",
        className: "bg-red-50 text-red-800 border-red-200",
      };

    default:
      return {
        label: status || "Processing",
        description: "Your order is being processed.",
        icon: Package,
        color: "stone",
        className: "bg-stone-100 text-stone-700 border-stone-200",
      };
  }
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();

  const orderNumber = params?.orderNumber as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);

  /* ------------------------------------------------------------------------ */
  /* Load order                                                               */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (!orderNumber) return;

    let cancelled = false;

    const loadOrder = async () => {
      setLoading(true);
      setError(null);

      try {
        const token =
          localStorage.getItem("authToken") ||
          localStorage.getItem("adminToken");

        if (!token) {
          setAuthModalOpen(true);
          return;
        }

        const res = await fetch(
          `/api/auth/marketplace/orders/${encodeURIComponent(orderNumber)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Order not found");
        }

        const data = await res.json();

        if (!cancelled) {
          setOrder(data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load order"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  /* ------------------------------------------------------------------------ */
  /* Confirm receipt                                                          */
  /* ------------------------------------------------------------------------ */

  const handleConfirmReceived = async () => {
    if (!order || confirming) return;

    setConfirming(true);
    setConfirmError(null);

    try {
      const token =
        localStorage.getItem("authToken") ||
        localStorage.getItem("adminToken");

      if (!token) {
        setAuthModalOpen(true);
        return;
      }

      const res = await fetch(
        `/api/auth/marketplace/orders/${encodeURIComponent(
          order.orderNumber
        )}/confirm-received`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));

        throw new Error(
          data.error || `Failed to confirm receipt (${res.status})`
        );
      }

      const refreshed = await fetch(
        `/api/auth/marketplace/orders/${encodeURIComponent(
          order.orderNumber
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (!refreshed.ok) {
        throw new Error(
          "Receipt was confirmed, but the updated order could not be loaded. Please refresh the page."
        );
      }

      setOrder(await refreshed.json());
    } catch (err: unknown) {
      setConfirmError(
        err instanceof Error
          ? err.message
          : "Could not confirm receipt"
      );
    } finally {
      setConfirming(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Loading state                                                            */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return (
      <>
        <Header />

        <main className="min-h-screen bg-[#F8F6F2] flex items-center justify-center px-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-white border border-[#EAE3D9] flex items-center justify-center mx-auto mb-5 shadow-sm">
              <Loader2 className="w-6 h-6 text-[#A16D3C] animate-spin" />
            </div>

            <p className="font-display text-lg font-semibold text-[#211812]">
              Preparing your order
            </p>

            <p className="text-sm text-[#8B8178] mt-2">
              Please wait while we retrieve your order details.
            </p>
          </div>
        </main>

        <Footer />

        <OrdersWelcomeModal
          isOpen={authModalOpen}
          onClose={() => {
            setAuthModalOpen(false);
            router.push("/");
          }}
        />
      </>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Error state                                                              */
  /* ------------------------------------------------------------------------ */

  if (error || !order) {
    return (
      <>
        <Header />

        <main className="min-h-screen bg-[#F8F6F2] px-5 py-16">
          <div className="max-w-2xl mx-auto">
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#765036] hover:text-[#211812] transition mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to orders
            </Link>

            <div className="bg-white border border-[#EAE3D9] rounded-[28px] px-8 py-16 text-center shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
                <AlertCircle className="w-7 h-7 text-red-500" />
              </div>

              <h1 className="font-display text-2xl font-semibold text-[#211812]">
                We couldn&apos;t find this order
              </h1>

              <p className="text-sm text-[#8B8178] mt-3 max-w-md mx-auto leading-6">
                {error || "The order you're looking for may no longer be available."}
              </p>

              <Link
                href="/orders"
                className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-xl bg-[#211812] text-white text-sm font-semibold hover:bg-[#39291F] transition"
              >
                View all orders
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </main>

        <Footer />

        <OrdersWelcomeModal
          isOpen={authModalOpen}
          onClose={() => {
            setAuthModalOpen(false);
            router.push("/");
          }}
        />
      </>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Derived state                                                            */
  /* ------------------------------------------------------------------------ */

  const status = order.status?.toUpperCase();

  const shipped = !!order.fulfilledAt;

  const delivered =
    status === "DELIVERED" || !!order.deliveredAt;

  const cancelled = status === "CANCELLED";

  const refunded = status === "REFUNDED";

  const courierLink = trackingUrl(order.trackingNumber);

  const canConfirm =
    !delivered && status === "FULFILLED";

  const statusConfig = getStatusConfig(order.status);

  const StatusIcon = statusConfig.icon;

  const progressSteps = [
    {
      label: "Order placed",
      date: order.createdAt,
      complete: true,
      icon: ShoppingBag,
    },
    {
      label: "Payment confirmed",
      date: order.paidAt,
      complete: !!order.paidAt,
      icon: CreditCard,
    },
    {
      label: "Dispatched",
      date: order.fulfilledAt,
      complete: !!order.fulfilledAt,
      icon: Truck,
    },
    {
      label: "Delivered",
      date: order.deliveredAt,
      complete: delivered,
      icon: CheckCircle2,
    },
  ];

  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  /* ------------------------------------------------------------------------ */
  /* Main page                                                                */
  /* ------------------------------------------------------------------------ */

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#F8F6F2]">
        {/* Breadcrumb / top navigation */}
        <div className="border-b border-[#EAE3D9] bg-white">
          <div className="max-w-[1240px] mx-auto px-5 lg:px-8 py-4">
            <div className="flex items-center gap-2 text-xs text-[#9A9086]">
              <Link
                href="/"
                className="hover:text-[#A16D3C] transition"
              >
                Home
              </Link>

              <ChevronRight className="w-3 h-3" />

              <Link
                href="/orders"
                className="hover:text-[#A16D3C] transition"
              >
                My orders
              </Link>

              <ChevronRight className="w-3 h-3" />

              <span className="text-[#211812] font-semibold">
                {order.orderNumber}
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-[1240px] mx-auto px-5 lg:px-8 py-9 lg:py-12">

          {/* Page heading */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-9">
            <div>
              <Link
                href="/orders"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#96704D] hover:text-[#211812] transition mb-5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to orders
              </Link>

              <div className="flex items-center gap-3 mb-3">
                <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#A16D3C]">
                  Order details
                </span>

                <span className="w-8 h-px bg-[#D9B991]" />
              </div>

              <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#211812]">
                Order #{order.orderNumber}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-[#8B8178]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4" />
                  Placed {formatDate(order.createdAt)}
                </span>

                <span className="w-1 h-1 rounded-full bg-[#C9BFB4]" />

                <span>
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold ${statusConfig.className}`}
              >
                <StatusIcon className="w-4 h-4" />
                {statusConfig.label}
              </span>

              <Link
                href="/marketplace"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#211812] text-white text-xs font-semibold hover:bg-[#39291F] transition shadow-sm"
              >
                Continue shopping
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Status hero */}
          <section className="relative overflow-hidden rounded-[28px] bg-[#211812] text-white mb-8">
            <div className="absolute -right-16 -top-28 w-80 h-80 rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-16 w-60 h-60 rounded-full border border-white/10" />
            <div className="absolute right-24 bottom-[-100px] w-64 h-64 rounded-full bg-[#A16D3C]/20 blur-3xl" />

            <div className="relative z-10 p-7 md:p-9 lg:p-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-[#D9B991] text-[10px] uppercase tracking-[0.22em] font-bold mb-4">
                    <Sparkles className="w-3.5 h-3.5" />
                    Your KrownBraids order
                  </div>

                  <h2 className="font-display text-2xl md:text-3xl font-semibold leading-tight">
                    {delivered
                      ? "Your order has arrived."
                      : shipped
                      ? "Something special is on its way."
                      : cancelled
                      ? "This order has been cancelled."
                      : refunded
                      ? "Your refund has been processed."
                      : status === "PENDING_PAYMENT"
                      ? "Your order is awaiting payment."
                      : "We're getting your order ready."}
                  </h2>

                  <p className="text-sm text-white/60 mt-3 leading-6 max-w-lg">
                    {statusConfig.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 lg:pr-5">
                  <div className="w-16 h-16 rounded-2xl border border-white/15 bg-white/[0.07] flex items-center justify-center">
                    <StatusIcon className="w-8 h-8 text-[#D9B991]" />
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-white/40 font-bold">
                      Order total
                    </p>

                    <p className="font-display text-3xl font-semibold mt-1">
                      {formatCurrency(order.total, order.currency)}
                    </p>
                  </div>
                </div>
              </div>

              {shipped && order.trackingNumber && (
                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-white/40 font-bold">
                      Tracking number
                    </p>

                    <p className="font-mono text-sm text-[#D9B991] mt-2">
                      {order.trackingNumber}
                    </p>
                  </div>

                  {courierLink && (
                    <a
                      href={courierLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D9B991] text-[#211812] text-xs font-bold hover:bg-[#E8D1B5] transition"
                    >
                      Track your parcel
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Delivery progress */}
          {!cancelled && !refunded && (
            <section className="bg-white border border-[#EAE3D9] rounded-[26px] p-6 md:p-8 mb-8 shadow-[0_4px_25px_rgba(33,24,18,0.025)]">
              <div className="flex items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                    Order progress
                  </p>

                  <h2 className="font-display text-xl font-semibold text-[#211812] mt-2">
                    From checkout to delivery
                  </h2>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-xs text-[#8B8178]">
                  <ShieldCheck className="w-4 h-4 text-[#A16D3C]" />
                  Order updates
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-y-7 gap-x-4">
                {progressSteps.map((step, index) => {
                  const StepIcon = step.icon;

                  return (
                    <div key={step.label} className="relative">
                      {index < progressSteps.length - 1 && (
                        <div
                          className={`hidden md:block absolute top-5 left-12 right-[-20px] h-px ${
                            step.complete
                              ? "bg-[#A16D3C]"
                              : "bg-[#EAE3D9]"
                          }`}
                        />
                      )}

                      <div className="relative z-10 flex flex-col items-start">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                            step.complete
                              ? "bg-[#211812] border-[#211812] text-[#D9B991]"
                              : "bg-[#F8F6F2] border-[#EAE3D9] text-[#B8ADA1]"
                          }`}
                        >
                          <StepIcon className="w-4 h-4" />
                        </div>

                        <p
                          className={`text-xs font-semibold mt-3 ${
                            step.complete
                              ? "text-[#211812]"
                              : "text-[#A69C91]"
                          }`}
                        >
                          {step.label}
                        </p>

                        <p className="text-[10px] text-[#A69C91] mt-1">
                          {step.complete
                            ? formatDate(step.date)
                            : "Awaiting update"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Confirm receipt */}
          {canConfirm && (
            <section className="relative overflow-hidden bg-[#F1E9DE] border border-[#E4D5C3] rounded-[26px] p-6 md:p-7 mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-white flex items-center justify-center text-[#A16D3C] shadow-sm">
                    <Package className="w-5 h-5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                      Action required
                    </p>

                    <h2 className="font-display text-xl font-semibold text-[#211812] mt-1">
                      Have you received your order?
                    </h2>

                    <p className="text-sm text-[#786A5E] mt-2 max-w-xl leading-6">
                      If your parcel has arrived and everything is in order,
                      confirm receipt to let the supplier know.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleConfirmReceived}
                  disabled={confirming}
                  className="inline-flex shrink-0 items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#211812] text-white text-xs font-bold hover:bg-[#39291F] disabled:opacity-60 transition shadow-sm"
                >
                  {confirming ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      Confirm receipt
                      <CheckCircle2 className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {confirmError && (
                <div className="mt-5 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl p-3">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  {confirmError}
                </div>
              )}
            </section>
          )}

          {/* Main content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Left column */}
            <div className="lg:col-span-8 space-y-6">

              {/* Items */}
              <section className="bg-white border border-[#EAE3D9] rounded-[26px] overflow-hidden shadow-[0_4px_25px_rgba(33,24,18,0.025)]">
                <div className="px-6 md:px-8 py-6 border-b border-[#F0EBE4] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                      Your purchase
                    </p>

                    <h2 className="font-display text-xl font-semibold text-[#211812] mt-1">
                      Order items
                    </h2>
                  </div>

                  <span className="px-3 py-1.5 rounded-full bg-[#F8F6F2] text-[#806E5C] text-[10px] font-bold">
                    {itemCount} {itemCount === 1 ? "ITEM" : "ITEMS"}
                  </span>
                </div>

                <div className="px-6 md:px-8">
                  {order.items.map((item, index) => {
                    const image = proxyImageUrl(item.imageUrl);

                    return (
                      <div
                        key={`${item.productId}-${index}`}
                        className={`py-6 flex items-center gap-4 ${
                          index !== order.items.length - 1
                            ? "border-b border-[#F0EBE4]"
                            : ""
                        }`}
                      >
                        <div className="w-[76px] h-[76px] md:w-[92px] md:h-[92px] shrink-0 rounded-2xl bg-[#F8F6F2] border border-[#F0EBE4] overflow-hidden">
                          {image ? (
                            <img
                              src={image}
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-7 h-7 text-[#C5B9AA]" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-display text-base md:text-lg font-semibold text-[#211812] leading-snug">
                            {item.productName}
                          </p>

                          <p className="text-xs text-[#9A9086] mt-2">
                            Quantity: {item.quantity}
                          </p>

                          <p className="text-xs text-[#9A9086] mt-1">
                            {formatCurrency(item.unitPrice, order.currency)} each
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-[#211812] tabular-nums">
                            {formatCurrency(item.lineTotal, order.currency)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#FBFAF8] px-6 md:px-8 py-4 flex items-center gap-2 text-xs text-[#8B8178]">
                  <ShieldCheck className="w-4 h-4 text-[#A16D3C]" />
                  Your order details are securely associated with your account.
                </div>
              </section>

              {/* Shipping address */}
              <section className="bg-white border border-[#EAE3D9] rounded-[26px] p-6 md:p-8 shadow-[0_4px_25px_rgba(33,24,18,0.025)]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                      Delivery information
                    </p>

                    <h2 className="font-display text-xl font-semibold text-[#211812] mt-1">
                      Shipping address
                    </h2>
                  </div>

                  <div className="w-11 h-11 rounded-xl bg-[#F8F6F2] flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#A16D3C]" />
                  </div>
                </div>

                <div className="bg-[#FBFAF8] rounded-2xl border border-[#F0EBE4] p-5">
                  <p className="text-sm font-semibold text-[#211812]">
                    {order.shippingName}
                  </p>

                  <p className="text-sm text-[#786F66] mt-2 leading-6">
                    {order.shippingAddress}
                    <br />
                    {order.shippingCity}
                    {order.shippingPostalCode
                      ? `, ${order.shippingPostalCode}`
                      : ""}
                    <br />
                    {order.shippingCountry}
                  </p>

                  {order.shippingNotes && (
                    <div className="mt-4 pt-4 border-t border-[#EAE3D9]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#A16D3C]">
                        Delivery instructions
                      </p>

                      <p className="text-sm text-[#786F66] mt-1">
                        {order.shippingNotes}
                      </p>
                    </div>
                  )}
                </div>
              </section>

            </div>

            {/* Right column */}
            <aside className="lg:col-span-4 space-y-6">

              {/* Summary */}
              <section className="bg-white border border-[#EAE3D9] rounded-[26px] p-6 md:p-7 shadow-[0_4px_25px_rgba(33,24,18,0.025)]">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#F8F6F2] flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-[#A16D3C]" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A16D3C]">
                      Payment
                    </p>

                    <h2 className="font-display text-lg font-semibold text-[#211812]">
                      Order summary
                    </h2>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#8B8178]">Subtotal</span>

                    <span className="font-medium text-[#211812] tabular-nums">
                      {formatCurrency(order.subtotal, order.currency)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#8B8178]">Shipping</span>

                    <span className="font-medium text-[#211812] tabular-nums">
                      {formatCurrency(order.shipping, order.currency)}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-dashed border-[#EAE3D9]">
                    <div className="flex justify-between gap-3 items-center">
                      <span className="font-semibold text-[#211812]">
                        Total paid
                      </span>

                      <span className="font-display text-2xl font-semibold text-[#A16D3C] tabular-nums">
                        {formatCurrency(order.total, order.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                {order.paymentReference && (
                  <div className="mt-6 p-4 rounded-xl bg-[#FBFAF8] border border-[#F0EBE4]">
                    <div className="flex items-center gap-2 text-[#A16D3C]">
                      <CreditCard className="w-4 h-4" />

                      <span className="text-[10px] uppercase tracking-wider font-bold">
                        Payment reference
                      </span>
                    </div>

                    <p className="text-xs font-mono text-[#786F66] mt-2 break-all">
                      {order.paymentReference}
                    </p>
                  </div>
                )}

                {order.paidAt && (
                  <div className="flex items-center gap-2 mt-5 text-xs text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Payment confirmed
                  </div>
                )}
              </section>

              {/* Timeline */}
              <section className="bg-white border border-[#EAE3D9] rounded-[26px] p-6 md:p-7 shadow-[0_4px_25px_rgba(33,24,18,0.025)]">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#F8F6F2] flex items-center justify-center">
                    <Clock3 className="w-5 h-5 text-[#A16D3C]" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A16D3C]">
                      Order activity
                    </p>

                    <h2 className="font-display text-lg font-semibold text-[#211812]">
                      Timeline
                    </h2>
                  </div>
                </div>

                <div className="relative space-y-6">
                  {progressSteps
                    .filter((step) => step.complete)
                    .map((step, index, steps) => {
                      const StepIcon = step.icon;

                      return (
                        <div
                          key={step.label}
                          className="relative flex gap-3"
                        >
                          {index !== steps.length - 1 && (
                            <div className="absolute left-[15px] top-8 bottom-[-25px] w-px bg-[#EAE3D9]" />
                          )}

                          <div className="relative z-10 w-8 h-8 shrink-0 rounded-full bg-[#F1E9DE] border border-[#E4D5C3] flex items-center justify-center">
                            <StepIcon className="w-3.5 h-3.5 text-[#A16D3C]" />
                          </div>

                          <div className="pt-0.5">
                            <p className="text-xs font-semibold text-[#211812]">
                              {step.label}
                            </p>

                            <p className="text-[10px] text-[#9A9086] mt-1">
                              {formatDate(step.date)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>

              {/* Help */}
              <section className="relative overflow-hidden rounded-[26px] bg-[#EFE7DC] p-6">
                <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full border border-[#D8C4AC]" />

                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center mb-4">
                    <Sparkles className="w-5 h-5 text-[#A16D3C]" />
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#211812]">
                    Need a little help?
                  </h3>

                  <p className="text-xs text-[#786F66] leading-5 mt-2">
                    Have a question about your order? Our team is here to help.
                  </p>

                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#80552F] mt-5 hover:text-[#211812] transition"
                  >
                    Contact support
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </section>

            </aside>
          </div>

          {/* Bottom navigation */}
          <div className="mt-10 pt-7 border-t border-[#E5DED4] flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#765036] hover:text-[#211812] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to my orders
            </Link>

            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#765036] hover:text-[#211812] transition"
            >
              Explore the marketplace
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
