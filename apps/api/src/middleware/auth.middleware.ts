import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.model.js';
import { cache } from '../config/redis.js';
import { UnauthorizedError, ForbiddenError } from './error.middleware.js';
import type { IUser } from '../models/User.model.js';
import type { UserRole } from '@qabrcode/shared';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

interface JwtPayload {
  sub: string; // user ID
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

/**
 * Verify JWT access token from Authorization header or cookie.
 * Attaches user to req.user on success.
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    // Extract token from Bearer header or httpOnly cookie
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken as string;
    }

    if (!token) {
      throw new UnauthorizedError('No authentication token provided');
    }

    // Verify token
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;

    // Check token blacklist (logged out tokens)
    const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);
    if (isBlacklisted) {
      throw new UnauthorizedError('Token has been invalidated');
    }

    // Get user from cache or DB
    const cacheKey = `user:${decoded.sub}`;
    let user = await cache.get<IUser>(cacheKey);

    if (!user) {
      const dbUser = await User.findById(decoded.sub).select('+refreshTokenHash');
      if (!dbUser) {
        throw new UnauthorizedError('User not found');
      }
      // if (!dbUser.isEmailVerified && !dbUser.isGoogleAuth) {
      //   throw new UnauthorizedError('Email not verified');
      // }
      user = dbUser.toObject() as IUser;
      await cache.set(cacheKey, user, 300); // Cache for 5 minutes
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Optional authentication - attaches user if token present but doesn't fail
 */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    let token: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken as string;
    }

    if (!token) return next();

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    const user = await User.findById(decoded.sub);
    if (user) req.user = user;
    next();
  } catch {
    next(); // Ignore auth errors for optional auth
  }
}

/**
 * Role-based access control factory
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(`Access denied. Required roles: ${roles.join(', ')}`)
      );
    }
    next();
  };
}

/**
 * Check if user has access to a specific grave
 * (is registered family member or admin)
 */
export function requireGraveAccess(accessLevel: 'view' | 'edit' | 'admin' = 'view') {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) return next(new UnauthorizedError());

      const { Grave } = await import('../models/Grave.model.js');
      const grave = await Grave.findOne({
        $or: [{ shortCode: req.params['shortCode'] }, { _id: req.params['id'] }],
      });

      if (!grave) return next();

      const userId = req.user._id.toString();

      // Superadmin and graveyard admins have full access
      if (req.user.role === 'superadmin') return next();

      // Check graveyard admin
      const { Graveyard } = await import('../models/Graveyard.model.js');
      const graveyard = await Graveyard.findById(grave.graveyardId);
      if (graveyard?.adminIds.some((id) => id.toString() === userId)) {
        return next();
      }

      // Check family membership
      const member = grave.familyMembers.find((m) => m.userId?.toString() === userId);
      if (!member) return next(new ForbiddenError());

      const levels = { view: 0, edit: 1, admin: 2 };
      if (levels[member.accessLevel] < levels[accessLevel]) {
        return next(new ForbiddenError(`Requires ${accessLevel} access`));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
