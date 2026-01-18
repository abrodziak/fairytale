import mongoose, { Document, Schema } from 'mongoose';
import { PackageType, OrderStatus } from '../../shared/types';

export interface IShippingAddress {
  fullName: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  fairytaleId: mongoose.Types.ObjectId;
  packageType: PackageType;
  quantity: number;
  coverType: 'soft' | 'hard';
  shippingAddress: IShippingAddress;
  totalAmount: number;
  status: OrderStatus;
  stripePaymentId?: string;
  stripeSessionId?: string;
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const shippingAddressSchema = new Schema({
  fullName: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true, default: 'Polska' },
  phone: { type: String, required: true }
}, { _id: false });

const orderSchema = new Schema<IOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    fairytaleId: {
      type: Schema.Types.ObjectId,
      ref: 'Fairytale',
      required: true
    },
    packageType: {
      type: String,
      enum: Object.values(PackageType),
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    coverType: {
      type: String,
      enum: ['soft', 'hard'],
      required: true
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: true
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.PENDING
    },
    stripePaymentId: {
      type: String
    },
    stripeSessionId: {
      type: String
    },
    trackingNumber: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

// Indexes
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ stripeSessionId: 1 });

export default mongoose.model<IOrder>('Order', orderSchema);
