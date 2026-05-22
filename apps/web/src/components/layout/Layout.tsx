import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Search, Map, Home, LayoutDashboard, Plus } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store.js';
import { useLogout } from '../../hooks/useAuth.js';
import { cn } from '../../lib/utils.js';

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Search Graves', icon: Search },
  { to: '/map', label: 'Map', icon: Map },
];

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const { mutate: logout } = useLogout();
  const location = useLocation();

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-cream-100)' }}>
      {/* ─── Navigation ─── */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{
          background: 'rgba(248, 244, 232, 0.92)',
          backdropFilter: 'blur(12px)',
          borderColor: 'var(--color-cream-300)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm transition-transform group-hover:scale-105"
                style={{ background: 'var(--color-primary-700)' }}
              >
                ق
              </div>
              <div className="hidden sm:block">
                <div
                  className="font-bold text-lg leading-none"
                  style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-700)' }}
                >
                  QabrCode
                </div>
                <div className="text-xs" style={{ color: 'var(--color-stone-400)' }}>
                  قبر کوڈ
                </div>
              </div>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive(to)
                      ? 'text-white'
                      : 'hover:bg-black/5'
                  )}
                  style={
                    isActive(to)
                      ? { background: 'var(--color-primary-700)', color: 'white' }
                      : { color: 'var(--color-stone-800)' }
                  }
                >
                  {label}
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/register-grave"
                    className="hidden sm:flex items-center gap-2 btn-primary text-sm"
                  >
                    <Plus size={15} />
                    Register Grave
                  </Link>
                  <div className="relative group">
                    <button
                      className="flex items-center gap-2 rounded-full p-1"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                        style={{ background: 'var(--color-primary-600)' }}
                      >
                        {user?.name[0]?.toUpperCase()}
                      </div>
                    </button>
                    {/* Dropdown */}
                    <div
                      className="absolute right-0 top-full mt-2 w-48 rounded-xl shadow-xl border py-2 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all"
                      style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
                    >
                      <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--color-cream-200)' }}>
                        <div className="font-semibold text-sm">{user?.name}</div>
                        <div className="text-xs" style={{ color: 'var(--color-stone-400)' }}>{user?.email}</div>
                      </div>
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                      >
                        <LayoutDashboard size={14} />
                        Dashboard
                      </Link>
                      <button
                        onClick={() => logout()}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 text-red-600"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-medium px-4 py-2 rounded-lg hover:bg-black/5 transition-colors"
                    style={{ color: 'var(--color-stone-800)' }}
                  >
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm">
                    Get Started
                  </Link>
                </>
              )}

              {/* Mobile menu toggle */}
              <button
                className="md:hidden p-2 rounded-lg"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div
            className="md:hidden border-t px-4 py-3 space-y-1"
            style={{ borderColor: 'var(--color-cream-300)', background: 'white' }}
          >
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                  isActive(to) ? 'text-white' : ''
                )}
                style={
                  isActive(to)
                    ? { background: 'var(--color-primary-700)', color: 'white' }
                    : { color: 'var(--color-stone-800)' }
                }
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                to="/register-grave"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium"
                style={{ color: 'var(--color-primary-700)' }}
              >
                <Plus size={16} />
                Register Grave
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* ─── Page Content ─── */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ─── Footer ─── */}
      <footer
        className="border-t py-10 mt-16"
        style={{ borderColor: 'var(--color-cream-300)', background: 'var(--color-primary-800)', color: 'white' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="font-bold text-xl mb-2" style={{ fontFamily: 'Crimson Pro, serif' }}>
                QabrCode
              </div>
              <p className="text-sm opacity-70">
                Preserving memories with dignity. Every grave has a story worth remembering.
              </p>
              <p className="arabic-text mt-4 text-lg opacity-90">
                إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
              </p>
            </div>
            <div>
              <div className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-60">Quick Links</div>
              <div className="space-y-2 text-sm opacity-80">
                <div><Link to="/search" className="hover:opacity-100">Search Graves</Link></div>
                <div><Link to="/map" className="hover:opacity-100">Graveyard Map</Link></div>
                <div><Link to="/register" className="hover:opacity-100">Create Account</Link></div>
              </div>
            </div>
            <div>
              <div className="font-semibold mb-3 text-sm uppercase tracking-wider opacity-60">About</div>
              <p className="text-sm opacity-70">
                QabrCode is a sadaqah jariyah — a continuous charity that preserves the memory of
                the deceased for their loved ones and future generations.
              </p>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs opacity-50">
            © {new Date().getFullYear()} QabrCode. Built with respect and remembrance.
          </div>
        </div>
      </footer>
    </div>
  );
}
