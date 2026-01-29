/**
 * Appointments Hooks
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '../services/appointments.service';
import type { AppointmentFilters } from '../types/appointment.types';
import type {
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  CompleteAppointmentDTO,
} from '../api/appointments.api';
import { handleApiError, handleApiSuccess } from '@/common/utils/error-handler';
import { PAGINATION_CONFIG } from '@/common/constants/pagination';

// Query Keys
export const APPOINTMENTS_QUERY_KEY = 'appointments';
export const APPOINTMENT_QUERY_KEY = 'appointment';
export const TODAY_SCHEDULE_QUERY_KEY = 'today-schedule';

// ==================== QUERIES ====================

export function useTodaySchedule() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [TODAY_SCHEDULE_QUERY_KEY],
    queryFn: () => appointmentsService.getTodaySchedule(),
    refetchInterval: 60000, // Refetch every minute
  });

  return {
    schedule: data || null,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

export function useAppointments(initialFilters?: AppointmentFilters) {
  const [page, setPage] = useState(PAGINATION_CONFIG.DEFAULT_PAGE);
  const [filters, setFilters] = useState<AppointmentFilters | undefined>(
    initialFilters
  );
  const limit = PAGINATION_CONFIG.DEFAULT_LIMIT;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [APPOINTMENTS_QUERY_KEY, page, limit, filters],
    queryFn: () => appointmentsService.getAppointments(page, limit, filters),
  });

  const appointments = data?.appointments || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 10 };
  const totalPages = Math.ceil(pagination.total / pagination.limit);

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const updateFilters = useCallback((newFilters: AppointmentFilters) => {
    setFilters(newFilters);
    setPage(PAGINATION_CONFIG.DEFAULT_PAGE);
  }, []);

  return {
    appointments,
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

export function useAppointment(id: string | null) {
  const { data: appointment = null, isLoading, error, refetch } = useQuery({
    queryKey: [APPOINTMENT_QUERY_KEY, id],
    queryFn: () => (id ? appointmentsService.getAppointmentById(id) : null),
    enabled: !!id,
  });

  return { appointment, isLoading, error: error?.message || null, refetch };
}

export function useSchedule(startDate: Date, endDate: Date) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [APPOINTMENTS_QUERY_KEY, 'schedule', startDate.toISOString(), endDate.toISOString()],
    queryFn: () => appointmentsService.getSchedule(startDate, endDate),
  });

  return {
    appointments: data || [],
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

// ==================== MUTATIONS ====================

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAppointmentDTO) =>
      appointmentsService.createAppointment(data),
    onSuccess: () => {
      handleApiSuccess('Rendez-vous créé avec succès');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la création du rendez-vous');
    },
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAppointmentDTO }) =>
      appointmentsService.updateAppointment(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess('Rendez-vous mis à jour');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la mise à jour');
    },
  });
}

export function useConfirmAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.confirmAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess('Rendez-vous confirmé');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la confirmation');
    },
  });
}

export function useCheckInAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.checkInAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess('Patient enregistré');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de l\'enregistrement');
    },
  });
}

export function useStartAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.startAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess('Consultation démarrée');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec du démarrage');
    },
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteAppointmentDTO }) =>
      appointmentsService.completeAppointment(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess('Consultation terminée');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la complétion');
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.cancelAppointment(id),
    onSuccess: (_, id) => {
      handleApiSuccess('Rendez-vous annulé');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de l\'annulation');
    },
  });
}

export function useMarkNoShow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsService.markNoShow(id),
    onSuccess: (_, id) => {
      handleApiSuccess('Marqué comme absent');
      queryClient.invalidateQueries({ queryKey: [APPOINTMENT_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [TODAY_SCHEDULE_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec du marquage');
    },
  });
}
