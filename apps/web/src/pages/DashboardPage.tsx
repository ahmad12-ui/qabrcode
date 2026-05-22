import { Link } from 'react-router-dom';
import { Plus, QrCode, BarChart2, Users, Eye, Settings } from 'lucide-react';
import { useAuthStore } from '../store/auth.store.js';
import { useGraves, useGraveAnalytics } from '../hooks/useApi.js';
import { GraveCard } from '../components/grave/GraveCard.js';
import { SkeletonGraveCard } from '../components/ui/LoadingScreen.js';
import { formatPKR, islamicGreeting } from '../lib/utils.js';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useGraves({ limit: 6 });

  if (!user) return null;

  const greeting = islamicGreeting();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Welcome header */}
      <div className="mb-8">
        <p className="text-sm mb-1" style={{ color: 'var(--color-stone-400)' }}>{greeting}</p>
        <h1
          className="text-3xl font-bold"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
        >
          Welcome, {user.name.split(' ')[0]}
        </h1>
        <p className="mt-1" style={{ color: 'var(--color-stone-500)' }}>
          {user.role === 'admin'
            ? 'Graveyard Administrator Dashboard'
            : 'Your family grave registry'}
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          {
            to: '/register-grave',
            icon: Plus,
            label: 'Register Grave',
            color: 'var(--color-primary-700)',
            bg: 'var(--color-primary-50)',
          },
          {
            to: '/search',
            icon: Eye,
            label: 'View Graves',
            color: 'var(--color-stone-600)',
            bg: 'var(--color-cream-200)',
          },
          {
            to: '/map',
            icon: QrCode,
            label: 'Graveyard Map',
            color: '#059669',
            bg: '#f0fdf4',
          },
          {
            to: '/profile',
            icon: Settings,
            label: 'Settings',
            color: 'var(--color-stone-500)',
            bg: 'var(--color-cream-100)',
          },
        ].map(({ to, icon: Icon, label, color, bg }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-3 p-5 rounded-2xl border text-center transition-all hover:scale-[1.02] hover:shadow-md"
            style={{ borderColor: 'var(--color-cream-300)', background: 'white' }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: bg }}
            >
              <Icon size={22} style={{ color }} />
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--color-stone-700)' }}>
              {label}
            </span>
          </Link>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid sm:grid-cols-3 gap-5 mb-10">
        {[
          {
            label: 'Graves Managed',
            value: user.gravesManaged?.length ?? 0,
            icon: QrCode,
            color: 'var(--color-primary-600)',
          },
          {
            label: 'Total Sadaqah',
            value: 'PKR 0',
            icon: Users,
            color: 'var(--color-gold-500)',
          },
          {
            label: 'Total Scans',
            value: '0',
            icon: BarChart2,
            color: '#059669',
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="p-5 rounded-2xl border"
            style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: `${color}15` }}
              >
                <Icon size={18} style={{ color }} />
              </div>
              <span className="text-sm" style={{ color: 'var(--color-stone-400)' }}>{label}</span>
            </div>
            <div
              className="text-3xl font-bold"
              style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-stone-900)' }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Recent graves */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2
            className="text-xl font-semibold"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            Recently Registered
          </h2>
          <Link
            to="/search"
            className="text-sm font-medium"
            style={{ color: 'var(--color-primary-600)' }}
          >
            View all →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonGraveCard key={i} />)
            : data?.graves.map((grave) => <GraveCard key={grave._id} grave={grave} />)
          }
        </div>

        {!isLoading && data?.graves.length === 0 && (
          <div
            className="text-center py-16 rounded-2xl border"
            style={{ borderColor: 'var(--color-cream-300)', borderStyle: 'dashed' }}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl"
              style={{ background: 'var(--color-cream-200)', fontFamily: 'Amiri, serif' }}
            >
              ق
            </div>
            <h3
              className="text-xl font-semibold mb-2"
              style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-stone-700)' }}
            >
              No Graves Registered Yet
            </h3>
            <p className="text-sm mb-5" style={{ color: 'var(--color-stone-400)' }}>
              Begin preserving the memory of your loved ones.
            </p>
            <Link to="/register-grave" className="btn-primary text-sm inline-flex items-center gap-2">
              <Plus size={15} />
              Register First Grave
            </Link>
          </div>
        )}
      </div>

      {/* Quranic reminder */}
      <div
        className="mt-10 p-6 rounded-2xl text-center"
        style={{ background: 'var(--color-cream-200)' }}
      >
        <p
          className="arabic-text text-2xl mb-2"
          style={{ color: 'var(--color-primary-700)' }}
        >
          اللَّهُمَّ اغْفِرْ لَهُمْ وَارْحَمْهُمْ
        </p>
        <p className="text-sm italic" style={{ color: 'var(--color-stone-500)' }}>
          "O Allah, forgive them and have mercy on them."
        </p>
      </div>
    </div>
  );
}
