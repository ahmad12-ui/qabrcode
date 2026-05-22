// ─── Loading Screen ───────────────────────────

export function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'var(--color-cream-100)' }}
    >
      <div className="text-center">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 animate-pulse"
          style={{ background: 'var(--color-primary-700)', fontFamily: 'Amiri, serif' }}
        >
          ق
        </div>
        <div
          className="text-xl font-semibold"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-700)' }}
        >
          QabrCode
        </div>
        <div className="text-sm mt-1" style={{ color: 'var(--color-stone-400)' }}>
          Loading...
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton Components ──────────────────────

export function SkeletonLine({ width = 'w-full', height = 'h-4' }: { width?: string; height?: string }) {
  return <div className={`skeleton ${width} ${height} rounded`} />;
}

export function SkeletonGraveCard() {
  return (
    <div className="grave-card p-5">
      <div className="flex gap-4">
        <div className="skeleton w-16 h-16 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <SkeletonLine width="w-3/4" height="h-5" />
          <SkeletonLine width="w-1/2" height="h-4" />
          <SkeletonLine width="w-2/3" height="h-4" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGraveProfile() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="skeleton w-full h-64 rounded-2xl mb-6" />
      <div className="space-y-4">
        <SkeletonLine width="w-2/3" height="h-8" />
        <SkeletonLine width="w-1/2" height="h-5" />
        <div className="grid grid-cols-2 gap-4 mt-6">
          <SkeletonLine height="h-24" />
          <SkeletonLine height="h-24" />
        </div>
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-16 px-6">
      {icon && (
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'var(--color-cream-200)', color: 'var(--color-primary-600)' }}
        >
          {icon}
        </div>
      )}
      <h3
        className="text-xl font-semibold mb-2"
        style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-stone-800)' }}
      >
        {title}
      </h3>
      {description && (
        <p className="text-sm mb-6" style={{ color: 'var(--color-stone-400)', maxWidth: '320px', margin: '0 auto 24px' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

// ─── Error State ──────────────────────────────

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="text-center py-16 px-6">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl"
        style={{ background: '#fef2f2' }}
      >
        ⚠
      </div>
      <p className="text-sm mb-4" style={{ color: '#b91c1c' }}>
        {message ?? 'Something went wrong'}
      </p>
      {onRetry && (
        <button className="btn-secondary text-sm" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}
