import crypto from 'crypto';
import { Grave, type IGrave } from '../models/Grave.model.js';
import { Graveyard } from '../models/Graveyard.model.js';
import { User } from '../models/User.model.js';
import { QrScan } from '../models/index.js';
import { cache } from '../config/redis.js';
import { logger } from '../config/logger.js';
import { QrService } from './qr.service.js';
import { env } from '../config/env.js';
import {
  NotFoundError,
  ForbiddenError,
  AppError,
  ConflictError,
} from '../middleware/error.middleware.js';
import { CACHE_KEYS, CACHE_TTL } from '@qabrcode/shared';
import type { CreateGraveInput, UpdateGraveInput, PaginationQuery } from '@qabrcode/shared';
import type { IUser } from '../models/User.model.js';
import type { Request } from 'express';

const qrService = new QrService();

export class GraveService {
  /**
   * Create a new grave record
   */
  async createGrave(data: CreateGraveInput, userId: string): Promise<IGrave> {
    // Verify graveyard exists
    const graveyard = await Graveyard.findById(data.graveyardId);
    if (!graveyard) {
      throw new NotFoundError('Graveyard');
    }

    // Generate unique short code
    const shortCode = await this.generateUniqueShortCode();

    // Create grave
    const grave = await Grave.create({
      ...data,
      shortCode,
      registeredBy: userId,
      status: 'active',
    });

    // Generate QR code
    try {
      const qrResult = await qrService.generateQrCode(shortCode);
      await Grave.findByIdAndUpdate(grave._id, {
        qrCodeUrl: qrResult.url,
        qrCodePublicId: qrResult.publicId,
      });
    } catch (err) {
      logger.warn('QR code generation failed for grave:', grave._id, err);
    }

    // Update graveyard registered count
    await Graveyard.findByIdAndUpdate(data.graveyardId, {
      $inc: { registeredGraves: 1 },
    });

    // Add to user's managed graves
    await User.findByIdAndUpdate(userId, {
      $addToSet: { gravesManaged: grave._id },
    });

    // Hash grave data for blockchain (if enabled)
    if (env.BLOCKCHAIN_ENABLED) {
      this.hashGraveData(grave).catch((err) => {
        logger.warn('Blockchain hashing failed:', err);
      });
    }

    logger.info(`✅ Grave created: ${shortCode} by user ${userId}`);
    return grave;
  }

  /**
   * Get grave by short code (public profile)
   */
  async getGraveByShortCode(
    shortCode: string,
    requestingUser?: IUser,
    req?: Request
  ): Promise<IGrave> {
    // Check cache first
    const cacheKey = CACHE_KEYS.GRAVE(shortCode);
    const cached = await cache.get<IGrave>(cacheKey);

    let grave: IGrave | null = cached;
    if (!grave) {
      grave = await Grave.findOne({ shortCode })
        .populate('graveyardId', 'name city province country location')
        .lean();

      if (!grave) throw new NotFoundError('Grave');

      if (grave.status !== 'archived') {
        await cache.set(cacheKey, grave, CACHE_TTL.MEDIUM);
      }
    }

    if (!grave) throw new NotFoundError('Grave');

    // Privacy check
    this.enforcePrivacy(grave, requestingUser);

    // Track scan analytics (non-blocking)
    this.trackScan(grave, req).catch((err) => {
      logger.warn('Scan tracking failed:', err);
    });

    return grave;
  }

  /**
   * Get grave by MongoDB ID
   */
  async getGraveById(id: string, requestingUser?: IUser): Promise<IGrave> {
    const grave = await Grave.findById(id)
      .populate('graveyardId', 'name city province country location')
      .lean();

    if (!grave) throw new NotFoundError('Grave');
    this.enforcePrivacy(grave, requestingUser);
    return grave;
  }

