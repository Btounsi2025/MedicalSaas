/**
 * Invoices API Client - Mock Implementation
 */

import { PaymentStatus, PaymentMethod } from '@/common/constants/enums';
import type {
  CreateInvoiceDTO,
  RecordPaymentDTO,
  InvoiceSummary,
} from '../types/invoice.types';
import { PaginatedResponse } from '@/common/types/api.types';

// ==================== DTOs ====================

export interface InvoiceDTO {
  id: string;
  consultationId: string | null;
  patientId: string;
  createdById: string;
  invoiceNumber: string;
  invoiceDate: string;
  amount: number;
  mutuelleAmount: number | null;
  patientAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paymentDate: string | null;
  items: InvoiceItemDTO[];
  description: string | null;
  notes: string | null;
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
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItemDTO {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  itemType: string;
  sortOrder: number;
}

export interface InvoiceListDTO {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  amount: number;
  patientAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  patient: {
    id: string;
    fullName: string;
  };
}

// ==================== MOCK DATA ====================

let MOCK_INVOICES: InvoiceDTO[] = [
  {
    id: 'inv-1',
    consultationId: 'cons-1',
    patientId: '1',
    createdById: '2',
    invoiceNumber: 'FAC-2026-001',
    invoiceDate: new Date().toISOString(),
    amount: 50,
    mutuelleAmount: 35,
    patientAmount: 15,
    paymentStatus: PaymentStatus.Paid,
    paymentMethod: PaymentMethod.Cash,
    paymentDate: new Date().toISOString(),
    items: [
      {
        id: 'item-1',
        description: 'Consultation générale',
        quantity: 1,
        unitPrice: 50,
        total: 50,
        itemType: 'consultation',
        sortOrder: 0,
      },
    ],
    description: 'Consultation du 29/01/2026',
    notes: null,
    patient: {
      id: '1',
      fullName: 'Ahmed Ben Ali',
      phone: '55 123 456',
      address: '12 Rue de la Liberté, Tunis',
      mutuelle: 'CNAM',
      mutuelleMemberNumber: 'CNAM-123456',
    },
    createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let invoiceCounter = 2;
let invoiceItemCounter = 2;

// ==================== API MOCK FUNCTIONS ====================

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const invoicesApi = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    patientId?: string;
    paymentStatus?: PaymentStatus;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<InvoiceListDTO>> {
    await delay(400);

    let filtered = [...MOCK_INVOICES];

    if (params?.patientId) {
      filtered = filtered.filter(i => i.patientId === params.patientId);
    }

    if (params?.paymentStatus) {
      filtered = filtered.filter(i => i.paymentStatus === params.paymentStatus);
    }

    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const end = start + limit;

    const items: InvoiceListDTO[] = filtered.slice(start, end).map(i => ({
      id: i.id,
      invoiceNumber: i.invoiceNumber,
      invoiceDate: i.invoiceDate,
      amount: i.amount,
      patientAmount: i.patientAmount,
      paymentStatus: i.paymentStatus,
      paymentMethod: i.paymentMethod,
      patient: { id: i.patient.id, fullName: i.patient.fullName },
    }));

    return {
      items,
      pagination: { total: filtered.length, page, limit },
    };
  },

  async getById(id: string): Promise<InvoiceDTO> {
    await delay(300);

    const invoice = MOCK_INVOICES.find(i => i.id === id);
    if (invoice) return invoice;

    throw { message: 'Facture non trouvée', errorCode: 4001 };
  },

  async getByConsultationId(consultationId: string): Promise<InvoiceDTO | null> {
    await delay(300);
    return MOCK_INVOICES.find(i => i.consultationId === consultationId) || null;
  },

  async create(data: CreateInvoiceDTO): Promise<InvoiceDTO> {
    await delay(400);

    const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const mutuelleAmount = data.mutuelleAmount || 0;
    const patientAmount = subtotal - mutuelleAmount;

    const invoice: InvoiceDTO = {
      id: `inv-${invoiceCounter}`,
      consultationId: data.consultationId || null,
      patientId: data.patientId,
      createdById: '2',
      invoiceNumber: `FAC-2026-${String(invoiceCounter).padStart(3, '0')}`,
      invoiceDate: new Date().toISOString(),
      amount: subtotal,
      mutuelleAmount: mutuelleAmount || null,
      patientAmount,
      paymentStatus: PaymentStatus.Pending,
      paymentMethod: null,
      paymentDate: null,
      items: data.items.map((item, index) => ({
        id: `item-${invoiceItemCounter++}`,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.quantity * item.unitPrice,
        itemType: item.itemType,
        sortOrder: index,
      })),
      description: data.description || null,
      notes: data.notes || null,
      patient: {
        id: data.patientId,
        fullName: 'Patient',
        phone: '',
        address: null,
        mutuelle: null,
        mutuelleMemberNumber: null,
      },
      createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    invoiceCounter++;
    MOCK_INVOICES.push(invoice);
    return invoice;
  },

  async recordPayment(id: string, data: RecordPaymentDTO): Promise<InvoiceDTO> {
    await delay(300);

    const index = MOCK_INVOICES.findIndex(i => i.id === id);
    if (index !== -1) {
      const invoice = MOCK_INVOICES[index];
      const isFullPayment = data.amount >= invoice.patientAmount;

      MOCK_INVOICES[index] = {
        ...invoice,
        paymentStatus: isFullPayment ? PaymentStatus.Paid : PaymentStatus.Partial,
        paymentMethod: data.paymentMethod,
        paymentDate: new Date().toISOString(),
        notes: data.notes || invoice.notes,
        updatedAt: new Date().toISOString(),
      };

      return MOCK_INVOICES[index];
    }

    throw { message: 'Facture non trouvée', errorCode: 4001 };
  },

  async getSummary(): Promise<InvoiceSummary> {
    await delay(300);

    const today = new Date().toISOString().split('T')[0];
    const todayInvoices = MOCK_INVOICES.filter(i =>
      i.invoiceDate.startsWith(today)
    );

    const pending = MOCK_INVOICES.filter(i => i.paymentStatus === PaymentStatus.Pending);

    return {
      totalToday: todayInvoices.reduce((sum, i) => sum + i.amount, 0),
      pendingCount: pending.length,
      pendingAmount: pending.reduce((sum, i) => sum + i.patientAmount, 0),
      paidToday: todayInvoices
        .filter(i => i.paymentStatus === PaymentStatus.Paid)
        .reduce((sum, i) => sum + i.patientAmount, 0),
    };
  },

  async getMonthlySummary(year: number, month: number): Promise<{
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    invoiceCount: number;
    paidCount: number;
    pendingCount: number;
  }> {
    await delay(300);

    const monthInvoices = MOCK_INVOICES.filter(i => {
      const date = new Date(i.invoiceDate);
      return date.getFullYear() === year && date.getMonth() === month;
    });

    const paidInvoices = monthInvoices.filter(i => i.paymentStatus === PaymentStatus.Paid);
    const pendingInvoices = monthInvoices.filter(i => i.paymentStatus === PaymentStatus.Pending);

    return {
      totalAmount: monthInvoices.reduce((sum, i) => sum + i.amount, 0),
      paidAmount: paidInvoices.reduce((sum, i) => sum + i.patientAmount, 0),
      pendingAmount: pendingInvoices.reduce((sum, i) => sum + i.patientAmount, 0),
      invoiceCount: monthInvoices.length,
      paidCount: paidInvoices.length,
      pendingCount: pendingInvoices.length,
    };
  },

  async cancel(id: string): Promise<InvoiceDTO> {
    await delay(300);

    const index = MOCK_INVOICES.findIndex(i => i.id === id);
    if (index !== -1) {
      MOCK_INVOICES[index].paymentStatus = PaymentStatus.Cancelled;
      MOCK_INVOICES[index].updatedAt = new Date().toISOString();
      return MOCK_INVOICES[index];
    }

    throw { message: 'Facture non trouvée', errorCode: 4001 };
  },
};
