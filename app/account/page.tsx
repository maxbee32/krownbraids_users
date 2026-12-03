
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Trash2,
  X,
  Loader2,
  ArrowLeft,
  Package,
  ShoppingBag,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  LockKeyhole,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AccountPage() {
  const router = useRouter();
  const [dangerOpen, setDangerOpen] = useState(false);

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#FAF8F5] text-[#241A15]">
        {/* Page introduction */}
        <section className="relative overflow-hidden border-b border-[#EDE5DC] bg-[#F5F0E9]">
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#D8BE9D]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[#B98D65]/10 blur-3xl" />

          <div className="container-custom relative mx-auto max-w-6xl px-4 pb-12 pt-9 sm:px-6 sm:pb-16 sm:pt-12">
            <button
              onClick={() => router.push('/')}
              className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-[#806D5D] transition-colors hover:text-[#241A15]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </button>

            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#DCC9B3] bg-white/60 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B6748]">
                <Sparkles className="h-3.5 w-3.5" />
                Your KrownBraids account
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-[#241A15] sm:text-5xl">
                Account
                <span className="ml-2 font-normal italic text-[#A17A55]">
                  settings.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#786B60] sm:text-base">
                Manage your purchases, explore the marketplace and take care of
                your account preferences in one place.
              </p>
            </div>
          </div>
        </section>

        <section className="container-custom mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-14">
            {/* Main content */}
            <div>
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A17A55]">
                    Account overview
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#241A15]">
                    Your account, your way
                  </h2>
                </div>
                <span className="hidden text-xs text-[#9A8B7D] sm:block">
                  Manage your KrownBraids experience
                </span>
              </div>

              {/* Navigation cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  onClick={() => router.push('/orders')}
                  className="group relative overflow-hidden rounded-[24px] border border-[#E9DFD4] bg-white p-6 text-left shadow-[0_8px_30px_-22px_rgba(45,30,20,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A27D] hover:shadow-[0_22px_45px_-25px_rgba(45,30,20,0.3)] sm:p-7"
                >
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#F5EFE7] transition-transform duration-500 group-hover:scale-150" />

                  <div className="relative">
                    <div className="mb-8 flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5EFE7] text-[#936B47] transition-colors group-hover:bg-[#EDE0D1]">
                        <Package className="h-6 w-6" strokeWidth={1.7} />
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-[#B8A18A] transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#805B3B]" />
                    </div>

                    <p className="font-display text-xl font-bold text-[#241A15]">
                      My Orders
                    </p>
                    <p className="mt-2 max-w-[230px] text-sm leading-6 text-[#8A7C70]">
                      Keep track of your purchases and revisit your order
                      history.
                    </p>

                    <div className="mt-7 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#98734F]">
                      View order history
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/marketplace')}
                  className="group relative overflow-hidden rounded-[24px] border border-[#E9DFD4] bg-white p-6 text-left shadow-[0_8px_30px_-22px_rgba(45,30,20,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A27D] hover:shadow-[0_22px_45px_-25px_rgba(45,30,20,0.3)] sm:p-7"
                >
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#F5EFE7] transition-transform duration-500 group-hover:scale-150" />

                  <div className="relative">
                    <div className="mb-8 flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5EFE7] text-[#936B47] transition-colors group-hover:bg-[#EDE0D1]">
                        <ShoppingBag className="h-6 w-6" strokeWidth={1.7} />
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-[#B8A18A] transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#805B3B]" />
                    </div>

                    <p className="font-display text-xl font-bold text-[#241A15]">
                      Marketplace
                    </p>
                    <p className="mt-2 max-w-[230px] text-sm leading-6 text-[#8A7C70]">
                      Discover wigs, hair essentials and accessories selected
                      for your style.
                    </p>

                    <div className="mt-7 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#98734F]">
                      Explore marketplace
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              </div>

              {/* Account security information */}
              <div className="mt-8 flex flex-col gap-4 rounded-[22px] border border-[#E9DFD4] bg-[#F5F0E9] p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E4D5C4] bg-white text-[#98734F]">
                  <ShieldCheck className="h-6 w-6" strokeWidth={1.7} />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-base font-bold text-[#33251C]">
                    Your account matters
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#85776A]">
                    Keep your sign-in details private and only access your
                    account on devices you trust.
                  </p>
                </div>
                <LockKeyhole className="hidden h-5 w-5 text-[#B49A7E] sm:block" />
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              <div className="rounded-[24px] border border-[#E9DFD4] bg-white p-6 shadow-[0_8px_30px_-22px_rgba(45,30,20,0.2)]">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EFE7] text-[#98734F]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-[#30231B]">
                      The Krown experience
                    </p>
                    <p className="text-xs text-[#9A8B7D]">
                      Beauty starts with you
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[#F0E9E1]" />

                <p className="mt-5 text-sm leading-7 text-[#85776A]">
                  From finding your next signature hairstyle to discovering
                  your favourite beauty essentials, everything starts here.
                </p>

                <button
                  onClick={() => router.push('/')}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2B2019] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.13em] text-white transition-all hover:bg-[#493629] hover:shadow-lg"
                >
                  Explore KrownBraids
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              {/* Danger zone */}
              <div className="overflow-hidden rounded-[24px] border border-[#EBDDD7] bg-white">
                <div className="border-b border-[#F1E7E2] bg-[#FCF8F6] px-6 py-5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-[#B45E50]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A45E51]">
                      Account management
                    </p>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#30231B]">
                    Delete account
                  </h3>
                </div>

                <div className="p-6">
                  <p className="text-sm leading-7 text-[#887A70]">
                    If you no longer wish to use KrownBraids, you can request
                    permanent deletion of your account and associated personal
                    information.
                  </p>

                  <div className="mt-4 rounded-xl border border-[#F0E5E0] bg-[#FCF8F6] p-3.5">
                    <p className="text-xs leading-6 text-[#98766D]">
                      This action cannot be undone. Order records may be
                      retained or anonymised where required for legal and
                      accounting purposes.
                    </p>
                  </div>

                  <button
                    onClick={() => setDangerOpen(true)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8CFC8] bg-white px-4 py-3.5 text-sm font-bold text-[#A34F43] transition-all hover:border-[#C98D81] hover:bg-[#FCF5F3]"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete my account
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />

      {dangerOpen && (
        <DeleteAccountModal
          onClose={() => setDangerOpen(false)}
          onDeleted={() => {
            setDangerOpen(false);
            router.push('/?deleted=1');
          }}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Delete Account Confirmation Modal                                  */
/* ------------------------------------------------------------------ */

function DeleteAccountModal({
  onClose,
  onDeleted,
}: {
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canDelete = confirmText.trim() === 'DELETE';

  const handleDelete = async () => {
    if (!canDelete || loading) return;

    setLoading(true);
    setError(null);

    try {
      const token =
        localStorage.getItem('authToken') ||
        localStorage.getItem('adminToken');

      if (!token) {
        throw new Error('Your session has expired. Please sign in again.');
      }

      const res = await fetch('/api/auth/account/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ confirm: 'DELETE' }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'Could not delete your account.');
      }

      localStorage.removeItem('authToken');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('userId');
      localStorage.removeItem('role');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('marketplaceCart');

      onDeleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#1C130F]/65 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        className="my-auto w-full max-w-md overflow-hidden rounded-[26px] border border-white/50 bg-[#FFFEFC] shadow-[0_30px_100px_-25px_rgba(0,0,0,0.45)]"
      >
        <div className="relative overflow-hidden border-b border-[#F0E5DE] bg-[#FCF6F3] px-6 pb-6 pt-7 sm:px-8">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#EBD8D0]/40 blur-2xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EBD8D0] bg-white text-[#B45E50]">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <button
              onClick={onClose}
              disabled={loading}
              aria-label="Close dialog"
              className="rounded-xl p-2 text-[#927F72] transition-colors hover:bg-white hover:text-[#30231B] disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h2
            id="delete-account-title"
            className="relative mt-5 font-display text-2xl font-bold text-[#30231B]"
          >
            Are you sure?
          </h2>
          <p className="relative mt-2 text-sm leading-7 text-[#887A70]">
            You are about to permanently delete your KrownBraids account.
            Please review the details before continuing.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-6 rounded-2xl border border-[#EBDDD7] bg-[#FCF7F5] p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45E50]" />
              <div>
                <p className="text-sm font-bold text-[#8F493F]">
                  This action cannot be undone.
                </p>
                <p className="mt-1 text-xs leading-6 text-[#98766D]">
                  You will be signed out and lose access to your account.
                  Order records may be retained or anonymised where required
                  for legal and accounting purposes.
                </p>
              </div>
            </div>
          </div>

          <label
            htmlFor="delete-confirmation"
            className="mb-2 block text-sm font-semibold text-[#49382D]"
          >
            Type{' '}
            <code className="rounded-md border border-[#E8D8CA] bg-[#F7F1EB] px-2 py-1 font-mono text-xs font-bold text-[#A34F43]">
              DELETE
            </code>{' '}
            to confirm
          </label>

          <input
            id="delete-confirmation"
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canDelete && !loading) {
                handleDelete();
              }
            }}
            placeholder="Type DELETE here"
            disabled={loading}
            autoComplete="off"
            autoFocus
            className="w-full rounded-xl border border-[#E6DCD2] bg-[#FCFAF7] px-4 py-3.5 font-mono text-sm tracking-wider text-[#30231B] outline-none transition-all placeholder:font-sans placeholder:tracking-normal placeholder:text-[#B4A79B] focus:border-[#B58B65] focus:ring-4 focus:ring-[#B58B65]/10 disabled:opacity-50"
          />

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p className="text-sm leading-6 text-red-700">{error}</p>
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-[#E7DED5] px-5 py-3.5 text-sm font-bold text-[#6F5D4E] transition-colors hover:bg-[#F8F5F1] disabled:opacity-50"
            >
              Keep my account
            </button>

            <button
              onClick={handleDelete}
              disabled={!canDelete || loading}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#A94F43] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#913F35] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete account
                </>
              )}
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#A4978B]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirmation required for account deletion
          </div>
        </div>
      </div>
    </div>
  );
}
