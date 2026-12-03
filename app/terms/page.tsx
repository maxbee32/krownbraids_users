
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  FileText,
  Heart,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';

const sections = [
  { id: 'about', title: 'About KrownBraids' },
  { id: 'platform', title: 'Using the platform' },
  { id: 'eligibility', title: 'Eligibility and accounts' },
  { id: 'bookings', title: 'Salon bookings' },
  { id: 'payments', title: 'Payments, cancellations and refunds' },
  { id: 'marketplace', title: 'Marketplace purchases' },
  { id: 'try-on', title: 'Virtual try-on' },
  { id: 'content', title: 'Reviews and your content' },
  { id: 'acceptable-use', title: 'Acceptable use' },
  { id: 'intellectual-property', title: 'Intellectual property' },
  { id: 'disclaimers', title: 'Disclaimers' },
  { id: 'liability', title: 'Limitation of liability' },
  { id: 'changes', title: 'Changes to these terms' },
  { id: 'law', title: 'Governing law and contact' },
];

function Section({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-28 border-b border-[#EAE4DC] py-10 last:border-0 sm:py-12"
    >
      <div className="mb-5 flex items-start gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2E9DC] text-xs font-bold text-[#96683C]">
          {number}
        </span>

        <h2 className="font-display text-xl font-semibold tracking-tight text-[#241912] sm:text-2xl">
          {title}
        </h2>
      </div>

      <div className="space-y-4 pl-0 text-[14px] leading-8 text-[#71665D] sm:pl-[52px] sm:text-[15px]">
        {children}
      </div>
    </section>
  );
}

function Bullet({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <CheckCircle2
        size={17}
        className="mt-1 shrink-0 text-[#A77A4D]"
      />
      <span>{children}</span>
    </li>
  );
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F8F6F2]">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#241912]">
        <div className="absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full border border-[#C49A6C]/10" />
        <div className="absolute -right-20 -top-28 h-[300px] w-[300px] rounded-full border border-[#C49A6C]/10" />
        <div className="absolute -bottom-32 left-[-100px] h-[300px] w-[300px] rounded-full bg-[#A16D3C]/10 blur-3xl" />

        <div className="container-custom relative py-16 sm:py-20 lg:py-24">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 text-sm text-white/55 transition-colors hover:text-[#D9B991]"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D9B991]/20 bg-white/[0.04] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9B991]">
              <FileText size={14} />
              Legal information
            </div>

            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Terms &amp;
              <span className="block text-[#D9B991]">
                Conditions
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              These terms explain the rules that apply when you
              browse KrownBraids, discover salons, book beauty
              services and shop through our marketplace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-white/45">
              <span className="flex items-center gap-2">
                <CalendarDays size={15} />
                Last updated: 5 October 2026
              </span>

              <span className="h-1 w-1 rounded-full bg-[#D9B991]" />

              <span>Customer terms</span>
            </div>
          </div>
        </div>
      </section>

      {/* Intro strip */}
      <section className="border-b border-[#EAE4DC] bg-white">
        <div className="container-custom py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EEE5]">
                <ShieldCheck
                  size={19}
                  className="text-[#A16D3C]"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#241912]">
                  Your experience matters
                </p>
                <p className="mt-1 text-xs leading-5 text-[#81756B]">
                  Please read these terms before using our services.
                </p>
              </div>
            </div>

            <Link
              href="/privacy"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#96683C] transition-colors hover:text-[#241912]"
            >
              Read our Privacy Policy
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="container-custom py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">

          {/* Table of contents */}
          <aside className="h-fit lg:sticky lg:top-28">
            <div className="rounded-2xl border border-[#EAE4DC] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(36,25,18,0.2)]">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                On this page
              </p>

              <nav className="space-y-1">
                {sections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-start gap-3 rounded-lg px-3 py-2.5 text-xs leading-5 text-[#71665D] transition-all hover:bg-[#F8F5F0] hover:text-[#96683C]"
                  >
                    <span className="w-5 shrink-0 text-[10px] font-semibold text-[#B5A99D]">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span className="flex-1">
                      {section.title}
                    </span>

                    <ChevronRight
                      size={13}
                      className="mt-0.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-5 rounded-2xl bg-[#241912] p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Heart
                  size={17}
                  className="text-[#D9B991]"
                />
              </div>

              <p className="font-display text-lg font-semibold text-white">
                Need some help?
              </p>

              <p className="mt-2 text-xs leading-6 text-white/50">
                If you have questions about these terms, our team
                is here to help.
              </p>

              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#D9B991] hover:text-white"
              >
                Contact us
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </aside>

          {/* Terms document */}
          <article className="min-w-0 rounded-2xl border border-[#EAE4DC] bg-white px-5 py-7 shadow-[0_10px_40px_-30px_rgba(36,25,18,0.25)] sm:px-10 sm:py-10">

            <div className="border-b border-[#EAE4DC] pb-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                Welcome to KrownBraids
              </p>

              <h2 className="mt-3 font-display text-2xl font-semibold text-[#241912]">
                Before you get started
              </h2>

              <p className="mt-4 text-sm leading-8 text-[#71665D]">
                Please read these Terms &amp; Conditions carefully.
                They explain your rights and responsibilities when
                using KrownBraids, including browsing salons,
                booking appointments, purchasing products and
                using our digital features.
              </p>

              <p className="mt-3 text-sm leading-8 text-[#71665D]">
                By creating an account, making a booking,
                purchasing a product or otherwise using the
                Platform, you agree to these Terms and our{' '}
                <Link
                  href="/privacy"
                  className="font-semibold text-[#96683C] underline underline-offset-4 hover:text-[#241912]"
                >
                  Privacy &amp; Data Protection Policy
                </Link>.
                If you do not agree, please do not use the Platform.
              </p>
            </div>

            <Section
              id="about"
              number="01"
              title="About KrownBraids"
            >
              <p>
                KrownBraids is operated by KrownBraids Ltd,
                a company registered in England and Wales.
              </p>

              <p>
                In these Terms, &quot;KrownBraids&quot;,
                &quot;we&quot;, &quot;us&quot; and &quot;our&quot;
                refer to KrownBraids Ltd. &quot;You&quot; and
                &quot;your&quot; refer to anyone accessing or
                using our Platform as a customer.
              </p>

              <p>
                For questions about these Terms, you can contact
                us using the details provided in the final section.
              </p>
            </Section>

            <Section
              id="platform"
              number="02"
              title="What KrownBraids is"
            >
              <p>
                KrownBraids is an online beauty discovery and
                marketplace platform designed to help customers
                explore hairstyles, discover salons and
                independent stylists, request appointments and
                purchase hair and beauty products.
              </p>

              <p>
                Our Platform may also provide features such as
                virtual hairstyle try-on, customer reviews,
                saved favourites and appointment management.
              </p>

              <p>
                Salons, stylists and suppliers listed on
                KrownBraids are independent providers. Unless
                expressly stated otherwise, they are not our
                employees or agents.
              </p>

              <p>
                Where you book a service or purchase goods from
                an independent provider, the agreement for that
                service or product is generally between you and
                that provider. KrownBraids facilitates discovery
                and transactions but does not itself perform
                salon services or manufacture the products
                listed by independent suppliers.
              </p>
            </Section>

            <Section
              id="eligibility"
              number="03"
              title="Eligibility and accounts"
            >
              <p>
                You must be at least 16 years old to create an
                account on KrownBraids.
              </p>

              <p>
                You must be at least 18 years old to make a paid
                booking, subscribe to a paid service or purchase
                where the law requires you to be an adult.
                Customers under 18 must obtain the consent of a
                parent or legal guardian before arranging a
                service, and the parent or guardian must attend
                where required by the provider or applicable law.
              </p>

              <ul className="space-y-3">
                <Bullet>
                  You must provide accurate and up-to-date
                  registration information.
                </Bullet>

                <Bullet>
                  You are responsible for keeping your account
                  login details secure.
                </Bullet>

                <Bullet>
                  You must notify us promptly if you believe
                  someone has accessed your account without
                  permission.
                </Bullet>

                <Bullet>
                  Your account must not be sold, transferred or
                  used to impersonate another person.
                </Bullet>
              </ul>

              <p>
                We may restrict or suspend accounts where we
                reasonably believe that account security has
                been compromised or these Terms have been
                breached.
              </p>
            </Section>

            <Section
              id="bookings"
              number="04"
              title="Salon bookings"
            >
              <div className="flex items-start gap-3 rounded-xl border border-[#EAE4DC] bg-[#FAF8F4] p-4">
                <CalendarDays
                  size={19}
                  className="mt-1 shrink-0 text-[#A16D3C]"
                />

                <p className="text-sm leading-7 text-[#62574E]">
                  A booking request is not necessarily a
                  confirmed appointment. Your appointment is
                  confirmed when the salon or stylist accepts
                  your request or when the Platform explicitly
                  confirms the booking.
                </p>
              </div>

              <p>
                Before submitting a booking, please review the
                service description, price, estimated duration,
                appointment date, location, deposit requirements
                and any conditions displayed by the provider.
              </p>

              <p>
                Salons and stylists are responsible for delivering
                the services they advertise. You should contact
                the provider directly if you need clarification
                about a particular hairstyle, service, appointment
                or preparation requirement.
              </p>

              <h3 className="font-semibold text-[#241912]">
                Allergies, sensitivities and patch tests
              </h3>

              <p>
                Hair treatments, extensions, adhesives, dyes and
                other beauty products may cause irritation,
                allergic reactions or other unwanted effects.
                Certain hairstyles may also cause scalp tension
                or discomfort.
              </p>

              <p>
                You should inform your provider about relevant
                allergies, sensitivities and scalp concerns
                before your appointment. Follow any appropriate
                patch-test recommendations and ask the provider
                about products or techniques you are unsure about.
              </p>

              <p>
                If you experience a reaction or discomfort,
                communicate with your provider and seek
                appropriate professional advice where necessary.
              </p>
            </Section>

            <Section
              id="payments"
              number="05"
              title="Payments, cancellations and refunds"
            >
              <div className="flex items-start gap-3 rounded-xl border border-[#EAE4DC] bg-[#FAF8F4] p-4">
                <CreditCard
                  size={19}
                  className="mt-1 shrink-0 text-[#A16D3C]"
                />

                <p className="text-sm leading-7 text-[#62574E]">
                  Prices, deposits and payment conditions are
                  displayed during the relevant booking or
                  checkout process.
                </p>
              </div>

              <p>
                Depending on the service or transaction, payment
                may be collected through the Platform or directly
                by the relevant provider.
              </p>

              <h3 className="font-semibold text-[#241912]">
                Cancellations
              </h3>

              <p>
                Each salon or stylist may have its own cancellation,
                rescheduling and deposit policy. These conditions
                should be reviewed before you confirm a booking.
              </p>

              <p>
                If you cancel late, fail to attend or request a
                change outside the provider&apos;s permitted
                cancellation period, you may lose some or all of
                a deposit where the applicable terms and law allow.
              </p>

              <h3 className="font-semibold text-[#241912]">
                Refunds
              </h3>

              <p>
                Refund requests relating to salon services should
                generally be raised with the provider responsible
                for the appointment. Refunds for products should
                generally be raised with the supplier.
              </p>

              <p>
                Where KrownBraids has collected a payment on
                behalf of a provider, we may assist with the
                payment process in accordance with the applicable
                transaction arrangements.
              </p>

              <p>
                Nothing in these Terms removes any refund,
                cancellation or other rights you have under
                applicable consumer protection laws.
              </p>
            </Section>

            <Section
              id="marketplace"
              number="06"
              title="Marketplace purchases"
            >
              <p>
                KrownBraids may allow you to browse and purchase
                products from independent marketplace suppliers.
                Product descriptions, images, prices and
                availability are provided for your consideration.
              </p>

              <p>
                Unless expressly stated otherwise, the supplier
                is responsible for fulfilling your order,
                providing accurate product information, handling
                delivery and dealing with returns or product
                complaints.
              </p>

              <ul className="space-y-3">
                <Bullet>
                  Review product descriptions, variations,
                  prices and delivery information before ordering.
                </Bullet>

                <Bullet>
                  Check the supplier&apos;s applicable delivery
                  and returns conditions.
                </Bullet>

                <Bullet>
                  Contact the supplier regarding missing,
                  incorrect or damaged products.
                </Bullet>

                <Bullet>
                  Retain your order confirmation and payment
                  information for reference.
                </Bullet>
              </ul>

              <p>
                Your statutory consumer rights remain unaffected,
                including applicable rights concerning faulty,
                misdescribed or undelivered goods.
              </p>
            </Section>

            <Section
              id="try-on"
              number="07"
              title="Virtual try-on"
            >
              <div className="flex items-start gap-3 rounded-xl border border-[#EAE4DC] bg-[#FAF8F4] p-4">
                <Sparkles
                  size={19}
                  className="mt-1 shrink-0 text-[#A16D3C]"
                />

                <p className="text-sm leading-7 text-[#62574E]">
                  Virtual try-on is provided as a visual preview
                  to help you explore different hairstyles and
                  looks.
                </p>
              </div>

              <p>
                Virtual try-on results are approximate and may
                vary depending on your device, camera, lighting,
                image quality and the hairstyle selected.
              </p>

              <p>
                A virtual preview does not guarantee that a
                hairstyle, colour, texture or final salon result
                will look exactly the same in real life.
              </p>

              <p>
                You should not rely exclusively on virtual
                try-on when making purchasing, treatment or
                appointment decisions.
              </p>

              <p>
                Camera access is optional. Where a feature
                requires access to your camera or uploaded
                photographs, you will be asked for the relevant
                permission. Our Privacy Policy explains how
                personal information and images are handled.
              </p>
            </Section>

            <Section
              id="content"
              number="08"
              title="Reviews and your content"
            >
              <p>
                You may be able to upload photographs, submit
                reviews, save content and interact with other
                features on KrownBraids.
              </p>

              <p>
                You retain ownership of content that you create
                and upload. However, by submitting content, you
                grant KrownBraids a non-exclusive, worldwide,
                royalty-free licence to host, store, display and
                use that content as necessary to operate,
                maintain and promote the Platform.
              </p>

              <p>
                You confirm that you have the necessary rights
                and permissions to upload any content you submit,
                including permission from people identifiable
                in photographs where required.
              </p>

              <h3 className="font-semibold text-[#241912]">
                Reviews
              </h3>

              <p>
                Reviews must reflect genuine experiences and
                must not be misleading, fabricated, abusive,
                discriminatory or unlawful.
              </p>

              <p>
                We may review, moderate or remove content that
                violates these Terms or applicable law.
              </p>
            </Section>

            <Section
              id="acceptable-use"
              number="09"
              title="Acceptable use"
            >
              You agree not to use KrownBraids to:

              <ul className="space-y-3">
                <Bullet>
                  Break any applicable law or violate another
                  person&apos;s rights.
                </Bullet>

                <Bullet>
                  Upload content that is abusive, threatening,
                  hateful, discriminatory or unlawful.
                </Bullet>

                <Bullet>
                  Upload another person&apos;s photographs or
                  personal information without appropriate
                  permission.
                </Bullet>

                <Bullet>
                  Harass, threaten, deceive or defraud another
                  customer, salon, stylist or supplier.
                </Bullet>

                <Bullet>
                  Create fake accounts, bookings, orders or
                  reviews.
                </Bullet>

                <Bullet>
                  Interfere with the operation, security or
                  availability of the Platform.
                </Bullet>

                <Bullet>
                  Attempt unauthorised access to our systems
                  or other users&apos; accounts.
                </Bullet>
              </ul>

              <p>
                We may remove content, restrict access or suspend
                accounts where we reasonably believe these Terms
                have been violated.
              </p>
            </Section>

            <Section
              id="intellectual-property"
              number="10"
              title="Intellectual property"
            >
              <p>
                The KrownBraids name, logo, branding, website
                design, software, original text and other
                materials are owned by or licensed to KrownBraids
                and are protected by intellectual property laws.
              </p>

              <p>
                You may use the Platform for its intended personal
                purposes. You must not copy, reproduce, distribute,
                modify or commercially exploit our intellectual
                property without prior written permission.
              </p>

              <p>
                Nothing in these Terms transfers ownership of
                our intellectual property to you.
              </p>
            </Section>

            <Section
              id="disclaimers"
              number="11"
              title="Disclaimers"
            >
              <p>
                We aim to keep KrownBraids available and
                functioning properly. However, the Platform is
                provided on an &quot;as available&quot; basis.
                We cannot guarantee uninterrupted access or
                that every feature will always be error-free.
              </p>

              <p>
                Salon availability, service descriptions,
                product listings, prices and other information
                may be provided or updated by independent
                providers. We encourage you to verify important
                details with the relevant provider before
                making a booking or purchase.
              </p>

              <p>
                Any hairstyle tutorials, beauty tips or
                hair-care information provided through the
                Platform are general information only. They
                are not medical, dermatological or professional
                treatment advice.
              </p>
            </Section>

            <Section
              id="liability"
              number="12"
              title="Limitation of liability"
            >
              <p>
                Nothing in these Terms excludes or limits
                liability for death or personal injury caused
                by our negligence, fraud or fraudulent
                misrepresentation, or any other liability
                that cannot legally be excluded or limited.
                Your statutory consumer rights are also
                unaffected.
              </p>

              <p>
                To the fullest extent permitted by law,
                KrownBraids is not responsible for:
              </p>

              <ul className="space-y-3">
                <Bullet>
                  The quality, safety, suitability or outcome
                  of services independently provided by salons
                  and stylists.
                </Bullet>

                <Bullet>
                  The quality, safety, accuracy or fulfilment
                  of products independently supplied through
                  the marketplace.
                </Bullet>

                <Bullet>
                  Actions or omissions of independent providers
                  or other Platform users.
                </Bullet>

                <Bullet>
                  Indirect or consequential losses, including
                  loss of profits, business opportunities or
                  goodwill, where such exclusions are permitted
                  by law.
                </Bullet>

                <Bullet>
                  Interruptions caused by circumstances beyond
                  our reasonable control.
                </Bullet>
              </ul>

              <p>
                Subject to the exclusions above and to the
                fullest extent permitted by law, our total
                liability to you for claims arising from the
                Platform during any 12-month period will not
                exceed the greater of the fees you paid directly
                to KrownBraids during that period or £100.
              </p>
            </Section>

            <Section
              id="changes"
              number="13"
              title="Changes to these terms"
            >
              <p>
                We may update these Terms from time to time to
                reflect changes to our services, technology,
                business operations or legal obligations.
              </p>

              <p>
                Where changes are material, we will take
                reasonable steps to notify customers through
                the Platform or by email.
              </p>

              <p>
                The updated Terms will include a revised
                effective or last-updated date. Your continued
                use of KrownBraids after changes take effect
                will be subject to the updated Terms, to the
                extent permitted by law.
              </p>
            </Section>

            <Section
              id="law"
              number="14"
              title="Governing law and contact"
            >
              <p>
                These Terms are governed by the laws of England
                and Wales.
              </p>

              <p>
                The courts of England and Wales will generally
                have jurisdiction over disputes relating to
                these Terms. If you are a consumer living in
                Scotland, Northern Ireland or another country,
                you may also benefit from mandatory consumer
                protections and local rights that apply to you.
              </p>

              <p>
                Before starting legal proceedings, we encourage
                you to contact us so we can attempt to resolve
                your concern informally.
              </p>

              <div className="rounded-2xl border border-[#EAE4DC] bg-[#FAF8F4] p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0E6D9]">
                    <UserRound
                      size={19}
                      className="text-[#96683C]"
                    />
                  </div>

                  <div>
                    <p className="font-display text-lg font-semibold text-[#241912]">
                      Contact KrownBraids
                    </p>
                    <p className="text-xs text-[#8A7E73]">
                      Questions about these Terms?
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-[#71665D]">
                  <p>
                    <strong className="text-[#241912]">
                      Company:
                    </strong>{' '}
                    KrownBraids Ltd
                  </p>

                  <p>
                    <strong className="text-[#241912]">
                      Registered office:
                    </strong>{' '}
                    [Insert registered office address]
                  </p>

                  <p>
                    <strong className="text-[#241912]">
                      Company number:
                    </strong>{' '}
                    [Insert company number]
                  </p>

                  <p>
                    <strong className="text-[#241912]">
                      Email:
                    </strong>{' '}
                    <a
                      href="mailto:legal@krownbraids.com"
                      className="font-semibold text-[#96683C] hover:underline"
                    >
                      legal@krownbraids.com
                    </a>
                  </p>
                </div>
              </div>
            </Section>

            {/* Closing */}
            <div className="mt-8 rounded-2xl bg-[#241912] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-[#D9B991]">
                <Heart size={17} />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                  KrownBraids
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                Your beauty journey, your way.
              </h3>

              <p className="mt-3 max-w-lg text-sm leading-7 text-white/55">
                Thank you for being part of KrownBraids.
                We look forward to helping you discover your
                next look.
              </p>

              <Link
                href="/salons"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D9B991] px-5 py-3 text-sm font-semibold text-[#241912] transition-all hover:bg-white"
              >
                Explore salons
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        </div>
      </div>

      <Footer />
    </main>
  );
}
