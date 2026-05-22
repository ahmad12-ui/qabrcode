import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { logger } from '../config/logger.js';
import type { ApiResponse } from '@qabrcode/shared';

// ─── Custom Error Classes ─────────────────────

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string,
    public errors?: Array<{ field?: string; message: string }>
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class ValidationError extends AppError {
  constructor(errors: Array<{ field?: string; message: string }>) {
    super('Validation failed', 422, 'VALIDATION_ERROR', errors);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT');
  }
}

// ─── 404 Handler ─────────────────────────────

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errors: [{ code: 'NOT_FOUND', message: 'The requested endpoint does not exist' }],
  } satisfies ApiResponse);
}

// ─── Global Error Handler ─────────────────────

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log the error
  logger.error({
    message: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: (req as Request & { user?: { id: string } }).user?.id,
  });

  // Handle known error types

  // 1. Our custom AppError
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: error.errors,
    } satisfies ApiResponse);
    return;
  }

  // 2. Zod validation error
  if (error instanceof ZodError) {
    const errors = error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors,
    } satisfies ApiResponse);
    return;
  }

  // 3. Mongoose validation error
  if (error instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(error.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(422).json({
      success: false,
      message: 'Database validation failed',
      errors,
    } satisfies ApiResponse);
    return;
  }

  // 4. Mongoose duplicate key error
  if (
    error instanceof Error &&
    'code' in error &&
    (error as NodeJS.ErrnoException).code === '11000'
  ) {
    const mongoError = error as mongoose.mongo.MongoServerError;
    const field = Object.keys(mongoError.keyPattern ?? {})[0] ?? 'field';
    res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
      errors: [{ field, message: 'This value is already in use' }],
    } satisfies ApiResponse);
    return;
  }

  // 5. Mongoose CastError (invalid ObjectId)
  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: 'Invalid ID format',
      errors: [{ field: error.path, message: 'Invalid ID format' }],
    } satisfies ApiResponse);
    return;
  }

  // 6. JWT errors
  if (error instanceof Error && error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
    } satisfies ApiResponse);
    return;
  }

  if (error instanceof Error && error.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired',
    } satisfies ApiResponse);
    return;
  }

  // 7. Multer file size error
  if (error instanceof Error && error.message.includes('File too large')) {
    res.status(413).json({
      success: false,
      message: 'File size exceeds the maximum allowed limit',
    } satisfies ApiResponse);
    return;
  }

  // 8. Unknown error - don't leak internals in production
  const isDev = process.env.NODE_ENV === 'development';
  res.status(500).json({
    success: false,
    message: isDev
      ? (error instanceof Error ? error.message : 'Internal server error')
      : 'Internal server error',
    ...(isDev && error instanceof Error ? { stack: error.stack } : {}),
  } satisfies ApiResponse);
}
