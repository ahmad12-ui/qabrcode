import { Router } from 'express';
import { graveController } from '../controllers/grave.controller.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { qrScanRateLimiter, uploadRateLimiter, aiRateLimiter } from '../middleware/rateLimit.middleware.js';
import { upload } from '../services/upload.service.js';
import { createGraveSchema, updateGraveSchema } from '@qabrcode/shared';

const router = Router();

// Public routes
router.get('/scan/:shortCode', qrScanRateLimiter, optionalAuth, graveController.scanQr);
router.get('/code/:shortCode', optionalAuth, graveController.getByShortCode);
router.get('/nearby', graveController.nearby);
router.get('/search', optionalAuth, graveController.search);
router.get('/:shortCode/qr/download', graveController.downloadQr);

// Protected routes
router.post(
  '/',
  authenticate,
  validate(createGraveSchema),
  graveController.create
);

router.get('/:id', optionalAuth, graveController.getById);
router.put('/:id', authenticate, validate(updateGraveSchema), graveController.update);

router.post('/:id/family', authenticate, graveController.addFamilyMember);
router.post('/:id/qr/regenerate', authenticate, graveController.regenerateQr);
router.get('/:id/analytics', authenticate, graveController.getAnalytics);

router.post(
  '/:id/photos',
  authenticate,
  uploadRateLimiter,
  upload.array('photos', 10),
  graveController.uploadPhotos
);

router.post(
  '/:id/biography/generate',
  authenticate,
  aiRateLimiter,
  graveController.generateBiography
);

export { router as graveRouter };
