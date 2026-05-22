import 'express-async-errors';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { morganStream } from './config/logger.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

import { authRouter } from './routes/auth.routes.js';
import { graveRouter } from './routes/grave.routes.js';
import { graveyardRouter, donationRouter } from './routes/index.js';

const app = express();

// ─── Security Middleware ──────────────────────

app.use(
  helmet({
    crossOriginEmbedderPolicy: false, // needed for maps/embeds
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'maps.googleapis.com', 'api.mapbox.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
        imgSrc: ["'self'", 'data:', 'res.cloudinary.com', '*.googleapis.com', '*.mapbox.com'],
        connectSrc: ["'self'", 'api.anthropic.com', 'api.openai.com'],
        fontSrc: ["'self'", 'fonts.gstatic.com'],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: Origin ${origin} not allowed`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Request'],
  })
);

// ─── General Middleware ───────────────────────

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// HTTP logging (skip in test)
if (env.NODE_ENV !== 'test') {
  app.use(
    morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev', {
      stream: morganStream,
    })
  );
}

// ─── Global Rate Limit ────────────────────────

app.use('/api', apiRateLimiter);

// ─── Health Check ─────────────────────────────

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'qabrcode-api',
    version: '1.0.0',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────

const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/graves`, graveRouter);
app.use(`${API_PREFIX}/graveyards`, graveyardRouter);
app.use(`${API_PREFIX}/donations`, donationRouter);

// ─── Error Handling ───────────────────────────

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
