import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { registerSchema, type RegisterInput } from '@qabrcode/shared';
import { useRegister } from '../hooks/useAuth.js';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: register, isPending } = useRegister();

  const {
    register: form,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 pattern-bg"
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
            <span className="text-2xl font-bold text-white" style={{ fontFamily: 'Crimson Pro, serif' }}>
              QabrCode
            </span>
          </Link>
          <p className="text-white/50 text-sm mt-2">Create your free account</p>
        </div>

        <div className="rounded-2xl p-8 shadow-2xl" style={{ background: 'white' }}>
          <h1
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            Join QabrCode
          </h1>
          <p className="text-sm mb-6" style={{ color: 'var(--color-stone-400)' }}>
            Register graves, preserve memories, enable sadaqah jariyah.
          </p>

          <form onSubmit={handleSubmit((data) => register(data))} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                Full Name
              </label>
              <input
                {...form('name')}
                type="text"
                autoComplete="name"
                placeholder="Muhammad Ali"
                className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                style={{ borderColor: errors.name ? '#ef4444' : 'var(--color-cream-300)' }}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                Email Address
              </label>
              <input
                {...form('email')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                style={{ borderColor: errors.email ? '#ef4444' : 'var(--color-cream-300)' }}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                Password
              </label>
              <div className="relative">
                <input
                  {...form('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 8 characters with numbers"
                  className="w-full px-4 py-3 pr-12 rounded-xl border text-sm focus:outline-none"
                  style={{ borderColor: errors.password ? '#ef4444' : 'var(--color-cream-300)' }}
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
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>

            {/* Language preference */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-stone-700)' }}>
                Preferred Language
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'en', label: 'English' },
                  { value: 'ur', label: 'اردو (Urdu)' },
                ].map(({ value, label }) => (
                  <label
                    key={value}
                    className="flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  >
                    <input
                      {...form('preferredLanguage')}
                      type="radio"
                      value={value}
                      className="accent-green-700"
                    />
                    <span className="text-sm" style={{ color: 'var(--color-stone-700)' }}>
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base disabled:opacity-60"
            >
              {isPending ? (
                <span className="animate-pulse">Creating account...</span>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Free Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs mt-5 leading-relaxed" style={{ color: 'var(--color-stone-400)' }}>
            By creating an account you agree to use QabrCode respectfully and in accordance with Islamic values of dignity and privacy.
          </p>

          <p className="text-center text-sm mt-4" style={{ color: 'var(--color-stone-500)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--color-primary-600)' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
