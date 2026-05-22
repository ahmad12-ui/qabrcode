import { useState, useRef } from 'react';
import { Volume2, VolumeX, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { GRAVE_VISIT_DUAS, RECOMMENDED_SURAHS } from '@qabrcode/shared';
import type { Grave } from '@qabrcode/shared';

interface DuaSectionProps {
  grave: Grave;
}

export function DuaSection({ grave }: DuaSectionProps) {
  const [expandedDua, setExpandedDua] = useState<number | null>(0);
  const [playingSurah, setPlayingSurah] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const preferredSurahs = grave.surahPreferences?.length
    ? RECOMMENDED_SURAHS.filter((s) => grave.surahPreferences!.includes(s.id))
    : RECOMMENDED_SURAHS.slice(0, 4);

  const playSurah = async (surahId: string, chapter: number) => {
    if (playingSurah === surahId) {
      audioRef.current?.pause();
      setPlayingSurah(null);
      return;
    }

    // Use EveryAyah / MP3Quran CDN for audio
    const url = `https://download.quranicaudio.com/quran/mishaari_raashid_al-3afaasee/${String(chapter).padStart(3, '0')}.mp3`;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = url;
      try {
        await audioRef.current.play();
        setPlayingSurah(surahId);
        audioRef.current.onended = () => setPlayingSurah(null);
      } catch {
        setPlayingSurah(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Hidden audio element */}
      <audio ref={audioRef} />

      {/* Recommended Duas */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
      >
        <div
          className="px-6 py-4 border-b"
          style={{ background: 'var(--color-primary-700)', borderColor: 'var(--color-primary-600)' }}
        >
          <h2
            className="text-lg font-semibold text-white flex items-center gap-2"
            style={{ fontFamily: 'Crimson Pro, serif' }}
          >
            <BookOpen size={18} />
            Recommended Duas for Grave Visit
          </h2>
          <p className="text-white/60 text-sm mt-1">
            Recite these when visiting or thinking of the deceased
          </p>
        </div>

        <div className="divide-y" style={{ borderColor: 'var(--color-cream-200)' }}>
          {GRAVE_VISIT_DUAS.map((dua, i) => (
            <div key={i} className="px-6 py-4">
              <button
                className="w-full flex items-center justify-between text-left"
                onClick={() => setExpandedDua(expandedDua === i ? null : i)}
              >
                <span
                  className="font-medium text-sm"
                  style={{ color: 'var(--color-stone-700)' }}
                >
                  Dua {i + 1}
                </span>
                {expandedDua === i
                  ? <ChevronUp size={16} style={{ color: 'var(--color-stone-400)' }} />
                  : <ChevronDown size={16} style={{ color: 'var(--color-stone-400)' }} />
                }
              </button>

              {expandedDua === i && (
                <div className="mt-4 space-y-3 animate-fade-in">
                  {/* Arabic */}
                  <div
                    className="arabic-text text-2xl leading-loose p-4 rounded-xl"
                    style={{
                      background: 'var(--color-primary-50)',
                      color: 'var(--color-primary-800)',
                      borderRight: '3px solid var(--color-primary-600)',
                    }}
                  >
                    {dua.arabic}
                  </div>

                  {/* Transliteration */}
                  <p
                    className="text-sm italic px-1"
                    style={{ color: 'var(--color-stone-500)' }}
                  >
                    {dua.transliteration}
                  </p>

                  {/* Translation */}
                  <p
                    className="text-sm px-1 leading-relaxed"
                    style={{ color: 'var(--color-stone-700)' }}
                  >
                    <span className="font-medium">Meaning: </span>
                    {dua.english}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Custom Duas */}
      {grave.customDuas && grave.customDuas.length > 0 && (
        <div
          className="rounded-2xl border p-6"
          style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
        >
          <h2
            className="text-lg font-semibold mb-4"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            Family's Selected Duas
          </h2>
          <div className="space-y-3">
            {grave.customDuas.map((dua, i) => (
              <div
                key={i}
                className="p-4 rounded-xl"
                style={{ background: 'var(--color-cream-100)' }}
              >
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-stone-700)' }}>
                  {dua}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Surah Recitation */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ background: 'white', borderColor: 'var(--color-cream-300)' }}
      >
        <div
          className="px-6 py-4 border-b"
          style={{ borderColor: 'var(--color-cream-200)' }}
        >
          <h2
            className="text-lg font-semibold flex items-center gap-2"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            <Volume2 size={18} />
            Quranic Recitation
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--color-stone-400)' }}>
            Listen to Surahs commonly recited for the deceased · Sheikh Mishari Al-Afasy
          </p>
        </div>

        <div className="p-4 grid sm:grid-cols-2 gap-3">
          {preferredSurahs.map((surah) => (
            <button
              key={surah.id}
              onClick={() => void playSurah(surah.id, surah.chapter)}
              className="flex items-center gap-4 p-4 rounded-xl border text-left transition-all hover:scale-[1.02]"
              style={{
                borderColor:
                  playingSurah === surah.id
                    ? 'var(--color-primary-500)'
                    : 'var(--color-cream-300)',
                background:
                  playingSurah === surah.id
                    ? 'var(--color-primary-50)'
                    : 'var(--color-cream-50)',
              }}
            >
              {/* Chapter number badge */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{
                  background: playingSurah === surah.id
                    ? 'var(--color-primary-700)'
                    : 'var(--color-cream-200)',
                  color: playingSurah === surah.id ? 'white' : 'var(--color-stone-700)',
                }}
              >
                {surah.chapter}
              </div>

              <div className="flex-1 min-w-0">
                <div
                  className="font-semibold text-sm"
                  style={{ color: 'var(--color-stone-800)' }}
                >
                  {surah.name}
                </div>
                <div
                  className="urdu-text text-base"
                  style={{ color: 'var(--color-stone-500)' }}
                >
                  {surah.nameUrdu}
                </div>
              </div>

              <div
                style={{ color: playingSurah === surah.id ? 'var(--color-primary-600)' : 'var(--color-stone-400)' }}
              >
                {playingSurah === surah.id ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </div>
            </button>
          ))}
        </div>

        <div
          className="px-6 py-3 border-t text-xs text-center"
          style={{ borderColor: 'var(--color-cream-200)', color: 'var(--color-stone-400)' }}
        >
          Audio provided by QuranicAudio.com · All rights reserved
        </div>
      </div>

      {/* Sadaqah reminder */}
      <div
        className="rounded-2xl p-6 text-center pattern-bg"
        style={{ background: 'var(--color-primary-800)', color: 'white' }}
      >
        <div className="arabic-text text-3xl mb-3" style={{ color: 'var(--color-gold-400)' }}>
          رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ
        </div>
        <p className="text-sm opacity-70 mb-4">
          "My Lord, forgive me and my parents" — Quran 71:28
        </p>
        <p className="text-xs opacity-50">
          Reciting duas, giving sadaqah, and praying for the deceased are among the greatest gifts you can offer them.
        </p>
      </div>
    </div>
  );
}
