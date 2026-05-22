import mongoose, { type Document, type Model, Schema } from 'mongoose';

export interface IGraveDate {
  gregorian?: { day: number; month: number; year: number };
  hijri?: { day: number; month: number; year: number; monthName?: string };
  isApproximate: boolean;
  displayText?: string;
}

export interface IGravePhoto {
  url: string;
  thumbnailUrl?: string;
  publicId: string; // Cloudinary public ID
  caption?: string;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  isRestored: boolean;
}

export interface IFamilyMember {
  userId?: mongoose.Types.ObjectId;
  name: string;
  relation: string;
  isVerified: boolean;
  accessLevel: 'view' | 'edit' | 'admin';
  addedAt: Date;
}

export interface IFamilyTreeNode {
  id: string;
  name: string;
  relation: string;
  graveId?: mongoose.Types.ObjectId;
  isDeceased: boolean;
}

export interface IGrave extends Document {
  shortCode: string;
  qrCodeUrl?: string;
  qrCodePublicId?: string;
  qrScanCount: number;
  lastScannedAt?: Date;

  // Deceased
  fullName: string;
  fullNameUrdu?: string;
  fatherName?: string;
  motherName?: string;
  biography?: string;
  biographyUrdu?: string;
  isBiographyAiGenerated: boolean;

  // Dates
  dateOfBirth?: IGraveDate;
  dateOfDeath: IGraveDate;
  ageAtDeath?: number;

  // Location
  graveyardId: mongoose.Types.ObjectId;
  graveNumber?: string;
  rowNumber?: string;
  sectionName?: string;
  location: { type: 'Point'; coordinates: [number, number] };

  // Media
  photos: IGravePhoto[];
  primaryPhotoUrl?: string;
  primaryPhotoPublicId?: string;

  // Family
  familyMembers: IFamilyMember[];
  familyTreeData: IFamilyTreeNode[];

  // Settings
  privacy: 'public' | 'family_only' | 'private';
  status: 'active' | 'pending_verification' | 'archived';
  isVerified: boolean;

  // Islamic
  surahPreferences: string[];
  customDuas: string[];

  // Sadaqah
  totalDonations: number;
  donationCount: number;

  // Blockchain
  dataHash?: string;
  blockchainVerified: boolean;

  // Metadata
  registeredBy: mongoose.Types.ObjectId;
  lastVisitedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Virtuals
  graveUrl: string;
}

const graveDateSchema = new Schema<IGraveDate>(
  {
    gregorian: {
      day: { type: Number, min: 1, max: 31 },
      month: { type: Number, min: 1, max: 12 },
      year: { type: Number, min: 600, max: 2100 },
    },
    hijri: {
      day: { type: Number, min: 1, max: 30 },
      month: { type: Number, min: 1, max: 12 },
      year: { type: Number, min: 1, max: 1500 },
      monthName: String,
    },
    isApproximate: { type: Boolean, default: false },
    displayText: { type: String, maxlength: 100 },
  },
  { _id: false }
);

const graveSchema = new Schema<IGrave>(
  {
    shortCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      match: [/^[A-Z0-9]{6,12}$/, 'Invalid short code format'],
    },
    qrCodeUrl: String,
    qrCodePublicId: String,
    qrScanCount: { type: Number, default: 0, min: 0 },
    lastScannedAt: Date,

    // Deceased
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 200,
    },
    fullNameUrdu: { type: String, trim: true, maxlength: 200 },
    fatherName: { type: String, trim: true, maxlength: 200 },
    motherName: { type: String, trim: true, maxlength: 200 },
    biography: { type: String, maxlength: 5000 },
    biographyUrdu: { type: String, maxlength: 5000 },
    isBiographyAiGenerated: { type: Boolean, default: false },

    // Dates
    dateOfBirth: graveDateSchema,
    dateOfDeath: { type: graveDateSchema, required: [true, 'Date of death is required'] },
    ageAtDeath: { type: Number, min: 0, max: 150 },

    // Location
    graveyardId: {
      type: Schema.Types.ObjectId,
      ref: 'Graveyard',
      required: [true, 'Graveyard is required'],
    },
    graveNumber: { type: String, maxlength: 50 },
    rowNumber: { type: String, maxlength: 50 },
    sectionName: { type: String, maxlength: 100 },
    location: {
      type: { type: String, enum: ['Point'], required: true, default: 'Point' },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (v: number[]) =>
            v.length === 2 &&
            v[0]! >= -180 && v[0]! <= 180 &&
            v[1]! >= -90 && v[1]! <= 90,
          message: 'Invalid coordinates',
        },
      },
    },

    // Media
    photos: [
      {
        url: { type: String, required: true },
        thumbnailUrl: String,
        publicId: { type: String, required: true },
        caption: { type: String, maxlength: 300 },
        uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        uploadedAt: { type: Date, default: Date.now },
        isRestored: { type: Boolean, default: false },
      },
    ],
    primaryPhotoUrl: String,
    primaryPhotoPublicId: String,

    // Family
    familyMembers: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        name: { type: String, required: true, trim: true, maxlength: 100 },
        relation: { type: String, required: true, trim: true, maxlength: 50 },
        isVerified: { type: Boolean, default: false },
        accessLevel: { type: String, enum: ['view', 'edit', 'admin'], default: 'view' },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    familyTreeData: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        relation: { type: String, required: true },
        graveId: { type: Schema.Types.ObjectId, ref: 'Grave' },
        isDeceased: { type: Boolean, default: false },
      },
    ],

    // Settings
    privacy: {
      type: String,
      enum: ['public', 'family_only', 'private'],
      default: 'public',
    },
    status: {
      type: String,
      enum: ['active', 'pending_verification', 'archived'],
      default: 'active',
    },
    isVerified: { type: Boolean, default: false },

    // Islamic
    surahPreferences: [{ type: String }],
    customDuas: [{ type: String, maxlength: 500 }],

    // Sadaqah
    totalDonations: { type: Number, default: 0, min: 0 },
    donationCount: { type: Number, default: 0, min: 0 },

    // Blockchain
    dataHash: String,
    blockchainVerified: { type: Boolean, default: false },

    // Metadata
    registeredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lastVisitedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────

graveSchema.index({ shortCode: 1 }, { unique: true });
graveSchema.index({ location: '2dsphere' }); // Geospatial index
graveSchema.index({ graveyardId: 1 });
graveSchema.index({ registeredBy: 1 });
graveSchema.index({ 'familyMembers.userId': 1 });
graveSchema.index({ status: 1, privacy: 1 });
graveSchema.index({ fullName: 'text', biography: 'text' }); // Full-text search
graveSchema.index({ createdAt: -1 });
graveSchema.index({ 'dateOfDeath.gregorian.year': -1 });

// ─── Virtuals ─────────────────────────────────

graveSchema.virtual('graveUrl').get(function (this: IGrave) {
  return `https://qabrcode.com/g/${this.shortCode}`;
});

graveSchema.virtual('graveyard', {
  ref: 'Graveyard',
  localField: 'graveyardId',
  foreignField: '_id',
  justOne: true,
});

export const Grave: Model<IGrave> = mongoose.model<IGrave>('Grave', graveSchema);
