// GraveyardPage.tsx
import { useParams, Link } from 'react-router-dom';
import { MapPin, Users, QrCode, Calendar } from 'lucide-react';
import { useGraveyard, useGraveyardGraves } from '../hooks/useApi.js';
import { GraveCard } from '../components/grave/GraveCard.js';
import { SkeletonGraveCard, ErrorState } from '../components/ui/LoadingScreen.js';
import { useState } from 'react';

export default function GraveyardPage() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data: graveyard, isLoading: loadingGY, error } = useGraveyard(id ?? '');
  const { data, isLoading } = useGraveyardGraves(id ?? '', { page, search: search || undefined });

  if (loadingGY) return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="skeleton h-48 rounded-2xl mb-6" />
      <div className="skeleton h-8 w-64 mb-3" />
      <div className="skeleton h-4 w-96" />
    </div>
  );

  if (error || !graveyard) return (
    <div className="max-w-5xl mx-auto px-4 py-20">
      <ErrorState message="Graveyard not found." />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div
        className="rounded-2xl p-8 mb-8 relative overflow-hidden"
        style={{ background: 'var(--color-primary-800)', color: 'white' }}
      >
        <div className="absolute inset-0 pattern-bg opacity-20" />
        <div className="relative">
          <h1
            className="text-3xl font-bold mb-1"
            style={{ fontFamily: 'Crimson Pro, serif' }}
          >
            {graveyard.name}
          </h1>
          {graveyard.nameUrdu && (
            <div className="urdu-text text-xl opacity-70 mb-3">{graveyard.nameUrdu}</div>
          )}
          <div className="flex flex-wrap gap-4 text-sm opacity-80">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} />
              {graveyard.address}, {graveyard.city}, {graveyard.province}
            </span>
            <span className="flex items-center gap-1.5">
              <QrCode size={14} />
              {graveyard.registeredGraves} graves registered
            </span>
            {graveyard.establishedYear && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                Est. {graveyard.establishedYear}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Search within graveyard */}
      <div className="mb-6">
        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={`Search graves in ${graveyard.name}...`}
          className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
          style={{ borderColor: 'var(--color-cream-300)', background: 'white' }}
        />
      </div>

      {/* Graves grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonGraveCard key={i} />)
          : data?.graves.map((grave) => <GraveCard key={grave._id} grave={grave} />)
        }
      </div>

      {/* Pagination */}
      {data?.meta && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            disabled={!data.meta.hasPrevPage}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
            style={{ borderColor: 'var(--color-cream-300)' }}
          >← Previous</button>
          <span className="px-4 py-2 text-sm" style={{ color: 'var(--color-stone-400)' }}>
            Page {data.meta.page} of {data.meta.totalPages}
          </span>
          <button
            disabled={!data.meta.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
            style={{ borderColor: 'var(--color-cream-300)' }}
          >Next →</button>
        </div>
      )}
    </div>
  );
}
