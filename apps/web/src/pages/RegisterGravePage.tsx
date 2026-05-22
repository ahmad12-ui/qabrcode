import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronRight, ChevronLeft, Check, MapPin, User, Calendar, Camera, Lock } from 'lucide-react';
import { createGraveSchema, type CreateGraveInput } from '@qabrcode/shared';
import { useCreateGrave } from '../hooks/useApi.js';
import { useGraveyards } from '../hooks/useApi.js';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, label: 'Deceased Info', icon: User },
  { id: 2, label: 'Dates', icon: Calendar },
  { id: 3, label: 'Location', icon: MapPin },
  { id: 4, label: 'Privacy', icon: Lock },
];

export default function RegisterGravePage() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const { mutate: createGrave, isPending } = useCreateGrave();
  const { data: graveyards } = useGraveyards();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CreateGraveInput>({
    resolver: zodResolver(createGraveSchema),
    defaultValues: {
      privacy: 'public',
      dateOfDeath: { isApproximate: false },
      location: { type: 'Point', coordinates: [74.3587, 31.5204] }, // default Lahore
    },
  });

  const getGpsLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setValue('location.coordinates', [pos.coords.longitude, pos.coords.latitude]);
      toast.success('Location captured');
    });
  };

  // const onSubmit = (data: CreateGraveInput) => {
  //   createGrave(data, {
  //     onSuccess: (grave) => {
  //       toast.success('Grave registered successfully. Jazakallah Khair.');
  //       navigate(`/g/${grave.shortCode}`);
  //     },
  //   });
  // };
  const onSubmit = (data: CreateGraveInput) => {
  console.log('FORM SUBMITTED', data);

  createGrave(data, {
    onSuccess: (grave) => {
      toast.success('Grave registered successfully');
      navigate(`/g/${grave.shortCode}`);
    },
  });
};