  /**
   * Update grave details
   */
  async updateGrave(
    id: string,
    data: UpdateGraveInput,
    requestingUser: IUser
  ): Promise<IGrave> {
    const grave = await Grave.findById(id);
    if (!grave) throw new NotFoundError('Grave');

    // Check edit permission
    if (!this.canEdit(grave, requestingUser)) {
      throw new ForbiddenError('You do not have permission to edit this grave');
    }

    const updated = await Grave.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('graveyardId', 'name city province country location');

    if (!updated) throw new NotFoundError('Grave');

    // Invalidate cache
    await cache.del(CACHE_KEYS.GRAVE(grave.shortCode));

    // Re-hash for blockchain
    if (env.BLOCKCHAIN_ENABLED) {
      this.hashGraveData(updated).catch((err) => {
        logger.warn('Blockchain rehashing failed:', err);
      });
    }

    return updated;
  }

  /**
   * Search graves with pagination
   */
  async searchGraves(
    query: PaginationQuery & { graveyardId?: string; city?: string }
  ): Promise<{ graves: IGrave[]; total: number }> {
    const { page = 1, limit = 20, search, sortBy = 'createdAt', sortOrder = 'desc', graveyardId, city } = query;

    const filter: Record<string, unknown> = {
      status: 'active',
      privacy: 'public',
    };

    if (search) {
      filter['$text'] = { $search: search };
    }

    if (graveyardId) {
      filter['graveyardId'] = graveyardId;
    }

    if (city) {
      // We need to join with graveyard - use aggregation
      const graveyards = await Graveyard.find({ city: new RegExp(city, 'i') }).select('_id');
      filter['graveyardId'] = { $in: graveyards.map((g) => g._id) };
    }

    const [graves, total] = await Promise.all([
      Grave.find(filter)
        .populate('graveyardId', 'name city province')
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Grave.countDocuments(filter),
    ]);

    return { graves, total };
  }

