import winston from 'winston';
import { env } from './env.js';

const { combine, timestamp, errors, json, colorize, simple } = winston.format;

const isDev = env.NODE_ENV === 'development';

/**
 * Structured logger using Winston.
 * - Development: colorized, human-readable
 * - Production: JSON structured logs for log aggregation
 */
export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    errors({ stack: true }),
    isDev ? colorize() : json(),
    isDev ? simple() : json()
  ),
  defaultMeta: { service: 'qabrcode-api' },
  transports: [
    new winston.transports.Console({
      silent: env.NODE_ENV === 'test',
    }),
    // In production, add file transports or external log services
    ...(env.NODE_ENV === 'production'
      ? [
          new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error',
            maxsize: 10 * 1024 * 1024, // 10MB
            maxFiles: 5,
          }),
          new winston.transports.File({
            filename: 'logs/combined.log',
            maxsize: 10 * 1024 * 1024,
            maxFiles: 10,
          }),
        ]
      : []),
  ],
});

// Stream for Morgan HTTP logger integration
export const morganStream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};
