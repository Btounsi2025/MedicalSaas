/**
 * Invoices Hooks
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoicesApi } from '../api/invoices.api';
import type {
  InvoiceFilters,
  CreateInvoiceDTO,
  RecordPaymentDTO,
} from '../types/invoice.types';
import { handleApiError, handleApiSuccess } from '@/common/utils/error-handler';
import { PAGINATION_CONFIG } from '@/common/constants/pagination';

// Query Keys
export const INVOICE_QUERY_KEY = 'invoice';
export const INVOICES_QUERY_KEY = 'invoices';
export const INVOICE_SUMMARY_QUERY_KEY = 'invoice-summary';

// ==================== QUERIES ====================

export function useInvoices(initialFilters?: InvoiceFilters) {
  const [page, setPage] = useState(PAGINATION_CONFIG.DEFAULT_PAGE);
  const [filters, setFilters] = useState<InvoiceFilters | undefined>(initialFilters);
  const limit = PAGINATION_CONFIG.DEFAULT_LIMIT;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [INVOICES_QUERY_KEY, page, limit, filters],
    queryFn: () => invoicesApi.getAll({
      page,
      limit,
      patientId: filters?.patientId,
      paymentStatus: filters?.paymentStatus,
      startDate: filters?.startDate,
      endDate: filters?.endDate,
    }),
  });

  const invoices = data?.items || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 10 };
  const totalPages = Math.ceil(pagination.total / pagination.limit);

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const updateFilters = useCallback((newFilters: InvoiceFilters) => {
    setFilters(newFilters);
    setPage(PAGINATION_CONFIG.DEFAULT_PAGE);
  }, []);

  return {
    invoices,
    pagination,
    totalPages,
    page,
    filters,
    isLoading,
    error: error?.message || null,
    goToPage,
    updateFilters,
    refetch,
  };
}

export function useInvoice(id: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [INVOICE_QUERY_KEY, id],
    queryFn: () => (id ? invoicesApi.getById(id) : null),
    enabled: !!id,
  });

  return {
    invoice: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useConsultationInvoice(consultationId: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [INVOICE_QUERY_KEY, 'consultation', consultationId],
    queryFn: () => (consultationId ? invoicesApi.getByConsultationId(consultationId) : null),
    enabled: !!consultationId,
  });

  return {
    invoice: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useInvoiceSummary() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [INVOICE_SUMMARY_QUERY_KEY],
    queryFn: () => invoicesApi.getSummary(),
    refetchInterval: 60000, // Refresh every minute
  });

  return {
    summary: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useMonthlySummary(year: number, month: number) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [INVOICE_SUMMARY_QUERY_KEY, 'monthly', year, month],
    queryFn: () => invoicesApi.getMonthlySummary(year, month),
  });

  return {
    summary: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

// ==================== MUTATIONS ====================

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInvoiceDTO) => invoicesApi.create(data),
    onSuccess: () => {
      handleApiSuccess('Facture créée');
      queryClient.invalidateQueries({ queryKey: [INVOICES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INVOICE_SUMMARY_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la création de la facture');
    },
  });
}

export function useRecordPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: RecordPaymentDTO }) =>
      invoicesApi.recordPayment(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess('Paiement enregistré');
      queryClient.invalidateQueries({ queryKey: [INVOICE_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [INVOICES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INVOICE_SUMMARY_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de l\'enregistrement du paiement');
    },
  });
}

export function useCancelInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => invoicesApi.cancel(id),
    onSuccess: () => {
      handleApiSuccess('Facture annulée');
      queryClient.invalidateQueries({ queryKey: [INVOICES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INVOICE_SUMMARY_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de l\'annulation');
    },
  });
}
