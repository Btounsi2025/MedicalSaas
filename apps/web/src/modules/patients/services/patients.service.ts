/**
 * Patients Service
 * Business logic layer - orchestrates API calls and transformations
 */

import { patientsApi, CreatePatientDTO, UpdatePatientDTO } from '../api/patients.api';
import {
  transformPatient,
  transformPatientList,
} from '../transformers/patient.transformer';
import { Patient, PatientListItem, PatientFilters } from '../types/patient.types';
import { PaginationMeta } from '@/common/types/api.types';

export interface PatientsListResult {
  patients: PatientListItem[];
  pagination: PaginationMeta;
}

export const patientsService = {
  /**
   * Get paginated list of patients
   */
  async getPatients(
    page: number = 1,
    limit: number = 10,
    filters?: PatientFilters
  ): Promise<PatientsListResult> {
    const response = await patientsApi.getAll({
      page,
      limit,
      search: filters?.search,
      status: filters?.status,
    });

    return {
      patients: transformPatientList(response.items),
      pagination: response.pagination,
    };
  },

  /**
   * Get patient by ID
   */
  async getPatientById(id: string): Promise<Patient> {
    const dto = await patientsApi.getById(id);
    return transformPatient(dto);
  },

  /**
   * Create new patient
   */
  async createPatient(data: CreatePatientDTO): Promise<void> {
    await patientsApi.create(data);
  },

  /**
   * Update patient
   */
  async updatePatient(id: string, data: UpdatePatientDTO): Promise<void> {
    await patientsApi.update(id, data);
  },

  /**
   * Delete patient
   */
  async deletePatient(id: string): Promise<void> {
    await patientsApi.delete(id);
  },
};
