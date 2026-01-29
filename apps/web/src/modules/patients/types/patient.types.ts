/**
 * Patient Types - Frontend Domain Models
 */

import { Gender, BloodType, PatientStatus } from '@/common/constants/enums';

// Frontend Domain Model - Used in UI
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: Date;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  mutuelleMemberNumber: string | null;
  // Medical data (only visible to Admin/Doctor)
  bloodType: BloodType | null;
  allergies: string | null;
  antecedents: string | null;
  currentMedications: string | null;
  status: PatientStatus;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Patient List Item (lighter version for lists)
export interface PatientListItem {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: Date;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  status: PatientStatus;
  createdAt: Date;
}

// Patient Filters
export interface PatientFilters {
  search?: string;
  status?: PatientStatus;
}

// Patient Form Data (for create/update)
export interface PatientFormData {
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  socialSecurityNumber?: string;
  mutuelle?: string;
  mutuelleMemberNumber?: string;
  bloodType?: BloodType;
  allergies?: string;
  antecedents?: string;
  currentMedications?: string;
  status?: PatientStatus;
  notes?: string;
}
