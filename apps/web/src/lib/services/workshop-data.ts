import crypto from 'crypto';
import mongoose from 'mongoose';
import {
  hasPermission,
  PERMISSIONS,
  getRoleDisplayLabel,
  type UserRole,
} from '@/lib/auth/permissions';
import type { SessionPayload } from '@/lib/auth/token';
import {
  buildFinancialReportForAdmin,
  evaluateDiscountPolicy,
  redactCustomerForRole,
  redactInventoryForRole,
  type AdminFinancialReportDto,
  type CustomerDto,
  type InventoryItemDto,
  type ManagerDailyOpsReportDto,
} from '@/lib/auth/redaction';
import {
  type WorkshopBookingDto,
  type WorkshopCustomerRecord,
  type WorkshopExpenseDto,
  type WorkshopInventoryRecord,
  type WorkshopInvoiceDto,
  type WorkshopJobCardDto,
  type WorkshopPaymentDto,
  type WorkshopVehicleDto,
} from '@/lib/domain-types';
import { connectToDatabase, DB_QUERY_TIMEOUT_MS, requireStorageMode } from '@/lib/db/mongodb';
import { BookingModel, type BookingStatus } from '@/lib/db/models/booking.model';
import { CustomerModel } from '@/lib/db/models/customer.model';
import { EstimateModel } from '@/lib/db/models/estimate.model';
import { ExpenseModel, type ExpenseCategory } from '@/lib/db/models/expense.model';
import { InventoryItemModel, type StockLevel } from '@/lib/db/models/inventory.model';
import { InvoiceModel, type InvoiceStatus } from '@/lib/db/models/invoice.model';
import { JobCardModel, type JobCardStatus } from '@/lib/db/models/job-card.model';
import { PaymentModel, type PaymentMethod } from '@/lib/db/models/payment.model';
import { VehicleModel, type FuelType } from '@/lib/db/models/vehicle.model';
import {
  getBusinessSettings,
  getDemoStore,
  listAuditLogs,
  listMechanics,
  recordAuditLog,
} from '@/lib/services/workshop-store';
import { escapeRegex } from '@/lib/utils';

export class WorkshopOperationError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'WorkshopOperationError';
    this.status = status;
    this.code = code;
  }
}

export function normalizePhone10(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(last10) ? last10 : '';
}

