/**
 * Consultation Types - Frontend Domain Models
 */

import { AppointmentType, AppointmentStatus } from '@/common/constants/enums';

// Vital Signs
export interface VitalSigns {
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  heartRate: number | null;
  temperature: number | null;
  weight: number | null;
  height: number | null;
}

// Patient info for consultation context
export interface ConsultationPatient {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  birthDate: Date;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  // Medical info
  bloodType: string | null;
  allergies: string | null;
  antecedents: string | null;
  currentMedications: string | null;
}

// Appointment reference in consultation
export interface ConsultationAppointment {
  id: string;
  dateTime: Date;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
}

// Full Consultation entity
export interface Consultation {
  id: string;
  appointmentId: string | null;
  patientId: string;
  doctorId: string;
  // Timing
  startedAt: Date;
  completedAt: Date | null;
  // Chief complaint
  chiefComplaint: string | null;
  // Vital signs
  vitalSigns: VitalSigns;
  // Clinical
  diagnosis: string | null;
  notes: string | null;
  // Follow-up
  followUpDate: Date | null;
  followUpNotes: string | null;
  // Relations
  patient: ConsultationPatient;
  appointment: ConsultationAppointment | null;
  doctor: {
    id: string;
    fullName: string;
  };
  // Linked entities
  hasOrdonnance: boolean;
  hasInvoice: boolean;
  // Meta
  createdAt: Date;
  updatedAt: Date;
}

// Consultation list item (lighter version)
export interface ConsultationListItem {
  id: string;
  patientId: string;
  startedAt: Date;
  completedAt: Date | null;
  diagnosis: string | null;
  patient: {
    id: string;
    fullName: string;
    phone: string;
  };
  hasOrdonnance: boolean;
  hasInvoice: boolean;
}

// Previous consultation summary for patient history
export interface PreviousConsultation {
  id: string;
  startedAt: Date;
  completedAt: Date | null;
  chiefComplaint: string | null;
  diagnosis: string | null;
  notes: string | null;
  vitalSigns: VitalSigns;
  followUpDate: Date | null;
  doctor: {
    id: string;
    fullName: string;
  };
}

// Form data for creating/updating consultation
export interface ConsultationFormData {
  chiefComplaint?: string;
  // Vital signs
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
  // Clinical
  diagnosis?: string;
  notes?: string;
  // Follow-up
  followUpDate?: string;
  followUpNotes?: string;
}

// Start consultation DTO
export interface StartConsultationDTO {
  appointmentId: string;
  chiefComplaint?: string;
}

// Complete consultation DTO
export interface CompleteConsultationDTO {
  diagnosis?: string;
  notes?: string;
  followUpDate?: string;
  followUpNotes?: string;
}
