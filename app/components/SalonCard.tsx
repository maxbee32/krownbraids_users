
'use client';

import { customerProfilePhoto, signedSalonPhoto } from "./customerSalonPhoto";
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { Salon } from '../../lib/types';
import { resolveImageUrl } from '../../lib/imageUrl';

interface SalonCardProps {
  salon: Salon;
}

export default function SalonCard({ salon }: SalonCardProps) {
  const initial = salon.name?.charAt(0).toUpperCase() ?? 'K';

  const location = [salon.city?.trim(), salon.country?.trim()]
    .filter(Boolean)
    .join(', ');

  const profilePhoto = customerProfilePhoto(salon) ?? salon.logoUrl;
  const coverSrc = signedSalonPhoto(salon.coverImageUrl) ?? resolveImageUrl(salon.coverImageUrl);
  const logoSrc = signedSalonPhoto(profilePhoto) ?? resolveImageUrl(profilePhoto);

  return (
    <Link
      href={`/salons/${salon.id}`}
      className="group block overflow-hidden rounded-[22px] border border-espresso-100 bg-white transition-all duration-500 hover:-translate-y-2 hover:border-primary-300 hover:shadow-[0_24px_55px_-24px_rgba(26,20,16,0.25)]"
    >
      {/* Cover */}
      <div className="relative aspect-[5/4] overflow-hidden bg-espresso-100">
        {coverSrc ? (
          <Image
            src={coverSrc}
            alt={`${salon.name} cover`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-espresso-950">
            <span className="font-display text-7xl font-bold text-primary-500/40">
              {initial}
            </span>
          </div>
        )}

        {/* Image overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/80 via-espresso-950/10 to-transparent" />

        {/* Verified */}
        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/30 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-md">
          <CheckCircle2 className="h-3.5 w-3.5 text-primary-600" />
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-espresso-950">
            Verified
          </span>
        </div>

        {/* Salon name and location */}
        <div className="absolute bottom-5 left-5 right-5">
          <h3 className="truncate font-display text-2xl font-semibold tracking-tight text-white">
            {salon.name}
          </h3>

          {location && (
            <div className="mt-2 flex items-center gap-1.5 text-white/85">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-400" />
              <span className="truncate text-sm">{location}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card content */}
      <div className="relative px-5 pb-5 pt-6">
        {/* Logo */}
        <div className="absolute -top-7 right-5">
          {logoSrc ? (
            <div className="relative h-14 w-14 overflow-hidden rounded-2xl border-[3px] border-white bg-white shadow-lg">
              <Image
                src={logoSrc}
                alt={`${salon.name} logo`}
                fill
                sizes="56px"
                className="object-cover"
                unoptimized
              />
            </div>
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-white bg-espresso-950 shadow-lg">
              <span className="font-display text-xl font-bold text-primary-500">
                {initial}
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="min-h-[58px] pr-16">
          {salon.description ? (
            <p className="line-clamp-2 text-sm leading-6 text-espresso-600">
              {salon.description}
            </p>
          ) : (
            <p className="text-sm italic leading-6 text-espresso-400">
              Discover professional braiding services at this salon.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-espresso-100 pt-4">
          <span className="text-sm font-semibold text-espresso-950 transition-colors duration-300 group-hover:text-primary-700">
            Explore salon
          </span>

          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-espresso-100 bg-espresso-50 transition-all duration-300 group-hover:border-primary-500 group-hover:bg-primary-500">
            <ArrowUpRight className="h-4 w-4 text-espresso-700 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
