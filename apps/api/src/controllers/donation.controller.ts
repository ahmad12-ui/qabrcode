import type { Request, Response } from 'express';
import { Donation } from '../models/index.js';
import { Grave } from '../models/Grave.model.js';
import { NotFoundError } from '../middleware/error.middleware.js';
import { paginationSchema } from '@qabrcode/shared';
import type { ApiResponse, PaginationMeta } from '@qabrcode/shared';

export const donationController = {
  /**
   * POST /donations
   * Create a donation (integrate with Stripe/local payment)
   */
  async create(req: Request, res: Response): Promise<void> {
    const { graveId, amount, donationType, donorName, donorEmail, isAnonymous, message, currency } =
      req.body as {
        graveId: string; amount: number; donationType: string;
        donorName?: string; donorEmail?: string; isAnonymous: boolean;
        message?: string; currency?: string;
      };

    const grave = await Grave.findById(graveId);
    if (!grave) throw new NotFoundError('Grave');

    // Create pending donation
    const donation = await Donation.create({
      graveId,
      donorId: req.user?._id,
      donorName: isAnonymous ? 'Anonymous' : donorName,
      donorEmail,
      isAnonymous,
      amount,
      currency: currency ?? 'PKR',
      donationType,
      message,
      status: 'pending',
      paymentProvider: 'stripe',
    });

    // TODO: Integrate Stripe payment intent creation here
    // const paymentIntent = await stripe.paymentIntents.create({ amount: amount * 100, currency });
    // donation.stripePaymentIntentId = paymentIntent.id;
    // await donation.save();

    // For now: simulate completion (dev mode)
    if (process.env.NODE_ENV === 'development') {
      await Donation.findByIdAndUpdate(donation._id, { status: 'completed' });
      await Grave.findByIdAndUpdate(graveId, {
        $inc: { totalDonations: amount, donationCount: 1 },
      });
    }

    res.status(201).json({
      success: true,
      data: donation,
      message: 'Donation recorded. Jazakallah Khair.',
    } satisfies ApiResponse);
  },

  /**
   * GET /donations/grave/:graveId
   * List donations for a grave (public-facing, anonymized)
   */
  async listByGrave(req: Request, res: Response): Promise<void> {
    const query = paginationSchema.parse(req.query);
    const { page = 1, limit = 20 } = query;

    const [donations, total] = await Promise.all([
      Donation.find({ graveId: req.params['graveId']!, status: 'completed' })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('donorName amount currency donationType message createdAt isAnonymous')
        .lean(),
      Donation.countDocuments({ graveId: req.params['graveId']!, status: 'completed' }),
    ]);

    // Mask anonymous donors
    const masked = donations.map((d) => ({
      ...d,
      donorName: d.isAnonymous ? 'Anonymous' : d.donorName,
    }));

    const meta: PaginationMeta = {
      total, page, limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };

    res.json({ success: true, data: masked, meta } satisfies ApiResponse);
  },

  /**
   * GET /donations/summary/:graveId
   * Donation summary stats for a grave
   */
  async summary(req: Request, res: Response): Promise<void> {
    const result = await Donation.aggregate([
      { $match: { graveId: req.params['graveId']!, status: 'completed' } },
      {
        $group: {
          _id: '$donationType',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const totalAll = result.reduce((sum, r: { total: number }) => sum + r.total, 0);

    res.json({
      success: true,
      data: { breakdown: result, totalDonations: totalAll },
    } satisfies ApiResponse);
  },

  /**
   * POST /donations/webhook
   * Stripe webhook handler
   */
  async stripeWebhook(req: Request, res: Response): Promise<void> {
    // TODO: Verify Stripe signature and process events
    // const sig = req.headers['stripe-signature'];
    // const event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
    res.json({ received: true });
  },
};
