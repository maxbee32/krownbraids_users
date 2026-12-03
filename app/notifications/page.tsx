
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CalendarDays,
  ShoppingBag,
  CreditCard,
  Tag,
  ShieldCheck,
  Check,
  CheckCheck,
  Trash2,
  ArrowRight,
  Clock3,
  Sparkles,
  Filter,
  Inbox,
  ChevronRight,
} from 'lucide-react';

type NotificationCategory =
  | 'Bookings'
  | 'Payments'
  | 'Orders'
  | 'Promotions'
  | 'Account';

type Notification = {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  createdAt: string;
  unread: boolean;
  href?: string;
};

type FilterType = 'All' | 'Unread' | 'Read';

const initialNotifications: Notification[] = [
  {
    id: '1',
    title: 'Welcome to KrownBraids!',
    message:
      'Your beauty journey starts here. Discover talented braiders, explore beautiful styles and find your next look.',
    category: 'Account',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    unread: true,
    href: '/salons',
  },
  {
    id: '2',
    title: 'Discover beautiful hairstyles',
    message:
      'Explore our marketplace for the latest hair accessories, beauty products and styling essentials.',
    category: 'Promotions',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    unread: true,
    href: '/marketplace',
  },
  {
    id: '3',
    title: 'Find your perfect salon',
    message:
      'Browse salons, compare services and discover braiders offering styles you will love.',
    category: 'Bookings',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    unread: true,
    href: '/salons',
  },
  {
    id: '4',
    title: 'Your account is ready',
    message:
      'You can now manage your profile, save favourite styles and keep track of your bookings.',
    category: 'Account',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    unread: false,
    href: '/account',
  },
];

const filters: FilterType[] = ['All', 'Unread', 'Read'];

function getCategoryIcon(category: NotificationCategory) {
  switch (category) {
    case 'Bookings':
      return CalendarDays;
    case 'Payments':
      return CreditCard;
    case 'Orders':
      return ShoppingBag;
    case 'Promotions':
      return Tag;
    case 'Account':
      return ShieldCheck;
    default:
      return Bell;
  }
}

function getCategoryStyle(category: NotificationCategory) {
  switch (category) {
    case 'Bookings':
      return 'bg-blue-500/10 text-blue-600';
    case 'Payments':
      return 'bg-emerald-500/10 text-emerald-600';
    case 'Orders':
      return 'bg-violet-500/10 text-violet-600';
    case 'Promotions':
      return 'bg-amber-500/10 text-amber-700';
    case 'Account':
      return 'bg-primary-500/10 text-primary-600';
    default:
      return 'bg-stone-100 text-stone-600';
  }
}

