/**
 * Patients Hooks
 * React hooks for patient data management
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientsService } from '../services/patients.service';
import type { PatientFilters } from '../types/patient.types';
import type { CreatePatientDTO, UpdatePatientDTO } from '../api/patients.api';
import { handleApiError, handleApiSuccess } from '@/common/utils/error-handler';
import { PAGINATION_CONFIG } from '@/common/constants/pagination';

// Query Keys
export const PATIENTS_QUERY_KEY = 'patients';
export const PATIENT_QUERY_KEY = 'patient';

// ==================== QUERIES ====================

/**
 * Hook for fetching paginated patients list
 */
export function usePatients(initialFilters?: PatientFilters) {
  const [page, setPage] = useState(PAGINATION_CONFIG.DEFAULT_PAGE);
  const [filters, setFilters] = useState<PatientFilters | undefined>(initialFilters);
  const limit = PAGINATION_CONFIG.DEFAULT_LIMIT;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [PATIENTS_QUERY_KEY, page, limit, filters],
    queryFn: () => patientsService.getPatients(page, limit, filters),
  });

  const patients = data?.patients || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 10 };
  const totalPages = Math.ceil(pagination.total / pagination.limit);

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const updateFilters = useCallback((newFilters: PatientFilters) => {
    setFilters(newFilters);
    setPage(PAGINATION_CONFIG.DEFAULT_PAGE); // Reset to first page on filter change
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(undefined);
    setPage(PAGINATION_CONFIG.DEFAULT_PAGE);
  }, []);

  return {
    patients,
    pagination,
    totalPages,
    page,
    limit,
    filters,
    isLoading,
    error: error?.message || null,
    goToPage,
    updateFilters,
    clearFilters,
    refetch,
  };
}

/**
 * Hook for fetching single patient by ID
 */
export function usePatient(id: string | null) {
  const {
    data: patient = null,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [PATIENT_QUERY_KEY, id],
    queryFn: () => (id ? patientsService.getPatientById(id) : null),
    enabled: !!id,
  });

  return {
    patient,
    isLoading,
    error: error?.message || null,
    refetch,
  };
}

// ==================== MUTATIONS ====================

/**
 * Hook for creating a new patient
 */
export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePatientDTO) => patientsService.createPatient(data),
    onSuccess: () => {
      handleApiSuccess('Patient créé avec succès');
      queryClient.invalidateQueries({ queryKey: [PATIENTS_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la création du patient');
    },
  });
}

/**
 * Hook for updating a patient
 */
export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePatientDTO }) =>
      patientsService.updatePatient(id, data),
    onSuccess: (_, variables) => {
      handleApiSuccess('Patient mis à jour avec succès');
      queryClient.invalidateQueries({ queryKey: [PATIENT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [PATIENTS_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la mise à jour du patient');
    },
  });
}

/**
 * Hook for deleting a patient
 */
export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsService.deletePatient(id),
    onSuccess: () => {
      handleApiSuccess('Patient supprimé avec succès');
      queryClient.invalidateQueries({ queryKey: [PATIENTS_QUERY_KEY] });
    },
    onError: (error) => {
      handleApiError(error, 'Échec de la suppression du patient');
    },
  });
}