  /**
   * Find graves near a location
   */
  async findNearbyGraves(
    longitude: number,
    latitude: number,
    radiusKm = 5
  ): Promise<IGrave[]> {
    return Grave.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [longitude, latitude] },
          $maxDistance: radiusKm * 1000, // Convert to meters
        },
      },
      status: 'active',
      privacy: 'public',
    })
      .populate('graveyardId', 'name city')
      .limit(50)
      .lean();
  }

  /**
   * Add family member to grave
   */
  async addFamilyMember(
    graveId: string,
    memberData: {
      userId?: string;
      name: string;
      relation: string;
      accessLevel: 'view' | 'edit' | 'admin';
    },
    requestingUser: IUser
  ): Promise<IGrave> {
    const grave = await Grave.findById(graveId);
    if (!grave) throw new NotFoundError('Grave');

    if (!this.canEdit(grave, requestingUser)) {
      throw new ForbiddenError();
    }

    // Prevent duplicate family members
    if (memberData.userId) {
      const existing = grave.familyMembers.find(
        (m) => m.userId?.toString() === memberData.userId
      );
      if (existing) throw new ConflictError('This user is already a family member');
    }

    grave.familyMembers.push({
      ...memberData,
      userId: memberData.userId ? new (await import('mongoose')).default.Types.ObjectId(memberData.userId) : undefined,
      isVerified: false,
      addedAt: new Date(),
    });

    await grave.save();
    await cache.del(CACHE_KEYS.GRAVE(grave.shortCode));
    return grave;
  }

  /**
   * Regenerate QR code (e.g., if damaged)
   */
  async regenerateQrCode(graveId: string, requestingUser: IUser): Promise<IGrave> {
    const grave = await Grave.findById(graveId);
    if (!grave) throw new NotFoundError('Grave');

    if (!this.canEdit(grave, requestingUser)) throw new ForbiddenError();

    const qrResult = await qrService.generateQrCode(grave.shortCode);
    const updated = await Grave.findByIdAndUpdate(
      graveId,
      { qrCodeUrl: qrResult.url, qrCodePublicId: qrResult.publicId },
      { new: true }
    );

    if (!updated) throw new NotFoundError('Grave');
    await cache.del(CACHE_KEYS.GRAVE(grave.shortCode));
    return updated;
  }

  /**
   * Generate AI biography
   */
  async generateAiBiography(
    graveId: string,
    requestingUser: IUser
  ): Promise<{ biography: string; biographyUrdu?: string }> {
    if (env.AI_PROVIDER === 'disabled') {
      throw new AppError('AI features are not enabled', 501);
    }

    const grave = await Grave.findById(graveId);
    if (!grave) throw new NotFoundError('Grave');
    if (!this.canEdit(grave, requestingUser)) throw new ForbiddenError();

    const { AiService } = await import('./ai.service.js');
    const aiService = new AiService();
    const result = await aiService.generateBiography(grave);

    await Grave.findByIdAndUpdate(graveId, {
      biography: result.biography,
      biographyUrdu: result.biographyUrdu,
      isBiographyAiGenerated: true,
    });

    await cache.del(CACHE_KEYS.GRAVE(grave.shortCode));
    return result;
  }

  // ─── Private Helpers ──────────────────────────

  private enforcePrivacy(grave: IGrave, user?: IUser): void {
    if (grave.privacy === 'public') return;

    if (!user) {
      throw new ForbiddenError('This grave profile is private');
    }

    if (user.role === 'superadmin') return;

    if (grave.privacy === 'private') {
      const isMember = grave.familyMembers.some(
        (m) => m.userId?.toString() === user._id.toString()
      );
      const isOwner = grave.registeredBy.toString() === user._id.toString();
      if (!isMember && !isOwner) {
        throw new ForbiddenError('This grave profile is private');
      }
    }
  }

  private canEdit(grave: IGrave, user: IUser): boolean {
    if (user.role === 'superadmin') return true;
    if (grave.registeredBy.toString() === user._id.toString()) return true;
    const member = grave.familyMembers.find(
      (m) => m.userId?.toString() === user._id.toString()
    );
    return member?.accessLevel === 'edit' || member?.accessLevel === 'admin';
  }

  private async generateUniqueShortCode(): Promise<string> {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const length = 8;
    let attempts = 0;

    while (attempts < 10) {
      let code = '';
      const bytes = crypto.randomBytes(length);
      for (let i = 0; i < length; i++) {
        code += chars[bytes[i]! % chars.length];
      }

      const existing = await Grave.findOne({ shortCode: code }).select('_id');
      if (!existing) return code;
      attempts++;
    }

    throw new AppError('Failed to generate unique short code', 500);
  }

  private async trackScan(grave: IGrave, req?: Request): Promise<void> {
    // Increment scan count
    await Grave.findByIdAndUpdate(grave._id, {
      $inc: { qrScanCount: 1 },
      lastScannedAt: new Date(),
    });

    // Record scan analytics
    const geoip = await import('geoip-lite');
    const ip = req?.ip ?? 'unknown';
    const geo = ip !== 'unknown' ? geoip.default.lookup(ip) : null;

    await QrScan.create({
      graveId: grave._id,
      ipAddress: ip,
      userAgent: req?.headers['user-agent'],
      country: geo?.country ?? undefined,
      city: geo?.city ?? undefined,
      isFirstScan: grave.qrScanCount === 0,
    });
  }

  private async hashGraveData(grave: IGrave): Promise<void> {
    const { BlockchainRecord } = await import('../models/index.js');
    const dataString = JSON.stringify({
      fullName: grave.fullName,
      dateOfDeath: grave.dateOfDeath,
      dateOfBirth: grave.dateOfBirth,
      graveyardId: grave.graveyardId,
      shortCode: grave.shortCode,
    });
    const dataHash = crypto.createHash('sha256').update(dataString).digest('hex');

    await BlockchainRecord.findOneAndUpdate(
      { graveId: grave._id },
      { graveId: grave._id, dataHash, isVerified: false },
      { upsert: true }
    );

    await Grave.findByIdAndUpdate(grave._id, { dataHash });
  }
}

export const graveService = new GraveService();
