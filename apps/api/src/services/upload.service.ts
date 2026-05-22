import multer from 'multer';
import path from 'path';
import { AppError } from '../middleware/error.middleware.js';
import { FILE_LIMITS } from '@qabrcode/shared';
import { logger } from '../config/logger.js';
import type { IGravePhoto } from '../models/Grave.model.js';
import mongoose from 'mongoose';

// Memory storage — we upload directly to Cloudinary
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: FILE_LIMITS.PHOTO_MAX_SIZE_BYTES,
    files: FILE_LIMITS.PHOTOS_PER_GRAVE,
  },
  fileFilter: (_req, file, cb) => {
    if (!FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(file.mimetype as 'image/jpeg' | 'image/png' | 'image/webp')) {
      cb(new AppError('Only JPEG, PNG, and WebP images are allowed', 400));
      return;
    }
    cb(null, true);
  },
});

class UploadService {
  async uploadGravePhotos(
    files: Express.Multer.File[],
    uploadedById: string
  ): Promise<Omit<IGravePhoto, 'uploadedBy'> & { uploadedBy: mongoose.Types.ObjectId }[]> {
    const cloudinary = (await import('cloudinary')).v2;

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const results = await Promise.allSettled(
      files.map((file) => this.uploadSingle(file, cloudinary))
    );

    const uploaded: (Omit<IGravePhoto, 'uploadedBy'> & { uploadedBy: mongoose.Types.ObjectId })[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled') {
        uploaded.push({
          ...result.value,
          uploadedBy: new mongoose.Types.ObjectId(uploadedById),
          uploadedAt: new Date(),
          isRestored: false,
        });
      } else {
        logger.warn('File upload failed:', result.reason);
      }
    }

    return uploaded;
  }

  private uploadSingle(
    file: Express.Multer.File,
    cloudinary: ReturnType<typeof import('cloudinary')['v2']['config']> extends never
      ? never
      : typeof import('cloudinary').v2
  ): Promise<{ url: string; thumbnailUrl: string; publicId: string }> {
    return new Promise((resolve, reject) => {
      // Use sharp to optimize before upload
      const stream = (cloudinary as typeof import('cloudinary').v2).uploader.upload_stream(
        {
          folder: 'qabrcode/grave-photos',
          transformation: [
            { width: 1200, height: 900, crop: 'limit', quality: 'auto:good' },
          ],
          eager: [
            { width: 400, height: 300, crop: 'fill', quality: 'auto:low' }, // thumbnail
          ],
          resource_type: 'image',
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error('Upload failed'));
            return;
          }
          resolve({
            url: result.secure_url,
            thumbnailUrl: (result.eager?.[0]?.secure_url) ?? result.secure_url,
            publicId: result.public_id,
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  async deletePhoto(publicId: string): Promise<void> {
    try {
      const cloudinary = (await import('cloudinary')).v2;
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      logger.warn('Failed to delete photo from Cloudinary:', err);
    }
  }
}

export const uploadService = new UploadService();
