import { useState, useCallback } from 'react';
import { Search, Filter, MapPin, X } from 'lucide-react';
import { useGraves, useGraveyards } from '../hooks/useApi.js';
import { GraveCard } from '../components/grave/GraveCard.js';
import { SkeletonGraveCard, EmptyState } from '../components/ui/LoadingScreen.js';
import { debounce } from '../lib/utils.js';
import { PAKISTAN_PROVINCES } from '@qabrcode/shared';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [city, setCity] = useState('');
  const [graveyardId, setGraveyardId] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useCallback(
    debounce((v: unknown) => {
      setDebouncedQuery(v as string);
      setPage(1);
    }, 400),
    []
  );

  const handleSearch = (v: string) => {
    setQuery(v);
    debouncedSearch(v);
  };

  const { data, isLoading } = useGraves({
    search: debouncedQuery || undefined,
    city: city || undefined,
    graveyardId: graveyardId || undefined,
    page,
    limit: 12,
  });

  const { data: graveyards } = useGraveyards({ city: city || undefined });

  const clearFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setCity('');
    setGraveyardId('');
    setPage(1);
  };

  const hasFilters = query || city || graveyardId;
  const graves = data?.graves ?? [];
  const meta = data?.meta;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="text-3xl sm:text-4xl font-bold mb-2"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
        >
          Search Graves
        </h1>
        <p style={{ color: 'var(--color-stone-400)' }}>
          Find grave records by name, graveyard, or city
        </p>
      </div>

      {/* Search bar */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--color-stone-400)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by name, father's name, or biography..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2"
            style={{
              borderColor: 'var(--color-cream-300)',
              background: 'white',
              '--tw-ring-color': 'var(--color-primary-400)',
            } as React.CSSProperties}
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all"
          style={{
            borderColor: showFilters ? 'var(--color-primary-600)' : 'var(--color-cream-300)',
            background: showFilters ? 'var(--color-primary-50)' : 'white',
            color: showFilters ? 'var(--color-primary-700)' : 'var(--color-stone-600)',
          }}
        >
          <Filter size={16} />
          <span className="hidden sm:inline">Filters</span>
          {hasFilters && (
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-xs text-white"
              style={{ background: 'var(--color-primary-600)' }}
            >
              {[query, city, graveyardId].filter(Boolean).length}
            </span>
          )}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div
          className="mb-6 p-5 rounded-2xl border animate-fade-in"
          style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            {/* City */}
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: 'var(--color-stone-500)' }}>
                City
              </label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-stone-400)' }} />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => { setCity(e.target.value); setPage(1); }}
                  placeholder="e.g. Lahore, Karachi, Islamabad"
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm focus:outline-none"
                  style={{ borderColor: 'var(--color-cream-300)' }}
                />
              </div>
            </div>

            {/* Graveyard */}
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: 'var(--color-stone-500)' }}>
                Graveyard
              </label>
              <select
                value={graveyardId}
                onChange={(e) => { setGraveyardId(e.target.value); setPage(1); }}
                className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                style={{ borderColor: 'var(--color-cream-300)' }}
              >
                <option value="">All Graveyards</option>
                {graveyards?.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.name} — {g.city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-3 flex items-center gap-1.5 text-sm"
              style={{ color: 'var(--color-stone-400)' }}
            >
              <X size={14} />
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Results count */}
      {meta && (
        <div className="mb-5 text-sm" style={{ color: 'var(--color-stone-400)' }}>
          {meta.total === 0
            ? 'No graves found'
            : `${meta.total.toLocaleString()} grave${meta.total !== 1 ? 's' : ''} found`}
          {debouncedQuery && (
            <span> for "<strong style={{ color: 'var(--color-stone-600)' }}>{debouncedQuery}</strong>"</span>
          )}
        </div>
      )}

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading
          ? Array.from({ length: 9 }).map((_, i) => <SkeletonGraveCard key={i} />)
          : graves.map((grave) => <GraveCard key={grave._id} grave={grave} />)
        }
      </div>

      {/* Empty state */}
      {!isLoading && graves.length === 0 && (
        <EmptyState
          icon={<Search size={28} />}
          title="No graves found"
          description={
            hasFilters
              ? 'Try adjusting your search or filters.'
              : 'Be the first to register a grave in your community.'
          }
          action={
            <a href="/register-grave" className="btn-primary text-sm inline-block">
              Register a Grave
            </a>
          }
        />
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          <button
            disabled={!meta.hasPrevPage}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40 transition-colors hover:bg-gray-50"
            style={{ borderColor: 'var(--color-cream-300)' }}
          >
            ← Previous
          </button>
          <span
            className="px-4 py-2 text-sm"
            style={{ color: 'var(--color-stone-500)' }}
          >
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            disabled={!meta.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40 transition-colors hover:bg-gray-50"
            style={{ borderColor: 'var(--color-cream-300)' }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
