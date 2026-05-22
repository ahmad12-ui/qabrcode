import mongoose, { type Document, type Model, Schema } from 'mongoose';

export interface IGraveyard extends Document {
  name: string;
  nameUrdu?: string;
  description?: string;
  address: string;
  city: string;
  province: string;
  country: string;
  location: { type: 'Point'; coordinates: [number, number] };
  totalGraves: number;
  registeredGraves: number;
  adminIds: mongoose.Types.ObjectId[];
  photoUrl?: string;
  photoPublicId?: string;
  isVerified: boolean;
  establishedYear?: number;
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
  facilities: string[];
  createdAt: Date;
  updatedAt: Date;
}

const graveyardSchema = new Schema<IGraveyard>(
  {
    name: {
      type: String,
      required: [true, 'Graveyard name is required'],
      trim: true,
      maxlength: 200,
    },
    nameUrdu: { type: String, trim: true, maxlength: 200 },
    description: { type: String, maxlength: 1000 },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: 500,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 100,
    },
    province: {
      type: String,
      required: [true, 'Province is required'],
      trim: true,
      maxlength: 100,
    },
    country: {
      type: String,
      default: 'Pakistan',
      trim: true,
      maxlength: 100,
    },
    location: {
      type: { type: String, enum: ['Point'], required: true, default: 'Point' },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    totalGraves: { type: Number, default: 0, min: 0 },
    registeredGraves: { type: Number, default: 0, min: 0 },
    adminIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    photoUrl: String,
    photoPublicId: String,
    isVerified: { type: Boolean, default: false },
    establishedYear: { type: Number, min: 600, max: new Date().getFullYear() },
    contactPhone: {
      type: String,
      match: [/^\+?[0-9]{10,15}$/, 'Invalid phone number'],
    },
    contactEmail: {
      type: String,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    website: String,
    facilities: [{ type: String }], // e.g. ['parking', 'mosque', 'water']
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────

graveyardSchema.index({ location: '2dsphere' });
graveyardSchema.index({ city: 1, province: 1 });
graveyardSchema.index({ name: 'text', description: 'text' });
graveyardSchema.index({ adminIds: 1 });
graveyardSchema.index({ isVerified: 1 });

export const Graveyard: Model<IGraveyard> = mongoose.model<IGraveyard>(
  'Graveyard',
  graveyardSchema
);
