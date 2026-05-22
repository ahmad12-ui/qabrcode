import { z } from 'zod';

// ─── Common ───────────────────────────────────

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().trim().optional(),
});

export const mongoIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

export const hijriDateSchema = z.object({
  day: z.number().int().min(1).max(30),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(1).max(1500),
  monthName: z.string().optional(),
});

export const gregorianDateSchema = z.object({
  day: z.number().int().min(1).max(31),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(600).max(new Date().getFullYear()),
});

export const graveDateSchema = z.object({
  gregorian: gregorianDateSchema.optional(),
  hijri: hijriDateSchema.optional(),
  isApproximate: z.boolean().default(false),
  displayText: z.string().max(100).optional(),
});

export const geoLocationSchema = z.object({
  type: z.literal('Point'),
  coordinates: z.tuple([
    z.number().min(-180).max(180), // longitude
    z.number().min(-90).max(90), // latitude
  ]),
});

// ─── Auth ─────────────────────────────────────

export const registerSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
  name: z.string().min(2).max(100).trim(),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number')
    .optional(),
  preferredLanguage: z.enum(['en', 'ur']).default('en'),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8)
    .max(128)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
});

// ─── Grave ────────────────────────────────────

export const createGraveSchema = z.object({
  fullName: z.string().min(2).max(200).trim(),
  fullNameUrdu: z.string().max(200).trim().optional(),
  fatherName: z.string().max(200).trim().optional(),
  motherName: z.string().max(200).trim().optional(),
  biography: z.string().max(5000).trim().optional(),
  biographyUrdu: z.string().max(5000).trim().optional(),

  dateOfBirth: graveDateSchema.optional(),
  dateOfDeath: graveDateSchema,
  ageAtDeath: z.number().int().min(0).max(150).optional(),

  graveyardId: mongoIdSchema,
  graveNumber: z.string().max(50).optional(),
  rowNumber: z.string().max(50).optional(),
  sectionName: z.string().max(100).optional(),
  location: geoLocationSchema,

  privacy: z.enum(['public', 'family_only', 'private']).default('public'),
  surahPreferences: z.array(z.string()).max(10).optional(),
  customDuas: z.array(z.string().max(500)).max(20).optional(),
});

export const updateGraveSchema = createGraveSchema.partial();

export const addFamilyMemberSchema = z.object({
  userId: mongoIdSchema.optional(),
  name: z.string().min(2).max(100).trim(),
  relation: z.string().min(1).max(50).trim(),
  accessLevel: z.enum(['view', 'edit', 'admin']).default('view'),
});

// ─── Graveyard ────────────────────────────────

export const createGraveyardSchema = z.object({
  name: z.string().min(2).max(200).trim(),
  nameUrdu: z.string().max(200).trim().optional(),
  description: z.string().max(1000).trim().optional(),
  address: z.string().min(5).max(500).trim(),
  city: z.string().min(2).max(100).trim(),
  province: z.string().min(2).max(100).trim(),
  country: z.string().default('Pakistan'),
  location: geoLocationSchema,
  establishedYear: z.number().int().min(600).max(new Date().getFullYear()).optional(),
  contactPhone: z.string().regex(/^\+?[0-9]{10,15}$/).optional(),
  contactEmail: z.string().email().optional(),
});

// ─── Donation ─────────────────────────────────

export const createDonationSchema = z.object({
  graveId: mongoIdSchema,
  donorName: z.string().max(100).trim().optional(),
  donorEmail: z.string().email().optional(),
  isAnonymous: z.boolean().default(false),
  amount: z.number().positive().max(1000000),
  currency: z.string().length(3).default('PKR'),
  donationType: z.enum(['sadaqah', 'lillah', 'zakat', 'other']).default('sadaqah'),
  message: z.string().max(500).trim().optional(),
});

// ─── Time Capsule ─────────────────────────────

export const createTimeCapsuleSchema = z.object({
  graveId: mongoIdSchema,
  message: z.string().min(1).max(5000).trim(),
  scheduledFor: z.string().datetime().refine((d) => new Date(d) > new Date(), {
    message: 'Scheduled date must be in the future',
  }),
  recipients: z.array(z.string().email()).min(1).max(10),
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateGraveInput = z.infer<typeof createGraveSchema>;
export type UpdateGraveInput = z.infer<typeof updateGraveSchema>;
export type CreateGraveyardInput = z.infer<typeof createGraveyardSchema>;
export type CreateDonationInput = z.infer<typeof createDonationSchema>;
export type Pagination = z.infer<typeof paginationSchema>;
