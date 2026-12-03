
'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  X,
  CalendarDays,
  Clock3,
  UserRound,
  Phone,
  Mail,
  MessageSquare,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Style, BookingFormData } from '../types';
import { resolveImageUrl } from '../../lib/imageUrl';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  style: Style;
}

const initialFormData: BookingFormData = {
  name: '',
  email: '',
  phone: '',
  date: '',
  time: '',
  notes: '',
};

export default function BookingModal({
  isOpen,
  onClose,
  style,
}: BookingModalProps) {
  const [formData, setFormData] =
    useState<BookingFormData>(initialFormData);

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const thumbnailSrc = resolveImageUrl(style.image);

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (formData.date < minDate) {
      toast.error('Please select a future appointment date.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Connect this form to your booking API before using it
      // as a real booking confirmation.
      toast.error('Booking submission is not connected to the booking service yet.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    if (isSubmitting) return;

    setFormData(initialFormData);
    onClose();
  };

  const inputClass =
    'w-full rounded-xl border border-[#E9E0D5] bg-[#FCFBF9] py-3 pl-11 pr-4 text-sm text-[#211812] placeholder:text-[#A69A8E] outline-none transition-all focus:border-[#A16D3C] focus:bg-white focus:ring-4 focus:ring-[#A16D3C]/10';

  const iconClass =
    'absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A69A8E]';

  const labelClass =
    'mb-2 block text-[11px] font-bold uppercase tracking-[0.13em] text-[#66584C]';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#211812]/65 p-3 backdrop-blur-md sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/50 bg-[#FCFAF7] shadow-[0_35px_100px_-25px_rgba(0,0,0,0.45)]">

        {/* Top accent */}
        <div className="h-1.5 bg-gradient-to-r from-[#8B5B35] via-[#D9B991] to-[#8B5B35]" />

        {/* Header */}
        <div className="relative border-b border-[#EDE5DB] px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[#D9B991]/10 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E6D7C5] bg-[#F5EEE5] px-3 py-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#A16D3C]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A5A34]">
                  Your beauty appointment
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-[#211812] sm:text-3xl">
                Book your appointment
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-[#84776B]">
                Just a few details and you&apos;ll be one step closer to
                your next beauty experience.
              </p>
            </div>

            <button
              type="button"
              onClick={closeModal}
              disabled={isSubmitting}
              aria-label="Close booking form"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E9E0D5] bg-white text-[#66584C] transition hover:border-[#D9B991] hover:bg-[#F5EEE5] hover:text-[#211812]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Selected service */}
          <div className="relative mt-6 flex items-center gap-4 rounded-2xl border border-[#E9E0D5] bg-white p-3 shadow-sm sm:p-4">
            {thumbnailSrc ? (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3EDE5] sm:h-20 sm:w-20">
                <Image
                  src={thumbnailSrc}
                  alt={style.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F3EDE5] sm:h-20 sm:w-20">
                <Sparkles className="h-7 w-7 text-[#A16D3C]" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A16D3C]">
                Selected style
              </p>
              <h3 className="mt-1 truncate font-display text-base font-bold text-[#211812] sm:text-lg">
                {style.name}
              </h3>
              <p className="mt-1 text-xs text-[#8C7F72]">
                Your selected beauty service
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A69A8E]">
                Price
              </p>
              <p className="mt-1 font-display text-xl font-bold text-[#8B5B35]">
                £{Number(style.price).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 py-6 sm:px-8 sm:py-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0E6D9]">
              <CalendarDays className="h-4 w-4 text-[#95633C]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#211812]">
                Appointment details
              </h3>
              <p className="text-xs text-[#96897D]">
                Tell us when you would like to visit
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Full name *</label>
              <div className="relative">
                <UserRound className={iconClass} />
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Email address *</label>
              <div className="relative">
                <Mail className={iconClass} />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Phone number *</label>
              <div className="relative">
                <Phone className={iconClass} />
                <input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="+44 7000 000000"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Preferred date *</label>
              <div className="relative">
                <CalendarDays className={iconClass} />
                <input
                  type="date"
                  name="date"
                  required
                  min={minDate}
                  value={formData.date}
                  onChange={handleChange}
                  className={`${inputClass} [color-scheme:light]`}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Preferred time *</label>
              <div className="relative">
                <Clock3 className={iconClass} />
                <input
                  type="time"
                  name="time"
                  required
                  value={formData.time}
                  onChange={handleChange}
                  className={`${inputClass} [color-scheme:light]`}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Special requests
                <span className="ml-2 font-normal normal-case tracking-normal text-[#A69A8E]">
                  Optional
                </span>
              </label>
              <div className="relative">
                <MessageSquare className="absolute left-3.5 top-4 h-4 w-4 text-[#A69A8E]" />
                <textarea
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  className={`${inputClass} resize-none py-3 pl-11`}
                  placeholder="Anything you would like us to know before your appointment?"
                />
              </div>
            </div>
          </div>

          {/* Information */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#E9E0D5] bg-[#F6F1EA] p-4">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A16D3C]" />
            <p className="text-xs leading-5 text-[#77695D]">
              Your appointment details will be used to coordinate your
              booking. Please check your contact information before
              submitting.
            </p>
          </div>

          {/* Submit */}
          <div className="mt-7">
            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#211812] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#211812]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8B5B35] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Processing...
                </>
              ) : (
                <>
                  Submit booking request
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            <p className="mt-4 text-center text-[11px] leading-5 text-[#A09589]">
              Submitting this form does not confirm an appointment until
              the booking service has accepted it.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
