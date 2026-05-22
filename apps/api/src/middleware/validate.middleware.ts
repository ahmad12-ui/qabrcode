import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema, ZodError } from 'zod';
import { ValidationError } from './error.middleware.js';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Zod validation middleware factory.
 * Validates the specified request target against the provided schema.
 * Replaces the request data with the parsed/coerced values.
 *
 * @example
 * router.post('/graves', validate(createGraveSchema), graveController.create)
 */
export function validate(schema: ZodSchema, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = (result.error as ZodError).errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return next(new ValidationError(errors));
    }

    // Replace with parsed/coerced/defaulted values
    (req[target] as unknown) = result.data;
    next();
  };
}

/**
 * Sanitize request body by stripping disallowed fields.
 * Use after validation to ensure only whitelisted fields pass through.
 */
export function sanitize(allowedFields: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      const sanitized: Record<string, unknown> = {};
      for (const field of allowedFields) {
        if (field in (req.body as Record<string, unknown>)) {
          sanitized[field] = (req.body as Record<string, unknown>)[field];
        }
      }
      req.body = sanitized;
    }
    next();
  };
}
