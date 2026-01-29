/**
 * Invoice/Billing Types - Frontend Domain Models
 */

import { PaymentStatus, PaymentMethod } from '@/common/constants/enums';

export { PaymentStatus, PaymentMethod };

// Invoice item type
export type InvoiceItemType = 'consultation' | 'follow_up' | 'procedure' | 'certificate' | 'other';

// Single invoice item
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  itemType: InvoiceItemType;
  sortOrder: number;
}

// Form data for invoice item
export interface InvoiceItemFormData {
  description: string;
  quantity: number;
  unitPrice: number;
  itemType: InvoiceItemType;
}

// Full Invoice entity
export interface Invoice {
  id: string;
  consultationId: string | null;
  patientId: string;
  createdById: string;
  // Invoice details
  invoiceNumber: string;
  invoiceDate: Date;
  // Amounts
  amount: number;
  mutuelleAmount: number | null;
  patientAmount: number;
  // Payment
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paymentDate: Date | null;
  // Content
  items: InvoiceItem[];
  description: string | null;
  notes: string | null;
  // Relations
  patient: {
    id: string;
    fullName: string;
    phone: string;
    address: string | null;
    mutuelle: string | null;
    mutuelleMemberNumber: string | null;
  };
  createdBy: {
    id: string;
    fullName: string;
  };
  // Meta
  createdAt: Date;
  updatedAt: Date;
}

// Invoice list item
export interface InvoiceListItem {
  id: string;
  invoiceNumber: string;
  invoiceDate: Date;
  amount: number;
  patientAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  patient: {
    id: string;
    fullName: string;
  };
}

// Invoice filters
export interface InvoiceFilters {
  patientId?: string;
  paymentStatus?: PaymentStatus;
  startDate?: string;
  endDate?: string;
}

// Create invoice DTO
export interface CreateInvoiceDTO {
  consultationId?: string;
  patientId: string;
  items: InvoiceItemFormData[];
  mutuelleAmount?: number;
  description?: string;
  notes?: string;
}

// Record payment DTO
export interface RecordPaymentDTO {
  paymentMethod: PaymentMethod;
  amount: number; // Can be partial
  notes?: string;
}

// Invoice summary for dashboard
export interface InvoiceSummary {
  totalToday: number;
  pendingCount: number;
  pendingAmount: number;
  paidToday: number;
}

// Print data for PDF generation
export interface InvoicePrintData {
  // Header
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  clinicEmail?: string;
  // Invoice
  invoiceNumber: string;
  invoiceDate: Date;
  // Patient
  patientName: string;
  patientAddress: string | null;
  patientPhone: string;
  // Items
  items: InvoiceItem[];
  // Totals
  subtotal: number;
  mutuelleAmount: number | null;
  patientAmount: number;
  total: number;
  // Payment
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paymentDate: Date | null;
}
