
'use client';

import { extractItems, type CollectionResponse } from "@/lib/collection";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  Loader2,
  ChevronRight,
  ShoppingBag,
  AlertCircle,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  RotateCw,
  Search,
  ReceiptText,
  CalendarDays,
  MapPin,
  ArrowUpRight,
  Sparkles,
  PackageCheck,
  CircleDollarSign,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import OrdersWelcomeModal from '../components/OrdersWelcomeModal';
/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface OrderRow {
  id: number;
  orderNumber: string;
  total: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string;
  fulfilledAt?: string;
  deliveredAt?: string;
  itemCount: number;
  firstItemName?: string;
  thumbnailUrl?: string;
  shippingCity?: string;
  shippingCountry?: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatCurrency = (amount: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: currency || 'GBP',
  }).format(amount);

const formatDate = (iso?: string) => {
  if (!iso) return '';

  const date = new Date(iso);

  return isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
};

const STATUS_META: Record<
  string,
  {
    label: string;
    description: string;
    style: string;
    icon: typeof Clock;
  }
> = {
  PENDING_PAYMENT: {
    label: 'Awaiting payment',
    description: 'Payment is still pending',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Clock,
  },
  PAID: {
    label: 'Paid',
    description: 'Payment confirmed',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,
  },
  FULFILLED: {
    label: 'Shipped',
    description: 'Your order is on its way',
    style: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: Truck,
  },
  DELIVERED: {
    label: 'Delivered',
    description: 'Order successfully delivered',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: PackageCheck,
  },
  CANCELLED: {
    label: 'Cancelled',
    description: 'This order was cancelled',
    style: 'bg-red-50 text-red-800 border-red-200',
    icon: XCircle,
  },
  REFUNDED: {
    label: 'Refunded',
    description: 'Payment has been refunded',
    style: 'bg-stone-100 text-stone-700 border-stone-200',
    icon: CircleDollarSign,
  },
};

