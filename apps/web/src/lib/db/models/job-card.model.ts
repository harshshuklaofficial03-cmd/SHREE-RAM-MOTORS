import mongoose, { Schema, Model } from 'mongoose';

export type JobCardStatus =
  | 'created'
  | 'diagnosis'
  | 'waiting_for_parts'
  | 'in_progress'
  | 'quality_check'
  | 'completed'
  | 'delivered';

export interface IJobCardItem {
  inventoryItemId?: mongoose.Types.ObjectId;
  description: string;
  quantity: number;
  unitPricePaise: number;
  isLabor: boolean;
}

export interface IJobCard {
  jobCardNumber: string;
  bookingId?: mongoose.Types.ObjectId;
  vehicleId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  assignedSupervisorId: mongoose.Types.ObjectId;
  status: JobCardStatus;
  diagnosisNotes?: string;
  workPerformed?: string;
  items: IJobCardItem[];
  odometerIn?: number;
  odometerOut?: number;
  estimatedCompletion?: Date;
  actualCompletion?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const JobCardItemSchema = new Schema<IJobCardItem>(
  {
    inventoryItemId: {
      type: Schema.Types.ObjectId,
      ref: 'InventoryItem',
      default: null,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    unitPricePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    isLabor: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true },
);

const JobCardSchema = new Schema<IJobCard>(
  {
    jobCardNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
      index: true,
    },
    vehicleId: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    assignedSupervisorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        'created',
        'diagnosis',
        'waiting_for_parts',
        'in_progress',
        'quality_check',
        'completed',
        'delivered',
      ],
      default: 'created',
      index: true,
    },
    diagnosisNotes: {
      type: String,
      default: null,
    },
    workPerformed: {
      type: String,
      default: null,
    },
    items: [JobCardItemSchema],
    odometerIn: {
      type: Number,
      default: null,
    },
    odometerOut: {
      type: Number,
      default: null,
    },
    estimatedCompletion: {
      type: Date,
      default: null,
    },
    actualCompletion: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const JobCardModel: Model<IJobCard> =
  mongoose.models.JobCard || mongoose.model<IJobCard>('JobCard', JobCardSchema);
