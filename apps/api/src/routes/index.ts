import { Router } from 'express';
import { graveyardController } from '../controllers/graveyard.controller.js';
import { donationController } from '../controllers/donation.controller.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createGraveyardSchema, createDonationSchema } from '@qabrcode/shared';

// ─── Graveyards ───────────────────────────────
const graveyardRouter = Router();

graveyardRouter.get('/', graveyardController.list);
graveyardRouter.get('/nearby', graveyardController.nearby);
graveyardRouter.get('/:id', graveyardController.getById);
graveyardRouter.get('/:id/graves', optionalAuth, graveyardController.listGraves);
graveyardRouter.get('/:id/stats', graveyardController.getStats);

graveyardRouter.post(
  '/',
  authenticate,
  requireRole('admin', 'superadmin'),
  validate(createGraveyardSchema),
  graveyardController.create
);
graveyardRouter.put('/:id', authenticate, graveyardController.update);

// ─── Donations ────────────────────────────────
const donationRouter = Router();

donationRouter.post('/', optionalAuth, validate(createDonationSchema), donationController.create);
donationRouter.get('/grave/:graveId', donationController.listByGrave);
donationRouter.get('/summary/:graveId', donationController.summary);
donationRouter.post('/webhook', donationController.stripeWebhook);

export { graveyardRouter, donationRouter };
