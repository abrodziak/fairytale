import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Order from '../models/Order';
import Fairytale from '../models/Fairytale';
import paymentService from '../services/paymentService';
import logger from '../utils/logger';
import { PackageType, OrderStatus, PACKAGES } from '../../shared/types';

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fairytaleId, packageType, quantity, coverType, shippingAddress } = req.body;

    // Validate input
    if (!fairytaleId || !packageType || !quantity || !coverType || !shippingAddress) {
      res.status(400).json({
        success: false,
        error: 'Wszystkie pola są wymagane'
      });
      return;
    }

    // Verify fairytale exists and belongs to user
    const fairytale = await Fairytale.findOne({
      _id: fairytaleId,
      userId: req.user!._id
    });

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    if (!fairytale.pdfUrl) {
      res.status(400).json({
        success: false,
        error: 'Najpierw wygeneruj PDF bajki'
      });
      return;
    }

    // Get package info
    const packageInfo = PACKAGES.find(p => p.type === packageType);
    if (!packageInfo) {
      res.status(400).json({
        success: false,
        error: 'Nieprawidłowy typ pakietu'
      });
      return;
    }

    // Calculate total amount
    const totalAmount = packageInfo.price * quantity;

    // Create order
    const order = await Order.create({
      userId: req.user!._id,
      fairytaleId,
      packageType,
      quantity,
      coverType,
      shippingAddress,
      totalAmount,
      status: OrderStatus.PENDING
    });

    logger.info(`Order created: ${order._id} for user ${req.user!._id}`);

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error: any) {
    logger.error('Create order error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas tworzenia zamówienia'
    });
  }
};

/**
 * @desc    Get all orders for user
 * @route   GET /api/orders
 * @access  Private
 */
export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const orders = await Order.find({ userId: req.user!._id })
      .populate('fairytaleId', 'childInfo content.title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments({ userId: req.user!._id });

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    logger.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas pobierania zamówień'
    });
  }
};

/**
 * @desc    Get single order
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user!._id
    }).populate('fairytaleId');

    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Zamówienie nie znalezione'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error: any) {
    logger.error('Get order error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas pobierania zamówienia'
    });
  }
};

/**
 * @desc    Create checkout session
 * @route   POST /api/orders/:id/checkout
 * @access  Private
 */
export const createCheckout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Zamówienie nie znalezione'
      });
      return;
    }

    if (order.status !== OrderStatus.PENDING) {
      res.status(400).json({
        success: false,
        error: 'Zamówienie nie może być opłacone'
      });
      return;
    }

    // Create Stripe checkout session
    const checkoutUrl = await paymentService.createCheckoutSession(
      order._id.toString(),
      order.packageType,
      order.quantity,
      req.user!._id.toString()
    );

    res.status(200).json({
      success: true,
      data: {
        checkoutUrl
      }
    });
  } catch (error: any) {
    logger.error('Create checkout error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Błąd podczas tworzenia sesji płatności'
    });
  }
};

/**
 * @desc    Cancel order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
export const cancelOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!order) {
      res.status(404).json({
        success: false,
        error: 'Zamówienie nie znalezione'
      });
      return;
    }

    if (order.status !== OrderStatus.PENDING) {
      res.status(400).json({
        success: false,
        error: 'Tylko oczekujące zamówienia mogą być anulowane'
      });
      return;
    }

    order.status = OrderStatus.CANCELLED;
    await order.save();

    logger.info(`Order cancelled: ${order._id}`);

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error: any) {
    logger.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas anulowania zamówienia'
    });
  }
};

/**
 * @desc    Get order statistics
 * @route   GET /api/orders/stats
 * @access  Private
 */
export const getOrderStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const stats = await Order.aggregate([
      {
        $match: { userId: req.user!._id }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalOrders = await Order.countDocuments({ userId: req.user!._id });
    const totalSpent = await Order.aggregate([
      {
        $match: {
          userId: req.user!._id,
          status: { $in: [OrderStatus.PAID, OrderStatus.COMPLETED] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalSpent: totalSpent[0]?.total || 0,
        byStatus: stats
      }
    });
  } catch (error: any) {
    logger.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas pobierania statystyk'
    });
  }
};
