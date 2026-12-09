// app/contact/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  User,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Header from '../components/Header';
import Footer from '../components/Footer';

const CONTACT_REASONS = [
  { value: '', label: 'Select a topic…' },
  { value: 'general', label: 'General question' },
  { value: 'booking', label: 'Help with a booking' },
  { value: 'salon', label: 'Salon partnership' },
  { value: 'payment', label: 'Payment or refund' },
  { value: 'technical', label: 'Technical issue' },
  { value: 'feedback', label: 'Feedback or suggestion' },
];

export default function ContactPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError(null);
  };

  const validate = (): string | null => {
    if (!form.name.trim()) return 'Your name is required';
    if (!form.email.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return 'Enter a valid email';
    if (!form.subject) return 'Pick a topic';
    if (!form.message.trim()) return 'Write a message';
    if (form.message.trim().length < 10)
      return 'Please add a little more detail (10+ characters)';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          subject: form.subject,
          message: form.message.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not send your message');
      }

      setSent(true);
      toast.success('Message sent — we will be in touch soon');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewMessage = () => {
    setSent(false);
    setForm({ name: '', email: '', subject: '', message: '' });
    setError(null);
  };

  const inputClass =
    'w-full pl-11 pr-4 py-3.5 bg-espresso-50 border border-espresso-200 rounded-xl text-espresso-950 placeholder-espresso-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/15 transition-all outline-none text-sm';
  const labelClass = 'block text-sm font-semibold text-espresso-900 mb-1.5';
  const iconClass =
    'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-espresso-400';
  const selectClass =
    'w-full pl-11 pr-10 py-3.5 bg-espresso-50 border border-espresso-200 rounded-xl text-espresso-950 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/15 transition-all outline-none text-sm appearance-none cursor-pointer';

  return (
    <>
      <Header />

      <main className="min-h-screen bg-espresso-50 py-12 px-4">
        <div className="container-custom max-w-6xl">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 text-espresso-500 hover:text-espresso-950 mb-6 font-medium text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </button>

          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-xs font-semibold tracking-[0.15em] text-primary-600 uppercase mb-2">
              Get in touch
            </p>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-espresso-950">
              We&apos;d love to hear from you
            </h1>
            <p className="text-base text-espresso-500 mt-3 max-w-xl mx-auto">
              Questions about a booking, a salon partnership, or the app — send
              us a message and we&apos;ll get back to you within one working
              day.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-[0_20px_60px_-15px_rgba(42,34,31,0.05)]">
                <h2 className="font-display font-bold text-espresso-950 text-lg mb-4">
                  Contact details
                </h2>
                <ul className="space-y-4">
                  <li>
                    <a
                      href="mailto:hello@krownbraids.com"
                      className="group flex items-start gap-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-100 transition-colors">
                        <Mail className="w-4 h-4 text-primary-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500 mb-0.5">
                          Email
                        </p>
                        <p className="text-sm font-medium text-espresso-950 group-hover:text-primary-600 transition-colors break-all">
                          hello@krownbraids.com
                        </p>
                      </div>
                    </a>
                  </li>

                  <li>
                    <a
                      href="tel:+447482812345"
                      className="group flex items-start gap-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-100 transition-colors">
                        <Phone className="w-4 h-4 text-primary-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500 mb-0.5">
                          Phone
                        </p>
                        <p className="text-sm font-medium text-espresso-950 group-hover:text-primary-600 transition-colors">
                          +44 7482 812345
                        </p>
                      </div>
                    </a>
                  </li>

                  <li className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500 mb-0.5">
                        Office
                      </p>
                      <p className="text-sm font-medium text-espresso-950">
                        London, United Kingdom
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500 mb-0.5">
                        Hours
                      </p>
                      <p className="text-sm font-medium text-espresso-950">
                        Mon–Fri · 9am–6pm GMT
                      </p>
                      <p className="text-xs text-espresso-500 mt-0.5">
                        We reply to messages within one working day
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-[0_20px_60px_-15px_rgba(42,34,31,0.05)]">
                <h2 className="font-display font-bold text-espresso-950 text-lg mb-4">
                  Follow along
                </h2>
                <div className="flex gap-2">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-xl bg-espresso-50 border border-espresso-100 hover:bg-primary-50 hover:border-primary-200 flex items-center justify-center transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4 text-espresso-700" />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-10 h-10 rounded-xl bg-espresso-50 border border-espresso-100 hover:bg-primary-50 hover:border-primary-200 flex items-center justify-center transition-colors"
                  >
                    <FacebookIcon className="w-4 h-4 text-espresso-700" />
                  </a>
                  <a
                    href="https://twitter.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter"
                    className="w-10 h-10 rounded-xl bg-espresso-50 border border-espresso-100 hover:bg-primary-50 hover:border-primary-200 flex items-center justify-center transition-colors"
                  >
                    <TwitterIcon className="w-4 h-4 text-espresso-700" />
                  </a>
                  <a
                    href="https://tiktok.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok"
                    className="w-10 h-10 rounded-xl bg-espresso-50 border border-espresso-100 hover:bg-primary-50 hover:border-primary-200 flex items-center justify-center transition-colors"
                  >
                    <TiktokIcon className="w-4 h-4 text-espresso-700" />
                  </a>
                </div>
                <p className="text-xs text-espresso-500 mt-4 leading-relaxed">
                  Fastest replies happen on Instagram DMs — we see them first.
                </p>
              </div> */}

              <div className="bg-primary-50 rounded-2xl border border-primary-200 p-5">
                <p className="text-sm font-semibold text-espresso-950 mb-1">
                  Looking for something specific?
                </p>
                <p className="text-xs text-espresso-600 leading-relaxed">
                  Many questions are already answered on our{' '}
                  <Link
                    href="/faq"
                    className="text-primary-700 font-semibold hover:underline"
                  >
                    FAQ page
                  </Link>
                  . Try there first for the quickest answer.
                </p>
              </div>
            </div>

            {/* Right column — form */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl border border-espresso-100 p-6 sm:p-8 shadow-[0_20px_60px_-15px_rgba(42,34,31,0.08)]">
                {sent ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-espresso-950 mb-2">
                      Message sent
                    </h2>
                    <p className="text-espresso-500 text-sm max-w-md mx-auto leading-relaxed">
                      Thanks for reaching out — we&apos;ve received your message
                      and will reply to{' '}
                      <span className="font-semibold text-espresso-950">
                        {form.email}
                      </span>{' '}
                      within one working day.
                    </p>
                    <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                      <button
                        onClick={handleNewMessage}
                        className="px-5 py-2.5 bg-espresso-950 text-white font-semibold text-sm rounded-xl hover:bg-espresso-800 transition-colors"
                      >
                        Send another message
                      </button>
                      <Link
                        href="/"
                        className="px-5 py-2.5 bg-white text-espresso-700 font-semibold text-sm rounded-xl border border-espresso-200 hover:bg-espresso-50 transition-colors"
                      >
                        Back to home
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h2 className="font-display font-bold text-espresso-950 text-xl mb-1">
                        Send us a message
                      </h2>
                      <p className="text-sm text-espresso-500">
                        Fill in the form and we&apos;ll get back to you.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="name" className={labelClass}>
                            Your name
                          </label>
                          <div className="relative">
                            <User className={iconClass} />
                            <input
                              id="name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              value={form.name}
                              onChange={handleChange}
                              placeholder="Your full name"
                              className={inputClass}
                              disabled={submitting}
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="email" className={labelClass}>
                            Email
                          </label>
                          <div className="relative">
                            <Mail className={iconClass} />
                            <input
                              id="email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              value={form.email}
                              onChange={handleChange}
                              placeholder="you@example.com"
                              className={inputClass}
                              disabled={submitting}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="subject" className={labelClass}>
                          What&apos;s it about?
                        </label>
                        <div className="relative">
                          <MessageSquare className={iconClass} />
                          <select
                            id="subject"
                            name="subject"
                            value={form.subject}
                            onChange={handleChange}
                            className={selectClass}
                            disabled={submitting}
                          >
                            {CONTACT_REASONS.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="message" className={labelClass}>
                          Message
                        </label>
                        <div className="relative">
                          <MessageSquare className="absolute left-3.5 top-4 w-4 h-4 text-espresso-400" />
                          <textarea
                            id="message"
                            name="message"
                            rows={6}
                            value={form.message}
                            onChange={handleChange}
                            placeholder="Tell us what you need help with…"
                            className={`${inputClass} resize-none pt-3.5`}
                            disabled={submitting}
                          />
                        </div>
                        <p className="text-xs text-espresso-400 mt-1.5">
                          {form.message.length} / 2000 characters
                        </p>
                      </div>

                      {error && (
                        <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl">
                          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-red-700 font-medium">
                            {error}
                          </p>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 bg-espresso-950 text-white font-bold rounded-xl transition-all hover:bg-primary-500 hover:text-espresso-950 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-espresso-950/10"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Sending…
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            Send message
                          </>
                        )}
                      </button>

                      <p className="text-xs text-espresso-500 text-center">
                        By sending, you agree to our{' '}
                        <Link
                          href="/privacy"
                          className="text-primary-700 hover:underline font-medium"
                        >
                          privacy policy
                        </Link>
                        .
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

/* ─── Brand SVG icons (lucide-react no longer ships any of these) ─── */

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.8c-3.15 0-3.5.01-4.74.07-1.14.05-1.76.24-2.17.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.41-.35 1.03-.4 2.17-.06 1.24-.07 1.6-.07 4.74s.01 3.5.07 4.74c.05 1.14.24 1.76.4 2.17.21.55.47.94.88 1.35.41.41.8.67 1.35.88.41.16 1.03.35 2.17.4 1.24.06 1.6.07 4.74.07s3.5-.01 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.41.35-1.03.4-2.17.06-1.24.07-1.6.07-4.74s-.01-3.5-.07-4.74c-.05-1.14-.24-1.76-.4-2.17-.21-.55-.47-.94-.88-1.35-.41-.41-.8-.67-1.35-.88-.41-.16-1.03-.35-2.17-.4-1.24-.06-1.59-.07-4.74-.07zm0 3.06a4.98 4.98 0 1 1 0 9.96 4.98 4.98 0 0 1 0-9.96zm0 8.21a3.23 3.23 0 1 0 0-6.46 3.23 3.23 0 0 0 0 6.46zm6.34-8.41a1.16 1.16 0 1 1-2.33 0 1.16 1.16 0 0 1 2.33 0z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.63 7.58H.48l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93Zm-1.29 19.5h2.04L6.49 3.23H4.3l13.31 17.42Z" />
    </svg>
  );
}

function TiktokIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43V8.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.26Z" />
    </svg>
  );
}