function formatNotificationDate(date: string) {
  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) {
    return 'Recently';
  }

  const now = Date.now();
  const difference = now - notificationDate.getTime();

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;

  return notificationDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year:
      notificationDate.getFullYear() !== new Date().getFullYear()
        ? 'numeric'
        : undefined,
  });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(
    initialNotifications
  );

  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'Unread') {
      return notifications.filter((item) => item.unread);
    }

    if (activeFilter === 'Read') {
      return notifications.filter((item) => !item.unread);
    }

    return notifications;
  }, [notifications, activeFilter]);

  const markAsRead = (id: string) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <main className="min-h-screen bg-[#F8F6F2] pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#211812]">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-primary-500/10" />
        <div className="absolute -right-5 -top-20 h-60 w-60 rounded-full border border-primary-500/10" />

        <div className="container-custom relative py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary-500/20 bg-primary-500/10 px-3 py-1.5">
                <Sparkles size={13} className="text-primary-400" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-400">
                  Your KrownBraids updates
                </span>
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Notifications
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
                Stay up to date with your bookings, orders and everything
                happening on your beauty journey.
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400">
                <Bell size={23} />
              </div>

              <div>
                <p className="font-display text-2xl font-semibold text-white">
                  {unreadCount}
                </p>
                <p className="text-xs text-white/45">
                  Unread notifications
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="h-[2px] bg-gradient-to-r from-transparent via-primary-500/60 to-transparent" />
      </section>

      {/* Main content */}
      <section className="container-custom pt-9 sm:pt-12">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs text-stone-400">
          <Link href="/" className="transition-colors hover:text-primary-600">
            Home
          </Link>
          <ChevronRight size={13} />
          <span className="font-medium text-stone-700">
            Notifications
          </span>
        </div>

        {/* Page toolbar */}
        <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#241912]">
              Your updates
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              {notifications.length}{' '}
              {notifications.length === 1 ? 'notification' : 'notifications'}{' '}
              in your inbox
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-600 transition-all hover:border-primary-500/40 hover:text-primary-700"
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={clearAllNotifications}
                className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-white px-4 py-2.5 text-xs font-semibold text-red-500 transition-all hover:bg-red-50"
              >
                <Trash2 size={14} />
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Notification card */}
        <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-[0_12px_45px_-30px_rgba(35,25,18,0.18)]">
          {/* Filters */}
          <div className="flex flex-col justify-between gap-4 border-b border-stone-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div className="flex items-center gap-2">
              <Filter size={15} className="text-stone-400" />

              <span className="text-xs font-bold uppercase tracking-[0.14em] text-stone-400">
                Filter
              </span>
            </div>

            <div className="flex w-full gap-2 sm:w-auto">
              {filters.map((filter) => {
                const count =
                  filter === 'All'
                    ? notifications.length
                    : filter === 'Unread'
                      ? unreadCount
                      : notifications.length - unreadCount;

                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-all sm:flex-none ${
                      activeFilter === filter
                        ? 'bg-[#211812] text-white shadow-md'
                        : 'bg-stone-50 text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                    }`}
                  >
                    {filter}

                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        activeFilter === filter
                          ? 'bg-white/15 text-primary-300'
                          : 'bg-stone-200/70 text-stone-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notification list */}
          {filteredNotifications.length > 0 ? (
            <div className="divide-y divide-stone-100">
              {filteredNotifications.map((notification) => {
                const CategoryIcon = getCategoryIcon(notification.category);

                return (
                  <article
                    key={notification.id}
                    className={`group relative flex gap-4 px-5 py-6 transition-colors sm:gap-5 sm:px-7 ${
                      notification.unread
                        ? 'bg-[#FCFAF7]'
                        : 'bg-white hover:bg-stone-50/60'
                    }`}
                  >
                    {/* Unread indicator */}
                    <div className="flex shrink-0 flex-col items-center pt-1">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${getCategoryStyle(
                          notification.category
                        )}`}
                      >
                        <CategoryIcon size={21} />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-stone-500">
                          {notification.category}
                        </span>

                        {notification.unread && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
                            NEW
                          </span>
                        )}
                      </div>

                      <h3
                        className={`mt-3 text-sm sm:text-base ${
                          notification.unread
                            ? 'font-bold text-[#241912]'
                            : 'font-semibold text-stone-700'
                        }`}
                      >
                        {notification.title}
                      </h3>

                      <p className="mt-2 max-w-2xl text-xs leading-6 text-stone-500 sm:text-sm">
                        {notification.message}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
                          <Clock3 size={12} />
                          {formatNotificationDate(notification.createdAt)}
                        </span>

                        {notification.href && (
                          <Link
                            href={notification.href}
                            onClick={() => markAsRead(notification.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary-700 transition-colors hover:text-primary-500"
                          >
                            View details
                            <ArrowRight size={12} />
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-col items-center gap-2 sm:flex-row sm:items-start">
                      {notification.unread && (
                        <button
                          type="button"
                          onClick={() => markAsRead(notification.id)}
                          aria-label="Mark notification as read"
                          title="Mark as read"
                          className="flex h-9 w-9 items-center justify-center rounded-full text-stone-400 transition-all hover:bg-emerald-50 hover:text-emerald-600"
                        >
                          <Check size={17} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteNotification(notification.id)}
                        aria-label="Delete notification"
                        title="Delete notification"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-stone-300 transition-all hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F8F6F2] text-stone-300">
                {activeFilter === 'Unread' ? (
                  <CheckCheck size={34} />
                ) : (
                  <Inbox size={36} />
                )}
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold text-[#241912]">
                {notifications.length === 0
                  ? 'Your inbox is clear'
                  : activeFilter === 'Unread'
                    ? 'All caught up!'
                    : 'No read notifications'}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-stone-400">
                {notifications.length === 0
                  ? 'When something happens with your bookings, orders or account, you will find your updates here.'
                  : activeFilter === 'Unread'
                    ? 'You have no unread notifications at the moment. Check back for your latest updates.'
                    : 'Notifications you have read will appear here.'}
              </p>

              {notifications.length === 0 && (
                <Link
                  href="/salons"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#211812] px-6 py-3 text-xs font-bold text-white transition-all hover:bg-primary-700"
                >
                  Explore salons
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Footer note */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary-500/10 bg-primary-500/[0.04] p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 text-primary-700">
            <Bell size={17} />
          </div>

          <div>
            <p className="text-xs font-semibold text-stone-700">
              Stay in the loop
            </p>
            <p className="mt-1 text-xs leading-5 text-stone-500">
              Important booking, order and account updates will appear
              in your notification centre.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
