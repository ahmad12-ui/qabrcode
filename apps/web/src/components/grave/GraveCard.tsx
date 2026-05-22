import { Link } from 'react-router-dom';
import { MapPin, Eye, QrCode } from 'lucide-react';
import type { Grave } from '@qabrcode/shared';
import { formatGraveDate, truncate, initials } from '../../lib/utils.js';

interface GraveCardProps {
  grave: Grave;
  compact?: boolean;
}

export function GraveCard({ grave, compact = false }: GraveCardProps) {
  const yearsAgo = grave.dateOfDeath.gregorian
    ? new Date().getFullYear() - grave.dateOfDeath.gregorian.year
    : null;

  return (
    <Link to={`/g/${grave.shortCode}`} className="grave-card block group">
      {/* Photo header */}
      {!compact && (
        <div
          className="relative h-36 overflow-hidden"
          style={{ background: 'var(--color-primary-800)' }}
        >
          {grave.primaryPhotoUrl ? (
            <img
              src={grave.primaryPhotoUrl}
              alt={grave.fullName}
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center pattern-bg opacity-60">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                style={{ background: 'var(--color-primary-600)' }}
              >
                {initials(grave.fullName)}
              </div>
            </div>
          )}
          {/* Privacy badge */}
          {grave.privacy !== 'public' && (
            <div className="absolute top-3 right-3 text-xs px-2 py-1 rounded-full bg-black/50 text-white backdrop-blur-sm">
              {grave.privacy === 'family_only' ? '👨‍👩‍👧 Family' : '🔒 Private'}
            </div>
          )}
        </div>
      )}

      <div className="p-4">
        {/* Name */}
        <h3
          className="font-semibold text-lg leading-tight mb-0.5 group-hover:text-primary transition-colors"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-stone-900)' }}
        >
          {grave.fullName}
        </h3>

        {/* Urdu name */}
        {grave.fullNameUrdu && (
          <div
            className="urdu-text text-base mb-2"
            style={{ color: 'var(--color-stone-600)' }}
          >
            {grave.fullNameUrdu}
          </div>
        )}

        {/* Father's name */}
        {grave.fatherName && (
          <p className="text-sm mb-2" style={{ color: 'var(--color-stone-400)' }}>
            S/O {grave.fatherName}
          </p>
        )}

        {/* Death date */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: 'var(--color-cream-200)', color: 'var(--color-stone-600)' }}
          >
            ✦ Passed {yearsAgo != null ? `${yearsAgo} years ago` : formatGraveDate(grave.dateOfDeath)}
          </span>
        </div>

        {/* Location */}
        {(grave.graveyard as { name?: string } | undefined)?.name && (
          <div className="flex items-center gap-1.5 text-xs mb-3" style={{ color: 'var(--color-stone-400)' }}>
            <MapPin size={12} />
            {(grave.graveyard as { name: string }).name}
          </div>
        )}

        {/* Biography snippet */}
        {!compact && grave.biography && (
          <p
            className="text-sm leading-relaxed mb-3"
            style={{ color: 'var(--color-stone-500)' }}
          >
            {truncate(grave.biography, 100)}
          </p>
        )}

        {/* Footer stats */}
        <div
          className="flex items-center gap-3 pt-3 border-t text-xs"
          style={{ borderColor: 'var(--color-cream-200)', color: 'var(--color-stone-400)' }}
        >
          <span className="flex items-center gap-1">
            <Eye size={11} />
            {grave.qrScanCount} scans
          </span>
          <span className="flex items-center gap-1">
            <QrCode size={11} />
            {grave.shortCode}
          </span>
          {grave.totalDonations > 0 && (
            <span className="ml-auto font-medium" style={{ color: 'var(--color-gold-600)' }}>
              ❤ PKR {grave.totalDonations.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
