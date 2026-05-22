import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useState } from 'react';
import { loginSchema, type LoginInput } from '@qabrcode/shared';
import { useLogin } from '../hooks/useAuth.js';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending } = useLogin();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (data: LoginInput) => login({ ...data, _redirect: from } as LoginInput & { _redirect: string });

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 pattern-bg"
      style={{ background: 'var(--color-primary-900)' }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-2">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-3xl font-bold"
              style={{ background: 'var(--color-primary-600)', fontFamily: 'Amiri, serif' }}
            >
              ق
            </div>
            <span
              className="text-2xl font-bold text-white"
              style={{ fontFamily: 'Crimson Pro, serif' }}
            >
              QabrCode
            </span>
          </Link>
          <p className="text-white/50 text-sm mt-2">Sign in to manage grave records</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 shadow-2xl" style={{ background: 'white' }}>
          <h1
            className="text-2xl font-bold mb-6"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            Welcome Back
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                Email Address
              </label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2"
                style={{
                  borderColor: errors.email ? '#ef4444' : 'var(--color-cream-300)',
                  '--tw-ring-color': 'var(--color-primary-400)',
                } as React.CSSProperties}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-12 rounded-xl border text-sm focus:outline-none focus:ring-2"
                  style={{
                    borderColor: errors.password ? '#ef4444' : 'var(--color-cream-300)',
                    '--tw-ring-color': 'var(--color-primary-400)',
                  } as React.CSSProperties}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                  style={{ color: 'var(--color-stone-400)' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Forgot password */}
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-xs hover:underline"
                style={{ color: 'var(--color-primary-600)' }}
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base disabled:opacity-60"
            >
              {isPending ? (
                <span className="animate-pulse">Signing in...</span>
              ) : (
                <>
                  <LogIn size={18} />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px" style={{ background: 'var(--color-cream-300)' }} />
            <span className="text-xs" style={{ color: 'var(--color-stone-400)' }}>or</span>
            <div className="flex-1 h-px" style={{ background: 'var(--color-cream-300)' }} />
          </div>

          {/* Google OAuth */}
          <a
            href="/api/v1/auth/google"
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border font-medium text-sm transition-all hover:bg-gray-50"
            style={{ borderColor: 'var(--color-cream-300)', color: 'var(--color-stone-700)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </a>

          {/* Register link */}
          <p className="text-center text-sm mt-6" style={{ color: 'var(--color-stone-500)' }}>
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold hover:underline"
              style={{ color: 'var(--color-primary-600)' }}
            >
              Create one free
            </Link>
          </p>
        </div>

        {/* Quranic verse */}
        <div className="text-center mt-6">
          <p className="arabic-text text-xl" style={{ color: 'rgba(255,255,255,0.4)' }}>
            وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ
          </p>
          <p className="text-white/25 text-xs mt-1">
            "Whoever relies upon Allah — then He is sufficient for him." (65:3)
          </p>
        </div>
      </div>
    </div>
  );
}
