import mongoose, { type Document, type Model, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  avatar?: string;
  role: 'family' | 'admin' | 'visitor' | 'superadmin';
  isEmailVerified: boolean;
  isGoogleAuth: boolean;
  googleId?: string;
  phone?: string;
  preferredLanguage: 'en' | 'ur';
  gravesManaged: mongoose.Types.ObjectId[];
  graveyardsManaged: mongoose.Types.ObjectId[];

  // Auth tokens
  refreshTokenHash?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  emailVerificationToken?: string;

  // Security
  loginAttempts: number;
  lockUntil?: Date;
  lastLoginAt?: Date;
  lastLoginIp?: string;

  // Virtuals
  isLocked: boolean;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  incrementLoginAttempts(): Promise<void>;
  resetLoginAttempts(): Promise<void>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    password: {
      type: String,
      minlength: 8,
      select: false, // Never include in queries by default
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    avatar: { type: String },
    role: {
      type: String,
      enum: ['family', 'admin', 'visitor', 'superadmin'],
      default: 'visitor',
    },
    isEmailVerified: { type: Boolean, default: false },
    isGoogleAuth: { type: Boolean, default: false },
    googleId: { type: String, sparse: true },
    phone: {
      type: String,
      match: [/^\+?[0-9]{10,15}$/, 'Invalid phone number'],
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'ur'],
      default: 'en',
    },
    gravesManaged: [{ type: Schema.Types.ObjectId, ref: 'Grave' }],
    graveyardsManaged: [{ type: Schema.Types.ObjectId, ref: 'Graveyard' }],

    // Auth
    refreshTokenHash: { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    emailVerificationToken: { type: String, select: false },

    // Security
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    lastLoginAt: { type: Date },
    lastLoginIp: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.refreshTokenHash;
        delete ret.passwordResetToken;
        delete ret.emailVerificationToken;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// ─── Indexes ──────────────────────────────────

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ googleId: 1 }, { sparse: true });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'gravesManaged': 1 });

// ─── Virtuals ─────────────────────────────────

userSchema.virtual('isLocked').get(function (this: IUser) {
  return !!(this.lockUntil && this.lockUntil > new Date());
});

// ─── Methods ──────────────────────────────────

userSchema.methods.comparePassword = async function (
  this: IUser,
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;
  const argon2 = await import('argon2');
  return argon2.verify(this.password, candidatePassword);
};

userSchema.methods.incrementLoginAttempts = async function (this: IUser): Promise<void> {
  const MAX_ATTEMPTS = 5;
  const LOCK_TIME = 2 * 60 * 60 * 1000; // 2 hours

  if (this.lockUntil && this.lockUntil < new Date()) {
    await this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 },
    });
    return;
  }

  const updates: mongoose.UpdateQuery<IUser> = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= MAX_ATTEMPTS) {
    updates.$set = { lockUntil: new Date(Date.now() + LOCK_TIME) };
  }
  await this.updateOne(updates);
};

userSchema.methods.resetLoginAttempts = async function (this: IUser): Promise<void> {
  await this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 },
  });
};

// ─── Pre-save hooks ───────────────────────────

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const argon2 = await import('argon2');
  this.password = await argon2.hash(this.password, {
    type: argon2.argon2id,
    memoryCost: 2 ** 16, // 64MB
    timeCost: 3,
    parallelism: 1,
  });
  next();
});

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
