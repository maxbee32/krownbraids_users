
'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  ChevronRight,
  Cookie,
  Database,
  Globe2,
  LockKeyhole,
  Mail,
  Scale,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';

const sections = [
  { id: 'who', title: 'Who we are', icon: UserRound },
  { id: 'laws', title: 'Privacy laws', icon: Scale },
  { id: 'data', title: 'Data we collect', icon: Database },
  { id: 'camera', title: 'Virtual try-on and camera', icon: Camera },
  { id: 'sharing', title: 'Who we share data with', icon: ShieldCheck },
  { id: 'transfers', title: 'International transfers', icon: Globe2 },
  { id: 'cookies', title: 'Cookies and local storage', icon: Cookie },
  { id: 'security', title: 'Data security', icon: LockKeyhole },
  { id: 'rights', title: 'Your privacy rights', icon: Scale },
  { id: 'international-users', title: 'International users', icon: Globe2 },
  { id: 'children', title: 'Children', icon: UserRound },
  { id: 'changes', title: 'Policy updates', icon: ArrowRight },
  { id: 'contact', title: 'Contact us', icon: Mail },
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
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32 border-b border-[#EAE4DC] py-10 md:py-12">
      <div className="mb-5 flex items-start gap-4">
        <span className="mt-1 text-xs font-semibold tracking-[0.2em] text-[#A16D3C]">
          {number}
        </span>
        <h2 className="font-display text-2xl font-medium tracking-tight text-[#211812] md:text-3xl">
          {title}
        </h2>
      </div>
      <div className="space-y-5 pl-0 text-[15px] leading-8 text-[#6D6259] md:pl-10">
        {children}
      </div>
    </section>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-[13px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#A16D3C]" />
      <span>{children}</span>
    </li>
  );
}

const retentionRows = [
  {
    purpose: 'Account management',
    data: 'Name, email address, phone number, account preferences and login details.',
    retention: 'While your account is active, subject to necessary legal or security records.',
  },
  {
    purpose: 'Salon bookings',
    data: 'Booking reference, selected salon or stylist, service, appointment date, time and relevant booking notes.',
    retention: 'For the booking and afterwards where needed for customer support, disputes and legal obligations.',
  },
  {
    purpose: 'Marketplace orders',
    data: 'Order details, delivery information, order status and relevant transaction records.',
    retention: 'For order fulfilment, customer support, accounting and applicable legal requirements.',
  },
  {
    purpose: 'Payments',
    data: 'Payment status, transaction references and limited payment information supplied by payment providers.',
    retention: 'For accounting, fraud prevention, disputes and applicable legal requirements.',
  },
  {
    purpose: 'Reviews and ratings',
    data: 'Your review, rating and the display name associated with it.',
    retention: 'While the review remains published or until removal is appropriate.',
  },
  {
    purpose: 'Wishlist and preferences',
    data: 'Saved hairstyles, salons, services and other preferences.',
    retention: 'Until you remove the saved information or delete your account.',
  },
  {
    purpose: 'Customer support',
    data: 'Messages, enquiries and information you provide when contacting us.',
    retention: 'For as long as reasonably necessary to resolve and document the enquiry.',
  },
  {
    purpose: 'Security and service improvement',
    data: 'IP address, device and browser information, technical logs and error reports.',
    retention: 'For a limited period, generally up to 12 months unless a longer period is necessary.',
  },
  {
    purpose: 'Marketing',
    data: 'Email address and marketing preferences.',
    retention: 'Until you withdraw consent or unsubscribe, subject to any necessary suppression record.',
  },
  {
    purpose: 'Analytics',
    data: 'Usage events, pages visited and approximate location information.',
    retention: 'According to the analytics provider and the retention settings we configure.',
  },
];

export default function PrivacyPage() {
  const [activeSection, setActiveSection] = useState('who');
  const [mobileContentsOpen, setMobileContentsOpen] = useState(false);

  const navigateToSection = (id: string) => {
    setActiveSection(id);
    setMobileContentsOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <main className="min-h-screen bg-[#F8F6F2] text-[#211812]">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#211812]">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full border border-[#A16D3C]/20" />
        <div className="pointer-events-none absolute -right-12 -top-20 h-[320px] w-[320px] rounded-full border border-[#A16D3C]/20" />
        <div className="pointer-events-none absolute bottom-[-180px] left-[-100px] h-[360px] w-[360px] rounded-full bg-[#A16D3C]/10 blur-3xl" />

        <div className="container-custom relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="max-w-3xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C9A477]/30 bg-white/5 px-4 py-2">
              <ShieldCheck size={15} className="text-[#D9B991]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D9B991]">
                Your privacy matters
              </span>
            </div>

            <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-[#C9A477]">
              KrownBraids
            </p>

            <h1 className="font-display text-4xl font-medium leading-[1.12] tracking-tight text-[#FCFAF7] sm:text-5xl md:text-7xl">
              Privacy &amp; Data
              <span className="block italic text-[#D9B991]">Protection Policy</span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-[#D2C8BE] md:text-lg">
              Your trust is important to us. Learn how KrownBraids collects,
              uses, protects and shares your personal information when you
              use our platform.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4 text-xs text-[#C7B9AB]">
              <span className="rounded-full border border-white/15 px-4 py-2">
                Last updated: 27 November 2026
              </span>
              <span className="flex items-center gap-2">
                <LockKeyhole size={14} className="text-[#D9B991]" />
                Privacy-first approach
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="border-b border-[#EAE4DC] bg-white">
        <div className="container-custom mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="max-w-3xl">
            <p className="font-display text-xl leading-relaxed text-[#392B21] md:text-2xl">
              We want you to feel confident using KrownBraids. This policy
              explains what information we collect, why we need it, who may
              receive it and the choices available to you.
            </p>
          </div>
          <Link
            href="/terms"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#8C5D35] transition hover:text-[#211812]"
          >
            Read our Terms &amp; Conditions
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* Main content */}
      <div className="container-custom mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        {/* Mobile contents */}
        <div className="mb-8 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileContentsOpen(!mobileContentsOpen)}
            aria-expanded={mobileContentsOpen}
            className="flex w-full items-center justify-between rounded-2xl border border-[#E7DED3] bg-white px-5 py-4 text-left shadow-sm"
          >
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A16D3C]">
                On this page
              </span>
              <span className="mt-1 block text-sm font-semibold text-[#211812]">
                Privacy policy contents
              </span>
            </span>
            <ChevronDown
              size={19}
              className={`text-[#A16D3C] transition-transform ${
                mobileContentsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {mobileContentsOpen && (
            <nav className="mt-2 rounded-2xl border border-[#E7DED3] bg-white p-3">
              {sections.map((section, index) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => navigateToSection(section.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[#6D6259] transition hover:bg-[#F8F6F2] hover:text-[#211812]"
                  >
                    <Icon size={16} className="shrink-0 text-[#A16D3C]" />
                    <span className="flex-1">{section.title}</span>
                    <span className="text-xs text-[#B5A99C]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-20">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#A16D3C]">
                On this page
              </p>

              <nav className="space-y-1">
                {sections.map((section, index) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => navigateToSection(section.id)}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] transition ${
                        isActive
                          ? 'bg-[#EFE8DE] font-semibold text-[#211812]'
                          : 'text-[#85796F] hover:bg-white hover:text-[#211812]'
                      }`}
                    >
                      <Icon
                        size={16}
                        className={
                          isActive
                            ? 'text-[#A16D3C]'
                            : 'text-[#B5A99C] group-hover:text-[#A16D3C]'
                        }
                      />
                      <span className="flex-1">{section.title}</span>
                      <span className="text-[10px] text-[#B5A99C]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-9 rounded-2xl border border-[#E7DED3] bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F3ECE3] text-[#A16D3C]">
                  <Mail size={18} />
                </div>
                <h3 className="font-display text-lg text-[#211812]">
                  Have a privacy question?
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#81756B]">
                  Contact our team if you want to understand or exercise your
                  privacy rights.
                </p>
                <a
                  href="mailto:privacy@krownbraids.com"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#8C5D35] hover:text-[#211812]"
                >
                  Email our team
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </aside>

          {/* Policy article */}
          <article className="min-w-0">
            <div className="mb-10 rounded-2xl border border-[#E7DED3] bg-white p-6 md:p-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A16D3C]">
                Before you continue
              </p>
              <p className="mt-3 text-sm leading-7 text-[#6D6259]">
                This policy applies to customers who browse or use KrownBraids
                to discover hairstyles, explore salons, make appointments,
                purchase available products, save favourites, submit reviews
                or use other customer features. Some information may also be
                processed by the independent salon, stylist or supplier you
                choose to interact with.
              </p>
            </div>

            <Section id="who" number="01" title="Who we are">
              <p>
                KrownBraids is a platform designed to help customers discover
                beauty services, explore hairstyles, connect with salons and
                stylists, and access products and related features.
              </p>

              <p>
                For personal data that we collect and process through our
                platform, the organisation operating KrownBraids is generally
                the data controller. This means we decide why and how that
                information is used.
              </p>

              <div className="rounded-xl border border-[#E7DED3] bg-[#F8F6F2] p-5">
                <p className="font-semibold text-[#392B21]">
                  Data controller details
                </p>
                <div className="mt-3 space-y-2 text-sm">
                  <p>
                    <span className="font-medium text-[#392B21]">Company:</span>{' '}
                    KrownBraids Ltd
                  </p>
                  <p>
                    <span className="font-medium text-[#392B21]">
                      Registered office:
                    </span>{' '}
                    [Insert registered office address, United Kingdom]
                  </p>
                  <p>
                    <span className="font-medium text-[#392B21]">
                      Company number:
                    </span>{' '}
                    [Insert company number]
                  </p>
                  <p>
                    <span className="font-medium text-[#392B21]">
                      Privacy contact:
                    </span>{' '}
                    <a
                      href="mailto:privacy@krownbraids.com"
                      className="font-medium text-[#8C5D35] hover:underline"
                    >
                      privacy@krownbraids.com
                    </a>
                  </p>
                  <p>
                    <span className="font-medium text-[#392B21]">
                      ICO registration:
                    </span>{' '}
                    [Insert ICO registration number, if applicable]
                  </p>
                </div>
              </div>

              <p>
                Salons, stylists and suppliers may act as independent data
                controllers for information they receive directly from you
                or need to provide their services. Their own privacy practices
                may also apply. You should review their privacy information
                where appropriate.
              </p>
            </Section>

            <Section id="laws" number="02" title="Privacy laws this policy covers">
              <p>
                We aim to handle personal information in accordance with
                applicable data protection and privacy laws, including:
              </p>

              <ul className="space-y-3">
                <Bullet>
                  The UK General Data Protection Regulation (UK GDPR).
                </Bullet>
                <Bullet>
                  The Data Protection Act 2018.
                </Bullet>
                <Bullet>
                  The Privacy and Electronic Communications Regulations
                  (PECR), including applicable cookie and electronic marketing
                  rules.
                </Bullet>
                <Bullet>
                  The EU General Data Protection Regulation (EU GDPR) and
                  applicable European privacy requirements where relevant.
                </Bullet>
                <Bullet>
                  Other privacy laws that may apply depending on where you
                  live, including California privacy laws where applicable.
                </Bullet>
              </ul>

              <p>
                The specific rights available to you may depend on your
                location and the laws that apply to the processing of your
                information.
              </p>
            </Section>

            <Section id="data" number="03" title="What information we collect and why">
              <p>
                The information we collect depends on how you use KrownBraids.
                We may collect information you provide directly, information
                generated when you use the platform, and limited information
                received from service providers involved in delivering our
                services.
              </p>

              <h3 className="font-semibold text-[#392B21]">
                Information you provide
              </h3>

              <ul className="space-y-3">
                <Bullet>
                  <strong className="text-[#392B21]">Account details:</strong>{' '}
                  your name, email address, phone number, password credentials
                  and account preferences.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Booking information:</strong>{' '}
                  the salon or stylist you select, chosen service, appointment
                  date and time, booking reference and any notes you provide.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Order information:</strong>{' '}
                  products purchased, order details, delivery information and
                  order status where marketplace purchasing is available.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Reviews:</strong>{' '}
                  ratings, comments and the display name associated with your
                  review.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Saved preferences:</strong>{' '}
                  hairstyles, salons, services, bookmarks and wishlist items.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Support enquiries:</strong>{' '}
                  messages and information you provide when contacting our
                  customer support team.
                </Bullet>
              </ul>

              <h3 className="pt-3 font-semibold text-[#392B21]">
                Information collected automatically
              </h3>

              <ul className="space-y-3">
                <Bullet>
                  <strong className="text-[#392B21]">Technical information:</strong>{' '}
                  IP address, browser type, device information, operating
                  system and technical logs.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Usage information:</strong>{' '}
                  pages visited, features used, interactions and general
                  platform activity, where analytics are enabled.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Approximate location:</strong>{' '}
                  general location information, such as city or country, where
                  available from your device or connection.
                </Bullet>
              </ul>

              <h3 className="pt-3 font-semibold text-[#392B21]">
                How we use your information
              </h3>

              <p>
                We use personal information only where we have an appropriate
                legal basis. Depending on the purpose, this may include:
              </p>

              <ul className="space-y-3">
                <Bullet>
                  <strong className="text-[#392B21]">Contract:</strong>{' '}
                  to create your account, process bookings, manage orders and
                  provide features you request.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Legitimate interests:</strong>{' '}
                  to maintain platform security, prevent fraud, respond to
                  enquiries and improve our services, where those interests
                  do not override your rights.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Legal obligation:</strong>{' '}
                  to maintain required records and comply with applicable law.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Consent:</strong>{' '}
                  where required, for example for certain optional cookies,
                  marketing communications or special-category information.
                </Bullet>
              </ul>

              <h3 className="pt-3 font-semibold text-[#392B21]">
                Information retention
              </h3>

              <p>
                We keep personal information only for as long as reasonably
                necessary for the purposes described in this policy, including
                providing services, resolving disputes, maintaining records
                and meeting legal obligations.
              </p>

              <div className="overflow-hidden rounded-xl border border-[#E7DED3] bg-white">
                <div className="border-b border-[#E7DED3] bg-[#F3ECE3] px-5 py-4">
                  <p className="text-sm font-semibold text-[#392B21]">
                    Data retention overview
                  </p>
                  <p className="mt-1 text-xs text-[#81756B]">
                    Typical retention approach by information category
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-xs">
                    <thead className="bg-[#FAF8F5] text-[#392B21]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Purpose</th>
                        <th className="px-4 py-3 font-semibold">Information</th>
                        <th className="px-4 py-3 font-semibold">
                          Retention approach
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {retentionRows.map((row) => (
                        <tr
                          key={row.purpose}
                          className="border-t border-[#EEE8E0] align-top"
                        >
                          <td className="px-4 py-4 font-semibold text-[#392B21]">
                            {row.purpose}
                          </td>
                          <td className="px-4 py-4 leading-6 text-[#6D6259]">
                            {row.data}
                          </td>
                          <td className="px-4 py-4 leading-6 text-[#6D6259]">
                            {row.retention}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="text-sm">
                These are general retention approaches, not a guarantee that
                every record is deleted at a particular time. Actual retention
                periods should be set in our internal retention schedule.
                Certain records may need to be retained longer where required
                by law or to establish, exercise or defend legal claims.
              </p>

              <h3 className="pt-3 font-semibold text-[#392B21]">
                Sensitive information
              </h3>

              <p>
                Please avoid including sensitive personal information in
                ordinary booking notes or messages unless it is genuinely
                necessary. If you choose to provide information about your
                health, such as an allergy or scalp condition, this may be
                special-category personal data under applicable privacy law.
                We will only process it where an appropriate legal condition
                applies, which may include your explicit consent.
              </p>

              <p>
                We do not intend to make decisions about you that produce
                legal or similarly significant effects solely through
                automated processing.
              </p>
            </Section>

            <Section id="camera" number="04" title="Virtual try-on and your camera">
              <p>
                KrownBraids may offer virtual try-on features that allow you
                to preview hairstyles using your device camera or an image.
              </p>

              <div className="rounded-xl border border-[#E7DED3] bg-[#F8F6F2] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE4D7] text-[#A16D3C]">
                    <Camera size={19} />
                  </div>
                  <p className="font-semibold text-[#392B21]">
                    Camera permission is your choice
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[#6D6259]">
                  Your browser or device may ask you to grant camera access
                  before a live try-on can work. You can decline or withdraw
                  that permission through your browser or device settings.
                </p>
              </div>

              <p>
                Where the try-on is processed entirely on your device, the
                live camera feed is not uploaded to KrownBraids by that
                feature. If you choose to capture, upload or share an image,
                the image may be processed or stored as explained at the point
                you use that feature.
              </p>

              <p>
                We do not intend to use camera images to identify you. We will
                provide additional information if a feature changes how images
                are processed or introduces a new form of image analysis.
              </p>
            </Section>

            <Section id="sharing" number="05" title="Who we share your information with">
              <p>
                We may share relevant personal information with trusted
                organisations where necessary to operate KrownBraids, provide
                the services you request or meet legal obligations.
              </p>

              <ul className="space-y-4">
                <Bullet>
                  <strong className="text-[#392B21]">
                    Salons and stylists:
                  </strong>{' '}
                  when you make a booking or contact a provider, we may share
                  the details needed to manage your appointment and provide
                  the service.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Marketplace suppliers:
                  </strong>{' '}
                  where you place an order, relevant order and delivery details
                  may be shared with the supplier responsible for fulfilling
                  it.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Hosting and infrastructure providers:
                  </strong>{' '}
                  organisations that help us host the platform, store data,
                  maintain databases and provide technical services.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Payment providers:
                  </strong>{' '}
                  payment processors that securely handle transactions and
                  provide payment confirmations. Your card details are
                  generally handled by the payment provider rather than stored
                  directly by KrownBraids.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Authentication providers:
                  </strong>{' '}
                  providers that help verify your account or enable sign-in
                  methods you choose to use.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Email and communication providers:
                  </strong>{' '}
                  services used to send account notifications, booking
                  updates, verification messages and other communications.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Professional advisers:
                  </strong>{' '}
                  lawyers, accountants, insurers and other advisers where
                  necessary for legitimate business purposes.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Authorities and regulators:
                  </strong>{' '}
                  where disclosure is required by law or necessary to protect
                  our rights, users or the public.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">
                    Business transfers:
                  </strong>{' '}
                  a potential buyer or successor if KrownBraids is involved in
                  a merger, acquisition, sale or restructuring, subject to
                  appropriate protections.
                </Bullet>
              </ul>

              <p>
                Where a service provider processes personal data on our
                behalf, we take appropriate steps to require confidentiality,
                security and suitable data protection terms. Some providers,
                such as independent salons and suppliers, may instead act as
                separate data controllers for their own services.
              </p>

              <p>
                We do not sell your personal information for money.
              </p>
            </Section>

            <Section id="transfers" number="06" title="International data transfers">
              <p>
                KrownBraids and its service providers may operate in different
                countries. This means your personal information may be
                processed or stored outside the United Kingdom or European
                Economic Area.
              </p>

              <p>
                Where personal data is transferred internationally, we will
                use an appropriate transfer mechanism where required by
                applicable law. This may include:
              </p>

              <ul className="space-y-3">
                <Bullet>
                  A relevant adequacy decision recognising that a country
                  provides an adequate level of data protection.
                </Bullet>
                <Bullet>
                  The UK International Data Transfer Agreement or UK Addendum
                  to the EU Standard Contractual Clauses, where appropriate.
                </Bullet>
                <Bullet>
                  EU Standard Contractual Clauses and additional safeguards
                  where required.
                </Bullet>
              </ul>

              <p>
                You can contact us if you would like more information about
                international transfers relevant to your personal data.
              </p>
            </Section>

            <Section id="cookies" number="07" title="Cookies and local storage">
              <p>
                KrownBraids may use cookies and similar technologies to make
                the platform work, remember your preferences, maintain your
                session and understand how the platform is used.
              </p>

              <h3 className="font-semibold text-[#392B21]">
                Strictly necessary technologies
              </h3>
              <p>
                These may be used for essential functions such as keeping you
                signed in, protecting your account, remembering necessary
                settings and supporting secure platform operation. Where
                permitted by law, these do not require consent.
              </p>

              <h3 className="font-semibold text-[#392B21]">
                Optional analytics and marketing technologies
              </h3>
              <p>
                Where we use optional analytics or marketing cookies that
                require consent, we will ask for your permission before
                activating them. You can change or withdraw your preferences
                through the available cookie controls.
              </p>

              <p>
                Your browser may also allow you to block or delete cookies.
                Some platform features may not work correctly if essential
                storage is disabled.
              </p>

              <p>
                Local storage may be used by your browser to remember
                preferences or saved items. It is not necessarily the same
                as a cookie, but it can also store information on your device.
              </p>
            </Section>

            <Section id="security" number="08" title="How we protect your information">
              <p>
                We take reasonable technical and organisational measures
                designed to protect personal information against accidental
                loss, unauthorised access, alteration or disclosure.
              </p>

              <p>Depending on the feature and the information involved, these measures may include:</p>

              <ul className="space-y-3">
                <Bullet>
                  HTTPS encryption when information is transmitted between
                  your browser and our platform.
                </Bullet>
                <Bullet>
                  Secure password storage and appropriate authentication
                  controls.
                </Bullet>
                <Bullet>
                  Access restrictions designed to limit who can view personal
                  information.
                </Bullet>
                <Bullet>
                  Security monitoring, technical logging and measures to
                  identify suspicious activity.
                </Bullet>
                <Bullet>
                  Security requirements for service providers that process
                  information on our behalf.
                </Bullet>
              </ul>

              <p>
                No website, application or method of electronic storage can
                be guaranteed to be completely secure. We therefore cannot
                promise absolute security, but we work to protect the
                information entrusted to us.
              </p>

              <p>
                If a personal data breach occurs, we will assess it and notify
                the relevant regulator and affected individuals where required
                by applicable law.
              </p>
            </Section>

            <Section id="rights" number="09" title="Your privacy rights">
              <p>
                Depending on the privacy laws that apply to you, you may have
                the right to:
              </p>

              <ul className="space-y-3">
                <Bullet>
                  <strong className="text-[#392B21]">Access:</strong>{' '}
                  request a copy of the personal information we hold about you.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Correction:</strong>{' '}
                  ask us to correct inaccurate or incomplete information.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Erasure:</strong>{' '}
                  ask us to delete your personal information where the law
                  gives you that right.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Restriction:</strong>{' '}
                  ask us to limit how we use your information in certain
                  circumstances.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Objection:</strong>{' '}
                  object to certain types of processing, including direct
                  marketing.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Portability:</strong>{' '}
                  request certain information in a commonly used, machine-readable
                  format where the right applies.
                </Bullet>
                <Bullet>
                  <strong className="text-[#392B21]">Withdraw consent:</strong>{' '}
                  withdraw consent where we rely on it. This does not affect
                  processing that took place before withdrawal.
                </Bullet>
              </ul>

              <div className="rounded-xl border border-[#E7DED3] bg-[#F8F6F2] p-5">
                <p className="font-semibold text-[#392B21]">
                  How to make a privacy request
                </p>
                <p className="mt-2 text-sm leading-7">
                  Email{' '}
                  <a
                    href="mailto:privacy@krownbraids.com"
                    className="font-semibold text-[#8C5D35] hover:underline"
                  >
                    privacy@krownbraids.com
                  </a>{' '}
                  and explain what you would like us to do. We may need to
                  verify your identity before responding.
                </p>
              </div>

              <p>
                We normally respond within one month of receiving a valid
                request. Where permitted by law, this period may be extended
                by up to two additional months for complex or multiple
                requests. We will explain if an extension is necessary.
              </p>

              <p>
                Most requests are free. We may charge a reasonable fee or
                refuse a request where the law permits this, for example
                where a request is manifestly unfounded or excessive.
              </p>

              <p>
                You also have the right to complain to the UK Information
                Commissioner&apos;s Office (ICO) or, where applicable, your
                local data protection authority.
              </p>

              <p>
                UK ICO website:{' '}
                <a
                  href="https://ico.org.uk/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#8C5D35] hover:underline"
                >
                  ico.org.uk
                  <ArrowUpRight className="ml-1 inline" size={13} />
                </a>
              </p>
            </Section>

            <Section
              id="international-users"
              number="10"
              title="Users outside the UK and EU"
            >
              <p>
                KrownBraids may be accessed by customers in different
                countries. Your privacy rights will depend on the laws
                applicable to your location.
              </p>

              <p>
                For example, where California privacy laws apply, eligible
                residents may have rights to:
              </p>

              <ul className="space-y-3">
                <Bullet>
                  Know what categories of personal information are collected,
                  used and disclosed.
                </Bullet>
                <Bullet>
                  Request access to or deletion of certain personal
                  information.
                </Bullet>
                <Bullet>
                  Request correction of inaccurate personal information.
                </Bullet>
                <Bullet>
                  Opt out of certain sales or sharing of personal information,
                  where applicable.
                </Bullet>
                <Bullet>
                  Exercise privacy rights without unlawful discrimination.
                </Bullet>
              </ul>

              <p>
                We do not sell personal information for money. If our use of
                advertising or analytics technologies amounts to a regulated
                form of sharing under a law that applies to you, we will
                provide the relevant choices and controls.
              </p>

              <p>
                To exercise a privacy right, contact us at{' '}
                <a
                  href="mailto:privacy@krownbraids.com"
                  className="font-semibold text-[#8C5D35] hover:underline"
                >
                  privacy@krownbraids.com
                </a>.
              </p>
            </Section>

            <Section id="children" number="11" title="Children's privacy">
              <p>
                KrownBraids is not intended for children under the age of 16.
                We do not knowingly collect personal information from
                children under 16 through an account intended for general
                customer use.
              </p>

              <p>
                If you believe a child under 16 has provided personal
                information to us, please contact us. We will review the
                circumstances and take appropriate steps, which may include
                deleting the information where required.
              </p>

              <p>
                If you are a parent or guardian with a concern about a
                child&apos;s information, you can contact us at{' '}
                <a
                  href="mailto:privacy@krownbraids.com"
                  className="font-semibold text-[#8C5D35] hover:underline"
                >
                  privacy@krownbraids.com
                </a>.
              </p>
            </Section>

            <Section id="changes" number="12" title="Changes to this policy">
              <p>
                We may update this Privacy Policy as KrownBraids develops,
                our services change or privacy laws are updated.
              </p>

              <p>
                When we make changes, we will publish the revised policy on
                this page and update the last updated date. Where a change is
                significant, we may also notify you by email or through the
                platform where appropriate.
              </p>

              <p>
                We encourage you to review this page periodically so you
                understand how your information is handled.
              </p>

              <p>
                You can also read our{' '}
                <Link
                  href="/terms"
                  className="font-semibold text-[#8C5D35] hover:underline"
                >
                  Terms &amp; Conditions
                </Link>{' '}
                for information about using KrownBraids.
              </p>
            </Section>

            <Section id="contact" number="13" title="Contact us">
              <p>
                If you have questions about this policy, want to understand
                how your information is used or wish to exercise your privacy
                rights, please contact us.
              </p>

              <div className="overflow-hidden rounded-2xl border border-[#E7DED3] bg-white">
                <div className="bg-[#211812] px-6 py-6 md:px-8">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D9B991]/30 bg-white/5 text-[#D9B991]">
                    <Mail size={20} />
                  </div>
                  <h3 className="mt-4 font-display text-2xl text-[#FCFAF7]">
                    We are here to help.
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#C7B9AB]">
                    Get in touch with our team about your personal information
                    and privacy.
                  </p>
                </div>

                <div className="space-y-4 p-6 md:p-8">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                      Company
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#392B21]">
                      KrownBraids Ltd
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                      Registered office
                    </p>
                    <p className="mt-1 text-sm text-[#6D6259]">
                      [Insert registered office address, United Kingdom]
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C]">
                      Email
                    </p>
                    <a
                      href="mailto:privacy@krownbraids.com"
                      className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[#8C5D35] hover:underline"
                    >
                      privacy@krownbraids.com
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </Section>

            {/* Bottom CTA */}
            <div className="mt-12 rounded-2xl bg-[#EFE8DE] p-7 md:p-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A16D3C]">
                KrownBraids
              </p>
              <h2 className="mt-3 max-w-lg font-display text-3xl leading-tight text-[#211812] md:text-4xl">
                Beauty experiences built around trust.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#6D6259]">
                Explore hairstyles, discover salons and enjoy a more
                connected beauty experience with KrownBraids.
              </p>
              <Link
                href="/"
                className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#211812] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#49372A]"
              >
                Explore KrownBraids
                <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        </div>
      </div>

      <Footer />
    </main>
  );
}
