import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, Sparkles } from 'lucide-react';
import { EmptyState } from '../ui/LoadingScreen.js';
import type { GravePhoto } from '@qabrcode/shared';

interface PhotoGalleryProps {
  photos: GravePhoto[];
  graveName: string;
}

export function PhotoGallery({ photos, graveName }: PhotoGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const openLightbox = (i: number) => setLightboxIdx(i);
  const closeLightbox = () => setLightboxIdx(null);
  const prev = () => setLightboxIdx((i) => (i != null ? Math.max(0, i - 1) : null));
  const next = () => setLightboxIdx((i) => (i != null ? Math.min(photos.length - 1, i + 1) : null));

  if (photos.length === 0) {
    return (
      <EmptyState
        icon={<ZoomIn size={28} />}
        title="No Photos Yet"
        description="Family members can upload photos to preserve memories."
      />
    );
  }

  const current = lightboxIdx != null ? photos[lightboxIdx] : null;

  return (
    <div>
      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {photos.map((photo, i) => (
          <button
            key={i}
            onClick={() => openLightbox(i)}
            className="group relative aspect-square rounded-xl overflow-hidden border transition-all hover:shadow-lg hover:scale-[1.02]"
            style={{ borderColor: 'var(--color-cream-300)' }}
          >
            <img
              src={photo.thumbnailUrl ?? photo.url}
              alt={photo.caption ?? `${graveName} - photo ${i + 1}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            {/* AI restored badge */}
            {photo.isRestored && (
              <div
                className="absolute top-2 left-2 flex items-center gap-1 text-xs px-2 py-1 rounded-full"
                style={{ background: 'rgba(0,0,0,0.6)', color: 'white', backdropFilter: 'blur(4px)' }}
              >
                <Sparkles size={10} />
                AI Restored
              </div>
            )}
            {/* Caption overlay */}
            {photo.caption && (
              <div
                className="absolute bottom-0 left-0 right-0 p-2 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}
              >
                {photo.caption}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIdx != null && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={closeLightbox}
        >
          {/* Close */}
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
            onClick={closeLightbox}
          >
            <X size={22} />
          </button>

          {/* Nav buttons */}
          {lightboxIdx > 0 && (
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
              onClick={(e) => { e.stopPropagation(); prev(); }}
            >
              <ChevronLeft size={24} />
            </button>
          )}
          {lightboxIdx < photos.length - 1 && (
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
              onClick={(e) => { e.stopPropagation(); next(); }}
            >
              <ChevronRight size={24} />
            </button>
          )}

          {/* Image */}
          <div
            className="relative max-w-4xl max-h-screen p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={current.url}
              alt={current.caption ?? graveName}
              className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl"
            />
            {current.caption && (
              <div className="mt-3 text-center text-white/80 text-sm">{current.caption}</div>
            )}
            {current.isRestored && (
              <div
                className="mt-2 text-center text-xs flex items-center justify-center gap-1"
                style={{ color: 'var(--color-gold-400)' }}
              >
                <Sparkles size={12} />
                This photo has been AI-restored for clarity
              </div>
            )}
            <div className="mt-2 text-center text-white/40 text-xs">
              {lightboxIdx + 1} / {photos.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
