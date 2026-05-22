// ============================================
// QabrCode - Core Domain Types
// Shared between frontend and backend
// ============================================

// ─── User & Auth ─────────────────────────────

export type UserRole = 'family' | 'admin' | 'visitor' | 'superadmin';

export interface User {
  _id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  isEmailVerified: boolean;
  isGoogleAuth: boolean;
  phone?: string;
  preferredLanguage: 'en' | 'ur';
  gravesManaged: string[]; // grave IDs
  graveyardsManaged: string[]; // graveyard IDs
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  user: Omit<User, '_id'> & { id: string };
  tokens: AuthTokens;
}

// ─── Grave ───────────────────────────────────

export type GravePrivacy = 'public' | 'family_only' | 'private';
export type GraveStatus = 'active' | 'pending_verification' | 'archived';

export interface HijriDate {
  day: number;
  month: number;
  year: number;
  monthName?: string; // e.g. "Ramadan"
}

export interface GregorianDate {
  day: number;
  month: number;
  year: number;
}

export interface GraveDate {
  gregorian?: GregorianDate;
  hijri?: HijriDate;
  isApproximate: boolean;
  displayText?: string; // e.g. "circa 1980"
}

export interface GeoLocation {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface GravePhoto {
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  uploadedBy: string;
  uploadedAt: string;
  isRestored: boolean; // AI-restored
}

export interface FamilyMember {
  userId?: string;
  name: string;
  relation: string; // e.g. "Son", "Daughter", "Spouse"
  isVerified: boolean;
  accessLevel: 'view' | 'edit' | 'admin';
}

export interface Grave {
  _id: string;
  shortCode: string; // e.g. "ABC123" -> qabrcode.com/g/ABC123
  qrCodeUrl?: string;
  qrScanCount: number;

  // Deceased Info
  fullName: string;
  fullNameUrdu?: string;
  fatherName?: string;
  motherName?: string;
  biography?: string;
  biographyUrdu?: string;

  // Dates
  dateOfBirth?: GraveDate;
  dateOfDeath: GraveDate;
  ageAtDeath?: number;

  // Location
  graveyardId: string;
  graveyard?: Graveyard;
  graveNumber?: string; // physical grave number in yard
  rowNumber?: string;
  sectionName?: string;
  location: GeoLocation;

  // Media
  photos: GravePhoto[];
  primaryPhotoUrl?: string;

  // Family
  familyMembers: FamilyMember[];
  familyTreeData?: FamilyTreeNode[];

  // Settings
  privacy: GravePrivacy;
  status: GraveStatus;
  isVerified: boolean;

  // Islamic
  surahPreferences?: string[]; // preferred Surahs for voice recitation
  customDuas?: string[];

  // Metadata
  registeredBy: string;
  totalDonations: number;
  lastVisitedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyTreeNode {
  id: string;
  name: string;
  relation: string;
  graveId?: string; // if also registered
  isDeceased: boolean;
}

// ─── Graveyard ───────────────────────────────

export interface Graveyard {
  _id: string;
  name: string;
  nameUrdu?: string;
  description?: string;
  address: string;
  city: string;
  province: string;
  country: string;
  location: GeoLocation;
  totalGraves: number;
  registeredGraves: number;
  adminIds: string[];
  photoUrl?: string;
  isVerified: boolean;
  establishedYear?: number;
  contactPhone?: string;
  contactEmail?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Duas ────────────────────────────────────

export interface Dua {
  _id: string;
  titleArabic: string;
  titleEnglish: string;
  titleUrdu?: string;
  arabicText: string;
  transliteration?: string;
  translationEnglish: string;
  translationUrdu?: string;
  audioUrl?: string;
  category: 'grave_visit' | 'general' | 'surah' | 'tasbih';
  reference?: string;
  isRecommended: boolean;
}

// ─── Donations ───────────────────────────────

export type DonationType = 'sadaqah' | 'lillah' | 'zakat' | 'other';
export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Donation {
  _id: string;
  graveId: string;
  donorName?: string;
  donorEmail?: string;
  isAnonymous: boolean;
  amount: number;
  currency: string;
  donationType: DonationType;
  message?: string;
  status: DonationStatus;
  paymentProvider: string;
  transactionId?: string;
  createdAt: string;
}

// ─── Time Capsule ────────────────────────────

export interface TimeCapsule {
  _id: string;
  graveId: string;
  authorId: string;
  message: string;
  scheduledFor: string;
  isDelivered: boolean;
  recipients: string[]; // email addresses
  createdAt: string;
}

// ─── QR Scan Analytics ───────────────────────

export interface QrScan {
  _id: string;
  graveId: string;
  scannedAt: string;
  ipAddress?: string;
  userAgent?: string;
  country?: string;
  city?: string;
  isFirstScan: boolean;
}

// ─── API Response Types ───────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: ApiError[];
  meta?: PaginationMeta;
}

export interface ApiError {
  field?: string;
  message: string;
  code?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// ─── Blockchain ──────────────────────────────

export interface BlockchainRecord {
  _id: string;
  graveId: string;
  dataHash: string; // SHA-256 hash of grave data
  transactionHash?: string; // blockchain tx hash
  network?: string; // polygon, ethereum, etc.
  blockNumber?: number;
  timestamp: string;
  isVerified: boolean;
}
