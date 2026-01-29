/**
 * Consultations Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  consultationsApi,
  StartConsultationDTO,
  UpdateConsultationDTO,
  CompleteConsultationDTO,
} from '../api/consultations.api';
import { handleApiError, handleApiSuccess } from '@/common/utils/error-handler';

// Query Keys
export const CONSULTATION_QUERY_KEY = 'consultation';
export const PATIENT_HISTORY_QUERY_KEY = 'patient-history';

// ==================== QUERIES ====================

export function useConsultation(id: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [CONSULTATION_QUERY_KEY, id],
    queryFn: () => (id ? consultationsApi.getById(id) : null),
    enabled: !!id,
  });

  return {
    consultation: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useConsultationByAppointment(appointmentId: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [CONSULTATION_QUERY_KEY, 'appointment', appointmentId],
    queryFn: () => (appointmentId ? consultationsApi.getByAppointmentId(appointmentId) : null),
    enabled: !!appointmentId,
  });

  return {
    consultation: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function usePatientHistory(patientId: string | null) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [PATIENT_HISTORY_QUERY_KEY, patientId],
    queryFn: () => (patientId ? consultationsApi.getPatientHistory(patientId) : []),
    enabled: !!patientId,
  });

  return {
    history: data || [],
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

// ==================== MUTATIONS ====================

export function useStartConsultation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: StartConsultationDTO) => consultationsApi.startConsultation(data),
    onSuccess: (consultation) => {
      handleApiSuccess('Consultation démarrée');
      queryClient.invalidateQueries({ queryKey: [CONSULTATION_QUERY_KEY] });
      return consultation;
    },
    onError: (error) => {
      handleApiError(error, 'Échec du démarrage de la consultation');
    },
  });
}

export function useUpdateConsultation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateConsultationDTO }) =>
      consultationsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CONSULTATION_QUERY_KEY, variables.id] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la mise à jour');
    },
  });
}

export function useCompleteConsultation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteConsultationDTO }) =>
      consultationsApi.complete(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess('Consultation terminée');
      queryClient.invalidateQueries({ queryKey: [CONSULTATION_QUERY_KEY, variables.id] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la complétion');
    },
  });
}
