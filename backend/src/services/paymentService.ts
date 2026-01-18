import Stripe from 'stripe';
import logger from '../utils/logger';
import { PackageType, PACKAGES } from '../../shared/types';
import Order from '../models/Order';

export class PaymentService {
  private stripe: Stripe | null = null;

  constructor() {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    
    if (stripeKey && stripeKey !== 'sk_test_your_stripe_secret_key') {
      this.stripe = new Stripe(stripeKey, {
        apiVersion: '2023-10-16'
      });
      logger.info('Stripe initialized successfully');
    } else {
      logger.warn('Stripe not initialized - no valid API key provided');
    }
  }

  /**
   * Create Stripe checkout session
   */
  async createCheckoutSession(
    orderId: string,
    packageType: PackageType,
    quantity: number,
    userId: string
  ): Promise<string> {
    if (!this.stripe) {
      throw new Error('Stripe nie jest skonfigurowany. Dodaj klucz API w zmiennych środowiskowych.');
    }

    try {
      const packageInfo = PACKAGES.find(p => p.type === packageType);
      if (!packageInfo) {
        throw new Error('Nieprawidłowy typ pakietu');
      }

      const totalAmount = packageInfo.price * quantity;

      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card', 'p24', 'blik'],
        line_items: [
          {
            price_data: {
              currency: 'pln',
              product_data: {
                name: `Bajka - Pakiet ${packageInfo.name}`,
                description: packageInfo.features.join(', '),
                images: []
              },
              unit_amount: packageInfo.price * 100 // Convert to grosze
            },
            quantity: quantity
          }
        ],
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/checkout/cancel`,
        metadata: {
          orderId: orderId,
          userId: userId,
          packageType: packageType
        },
        customer_email: undefined, // Will be filled by user
        locale: 'pl'
      });

      // Update order with session ID
      await Order.findByIdAndUpdate(orderId, {
        stripeSessionId: session.id
      });

      logger.info(`Checkout session created: ${session.id} for order ${orderId}`);
      
      return session.url || '';
    } catch (error: any) {
      logger.error('Error creating checkout session:', error.message);
      throw new Error('Nie udało się utworzyć sesji płatności');
    }
  }

  /**
   * Handle Stripe webhook
   */
  async handleWebhook(
    payload: string | Buffer,
    signature: string
  ): Promise<void> {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new Error('Webhook secret not configured');
    }

    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret
      );

      logger.info(`Webhook received: ${event.type}`);

      switch (event.type) {
        case 'checkout.session.completed':
          await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
          break;
        
        case 'payment_intent.succeeded':
          await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
          break;
        
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
          break;
        
        default:
          logger.info(`Unhandled event type: ${event.type}`);
      }
    } catch (error: any) {
      logger.error('Webhook error:', error.message);
      throw error;
    }
  }

  /**
   * Handle successful checkout
   */
  private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    try {
      const orderId = session.metadata?.orderId;
      
      if (!orderId) {
        logger.error('No orderId in session metadata');
        return;
      }

      const order = await Order.findById(orderId);
      if (!order) {
        logger.error(`Order not found: ${orderId}`);
        return;
      }

      order.status = 'PAID';
      order.stripePaymentId = session.payment_intent as string;
      await order.save();

      logger.info(`Order ${orderId} marked as PAID`);

      // TODO: Send confirmation email
      // TODO: Trigger order processing
    } catch (error) {
      logger.error('Error handling checkout completed:', error);
    }
  }

  /**
   * Handle successful payment
   */
  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    logger.info(`Payment succeeded: ${paymentIntent.id}`);
    // Additional processing if needed
  }

  /**
   * Handle failed payment
   */
  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    logger.error(`Payment failed: ${paymentIntent.id}`);
    
    // Find order and update status
    const order = await Order.findOne({ stripePaymentId: paymentIntent.id });
    if (order) {
      order.status = 'CANCELLED';
      await order.save();
      logger.info(`Order ${order._id} marked as CANCELLED due to payment failure`);
    }
  }

  /**
   * Get checkout session
   */
  async getCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session | null> {
    if (!this.stripe) {
      return null;
    }

    try {
      return await this.stripe.checkout.sessions.retrieve(sessionId);
    } catch (error) {
      logger.error('Error retrieving checkout session:', error);
      return null;
    }
  }

  /**
   * Create refund
   */
  async createRefund(paymentIntentId: string, amount?: number): Promise<Stripe.Refund> {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }

    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount // If not specified, refunds full amount
      });

      logger.info(`Refund created: ${refund.id} for payment ${paymentIntentId}`);
      return refund;
    } catch (error: any) {
      logger.error('Error creating refund:', error.message);
      throw new Error('Nie udało się utworzyć zwrotu');
    }
  }
}

export default new PaymentService();