export function formatDisplayPhone(raw: string): string {
  const clean = normalizePhone10(raw);
  if (clean) {
    return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
  }
  const trimmed = String(raw || '').trim();
  return trimmed || 'On File';
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function normalizePagination(pagination?: PaginationParams): {
  page: number;
  limit: number;
  skip: number;
} {
  const rawPage = Number(pagination?.page);
  const rawLimit = Number(pagination?.limit);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(Math.floor(rawLimit), 100) : 50;
  return { page, limit, skip: (page - 1) * limit };
}

function paginateArray<T>(all: T[], page: number, limit: number): PaginatedResult<T> {
  const total = all.length;
  const skip = (page - 1) * limit;
  const items = all.slice(skip, skip + limit);
  return {
    items,
    total,
    page,
    limit,
    hasMore: skip + items.length < total,
  };
}

function computeStockLevelUpper(
  qty: number,
  reorder: number,
): WorkshopInventoryRecord['stockLevel'] {
  if (qty <= 0) return 'OUT_OF_STOCK';
  if (qty <= reorder) return 'LOW_STOCK';
  return 'IN_STOCK';
}

function computeStockLevelLower(qty: number, reorder: number): StockLevel {
  if (qty <= 0) return 'out_of_stock';
  if (qty <= reorder) return 'low_stock';
  return 'in_stock';
}

const BOOKING_DB_TO_UI: Record<BookingStatus, WorkshopBookingDto['status']> = {
  pending: 'PENDING',
  confirmed: 'CONFIRMED',
  in_progress: 'IN_PROGRESS',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
};

const BOOKING_UI_TO_DB: Record<WorkshopBookingDto['status'], BookingStatus> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const JOB_STATUS_DB_TO_UI: Record<JobCardStatus, WorkshopJobCardDto['status']> = {
  created: 'DRAFT',
  diagnosis: 'INSPECTION',
  waiting_for_parts: 'WAITING_PARTS',
  in_progress: 'IN_PROGRESS',
  quality_check: 'QUALITY_CHECK',
  completed: 'READY_FOR_DELIVERY',
  delivered: 'COMPLETED',
};

const JOB_STATUS_UI_TO_DB: Record<WorkshopJobCardDto['status'], JobCardStatus> = {
  DRAFT: 'created',
  INSPECTION: 'diagnosis',
  WAITING_PARTS: 'waiting_for_parts',
  IN_PROGRESS: 'in_progress',
  QUALITY_CHECK: 'quality_check',
  READY_FOR_DELIVERY: 'completed',
  COMPLETED: 'delivered',
};

const INVOICE_DB_TO_UI: Record<InvoiceStatus, WorkshopInvoiceDto['status']> = {
  draft: 'DRAFT',
  issued: 'SENT',
  paid: 'PAID',
  overdue: 'OVERDUE',
  cancelled: 'OVERDUE',
};

const INVOICE_UI_TO_DB: Record<WorkshopInvoiceDto['status'], InvoiceStatus> = {
  DRAFT: 'draft',
  SENT: 'issued',
  PAID: 'paid',
  OVERDUE: 'overdue',
};

const PAYMENT_METHOD_UI_TO_DB: Record<WorkshopPaymentDto['paymentMethod'], PaymentMethod> = {
  UPI: 'upi',
  CASH: 'cash',
  CARD: 'card',
  NET_BANKING: 'bank_transfer',
};

const PAYMENT_METHOD_DB_TO_UI: Record<PaymentMethod, WorkshopPaymentDto['paymentMethod']> = {
  upi: 'UPI',
  cash: 'CASH',
  card: 'CARD',
  bank_transfer: 'NET_BANKING',
};

const EXPENSE_UI_TO_DB: Record<WorkshopExpenseDto['category'], ExpenseCategory> = {
  'Workshop Rent': 'rent',
  'Electricity & Utilities': 'utilities',
  'Equipment Maintenance': 'tools',
  'Consumables & Shop Supplies': 'consumables',
  'Supplier Payments': 'supplier_payment',
  'Staff Salaries': 'salaries',
  'Vendor Invoices': 'parts',
  'Staff Welfare': 'other',
};

const EXPENSE_DB_TO_UI: Record<ExpenseCategory, WorkshopExpenseDto['category']> = {
  rent: 'Workshop Rent',
  utilities: 'Electricity & Utilities',
  tools: 'Equipment Maintenance',
  consumables: 'Consumables & Shop Supplies',
  supplier_payment: 'Supplier Payments',
  salaries: 'Staff Salaries',
  parts: 'Vendor Invoices',
  other: 'Staff Welfare',
};

function mapBookingDoc(doc: {
  _id: { toString(): string };
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  registrationNumber: string;
  carModel: string;
  serviceCategory: string;
  preferredDate: string;
  preferredTimeSlot: string;
  notes?: string | null;
  status: BookingStatus;
  createdAt?: Date;
}): WorkshopBookingDto {
  return {
    id: doc._id.toString(),
    bookingCode: doc.bookingCode,
    customerName: doc.customerName,
    customerPhone: formatDisplayPhone(doc.customerPhone),
    registrationNumber: doc.registrationNumber,
    carModel: doc.carModel,
    serviceCategory: doc.serviceCategory,
    preferredDate: doc.preferredDate,
    preferredTimeSlot: doc.preferredTimeSlot,
    notes: doc.notes || '',
    status: BOOKING_DB_TO_UI[doc.status] || 'PENDING',
    createdAt: (doc.createdAt ? new Date(doc.createdAt) : new Date()).toISOString(),
  };
}

function mapVehicleDoc(doc: {
  _id: { toString(): string };
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
  color?: string | null;
  odometerKm?: number | null;
  lastServiceDate?: Date | null;
  createdAt?: Date;
  customerId?: { fullName?: string; phone?: string } | mongoose.Types.ObjectId | null;
}): WorkshopVehicleDto {
  const populatedCustomer =
    doc.customerId && typeof doc.customerId === 'object' && 'fullName' in doc.customerId
      ? (doc.customerId as { fullName?: string; phone?: string })
      : null;

  return {
    id: doc._id.toString(),
    registrationNumber: doc.registrationNumber,
    make: doc.make,
    model: doc.model,
    year: doc.year,
    fuelType: doc.fuelType,
    color: doc.color || 'Standard',
    odometerKm: doc.odometerKm || 0,
    ownerName: populatedCustomer?.fullName || 'Workshop Customer',
    ownerPhone: populatedCustomer?.phone ? formatDisplayPhone(populatedCustomer.phone) : 'On File',
    lastServiceDate: doc.lastServiceDate
      ? new Date(doc.lastServiceDate).toISOString().slice(0, 10)
      : (doc.createdAt ? new Date(doc.createdAt) : new Date()).toISOString().slice(0, 10),
  };
}

function mapJobCardDoc(doc: {
  _id: { toString(): string };
  jobCardNumber: string;
  registrationNumber?: string | null;
  carModel?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  odometerIn?: number | null;
  odometerOut?: number | null;
  bayNumber?: string | null;
  status: JobCardStatus;
  complaintNotes?: string | null;
  diagnosisNotes?: string | null;
  items?: Array<{
    partNumber?: string | null;
    description: string;
    quantity: number;
    hours?: number | null;
    unitPricePaise: number;
    isLabor: boolean;
  }>;
  supervisorName?: string | null;
  assignedMechanicName?: string | null;
  estimateStatus?: 'none' | 'sent' | 'approved' | 'rejected';
  estimatedCompletion?: Date | null;
  estimatedCompletionLabel?: string | null;
  createdAt?: Date;
  customerId?: { fullName?: string; phone?: string } | mongoose.Types.ObjectId | null;
  vehicleId?: { registrationNumber?: string; make?: string; model?: string; year?: number } | mongoose.Types.ObjectId | null;
}): WorkshopJobCardDto {
  const popCust =
    doc.customerId && typeof doc.customerId === 'object' && 'fullName' in doc.customerId
      ? (doc.customerId as { fullName?: string; phone?: string })
      : null;
  const popVeh =
    doc.vehicleId && typeof doc.vehicleId === 'object' && 'registrationNumber' in doc.vehicleId
      ? (doc.vehicleId as { registrationNumber?: string; make?: string; model?: string; year?: number })
      : null;

  const items = doc.items || [];
  const partsUsed = items
    .filter((item) => !item.isLabor)
    .map((item) => ({
      name: item.description,
      partNumber: item.partNumber || 'PART',
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
    }));

  const laborItems = items
    .filter((item) => item.isLabor)
    .map((item) => ({
      description: item.description,
      hours: item.hours || 1,
      amountPaise: item.unitPricePaise * item.quantity,
    }));

  return {
    id: doc._id.toString(),
    cardNumber: doc.jobCardNumber,
    registrationNumber: doc.registrationNumber || popVeh?.registrationNumber || '',
    carModel:
      doc.carModel ||
      `${popVeh?.make || ''} ${popVeh?.model || ''}`.trim() ||
      'Passenger Vehicle',
    customerName: doc.customerName || popCust?.fullName || 'Workshop Customer',
    customerPhone: formatDisplayPhone(doc.customerPhone || popCust?.phone || ''),
    odometerIn: doc.odometerIn ?? 0,
    odometerOut: doc.odometerOut ?? null,
    bayNumber: doc.bayNumber || 'Bay 1 (Mechanical Lift)',
    status: JOB_STATUS_DB_TO_UI[doc.status] || 'INSPECTION',
    complaintNotes: doc.complaintNotes || '',
    diagnosisNotes: doc.diagnosisNotes || 'Pending technician inspection checklist.',
    partsUsed,
    laborItems,
    supervisorName: doc.supervisorName || 'Workshop Manager',
    assignedMechanicName: doc.assignedMechanicName || undefined,
    estimateStatus: doc.estimateStatus || 'none',
    estimatedCompletion:
      doc.estimatedCompletionLabel ||
      (doc.estimatedCompletion ? new Date(doc.estimatedCompletion).toISOString().slice(0, 10) : 'Today 17:30'),
    createdAt: (doc.createdAt ? new Date(doc.createdAt) : new Date()).toISOString(),
  };
}

function mapInventoryDoc(doc: {
  _id: { toString(): string };
  partNumber: string;
  name: string;
  category: string;
  quantityInStock: number;
  reorderLevel: number;
  unitPricePaise: number;
  costPricePaise: number;
  supplier?: string | null;
  shelfLocation?: string | null;
  stockLevel: StockLevel;
}): WorkshopInventoryRecord {
  return {
    id: doc._id.toString(),
    partNumber: doc.partNumber,
    name: doc.name,
    category: doc.category as WorkshopInventoryRecord['category'],
    quantityInStock: doc.quantityInStock,
    reorderLevel: doc.reorderLevel,
    unitPricePaise: doc.unitPricePaise,
    costPricePaise: doc.costPricePaise,
    supplier: doc.supplier || 'Primary Vendor',
    shelfLocation: doc.shelfLocation || 'Rack A-1',
    stockLevel: computeStockLevelUpper(doc.quantityInStock, doc.reorderLevel),
  };
}

function mapInvoiceDoc(doc: {
  _id: { toString(): string };
  invoiceNumber: string;
  jobCardNumber?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  registrationNumber?: string | null;
  carModel?: string | null;
  issueDate?: string | null;
  dueDate?: Date | null;
  subtotalPaise: number;
  taxAmountPaise: number;
  discountAmountPaise: number;
  discountApprovalStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  requestedDiscountPaise?: number;
  totalAmountPaise: number;
  paidAmountPaise: number;
  status: InvoiceStatus;
  createdAt?: Date;
}): WorkshopInvoiceDto {
  const issue =
    doc.issueDate || (doc.createdAt ? new Date(doc.createdAt) : new Date()).toISOString().slice(0, 10);
  const due = doc.dueDate ? new Date(doc.dueDate).toISOString().slice(0, 10) : issue;

  return {
    id: doc._id.toString(),
    invoiceNumber: doc.invoiceNumber,
    jobCardNumber: doc.jobCardNumber || '-',
    customerName: doc.customerName || 'Workshop Customer',
    customerPhone: formatDisplayPhone(doc.customerPhone || ''),
    registrationNumber: doc.registrationNumber || '-',
    carModel: doc.carModel || 'Passenger Vehicle',
    issueDate: issue,
    dueDate: due,
    subtotalPaise: doc.subtotalPaise,
    gstPaise: doc.taxAmountPaise,
    discountPaise: doc.discountAmountPaise,
    discountApprovalStatus: doc.discountApprovalStatus || 'none',
    requestedDiscountPaise:
      doc.discountApprovalStatus === 'pending' ? doc.requestedDiscountPaise : undefined,
    totalAmountPaise: doc.totalAmountPaise,
    paidAmountPaise: doc.paidAmountPaise || 0,
    status: INVOICE_DB_TO_UI[doc.status] || 'SENT',
  };
}

function mapPaymentDoc(doc: {
  _id: { toString(): string };
  paymentId?: string | null;
  invoiceNumber?: string | null;
  customerName?: string | null;
  amountPaise: number;
  paymentMethod: PaymentMethod;
  transactionRef?: string | null;
  status: string;
  paidAt?: Date;
  createdAt?: Date;
}): WorkshopPaymentDto {
  return {
    id: doc._id.toString(),
    paymentId: doc.paymentId || `SRM-PAY-${doc._id.toString().slice(-6).toUpperCase()}`,
    invoiceNumber: doc.invoiceNumber || '-',
    customerName: doc.customerName || 'Workshop Customer',
    amountPaise: doc.amountPaise,
    paymentMethod: PAYMENT_METHOD_DB_TO_UI[doc.paymentMethod] || 'UPI',
    transactionReference: doc.transactionRef || '-',
    status: doc.status === 'failed' ? 'FAILED' : doc.status === 'pending' ? 'PENDING' : 'SUCCESS',
    paidAt: (doc.paidAt || doc.createdAt || new Date()).toISOString(),
  };
}

function mapExpenseDoc(doc: {
  _id: { toString(): string };
  expenseNumber: string;
  category: ExpenseCategory;
  categoryLabel?: string | null;
  title: string;
  amountPaise: number;
  date: Date;
  vendor?: string | null;
  recordedByName?: string | null;
}): WorkshopExpenseDto {
  return {
    id: doc._id.toString(),
    title: doc.title,
    category: (doc.categoryLabel as WorkshopExpenseDto['category']) || EXPENSE_DB_TO_UI[doc.category] || 'Consumables & Shop Supplies',
    amountPaise: doc.amountPaise,
    date: new Date(doc.date).toISOString().slice(0, 10),
    vendorOrRecipient: doc.vendor || '-',
    invoiceOrReceiptRef: doc.expenseNumber,
    recordedBy: doc.recordedByName || 'Admin (Owner)',
  };
}

// ── BOOKINGS ────────────────────────────────────────────────

export async function listDashboardBookings(params: {
  statusFilter?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<WorkshopBookingDto>> {
  const mode = await requireStorageMode();
  const statusFilter = params.statusFilter?.toUpperCase();
  const q = params.q?.trim() || '';
  const { page, limit, skip } = normalizePagination({
    page: params.page,
    limit: params.limit,
  });

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (
      statusFilter &&
      statusFilter !== 'ALL' &&
      statusFilter in BOOKING_UI_TO_DB
    ) {
      filter.status = BOOKING_UI_TO_DB[statusFilter as WorkshopBookingDto['status']];
    }
    if (q) {
      const safe = escapeRegex(q);
      filter.$or = [
        { bookingCode: { $regex: safe, $options: 'i' } },
        { customerName: { $regex: safe, $options: 'i' } },
        { registrationNumber: { $regex: safe, $options: 'i' } },
        { carModel: { $regex: safe, $options: 'i' } },
      ];
    }
    const [docs, total] = await Promise.all([
      BookingModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      BookingModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
    ]);
    const items = docs.map(mapBookingDoc);
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  }

  const qLower = q.toLowerCase();
  const filtered = getDemoStore().bookings.filter((b) => {
    if (statusFilter && statusFilter !== 'ALL' && b.status !== statusFilter) return false;
    if (qLower) {
      return (
        b.bookingCode.toLowerCase().includes(qLower) ||
        b.customerName.toLowerCase().includes(qLower) ||
        b.registrationNumber.toLowerCase().includes(qLower) ||
        b.carModel.toLowerCase().includes(qLower)
      );
    }
    return true;
  });
  return paginateArray(filtered, page, limit);
}

export async function createWalkInBooking(
  input: {
    customerName: string;
    customerPhoneRaw: string;
    registrationNumber: string;
    carModel: string;
    serviceCategory: string;
    preferredDate: string;
    preferredTimeSlot: string;
    notes: string;
  },
  actor: SessionPayload,
): Promise<WorkshopBookingDto> {
  const cleanPhone = normalizePhone10(input.customerPhoneRaw);
  if (!cleanPhone) {
    throw new WorkshopOperationError(
      400,
      'VALIDATION_FAILED',
      'Valid 10-digit Indian mobile number is required',
    );
  }

  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();

    const existingActive = await BookingModel.findOne({
      registrationNumber: input.registrationNumber,
      preferredDate: input.preferredDate,
      preferredTimeSlot: input.preferredTimeSlot,
      status: { $in: ['pending', 'confirmed'] },
    })
      .maxTimeMS(DB_QUERY_TIMEOUT_MS)
      .lean();
    if (existingActive) {
      throw new WorkshopOperationError(
        409,
        'DUPLICATE_BOOKING',
        `An active booking (${existingActive.bookingCode}) already exists for ${input.registrationNumber} on ${input.preferredDate} (${input.preferredTimeSlot}).`,
      );
    }

    let customer = await CustomerModel.findOne({ phone: cleanPhone }).maxTimeMS(DB_QUERY_TIMEOUT_MS);
    if (!customer) {
      customer = await CustomerModel.create({
        fullName: input.customerName,
        phone: cleanPhone,
        lastVisit: new Date(),
        status: 'ACTIVE',
      });
    } else {
      customer.lastVisit = new Date();
      await customer.save();
    }

    let vehicle = await VehicleModel.findOne({ registrationNumber: input.registrationNumber });
    if (!vehicle) {
      const [makePart, ...rest] = input.carModel.split(/\s+/);
      vehicle = await VehicleModel.create({
        customerId: customer._id,
        registrationNumber: input.registrationNumber,
        make: makePart || 'Vehicle',
        model: rest.join(' ') || input.carModel,
        year: new Date().getFullYear(),
        fuelType: 'PETROL',
        color: 'Standard',
        odometerKm: 0,
        lastServiceDate: new Date(),
      });
    }

    let bookingCode = `SRM-WI-${crypto.randomInt(100000, 999999)}`;
    for (let i = 0; i < 5; i++) {
      if (!(await BookingModel.exists({ bookingCode }))) break;
      bookingCode = `SRM-WI-${crypto.randomInt(100000, 999999)}`;
    }

    const createdDoc = await BookingModel.create({
      bookingCode,
      customerId: customer._id,
      vehicleId: vehicle._id,
      customerName: input.customerName,
      customerPhone: cleanPhone,
      registrationNumber: input.registrationNumber,
      carModel: input.carModel,
      fuelType: vehicle.fuelType || 'PETROL',
      serviceCategory: input.serviceCategory,
      preferredDate: input.preferredDate,
      preferredTimeSlot: input.preferredTimeSlot,
      notes: input.notes || 'Walk-in / Manager desk intake',
      status: 'confirmed',
      confirmedBy: mongoose.Types.ObjectId.isValid(actor.userId)
        ? actor.userId
        : undefined,
    });

    await recordAuditLog({
      actor,
      action: 'WALKIN_BOOKING_CREATED',
      resourceType: 'Booking',
      resourceId: createdDoc.bookingCode,
      summary: `Registered ${createdDoc.bookingCode} (${input.customerName} — ${input.registrationNumber}).`,
    });

    return mapBookingDoc(createdDoc);
  }

  const store = getDemoStore();
  const duplicateDemo = store.bookings.find(
    (b) =>
      b.registrationNumber === input.registrationNumber &&
      b.preferredDate === input.preferredDate &&
      b.preferredTimeSlot === input.preferredTimeSlot &&
      (b.status === 'PENDING' || b.status === 'CONFIRMED'),
  );
  if (duplicateDemo) {
    throw new WorkshopOperationError(
      409,
      'DUPLICATE_BOOKING',
      `An active booking (${duplicateDemo.bookingCode}) already exists for ${input.registrationNumber} on ${input.preferredDate} (${input.preferredTimeSlot}).`,
    );
  }

  const formattedPhone = formatDisplayPhone(cleanPhone);
  const created: WorkshopBookingDto = {
    id: `bk-${Date.now()}`,
    bookingCode: `SRM-WI-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName: input.customerName,
    customerPhone: formattedPhone,
    registrationNumber: input.registrationNumber,
    carModel: input.carModel,
    serviceCategory: input.serviceCategory,
    preferredDate: input.preferredDate,
    preferredTimeSlot: input.preferredTimeSlot,
    notes: input.notes || 'Walk-in / Manager desk intake',
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
  };

  store.bookings.unshift(created);
  if (!store.customers.some((c) => c.phone.replace(/\D/g, '').endsWith(cleanPhone))) {
    store.customers.unshift({
      id: `cust-${Date.now()}`,
      name: input.customerName,
      phone: formattedPhone,
      email: '',
      vehiclesCount: 1,
      totalSpentPaise: 0,
      lastVisit: input.preferredDate,
      status: 'ACTIVE',
    });
  }
  if (!store.vehicles.some((v) => v.registrationNumber === input.registrationNumber)) {
    const [makePart, ...restModel] = input.carModel.split(' ');
    store.vehicles.unshift({
      id: `veh-${Date.now()}`,
      registrationNumber: input.registrationNumber,
      make: makePart || 'Vehicle',
      model: restModel.join(' ') || input.carModel,
      year: new Date().getFullYear(),
      fuelType: 'PETROL',
      color: 'Standard',
      odometerKm: 0,
      ownerName: input.customerName,
      ownerPhone: formattedPhone,
      lastServiceDate: input.preferredDate,
    });
  }

  await recordAuditLog({
    actor,
    action: 'WALKIN_BOOKING_CREATED',
    resourceType: 'Booking',
    resourceId: created.bookingCode,
    summary: `Registered ${created.bookingCode} (${input.customerName} — ${input.registrationNumber}).`,
  });

  return created;
}

export async function updateDashboardBookingStatus(
  id: string,
  status: WorkshopBookingDto['status'],
  actor: SessionPayload,
): Promise<WorkshopBookingDto> {
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { bookingCode: id.toUpperCase() };

    const update: Record<string, unknown> = { status: BOOKING_UI_TO_DB[status] };
    if (status === 'CONFIRMED' && mongoose.Types.ObjectId.isValid(actor.userId)) {
      update.confirmedBy = actor.userId;
    }

    const updated = await BookingModel.findOneAndUpdate(
      filter,
      { $set: update },
      { new: true },
    );
    if (!updated) {
      throw new WorkshopOperationError(404, 'NOT_FOUND', 'Booking not found');
    }

    await recordAuditLog({
      actor,
      action: 'BOOKING_STATUS_UPDATED',
      resourceType: 'Booking',
      resourceId: updated.bookingCode,
      summary: `Updated booking ${updated.bookingCode} to ${status}.`,
    });

    return mapBookingDoc(updated);
  }

  const target = getDemoStore().bookings.find((b) => b.id === id);
  if (!target) {
    throw new WorkshopOperationError(404, 'NOT_FOUND', 'Booking not found');
  }
  target.status = status;

  await recordAuditLog({
    actor,
    action: 'BOOKING_STATUS_UPDATED',
    resourceType: 'Booking',
    resourceId: target.bookingCode,
    summary: `Updated booking ${target.bookingCode} to ${status}.`,
  });

  return target;
}

// ── CUSTOMERS ───────────────────────────────────────────────

export async function listDashboardCustomers(
  query: string,
  role: UserRole,
  pagination?: PaginationParams,
): Promise<PaginatedResult<CustomerDto>> {
  const mode = await requireStorageMode();
  const q = query.trim();
  const { page, limit, skip } = normalizePagination(pagination);

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (q) {
      const safe = escapeRegex(q);
      const digits = q.replace(/\D/g, '');
      const orClauses: Record<string, unknown>[] = [
        { fullName: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
      ];
      if (digits) {
        orClauses.push({ phone: { $regex: escapeRegex(digits), $options: 'i' } });
      }
      filter.$or = orClauses;
    }

    const [docs, total] = await Promise.all([
      CustomerModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      CustomerModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
    ]);
    if (docs.length === 0) {
      return { items: [], total, page, limit, hasMore: false };
    }

    const customerIds = docs.map((d) => d._id);
    const vehicleCountsRaw = await VehicleModel.aggregate<{
      _id: mongoose.Types.ObjectId;
      count: number;
    }>([
      { $match: { customerId: { $in: customerIds } } },
      { $group: { _id: '$customerId', count: { $sum: 1 } } },
    ]).option({ maxTimeMS: DB_QUERY_TIMEOUT_MS });
    const vehicleCounts = new Map(
      vehicleCountsRaw.map((row) => [row._id.toString(), row.count]),
    );

    const spendMap = new Map<string, number>();
    if (role === 'OWNER') {
      const spendRaw = await InvoiceModel.aggregate<{
        _id: mongoose.Types.ObjectId;
        total: number;
      }>([
        {
          $match: {
            customerId: { $in: customerIds },
            $or: [{ status: 'paid' }, { paidAmountPaise: { $gt: 0 } }],
          },
        },
        {
          $group: {
            _id: '$customerId',
            total: {
              $sum: {
                $cond: [
                  { $gt: ['$paidAmountPaise', 0] },
                  '$paidAmountPaise',
                  { $cond: [{ $eq: ['$status', 'paid'] }, '$totalAmountPaise', 0] },
                ],
              },
            },
          },
        },
      ]).option({ maxTimeMS: DB_QUERY_TIMEOUT_MS });
      for (const row of spendRaw) {
        spendMap.set(row._id.toString(), row.total);
      }
    }

    const items = docs.map((c) => {
      const rec: WorkshopCustomerRecord = {
        id: c._id.toString(),
        name: c.fullName,
        phone: formatDisplayPhone(c.phone),
        email: c.email || '',
        vehiclesCount: vehicleCounts.get(c._id.toString()) || 0,
        totalSpentPaise: spendMap.get(c._id.toString()) || 0,
        lastVisit: (c.lastVisit || c.createdAt || new Date()).toISOString().slice(0, 10),
        status: c.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
      };
      return redactCustomerForRole(rec, role);
    });
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  }

  const qLower = q.toLowerCase();
  const filtered = getDemoStore().customers.filter((c) => {
    if (!qLower) return true;
    return (
      c.name.toLowerCase().includes(qLower) ||
      c.phone.toLowerCase().includes(qLower) ||
      c.email.toLowerCase().includes(qLower)
    );
  });
  return paginateArray(
    filtered.map((c) => redactCustomerForRole(c, role)),
    page,
    limit,
  );
}

export async function createDashboardCustomer(
  input: { name: string; phoneRaw: string; email: string },
  actor: SessionPayload,
): Promise<CustomerDto> {
  const digits = normalizePhone10(input.phoneRaw);
  if (!digits) {
    throw new WorkshopOperationError(
      400,
      'VALIDATION_FAILED',
      'Valid 10-digit Indian mobile number is required',
    );
  }

  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const existing = await CustomerModel.findOne({ phone: digits });
    if (existing) {
      throw new WorkshopOperationError(
        409,
        'DUPLICATE_PHONE',
        'Customer with this phone number already exists',
      );
    }

    const doc = await CustomerModel.create({
      fullName: input.name,
      phone: digits,
      email: input.email || undefined,
      status: 'ACTIVE',
      lastVisit: new Date(),
    });

    const record: WorkshopCustomerRecord = {
      id: doc._id.toString(),
      name: doc.fullName,
      phone: formatDisplayPhone(doc.phone),
      email: doc.email || '',
      vehiclesCount: 0,
      totalSpentPaise: 0,
      lastVisit: new Date().toISOString().slice(0, 10),
      status: 'ACTIVE',
    };

    await recordAuditLog({
      actor,
      action: 'CUSTOMER_REGISTERED',
      resourceType: 'Customer',
      resourceId: record.id,
      summary: `Registered walk-in customer ${record.name} (${record.phone}).`,
    });

    return redactCustomerForRole(record, actor.role);
  }

  const store = getDemoStore();
  if (store.customers.some((c) => c.phone.replace(/\D/g, '').endsWith(digits))) {
    throw new WorkshopOperationError(
      409,
      'DUPLICATE_PHONE',
      'Customer with this phone number already exists',
    );
  }

  const created: WorkshopCustomerRecord = {
    id: `cust-${Date.now()}`,
    name: input.name,
    phone: formatDisplayPhone(digits),
    email: input.email,
    vehiclesCount: 1,
    totalSpentPaise: 0,
    lastVisit: new Date().toISOString().slice(0, 10),
    status: 'ACTIVE',
  };
  store.customers.unshift(created);

  await recordAuditLog({
    actor,
    action: 'CUSTOMER_REGISTERED',
    resourceType: 'Customer',
    resourceId: created.id,
    summary: `Registered walk-in customer ${created.name} (${created.phone}).`,
  });

  return redactCustomerForRole(created, actor.role);
}

// ── VEHICLES ────────────────────────────────────────────────

export async function listDashboardVehicles(
  query: string,
  pagination?: PaginationParams,
): Promise<PaginatedResult<WorkshopVehicleDto>> {
  const mode = await requireStorageMode();
  const q = query.trim();
  const { page, limit, skip } = normalizePagination(pagination);

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (q) {
      const safe = escapeRegex(q);
      const matchingCustomers = await CustomerModel.find(
        { fullName: { $regex: safe, $options: 'i' } },
        '_id',
      )
        .limit(100)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean();
      const customerIds = matchingCustomers.map((c) => c._id);
      filter.$or = [
        { registrationNumber: { $regex: safe, $options: 'i' } },
        { make: { $regex: safe, $options: 'i' } },
        { model: { $regex: safe, $options: 'i' } },
        ...(customerIds.length > 0 ? [{ customerId: { $in: customerIds } }] : []),
      ];
    }

    const [docs, total] = await Promise.all([
      VehicleModel.find(filter)
        .populate('customerId', 'fullName phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      VehicleModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
    ]);
    const items = docs.map(mapVehicleDoc);
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  }

  const qLower = q.toLowerCase();
  const filtered = getDemoStore().vehicles.filter((v) => {
    if (!qLower) return true;
    return (
      v.registrationNumber.toLowerCase().includes(qLower) ||
      v.make.toLowerCase().includes(qLower) ||
      v.model.toLowerCase().includes(qLower) ||
      v.ownerName.toLowerCase().includes(qLower)
    );
  });
  return paginateArray(filtered, page, limit);
}

export async function createDashboardVehicle(
  input: {
    registrationNumber: string;
    make: string;
    model: string;
    year: number;
    fuelType: WorkshopVehicleDto['fuelType'];
    color: string;
    odometerKm: number;
    ownerName: string;
    ownerPhone: string;
  },
  actor: SessionPayload,
): Promise<WorkshopVehicleDto> {
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const existing = await VehicleModel.findOne({
      registrationNumber: input.registrationNumber,
    });
    if (existing) {
      throw new WorkshopOperationError(
        409,
        'DUPLICATE_VEHICLE',
        'Vehicle already registered',
      );
    }

    const cleanPhone = normalizePhone10(input.ownerPhone);
    let customer = cleanPhone ? await CustomerModel.findOne({ phone: cleanPhone }) : null;
    if (!customer && !cleanPhone) {
      customer = await CustomerModel.findOne({
        fullName: { $regex: `^${escapeRegex(input.ownerName)}$`, $options: 'i' },
      });
    }
    if (!customer) {
      if (!cleanPhone) {
        throw new WorkshopOperationError(
          400,
          'VALIDATION_FAILED',
          'Owner 10-digit mobile number is required to register a vehicle for a new customer',
        );
      }
      customer = await CustomerModel.create({
        fullName: input.ownerName,
        phone: cleanPhone,
        status: 'ACTIVE',
        lastVisit: new Date(),
      });
    }

    const doc = await VehicleModel.create({
      customerId: customer._id,
      registrationNumber: input.registrationNumber,
      make: input.make,
      model: input.model,
      year: input.year,
      fuelType: input.fuelType,
      color: input.color,
      odometerKm: input.odometerKm,
      lastServiceDate: new Date(),
    });

    const dto: WorkshopVehicleDto = {
      id: doc._id.toString(),
      registrationNumber: doc.registrationNumber,
      make: doc.make,
      model: doc.model,
      year: doc.year,
      fuelType: doc.fuelType,
      color: doc.color || 'Standard',
      odometerKm: doc.odometerKm || 0,
      ownerName: customer.fullName,
      ownerPhone: formatDisplayPhone(customer.phone),
      lastServiceDate: new Date().toISOString().slice(0, 10),
    };

    await recordAuditLog({
      actor,
      action: 'VEHICLE_REGISTERED',
      resourceType: 'Vehicle',
      resourceId: dto.registrationNumber,
      summary: `Added vehicle ${dto.registrationNumber} (${dto.make} ${dto.model}) for ${dto.ownerName}.`,
    });

    return dto;
  }

  const store = getDemoStore();
  if (store.vehicles.some((v) => v.registrationNumber === input.registrationNumber)) {
    throw new WorkshopOperationError(409, 'DUPLICATE_VEHICLE', 'Vehicle already registered');
  }

  const created: WorkshopVehicleDto = {
    id: `veh-${Date.now()}`,
    registrationNumber: input.registrationNumber,
    make: input.make,
    model: input.model,
    year: input.year,
    fuelType: input.fuelType,
    color: input.color,
    odometerKm: input.odometerKm,
    ownerName: input.ownerName,
    ownerPhone: input.ownerPhone ? formatDisplayPhone(input.ownerPhone) : 'Counter Registered',
    lastServiceDate: new Date().toISOString().slice(0, 10),
  };

  store.vehicles.unshift(created);
  await recordAuditLog({
    actor,
    action: 'VEHICLE_REGISTERED',
    resourceType: 'Vehicle',
    resourceId: created.registrationNumber,
    summary: `Added vehicle ${created.registrationNumber} (${input.make} ${input.model}) for ${input.ownerName}.`,
  });

  return created;
}

// ── JOB CARDS & ESTIMATES ───────────────────────────────────

export async function listDashboardJobCards(params: {
  statusFilter?: string;
  role: UserRole;
  page?: number;
  limit?: number;
}): Promise<{
  items: WorkshopJobCardDto[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  mechanics: Awaited<ReturnType<typeof listMechanics>>;
  partsCatalog: InventoryItemDto[];
}> {
  const mode = await requireStorageMode();
  const statusFilter = params.statusFilter?.toUpperCase();
  const mechanics = await listMechanics();
  const { page, limit, skip } = normalizePagination({
    page: params.page,
    limit: params.limit,
  });

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (
      statusFilter &&
      statusFilter !== 'ALL' &&
      statusFilter in JOB_STATUS_UI_TO_DB
    ) {
      filter.status = JOB_STATUS_UI_TO_DB[statusFilter as WorkshopJobCardDto['status']];
    }

    const [jobDocs, total, invDocs] = await Promise.all([
      JobCardModel.find(filter)
        .populate('customerId', 'fullName phone')
        .populate('vehicleId', 'registrationNumber make model year')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      JobCardModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
      InventoryItemModel.find().sort({ name: 1 }).limit(200).maxTimeMS(DB_QUERY_TIMEOUT_MS).lean(),
    ]);

    const items = jobDocs.map(mapJobCardDoc);
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
      mechanics,
      partsCatalog: invDocs.map((i) => redactInventoryForRole(mapInventoryDoc(i), params.role)),
    };
  }

  const store = getDemoStore();
  const filtered = store.jobCards.filter((jc) => {
    if (statusFilter && statusFilter !== 'ALL' && jc.status !== statusFilter) return false;
    return true;
  });
  const paged = paginateArray(filtered, page, limit);
  const partsCatalog = store.inventory.map((i) => redactInventoryForRole(i, params.role));
  return { ...paged, mechanics, partsCatalog };
}

export async function createDashboardJobCard(
  input: {
    registrationNumber: string;
    carModel: string;
    customerName: string;
    customerPhone: string;
    odometerIn: number;
    bayNumber: string;
    complaintNotes: string;
    assignedMechanicName?: string;
  },
  actor: SessionPayload,
): Promise<WorkshopJobCardDto> {
  if (
    input.assignedMechanicName &&
    !hasPermission(actor.role, PERMISSIONS.MECHANICS_ASSIGN, actor.permissions)
  ) {
    throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: mechanics:assign');
  }

  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();

    const [vehicleDoc, openBooking] = await Promise.all([
      VehicleModel.findOne({ registrationNumber: input.registrationNumber }).populate('customerId'),
      BookingModel.findOne({
        registrationNumber: input.registrationNumber,
        status: { $in: ['pending', 'confirmed'] },
      }).sort({ createdAt: -1 }),
    ]);

    const cleanPhone =
      normalizePhone10(input.customerPhone) ||
      normalizePhone10(openBooking?.customerPhone || '') ||
      normalizePhone10(
        (vehicleDoc?.customerId as unknown as { phone?: string } | null)?.phone || '',
      );

    let customerId: mongoose.Types.ObjectId | undefined =
      openBooking?.customerId ||
      (vehicleDoc?.customerId as unknown as { _id?: mongoose.Types.ObjectId } | null)?._id;

    if (!customerId && cleanPhone) {
      let customer = await CustomerModel.findOne({ phone: cleanPhone });
      if (!customer) {
        customer = await CustomerModel.create({
          fullName: input.customerName,
          phone: cleanPhone,
          lastVisit: new Date(),
          status: 'ACTIVE',
        });
      }
      customerId = customer._id;
    }

    let vehicleId: mongoose.Types.ObjectId | undefined = vehicleDoc?._id || openBooking?.vehicleId;
    if (!vehicleId && customerId) {
      const [makePart, ...restModel] = input.carModel.split(/\s+/);
      const createdVeh = await VehicleModel.create({
        customerId,
        registrationNumber: input.registrationNumber,
        make: makePart || 'Vehicle',
        model: restModel.join(' ') || input.carModel,
        year: new Date().getFullYear(),
        fuelType: 'PETROL',
        odometerKm: input.odometerIn,
        lastServiceDate: new Date(),
      });
      vehicleId = createdVeh._id;
    }

    const totalCount = await JobCardModel.countDocuments();
    let seq = 90 + totalCount;
    let cardNumber = `SRM-JC-${new Date().getFullYear()}-${String(seq).padStart(3, '0')}`;
    for (let i = 0; i < 8; i++) {
      if (!(await JobCardModel.exists({ jobCardNumber: cardNumber }))) break;
      seq += 1;
      cardNumber = `SRM-JC-${new Date().getFullYear()}-${String(seq).padStart(3, '0')}`;
    }

    const doc = await JobCardModel.create({
      jobCardNumber: cardNumber,
      bookingId: openBooking?._id || undefined,
      vehicleId: vehicleId || undefined,
      customerId: customerId || undefined,
      registrationNumber: input.registrationNumber,
      carModel: input.carModel,
      customerName: input.customerName,
      customerPhone: cleanPhone || input.customerPhone || 'On File',
      assignedSupervisorId: mongoose.Types.ObjectId.isValid(actor.userId)
        ? actor.userId
        : undefined,
      supervisorName: actor.fullName,
      assignedMechanicName: input.assignedMechanicName || undefined,
      bayNumber: input.bayNumber,
      status: 'diagnosis',
      complaintNotes: input.complaintNotes || 'Walk-in inspection requested',
      diagnosisNotes: 'Pending technician inspection checklist.',
      estimateStatus: 'none',
      odometerIn: input.odometerIn,
      odometerOut: undefined,
      estimatedCompletionLabel: 'Today 17:30',
      items: [
        {
          description: 'Multi-Point Workshop Inspection & Road Test',
          quantity: 1,
          hours: 1,
          unitPricePaise: 99900,
          isLabor: true,
        },
      ],
    });

    if (openBooking) {
      openBooking.status = 'in_progress';
      await openBooking.save();
    }

    await recordAuditLog({
      actor,
      action: 'JOB_CARD_CREATED',
      resourceType: 'JobCard',
      resourceId: doc.jobCardNumber,
      summary: `Opened ${doc.jobCardNumber} (${input.registrationNumber})${
        input.assignedMechanicName ? `, assigned to ${input.assignedMechanicName}` : ''
      }.`,
    });

    return mapJobCardDoc(doc);
  }

  const store = getDemoStore();
  const cardNumber = `SRM-JC-2026-${String(90 + store.jobCards.length).padStart(3, '0')}`;
  const created: WorkshopJobCardDto = {
    id: `jc-${Date.now()}`,
    cardNumber,
    registrationNumber: input.registrationNumber,
    carModel: input.carModel,
    customerName: input.customerName,
    customerPhone: input.customerPhone || 'On File',
    odometerIn: input.odometerIn,
    odometerOut: null,
    bayNumber: input.bayNumber,
    status: 'INSPECTION',
    complaintNotes: input.complaintNotes || 'Walk-in inspection requested',
    diagnosisNotes: 'Pending technician inspection checklist.',
    partsUsed: [],
    laborItems: [
      {
        description: 'Multi-Point Workshop Inspection & Road Test',
        hours: 1,
        amountPaise: 99900,
      },
    ],
    supervisorName: actor.fullName,
    assignedMechanicName: input.assignedMechanicName,
    estimateStatus: 'none',
    estimatedCompletion: 'Today 17:30',
    createdAt: new Date().toISOString(),
  };

  store.jobCards.unshift(created);

  await recordAuditLog({
    actor,
    action: 'JOB_CARD_CREATED',
    resourceType: 'JobCard',
    resourceId: created.cardNumber,
    summary: `Opened ${created.cardNumber} (${input.registrationNumber})${
      input.assignedMechanicName ? `, assigned to ${input.assignedMechanicName}` : ''
    }.`,
  });

  return created;
}

export async function updateDashboardJobCard(
  body: Record<string, unknown>,
  actor: SessionPayload,
): Promise<WorkshopJobCardDto> {
  const id = typeof body.id === 'string' ? body.id : '';
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { jobCardNumber: id.toUpperCase() };
    const jc = await JobCardModel.findOne(filter);
    if (!jc) {
      throw new WorkshopOperationError(404, 'NOT_FOUND', 'Job card not found');
    }

    const updatesSummary: string[] = [];

    if (typeof body.status === 'string') {
      const nextUiStatus = body.status.toUpperCase() as WorkshopJobCardDto['status'];
      if (!(nextUiStatus in JOB_STATUS_UI_TO_DB)) {
        throw new WorkshopOperationError(400, 'VALIDATION_FAILED', 'Invalid job card status');
      }
      jc.status = JOB_STATUS_UI_TO_DB[nextUiStatus];
      if (nextUiStatus === 'COMPLETED') {
        if (jc.odometerOut === null || jc.odometerOut === undefined) {
          jc.odometerOut = (jc.odometerIn || 0) + 4;
        }
        jc.actualCompletion = new Date();
        if (jc.vehicleId) {
          await VehicleModel.findByIdAndUpdate(jc.vehicleId, {
            $set: {
              lastServiceDate: new Date(),
              ...(jc.odometerOut ? { odometerKm: jc.odometerOut } : {}),
            },
          });
        }
        if (jc.bookingId) {
          await BookingModel.findByIdAndUpdate(jc.bookingId, { $set: { status: 'completed' } });
        }
      }
      updatesSummary.push(`status -> ${nextUiStatus}`);
    }

    if (typeof body.assignedMechanicName === 'string') {
      if (!hasPermission(actor.role, PERMISSIONS.MECHANICS_ASSIGN, actor.permissions)) {
        throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: mechanics:assign');
      }
      jc.assignedMechanicName = body.assignedMechanicName.trim() || undefined;
      updatesSummary.push(`mechanic -> ${jc.assignedMechanicName || 'Unassigned'}`);
    }

    if (typeof body.bayNumber === 'string' && body.bayNumber.trim()) {
      jc.bayNumber = body.bayNumber.trim();
      updatesSummary.push(`bay -> ${jc.bayNumber}`);
    }

    if (typeof body.diagnosisNotes === 'string') {
      jc.diagnosisNotes = body.diagnosisNotes.trim();
      updatesSummary.push('diagnosis updated');
    }

    if (typeof body.estimateStatus === 'string') {
      if (!hasPermission(actor.role, PERMISSIONS.ESTIMATES_MANAGE, actor.permissions)) {
        throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: estimates:manage');
      }
      const est = body.estimateStatus;
      if (est === 'none' || est === 'sent' || est === 'approved' || est === 'rejected') {
        jc.estimateStatus = est;
        updatesSummary.push(`estimate -> ${est}`);
      }
    }

    // Consume spare part atomically
    let decrementedStock: { id: mongoose.Types.ObjectId; qty: number } | null = null;
    if (body.consumePart && typeof body.consumePart === 'object') {
      if (!hasPermission(actor.role, PERMISSIONS.INVENTORY_CONSUME, actor.permissions)) {
        throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: inventory:consume');
      }
      const { inventoryId, quantity } = body.consumePart as { inventoryId?: string; quantity?: number };
      const qty = Math.max(1, Math.floor(Number(quantity) || 1));

      const invFilter =
        inventoryId && mongoose.Types.ObjectId.isValid(inventoryId)
          ? { _id: inventoryId }
          : { partNumber: String(inventoryId || '').toUpperCase() };

      const existingStock = await InventoryItemModel.findOne(invFilter);
      if (!existingStock) {
        throw new WorkshopOperationError(404, 'NOT_FOUND', 'Inventory item not found');
      }

      const updatedInv = await InventoryItemModel.findOneAndUpdate(
        { _id: existingStock._id, quantityInStock: { $gte: qty } },
        { $inc: { quantityInStock: -qty } },
        { new: true },
      );

      if (!updatedInv) {
        throw new WorkshopOperationError(
          409,
          'OUT_OF_STOCK',
          `Only ${existingStock.quantityInStock} units available`,
        );
      }

      updatedInv.stockLevel = computeStockLevelLower(
        updatedInv.quantityInStock,
        updatedInv.reorderLevel,
      );
      await updatedInv.save();
      decrementedStock = { id: updatedInv._id, qty };

      jc.items.push({
        inventoryItemId: updatedInv._id,
        partNumber: updatedInv.partNumber,
        description: updatedInv.name,
        quantity: qty,
        unitPricePaise: updatedInv.unitPricePaise,
        isLabor: false,
      });
      updatesSummary.push(`issued ${qty}x ${updatedInv.partNumber}`);
    }

    try {
      await jc.save();
    } catch (err) {
      if (decrementedStock) {
        await InventoryItemModel.findByIdAndUpdate(decrementedStock.id, {
          $inc: { quantityInStock: decrementedStock.qty },
        });
      }
      throw err;
    }

    // Sync EstimateModel if linked customerId and vehicleId exist
    if (
      jc.customerId &&
      jc.vehicleId &&
      jc.estimateStatus &&
      jc.estimateStatus !== 'none'
    ) {
      const settings = await getBusinessSettings();
      const subtotalPaise = jc.items.reduce(
        (s, item) => s + item.unitPricePaise * item.quantity,
        0,
      );
      const taxAmountPaise = settings.gstEnabled
        ? Math.round(subtotalPaise * (settings.gstRatePercent / 100))
        : 0;
      const estimateNumber = `EST-${jc.jobCardNumber}`;
      const mappedEstStatus =
        jc.estimateStatus === 'sent'
          ? 'sent'
          : jc.estimateStatus === 'approved'
            ? 'approved'
            : jc.estimateStatus === 'rejected'
              ? 'rejected'
              : 'draft';

      await EstimateModel.findOneAndUpdate(
        { jobCardId: jc._id },
        {
          $set: {
            customerId: jc.customerId,
            vehicleId: jc.vehicleId,
            items: jc.items.map((i) => ({
              description: i.description,
              quantity: i.quantity,
              unitPricePaise: i.unitPricePaise,
              isLabor: i.isLabor,
            })),
            subtotalPaise,
            taxAmountPaise,
            totalAmountPaise: subtotalPaise + taxAmountPaise,
            status: mappedEstStatus,
          },
          $setOnInsert: { estimateNumber },
        },
        { upsert: true, new: true },
      );
    }

    await recordAuditLog({
      actor,
      action: 'JOB_CARD_UPDATED',
      resourceType: 'JobCard',
      resourceId: jc.jobCardNumber,
      summary: `Updated ${jc.jobCardNumber}: ${updatesSummary.join(', ') || 'details saved'}.`,
    });

    const populated = await JobCardModel.findById(jc._id)
      .populate('customerId', 'fullName phone')
      .populate('vehicleId', 'registrationNumber make model year')
      .lean();
    return mapJobCardDoc(populated || jc);
  }

  // Demo mode handler
  const store = getDemoStore();
  const jc = store.jobCards.find((j) => j.id === id);
  if (!jc) {
    throw new WorkshopOperationError(404, 'NOT_FOUND', 'Job card not found');
  }

  const updatesSummary: string[] = [];

  if (typeof body.status === 'string') {
    const nextStatus = body.status.toUpperCase() as WorkshopJobCardDto['status'];
    if (!(nextStatus in JOB_STATUS_UI_TO_DB)) {
      throw new WorkshopOperationError(400, 'VALIDATION_FAILED', 'Invalid job card status');
    }
    jc.status = nextStatus;
    if (nextStatus === 'COMPLETED' && jc.odometerOut === null) {
      jc.odometerOut = jc.odometerIn + 4;
    }
    updatesSummary.push(`status -> ${nextStatus}`);
  }

  if (typeof body.assignedMechanicName === 'string') {
    if (!hasPermission(actor.role, PERMISSIONS.MECHANICS_ASSIGN, actor.permissions)) {
      throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: mechanics:assign');
    }
    jc.assignedMechanicName = body.assignedMechanicName.trim() || undefined;
    updatesSummary.push(`mechanic -> ${jc.assignedMechanicName || 'Unassigned'}`);
  }

  if (typeof body.bayNumber === 'string' && body.bayNumber.trim()) {
    jc.bayNumber = body.bayNumber.trim();
    updatesSummary.push(`bay -> ${jc.bayNumber}`);
  }

  if (typeof body.diagnosisNotes === 'string') {
    jc.diagnosisNotes = body.diagnosisNotes.trim();
    updatesSummary.push('diagnosis updated');
  }

  if (typeof body.estimateStatus === 'string') {
    if (!hasPermission(actor.role, PERMISSIONS.ESTIMATES_MANAGE, actor.permissions)) {
      throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: estimates:manage');
    }
    const est = body.estimateStatus as NonNullable<WorkshopJobCardDto['estimateStatus']>;
    if (['none', 'sent', 'approved', 'rejected'].includes(est)) {
      jc.estimateStatus = est;
      updatesSummary.push(`estimate -> ${est}`);
    }
  }

  if (body.consumePart && typeof body.consumePart === 'object') {
    if (!hasPermission(actor.role, PERMISSIONS.INVENTORY_CONSUME, actor.permissions)) {
      throw new WorkshopOperationError(403, 'FORBIDDEN', 'Missing permission: inventory:consume');
    }
    const { inventoryId, quantity } = body.consumePart as { inventoryId?: string; quantity?: number };
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const stockItem = store.inventory.find((i) => i.id === inventoryId);
    if (!stockItem) {
      throw new WorkshopOperationError(404, 'NOT_FOUND', 'Inventory item not found');
    }
    if (stockItem.quantityInStock < qty) {
      throw new WorkshopOperationError(
        409,
        'OUT_OF_STOCK',
        `Only ${stockItem.quantityInStock} units available`,
      );
    }
    stockItem.quantityInStock -= qty;
    stockItem.stockLevel = computeStockLevelUpper(
      stockItem.quantityInStock,
      stockItem.reorderLevel,
    );

    jc.partsUsed.push({
      name: stockItem.name,
      partNumber: stockItem.partNumber,
      quantity: qty,
      unitPricePaise: stockItem.unitPricePaise,
    });
    updatesSummary.push(`issued ${qty}x ${stockItem.partNumber}`);
  }

  await recordAuditLog({
    actor,
    action: 'JOB_CARD_UPDATED',
    resourceType: 'JobCard',
    resourceId: jc.cardNumber,
    summary: `Updated ${jc.cardNumber}: ${updatesSummary.join(', ') || 'details saved'}.`,
  });

  return jc;
}

// ── INVENTORY ───────────────────────────────────────────────

export async function listDashboardInventory(
  query: string,
  role: UserRole,
  pagination?: PaginationParams,
): Promise<PaginatedResult<InventoryItemDto>> {
  const mode = await requireStorageMode();
  const q = query.trim();
  const { page, limit, skip } = normalizePagination(pagination);

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (q) {
      const safe = escapeRegex(q);
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { partNumber: { $regex: safe, $options: 'i' } },
        { category: { $regex: safe, $options: 'i' } },
      ];
    }
    const [docs, total] = await Promise.all([
      InventoryItemModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      InventoryItemModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
    ]);
    const items = docs.map((doc) => redactInventoryForRole(mapInventoryDoc(doc), role));
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  }

  const qLower = q.toLowerCase();
  const filtered = getDemoStore().inventory.filter((item) => {
    if (!qLower) return true;
    return (
      item.name.toLowerCase().includes(qLower) ||
      item.partNumber.toLowerCase().includes(qLower) ||
      item.category.toLowerCase().includes(qLower)
    );
  });
  return paginateArray(
    filtered.map((item) => redactInventoryForRole(item, role)),
    page,
    limit,
  );
}

export async function createDashboardInventoryItem(
  input: {
    partNumber: string;
    name: string;
    category: string;
    quantityInStock: number;
    reorderLevel: number;
    unitPricePaise: number;
    costPricePaise: number;
    supplier: string;
    shelfLocation: string;
  },
  actor: SessionPayload,
): Promise<InventoryItemDto> {
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const existing = await InventoryItemModel.findOne({ partNumber: input.partNumber });
    if (existing) {
      throw new WorkshopOperationError(409, 'DUPLICATE_SKU', 'Part number already exists');
    }
    const createdDoc = await InventoryItemModel.create({
      partNumber: input.partNumber,
      name: input.name,
      category: input.category,
      quantityInStock: input.quantityInStock,
      reorderLevel: input.reorderLevel,
      unitPricePaise: input.unitPricePaise,
      costPricePaise: input.costPricePaise,
      supplier: input.supplier,
      shelfLocation: input.shelfLocation,
      stockLevel: computeStockLevelLower(input.quantityInStock, input.reorderLevel),
    });

    await recordAuditLog({
      actor,
      action: 'INVENTORY_SKU_CREATED',
      resourceType: 'InventoryItem',
      resourceId: createdDoc.partNumber,
      summary: `Added SKU ${createdDoc.partNumber} (${createdDoc.name}), qty ${createdDoc.quantityInStock}.`,
    });

    return redactInventoryForRole(mapInventoryDoc(createdDoc), actor.role);
  }

  const store = getDemoStore();
  if (store.inventory.some((i) => i.partNumber === input.partNumber)) {
    throw new WorkshopOperationError(409, 'DUPLICATE_SKU', 'Part number already exists');
  }

  const created: WorkshopInventoryRecord = {
    id: `inv-${Date.now()}`,
    partNumber: input.partNumber,
    name: input.name,
    category: input.category as WorkshopInventoryRecord['category'],
    quantityInStock: input.quantityInStock,
    reorderLevel: input.reorderLevel,
    unitPricePaise: input.unitPricePaise,
    costPricePaise: input.costPricePaise,
    supplier: input.supplier,
    shelfLocation: input.shelfLocation,
    stockLevel: computeStockLevelUpper(input.quantityInStock, input.reorderLevel),
  };

  store.inventory.unshift(created);

  await recordAuditLog({
    actor,
    action: 'INVENTORY_SKU_CREATED',
    resourceType: 'InventoryItem',
    resourceId: created.partNumber,
    summary: `Added SKU ${created.partNumber} (${created.name}), qty ${created.quantityInStock}.`,
  });

  return redactInventoryForRole(created, actor.role);
}

export async function consumeDashboardInventoryItem(
  input: { id: string; quantity: number; jobCardNumber: string },
  actor: SessionPayload,
): Promise<InventoryItemDto> {
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter = mongoose.Types.ObjectId.isValid(input.id)
      ? { _id: input.id }
      : { partNumber: input.id.toUpperCase() };
    const existing = await InventoryItemModel.findOne(filter);
    if (!existing) {
      throw new WorkshopOperationError(404, 'NOT_FOUND', 'Part not found');
    }

    const updated = await InventoryItemModel.findOneAndUpdate(
      { _id: existing._id, quantityInStock: { $gte: input.quantity } },
      { $inc: { quantityInStock: -input.quantity } },
      { new: true },
    );
    if (!updated) {
      throw new WorkshopOperationError(
        409,
        'INSUFFICIENT_STOCK',
        `Only ${existing.quantityInStock} left in stock`,
      );
    }

    updated.stockLevel = computeStockLevelLower(updated.quantityInStock, updated.reorderLevel);
    await updated.save();

    await recordAuditLog({
      actor,
      action: 'INVENTORY_CONSUMED',
      resourceType: 'InventoryItem',
      resourceId: updated.partNumber,
      summary: `Issued ${input.quantity}x ${updated.partNumber} to ${input.jobCardNumber}. Remaining stock: ${updated.quantityInStock}.`,
    });

    return redactInventoryForRole(mapInventoryDoc(updated), actor.role);
  }

  const item = getDemoStore().inventory.find((i) => i.id === input.id);
  if (!item) {
    throw new WorkshopOperationError(404, 'NOT_FOUND', 'Part not found');
  }
  if (item.quantityInStock < input.quantity) {
    throw new WorkshopOperationError(
      409,
      'INSUFFICIENT_STOCK',
      `Only ${item.quantityInStock} left in stock`,
    );
  }

  item.quantityInStock -= input.quantity;
  item.stockLevel = computeStockLevelUpper(item.quantityInStock, item.reorderLevel);

  await recordAuditLog({
    actor,
    action: 'INVENTORY_CONSUMED',
    resourceType: 'InventoryItem',
    resourceId: item.partNumber,
    summary: `Issued ${input.quantity}x ${item.partNumber} to ${input.jobCardNumber}. Remaining stock: ${item.quantityInStock}.`,
  });

  return redactInventoryForRole(item, actor.role);
}

export async function updateDashboardInventoryItem(
  input: {
    id: string;
    quantityInStock?: number;
    addStock?: number;
    costPricePaise?: number;
    unitPricePaise?: number;
  },
  actor: SessionPayload,
): Promise<InventoryItemDto> {
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter = mongoose.Types.ObjectId.isValid(input.id)
      ? { _id: input.id }
      : { partNumber: input.id.toUpperCase() };
    const item = await InventoryItemModel.findOne(filter);
    if (!item) {
      throw new WorkshopOperationError(404, 'NOT_FOUND', 'Part not found');
    }

    if (typeof input.quantityInStock === 'number' && input.quantityInStock >= 0) {
      item.quantityInStock = Math.floor(input.quantityInStock);
    } else if (typeof input.addStock === 'number' && input.addStock > 0) {
      item.quantityInStock += Math.floor(input.addStock);
    }
    if (typeof input.costPricePaise === 'number' && input.costPricePaise >= 0) {
      item.costPricePaise = Math.round(input.costPricePaise);
    }
    if (typeof input.unitPricePaise === 'number' && input.unitPricePaise >= 0) {
      item.unitPricePaise = Math.round(input.unitPricePaise);
    }

    await item.save();

    await recordAuditLog({
      actor,
      action: 'INVENTORY_UPDATED_BY_ADMIN',
      resourceType: 'InventoryItem',
      resourceId: item.partNumber,
      summary: `Admin updated pricing/stock for ${item.partNumber} (Qty: ${item.quantityInStock}).`,
    });

    return redactInventoryForRole(mapInventoryDoc(item), actor.role);
  }

  const item = getDemoStore().inventory.find((i) => i.id === input.id);
  if (!item) {
    throw new WorkshopOperationError(404, 'NOT_FOUND', 'Part not found');
  }

  if (typeof input.quantityInStock === 'number' && input.quantityInStock >= 0) {
    item.quantityInStock = Math.floor(input.quantityInStock);
  } else if (typeof input.addStock === 'number' && input.addStock > 0) {
    item.quantityInStock += Math.floor(input.addStock);
  }
  if (typeof input.costPricePaise === 'number' && input.costPricePaise >= 0) {
    item.costPricePaise = Math.round(input.costPricePaise);
  }
  if (typeof input.unitPricePaise === 'number' && input.unitPricePaise >= 0) {
    item.unitPricePaise = Math.round(input.unitPricePaise);
  }
  item.stockLevel = computeStockLevelUpper(item.quantityInStock, item.reorderLevel);

  await recordAuditLog({
    actor,
    action: 'INVENTORY_UPDATED_BY_ADMIN',
    resourceType: 'InventoryItem',
    resourceId: item.partNumber,
    summary: `Admin updated pricing/stock for ${item.partNumber} (Qty: ${item.quantityInStock}).`,
  });

  return redactInventoryForRole(item, actor.role);
}

// ── INVOICES ────────────────────────────────────────────────

function recalculateInvoiceTotals(params: {
  subtotalPaise: number;
  discountPaise: number;
  gstEnabled: boolean;
  gstRatePercent: number;
}) {
  const safeDiscount = Math.min(
    params.subtotalPaise,
    Math.max(0, Math.round(params.discountPaise)),
  );
  const taxable = Math.max(0, params.subtotalPaise - safeDiscount);
  const gstPaise = params.gstEnabled
    ? Math.round(taxable * (params.gstRatePercent / 100))
    : 0;
  return {
    discountPaise: safeDiscount,
    gstPaise,
    totalAmountPaise: taxable + gstPaise,
  };
}

export async function listDashboardInvoices(
  statusFilter?: string,
  pagination?: PaginationParams,
) {
  const mode = await requireStorageMode();
  const settings = await getBusinessSettings();
  const filterKey = statusFilter?.toUpperCase();
  const { page, limit, skip } = normalizePagination(pagination);

  let paged: PaginatedResult<WorkshopInvoiceDto>;
  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (filterKey === 'PENDING_DISCOUNT') {
      filter.discountApprovalStatus = 'pending';
    } else if (filterKey && filterKey !== 'ALL' && filterKey in INVOICE_UI_TO_DB) {
      filter.status = INVOICE_UI_TO_DB[filterKey as WorkshopInvoiceDto['status']];
    }
    const [docs, total] = await Promise.all([
      InvoiceModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      InvoiceModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
    ]);
    const items = docs.map(mapInvoiceDoc);
    paged = {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  } else {
    const filtered = getDemoStore().invoices.filter((inv) => {
      if (filterKey === 'PENDING_DISCOUNT') {
        return inv.discountApprovalStatus === 'pending';
      }
      if (filterKey && filterKey !== 'ALL' && inv.status !== filterKey) {
        return false;
      }
      return true;
    });
    paged = paginateArray(filtered, page, limit);
  }

  return {
    ...paged,
    discountPolicy: {
      managerMaxDiscountPercent: settings.managerMaxDiscountPercent,
      managerMaxDiscountPaise: settings.managerMaxDiscountPaise,
      gstEnabled: settings.gstEnabled,
      gstRatePercent: settings.gstRatePercent,
    },
  };
}

export async function createDashboardInvoice(
  input: {
    jobCardNumber: string;
    customerName: string;
    customerPhone: string;
    registrationNumber: string;
    carModel: string;
    subtotalPaise: number;
    discountPaise: number;
    submitForApproval: boolean;
  },
  actor: SessionPayload,
): Promise<{ invoice: WorkshopInvoiceDto; approvalRequired: boolean }> {
  const mode = await requireStorageMode();
  const settings = await getBusinessSettings();

  const policyCheck = evaluateDiscountPolicy({
    role: actor.role,
    subtotalPaise: input.subtotalPaise,
    discountPaise: input.discountPaise,
    managerMaxDiscountPercent: settings.managerMaxDiscountPercent,
    managerMaxDiscountPaise: settings.managerMaxDiscountPaise,
  });

  if (!policyCheck.allowed && !input.submitForApproval) {
    throw new WorkshopOperationError(
      403,
      'DISCOUNT_LIMIT_EXCEEDED',
      policyCheck.reason ||
        'Requested discount exceeds Manager limit and requires Admin approval.',
    );
  }

  const appliedDiscount = policyCheck.allowed ? input.discountPaise : 0;
  const { gstPaise, totalAmountPaise } = recalculateInvoiceTotals({
    subtotalPaise: input.subtotalPaise,
    discountPaise: appliedDiscount,
    gstEnabled: settings.gstEnabled,
    gstRatePercent: settings.gstRatePercent,
  });

  if (mode === 'mongodb') {
    await connectToDatabase();

    const jcDoc = input.jobCardNumber
      ? await JobCardModel.findOne({ jobCardNumber: input.jobCardNumber.toUpperCase() })
      : null;
    const vehDoc = await VehicleModel.findOne({ registrationNumber: input.registrationNumber });
    const cleanPhone = normalizePhone10(input.customerPhone);
    const custDoc =
      (jcDoc?.customerId ? await CustomerModel.findById(jcDoc.customerId) : null) ||
      (vehDoc?.customerId ? await CustomerModel.findById(vehDoc.customerId) : null) ||
      (cleanPhone ? await CustomerModel.findOne({ phone: cleanPhone }) : null);

    const existingCount = await InvoiceModel.countDocuments();
    let seq = 90 + existingCount;
    let invoiceNumber = `${settings.invoicePrefix}${String(seq).padStart(3, '0')}`;
    for (let i = 0; i < 8; i++) {
      if (!(await InvoiceModel.exists({ invoiceNumber: invoiceNumber.toUpperCase() }))) break;
      seq += 1;
      invoiceNumber = `${settings.invoicePrefix}${String(seq).padStart(3, '0')}`;
    }

    const today = new Date().toISOString().slice(0, 10);
    const resolvedJcNumber =
      jcDoc?.jobCardNumber || input.jobCardNumber || `SRM-JC-${new Date().getFullYear()}-${String(seq).padStart(3, '0')}`;

    const invoiceItems =
      jcDoc && jcDoc.items.length > 0
        ? jcDoc.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPricePaise: item.unitPricePaise,
            isLabor: item.isLabor,
          }))
        : [
            {
              description: `Workshop Service & Repairs (${resolvedJcNumber})`,
              quantity: 1,
              unitPricePaise: input.subtotalPaise,
              isLabor: false,
            },
          ];

    const createdDoc = await InvoiceModel.create({
      invoiceNumber: invoiceNumber.toUpperCase(),
      jobCardId: jcDoc?._id || undefined,
      jobCardNumber: resolvedJcNumber.toUpperCase(),
      customerId: custDoc?._id || undefined,
      customerName: input.customerName,
      customerPhone: cleanPhone || input.customerPhone || 'On File',
      vehicleId: vehDoc?._id || undefined,
      registrationNumber: input.registrationNumber,
      carModel: input.carModel || 'Passenger Vehicle',
      issueDate: today,
      dueDate: new Date(),
      items: invoiceItems,
      subtotalPaise: input.subtotalPaise,
      taxAmountPaise: gstPaise,
      discountAmountPaise: appliedDiscount,
      discountApprovalStatus: policyCheck.requiresApproval
        ? 'pending'
        : appliedDiscount > 0
          ? 'approved'
          : 'none',
      requestedDiscountPaise: policyCheck.requiresApproval ? input.discountPaise : 0,
      discountRequestedBy: policyCheck.requiresApproval ? actor.fullName : undefined,
      discountApprovedBy: appliedDiscount > 0 && actor.role === 'OWNER' ? actor.fullName : undefined,
      totalAmountPaise,
      paidAmountPaise: 0,
      status: policyCheck.requiresApproval ? 'draft' : 'issued',
    });

    const dto = mapInvoiceDoc(createdDoc);
    await recordAuditLog({
      actor,
      action: policyCheck.requiresApproval ? 'DISCOUNT_APPROVAL_REQUESTED' : 'INVOICE_CREATED',
      resourceType: 'Invoice',
      resourceId: dto.invoiceNumber,
      summary: policyCheck.requiresApproval
        ? `Created draft ${dto.invoiceNumber} requesting ₹${Math.round(
            input.discountPaise / 100,
          )} discount for Admin approval.`
        : `Issued GST invoice ${dto.invoiceNumber} (${input.registrationNumber}) for ₹${Math.round(
            totalAmountPaise / 100,
          )}.`,
    });

    return { invoice: dto, approvalRequired: policyCheck.requiresApproval };
  }

  const store = getDemoStore();
  const nextNum = String(90 + store.invoices.length).padStart(3, '0');
  const today = new Date().toISOString().slice(0, 10);

  const created: WorkshopInvoiceDto = {
    id: `invc-${Date.now()}`,
    invoiceNumber: `${settings.invoicePrefix}${nextNum}`,
    jobCardNumber: input.jobCardNumber || `SRM-JC-2026-${nextNum}`,
    customerName: input.customerName,
    customerPhone: input.customerPhone || 'On File',
    registrationNumber: input.registrationNumber,
    carModel: input.carModel || 'Passenger Vehicle',
    issueDate: today,
    dueDate: today,
    subtotalPaise: input.subtotalPaise,
    gstPaise,
    discountPaise: appliedDiscount,
    discountApprovalStatus: policyCheck.requiresApproval
      ? 'pending'
      : appliedDiscount > 0
        ? 'approved'
        : 'none',
    requestedDiscountPaise: policyCheck.requiresApproval ? input.discountPaise : undefined,
    totalAmountPaise,
    status: policyCheck.requiresApproval ? 'DRAFT' : 'SENT',
  };

  store.invoices.unshift(created);
  await recordAuditLog({
    actor,
    action: policyCheck.requiresApproval ? 'DISCOUNT_APPROVAL_REQUESTED' : 'INVOICE_CREATED',
    resourceType: 'Invoice',
    resourceId: created.invoiceNumber,
    summary: policyCheck.requiresApproval
      ? `Created draft ${created.invoiceNumber} requesting ₹${Math.round(
          input.discountPaise / 100,
        )} discount for Admin approval.`
      : `Issued GST invoice ${created.invoiceNumber} (${input.registrationNumber}) for ₹${Math.round(
          totalAmountPaise / 100,
        )}.`,
  });

  return { invoice: created, approvalRequired: policyCheck.requiresApproval };
}

export async function updateDashboardInvoice(
  input: {
    id: string;
    action: string;
    discountPaise?: number;
    status?: WorkshopInvoiceDto['status'];
  },
  actor: SessionPayload,
): Promise<WorkshopInvoiceDto> {
  const mode = await requireStorageMode();
  const settings = await getBusinessSettings();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter = mongoose.Types.ObjectId.isValid(input.id)
      ? { _id: input.id }
      : { invoiceNumber: input.id.toUpperCase() };
    const inv = await InvoiceModel.findOne(filter);
    if (!inv) {
      throw new WorkshopOperationError(404, 'NOT_FOUND', 'Invoice not found');
    }

    if (input.action === 'APPROVE_DISCOUNT' || input.action === 'REJECT_DISCOUNT') {
      if (input.action === 'APPROVE_DISCOUNT') {
        const approvedDiscount =
          typeof input.discountPaise === 'number'
            ? input.discountPaise
            : inv.requestedDiscountPaise ?? inv.discountAmountPaise;
        const totals = recalculateInvoiceTotals({
          subtotalPaise: inv.subtotalPaise,
          discountPaise: approvedDiscount,
          gstEnabled: settings.gstEnabled,
          gstRatePercent: settings.gstRatePercent,
        });
        inv.discountAmountPaise = totals.discountPaise;
        inv.taxAmountPaise = totals.gstPaise;
        inv.totalAmountPaise = totals.totalAmountPaise;
        inv.discountApprovalStatus = 'approved';
        inv.discountApprovedBy = actor.fullName;
        inv.requestedDiscountPaise = 0;
        if (inv.status === 'draft') inv.status = 'issued';
        await inv.save();

        await recordAuditLog({
          actor,
          action: 'DISCOUNT_APPROVED',
          resourceType: 'Invoice',
          resourceId: inv.invoiceNumber,
          summary: `Admin approved ₹${Math.round(totals.discountPaise / 100)} discount on ${
            inv.invoiceNumber
          }.`,
        });
      } else {
        inv.discountApprovalStatus = 'rejected';
        inv.requestedDiscountPaise = 0;
        await inv.save();

        await recordAuditLog({
          actor,
          action: 'DISCOUNT_REJECTED',
          resourceType: 'Invoice',
          resourceId: inv.invoiceNumber,
          summary: `Admin rejected requested discount on ${inv.invoiceNumber}.`,
        });
      }
      return mapInvoiceDoc(inv);
    }

    if (!input.status || !(input.status in INVOICE_UI_TO_DB)) {
      throw new WorkshopOperationError(
        400,
        'VALIDATION_FAILED',
        'Valid invoice status required',
      );
    }

    inv.status = INVOICE_UI_TO_DB[input.status];
    await inv.save();
    await recordAuditLog({
      actor,
      action: 'INVOICE_STATUS_UPDATED',
      resourceType: 'Invoice',
      resourceId: inv.invoiceNumber,
      summary: `Updated invoice ${inv.invoiceNumber} status to ${input.status}.`,
    });
    return mapInvoiceDoc(inv);
  }

  const inv = getDemoStore().invoices.find((i) => i.id === input.id);
  if (!inv) {
    throw new WorkshopOperationError(404, 'NOT_FOUND', 'Invoice not found');
  }

  if (input.action === 'APPROVE_DISCOUNT' || input.action === 'REJECT_DISCOUNT') {
    if (input.action === 'APPROVE_DISCOUNT') {
      const approvedDiscount =
        typeof input.discountPaise === 'number'
          ? input.discountPaise
          : inv.requestedDiscountPaise ?? inv.discountPaise;
      const totals = recalculateInvoiceTotals({
        subtotalPaise: inv.subtotalPaise,
        discountPaise: approvedDiscount,
        gstEnabled: settings.gstEnabled,
        gstRatePercent: settings.gstRatePercent,
      });
      inv.discountPaise = totals.discountPaise;
      inv.gstPaise = totals.gstPaise;
      inv.totalAmountPaise = totals.totalAmountPaise;
      inv.discountApprovalStatus = 'approved';
      inv.requestedDiscountPaise = undefined;
      if (inv.status === 'DRAFT') inv.status = 'SENT';

      await recordAuditLog({
        actor,
        action: 'DISCOUNT_APPROVED',
        resourceType: 'Invoice',
        resourceId: inv.invoiceNumber,
        summary: `Admin approved ₹${Math.round(totals.discountPaise / 100)} discount on ${
          inv.invoiceNumber
        }.`,
      });
    } else {
      inv.discountApprovalStatus = 'rejected';
      inv.requestedDiscountPaise = undefined;
      await recordAuditLog({
        actor,
        action: 'DISCOUNT_REJECTED',
        resourceType: 'Invoice',
        resourceId: inv.invoiceNumber,
        summary: `Admin rejected requested discount on ${inv.invoiceNumber}.`,
      });
    }
    return inv;
  }

  if (!input.status || !['DRAFT', 'SENT', 'PAID', 'OVERDUE'].includes(input.status)) {
    throw new WorkshopOperationError(400, 'VALIDATION_FAILED', 'Valid invoice status required');
  }

  inv.status = input.status;
  await recordAuditLog({
    actor,
    action: 'INVOICE_STATUS_UPDATED',
    resourceType: 'Invoice',
    resourceId: inv.invoiceNumber,
    summary: `Updated invoice ${inv.invoiceNumber} status to ${input.status}.`,
  });
  return inv;
}

// ── PAYMENTS ────────────────────────────────────────────────

export async function listDashboardPayments(
  pagination?: PaginationParams,
): Promise<PaginatedResult<WorkshopPaymentDto>> {
  const mode = await requireStorageMode();
  const { page, limit, skip } = normalizePagination(pagination);

  if (mode === 'mongodb') {
    await connectToDatabase();
    const [docs, total] = await Promise.all([
      PaymentModel.find()
        .sort({ paidAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      PaymentModel.countDocuments().maxTimeMS(DB_QUERY_TIMEOUT_MS),
    ]);
    const items = docs.map(mapPaymentDoc);
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    };
  }
  return paginateArray(getDemoStore().payments, page, limit);
}

export async function recordDashboardPayment(
  input: {
    invoiceNumber: string;
    customerName: string;
    amountPaise: number;
    paymentMethod: WorkshopPaymentDto['paymentMethod'];
    transactionReference: string;
  },
  actor: SessionPayload,
): Promise<WorkshopPaymentDto> {
  const mode = await requireStorageMode();
  const cleanTxRef = input.transactionReference.trim();

  if (mode === 'mongodb') {
    await connectToDatabase();
    const inv = await InvoiceModel.findOne({ invoiceNumber: input.invoiceNumber }).maxTimeMS(
      DB_QUERY_TIMEOUT_MS,
    );
    if (!inv) {
      throw new WorkshopOperationError(
        404,
        'INVOICE_NOT_FOUND',
        `Invoice ${input.invoiceNumber} not found`,
      );
    }

    if (inv.status === 'cancelled') {
      throw new WorkshopOperationError(
        409,
        'INVOICE_CANCELLED',
        `Invoice ${inv.invoiceNumber} is cancelled and cannot accept payments`,
      );
    }

    const existingPaid = inv.paidAmountPaise || 0;
    const remainingBalance = Math.max(0, (inv.totalAmountPaise || 0) - existingPaid);
    if (inv.status === 'paid' || remainingBalance <= 0) {
      throw new WorkshopOperationError(
        409,
        'INVOICE_ALREADY_PAID',
        `Invoice ${inv.invoiceNumber} is already paid in full.`,
      );
    }

    if (input.amountPaise > remainingBalance) {
      throw new WorkshopOperationError(
        409,
        'OVERPAYMENT_REJECTED',
        `Payment exceeds remaining balance (₹${Math.round(remainingBalance / 100)} due on ${inv.invoiceNumber}).`,
      );
    }

    if (cleanTxRef) {
      const duplicatePayment = await PaymentModel.findOne({
        invoiceId: inv._id,
        transactionRef: cleanTxRef,
        status: { $ne: 'failed' },
      })
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean();
      if (duplicatePayment) {
        throw new WorkshopOperationError(
          409,
          'DUPLICATE_PAYMENT',
          `Payment reference "${cleanTxRef}" is already recorded for invoice ${inv.invoiceNumber}.`,
        );
      }
    }

    const maxAllowedPaidBefore = Math.max(0, (inv.totalAmountPaise || 0) - input.amountPaise);
    const claimedInv = await InvoiceModel.findOneAndUpdate(
      {
        _id: inv._id,
        status: { $nin: ['paid', 'cancelled'] },
        paidAmountPaise: { $lte: maxAllowedPaidBefore },
      },
      { $inc: { paidAmountPaise: input.amountPaise } },
      { new: true },
    ).maxTimeMS(DB_QUERY_TIMEOUT_MS);

    if (!claimedInv) {
      throw new WorkshopOperationError(
        409,
        'OVERPAYMENT_REJECTED',
        `Unable to apply payment to ${inv.invoiceNumber}; remaining balance changed concurrently.`,
      );
    }

    const totalCount = await PaymentModel.countDocuments().maxTimeMS(DB_QUERY_TIMEOUT_MS);
    let seq = 8801 + totalCount;
    let paymentId = `SRM-PAY-${seq}`;
    for (let i = 0; i < 8; i++) {
      if (!(await PaymentModel.exists({ paymentId }))) break;
      seq += 1;
      paymentId = `SRM-PAY-${seq}`;
    }

    let paymentDoc;
    try {
      paymentDoc = await PaymentModel.create({
        paymentId,
        invoiceId: inv._id,
        invoiceNumber: inv.invoiceNumber,
        customerName: input.customerName || inv.customerName || 'Workshop Customer',
        amountPaise: input.amountPaise,
        status: 'paid',
        paymentMethod: PAYMENT_METHOD_UI_TO_DB[input.paymentMethod] || 'upi',
        transactionRef: cleanTxRef || input.transactionReference,
        receivedBy: mongoose.Types.ObjectId.isValid(actor.userId)
          ? actor.userId
          : undefined,
        paidAt: new Date(),
      });
    } catch (err) {
      await InvoiceModel.findByIdAndUpdate(inv._id, {
        $inc: { paidAmountPaise: -input.amountPaise },
      }).catch(() => undefined);
      throw err;
    }

    if ((claimedInv.paidAmountPaise || 0) >= (claimedInv.totalAmountPaise || 0)) {
      await InvoiceModel.updateOne(
        { _id: inv._id, status: { $ne: 'paid' } },
        { $set: { status: 'paid' } },
      ).maxTimeMS(DB_QUERY_TIMEOUT_MS);
    }

    if (inv.customerId) {
      await CustomerModel.findByIdAndUpdate(inv.customerId, {
        $set: { lastVisit: new Date() },
      });
    }

    const dto = mapPaymentDoc(paymentDoc);
    await recordAuditLog({
      actor,
      action: 'PAYMENT_COLLECTED',
      resourceType: 'Payment',
      resourceId: dto.paymentId,
      summary: `Collected ₹${Math.round(input.amountPaise / 100)} (${input.paymentMethod}) against ${
        dto.invoiceNumber
      }.`,
    });

    return dto;
  }

  const store = getDemoStore();
  const matchingInvoice = store.invoices.find(
    (inv) => inv.invoiceNumber.toUpperCase() === input.invoiceNumber,
  );
  if (matchingInvoice) {
    if (matchingInvoice.status === 'PAID') {
      throw new WorkshopOperationError(
        409,
        'INVOICE_ALREADY_PAID',
        `Invoice ${matchingInvoice.invoiceNumber} is already paid in full.`,
      );
    }
    if (input.amountPaise > matchingInvoice.totalAmountPaise) {
      throw new WorkshopOperationError(
        409,
        'OVERPAYMENT_REJECTED',
        `Payment exceeds invoice total for ${matchingInvoice.invoiceNumber}.`,
      );
    }
  }
  if (
    cleanTxRef &&
    store.payments.some(
      (p) =>
        p.invoiceNumber.toUpperCase() === input.invoiceNumber &&
        p.transactionReference === cleanTxRef,
    )
  ) {
    throw new WorkshopOperationError(
      409,
      'DUPLICATE_PAYMENT',
      `Payment reference "${cleanTxRef}" is already recorded for invoice ${input.invoiceNumber}.`,
    );
  }

  const created: WorkshopPaymentDto = {
    id: `pmt-${Date.now()}`,
    paymentId: `PMT-SRM-${110 + store.payments.length}`,
    invoiceNumber: input.invoiceNumber,
    customerName: input.customerName,
    amountPaise: input.amountPaise,
    paymentMethod: input.paymentMethod,
    transactionReference: cleanTxRef || input.transactionReference,
    status: 'SUCCESS',
    paidAt: new Date().toISOString(),
  };

  store.payments.unshift(created);
  if (matchingInvoice) {
    matchingInvoice.status = 'PAID';
  }

  await recordAuditLog({
    actor,
    action: 'PAYMENT_COLLECTED',
    resourceType: 'Payment',
    resourceId: created.paymentId,
    summary: `Collected ₹${Math.round(input.amountPaise / 100)} (${input.paymentMethod}) against ${
      input.invoiceNumber
    }.`,
  });

  return created;
}

// ── EXPENSES (STRICTLY ADMIN) ───────────────────────────────

export async function listDashboardExpenses(
  categoryFilter?: string | null,
  pagination?: PaginationParams,
) {
  const mode = await requireStorageMode();
  const { page, limit, skip } = normalizePagination(pagination);

  if (mode === 'mongodb') {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (categoryFilter && categoryFilter !== 'ALL') {
      const mappedDbCat = EXPENSE_UI_TO_DB[categoryFilter as WorkshopExpenseDto['category']];
      if (mappedDbCat) {
        filter.$or = [{ categoryLabel: categoryFilter }, { category: mappedDbCat }];
      } else {
        filter.categoryLabel = categoryFilter;
      }
    }

    const [docs, total, summaryAgg] = await Promise.all([
      ExpenseModel.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .maxTimeMS(DB_QUERY_TIMEOUT_MS)
        .lean(),
      ExpenseModel.countDocuments(filter).maxTimeMS(DB_QUERY_TIMEOUT_MS),
      ExpenseModel.aggregate<{
        totalExpensesPaise: number;
        supplierPaymentsPaise: number;
        salariesPaise: number;
      }>([
        {
          $group: {
            _id: null,
            totalExpensesPaise: { $sum: '$amountPaise' },
            supplierPaymentsPaise: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $in: ['$category', ['supplier_payment', 'parts']] },
                      { $in: ['$categoryLabel', ['Supplier Payments', 'Vendor Invoices']] },
                    ],
                  },
                  '$amountPaise',
                  0,
                ],
              },
            },
            salariesPaise: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $in: ['$category', ['salaries', 'other']] },
                      { $in: ['$categoryLabel', ['Staff Salaries', 'Staff Welfare']] },
                    ],
                  },
                  '$amountPaise',
                  0,
                ],
              },
            },
          },
        },
      ]).option({ maxTimeMS: DB_QUERY_TIMEOUT_MS }),
    ]);

    const items = docs.map(mapExpenseDoc);
    const summary = summaryAgg[0]
      ? {
          totalExpensesPaise: summaryAgg[0].totalExpensesPaise || 0,
          supplierPaymentsPaise: summaryAgg[0].supplierPaymentsPaise || 0,
          salariesPaise: summaryAgg[0].salariesPaise || 0,
        }
      : {
          totalExpensesPaise: 0,
          supplierPaymentsPaise: 0,
          salariesPaise: 0,
        };
    return {
      items,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
      summary,
    };
  }

  const store = getDemoStore();
  const filtered = store.expenses.filter((e) => {
    if (categoryFilter && categoryFilter !== 'ALL' && e.category !== categoryFilter) {
      return false;
    }
    return true;
  });
  const paged = paginateArray(filtered, page, limit);
  const summary = {
    totalExpensesPaise: store.expenses.reduce((s, e) => s + e.amountPaise, 0),
    supplierPaymentsPaise: store.expenses
      .filter((e) => e.category === 'Supplier Payments' || e.category === 'Vendor Invoices')
      .reduce((s, e) => s + e.amountPaise, 0),
    salariesPaise: store.expenses
      .filter((e) => e.category === 'Staff Salaries' || e.category === 'Staff Welfare')
      .reduce((s, e) => s + e.amountPaise, 0),
  };
  return { ...paged, summary };
}

export async function createDashboardExpense(
  input: {
    title: string;
    category: WorkshopExpenseDto['category'];
    amountPaise: number;
    vendorOrRecipient: string;
    invoiceOrReceiptRef: string;
    date: string;
  },
  actor: SessionPayload,
): Promise<WorkshopExpenseDto> {
  const mode = await requireStorageMode();

  if (mode === 'mongodb') {
    await connectToDatabase();
    let expenseNumber = input.invoiceOrReceiptRef.toUpperCase();
    if (await ExpenseModel.exists({ expenseNumber })) {
      expenseNumber = `${expenseNumber}-${crypto.randomInt(100, 999)}`;
    }
    const createdDoc = await ExpenseModel.create({
      expenseNumber,
      category: EXPENSE_UI_TO_DB[input.category] || 'consumables',
      categoryLabel: input.category,
      title: input.title,
      amountPaise: input.amountPaise,
      date: new Date(input.date),
      vendor: input.vendorOrRecipient,
      paymentMethod: 'bank_transfer',
      recordedBy: mongoose.Types.ObjectId.isValid(actor.userId) ? actor.userId : undefined,
      recordedByName: actor.fullName,
    });

    const dto = mapExpenseDoc(createdDoc);
    await recordAuditLog({
      actor,
      action: 'EXPENSE_RECORDED',
      resourceType: 'Expense',
      resourceId: dto.id,
      summary: `Admin recorded ${dto.category} entry "${dto.title}" for ₹${Math.round(
        input.amountPaise / 100,
      )}.`,
    });
    return dto;
  }

  const store = getDemoStore();
  const created: WorkshopExpenseDto = {
    id: `exp-${Date.now()}`,
    title: input.title,
    category: input.category,
    amountPaise: input.amountPaise,
    date: input.date,
    vendorOrRecipient: input.vendorOrRecipient,
    invoiceOrReceiptRef: input.invoiceOrReceiptRef,
    recordedBy: actor.fullName,
  };
  store.expenses.unshift(created);
  await recordAuditLog({
    actor,
    action: 'EXPENSE_RECORDED',
    resourceType: 'Expense',
    resourceId: created.id,
    summary: `Admin recorded ${created.category} entry "${created.title}" for ₹${Math.round(
      input.amountPaise / 100,
    )}.`,
  });
  return created;
}

// ── OVERVIEW & REPORTS ──────────────────────────────────────

export async function getDashboardOverviewData(session: SessionPayload) {
  const mode = await requireStorageMode();

  let bookings: WorkshopBookingDto[];
  let jobCards: WorkshopJobCardDto[];
  let inventory: WorkshopInventoryRecord[];
  let customersCount: number;
  let vehiclesCount: number;
  let invoices: WorkshopInvoiceDto[] = [];
  let expenses: WorkshopExpenseDto[] = [];

  if (mode === 'mongodb') {
    await connectToDatabase();
    const [bDocs, jcDocs, invDocs, cCount, vCount] = await Promise.all([
      BookingModel.find().sort({ createdAt: -1 }).lean(),
      JobCardModel.find()
        .populate('customerId', 'fullName phone')
        .populate('vehicleId', 'registrationNumber make model year')
        .sort({ createdAt: -1 })
        .lean(),
      InventoryItemModel.find().sort({ quantityInStock: 1 }).lean(),
      CustomerModel.countDocuments(),
      VehicleModel.countDocuments(),
    ]);
    bookings = bDocs.map(mapBookingDoc);
    jobCards = jcDocs.map(mapJobCardDoc);
    inventory = invDocs.map(mapInventoryDoc);
    customersCount = cCount;
    vehiclesCount = vCount;

    if (session.role === 'OWNER') {
      const [invcDocs, expDocs] = await Promise.all([
        InvoiceModel.find().sort({ createdAt: -1 }).lean(),
        ExpenseModel.find().sort({ date: -1 }).lean(),
      ]);
      invoices = invcDocs.map(mapInvoiceDoc);
      expenses = expDocs.map(mapExpenseDoc);
    }
  } else {
    const store = getDemoStore();
    bookings = store.bookings;
    jobCards = store.jobCards;
    inventory = store.inventory;
    customersCount = store.customers.length;
    vehiclesCount = store.vehicles.length;
    if (session.role === 'OWNER') {
      invoices = store.invoices;
      expenses = store.expenses;
    }
  }

  const [settings, mechanics, auditLogs] = await Promise.all([
    getBusinessSettings(),
    listMechanics(),
    session.role === 'OWNER' ? listAuditLogs(12) : Promise.resolve([]),
  ]);

  const pendingBookingsCount = bookings.filter((b) => b.status === 'PENDING').length;
  const confirmedBookingsCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const activeJobCards = jobCards.filter((j) => j.status !== 'COMPLETED');
  const qualityCheckCount = jobCards.filter((j) => j.status === 'QUALITY_CHECK').length;
  const readyForDeliveryCount = jobCards.filter((j) => j.status === 'READY_FOR_DELIVERY').length;
  const pendingEstimatesCount = jobCards.filter((j) => j.estimateStatus === 'sent').length;
  const lowStockItems = inventory
    .filter((i) => i.stockLevel !== 'IN_STOCK')
    .map((item) => redactInventoryForRole(item, session.role));
  const activeMechanics = mechanics.filter((m) => m.isActive);

  const operations = {
    todaysBookingsCount: bookings.filter((b) => b.status !== 'CANCELLED').length,
    pendingBookingsCount,
    confirmedBookingsCount,
    activeJobCardsCount: activeJobCards.length,
    qualityCheckCount,
    readyForDeliveryCount,
    pendingEstimatesCount,
    lowStockPartsCount: lowStockItems.length,
    activeMechanicsCount: activeMechanics.length,
    totalCustomersCount: customersCount,
    totalVehiclesCount: vehiclesCount,
  };

  if (session.role === 'OWNER') {
    const financialReport = buildFinancialReportForAdmin({
      invoices,
      expenses,
      inventory,
    });
    const pendingDiscountApprovals = invoices.filter(
      (inv) => inv.discountApprovalStatus === 'pending',
    );
    const pendingPaymentsCount = invoices.filter((inv) => inv.status !== 'PAID').length;

    return {
      roleScope: 'ADMIN' as const,
      user: {
        fullName: session.fullName,
        email: session.email,
        role: session.role,
        roleLabel: getRoleDisplayLabel(session.role),
        permissions: session.permissions ?? [],
      },
      operations,
      financial: {
        ...financialReport,
        pendingPaymentsCount,
        pendingDiscountApprovalsCount: pendingDiscountApprovals.length,
      },
      pendingDiscountApprovals,
      recentBookings: bookings.slice(0, 5),
      activeJobCards: activeJobCards.slice(0, 6),
      lowStockItems,
      mechanics: activeMechanics,
      recentAuditLogs: auditLogs,
      discountPolicy: {
        managerMaxDiscountPercent: settings.managerMaxDiscountPercent,
        managerMaxDiscountPaise: settings.managerMaxDiscountPaise,
      },
    };
  }

  return {
    roleScope: 'MANAGER' as const,
    user: {
      fullName: session.fullName,
      email: session.email,
      role: session.role,
      roleLabel: getRoleDisplayLabel(session.role),
      permissions: session.permissions ?? [],
    },
    operations,
    todaysBookings: bookings.slice(0, 6),
    activeJobCards: activeJobCards.slice(0, 8),
    lowStockItems,
    mechanics: activeMechanics,
    discountPolicy: {
      managerMaxDiscountPercent: settings.managerMaxDiscountPercent,
      managerMaxDiscountPaise: settings.managerMaxDiscountPaise,
    },
  };
}

export async function getDashboardReportsData(role: UserRole): Promise<{
  dailyOps: ManagerDailyOpsReportDto;
  financial?: AdminFinancialReportDto;
}> {
  const mode = await requireStorageMode();

  let bookings: WorkshopBookingDto[];
  let jobCards: WorkshopJobCardDto[];
  let inventory: WorkshopInventoryRecord[];
  let payments: WorkshopPaymentDto[];
  let invoices: WorkshopInvoiceDto[] = [];
  let expenses: WorkshopExpenseDto[] = [];

  if (mode === 'mongodb') {
    await connectToDatabase();
    const [bDocs, jcDocs, invDocs, pmtDocs] = await Promise.all([
      BookingModel.find().lean(),
      JobCardModel.find().lean(),
      InventoryItemModel.find().lean(),
      PaymentModel.find().lean(),
    ]);
    bookings = bDocs.map(mapBookingDoc);
    jobCards = jcDocs.map(mapJobCardDoc);
    inventory = invDocs.map(mapInventoryDoc);
    payments = pmtDocs.map(mapPaymentDoc);

    if (role === 'OWNER') {
      const [invcDocs, expDocs] = await Promise.all([
        InvoiceModel.find().lean(),
        ExpenseModel.find().lean(),
      ]);
      invoices = invcDocs.map(mapInvoiceDoc);
      expenses = expDocs.map(mapExpenseDoc);
    }
  } else {
    const store = getDemoStore();
    bookings = store.bookings;
    jobCards = store.jobCards;
    inventory = store.inventory;
    payments = store.payments;
    if (role === 'OWNER') {
      invoices = store.invoices;
      expenses = store.expenses;
    }
  }

  const statusCounts = new Map<string, number>();
  for (const jc of jobCards) {
    statusCounts.set(jc.status, (statusCounts.get(jc.status) || 0) + 1);
  }

  const dailyOps: ManagerDailyOpsReportDto = {
    scope: 'daily_ops',
    date: new Date().toISOString().slice(0, 10),
    todaysBookingsCount: bookings.filter((b) => b.status !== 'CANCELLED').length,
    pendingBookingsCount: bookings.filter((b) => b.status === 'PENDING').length,
    activeJobCardsCount: jobCards.filter((j) => j.status !== 'COMPLETED').length,
    qualityCheckCount: jobCards.filter((j) => j.status === 'QUALITY_CHECK').length,
    readyForDeliveryCount: jobCards.filter((j) => j.status === 'READY_FOR_DELIVERY').length,
    completedJobsCount: jobCards.filter((j) => j.status === 'COMPLETED').length,
    lowStockPartsCount: inventory.filter((i) => i.stockLevel === 'LOW_STOCK').length,
    outOfStockPartsCount: inventory.filter((i) => i.stockLevel === 'OUT_OF_STOCK').length,
    jobCardsByStatus: Array.from(statusCounts.entries()).map(([status, count]) => ({
      status,
      count,
    })),
    paymentsCollectedTodayCount: payments.filter((p) => p.status === 'SUCCESS').length,
  };

  if (role !== 'OWNER') {
    return { dailyOps };
  }

  const financial = buildFinancialReportForAdmin({
    invoices,
    expenses,
    inventory,
  });

  return { dailyOps, financial };
}