const onError = (errors: any) => {
  console.log('VALIDATION ERRORS', errors);
};

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <h1
          className="text-3xl font-bold mb-2"
          style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
        >
          Register a Grave
        </h1>
        <p style={{ color: 'var(--color-stone-400)' }}>
          Preserve their memory — an act of sadaqah jariyah
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map(({ id, label, icon: Icon }, i) => (
          <div key={id} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
                style={{
                  background: step >= id ? 'var(--color-primary-700)' : 'var(--color-cream-200)',
                  color: step >= id ? 'white' : 'var(--color-stone-400)',
                }}
              >
                {step > id ? <Check size={16} /> : <Icon size={16} />}
              </div>
              <span
                className="text-xs mt-1 hidden sm:block"
                style={{ color: step >= id ? 'var(--color-primary-700)' : 'var(--color-stone-400)' }}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className="flex-1 h-0.5 mx-2 mt-[-16px]"
                style={{ background: step > id ? 'var(--color-primary-400)' : 'var(--color-cream-300)' }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form card */}
      <form onSubmit={handleSubmit(onSubmit , onError)}>
        <div
          className="rounded-2xl border p-6 sm:p-8 mb-6"
          style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
        >
          {/* ─── Step 1: Deceased Info ─── */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2
                className="text-xl font-semibold mb-5"
                style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
              >
                Deceased Information
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                    Full Name (English) *
                  </label>
                  <input
                    {...register('fullName')}
                    placeholder="Muhammad Abdullah Khan"
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                    style={{ borderColor: errors.fullName ? '#ef4444' : 'var(--color-cream-300)' }}
                  />
                  {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                    Full Name (Urdu / Arabic)
                  </label>
                  <input
                    {...register('fullNameUrdu')}
                    dir="rtl"
                    placeholder="محمد عبداللہ خان"
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none urdu-text"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                    Father's Name
                  </label>
                  <input
                    {...register('fatherName')}
                    placeholder="Abdullah Khan"
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                    Mother's Name
                  </label>
                  <input
                    {...register('motherName')}
                    placeholder="Fatima Bibi"
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                    Age at Death
                  </label>
                  <input
                    {...register('ageAtDeath', { valueAsNumber: true })}
                    type="number"
                    min="0"
                    max="150"
                    placeholder="e.g. 65"
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                  Biography / Life Story
                </label>
                <textarea
                  {...register('biography')}
                  rows={4}
                  placeholder="A brief biography — their life, service, and character..."
                  className="w-full px-4 py-3 rounded-xl border text-sm resize-none focus:outline-none"
                  style={{ borderColor: 'var(--color-cream-300)' }}
                />
                <p className="text-xs mt-1" style={{ color: 'var(--color-stone-400)' }}>
                  You can also use AI to generate a biography after registration.
                </p>
              </div>
            </div>
          )}

          {/* ─── Step 2: Dates ─── */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <h2
                className="text-xl font-semibold mb-5"
                style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
              >
                Dates
              </h2>

              {/* Date of Death (required) */}
              <div
                className="p-5 rounded-xl border"
                style={{ borderColor: 'var(--color-primary-200)', background: 'var(--color-primary-50)' }}
              >
                <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--color-primary-800)' }}>
                  <span className="text-base">✦</span> Date of Death *
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-500)' }}>Day</label>
                    <input
                      {...register('dateOfDeath.gregorian.day', { valueAsNumber: true })}
                      type="number" min="1" max="31" placeholder="DD"
                      className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-500)' }}>Month</label>
                    <input
                      {...register('dateOfDeath.gregorian.month', { valueAsNumber: true })}
                      type="number" min="1" max="12" placeholder="MM"
                      className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-500)' }}>Year</label>
                    <input
                      {...register('dateOfDeath.gregorian.year', { valueAsNumber: true })}
                      type="number" min="1900" max={new Date().getFullYear()} placeholder="YYYY"
                      className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 mt-3 text-sm cursor-pointer">
                  <input type="checkbox" {...register('dateOfDeath.isApproximate')} className="rounded" />
                  <span style={{ color: 'var(--color-stone-600)' }}>Date is approximate</span>
                </label>
              </div>

              {/* Date of Birth (optional) */}
              <div className="p-5 rounded-xl border" style={{ borderColor: 'var(--color-cream-300)' }}>
                <h3 className="font-semibold mb-4" style={{ color: 'var(--color-stone-700)' }}>
                  Date of Birth (optional)
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-500)' }}>Day</label>
                    <input
                      {...register('dateOfBirth.gregorian.day', { valueAsNumber: true })}
                      type="number" min="1" max="31" placeholder="DD"
                      className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-500)' }}>Month</label>
                    <input
                      {...register('dateOfBirth.gregorian.month', { valueAsNumber: true })}
                      type="number" min="1" max="12" placeholder="MM"
                      className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-500)' }}>Year</label>
                    <input
                      {...register('dateOfBirth.gregorian.year', { valueAsNumber: true })}
                      type="number" min="1800" max={new Date().getFullYear()} placeholder="YYYY"
                      className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── Step 3: Location ─── */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2
                className="text-xl font-semibold mb-5"
                style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
              >
                Grave Location
              </h2>

              {/* Graveyard */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>
                  Graveyard *
                </label>
                <select
                  {...register('graveyardId')}
                  className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none"
                  style={{ borderColor: errors.graveyardId ? '#ef4444' : 'var(--color-cream-300)' }}
                >
                  <option value="">Select a graveyard...</option>
                  {graveyards?.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.name} — {g.city}, {g.province}
                    </option>
                  ))}
                </select>
                {errors.graveyardId && <p className="text-xs text-red-500 mt-1">{errors.graveyardId.message}</p>}
              </div>

              {/* Grave identifiers */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>Section</label>
                  <input
                    {...register('sectionName')}
                    placeholder="e.g. A"
                    className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>Row</label>
                  <input
                    {...register('rowNumber')}
                    placeholder="e.g. 12"
                    className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-stone-700)' }}>Grave #</label>
                  <input
                    {...register('graveNumber')}
                    placeholder="e.g. 45"
                    className="w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-cream-300)' }}
                  />
                </div>
              </div>

              {/* GPS */}
              <div
                className="p-4 rounded-xl border"
                style={{ borderColor: 'var(--color-cream-300)', background: 'var(--color-cream-50)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium" style={{ color: 'var(--color-stone-700)' }}>
                    GPS Coordinates *
                  </span>
                  <button
                    type="button"
                    onClick={getGpsLocation}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg"
                    style={{ background: 'var(--color-primary-700)', color: 'white' }}
                  >
                    <MapPin size={12} />
                    Use My Location
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-400)' }}>Longitude</label>
                    <input
                      {...register('location.coordinates.0', { valueAsNumber: true })}
                      type="number" step="any" placeholder="74.3587"
                      className="w-full px-3 py-2 rounded-lg border text-sm font-mono focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--color-stone-400)' }}>Latitude</label>
                    <input
                      {...register('location.coordinates.1', { valueAsNumber: true })}
                      type="number" step="any" placeholder="31.5204"
                      className="w-full px-3 py-2 rounded-lg border text-sm font-mono focus:outline-none"
                      style={{ borderColor: 'var(--color-cream-300)' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── Step 4: Privacy & Submit ─── */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <h2
                className="text-xl font-semibold mb-5"
                style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
              >
                Privacy Settings
              </h2>

              {['public', 'family_only', 'private'].map((p) => (
                <label
                  key={p}
                  className="flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all"
                  style={{
                    borderColor: watch('privacy') === p
                      ? 'var(--color-primary-500)'
                      : 'var(--color-cream-300)',
                    background: watch('privacy') === p
                      ? 'var(--color-primary-50)'
                      : 'transparent',
                  }}
                >
                  <input
                    {...register('privacy')}
                    type="radio"
                    value={p}
                    className="mt-1 accent-green-700"
                  />
                  <div>
                    <div className="font-semibold text-sm capitalize" style={{ color: 'var(--color-stone-800)' }}>
                      {p === 'family_only' ? 'Family Only' : p.charAt(0).toUpperCase() + p.slice(1)}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--color-stone-400)' }}>
                      {p === 'public' && 'Visible to everyone — recommended for most graves'}
                      {p === 'family_only' && 'Only visible to verified family members'}
                      {p === 'private' && 'Only visible to you (the registrar)'}
                    </div>
                  </div>
                </label>
              ))}

              <div
                className="p-4 rounded-xl"
                style={{ background: 'var(--color-cream-100)' }}
              >
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-stone-600)' }}>
                  <strong>Note:</strong> You can change privacy settings at any time. The QR code and short URL
                  will always work — privacy only controls what information is displayed.
                </p>
              </div>

              {/* Islamic reminder */}
              <div
                className="p-4 rounded-xl border text-center"
                style={{ background: 'var(--color-primary-800)', color: 'white' }}
              >
                <div className="arabic-text text-lg mb-1">كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ</div>
                <p className="text-xs opacity-60">"Every soul will taste death." — Quran 3:185</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl btn-secondary"
            >
              <ChevronLeft size={18} />
              Back
            </button>
          )}

          {step < STEPS.length ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex-1 flex items-center justify-center gap-2 btn-primary py-3"
            >
              Continue
              <ChevronRight size={18} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 btn-primary py-3 disabled:opacity-60"
            >
              {isPending ? (
                <span className="animate-pulse">Registering...</span>
              ) : (
                <>
                  <Check size={18} />
                  Register Grave
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
