import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import {
  MapPin, QrCode, Heart, Calendar, Users, Share2,
  Download, Volume2, ChevronLeft, Clock, Star
} from 'lucide-react';
import { useGraveByCode, useDonationSummary, useDonations } from '../hooks/useApi.js';
import { formatGraveDate, formatPKR, initials } from '../lib/utils.js';
import { SkeletonGraveProfile, ErrorState } from '../components/ui/LoadingScreen.js';
import { DuaSection } from '../components/dua/DuaSection.js';
import { DonationModal } from '../components/grave/DonationModal.js';
import { PhotoGallery } from '../components/grave/PhotoGallery.js';
import { QrDisplay } from '../components/qr/QrDisplay.js';

export default function GraveProfilePage() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [activeTab, setActiveTab] = useState<'profile' | 'duas' | 'donations' | 'gallery'>('profile');
  const [showDonation, setShowDonation] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const { data: grave, isLoading, error } = useGraveByCode(shortCode ?? '');
  const { data: donationSummary } = useDonationSummary(grave?._id ?? '');

  if (isLoading) return <SkeletonGraveProfile />;
  if (error || !grave) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <ErrorState message="This grave record could not be found." />
        <div className="text-center mt-4">
          <Link to="/search" className="btn-secondary text-sm">
            Search Graves
          </Link>
        </div>
      </div>
    );
  }

  const graveyard = grave.graveyard as { name: string; city: string; province: string } | undefined;
  const deathYear = grave.dateOfDeath.gregorian?.year;
  const birthYear = grave.dateOfBirth?.gregorian?.year;
  const age = grave.ageAtDeath ?? (birthYear && deathYear ? deathYear - birthYear : null);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: `${grave.fullName} – QabrCode`, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-cream-100)' }}>
      {/* ─── Header Banner ─── */}
      <div
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, var(--color-primary-800) 0%, var(--color-primary-700) 60%, #2d5a27 100%)`,
          minHeight: '280px',
        }}
      >
        {/* Pattern overlay */}
        <div className="absolute inset-0 pattern-bg opacity-20" />

        {/* Back button */}
        <div className="relative max-w-4xl mx-auto px-4 pt-6">
          <Link
            to="/search"
            className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-white transition-colors"
          >
            <ChevronLeft size={16} />
            Back to Search
          </Link>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 pb-8 pt-4">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            {/* Avatar / Photo */}
            <div className="flex-shrink-0">
              {grave.primaryPhotoUrl ? (
                <img
                  src={grave.primaryPhotoUrl}
                  alt={grave.fullName}
                  className="w-28 h-28 rounded-2xl object-cover border-4 border-white/20 shadow-xl"
                />
              ) : (
                <div
                  className="w-28 h-28 rounded-2xl flex items-center justify-center text-white text-4xl font-bold shadow-xl border-4 border-white/20"
                  style={{ background: 'var(--color-primary-600)', fontFamily: 'Crimson Pro, serif' }}
                >
                  {initials(grave.fullName)}
                </div>
              )}
            </div>

            {/* Name & Details */}
            <div className="flex-1 text-white">
              <h1
                className="text-3xl sm:text-4xl font-bold leading-tight"
                style={{ fontFamily: 'Crimson Pro, serif' }}
              >
                {grave.fullName}
              </h1>
              {grave.fullNameUrdu && (
                <div
                  className="urdu-text text-2xl mt-1 opacity-80"
                >
                  {grave.fullNameUrdu}
                </div>
              )}
              {grave.fatherName && (
                <p className="text-white/70 mt-1 text-sm">Son/Daughter of {grave.fatherName}</p>
              )}

              {/* Dates */}
              <div className="flex flex-wrap gap-3 mt-4">
                <span
                  className="inline-flex items-center gap-1.5 text-sm px-3 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)' }}
                >
                  <Calendar size={13} />
                  {grave.dateOfBirth ? formatGraveDate(grave.dateOfBirth) : 'Date of Birth Unknown'}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 text-sm px-3 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.15)' }}
                >
                  <Star size={13} />
                  Passed: {formatGraveDate(grave.dateOfDeath)}
                </span>
                {age && (
                  <span
                    className="inline-flex items-center gap-1.5 text-sm px-3 py-1 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.15)' }}
                  >
                    Age: {age} years
                  </span>
                )}
              </div>

              {/* Location */}
              {graveyard && (
                <div className="flex items-center gap-1.5 mt-3 text-white/70 text-sm">
                  <MapPin size={14} />
                  {graveyard.name}, {graveyard.city}
                  {grave.graveNumber && ` · Grave #${grave.graveNumber}`}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2 flex-shrink-0">
              <button
                onClick={() => setShowDonation(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-105"
                style={{ background: 'var(--color-gold-400)', color: '#1a1a0a' }}
              >
                <Heart size={15} />
                Donate Sadaqah
              </button>
              <button
                onClick={() => setShowQr(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm border border-white/30 text-white hover:bg-white/10 transition-all"
              >
                <QrCode size={15} />
                View QR Code
              </button>
              <button
                onClick={share}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm border border-white/30 text-white hover:bg-white/10 transition-all"
              >
                <Share2 size={15} />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Inna Lillahi Banner ─── */}
      <div
        className="py-4 text-center"
        style={{ background: 'var(--color-primary-700)', color: 'white' }}
      >
        <span className="arabic-text text-xl">
          إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
        </span>
        <span className="ml-4 text-sm text-white/60 hidden sm:inline">
          Inna lillahi wa inna ilayhi raji'un
        </span>
      </div>

      {/* ─── Donation Stats Bar ─── */}
      {donationSummary?.totalDonations > 0 && (
        <div
          className="py-3 text-center text-sm"
          style={{ background: 'var(--color-gold-400)', color: '#1a1a0a' }}
        >
          ❤ {formatPKR(donationSummary.totalDonations)} raised in Sadaqah in their name
        </div>
      )}

      {/* ─── Tabs ─── */}
      <div
        className="sticky top-16 z-30 border-b"
        style={{
          background: 'rgba(248,244,232,0.95)',
          backdropFilter: 'blur(8px)',
          borderColor: 'var(--color-cream-300)',
        }}
      >
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {(
              [
                { id: 'profile', label: 'Profile' },
                { id: 'duas', label: 'Duas & Recitation' },
                { id: 'gallery', label: `Photos (${grave.photos.length})` },
                { id: 'donations', label: 'Donations' },
              ] as const
            ).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className="px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors"
                style={{
                  borderColor: activeTab === id ? 'var(--color-primary-700)' : 'transparent',
                  color: activeTab === id ? 'var(--color-primary-700)' : 'var(--color-stone-400)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Tab Content ─── */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Biography */}
            {grave.biography && (
              <div
                className="glass-card p-7"
                style={{ background: 'white', border: '1px solid var(--color-cream-300)' }}
              >
                <h2
                  className="text-xl font-semibold mb-4 flex items-center gap-2"
                  style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
                >
                  Biography
                  {grave.isBiographyAiGenerated && (
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--color-cream-200)', color: 'var(--color-stone-500)' }}>
                      ✦ AI-assisted
                    </span>
                  )}
                </h2>
                <p className="leading-relaxed" style={{ color: 'var(--color-stone-700)' }}>
                  {grave.biography}
                </p>
                {grave.biographyUrdu && (
                  <div
                    className="urdu-text mt-4 pt-4 border-t text-lg"
                    style={{ borderColor: 'var(--color-cream-200)', color: 'var(--color-stone-700)' }}
                  >
                    {grave.biographyUrdu}
                  </div>
                )}
              </div>
            )}

            {/* Family Members */}
            {grave.familyMembers.length > 0 && (
              <div
                className="p-6 rounded-xl border"
                style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
              >
                <h2
                  className="text-xl font-semibold mb-4 flex items-center gap-2"
                  style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
                >
                  <Users size={18} />
                  Family
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {grave.familyMembers.map((member, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 rounded-lg"
                      style={{ background: 'var(--color-cream-50)' }}
                    >
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ background: 'var(--color-primary-600)' }}
                      >
                        {initials(member.name)}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{member.name}</div>
                        <div className="text-xs" style={{ color: 'var(--color-stone-400)' }}>
                          {member.relation}
                          {member.isVerified && (
                            <span className="ml-2" style={{ color: '#16a34a' }}>✓ Verified</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location Map snippet */}
            {grave.location && (
              <div
                className="p-5 rounded-xl border"
                style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
              >
                <h2
                  className="text-lg font-semibold mb-3 flex items-center gap-2"
                  style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
                >
                  <MapPin size={16} />
                  Location
                </h2>
                <p className="text-sm mb-3" style={{ color: 'var(--color-stone-500)' }}>
                  {graveyard?.name && `${graveyard.name} · `}
                  {grave.sectionName && `Section ${grave.sectionName} · `}
                  {grave.rowNumber && `Row ${grave.rowNumber} · `}
                  {grave.graveNumber && `Grave #${grave.graveNumber}`}
                </p>
                <a
                  href={`https://www.google.com/maps?q=${grave.location.coordinates[1]},${grave.location.coordinates[0]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm inline-flex items-center gap-2"
                >
                  <MapPin size={14} />
                  Open in Google Maps
                </a>
              </div>
            )}
          </div>
        )}

        {activeTab === 'duas' && <DuaSection grave={grave} />}

        {activeTab === 'gallery' && (
          <PhotoGallery photos={grave.photos} graveName={grave.fullName} />
        )}

        {activeTab === 'donations' && (
          <DonationsTab graveId={grave._id} onDonate={() => setShowDonation(true)} />
        )}
      </div>

      {/* Modals */}
      {showDonation && (
        <DonationModal graveId={grave._id} graveName={grave.fullName} onClose={() => setShowDonation(false)} />
      )}
      {showQr && grave.qrCodeUrl && (
        <QrDisplay
          qrUrl={grave.qrCodeUrl}
          shortCode={grave.shortCode}
          graveName={grave.fullName}
          onClose={() => setShowQr(false)}
        />
      )}
    </div>
  );
}

function DonationsTab({ graveId, onDonate }: { graveId: string; onDonate: () => void }) {
  const { data: donations } = useDonations(graveId);
  const { data: summary } = useDonationSummary(graveId);

  return (
    <div className="space-y-5">
      {summary?.totalDonations > 0 && (
        <div
          className="p-5 rounded-xl text-center"
          style={{ background: 'var(--color-primary-700)', color: 'white' }}
        >
          <div className="text-3xl font-bold" style={{ fontFamily: 'Crimson Pro, serif' }}>
            {formatPKR(summary.totalDonations)}
          </div>
          <div className="text-sm opacity-70 mt-1">Total Sadaqah Raised</div>
        </div>
      )}

      <button onClick={onDonate} className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base">
        <Heart size={18} />
        Donate Sadaqah in Their Name
      </button>

      {donations && donations.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold" style={{ color: 'var(--color-stone-700)' }}>Recent Donations</h3>
          {(donations as Array<{ _id: string; donorName?: string; amount: number; currency: string; donationType: string; message?: string; createdAt: string }>).map((d) => (
            <div
              key={d._id}
              className="p-4 rounded-xl border"
              style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm">{d.donorName ?? 'Anonymous'}</span>
                <span className="font-bold text-sm" style={{ color: 'var(--color-gold-600)' }}>
                  {d.currency} {d.amount.toLocaleString()}
                </span>
              </div>
              <div className="text-xs" style={{ color: 'var(--color-stone-400)' }}>
                {d.donationType} · {new Date(d.createdAt).toLocaleDateString()}
              </div>
              {d.message && (
                <p className="text-sm mt-2 italic" style={{ color: 'var(--color-stone-500)' }}>
                  "{d.message}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
