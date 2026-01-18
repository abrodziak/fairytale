import express, { Request, Response } from 'express';
import paymentService from '../services/paymentService';
import logger from '../utils/logger';

const router = express.Router();

/**
 * @desc    Stripe webhook
 * @route   POST /api/payments/webhook
 * @access  Public (Stripe only)
 */
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const signature = req.headers['stripe-signature'] as string;

      if (!signature) {
        res.status(400).json({
          success: false,
          error: 'Missing stripe signature'
        });
        return;
      }

      await paymentService.handleWebhook(req.body, signature);

      res.status(200).json({ received: true });
    } catch (error: any) {
      logger.error('Webhook error:', error);
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }
);

export default router;
