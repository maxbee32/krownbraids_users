// app/components/LoginForm.tsx
'use client';

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectTo =
    searchParams.get('returnUrl') ||
    searchParams.get('redirect') ||
    '';

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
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
    if (!form.email.trim()) return 'Email address is required';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return 'Please enter a valid email address';
    }

    if (!form.password) return 'Password is required';

    return null;
  };

  const fetchAndCacheUser = async (token: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      if (!res.ok) return;

      const me = await res.json();

      if (me.firstName || me.lastName) {
        localStorage.setItem(
          'userName',
          `${me.firstName ?? ''} ${me.lastName ?? ''}`.trim()
        );
      }

      if (me.email) {
        localStorage.setItem('userEmail', me.email);
      }

      if (me.phoneNumber) {
        localStorage.setItem('userPhone', me.phoneNumber);
      }
    } catch (err) {
      console.warn('Failed to cache user profile:', err);
    }
  };

  const resolveRedirect = (raw: string): string => {
    if (!raw) return '';

    // Only allow local application paths.
    if (!raw.startsWith('/') || raw.startsWith('//')) return '';

    // Reject potentially unsafe backslash paths.
    if (raw.includes('\\')) return '';

    const path = raw.split('?')[0].split('#')[0];

    // Prevent redirect loops.
    if (
      path === '/login' ||
      path.startsWith('/login/') ||
      path === '/register' ||
      path.startsWith('/register/')
    ) {
      return '';
    }

    try {
      const parsed = new URL(raw, window.location.origin);

      if (parsed.origin !== window.location.origin) return '';

      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return '';
    }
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
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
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
        throw new Error(data.message || 'Sign in failed');
      }

      if (!data.token) {
        throw new Error('The server did not return an authentication token.');
      }

      // Save authentication state before navigation.
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('adminToken', data.token);

      if (data.userId) {
        localStorage.setItem('userId', String(data.userId));
      }

      if (data.role) {
        localStorage.setItem('role', data.role);
      }

      await fetchAndCacheUser(data.token);

      window.dispatchEvent(new Event('storage'));

      toast.success('Welcome back! You are signed in.');

      const safeRedirect = resolveRedirect(redirectTo);

      if (safeRedirect) {
        const separator = safeRedirect.includes('?') ? '&' : '?';

        const destination = /[?&]welcome=1(&|$)/.test(safeRedirect)
          ? safeRedirect
          : `${safeRedirect}${separator}welcome=1`;

        window.location.href = destination;
        return;
      }

      // Default destination based on role.
      const role = String(data.role ?? '').toUpperCase();

      if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in';

      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#E8DED2] bg-[#FBFAF8] py-4 pl-12 pr-4 text-sm text-[#211812] placeholder:text-[#B2A69A] outline-none transition-all duration-200 focus:border-[#A16D3C] focus:bg-white focus:ring-4 focus:ring-[#A16D3C]/10 disabled:cursor-not-allowed disabled:opacity-60';

  const labelClass =
    'mb-2 block text-[13px] font-semibold text-[#3C3027]';

  const iconClass =
    'absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#A3978B] transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email */}
      <div>
        <label htmlFor="email" className={labelClass}>
          Email address
        </label>

        <div className="group relative">
          <Mail className={iconClass} />

          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email address"
            className={inputClass}
            disabled={submitting}
            required
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="password" className={`${labelClass} mb-0`}>
            Password
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[#A16D3C] transition-colors hover:text-[#211812]"
          >
            Forgot password?
          </Link>
        </div>

        <div className="relative">
          <Lock className={iconClass} />

          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className={`${inputClass} pr-12`}
            disabled={submitting}
            required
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
              Sign-in unsuccessful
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
            Signing you in...
          </>
        ) : (
          <>
            Sign in to your account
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