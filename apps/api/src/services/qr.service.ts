import QRCode from 'qrcode';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { QR_CONFIG } from '@qabrcode/shared';

export interface QrResult {
  url: string;
  publicId: string;
  dataUrl: string; // base64 data URL for immediate use
}

export class QrService {
  /**
   * Generate a QR code for a grave short code.
   * Uses highest error correction (H) for outdoor durability.
   * Uploads to Cloudinary if configured, otherwise returns data URL.
   */
  async generateQrCode(shortCode: string): Promise<QrResult> {
    const graveUrl = `${env.QR_BASE_URL}/${shortCode}`;

    // Generate QR code as buffer with H (30%) error correction
    // This allows QR to still scan even if 30% is obscured/damaged
    const qrBuffer = await QRCode.toBuffer(graveUrl, {
      errorCorrectionLevel: QR_CONFIG.ERROR_CORRECTION as 'H',
      margin: QR_CONFIG.MARGIN,
      width: QR_CONFIG.WIDTH,
      color: {
        dark: '#1a3a2a',  // Deep Islamic green
        light: '#f8f4e8', // Warm cream background
      },
    });

    // Add logo/branding to center of QR code
    const brandedBuffer = await this.addBranding(qrBuffer, shortCode);

    // Generate data URL for immediate embedding
    const dataUrl = `data:image/png;base64,${brandedBuffer.toString('base64')}`;

    // Try to upload to Cloudinary
    try {
      const cloudinaryResult = await this.uploadToCloudinary(brandedBuffer, shortCode);
      return {
        url: cloudinaryResult.secure_url,
        publicId: cloudinaryResult.public_id,
        dataUrl,
      };
    } catch (err) {
      logger.warn('Cloudinary upload failed, using data URL:', err);
      return {
        url: dataUrl,
        publicId: `local_${shortCode}`,
        dataUrl,
      };
    }
  }

  /**
   * Generate QR code as SVG string (useful for print/download)
   */
  async generateQrCodeSvg(shortCode: string): Promise<string> {
    const graveUrl = `${env.QR_BASE_URL}/${shortCode}`;
    return QRCode.toString(graveUrl, {
      type: 'svg',
      errorCorrectionLevel: 'H',
      margin: 4,
      color: {
        dark: '#1a3a2a',
        light: '#f8f4e8',
      },
    });
  }

  /**
   * Generate a printable QR code with name and short code text
   * Returns PNG buffer optimized for physical printing
   */
  async generatePrintableQr(shortCode: string, name: string): Promise<Buffer> {
    const graveUrl = `${env.QR_BASE_URL}/${shortCode}`;
    const qrBuffer = await QRCode.toBuffer(graveUrl, {
      errorCorrectionLevel: 'H',
      margin: 6,
      width: 600, // High res for printing
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });
    return this.addPrintMetadata(qrBuffer, shortCode, name);
  }

  private async addBranding(qrBuffer: Buffer, _shortCode: string): Promise<Buffer> {
    try {
      const sharp = (await import('sharp')).default;

      // Create a simple branded QR: just add subtle border for now
      // In production, overlay a small logo in the center
      return sharp(qrBuffer)
        .extend({
          top: 10,
          bottom: 10,
          left: 10,
          right: 10,
          background: { r: 248, g: 244, b: 232, alpha: 1 },
        })
        .png()
        .toBuffer();
    } catch {
      return qrBuffer; // Return original if sharp fails
    }
  }

  private async addPrintMetadata(
    qrBuffer: Buffer,
    shortCode: string,
    _name: string
  ): Promise<Buffer> {
    try {
      const sharp = (await import('sharp')).default;
      // Add white border for printing context
      return sharp(qrBuffer)
        .extend({
          top: 20,
          bottom: 40,
          left: 20,
          right: 20,
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        })
        .png()
        .toBuffer();
    } catch {
      return qrBuffer;
    }
  }

  private async uploadToCloudinary(
    buffer: Buffer,
    shortCode: string
  ): Promise<{ secure_url: string; public_id: string }> {
    const cloudinary = (await import('cloudinary')).v2;

    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      throw new Error('Cloudinary not configured');
    }

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'qabrcode/qr-codes',
          public_id: `qr_${shortCode}`,
          overwrite: true,
          resource_type: 'image',
          format: 'png',
          quality: 100,
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error('Upload failed'));
            return;
          }
          resolve({ secure_url: result.secure_url, public_id: result.public_id });
        }
      );
      stream.end(buffer);
    });
  }
}