const FILTERS = [
  { value: '', label: 'All orders' },
  { value: 'PENDING_PAYMENT', label: 'Awaiting payment' },
  { value: 'PAID', label: 'Paid' },
  { value: 'FULFILLED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
];

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;
  if (url.startsWith('/api/uploads/')) return url;

  if (url.startsWith('http://') || url.startsWith('https://')) {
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

  return '';
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function OrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  /* -------------------------------------------------------------- */
  /* Authentication                                                  */
  /* -------------------------------------------------------------- */

  useEffect(() => {
    const pending = window.requestAnimationFrame(() => {
      const token =
        localStorage.getItem('authToken') ||
        localStorage.getItem('adminToken');

      const authenticated = Boolean(token);

      setIsAuthenticated(authenticated);

      if (!authenticated) {
        setAuthModalOpen(true);
      }

      setMounted(true);
    });
    return () => window.cancelAnimationFrame(pending);
  }, []);

  /* -------------------------------------------------------------- */
  /* Load orders                                                     */
  /* -------------------------------------------------------------- */

  const loadOrders = useCallback(async () => {
    const token =
      localStorage.getItem('authToken') ||
      localStorage.getItem('adminToken');

    if (!token) {
      setIsAuthenticated(false);
      setAuthModalOpen(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const qs = statusFilter
        ? `?status=${encodeURIComponent(statusFilter)}`
        : '';

      const res = await fetch(`/api/auth/marketplace/orders${qs}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));

        throw new Error(
          errJson.error || `Failed to load orders (${res.status})`
        );
      }

      const json = await res.json();
      const collection: CollectionResponse<Omit<OrderRow, "total"> & { total?: number | string; items?: unknown[] }> = json;
      const raw = extractItems(collection);

      setOrders(
        raw.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          total: Number(o.total ?? 0),
          currency: o.currency ?? 'GBP',
          status: o.status ?? 'PENDING_PAYMENT',
          createdAt: o.createdAt ?? '',
          paidAt: o.paidAt,
          fulfilledAt: o.fulfilledAt,
          deliveredAt: o.deliveredAt,
          itemCount:
            o.itemCount ??
            (Array.isArray(o.items) ? o.items.length : 0),
          firstItemName: o.firstItemName,
          thumbnailUrl: proxyImageUrl(o.thumbnailUrl),
          shippingCity: o.shippingCity,
          shippingCountry: o.shippingCountry,
        }))
      );
    } catch (err) {
      console.error('[orders] load failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (!mounted || !isAuthenticated) return;

    const pending = window.setTimeout(loadOrders, 0);
    return () => window.clearTimeout(pending);
  }, [mounted, isAuthenticated, loadOrders]);

  /* -------------------------------------------------------------- */
  /* Loading screen                                                  */
  /* -------------------------------------------------------------- */

  if (!mounted) {
    return (
      <>
        <Header />

        <main className="flex min-h-[75vh] items-center justify-center bg-[#F8F6F2]">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-[3px] border-[#E8DED1]" />
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-[#A16D3C]" />
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="relative min-h-screen overflow-hidden bg-[#F8F6F2] px-4 py-10 sm:px-6 lg:py-14">

        {/* Background decoration */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-48 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#D9B991]/15 blur-[120px]" />

          <div className="absolute right-[-180px] top-[500px] h-[400px] w-[400px] rounded-full bg-[#E8DED1]/40 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-6xl">

          {/* Back navigation */}
          <Link
            href="/marketplace"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#88796D] transition-colors hover:text-[#211812]"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue shopping
          </Link>

          {/* Page heading */}
          <section className="mb-9 flex flex-col justify-between gap-6 border-b border-[#E8DED1] pb-9 sm:flex-row sm:items-end">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-px w-7 bg-[#A16D3C]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A16D3C]">
                  Your shopping activity
                </span>
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-tight text-[#211812] sm:text-5xl">
                My orders<span className="text-[#A16D3C]">.</span>
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-7 text-[#88796D] sm:text-base">
                Every purchase, all in one place. Keep track of your
                orders and follow their journey.
              </p>
            </div>

            {isAuthenticated && (
              <div className="flex items-center gap-3">
                <div className="flex h-12 min-w-12 items-center justify-center rounded-2xl border border-[#E8DED1] bg-white px-3">
                  <span className="font-display text-xl font-semibold text-[#211812]">
                    {orders.length}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#211812]">
                    {orders.length === 1 ? 'Order' : 'Orders'}
                  </p>

                  <p className="mt-0.5 text-xs text-[#9A8C80]">
                    In your history
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Authenticated content */}
          {isAuthenticated && (
            <>
              {/* Filters */}
              <section className="mb-7 rounded-2xl border border-[#E8DED1] bg-white p-3 shadow-[0_8px_30px_-25px_rgba(33,24,18,0.2)] sm:p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                    {FILTERS.map((filter) => (
                      <button
                        key={filter.value}
                        type="button"
                        onClick={() => setStatusFilter(filter.value)}
                        className={`whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                          statusFilter === filter.value
                            ? 'border-[#211812] bg-[#211812] text-white shadow-md shadow-[#211812]/10'
                            : 'border-transparent bg-[#F8F6F2] text-[#88796D] hover:border-[#E8DED1] hover:bg-white hover:text-[#211812]'
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={loadOrders}
                    disabled={loading}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E8DED1] bg-white px-4 py-2.5 text-xs font-semibold text-[#514237] transition-all hover:border-[#A16D3C] hover:text-[#A16D3C] disabled:opacity-50"
                  >
                    <RotateCw
                      className={`h-3.5 w-3.5 ${
                        loading ? 'animate-spin' : ''
                      }`}
                    />
                    Refresh orders
                  </button>
                </div>
              </section>

              {/* Loading */}
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-32 animate-pulse rounded-[22px] border border-[#E8DED1] bg-white"
                    />
                  ))}
                </div>
              ) : error ? (
                /* Error */
                <div className="rounded-[26px] border border-[#E8DED1] bg-white px-6 py-20 text-center shadow-sm">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                  </div>

                  <h2 className="font-display text-2xl font-semibold text-[#211812]">
                    We couldn&apos;t load your orders.
                  </h2>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#88796D]">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={loadOrders}
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#211812] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#A16D3C]"
                  >
                    <RotateCw className="h-4 w-4" />
                    Try again
                  </button>
                </div>
              ) : orders.length === 0 ? (
                /* Empty state */
                <div className="overflow-hidden rounded-[28px] border border-[#E8DED1] bg-white shadow-[0_20px_70px_-35px_rgba(33,24,18,0.18)]">
                  <div className="relative px-6 py-20 text-center sm:px-12 sm:py-24">
                    <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-[#D9B991]/15 blur-3xl" />

                    <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#E8DED1] bg-[#F8F6F2]">
                      <ShoppingBag className="h-10 w-10 text-[#BDA58B]" />

                      <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-[#A16D3C] text-white">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#A16D3C]">
                      Your shopping journey begins
                    </p>

                    <h2 className="font-display text-2xl font-semibold text-[#211812] sm:text-3xl">
                      {statusFilter
                        ? 'No orders found in this category.'
                        : 'Nothing here just yet.'}
                    </h2>

                    <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#88796D]">
                      {statusFilter
                        ? 'Try another status filter to see your other purchases.'
                        : 'When you purchase products from our marketplace, your orders will appear here.'}
                    </p>

                    <Link
                      href="/marketplace"
                      className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#211812] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#211812]/10 transition-all hover:-translate-y-0.5 hover:bg-[#A16D3C]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Explore marketplace
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                /* Order list */
                <div className="space-y-4">
                  {orders.map((order) => {
                    const meta =
                      STATUS_META[order.status] ??
                      STATUS_META.PENDING_PAYMENT;

                    const Icon = meta.icon;

                    return (
                      <Link
                        key={order.id}
                        href={`/orders/${order.orderNumber}`}
                        className="group block overflow-hidden rounded-[22px] border border-[#E8DED1] bg-white shadow-[0_8px_35px_-25px_rgba(33,24,18,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D9B991] hover:shadow-[0_24px_50px_-30px_rgba(33,24,18,0.3)]"
                      >
                        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">

                          {/* Thumbnail */}
                          <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F0EBE5] sm:h-24 sm:w-24">
                            {order.thumbnailUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={order.thumbnailUrl}
                                alt={order.firstItemName || 'Order item'}
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <Package className="h-8 w-8 text-[#BDA58B]" />
                              </div>
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-[#211812]/15 to-transparent" />
                          </div>

                          {/* Details */}
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-medium text-[#9A8C80]">
                                {order.orderNumber}
                              </span>

                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${meta.style}`}
                              >
                                <Icon className="h-3 w-3" />
                                {meta.label}
                              </span>
                            </div>

                            <h3 className="truncate font-display text-lg font-semibold text-[#211812] transition-colors group-hover:text-[#A16D3C]">
                              {order.firstItemName ||
                                `${order.itemCount} ${
                                  order.itemCount === 1 ? 'item' : 'items'
                                }`}
                            </h3>

                            {order.firstItemName && order.itemCount > 1 && (
                              <p className="mt-1 text-xs text-[#88796D]">
                                + {order.itemCount - 1} more{' '}
                                {order.itemCount - 1 === 1 ? 'item' : 'items'}
                              </p>
                            )}

                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#9A8C80]">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5" />
                                {formatDate(order.createdAt)}
                              </span>

                              {order.shippingCity && (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5" />
                                  {order.shippingCity}
                                  {order.shippingCountry
                                    ? `, ${order.shippingCountry}`
                                    : ''}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Total */}
                          <div className="flex items-center justify-between gap-4 border-t border-[#F0EBE5] pt-4 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                            <div className="sm:text-right">
                              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#9A8C80]">
                                Order total
                              </p>

                              <p className="mt-1 font-display text-xl font-semibold text-[#211812]">
                                {formatCurrency(order.total, order.currency)}
                              </p>

                              {order.paidAt && (
                                <p className="mt-1 text-[10px] text-emerald-700">
                                  Paid {formatDate(order.paidAt)}
                                </p>
                              )}
                            </div>

                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DED1] text-[#88796D] transition-all group-hover:border-[#211812] group-hover:bg-[#211812] group-hover:text-white">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>
                        </div>

                        {/* Bottom status information */}
                        <div className="flex items-center justify-between border-t border-[#F0EBE5] bg-[#FCFBF9] px-5 py-3 sm:px-6">
                          <span className="text-[10px] text-[#88796D]">
                            {meta.description}
                          </span>

                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#A16D3C] transition-all group-hover:gap-2.5">
                            View order details
                            <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Bottom discovery banner */}
              {!loading && !error && orders.length > 0 && (
                <section className="mt-12 overflow-hidden rounded-[24px] bg-[#211812] px-7 py-9 sm:flex sm:items-center sm:justify-between sm:px-10">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9B991]">
                      Discover something new
                    </p>

                    <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                      A little more beauty awaits.
                    </h2>

                    <p className="mt-2 text-sm text-white/55">
                      Explore products from our marketplace.
                    </p>
                  </div>

                  <Link
                    href="/marketplace"
                    className="mt-6 inline-flex items-center justify-center gap-3 rounded-xl bg-[#D9B991] px-6 py-3.5 text-sm font-semibold text-[#211812] transition-all hover:bg-white sm:mt-0"
                  >
                    Browse marketplace
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </section>
              )}
            </>
          )}
        </div>
      </main>

      {/* Authentication popup */}
      <OrdersWelcomeModal
  isOpen={authModalOpen}
  onClose={() => {
    setAuthModalOpen(false);
    router.push('/');
  }}
/>
       

      <Footer />
    </>
  );
}
