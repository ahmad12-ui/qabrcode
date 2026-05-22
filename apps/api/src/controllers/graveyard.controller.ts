import type { Request, Response } from 'express';
import { Graveyard } from '../models/Graveyard.model.js';
import { Grave } from '../models/Grave.model.js';
import { cache } from '../config/redis.js';
import { NotFoundError, ForbiddenError } from '../middleware/error.middleware.js';
import { paginationSchema, CACHE_KEYS, CACHE_TTL } from '@qabrcode/shared';
import type { ApiResponse, PaginationMeta } from '@qabrcode/shared';

export const graveyardController = {
  /**
   * POST /graveyards
   */
  async create(req: Request, res: Response): Promise<void> {
    const graveyard = await Graveyard.create({
      ...req.body,
      adminIds: [req.user!._id],
    });

    // Add to user's managed graveyards
    const { User } = await import('../models/User.model.js');
    await User.findByIdAndUpdate(req.user!._id, {
      $addToSet: { graveyardsManaged: graveyard._id },
      role: 'admin',
    });

    res.status(201).json({
      success: true,
      data: graveyard,
      message: 'Graveyard registered successfully',
    } satisfies ApiResponse);
  },

  /**
   * GET /graveyards
   */
  async list(req: Request, res: Response): Promise<void> {
    const query = paginationSchema.parse(req.query);
    const { city, province, country } = req.query as Record<string, string | undefined>;
    const { page = 1, limit = 20, search } = query;

    const filter: Record<string, unknown> = {};
    if (search) filter['$text'] = { $search: search };
    if (city) filter['city'] = new RegExp(city, 'i');
    if (province) filter['province'] = new RegExp(province, 'i');
    if (country) filter['country'] = new RegExp(country, 'i');

    const [graveyards, total] = await Promise.all([
      Graveyard.find(filter)
        .sort({ registeredGraves: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Graveyard.countDocuments(filter),
    ]);

    const meta: PaginationMeta = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };

    res.json({ success: true, data: graveyards, meta } satisfies ApiResponse);
  },

  /**
   * GET /graveyards/:id
   */
  async getById(req: Request, res: Response): Promise<void> {
    const cacheKey = CACHE_KEYS.GRAVEYARD(req.params['id']!);
    const cached = await cache.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: cached } satisfies ApiResponse);
      return;
    }

    const graveyard = await Graveyard.findById(req.params['id']!).lean();
    if (!graveyard) throw new NotFoundError('Graveyard');

    await cache.set(cacheKey, graveyard, CACHE_TTL.LONG);
    res.json({ success: true, data: graveyard } satisfies ApiResponse);
  },

  /**
   * PUT /graveyards/:id
   */
  async update(req: Request, res: Response): Promise<void> {
    const graveyard = await Graveyard.findById(req.params['id']!);
    if (!graveyard) throw new NotFoundError('Graveyard');

    const isAdmin = graveyard.adminIds.some(
      (id) => id.toString() === req.user!._id.toString()
    );
    if (!isAdmin && req.user!.role !== 'superadmin') throw new ForbiddenError();

    const updated = await Graveyard.findByIdAndUpdate(
      req.params['id']!,
      req.body,
      { new: true, runValidators: true }
    );

    await cache.del(CACHE_KEYS.GRAVEYARD(req.params['id']!));
    res.json({ success: true, data: updated } satisfies ApiResponse);
  },

  /**
   * GET /graveyards/:id/graves
   * List graves in a graveyard
   */
  async listGraves(req: Request, res: Response): Promise<void> {
    const query = paginationSchema.parse(req.query);
    const { page = 1, limit = 20, search } = query;

    const filter: Record<string, unknown> = {
      graveyardId: req.params['id']!,
      status: 'active',
    };

    // Non-public: only show public graves
    if (!req.user || req.user.role === 'visitor') {
      filter['privacy'] = 'public';
    }

    if (search) filter['$text'] = { $search: search };

    const [graves, total] = await Promise.all([
      Grave.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('shortCode fullName fullNameUrdu dateOfDeath dateOfBirth primaryPhotoUrl qrScanCount privacy location')
        .lean(),
      Grave.countDocuments(filter),
    ]);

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
   * GET /graveyards/nearby?lat=&lng=&radius=
   */
  async nearby(req: Request, res: Response): Promise<void> {
    const { lat, lng, radius } = req.query as { lat: string; lng: string; radius?: string };

    const graveyards = await Graveyard.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: (radius ? parseFloat(radius) : 20) * 1000,
        },
      },
    }).limit(20).lean();

    res.json({ success: true, data: graveyards } satisfies ApiResponse);
  },

  /**
   * GET /graveyards/:id/stats
   */
  async getStats(req: Request, res: Response): Promise<void> {
    const [graveyard, totalGraves, publicGraves, recentGraves] = await Promise.all([
      Graveyard.findById(req.params['id']!).select('name registeredGraves totalGraves'),
      Grave.countDocuments({ graveyardId: req.params['id']!, status: 'active' }),
      Grave.countDocuments({ graveyardId: req.params['id']!, status: 'active', privacy: 'public' }),
      Grave.find({ graveyardId: req.params['id']!, status: 'active' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('fullName dateOfDeath shortCode primaryPhotoUrl'),
    ]);

    if (!graveyard) throw new NotFoundError('Graveyard');

    res.json({
      success: true,
      data: { graveyard, totalGraves, publicGraves, recentGraves },
    } satisfies ApiResponse);
  },
};
