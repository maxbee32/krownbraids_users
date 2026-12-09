
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  ChevronDown,
  ArrowRight,
  Sparkles,
  CalendarDays,
  CreditCard,
  UserRound,
  Package,
  MessageCircle,
  HelpCircle,
  X,
} from 'lucide-react';

type FAQ = {
  question: string;
  answer: string;
  category: string;
};

const categories = [
  { name: 'All questions', icon: HelpCircle },
  { name: 'Bookings', icon: CalendarDays },
  { name: 'Payments', icon: CreditCard },
  { name: 'My account', icon: UserRound },
  { name: 'Suppliers', icon: Package },
];

const faqs: FAQ[] = [
  {
    category: 'Bookings',
    question: 'How do I book a salon appointment?',
    answer:
      'Browse the available salons and services on KrownBraids. Select a service you like, choose an available date and time, then follow the booking steps to confirm your appointment.',
  },
  {
    category: 'Bookings',
    question: 'Can I cancel or reschedule my appointment?',
    answer:
      'You can view your appointments from your account booking section. If cancellation or rescheduling is available for your booking, follow the options shown there. Please also check the salon’s cancellation policy before making changes.',
  },
  {
    category: 'Bookings',
    question: 'How can I see my upcoming appointments?',
    answer:
      'Sign in to your KrownBraids account and open the Bookings section. Your appointment details, including the salon, service, date and booking status, should appear there.',
  },
  {
    category: 'Bookings',
    question: 'What happens after I make a booking?',
    answer:
      'Your booking will be submitted to the platform and its status will be displayed in your account. Check your booking details for confirmation and any further instructions from the salon.',
  },
  {
    category: 'Payments',
    question: 'What payment methods can I use?',
    answer:
      'Available payment methods are displayed during checkout. The options may vary depending on the service and payment arrangements supported by the platform.',
  },
  {
    category: 'Payments',
    question: 'Is my payment information secure?',
    answer:
      'KrownBraids is designed to provide a secure booking and shopping experience. Payment processing is handled through the payment services integrated into the platform.',
  },
  {
    category: 'Payments',
    question: 'Can I get a refund?',
    answer:
      'Refund eligibility depends on the service or product purchased and the applicable cancellation or refund policy. Review the relevant policy and contact support if you need assistance.',
  },
  {
    category: 'My account',
    question: 'How do I create a KrownBraids account?',
    answer:
      'Select Register on the website and complete the required details. Once your account has been created, you can sign in to manage your bookings and account information.',
  },
  {
    category: 'My account',
    question: 'I forgot my password. What should I do?',
    answer:
      'Go to the login page and select Forgot password. Enter the email address associated with your account and follow the reset instructions if an account is registered with that address.',
  },
  {
    category: 'My account',
    question: 'How can I update my personal information?',
    answer:
      'Sign in to your account and visit your profile or account settings. Where profile editing is available, you can update the information provided there.',
  },
  {
    category: 'Suppliers',
    question: 'How can I get help with an order?',
    answer:
      'Review the order information available in your account. If you need further assistance, contact the KrownBraids support team with the relevant order details.',
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState('All questions');
  const [searchTerm, setSearchTerm] = useState('');
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const filteredFAQs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === 'All questions' ||
        faq.category === activeCategory;

      const matchesSearch =
        !query ||
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  const groupedFAQs = useMemo(() => {
    return categories
      .filter((category) => category.name !== 'All questions')
      .map((category) => ({
        ...category,
        questions: filteredFAQs.filter(
          (faq) => faq.category === category.name
        ),
      }))
      .filter((category) => category.questions.length > 0);
  }, [filteredFAQs]);

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setOpenQuestion(null);
  };

  const renderFAQ = (faq: FAQ, index: number) => {
    const isOpen = openQuestion === faq.question;

    return (
      <div
        key={faq.question}
        className={index !== 0 ? 'border-t border-[#EEE8E0]' : ''}
      >
        <button
          type="button"
          onClick={() =>
            setOpenQuestion(isOpen ? null : faq.question)
          }
          aria-expanded={isOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-5 text-left transition-colors hover:bg-[#FCFAF7] sm:gap-5 sm:px-7 sm:py-6"
        >
          <div className="min-w-0 flex-1">
            {activeCategory !== 'All questions' || searchTerm ? (
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-[#A16D3C]">
                {faq.category}
              </span>
            ) : null}

            <span className="block text-sm font-semibold leading-6 text-[#34271F] sm:text-[15px]">
              {faq.question}
            </span>
          </div>

          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
              isOpen
                ? 'rotate-180 bg-[#211812] text-white'
                : 'bg-[#F5F0E9] text-[#A16D3C]'
            }`}
          >
            <ChevronDown size={17} />
          </span>
        </button>

        {isOpen && (
          <div className="px-4 pb-6 sm:px-7">
            <div className="border-l-2 border-[#D9B991] pl-4">
              <p className="max-w-3xl text-sm leading-7 text-[#88796D]">
                {faq.answer}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F6F2] text-[#211812]">

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#211812] px-4 pb-14 pt-12 text-white sm:px-8 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-12 -top-20 h-[340px] w-[340px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-[400px] w-[400px] rounded-full bg-[#A16D3C]/20 blur-[100px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9B991]/25 bg-white/[0.06] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E4C6A2] sm:mb-7 sm:text-[11px]">
            <Sparkles size={14} />
            Here to help
          </div>

          <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
            Questions?
            <span className="mt-2 block font-normal italic text-[#D9B991]">
              We&apos;ve got answers.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/60 sm:mt-6 sm:text-base">
            Everything you need to know about booking appointments,
            discovering beauty professionals and enjoying your KrownBraids
            experience.
          </p>

          {/* Search */}
          <div className="group relative mx-auto mt-8 max-w-2xl sm:mt-10">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A3978B] transition-colors group-focus-within:text-[#A16D3C] sm:left-5" />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setOpenQuestion(null);
              }}
              placeholder="Search for answers..."
              className="h-14 w-full rounded-xl border border-white/10 bg-white pl-12 pr-11 text-sm text-[#211812] shadow-2xl outline-none transition-all placeholder:text-[#A3978B] focus:border-[#D9B991] focus:ring-4 focus:ring-[#D9B991]/15 sm:h-16 sm:rounded-2xl sm:pl-14 sm:pr-12"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setOpenQuestion(null);
                }}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#95877B] transition-colors hover:text-[#211812] sm:right-5"
              >
                <X size={19} />
              </button>
            )}
          </div>

          <p className="mt-4 text-[11px] text-white/40 sm:mt-5 sm:text-xs">
            Can&apos;t find what you&apos;re looking for? We&apos;re here to help.
          </p>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-14">

          {/* Categories */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-28">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C] sm:mb-5 sm:text-[11px]">
                Browse by topic
              </p>

              {/* Two-column mobile category grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-col">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const isActive = activeCategory === category.name;

                  return (
                    <button
                      key={category.name}
                      type="button"
                      onClick={() => handleCategoryChange(category.name)}
                      className={`flex min-h-[48px] items-center gap-2 rounded-xl px-3 py-3 text-left text-xs font-medium transition-all sm:gap-3 sm:px-4 sm:text-sm ${
                        isActive
                          ? 'bg-[#211812] text-white shadow-lg shadow-[#211812]/10'
                          : 'border border-[#E9E1D7] bg-white/60 text-[#76685C] hover:bg-white hover:text-[#211812] lg:border-transparent lg:bg-transparent'
                      }`}
                    >
                      <Icon
                        size={16}
                        className={`shrink-0 ${
                          isActive ? 'text-[#D9B991]' : 'text-[#A16D3C]'
                        }`}
                      />

                      <span className="min-w-0 flex-1 leading-4">
                        {category.name}
                      </span>

                      {isActive && (
                        <ArrowRight
                          size={14}
                          className="hidden shrink-0 lg:block"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Support card */}
              <div className="mt-6 hidden rounded-2xl border border-[#E9E1D7] bg-white p-6 lg:block">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F0E7] text-[#A16D3C]">
                  <MessageCircle size={21} />
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold">
                  Still need help?
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#88796D]">
                  Our support team is ready to help with your questions.
                </p>

                <Link
                  href="/contact"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#A16D3C] transition-colors hover:text-[#211812]"
                >
                  Contact support <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </aside>

          {/* Questions */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#E9E1D7] pb-5 sm:mb-8 sm:pb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A16D3C] sm:text-[11px]">
                  Frequently asked questions
                </p>

                <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
                  {activeCategory === 'All questions'
                    ? 'How can we help you?'
                    : activeCategory}
                </h2>
              </div>

              <span className="rounded-full border border-[#E9E1D7] bg-white px-3 py-2 text-[11px] font-semibold text-[#88796D] sm:px-4 sm:text-xs">
                {filteredFAQs.length} questions
              </span>
            </div>

            {filteredFAQs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DCCFC0] bg-white px-5 py-12 text-center sm:rounded-3xl sm:px-6 sm:py-16">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F0E7] text-[#A16D3C]">
                  <Search size={24} />
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold">
                  No answers found
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#88796D]">
                  Try another search term or select a different category.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setActiveCategory('All questions');
                    setOpenQuestion(null);
                  }}
                  className="mt-6 text-sm font-semibold text-[#A16D3C] hover:text-[#211812]"
                >
                  Clear filters
                </button>
              </div>
            ) : activeCategory === 'All questions' && !searchTerm ? (
              <div className="space-y-8 sm:space-y-10">
                {groupedFAQs.map((group) => {
                  const Icon = group.icon;

                  return (
                    <div key={group.name}>
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0E7DB] text-[#A16D3C]">
                          <Icon size={17} />
                        </div>

                        <h3 className="font-display text-lg font-semibold">
                          {group.name}
                        </h3>
                      </div>

                      <div className="overflow-hidden rounded-2xl border border-[#E9E1D7] bg-white">
                        {group.questions.map((faq, index) =>
                          renderFAQ(faq, index)
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#E9E1D7] bg-white">
                {filteredFAQs.map((faq, index) =>
                  renderFAQ(faq, index)
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="px-4 pb-12 sm:px-8 sm:pb-20">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#211812] px-5 py-10 text-center text-white sm:rounded-[30px] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#A16D3C]/20 blur-[80px]" />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D9B991]/20 bg-[#D9B991]/10 text-[#D9B991]">
              <MessageCircle size={25} />
            </div>

            <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9B991]">
              We&apos;re here for you
            </p>

            <h2 className="mt-3 font-display text-2xl font-semibold sm:text-4xl">
              Didn&apos;t find your answer?
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/55">
              Every great experience starts with feeling supported.
              Reach out to our team and we&apos;ll help point you in the right direction.
            </p>

            <Link
              href="/contact"
              className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#D9B991] px-6 py-4 text-sm font-bold text-[#211812] transition-all hover:-translate-y-0.5 hover:bg-white sm:mt-8 sm:w-auto sm:px-7"
            >
              Contact our team
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
