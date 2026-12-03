
'use client';

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Check,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectTo =
    searchParams.get('returnUrl') ||
    searchParams.get('redirect') ||
    '';

  const reason = searchParams.get('reason') || '';

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    if (error) setError(null);
  };

  const validate = (): string | null => {
    if (!form.firstName.trim()) return 'First name is required';
    if (!form.lastName.trim()) return 'Last name is required';
    if (!form.email.trim()) return 'Email address is required';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return 'Please enter a valid email address';
    }

    if (!form.phoneNumber.trim()) return 'Phone number is required';

    if (form.password.length < 8) {
      return 'Password must be at least 8 characters';
    }

    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match';
    }

    return null;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const normalizedEmail = form.email.trim().toLowerCase();

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: normalizedEmail,
          phoneNumber: form.phoneNumber.trim(),
          password: form.password,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';

      if (!contentType.includes('application/json')) {
        const text = await response.text();

        throw new Error(
          text.includes('<!DOCTYPE')
            ? 'The server returned an HTML page. Please check the backend connection.'
            : `Unexpected server response (${response.status})`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Persist authentication data if the API returns a token.
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }

      if (data.userId) {
        localStorage.setItem('userId', String(data.userId));
      }

      if (data.role) {
        localStorage.setItem('role', data.role);
      }

      // Cache user details for forms such as bookings.
      localStorage.setItem(
        'userName',
        `${form.firstName.trim()} ${form.lastName.trim()}`.trim()
      );

      localStorage.setItem('userEmail', normalizedEmail);
      localStorage.setItem('userPhone', form.phoneNumber.trim());

      toast.success(
        'Account created. Check your email for the verification code.'
      );

      // Preserve the original destination through OTP verification.
      const params = new URLSearchParams();

      params.set('email', normalizedEmail);

      if (redirectTo) {
        params.set('returnUrl', redirectTo);
      }

      if (reason) {
        params.set('reason', reason);
      }

      router.push(`/verify-otp?${params.toString()}`);

    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Registration failed';

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#E8DED2] bg-[#FBFAF8] py-3.5 pl-11 pr-4 text-sm text-[#211812] placeholder:text-[#B2A69A] outline-none transition-all duration-200 focus:border-[#A16D3C] focus:bg-white focus:ring-4 focus:ring-[#A16D3C]/10 disabled:cursor-not-allowed disabled:opacity-60';

  const labelClass =
    'mb-2 block text-[13px] font-semibold text-[#3C3027]';

  const iconClass =
    'absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#A3978B]';

  const passwordsMatch =
    form.confirmPassword.length > 0 &&
    form.password === form.confirmPassword;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* First and last name */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            First name
          </label>

          <div className="relative">
            <User className={iconClass} />

            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              value={form.firstName}
              onChange={handleChange}
              placeholder="First name"
              className={inputClass}
              disabled={submitting}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="lastName" className={labelClass}>
            Last name
          </label>

          <div className="relative">
            <User className={iconClass} />

            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Last name"
              className={inputClass}
              disabled={submitting}
              required
            />
          </div>
        </div>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className={labelClass}>
          Email address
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
            required
          />
        </div>
      </div>

      {/* Phone */}
      <div>
        <label htmlFor="phoneNumber" className={labelClass}>
          Phone number
        </label>

        <div className="relative">
          <Phone className={iconClass} />

          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            value={form.phoneNumber}
            onChange={handleChange}
            placeholder="+44 74828 12345"
            className={inputClass}
            disabled={submitting}
            required
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>

        <div className="relative">
          <Lock className={iconClass} />

          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            className={`${inputClass} pr-12`}
            disabled={submitting}
            required
            minLength={8}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#A3978B] transition-colors hover:text-[#211812]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        <p className="mt-2 text-xs text-[#A3978B]">
          Use at least 8 characters for your password.
        </p>
      </div>

      {/* Confirm password */}
      <div>
        <label htmlFor="confirmPassword" className={labelClass}>
          Confirm password
        </label>

        <div className="relative">
          <Lock className={iconClass} />

          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            className={`${inputClass} pr-12`}
            disabled={submitting}
            required
          />

          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#A3978B] transition-colors hover:text-[#211812]"
            aria-label={showConfirm ? 'Hide password' : 'Show password'}
            aria-pressed={showConfirm}
          >
            {showConfirm ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        {/* Password match indicator */}
        {form.confirmPassword && (
          <p
            className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
              passwordsMatch ? 'text-emerald-600' : 'text-red-500'
            }`}
          >
            {passwordsMatch ? (
              <>
                <Check size={14} />
                Passwords match
              </>
            ) : (
              <>
                <AlertCircle size={14} />
                Passwords do not match
              </>
            )}
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-500"
          />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Registration unsuccessful
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#211812] px-6 py-4 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(33,24,18,0.13)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A16D3C] hover:shadow-[0_14px_30px_rgba(161,109,60,0.2)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Creating your account...
          </>
        ) : (
          <>
            Create your account
            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </>
        )}
      </button>
    </form>
  );
}
