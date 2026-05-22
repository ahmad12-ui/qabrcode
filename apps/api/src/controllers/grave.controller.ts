import type { Request, Response } from 'express';
import { graveService } from '../services/grave.service.js';
import { QrService } from '../services/qr.service.js';
import type { ApiResponse, PaginationMeta } from '@qabrcode/shared';
import { paginationSchema } from '@qabrcode/shared';

const qrService = new QrService();

export const graveController = {
  /**
   * POST /graves
   * Create a new grave record
   */
  async create(req: Request, res: Response): Promise<void> {
    const grave = await graveService.createGrave(req.body, req.user!._id.toString());

    res.status(201).json({
      success: true,
      message: 'Grave registered successfully',
      data: grave,
    } satisfies ApiResponse);
  },

  /**
   * GET /graves/scan/:shortCode
   * Public: resolve QR code scan → redirect to profile or return data
   */
  async scanQr(req: Request, res: Response): Promise<void> {
    const { shortCode } = req.params as { shortCode: string };
    const grave = await graveService.getGraveByShortCode(
      shortCode.toUpperCase(),
      req.user,
      req
    );

    // If request accepts HTML (browser), redirect to frontend
    if (req.accepts('html') && !req.headers['x-api-request']) {
      res.redirect(`${process.env.APP_URL}/g/${shortCode}`);
      return;
    }

    res.json({ success: true, data: grave } satisfies ApiResponse);
  },

  /**
   * GET /graves/code/:shortCode
   * Get grave by short code (API)
   */
  async getByShortCode(req: Request, res: Response): Promise<void> {
    const { shortCode } = req.params as { shortCode: string };
    const grave = await graveService.getGraveByShortCode(
      shortCode.toUpperCase(),
      req.user,
      req
    );
    res.json({ success: true, data: grave } satisfies ApiResponse);
  },

  /**
   * GET /graves/:id
   * Get grave by MongoDB ID
   */
  async getById(req: Request, res: Response): Promise<void> {
    const grave = await graveService.getGraveById(req.params['id']!, req.user);
    res.json({ success: true, data: grave } satisfies ApiResponse);
  },

  /**
   * PUT /graves/:id
   * Update grave details
   */
  async update(req: Request, res: Response): Promise<void> {
    const grave = await graveService.updateGrave(
      req.params['id']!,
      req.body,
      req.user!
    );
    res.json({ success: true, data: grave, message: 'Grave updated successfully' } satisfies ApiResponse);
  },

  /**
   * GET /graves
   * Search/list graves with pagination
   */
  async search(req: Request, res: Response): Promise<void> {
    const query = paginationSchema.parse(req.query);
    const { graveyardId, city } = req.query as { graveyardId?: string; city?: string };

    const { graves, total } = await graveService.searchGraves({
      ...query,
      graveyardId,
      city,
    });

    const { page = 1, limit = 20 } = query;
    const meta: PaginationMeta = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };

    res.json({ success: true, data: graves, meta } satisfies ApiResponse);
  },

  /**
   * GET /graves/nearby?lat=&lng=&radius=
   * Find graves near GPS coordinates
   */
  async nearby(req: Request, res: Response): Promise<void> {
    const { lat, lng, radius } = req.query as {
      lat: string;
      lng: string;
      radius?: string;
    };

    const graves = await graveService.findNearbyGraves(
      parseFloat(lng),
      parseFloat(lat),
      radius ? parseFloat(radius) : 5
    );

    res.json({ success: true, data: graves } satisfies ApiResponse);
  },

  /**
   * POST /graves/:id/family
   * Add a family member to a grave
   */
  async addFamilyMember(req: Request, res: Response): Promise<void> {
    const grave = await graveService.addFamilyMember(
      req.params['id']!,
      req.body,
      req.user!
    );
    res.json({
      success: true,
      data: grave,
      message: 'Family member added successfully',
    } satisfies ApiResponse);
  },

  /**
   * POST /graves/:id/qr/regenerate
   * Regenerate damaged QR code
   */
  async regenerateQr(req: Request, res: Response): Promise<void> {
    const grave = await graveService.regenerateQrCode(req.params['id']!, req.user!);
    res.json({
      success: true,
      data: { qrCodeUrl: grave.qrCodeUrl },
      message: 'QR code regenerated successfully',
    } satisfies ApiResponse);
  },

  /**
   * GET /graves/:shortCode/qr/download?format=png|svg
   * Download printable QR code
   */
  async downloadQr(req: Request, res: Response): Promise<void> {
    const { shortCode } = req.params as { shortCode: string };
    const format = (req.query['format'] as string) ?? 'png';

    const { Grave } = await import('../models/Grave.model.js');
    const grave = await Grave.findOne({ shortCode: shortCode.toUpperCase() });
    if (!grave) {
      res.status(404).json({ success: false, message: 'Grave not found' });
      return;
    }

    if (format === 'svg') {
      const svg = await qrService.generateQrCodeSvg(grave.shortCode);
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('Content-Disposition', `attachment; filename="qabrcode-${shortCode}.svg"`);
      res.send(svg);
    } else {
      const buffer = await qrService.generatePrintableQr(grave.shortCode, grave.fullName);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="qabrcode-${shortCode}.png"`);
      res.send(buffer);
    }
  },

  /**
   * POST /graves/:id/biography/generate
   * AI-generate biography
   */
  async generateBiography(req: Request, res: Response): Promise<void> {
    const result = await graveService.generateAiBiography(
      req.params['id']!,
      req.user!
    );
    res.json({ success: true, data: result, message: 'Biography generated successfully' } satisfies ApiResponse);
  },

  /**
   * GET /graves/:id/analytics
   * Scan analytics for a grave
   */
  async getAnalytics(req: Request, res: Response): Promise<void> {
    const { QrScan } = await import('../models/index.js');
    const { Grave } = await import('../models/Grave.model.js');

    const grave = await Grave.findById(req.params['id']!).select('shortCode qrScanCount lastScannedAt');
    if (!grave) {
      res.status(404).json({ success: false, message: 'Grave not found' });
      return;
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [recentScans, countryBreakdown] = await Promise.all([
      QrScan.find({ graveId: grave._id, scannedAt: { $gte: thirtyDaysAgo } })
        .sort({ scannedAt: -1 })
        .limit(100)
        .lean(),
      QrScan.aggregate([
        { $match: { graveId: grave._id } },
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalScans: grave.qrScanCount,
        lastScannedAt: grave.lastScannedAt,
        recentScans: recentScans.length,
        countryBreakdown,
        recentActivity: recentScans.slice(0, 10),
      },
    } satisfies ApiResponse);
  },

  /**
   * POST /graves/:id/photos
   * Upload photos to a grave (multer handles file)
   */
  async uploadPhotos(req: Request, res: Response): Promise<void> {
    const files = req.files as Express.Multer.File[];
    if (!files?.length) {
      res.status(400).json({ success: false, message: 'No files uploaded' });
      return;
    }

    const { uploadService } = await import('../services/upload.service.js');
    const { Grave } = await import('../models/Grave.model.js');
    const { cache } = await import('../config/redis.js');

    const grave = await Grave.findById(req.params['id']!);
    if (!grave) {
      res.status(404).json({ success: false, message: 'Grave not found' });
      return;
    }

    const uploadedPhotos = await uploadService.uploadGravePhotos(
      files,
      req.user!._id.toString()
    );

    grave.photos.push(...uploadedPhotos);
    if (!grave.primaryPhotoUrl && uploadedPhotos[0]) {
      grave.primaryPhotoUrl = uploadedPhotos[0].url;
    }
    await grave.save();
    await cache.del(`grave:${grave.shortCode}`);

    res.json({
      success: true,
      data: { photos: uploadedPhotos },
      message: `${uploadedPhotos.length} photo(s) uploaded successfully`,
    } satisfies ApiResponse);
  },
};
