
"use client";

import { extractItems, type CollectionResponse, type MarketplaceProductResponse } from "@/lib/collection";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  XMarkIcon,
  PlusIcon,
  MinusIcon,
  ArrowLeftIcon,
  ArchiveBoxIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon,
  TrashIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  TruckIcon,
  CreditCardIcon,
  ShoppingCartIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stockQuantity: number;
  imageUrl: string;
  status: string;
  createdAt: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  notes: string;
}

interface CheckoutSession {
  clientSecret: string;
  sessionId: string;
  orderId: number;
  orderNumber: string;
  total: number;
  currency: string;
}

interface AddressOption {
  line_1: string;
  line_2: string;
  post_town: string;
  postcode: string;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest arrivals" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A–Z" },
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";

  if (
    url.startsWith("/api/uploads/") ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  ) {
    return url;
  }

  const suppliersIdx = url.indexOf("/images/suppliers/");

  if (suppliersIdx !== -1) {
    const rest = url.substring(
      suppliersIdx + "/images/suppliers/".length
    );

    const clean = rest.startsWith("products/")
      ? rest.slice("products/".length)
      : rest;

    return `/api/uploads/${clean}`;
  }

  const uploadsProductsIdx = url.indexOf("/uploads/products/");

  if (uploadsProductsIdx !== -1) {
    return `/api/uploads/${url.substring(
      uploadsProductsIdx + "/uploads/products/".length
    )}`;
  }

  if (url.startsWith("/uploads/")) return `/api${url}`;
  if (url.startsWith("uploads/")) return `/api/${url}`;

  const bareMatch = url.match(
    /^\/?([a-zA-Z0-9_-]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (bareMatch) {
    return `/api/uploads/${bareMatch[1]}/${bareMatch[2]}`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return url;
};

/* -------------------------------------------------------------------------- */
/* Postcode lookup                                                            */
/* -------------------------------------------------------------------------- */

function PostcodeLookup({
  postalCode,
  disabled,
  onApply,
}: {
  postalCode: string;
  disabled?: boolean;
  onApply: (patch: {
    address: string;
    city: string;
    postalCode: string;
  }) => void;
}) {
  const [addresses, setAddresses] = useState<AddressOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = async () => {
    const cleaned = postalCode.trim().replace(/\s+/g, "");

    if (!cleaned) {
      setError("Enter a postcode first.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IDEAL_POSTCODES_API_KEY;

    if (!apiKey) {
      setError("Address lookup is unavailable. Please enter your address manually.");
      return;
    }

    setLoading(true);
    setError(null);
    setAddresses([]);

    try {
      const res = await fetch(
        `https://api.ideal-postcodes.co.uk/v1/postcodes/${encodeURIComponent(
          cleaned
        )}?api_key=${apiKey}`
      );

      if (!res.ok) {
        setError("We couldn't find addresses for that postcode.");
        return;
      }

      const json = await res.json();
      const results = json?.result ?? [];

      if (!results.length) {
        setError("No addresses found. Please enter your address manually.");
        return;
      }

      const options: AddressOption[] = results.map((r: Partial<AddressOption>) => ({
        line_1: r.line_1 || "",
        line_2: r.line_2 || "",
        post_town: r.post_town || "",
        postcode: r.postcode || "",
      }));

      setAddresses(options);

      if (options.length === 1) {
        applyAddress(options[0]);
      }
    } catch (err) {
      console.error("Postcode lookup failed:", err);
      setError("Address lookup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const applyAddress = (addr: AddressOption) => {
    onApply({
      address: [addr.line_1, addr.line_2].filter(Boolean).join(", "),
      city: addr.post_town,
      postalCode: addr.postcode,
    });

    setAddresses([]);
    setError(null);
  };

  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#76685C]">
        Postcode
      </label>

      <div className="flex gap-2">
        <input
          type="text"
          value={postalCode}
          onChange={(e) => {
            onApply({
              address: "",
              city: "",
              postalCode: e.target.value,
            });
            setAddresses([]);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              lookup();
            }
          }}
          placeholder="e.g. AB1 2CD"
          disabled={disabled || loading}
          autoComplete="postal-code"
          className="min-w-0 flex-1 rounded-xl border border-[#E8E0D6] bg-[#FAF8F5] px-4 py-3 text-sm text-[#211812] outline-none transition focus:border-[#A16D3C] focus:ring-4 focus:ring-[#A16D3C]/10 disabled:opacity-50"
        />

        <button
          type="button"
          onClick={lookup}
          disabled={disabled || loading}
          className="shrink-0 rounded-xl border border-[#E8E0D6] bg-white px-4 text-xs font-bold text-[#211812] transition hover:border-[#A16D3C] hover:bg-[#F8F3EC] disabled:opacity-50"
        >
          {loading ? "Searching..." : "Find address"}
        </button>
      </div>

      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
          <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {addresses.length > 1 && (
        <div className="mt-4">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#76685C]">
            Select your address ({addresses.length} found)
          </label>

          <select
            onChange={(e) => {
              const idx = Number(e.target.value);

              if (!Number.isNaN(idx)) {
                applyAddress(addresses[idx]);
              }
            }}
            defaultValue=""
            className="w-full rounded-xl border border-[#E8E0D6] bg-[#FAF8F5] px-4 py-3 text-sm text-[#211812] outline-none focus:border-[#A16D3C]"
          >
            <option value="" disabled>
              Choose an address...
            </option>

            {addresses.map((a, i) => (
              <option key={i} value={i}>
                {[a.line_1, a.line_2].filter(Boolean).join(", ")} —{" "}
                {a.post_town}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable field                                                             */
/* -------------------------------------------------------------------------- */

function ShippingInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#76685C]">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-[#E8E0D6] bg-[#FAF8F5] px-4 py-3.5 text-sm text-[#211812] outline-none transition placeholder:text-[#B5A99C] focus:border-[#A16D3C] focus:ring-4 focus:ring-[#A16D3C]/10"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function MarketplacePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [shippingOpen, setShippingOpen] = useState(false);
  const [checkoutSession, setCheckoutSession] =
    useState<CheckoutSession | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [shipping, setShipping] = useState<ShippingAddress>({
    name: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "United Kingdom",
    notes: "",
  });

  /* ------------------------------------------------------------------------ */
  /* Load products                                                            */
  /* ------------------------------------------------------------------------ */

  const loadData = async () => {
    setProductsLoading(true);
    setProductsError(null);

    try {
      const pRes = await fetch("/api/auth/marketplace/products", {
        cache: "no-store",
      });

      if (!pRes.ok) {
        throw new Error("We couldn't load the products.");
      }

      const pJson: CollectionResponse<MarketplaceProductResponse> = await pRes.json();
      const rawP = extractItems(pJson);

      setProducts(
        rawP
          .map((p) => ({
            id: String(p.id ?? p.productId),
            name: p.name ?? p.title ?? "",
            description: p.description ?? "",
            category: p.category ?? p.categoryName ?? "",
            price: Number(p.price ?? p.unitPrice ?? 0),
            stockQuantity: Number(p.stockQuantity ?? 100),
            imageUrl: proxyImageUrl(p.imageUrl ?? p.image),
            status: p.status ?? "ACTIVE",
            createdAt: p.createdAt ?? "",
          }))
          .filter((p: Product) => p.status === "ACTIVE")
      );

      try {
        const cRes = await fetch("/api/auth/cat", {
          cache: "no-store",
        });

        if (cRes.ok) {
          const cJson: CollectionResponse<Category> = await cRes.json();
          const rawC = extractItems(cJson);

          setCategories(
            rawC.sort(
              (a, b) =>
                (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
            )
          );
        }
      } catch (catErr) {
        console.warn("[marketplace] categories failed:", catErr);
      }
    } catch (err) {
      console.error("[marketplace] load failed:", err);
      setProductsError(err instanceof Error ? err.message : "Failed to load products.");
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    const pending = window.setTimeout(loadData, 0);
    return () => window.clearTimeout(pending);
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Persist cart                                                             */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const pending = window.requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("marketplaceCart");

        if (saved) {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        }
      } catch (err) {
        console.error("Could not restore cart:", err);
      } finally {
        setCartHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(pending);
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;

    localStorage.setItem("marketplaceCart", JSON.stringify(cart));
  }, [cart, cartHydrated]);

  /* ------------------------------------------------------------------------ */
  /* Filtering and sorting                                                    */
  /* ------------------------------------------------------------------------ */

  const filtered = useMemo(() => {
    let result = [...products];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();

      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    if (selectedCategory !== "all") {
      result = result.filter(
        (p) =>
          p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
    }

    return result;
  }, [products, searchTerm, selectedCategory, sortBy]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  /* ------------------------------------------------------------------------ */
  /* Cart actions                                                             */
  /* ------------------------------------------------------------------------ */

  const addToCart = (product: Product, qty = 1) => {
    if (product.stockQuantity <= 0) return;

    setCart((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id
      );

      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? {
                ...i,
                quantity: Math.min(
                  i.quantity + qty,
                  product.stockQuantity
                ),
              }
            : i
        );
      }

      return [
        ...prev,
        {
          product,
          quantity: Math.min(qty, product.stockQuantity),
        },
      ];
    });

    setCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === id
          ? {
              ...item,
              quantity: Math.min(
                item.product.stockQuantity,
                Math.max(1, item.quantity + delta)
              ),
            }
          : item
      )
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  /* ------------------------------------------------------------------------ */
  /* Checkout                                                                 */
  /* ------------------------------------------------------------------------ */

  const startCheckout = async () => {
    const token =
      localStorage.getItem("authToken") ||
      localStorage.getItem("adminToken");

    if (!token) {
      router.push(
        `/login?returnUrl=${encodeURIComponent("/marketplace")}`
      );
      return;
    }

    if (!cart.length) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    if (
      !shipping.name.trim() ||
      !shipping.phone.trim() ||
      !shipping.address.trim() ||
      !shipping.city.trim() ||
      !shipping.postalCode.trim() ||
      !shipping.country.trim()
    ) {
      setCheckoutError("Please complete all required shipping details.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/auth/marketplace/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart.map((c) => ({
            productId: c.product.id,
            quantity: c.quantity,
          })),
          shippingName: shipping.name,
          shippingPhone: shipping.phone,
          shippingAddress: shipping.address,
          shippingCity: shipping.city,
          shippingPostalCode: shipping.postalCode,
          shippingCountry: shipping.country,
          shippingNotes: shipping.notes || null,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json.error || json.message || "Checkout could not be started."
        );
      }

      if (!json.clientSecret) {
        throw new Error("The payment session could not be created.");
      }

      setShippingOpen(false);

      setCheckoutSession({
        clientSecret: json.clientSecret,
        sessionId: json.sessionId,
        orderId: json.orderId,
        orderNumber: json.orderNumber,
        total: Number(json.total),
        currency: json.currency ?? "GBP",
      });
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Something went wrong during checkout."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handlePaymentComplete = async () => {
    const sessionId = checkoutSession?.sessionId;

    setCart([]);
    setCheckoutSession(null);

    if (sessionId) {
      for (let i = 0; i < 10; i++) {
        try {
          const response = await fetch(
            `/api/auth/stripe/verify/${sessionId}`,
            { cache: "no-store" }
          );

          if (response.ok) {
            const data = await response.json();

            if (
              data.status === "SUCCESS" ||
              data.status === "PAID"
            ) {
              break;
            }
          }
        } catch (err) {
          console.error("Payment verification attempt failed:", err);
        }

        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }

    router.push("/orders");
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="min-h-screen bg-[#F8F6F2] pb-20">
      {/* ================================================================== */}
      {/* HERO                                                                */}
      {/* ================================================================== */}

      <section className="relative overflow-hidden bg-[#211812]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -left-40 -top-52 h-[600px] w-[600px] rounded-full bg-[#A16D3C]/20 blur-[140px]" />

          <div className="absolute -right-32 top-10 h-[500px] w-[500px] rounded-full bg-[#D9B991]/10 blur-[140px]" />

          <div className="absolute inset-0 opacity-[0.035] bg-[radial-gradient(#ffffff_0.7px,transparent_0.7px)] [background-size:24px_24px]" />
        </div>

        <div className="relative mx-auto max-w-[1440px] px-5 pb-28 pt-8 sm:px-8 lg:px-12 lg:pb-36 lg:pt-12">
          {/* Top navigation */}
          <div className="mb-16 flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="group inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
            >
              <ArrowLeftIcon className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to home
            </button>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white/80 backdrop-blur transition hover:border-[#D9B991]/50 hover:bg-white/10 hover:text-white"
            >
              <ArchiveBoxIcon className="h-4 w-4 text-[#D9B991]" />
              My orders
            </button>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9B991]/25 bg-[#D9B991]/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B991]">
                <SparklesIcon className="h-3.5 w-3.5" />
                The KrownBraids collection
              </div>

              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-7xl">
                Beauty essentials.
                <br />
                <span className="text-[#D9B991]">
                  Beautifully curated.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-[#B9AEA2] sm:text-base">
                Discover wigs, braiding essentials, hair tools and accessories
                selected to help you celebrate every crown.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-xs text-[#C5B8AA]">
                <span className="flex items-center gap-2">
                  <ShieldCheckIcon className="h-4 w-4 text-[#D9B991]" />
                  Secure checkout
                </span>

                <span className="flex items-center gap-2">
                  <TruckIcon className="h-4 w-4 text-[#D9B991]" />
                  UK delivery
                </span>

                <span className="flex items-center gap-2">
                  <SparklesIcon className="h-4 w-4 text-[#D9B991]" />
                  Curated essentials
                </span>
              </div>
            </div>

            {/* Cart summary */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="group hidden min-w-[230px] rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-left backdrop-blur-md transition hover:border-[#D9B991]/40 hover:bg-white/[0.09] sm:block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#B9AEA2]">
                  Your shopping bag
                </span>

                <ShoppingBagIcon className="h-5 w-5 text-[#D9B991]" />
              </div>

              <p className="mt-3 font-display text-3xl font-semibold text-white">
                {cartCount}
                <span className="ml-2 text-sm font-normal text-[#A99B8D]">
                  {cartCount === 1 ? "item" : "items"}
                </span>
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs text-[#A99B8D]">
                  Subtotal
                </span>

                <span className="text-sm font-semibold text-[#D9B991]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* SEARCH AND FILTERS                                                  */}
      {/* ================================================================== */}

      <section className="relative z-10 mx-auto -mt-12 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="rounded-2xl border border-[#EDE6DC] bg-white p-3 shadow-[0_18px_55px_rgba(33,24,18,0.07)] sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A99B8D]" />

              <input
                type="text"
                placeholder="Search wigs, accessories, hair tools..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-transparent bg-[#F8F6F2] py-4 pl-12 pr-12 text-sm text-[#211812] outline-none transition placeholder:text-[#A99B8D] focus:border-[#D9B991] focus:bg-white focus:ring-4 focus:ring-[#D9B991]/10"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A99B8D] transition hover:text-[#211812]"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="relative md:w-[230px]">
              <AdjustmentsHorizontalIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A16D3C]" />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full cursor-pointer appearance-none rounded-xl border border-transparent bg-[#F8F6F2] py-4 pl-11 pr-4 text-sm font-medium text-[#211812] outline-none transition focus:border-[#D9B991] focus:bg-white"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* CATEGORY FILTERS                                                   */}
      {/* ================================================================== */}

      <section className="mx-auto max-w-[1440px] px-5 pt-10 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
              Shop by collection
            </p>

            <h2 className="mt-2 font-display text-xl font-semibold text-[#211812] sm:text-2xl">
              Find your essentials
            </h2>
          </div>

          <span className="hidden text-xs text-[#948679] sm:block">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </span>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 rounded-full px-5 py-3 text-xs font-semibold transition-all ${
              selectedCategory === "all"
                ? "bg-[#211812] text-white shadow-lg shadow-[#211812]/10"
                : "border border-[#E8E0D6] bg-white text-[#76685C] hover:border-[#A16D3C] hover:text-[#211812]"
            }`}
          >
            All products
          </button>

          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              onClick={() => setSelectedCategory(category.name)}
              className={`shrink-0 rounded-full px-5 py-3 text-xs font-semibold transition-all ${
                selectedCategory === category.name
                  ? "bg-[#211812] text-white shadow-lg shadow-[#211812]/10"
                  : "border border-[#E8E0D6] bg-white text-[#76685C] hover:border-[#A16D3C] hover:text-[#211812]"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* PRODUCT COLLECTION                                                 */}
      {/* ================================================================== */}

      <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-8 sm:px-8 lg:px-12">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-[#E8E0D6] pb-5">
          <div>
            <p className="text-xs text-[#948679]">
              The KrownBraids edit
            </p>

            <h2 className="mt-1 font-display text-2xl font-semibold text-[#211812]">
              {selectedCategory === "all"
                ? "Explore the collection"
                : selectedCategory}
            </h2>
          </div>

          <span className="text-xs font-medium text-[#948679]">
            {filtered.length} results
          </span>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/5] rounded-2xl bg-[#EDE6DC]" />
                <div className="mt-4 h-3 w-1/3 rounded bg-[#EDE6DC]" />
                <div className="mt-3 h-4 w-3/4 rounded bg-[#EDE6DC]" />
                <div className="mt-3 h-4 w-1/4 rounded bg-[#EDE6DC]" />
              </div>
            ))}
          </div>
        ) : productsError ? (
          <div className="rounded-3xl border border-[#E8E0D6] bg-white px-6 py-20 text-center">
            <ExclamationCircleIcon className="mx-auto h-10 w-10 text-red-400" />

            <h3 className="mt-4 font-display text-xl font-semibold text-[#211812]">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-[#948679]">
              {productsError}
            </p>

            <button
              type="button"
              onClick={loadData}
              className="mt-6 rounded-xl bg-[#211812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A16D3C]"
            >
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E0D6] bg-white px-6 py-24 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F8F6F2]">
              <ShoppingBagIcon className="h-9 w-9 text-[#B9AEA2]" />
            </div>

            <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
              Nothing here just yet
            </p>

            <h3 className="mt-3 font-display text-2xl font-semibold text-[#211812]">
              No products found
            </h3>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#948679]">
              We couldn&apos;t find anything matching your search or selected
              collection.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSortBy("newest");
              }}
              className="mt-7 rounded-xl bg-[#211812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A16D3C]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
            {filtered.map((product) => {
              const isOutOfStock = product.stockQuantity <= 0;

              return (
                <article
                  key={product.id}
                  className="group min-w-0"
                >
                  {/* Product image */}
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#EDE6DC]">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <PhotoIcon className="h-12 w-12 text-[#C4B8AA]" />
                      </div>
                    )}

                    {/* Image overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#211812]/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    {isOutOfStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#211812]/50 backdrop-blur-[2px]">
                        <span className="rounded-full border border-white/30 bg-[#211812]/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                          Sold out
                        </span>
                      </div>
                    )}

                    {!isOutOfStock && (
                      <div className="absolute bottom-3 left-3 right-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/95 px-3 py-3 text-xs font-bold text-[#211812] shadow-lg backdrop-blur transition hover:bg-[#D9B991]"
                        >
                          <PlusIcon className="h-4 w-4" />
                          Add to bag
                        </button>
                      </div>
                    )}

                    {product.category && (
                      <span className="absolute left-3 top-3 max-w-[75%] truncate rounded-full border border-white/50 bg-white/85 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#5E4A3B] backdrop-blur">
                        {product.category}
                      </span>
                    )}
                  </div>

                  {/* Product details */}
                  <div className="pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-2 font-display text-sm font-semibold leading-6 text-[#211812] transition-colors group-hover:text-[#A16D3C] sm:text-base">
                        {product.name}
                      </h3>
                    </div>

                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#948679]">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <p className="font-display text-base font-bold text-[#211812] sm:text-lg">
                        {formatCurrency(product.price)}
                      </p>

                      {!isOutOfStock && (
                        <span className="text-[9px] font-medium text-[#8D806F]">
                          In stock
                        </span>
                      )}
                    </div>

                    {/* Mobile add button */}
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      disabled={isOutOfStock}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E0D6] bg-white py-3 text-[11px] font-bold text-[#211812] transition hover:border-[#211812] hover:bg-[#211812] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:hidden"
                    >
                      <PlusIcon className="h-4 w-4" />
                      {isOutOfStock ? "Out of stock" : "Add to bag"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================== */}
      {/* CART DRAWER                                                         */}
      {/* ================================================================== */}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Close shopping bag"
            className="absolute inset-0 bg-[#211812]/65 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          />

          <aside className="relative flex h-full w-full max-w-[460px] flex-col bg-[#F8F6F2] shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-[#E8E0D6] bg-white px-6 py-6 sm:px-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                  KrownBraids
                </p>

                <h2 className="mt-1 font-display text-2xl font-semibold text-[#211812]">
                  Your shopping bag
                </h2>

                <p className="mt-1 text-xs text-[#948679]">
                  {cartCount} {cartCount === 1 ? "item" : "items"} in your bag
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="rounded-full border border-[#E8E0D6] bg-[#F8F6F2] p-2.5 text-[#76685C] transition hover:bg-[#EDE6DC] hover:text-[#211812]"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Cart contents */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white">
                    <ShoppingBagIcon className="h-9 w-9 text-[#B9AEA2]" />
                  </div>

                  <h3 className="mt-6 font-display text-xl font-semibold text-[#211812]">
                    Your bag is waiting
                  </h3>

                  <p className="mt-2 max-w-xs text-sm leading-6 text-[#948679]">
                    Discover something beautiful and add it to your collection.
                  </p>

                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 rounded-xl bg-[#211812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A16D3C]"
                  >
                    Explore products
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex gap-4 border-b border-[#E8E0D6] pb-5"
                  >
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#EDE6DC]">
                      {item.product.imageUrl ? (
                        <Image
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <PhotoIcon className="h-7 w-7 text-[#B9AEA2]" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-semibold leading-5 text-[#211812]">
                            {item.product.name}
                          </p>

                          <p className="mt-1 text-xs text-[#948679]">
                            {item.product.category}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Remove ${item.product.name}`}
                          className="shrink-0 rounded-lg p-1.5 text-[#A99B8D] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-bold text-[#A16D3C]">
                        {formatCurrency(item.product.price)}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center overflow-hidden rounded-lg border border-[#E8E0D6] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, -1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="p-2 text-[#76685C] transition hover:bg-[#F8F6F2] disabled:opacity-30"
                          >
                            <MinusIcon className="h-3.5 w-3.5" />
                          </button>

                          <span className="min-w-8 text-center text-xs font-bold text-[#211812]">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, 1)
                            }
                            disabled={
                              item.quantity >= item.product.stockQuantity
                            }
                            aria-label="Increase quantity"
                            className="p-2 text-[#76685C] transition hover:bg-[#F8F6F2] disabled:opacity-30"
                          >
                            <PlusIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold text-[#211812]">
                          {formatCurrency(
                            item.product.price * item.quantity
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#E8E0D6] bg-white px-6 py-6 sm:px-8">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-[#76685C]">
                    Subtotal
                  </span>

                  <span className="font-display text-2xl font-semibold text-[#211812]">
                    {formatCurrency(cartSubtotal)}
                  </span>
                </div>

                <p className="mb-5 text-xs leading-5 text-[#948679]">
                  Delivery costs and any applicable charges are calculated
                  during checkout.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setShippingOpen(true);
                    setCheckoutError(null);
                  }}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#211812] py-4 text-sm font-bold text-white transition hover:bg-[#A16D3C]"
                >
                  Continue to checkout

                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#948679]">
                  <ShieldCheckIcon className="h-4 w-4 text-[#A16D3C]" />
                  Secure payment powered by Stripe
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ================================================================== */}
      {/* SHIPPING MODAL                                                      */}
      {/* ================================================================== */}

      {shippingOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#211812]/70 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-[560px] overflow-hidden rounded-[26px] bg-[#F8F6F2] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="relative overflow-hidden bg-[#211812] px-6 py-7 sm:px-8">
              <div className="absolute -right-12 -top-20 h-52 w-52 rounded-full border border-[#D9B991]/10" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B991]">
                    Almost there
                  </p>

                  <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                    Delivery details
                  </h2>

                  <p className="mt-2 text-xs leading-5 text-[#B9AEA2]">
                    Where should we send your KrownBraids order?
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShippingOpen(false)}
                  aria-label="Close shipping details"
                  className="rounded-full border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="relative mt-7 flex items-center gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D9B991]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D9B991] text-[#211812]">
                    <CheckCircleIcon className="h-4 w-4" />
                  </span>
                  Shopping bag
                </div>

                <div className="h-px flex-1 bg-white/15" />

                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D9B991] text-[#D9B991]">
                    2
                  </span>
                  Delivery
                </div>

                <div className="h-px flex-1 bg-white/15" />

                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20">
                    3
                  </span>
                  Payment
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="max-h-[60vh] space-y-5 overflow-y-auto px-6 py-7 sm:px-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A16D3C]">
                  Contact information
                </p>

                <div className="mt-4 space-y-4">
                  <ShippingInput
                    label="Full name"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    value={shipping.name}
                    onChange={(value) =>
                      setShipping((prev) => ({ ...prev, name: value }))
                    }
                  />

                  <ShippingInput
                    label="Phone number"
                    placeholder="Enter your phone number"
                    type="tel"
                    autoComplete="tel"
                    value={shipping.phone}
                    onChange={(value) =>
                      setShipping((prev) => ({ ...prev, phone: value }))
                    }
                  />
                </div>
              </div>

              <div className="border-t border-[#E8E0D6] pt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A16D3C]">
                  Delivery address
                </p>

                <div className="mt-4 space-y-4">
                  <PostcodeLookup
                    postalCode={shipping.postalCode}
                    disabled={checkoutLoading}
                    onApply={(patch) => {
                      setShipping((prev) => ({
                        ...prev,
                        address: patch.address || prev.address,
                        city: patch.city || prev.city,
                        postalCode: patch.postalCode,
                      }));
                    }}
                  />

                  <ShippingInput
                    label="Street address"
                    placeholder="House number and street"
                    autoComplete="street-address"
                    value={shipping.address}
                    onChange={(value) =>
                      setShipping((prev) => ({
                        ...prev,
                        address: value,
                      }))
                    }
                  />

                  <ShippingInput
                    label="Town or city"
                    placeholder="Enter your town or city"
                    autoComplete="address-level2"
                    value={shipping.city}
                    onChange={(value) =>
                      setShipping((prev) => ({ ...prev, city: value }))
                    }
                  />

                  <ShippingInput
                    label="Country"
                    placeholder="Country"
                    autoComplete="country-name"
                    value={shipping.country}
                    onChange={(value) =>
                      setShipping((prev) => ({ ...prev, country: value }))
                    }
                  />

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#76685C]">
                      Delivery notes
                      <span className="ml-1 font-normal normal-case text-[#A99B8D]">
                        (optional)
                      </span>
                    </label>

                    <textarea
                      rows={3}
                      value={shipping.notes}
                      onChange={(e) =>
                        setShipping((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      placeholder="Any instructions for the delivery?"
                      className="w-full resize-none rounded-xl border border-[#E8E0D6] bg-[#FAF8F5] px-4 py-3.5 text-sm text-[#211812] outline-none transition placeholder:text-[#B5A99C] focus:border-[#A16D3C] focus:ring-4 focus:ring-[#A16D3C]/10"
                    />
                  </div>
                </div>
              </div>

              {checkoutError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{checkoutError}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-[#E8E0D6] bg-white px-6 py-5 sm:px-8">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-[#76685C]">
                  Order subtotal
                </span>

                <span className="font-display text-xl font-semibold text-[#211812]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShippingOpen(false)}
                  disabled={checkoutLoading}
                  className="flex-1 rounded-xl border border-[#E8E0D6] py-3.5 text-sm font-semibold text-[#76685C] transition hover:bg-[#F8F6F2] disabled:opacity-50"
                >
                  Back to bag
                </button>

                <button
                  type="button"
                  onClick={startCheckout}
                  disabled={checkoutLoading || cart.length === 0}
                  className="flex-1 rounded-xl bg-[#211812] py-3.5 text-sm font-bold text-white transition hover:bg-[#A16D3C] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {checkoutLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Preparing checkout...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Continue to payment
                      <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  )}
                </button>
              </div>

              <p className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#948679]">
                <ShieldCheckIcon className="h-4 w-4 text-[#A16D3C]" />
                Your payment details are securely processed by Stripe.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* STRIPE CHECKOUT                                                     */}
      {/* ================================================================== */}

      {checkoutSession && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#211812]/80 p-4 backdrop-blur-md">
          <div className="my-8 w-full max-w-[560px] overflow-hidden rounded-[26px] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E0D6] bg-[#F8F6F2] px-6 py-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                  Secure payment
                </p>

                <h2 className="mt-1 font-display text-xl font-semibold text-[#211812]">
                  Complete your order
                </h2>

                <p className="mt-1 text-xs text-[#948679]">
                  Order #{checkoutSession.orderNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutSession(null)}
                aria-label="Close payment"
                className="rounded-full border border-[#E8E0D6] bg-white p-2.5 text-[#76685C] transition hover:bg-[#EDE6DC]"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#E8E0D6] px-6 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#76685C]">
                  Order total
                </span>

                <span className="font-display text-2xl font-semibold text-[#211812]">
                  {formatCurrency(checkoutSession.total)}
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{
                  clientSecret: checkoutSession.clientSecret,
                  onComplete: handlePaymentComplete,
                }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>

            <div className="flex items-center justify-center gap-2 border-t border-[#E8E0D6] bg-[#F8F6F2] px-6 py-4 text-[10px] text-[#948679]">
              <CreditCardIcon className="h-4 w-4 text-[#A16D3C]" />
              Secure payment powered by Stripe
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MOBILE CART BUTTON                                                  */}
      {/* ================================================================== */}

      {!cartOpen && cartCount > 0 && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full bg-[#211812] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_35px_rgba(33,24,18,0.3)] transition hover:bg-[#A16D3C] sm:hidden"
        >
          <ShoppingCartIcon className="h-5 w-5" />

          <span>View bag</span>

          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#D9B991] px-1.5 text-[10px] font-bold text-[#211812]">
            {cartCount}
          </span>
        </button>
      )}
    </main>
  );
}
