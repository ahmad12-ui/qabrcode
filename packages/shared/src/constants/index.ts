// ============================================
// QabrCode - Shared Constants
// ============================================

// ─── Islamic Months ───────────────────────────

export const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
] as const;

export const HIJRI_MONTHS_URDU = [
  'محرم',
  'صفر',
  'ربیع الاول',
  'ربیع الثانی',
  'جمادی الاول',
  'جمادی الثانی',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذوالقعدہ',
  'ذوالحجہ',
] as const;

// ─── Relationship Types ───────────────────────

export const RELATIONSHIP_TYPES = [
  'Father',
  'Mother',
  'Son',
  'Daughter',
  'Husband',
  'Wife',
  'Brother',
  'Sister',
  'Grandfather',
  'Grandmother',
  'Grandson',
  'Granddaughter',
  'Uncle',
  'Aunt',
  'Nephew',
  'Niece',
  'Cousin',
  'Other',
] as const;

// ─── Surah List (for preferences) ────────────

export const RECOMMENDED_SURAHS = [
  { id: 'yasin', name: 'Surah Yasin', nameUrdu: 'سورة یٰسٓ', chapter: 36 },
  { id: 'mulk', name: 'Surah Al-Mulk', nameUrdu: 'سورة الملک', chapter: 67 },
  { id: 'fatiha', name: 'Surah Al-Fatihah', nameUrdu: 'سورة الفاتحہ', chapter: 1 },
  { id: 'ikhlas', name: 'Surah Al-Ikhlas', nameUrdu: 'سورة الاخلاص', chapter: 112 },
  { id: 'falaq', name: 'Surah Al-Falaq', nameUrdu: 'سورة الفلق', chapter: 113 },
  { id: 'nas', name: 'Surah An-Nas', nameUrdu: 'سورة الناس', chapter: 114 },
  { id: 'baqara', name: 'Surah Al-Baqarah', nameUrdu: 'سورة البقرة', chapter: 2 },
] as const;

// ─── Default Duas for Grave Visit ────────────

export const GRAVE_VISIT_DUAS = [
  {
    arabic: 'السَّلامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ',
    english: 'Peace be upon you, O inhabitants of these dwellings, from among the believers and Muslims',
    transliteration: "Assalamu 'alaykum ahlad-diyari minal-mu'mineena wal-muslimeen",
  },
  {
    arabic: 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ',
    english: 'O Allah, forgive him/her and have mercy on him/her',
    transliteration: "Allahummaghfir lahu warhamhu",
  },
] as const;

// ─── File Upload Limits ───────────────────────

export const FILE_LIMITS = {
  PHOTO_MAX_SIZE_MB: 10,
  PHOTO_MAX_SIZE_BYTES: 10 * 1024 * 1024,
  PHOTOS_PER_GRAVE: 20,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

// ─── Pagination Defaults ─────────────────────

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// ─── QR Code Settings ─────────────────────────

export const QR_CONFIG = {
  SHORT_CODE_LENGTH: 8,
  ERROR_CORRECTION: 'H', // Highest error correction for outdoor use
  MARGIN: 4,
  WIDTH: 400,
} as const;

// ─── Cache Keys ───────────────────────────────

export const CACHE_KEYS = {
  GRAVE: (id: string) => `grave:${id}`,
  GRAVEYARD: (id: string) => `graveyard:${id}`,
  USER: (id: string) => `user:${id}`,
  DUAS_LIST: 'duas:list',
  GRAVEYARD_LIST: 'graveyards:list',
} as const;

export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  DAY: 86400, // 24 hours
} as const;

// ─── Pakistan Provinces ───────────────────────

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Azad Kashmir',
  'Gilgit-Baltistan',
] as const;
