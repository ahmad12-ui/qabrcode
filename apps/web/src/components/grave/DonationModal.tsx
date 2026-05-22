import { useState } from 'react';
import { X, Heart, CreditCard, CheckCircle } from 'lucide-react';
import { useCreateDonation } from '../../hooks/useApi.js';
import { formatPKR } from '../../lib/utils.js';
import toast from 'react-hot-toast';

interface DonationModalProps {
  graveId: string;
  graveName: string;
  onClose: () => void;
}

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];

type DonationType = 'sadaqah' | 'lillah' | 'zakat' | 'other';

const DONATION_TYPES: { id: DonationType; label: string; desc: string }[] = [
  { id: 'sadaqah', label: 'Sadaqah', desc: 'Voluntary charity' },
  { id: 'lillah', label: 'Lillah', desc: 'For the sake of Allah' },
  { id: 'zakat', label: 'Zakat', desc: 'Obligatory alms' },
  { id: 'other', label: 'Other', desc: 'General donation' },
];

export function DonationModal({ graveId, graveName, onClose }: DonationModalProps) {
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [donationType, setDonationType] = useState<DonationType>('sadaqah');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [step, setStep] = useState<'form' | 'success'>('form');

  const { mutate: createDonation, isPending } = useCreateDonation();

  const finalAmount = customAmount ? parseInt(customAmount) : amount;

  const handleSubmit = () => {
    if (!finalAmount || finalAmount < 1) {
      toast.error('Please enter a valid amount');
      return;
    }

    createDonation(
      {
        graveId,
        amount: finalAmount,
        currency: 'PKR',
        donationType,
        donorName: isAnonymous ? undefined : donorName || undefined,
        donorEmail: isAnonymous ? undefined : donorEmail || undefined,
        isAnonymous,
        message: message || undefined,
      },
      {
        onSuccess: () => setStep('success'),
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-slide-up"
        style={{ background: 'white', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ background: 'var(--color-primary-700)', color: 'white' }}
        >
          <div>
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: 'Crimson Pro, serif' }}
            >
              Donate Sadaqah
            </h2>
            <p className="text-sm opacity-70 mt-0.5">In memory of {graveName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {step === 'success' ? (
          // Success state
          <div className="p-8 text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
              style={{ background: 'var(--color-primary-50)' }}
            >
              <CheckCircle size={40} style={{ color: 'var(--color-primary-600)' }} />
            </div>
            <h3
              className="text-2xl font-bold mb-3"
              style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
            >
              Jazakallah Khair
            </h3>
            <div
              className="arabic-text text-xl mb-3"
              style={{ color: 'var(--color-primary-600)' }}
            >
              جَزَاكَ اللَّهُ خَيْرًا
            </div>
            <p className="text-sm mb-2" style={{ color: 'var(--color-stone-500)' }}>
              Your donation of <strong>{formatPKR(finalAmount)}</strong> has been recorded.
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--color-stone-400)' }}>
              May Allah accept your sadaqah and grant {graveName} mercy and forgiveness.
            </p>
            <button className="btn-primary w-full" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          // Form
          <div className="p-6 space-y-5">
            {/* Amount presets */}
            <div>
              <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-stone-700)' }}>
                Select Amount (PKR)
              </label>
              <div className="grid grid-cols-5 gap-2 mb-3">
                {PRESET_AMOUNTS.map((a) => (
                  <button
                    key={a}
                    onClick={() => { setAmount(a); setCustomAmount(''); }}
                    className="py-2 rounded-lg text-sm font-medium border transition-all"
                    style={{
                      borderColor: amount === a && !customAmount
                        ? 'var(--color-primary-600)'
                        : 'var(--color-cream-300)',
                      background: amount === a && !customAmount
                        ? 'var(--color-primary-700)'
                        : 'transparent',
                      color: amount === a && !customAmount ? 'white' : 'var(--color-stone-700)',
                    }}
                  >
                    {a >= 1000 ? `${a / 1000}K` : a}
                  </button>
                ))}
              </div>
              <input
                type="number"
                placeholder="Custom amount (PKR)"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2"
                style={{
                  borderColor: 'var(--color-cream-300)',
                  '--tw-ring-color': 'var(--color-primary-400)',
                } as React.CSSProperties}
              />
            </div>

            {/* Donation type */}
            <div>
              <label className="block text-sm font-semibold mb-3" style={{ color: 'var(--color-stone-700)' }}>
                Type of Donation
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DONATION_TYPES.map(({ id, label, desc }) => (
                  <button
                    key={id}
                    onClick={() => setDonationType(id)}
                    className="p-3 rounded-xl border text-left transition-all"
                    style={{
                      borderColor: donationType === id
                        ? 'var(--color-primary-600)'
                        : 'var(--color-cream-300)',
                      background: donationType === id
                        ? 'var(--color-primary-50)'
                        : 'transparent',
                    }}
                  >
                    <div className="font-medium text-sm" style={{ color: 'var(--color-stone-800)' }}>
                      {label}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--color-stone-400)' }}>
                      {desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Anonymous toggle */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--color-stone-700)' }}>
                  Donate Anonymously
                </div>
                <div className="text-xs" style={{ color: 'var(--color-stone-400)' }}>
                  Your name won't be shown publicly
                </div>
              </div>
              <button
                onClick={() => setIsAnonymous(!isAnonymous)}
                className="w-12 h-6 rounded-full transition-all relative"
                style={{
                  background: isAnonymous ? 'var(--color-primary-600)' : 'var(--color-cream-300)',
                }}
              >
                <span
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all"
                  style={{ left: isAnonymous ? '26px' : '2px' }}
                />
              </button>
            </div>

            {!isAnonymous && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Your name (optional)"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none"
                  style={{ borderColor: 'var(--color-cream-300)' }}
                />
                <input
                  type="email"
                  placeholder="Your email (optional, for receipt)"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none"
                  style={{ borderColor: 'var(--color-cream-300)' }}
                />
              </div>
            )}

            {/* Message */}
            <textarea
              placeholder="Leave a message or dua (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              maxLength={500}
              className="w-full px-4 py-2.5 rounded-lg border text-sm resize-none focus:outline-none"
              style={{ borderColor: 'var(--color-cream-300)' }}
            />

            {/* Summary */}
            <div
              className="p-4 rounded-xl"
              style={{ background: 'var(--color-cream-100)' }}
            >
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: 'var(--color-stone-500)' }}>Amount</span>
                <span className="font-semibold">{formatPKR(finalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--color-stone-500)' }}>Type</span>
                <span className="font-semibold capitalize">{donationType}</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isPending || finalAmount < 1}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base disabled:opacity-60"
            >
              {isPending ? (
                <span>Processing...</span>
              ) : (
                <>
                  <CreditCard size={18} />
                  Donate {formatPKR(finalAmount)}
                </>
              )}
            </button>

            <p className="text-xs text-center" style={{ color: 'var(--color-stone-400)' }}>
              Secured by Stripe · Your donation helps maintain this sadaqah platform
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
