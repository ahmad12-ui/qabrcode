import { Link } from 'react-router-dom';
import { Search, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 text-center pattern-bg"
      style={{ background: 'var(--color-cream-100)' }}
    >
      <div className="max-w-md">
        {/* Arabic calligraphy style 404 */}
        <div
          className="text-8xl font-bold mb-4 opacity-10 select-none"
          style={{ fontFamily: 'Amiri, serif', color: 'var(--color-primary-700)' }}
        >
          ٤٠٤
        </div>
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl mx-auto mb-6 -mt-10"
          style={{ background: 'var(--color-primary-700)', fontFamily: 'Amiri, serif' }}
        >
          ق
        </div>

        <h1
          className="text-3xl font-bold mb-3"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
        >
          Page Not Found
        </h1>

        <p className="mb-2" style={{ color: 'var(--color-stone-500)' }}>
          The page you're looking for doesn't exist, or the grave record may have been set to private.
        </p>

        <div
          className="arabic-text text-xl mb-8"
          style={{ color: 'var(--color-primary-500)' }}
        >
          إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary inline-flex items-center gap-2 px-6 py-3">
            <Home size={16} />
            Go Home
          </Link>
          <Link to="/search" className="btn-secondary inline-flex items-center gap-2 px-6 py-3">
            <Search size={16} />
            Search Graves
          </Link>
        </div>
      </div>
    </div>
  );
}
