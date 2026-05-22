import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { User, type IUser } from '../models/User.model.js';
import { cache } from '../config/redis.js';
import { logger } from '../config/logger.js';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  AppError,
} from '../middleware/error.middleware.js';
import type { RegisterInput, LoginInput } from '@qabrcode/shared';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class AuthService {
  /**
   * Register a new user with email/password
   */
  async register(data: RegisterInput): Promise<{ user: IUser; tokens: TokenPair }> {
    // Check if user already exists
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    // Create user (password hashed in pre-save hook)
    const user = await User.create({
      email: data.email,
      password: data.password,
      name: data.name,
      phone: data.phone,
      preferredLanguage: data.preferredLanguage,
      role: 'visitor',
    });

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    await User.findByIdAndUpdate(user._id, {
      emailVerificationToken: crypto
        .createHash('sha256')
        .update(verificationToken)
        .digest('hex'),
    });

    // Send verification email (non-blocking)
    this.sendVerificationEmail(user.email, verificationToken).catch((err) => {
      logger.warn('Failed to send verification email:', err);
    });

    const tokens = await this.generateTokens(user);
    return { user, tokens };
  }

  /**
   * Login with email/password
   */
  async login(data: LoginInput, ip?: string): Promise<{ user: IUser; tokens: TokenPair }> {
    // Fetch user with password (normally excluded)
    const user = await User.findOne({ email: data.email }).select('+password');
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check account lock
    if (user.isLocked) {
      throw new AppError('Account temporarily locked due to too many failed attempts', 423);
    }

    // Verify password
    if (!user.password) {
      throw new UnauthorizedError('This account uses Google Sign-In');
    }

    const isPasswordValid = await user.comparePassword(data.password);
    if (!isPasswordValid) {
      await user.incrementLoginAttempts();
      throw new UnauthorizedError('Invalid email or password');
    }

    // Reset login attempts on success
    await user.resetLoginAttempts();

    // Update last login
    user.lastLoginAt = new Date();
    user.lastLoginIp = ip;
    await user.save();

    const tokens = await this.generateTokens(user);
    return { user, tokens };
  }

  /**
   * Google OAuth login/register
   */
  async googleAuth(profile: {
    googleId: string;
    email: string;
    name: string;
    avatar?: string;
  }): Promise<{ user: IUser; tokens: TokenPair; isNew: boolean }> {
    let isNew = false;

    let user = await User.findOne({
      $or: [{ googleId: profile.googleId }, { email: profile.email }],
    });

    if (!user) {
      user = await User.create({
        email: profile.email,
        name: profile.name,
        avatar: profile.avatar,
        googleId: profile.googleId,
        isGoogleAuth: true,
        isEmailVerified: true, // Google verifies email
        role: 'visitor',
      });
      isNew = true;
    } else if (!user.googleId) {
      // Link Google account to existing email account
      user.googleId = profile.googleId;
      user.isGoogleAuth = true;
      user.isEmailVerified = true;
      await user.save();
    }

    const tokens = await this.generateTokens(user);
    return { user, tokens, isNew };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    let decoded: { sub: string };
    try {
      decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string };
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await User.findById(decoded.sub).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedError('Session not found. Please login again.');
    }

    // Verify refresh token hash
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    if (user.refreshTokenHash !== tokenHash) {
      // Potential token reuse attack - invalidate all sessions
      await User.findByIdAndUpdate(decoded.sub, { $unset: { refreshTokenHash: 1 } });
      throw new UnauthorizedError('Security violation detected. Please login again.');
    }

    return this.generateTokens(user);
  }

  /**
   * Logout - invalidate tokens
   */
  async logout(userId: string, accessToken: string, refreshToken?: string): Promise<void> {
    // Blacklist access token until expiry
    try {
      const decoded = jwt.decode(accessToken) as { exp?: number } | null;
      const ttl = decoded?.exp ? decoded.exp - Math.floor(Date.now() / 1000) : 900;
      if (ttl > 0) {
        await cache.set(`blacklist:${accessToken}`, true, ttl);
      }
    } catch {
      // Ignore
    }

    // Clear refresh token from DB
    await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });

    // Clear user cache
    await cache.del(`user:${userId}`);

    // Blacklist refresh token too
    if (refreshToken) {
      await cache.set(`blacklist:${refreshToken}`, true, 7 * 24 * 3600);
    }
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<void> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
    }).select('+emailVerificationToken');

    if (!user) {
      throw new NotFoundError('Invalid or expired verification link');
    }

    await User.findByIdAndUpdate(user._id, {
      isEmailVerified: true,
      $unset: { emailVerificationToken: 1 },
    });
  }

  /**
   * Initiate password reset
   */
  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    await User.findByIdAndUpdate(user._id, {
      passwordResetToken: hashedToken,
      passwordResetExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    await this.sendPasswordResetEmail(user.email, resetToken).catch((err) => {
      logger.warn('Failed to send password reset email:', err);
    });
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) {
      throw new AppError('Password reset link is invalid or has expired', 400);
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokenHash = undefined;
    await user.save();

    await cache.del(`user:${user._id.toString()}`);
  }

  // ─── Private Helpers ──────────────────────────

  private async generateTokens(user: IUser): Promise<TokenPair> {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });

    const refreshToken = jwt.sign(
      { sub: user._id.toString() },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
    );

    // Store hashed refresh token
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await User.findByIdAndUpdate(user._id, { refreshTokenHash });

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60, // 15 minutes in seconds
    };
  }

  private async sendVerificationEmail(email: string, token: string): Promise<void> {
    const { EmailService } = await import('./email.service.js');
    const emailService = new EmailService();
    const verifyUrl = `${env.APP_URL}/verify-email?token=${token}`;
    await emailService.send({
      to: email,
      subject: 'Verify your QabrCode account',
      html: `
        <h2>Welcome to QabrCode</h2>
        <p>Please verify your email address by clicking the link below:</p>
        <a href="${verifyUrl}">Verify Email</a>
        <p>This link expires in 24 hours.</p>
        <p><em>Jazakallah Khair</em></p>
      `,
    });
  }

  private async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const { EmailService } = await import('./email.service.js');
    const emailService = new EmailService();
    const resetUrl = `${env.APP_URL}/reset-password?token=${token}`;
    await emailService.send({
      to: email,
      subject: 'Reset your QabrCode password',
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password. This link expires in 10 minutes.</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>If you did not request this, ignore this email.</p>
      `,
    });
  }
}

export const authService = new AuthService();
