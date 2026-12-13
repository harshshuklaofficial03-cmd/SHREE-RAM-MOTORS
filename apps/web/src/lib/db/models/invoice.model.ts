import mongoose, { Schema, Model } from 'mongoose';

export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'overdue' | 'cancelled';
export type DiscountApprovalStatus = 'none' | 'pending' | 'approved' | 'rejected';

export interface IInvoiceItem {
  description: string;
  quantity: number;
  unitPricePaise: number;
  isLabor: boolean;
}

export interface IInvoice {
  invoiceNumber: string;
  jobCardId?: mongoose.Types.ObjectId;
  jobCardNumber?: string;
  customerId?: mongoose.Types.ObjectId;
  customerName?: string;
  customerPhone?: string;
  vehicleId?: mongoose.Types.ObjectId;
  registrationNumber?: string;
  carModel?: string;
  issueDate?: string;
  items: IInvoiceItem[];
  subtotalPaise: number;
  taxAmountPaise: number;
  discountAmountPaise: number;
  discountApprovalStatus?: DiscountApprovalStatus;
  requestedDiscountPaise?: number;
  discountRequestedBy?: string;
  discountApprovedBy?: string;
  totalAmountPaise: number;
  paidAmountPaise: number;
  status: InvoiceStatus;
  dueDate?: Date;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    unitPricePaise: { type: Number, required: true, min: 0 },
    isLabor: { type: Boolean, default: false },
  },
  { _id: true },
);

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    jobCardId: {
      type: Schema.Types.ObjectId,
      ref: 'JobCard',
      default: null,
      index: true,
    },
    jobCardNumber: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
      index: true,
    },
    customerName: {
      type: String,
      trim: true,
      default: null,
    },
    customerPhone: {
      type: String,
      trim: true,
      default: null,
    },
    vehicleId: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
      index: true,
    },
    registrationNumber: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
      index: true,
    },
    carModel: {
      type: String,
      trim: true,
      default: null,
    },
    issueDate: {
      type: String,
      default: null,
    },
    items: [InvoiceItemSchema],
    subtotalPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    taxAmountPaise: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    discountAmountPaise: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    discountApprovalStatus: {
      type: String,
      enum: ['none', 'pending', 'approved', 'rejected'],
      default: 'none',
    },
    requestedDiscountPaise: {
      type: Number,
      min: 0,
      default: 0,
    },
    discountRequestedBy: {
      type: String,
      default: null,
    },
    discountApprovedBy: {
      type: String,
      default: null,
    },
    totalAmountPaise: {
      type: Number,
      required: true,
      min: 0,
    },
    paidAmountPaise: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'issued', 'paid', 'overdue', 'cancelled'],
      default: 'draft',
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

InvoiceSchema.index({ status: 1, createdAt: -1 });
InvoiceSchema.index({ customerId: 1, createdAt: -1 });
InvoiceSchema.index({ discountApprovalStatus: 1, status: 1 });

export const InvoiceModel: Model<IInvoice> =
  mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);
