
'use client';

import { customerProfilePhoto, signedSalonPhoto } from "../../components/customerSalonPhoto";
import { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ServiceCard from '../../components/ServiceCard';

import { Salon, Service } from '../../../lib/types';
import { resolveImageUrl } from '../../../lib/imageUrl';

import {
  MapPin,
  Mail,
  Globe,
  Clock,
  ArrowLeft,
  Check,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  Store,
  CalendarDays,
  ImageOff,
} from 'lucide-react';


type OpeningHoursValue = {
  open?: string;
  close?: string;
  openingTime?: string;
  closingTime?: string;
  closed?: boolean;
  isClosed?: boolean;
};

function formatOpeningHours(hours: unknown): string {
  if (!hours) return 'Hours unavailable';

  if (typeof hours === 'string') {
    return hours;
  }

  if (typeof hours !== 'object' || Array.isArray(hours)) {
    return 'Hours unavailable';
  }

  const value = hours as OpeningHoursValue;

  if (value.closed === true || value.isClosed === true) {
    return 'Closed';
  }

  const opening = value.open ?? value.openingTime;
  const closing = value.close ?? value.closingTime;

  if (opening && closing) {
    return `${opening} – ${closing}`;
  }

  return 'Hours unavailable';
}

export default function SalonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [salon, setSalon] = useState<Salon | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [coverError, setCoverError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [openPolicy, setOpenPolicy] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!/^[1-9]\d*$/.test(id)) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      setNotFound(false);
      setCoverError(false);
      setLogoError(false);

      try {
        const [salonRes, servicesRes] = await Promise.all([
          fetch(`/api/auth/salons/public/${id}`, {
            cache: 'no-store',
          }),
          fetch(`/api/auth/services/salon/${id}`, {
            cache: 'no-store',
          }),
        ]);

        if (!salonRes.ok) {
          setNotFound(true);
          return;
        }

        const salonData = await salonRes.json();
        setSalon(salonData);

        if (servicesRes.ok) {
          const servicesData = await servicesRes.json();
          const list = Array.isArray(servicesData)
            ? servicesData
            : servicesData.data ?? [];

          setServices(list);
        } else {
          setServices([]);
        }
      } catch (err) {
        console.error('Failed to load salon:', err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  /* ---------------- LOADING ---------------- */

  if (loading) {
    return (
      <>
        <Header />

        <main className="min-h-screen bg-[#FAF8F5]">
          <div className="container-custom mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="mb-8 h-5 w-32 animate-pulse rounded-full bg-[#EAE1D8]" />

            <div className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white">
              <div className="h-64 animate-pulse bg-[#EEE7DE] sm:h-96" />

              <div className="space-y-5 p-6 sm:p-10">
                <div className="h-7 w-1/3 animate-pulse rounded-full bg-[#EEE7DE]" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#F1EBE3]" />
                <div className="h-4 w-1/2 animate-pulse rounded-full bg-[#F1EBE3]" />
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="aspect-[4/5] animate-pulse rounded-[24px] bg-[#EEE7DE]"
                />
              ))}
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  /* ---------------- NOT FOUND ---------------- */

  if (notFound || !salon) {
    return (
      <>
        <Header />

        <main className="flex min-h-[70vh] items-center justify-center bg-[#FAF8F5] px-4 py-20">
          <div className="w-full max-w-md rounded-[28px] border border-[#EAE0D6] bg-white px-7 py-14 text-center shadow-[0_20px_60px_-35px_rgba(36,26,21,0.25)]">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F5EFE7] text-[#98734F]">
              <Store className="h-9 w-9" strokeWidth={1.4} />
            </div>

            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
              Salon unavailable
            </p>

            <h1 className="font-display text-2xl font-bold text-[#241A15]">
              We couldn&apos;t find this salon.
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#887A70]">
              This salon may no longer be available or the link may be
              incorrect.
            </p>

            <Link
              href="/salons"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#2B2019] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#493629]"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse salons
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  /* ---------------- SALON DATA ---------------- */

  const initial = salon.name?.charAt(0).toUpperCase() || 'S';

  const fullAddress = [
    salon.address,
    salon.city,
    salon.state,
    salon.postalCode,
    salon.country,
  ]
    .filter(Boolean)
    .join(', ');

  const profilePhoto = customerProfilePhoto(salon) ?? salon.logoUrl;
  const coverSrc = signedSalonPhoto(salon.coverImageUrl) ?? resolveImageUrl(salon.coverImageUrl);
  const logoSrc = signedSalonPhoto(profilePhoto) ?? resolveImageUrl(profilePhoto);

  const showCover = Boolean(coverSrc) && !coverError;
  const showLogo = Boolean(logoSrc) && !logoError;

  const openingHoursEntries =
    salon.openingHours && typeof salon.openingHours === 'object'
      ? Object.entries(salon.openingHours)
      : [];

  const hasPolicies =
    Boolean(salon.termsAndConditions) ||
    Boolean(salon.privacyPolicy) ||
    Boolean(salon.cancellationPolicy);

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#FAF8F5] text-[#241A15]">

        {/* BACK NAVIGATION */}
        <div className="container-custom mx-auto max-w-7xl px-4 pb-5 pt-7 sm:px-6 sm:pt-9">
          <Link
            href="/salons"
            className="group inline-flex items-center gap-2 text-xs font-semibold text-[#8B7A6B] transition-colors hover:text-[#2B2019]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DACE] bg-white transition-colors group-hover:border-[#C6A27D]">
              <ArrowLeft className="h-4 w-4" />
            </span>
            Back to salons
          </Link>
        </div>

        {/* SALON HERO */}
        <section className="container-custom mx-auto max-w-7xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white shadow-[0_20px_65px_-30px_rgba(36,26,21,0.25)] sm:rounded-[32px]">

            {/* Cover image */}
            <div className="relative h-[300px] overflow-hidden bg-[#EDE5DC] sm:h-[390px] lg:h-[470px]">

              {showCover ? (
                <Image
                  src={coverSrc}
                  alt={`${salon.name} salon`}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 1400px"
                  className="object-cover"
                  onError={() => setCoverError(true)}
                  unoptimized
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#EDE2D5] via-[#F5EFE7] to-[#DCC9B5]">
                  <span className="font-display text-[180px] font-bold text-[#B79A7B]/25">
                    {initial}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#1C130F]/90 via-[#1C130F]/20 to-[#1C130F]/5" />

              {/* Top label */}
              <div className="absolute left-5 top-5 sm:left-8 sm:top-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                  <Check className="h-3.5 w-3.5 text-[#D9BC98]" />
                  Verified Salon
                </span>
              </div>

              {/* Salon information on cover */}
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-12">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                  <div className="min-w-0">
                    <div className="mb-3 flex items-center gap-2 text-[#E5CBAA]">
                      <Sparkles className="h-4 w-4" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                        Discover your next look
                      </span>
                    </div>

                    <h1 className="max-w-3xl break-words font-display text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                      {salon.name}
                    </h1>

                    {salon.city && (
                      <div className="mt-4 flex items-center gap-2 text-sm text-white/75">
                        <MapPin className="h-4 w-4 text-[#D9BC98]" />
                        <span>
                          {salon.city}
                          {salon.country ? `, ${salon.country}` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {services.length > 0 && (
                    <div className="shrink-0 rounded-2xl border border-white/20 bg-black/25 px-5 py-4 text-white backdrop-blur-md">
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/60">
                        Available services
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold">
                        {services.length}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Salon profile details */}
            <div className="p-6 sm:p-9 lg:p-11">
              <div className="grid gap-10 lg:grid-cols-[1fr_330px] lg:gap-14">

                {/* About and contact */}
                <div className="min-w-0">

                  <div className="mb-9">
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
                      Get to know us
                    </p>

                    <h2 className="font-display text-2xl font-bold text-[#241A15] sm:text-3xl">
                      About the salon
                    </h2>

                    <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-8 text-[#786B60] sm:text-base">
                      {salon.description || 'No description has been provided by this salon yet.'}
                    </p>
                  </div>

                  {/* Contact information */}
                  <div>
                    <div className="mb-5 flex items-center gap-3">
                      <div className="h-px flex-1 bg-[#EAE1D8]" />
                      <h3 className="shrink-0 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
                        Find and contact us
                      </h3>
                      <div className="h-px flex-1 bg-[#EAE1D8]" />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">

                      {fullAddress && (
                        <ContactCard
                          icon={<MapPin className="h-5 w-5" />}
                          label="Location"
                          value={fullAddress}
                        />
                      )}

                      {salon.email && (
                        <a
                          href={`mailto:${salon.email}`}
                          className="group flex min-w-0 items-start gap-3 rounded-2xl border border-[#EAE0D6] bg-[#FCFAF7] p-4 transition-all hover:border-[#C6A27D] hover:bg-white"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E9DF] text-[#98734F] transition-colors group-hover:bg-[#E9DCCB]">
                            <Mail className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#A18F7E]">
                              Email
                            </p>
                            <p className="mt-1 truncate text-sm font-semibold text-[#49382D]">
                              {salon.email}
                            </p>
                            <p className="mt-1 text-[10px] text-[#9A8877]">
                              Send an enquiry
                            </p>
                          </div>
                        </a>
                      )}

                      {salon.website && (
                        <a
                          href={salon.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex min-w-0 items-start gap-3 rounded-2xl border border-[#EAE0D6] bg-[#FCFAF7] p-4 transition-all hover:border-[#C6A27D] hover:bg-white"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E9DF] text-[#98734F] transition-colors group-hover:bg-[#E9DCCB]">
                            <Globe className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#A18F7E]">
                              Website
                            </p>
                            <p className="mt-1 truncate text-sm font-semibold text-[#49382D]">
                              {salon.website.replace(/^https?:\/\//, '')}
                            </p>
                            <p className="mt-1 text-[10px] text-[#9A8877]">
                              Visit salon website
                            </p>
                          </div>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sidebar */}
                <aside className="space-y-5">

                  {/* Salon logo */}
                  {showLogo ? (
                    <div className="relative mx-auto hidden aspect-square w-full max-w-[190px] overflow-hidden rounded-[26px] border border-[#EAE0D6] bg-white p-3 shadow-[0_15px_35px_-20px_rgba(36,26,21,0.25)] lg:block">
                      <div className="relative h-full w-full overflow-hidden rounded-[19px] bg-[#F5EFE7]">
                        <Image
                          src={logoSrc}
                          alt={`${salon.name} logo`}
                          fill
                          sizes="190px"
                          className="object-contain p-3"
                          onError={() => setLogoError(true)}
                          unoptimized
                        />
                      </div>
                    </div>
                  ) : null}

                  {/* Opening hours */}
                  {openingHoursEntries.length > 0 && (
                    <div className="overflow-hidden rounded-[24px] bg-[#2B2019] text-white shadow-[0_15px_40px_-20px_rgba(36,26,21,0.4)]">
                      <div className="border-b border-white/10 px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#D6B58F]">
                            <Clock className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-display text-lg font-bold">
                              Opening hours
                            </h3>
                            <p className="text-[10px] text-white/45">
                              Salon availability
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-0 px-6 py-3">
                        {openingHoursEntries.map(([day, hours]) => (
  <div
    key={day}
    className="flex items-center justify-between gap-3 border-b border-white/[0.08] py-3 last:border-0"
  >
    <span className="text-xs font-medium capitalize text-white/55">
      {day.toLowerCase()}
    </span>

    <span className="text-right text-xs font-semibold text-white">
      {formatOpeningHours(hours)}
    </span>
  </div>
))}
                      </div>

                      <div className="border-t border-white/10 bg-white/[0.04] px-6 py-4">
                        <div className="flex items-center gap-2 text-[10px] text-[#D6B58F]">
                          <CalendarDays className="h-3.5 w-3.5" />
                          <span>Check service availability before booking</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Booking prompt */}
                  <div className="rounded-[22px] border border-[#E8DCCF] bg-[#F7F1E9] p-5">
                    <div className="flex items-center gap-2 text-[#98734F]">
                      <Sparkles className="h-4 w-4" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                        Ready for a new look?
                      </span>
                    </div>

                    <p className="mt-3 font-display text-lg font-bold text-[#30231B]">
                      Explore the services
                    </p>

                    <p className="mt-2 text-xs leading-6 text-[#88796B]">
                      Find a treatment that suits your style and explore
                      the available booking options.
                    </p>

                    <a
                      href="#salon-services"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#85613F] transition-colors hover:text-[#2B2019]"
                    >
                      View services
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section
          id="salon-services"
          className="container-custom mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-20"
        >
          <div className="mb-9 flex flex-col justify-between gap-5 border-b border-[#EAE1D8] pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 text-[#A17A55]">
                <Sparkles className="h-4 w-4" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                  Find your perfect treatment
                </span>
              </div>

              <h2 className="font-display text-3xl font-bold tracking-tight text-[#241A15] sm:text-4xl">
                Explore our services.
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-[#887A70]">
                Discover the treatments offered by {salon.name} and
                choose the service that feels right for you.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E7DCCE] bg-white px-4 py-2.5 text-xs font-semibold text-[#80664D]">
              <Store className="h-4 w-4 text-[#A17A55]" />
              {services.length} {services.length === 1 ? 'service' : 'services'}
            </div>
          </div>

          {services.length === 0 ? (
            <div className="rounded-[26px] border border-[#EAE0D6] bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EFE7] text-[#98734F]">
                <Clock className="h-9 w-9" strokeWidth={1.5} />
              </div>

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
                Services coming soon
              </p>

              <h3 className="font-display text-2xl font-bold text-[#241A15]">
                Nothing listed just yet.
              </h3>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#887A70]">
                This salon hasn&apos;t added its services yet. Please check
                back soon for available treatments.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  salonId={salon.id}
                />
              ))}
            </div>
          )}
        </section>

        {/* POLICIES */}
        {hasPolicies && (
          <section className="container-custom mx-auto max-w-7xl px-4 pb-24 sm:px-6">
            <div className="overflow-hidden rounded-[28px] border border-[#EAE0D6] bg-white shadow-[0_12px_40px_-30px_rgba(36,26,21,0.25)]">

              <div className="flex flex-col gap-4 border-b border-[#EEE6DE] bg-[#FDFBF8] px-6 py-7 sm:flex-row sm:items-center sm:px-9">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0E7DC] text-[#98734F]">
                  <ShieldCheck className="h-6 w-6" strokeWidth={1.7} />
                </div>

                <div>
                  <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#A17A55]">
                    Before you book
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#241A15]">
                    Salon policies
                  </h2>
                  <p className="mt-1 text-xs text-[#918174]">
                    Please review the salon&apos;s policies before making an appointment.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#F0E9E1]">
                {salon.cancellationPolicy && (
                  <PolicyAccordion
                    title="Cancellation policy"
                    content={salon.cancellationPolicy}
                    isOpen={openPolicy === 'cancellation'}
                    onToggle={() =>
                      setOpenPolicy(
                        openPolicy === 'cancellation' ? null : 'cancellation'
                      )
                    }
                  />
                )}

                {salon.termsAndConditions && (
                  <PolicyAccordion
                    title="Terms & conditions"
                    content={salon.termsAndConditions}
                    isOpen={openPolicy === 'terms'}
                    onToggle={() =>
                      setOpenPolicy(openPolicy === 'terms' ? null : 'terms')
                    }
                  />
                )}

                {salon.privacyPolicy && (
                  <PolicyAccordion
                    title="Privacy policy"
                    content={salon.privacyPolicy}
                    isOpen={openPolicy === 'privacy'}
                    onToggle={() =>
                      setOpenPolicy(openPolicy === 'privacy' ? null : 'privacy')
                    }
                  />
                )}
              </div>
            </div>
          </section>
        )}

        {/* BOTTOM DISCOVERY BANNER */}
        <section className="container-custom mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-[28px] bg-[#2B2019]">
            <div className="pointer-events-none absolute -right-24 -top-36 h-80 w-80 rounded-full bg-[#C39C73]/15 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-7 px-7 py-10 sm:flex-row sm:items-center sm:px-10 sm:py-12">
              <div className="max-w-xl">
                <div className="mb-3 flex items-center gap-2 text-[#D6B58F]">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                    The KrownBraids experience
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Your next look starts here.
                </h2>

                <p className="mt-3 text-sm leading-7 text-white/60">
                  Explore more salons and find the right beauty
                  professional for your next appointment.
                </p>
              </div>

              <Link
                href="/salons"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D6B58F] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[#2B2019] transition-colors hover:bg-[#E5CCAD]"
              >
                Browse salons
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Contact information card                                            */
/* ------------------------------------------------------------------ */

function ContactCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-[#EAE0D6] bg-[#FCFAF7] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E9DF] text-[#98734F]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#A18F7E]">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold leading-6 text-[#49382D]">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Salon policy accordion                                              */
/* ------------------------------------------------------------------ */

function PolicyAccordion({
  title,
  content,
  isOpen,
  onToggle,
}: {
  title: string;
  content: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#FCFAF7] sm:px-9"
      >
        <span className="font-display text-base font-bold text-[#38291F]">
          {title}
        </span>

        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5EFE7] text-[#98734F] transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <ChevronDown className="h-4 w-4" />
        </span>
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="whitespace-pre-wrap px-6 pb-7 text-sm leading-8 text-[#786B60] sm:px-9">
            {content}
          </div>
        </div>
      </div>
    </div>
  );
}
