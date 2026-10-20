import mongoose, { Schema, Model } from 'mongoose';

export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded' | 'failed';
export type PaymentMethod = 'cash' | 'upi' | 'card' | 'bank_transfer';

export interface IPayment {
  invoiceId: mongoose.Types.ObjectId;
  amountPaise: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
  receivedBy?: mongoose.Types.ObjectId;
  notes?: string;
  paidAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    invoiceId: {
      type: Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true,
      index: true,
    },
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'refunded', 'failed'],
      default: 'paid',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'upi', 'card', 'bank_transfer'],
      required: true,
      default: 'cash',
    },
    transactionRef: {
      type: String,
      trim: true,
      default: null,
    },
    receivedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    paidAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export const PaymentModel: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
