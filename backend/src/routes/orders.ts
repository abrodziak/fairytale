import express from 'express';
import {
  createOrder,
  getOrders,
  getOrder,
  createCheckout,
  cancelOrder,
  getOrderStats
} from '../controllers/orderController';
import { protect } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/stats', getOrderStats);
router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:id', getOrder);
router.post('/:id/checkout', createCheckout);
router.put('/:id/cancel', cancelOrder);

export default router;
