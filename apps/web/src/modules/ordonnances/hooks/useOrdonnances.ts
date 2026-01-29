/**
 * Ordonnances Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordonnancesApi } from '../api/ordonnances.api';
import type { CreateOrdonnanceDTO } from '../types/ordonnance.types';
import { handleApiError, handleApiSuccess } from '@/common/utils/error-handler';

// Query Keys
export const ORDONNANCE_QUERY_KEY = 'ordonnance';
export const ORDONNANCES_QUERY_KEY = 'ordonnances';

// ==================== QUERIES ====================

export function useOrdonnance(id: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [ORDONNANCE_QUERY_KEY, id],
    queryFn: () => (id ? ordonnancesApi.getById(id) : null),
    enabled: !!id,
  });

  return {
    ordonnance: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useConsultationOrdonnances(consultationId: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [ORDONNANCES_QUERY_KEY, 'consultation', consultationId],
    queryFn: () => (consultationId ? ordonnancesApi.getByConsultationId(consultationId) : []),
    enabled: !!consultationId,
  });

  return {
    ordonnances: data || [],
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function usePatientOrdonnances(patientId: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [ORDONNANCES_QUERY_KEY, 'patient', patientId],
    queryFn: () => (patientId ? ordonnancesApi.getByPatientId(patientId) : []),
    enabled: !!patientId,
  });

  return {
    ordonnances: data || [],
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

// ==================== MUTATIONS ====================

export function useCreateOrdonnance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateOrdonnanceDTO) => ordonnancesApi.create(data),
    onSuccess: (ordonnance) => {
      handleApiSuccess('Ordonnance créée');
      queryClient.invalidateQueries({ queryKey: [ORDONNANCES_QUERY_KEY] });
      return ordonnance;
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la création de l\'ordonnance');
    },
  });
}

export function useMarkOrdonnancePrinted() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ordonnancesApi.markPrinted(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [ORDONNANCE_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [ORDONNANCES_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec du marquage');
    },
  });
}

export function useDeleteOrdonnance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ordonnancesApi.delete(id),
    onSuccess: () => {
      handleApiSuccess('Ordonnance supprimée');
      queryClient.invalidateQueries({ queryKey: [ORDONNANCES_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la suppression');
    },
  });
}
