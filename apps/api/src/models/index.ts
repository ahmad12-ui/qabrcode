import mongoose, { type Document, type Model, Schema } from 'mongoose';

// ─── Donation Model ───────────────────────────

export interface IDonation extends Document {
  graveId: mongoose.Types.ObjectId;
  donorId?: mongoose.Types.ObjectId;
  donorName?: string;
  donorEmail?: string;
  isAnonymous: boolean;
  amount: number;
  currency: string;
  donationType: 'sadaqah' | 'lillah' | 'zakat' | 'other';
  message?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentProvider: string;
  transactionId?: string;
  stripePaymentIntentId?: string;
  metadata?: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const donationSchema = new Schema<IDonation>(
  {
    graveId: {
      type: Schema.Types.ObjectId,
      ref: 'Grave',
      required: true,
    },
    donorId: { type: Schema.Types.ObjectId, ref: 'User' },
    donorName: { type: String, maxlength: 100, trim: true },
    donorEmail: {
      type: String,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
      lowercase: true,
    },
    isAnonymous: { type: Boolean, default: false },
    amount: { type: Number, required: true, min: 1, max: 1000000 },
    currency: { type: String, default: 'PKR', maxlength: 3, uppercase: true },
    donationType: {
      type: String,
      enum: ['sadaqah', 'lillah', 'zakat', 'other'],
      default: 'sadaqah',
    },
    message: { type: String, maxlength: 500, trim: true },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentProvider: { type: String, default: 'stripe' },
    transactionId: String,
    stripePaymentIntentId: String,
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

donationSchema.index({ graveId: 1 });
donationSchema.index({ donorId: 1 });
donationSchema.index({ status: 1 });
donationSchema.index({ createdAt: -1 });

export const Donation: Model<IDonation> = mongoose.model<IDonation>('Donation', donationSchema);

// ─── Time Capsule Model ───────────────────────

export interface ITimeCapsule extends Document {
  graveId: mongoose.Types.ObjectId;
  authorId: mongoose.Types.ObjectId;
  title?: string;
  message: string;
  scheduledFor: Date;
  isDelivered: boolean;
  deliveredAt?: Date;
  recipients: string[];
  photoUrls: string[];
  createdAt: Date;
  updatedAt: Date;
}

const timeCapsuleSchema = new Schema<ITimeCapsule>(
  {
    graveId: { type: Schema.Types.ObjectId, ref: 'Grave', required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, maxlength: 200, trim: true },
    message: {
      type: String,
      required: [true, 'Message is required'],
      maxlength: 5000,
      trim: true,
    },
    scheduledFor: { type: Date, required: true },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
    recipients: [{ type: String, match: /^\S+@\S+\.\S+$/ }],
    photoUrls: [String],
  },
  { timestamps: true }
);

timeCapsuleSchema.index({ graveId: 1 });
timeCapsuleSchema.index({ scheduledFor: 1, isDelivered: 1 });

export const TimeCapsule: Model<ITimeCapsule> = mongoose.model<ITimeCapsule>(
  'TimeCapsule',
  timeCapsuleSchema
);

// ─── QR Scan Model ────────────────────────────

export interface IQrScan extends Document {
  graveId: mongoose.Types.ObjectId;
  ipAddress?: string;
  userAgent?: string;
  country?: string;
  city?: string;
  isFirstScan: boolean;
  scannedAt: Date;
}

const qrScanSchema = new Schema<IQrScan>(
  {
    graveId: { type: Schema.Types.ObjectId, ref: 'Grave', required: true },
    ipAddress: String,
    userAgent: String,
    country: String,
    city: String,
    isFirstScan: { type: Boolean, default: false },
    scannedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

qrScanSchema.index({ graveId: 1, scannedAt: -1 });
qrScanSchema.index({ scannedAt: -1 });

export const QrScan: Model<IQrScan> = mongoose.model<IQrScan>('QrScan', qrScanSchema);

// ─── Blockchain Record Model ──────────────────

export interface IBlockchainRecord extends Document {
  graveId: mongoose.Types.ObjectId;
  dataHash: string;
  transactionHash?: string;
  network?: string;
  blockNumber?: number;
  isVerified: boolean;
  verifiedAt?: Date;
  createdAt: Date;
}

const blockchainRecordSchema = new Schema<IBlockchainRecord>(
  {
    graveId: { type: Schema.Types.ObjectId, ref: 'Grave', required: true },
    dataHash: { type: String, required: true },
    transactionHash: String,
    network: String,
    blockNumber: Number,
    isVerified: { type: Boolean, default: false },
    verifiedAt: Date,
  },
  { timestamps: true }
);

blockchainRecordSchema.index({ graveId: 1 });
blockchainRecordSchema.index({ dataHash: 1 });

export const BlockchainRecord: Model<IBlockchainRecord> = mongoose.model<IBlockchainRecord>(
  'BlockchainRecord',
  blockchainRecordSchema
);
