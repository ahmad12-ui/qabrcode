import { Link } from 'react-router-dom';
import { Search, MapPin, QrCode, Heart, Shield, Wifi } from 'lucide-react';
import { useGraves } from '../hooks/useApi.js';
import { GraveCard } from '../components/grave/GraveCard.js';
import { SkeletonGraveCard } from '../components/ui/LoadingScreen.js';

export default function HomePage() {
  const { data, isLoading } = useGraves({ limit: 6 });

  return (
    <div>
      {/* ─── Hero ─── */}
      <section
        className="relative overflow-hidden py-20 sm:py-28 pattern-bg"
        style={{ background: 'var(--color-primary-800)' }}
      >
        {/* Geometric decoration */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 50%, rgba(212,175,55,0.4) 0%, transparent 40%),
              radial-gradient(circle at 80% 20%, rgba(212,175,55,0.3) 0%, transparent 40%)
            `,
          }}
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center text-white">
          {/* Arabic bismillah */}
          <div
            className="arabic-text text-3xl sm:text-4xl mb-6 opacity-80"
            style={{ color: 'var(--color-gold-400)' }}
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>

          <h1
            className="text-4xl sm:text-6xl font-bold mb-6 leading-tight"
            style={{ fontFamily: 'Crimson Pro, serif' }}
          >
            Eternal Remembrance
            <br />
            <span style={{ color: 'var(--color-gold-400)' }}>Through Dignified Technology</span>
          </h1>

          <p className="text-lg sm:text-xl mb-3 opacity-80 max-w-2xl mx-auto leading-relaxed">
            Register and preserve your loved ones' graves with permanent QR codes, duas,
            photos, and family memories — honoring Islamic values of dignity and sadaqah jariyah.
          </p>

          <p
            className="arabic-text text-xl mb-10 opacity-70"
          >
            إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register-grave"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
              style={{
                background: 'var(--color-gold-400)',
                color: 'var(--color-primary-900)',
                fontFamily: 'Crimson Pro, serif',
              }}
            >
              <QrCode size={20} />
              Register a Grave
            </Link>
            <Link
              to="/search"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg border-2 border-white/30 hover:border-white/60 transition-all"
              style={{ fontFamily: 'Crimson Pro, serif' }}
            >
              <Search size={20} />
              Search Graves
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 pt-12 border-t border-white/10">
            {[
              { n: '10,000+', label: 'Graves Registered' },
              { n: '500+', label: 'Graveyards' },
              { n: 'PKR 2M+', label: 'Sadaqah Raised' },
            ].map(({ n, label }) => (
              <div key={label}>
                <div
                  className="text-3xl font-bold"
                  style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-gold-400)' }}
                >
                  {n}
                </div>
                <div className="text-sm opacity-60 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2
            className="text-3xl sm:text-4xl font-bold mb-3"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            How QabrCode Works
          </h2>
          <p style={{ color: 'var(--color-stone-400)' }}>
            Simple, respectful, and permanent.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: QrCode,
              title: 'Register & Get QR Code',
              desc: 'Register a grave with the deceased\'s information. Receive a weatherproof QR code to place at the graveside.',
              color: 'var(--color-primary-700)',
            },
            {
              icon: Heart,
              title: 'Family & Duas',
              desc: 'Family members can add photos, duas, biographies, and time capsule messages for future generations.',
              color: 'var(--color-gold-500)',
            },
            {
              icon: MapPin,
              title: 'GPS & Map',
              desc: 'Precise GPS location stored so family can always find the grave. AR locator guides you in the graveyard.',
              color: '#059669',
            },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="grave-card p-7 text-center"
              style={{ background: 'white' }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
                style={{ background: `${color}15` }}
              >
                <Icon size={24} style={{ color }} />
              </div>
              <h3
                className="text-xl font-semibold mb-3"
                style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-stone-900)' }}
              >
                {title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-stone-400)' }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Islamic Values ─── */}
      <section
        className="py-16 pattern-bg"
        style={{ background: 'var(--color-cream-200)' }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div
            className="arabic-text text-4xl mb-6"
            style={{ color: 'var(--color-primary-700)' }}
          >
            وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ
          </div>
          <p
            className="text-lg italic mb-2"
            style={{ color: 'var(--color-stone-600)', fontFamily: 'Crimson Pro, serif' }}
          >
            "And that there is not for man except that for which he strives."
          </p>
          <p className="text-sm" style={{ color: 'var(--color-stone-400)' }}>Quran 53:39</p>

          <div className="grid sm:grid-cols-3 gap-6 mt-12">
            {[
              { icon: Shield, label: 'Privacy First', desc: 'Family-controlled privacy settings' },
              { icon: Wifi, label: 'Offline Support', desc: 'Works in poor connectivity areas' },
              { icon: Heart, label: 'Sadaqah Jariyah', desc: 'Your registration is an ongoing charity' },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="text-center">
                <Icon size={24} className="mx-auto mb-2" style={{ color: 'var(--color-primary-600)' }} />
                <div className="font-semibold" style={{ color: 'var(--color-primary-700)' }}>{label}</div>
                <div className="text-sm" style={{ color: 'var(--color-stone-400)' }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Recent Graves ─── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <h2
            className="text-2xl sm:text-3xl font-bold"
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
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonGraveCard key={i} />)
            : data?.graves.map((grave) => <GraveCard key={grave._id} grave={grave} />)}
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 text-center max-w-3xl mx-auto px-4">
        <h2
          className="text-3xl sm:text-4xl font-bold mb-4"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
        >
          Preserve Their Memory Today
        </h2>
        <p className="text-lg mb-8" style={{ color: 'var(--color-stone-400)' }}>
          Every registration is an act of love and a sadaqah jariyah — charity that continues
          to reward even after death.
        </p>
        <Link
          to="/register"
          className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-lg"
          style={{ fontFamily: 'Crimson Pro, serif' }}
        >
          Begin Registration — Free
        </Link>
      </section>
    </div>
  );
}
