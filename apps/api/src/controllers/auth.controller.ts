import type { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import { env } from '../config/env.js';
import type { ApiResponse } from '@qabrcode/shared';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export const authController = {
  /**
   * POST /auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    const { user, tokens } = await authService.register(req.body);

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Please verify your email.',
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          preferredLanguage: user.preferredLanguage,
        },
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
    } satisfies ApiResponse);
  },

  /**
   * POST /auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    const { user, tokens } = await authService.login(req.body, req.ip);

    res.cookie('refreshToken', tokens.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatar,
          preferredLanguage: user.preferredLanguage,
          gravesManaged: user.gravesManaged,
        },
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
    } satisfies ApiResponse);
  },

  /**
   * POST /auth/refresh
   */
  async refresh(req: Request, res: Response): Promise<void> {
    const refreshToken =
      (req.cookies?.refreshToken as string | undefined) ??
      req.body?.refreshToken as string | undefined;

    if (!refreshToken) {
      res.status(401).json({ success: false, message: 'No refresh token provided' });
      return;
    }

    const tokens = await authService.refreshTokens(refreshToken);

    res.cookie('refreshToken', tokens.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
    } satisfies ApiResponse);
  },

  /**
   * POST /auth/logout
   */
  async logout(req: Request, res: Response): Promise<void> {
    const accessToken =
      req.headers.authorization?.substring(7) ??
      (req.cookies?.accessToken as string | undefined) ??
      '';

    const refreshToken = req.cookies?.refreshToken as string | undefined;

    if (req.user) {
      await authService.logout(req.user._id.toString(), accessToken, refreshToken);
    }

    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.clearCookie('accessToken', COOKIE_OPTIONS);

    res.json({ success: true, message: 'Logged out successfully' } satisfies ApiResponse);
  },

  /**
   * GET /auth/me
   */
  async me(req: Request, res: Response): Promise<void> {
    const user = req.user!;
    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        preferredLanguage: user.preferredLanguage,
        gravesManaged: user.gravesManaged,
        graveyardsManaged: user.graveyardsManaged,
        isEmailVerified: user.isEmailVerified,
        lastLoginAt: user.lastLoginAt,
      },
    } satisfies ApiResponse);
  },

  /**
   * GET /auth/verify-email?token=xxx
   */
  async verifyEmail(req: Request, res: Response): Promise<void> {
    const token = req.query['token'] as string;
    await authService.verifyEmail(token);
    res.json({ success: true, message: 'Email verified successfully' } satisfies ApiResponse);
  },

  /**
   * POST /auth/forgot-password
   */
  async forgotPassword(req: Request, res: Response): Promise<void> {
    await authService.forgotPassword(req.body.email);
    // Always return 200 to prevent user enumeration
    res.json({
      success: true,
      message: 'If an account exists with that email, a reset link has been sent.',
    } satisfies ApiResponse);
  },

  /**
   * POST /auth/reset-password
   */
  async resetPassword(req: Request, res: Response): Promise<void> {
    const { token, password } = req.body as { token: string; password: string };
    await authService.resetPassword(token, password);
    res.json({
      success: true,
      message: 'Password reset successfully. Please login with your new password.',
    } satisfies ApiResponse);
  },

  /**
   * PUT /auth/profile
   */
  async updateProfile(req: Request, res: Response): Promise<void> {
    const { User } = await import('../models/User.model.js');
    const { cache } = await import('../config/redis.js');

    const allowed = ['name', 'phone', 'preferredLanguage', 'avatar'];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in req.body) updates[key] = (req.body as Record<string, unknown>)[key];
    }

    const user = await User.findByIdAndUpdate(
      req.user!._id,
      updates,
      { new: true, runValidators: true }
    );

    await cache.del(`user:${req.user!._id.toString()}`);

    res.json({ success: true, data: user } satisfies ApiResponse);
  },
};
