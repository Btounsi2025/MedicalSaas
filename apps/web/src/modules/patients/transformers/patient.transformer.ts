/**
 * Patient Transformer - Anti-Corruption Layer
 * Transforms DTOs from API to frontend domain models
 */

import { PatientDTO, PatientListDTO } from '../api/patients.api';
import { Patient, PatientListItem } from '../types/patient.types';

/**
 * Transform PatientDTO to Patient domain model
 */
export const transformPatient = (dto: PatientDTO): Patient => ({
  id: dto.id,
  firstName: dto.firstName,
  lastName: dto.lastName,
  fullName: dto.fullName,
  birthDate: new Date(dto.birthDate),
  age: dto.age,
  gender: dto.gender,
  phone: dto.phone,
  email: dto.email,
  address: dto.address,
  city: dto.city,
  postalCode: dto.postalCode,
  socialSecurityNumber: dto.socialSecurityNumber,
  mutuelle: dto.mutuelle,
  mutuelleMemberNumber: dto.mutuelleMemberNumber,
  bloodType: dto.bloodType,
  allergies: dto.allergies,
  antecedents: dto.antecedents,
  currentMedications: dto.currentMedications,
  status: dto.status,
  notes: dto.notes,
  createdAt: new Date(dto.createdAt),
  updatedAt: new Date(dto.updatedAt),
});

/**
 * Transform PatientListDTO to PatientListItem domain model
 */
export const transformPatientListItem = (dto: PatientListDTO): PatientListItem => ({
  id: dto.id,
  firstName: dto.firstName,
  lastName: dto.lastName,
  fullName: dto.fullName,
  birthDate: new Date(dto.birthDate),
  age: dto.age,
  gender: dto.gender,
  phone: dto.phone,
  email: dto.email,
  socialSecurityNumber: dto.socialSecurityNumber,
  mutuelle: dto.mutuelle,
  status: dto.status,
  createdAt: new Date(dto.createdAt),
});

/**
 * Transform array of PatientListDTO
 */
export const transformPatientList = (dtos: PatientListDTO[]): PatientListItem[] =>
  dtos.map(transformPatientListItem);
