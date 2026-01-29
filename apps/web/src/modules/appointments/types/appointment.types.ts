/**
 * Appointment Types - Frontend Domain Models
 */

import { AppointmentType, AppointmentStatus } from '@/common/constants/enums';

// Frontend Domain Model
export interface Appointment {
  id: string;
  dateTime: Date;
  duration: number; // minutes
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  diagnosis: string | null;
  prescription: string | null;
  consultationNotes: string | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  patient: {
    id: string;
    fullName: string;
    phone: string;
    age?: number;
    allergies?: string | null;
    currentMedications?: string | null;
  };
  createdBy: {
    id: string;
    fullName: string;
  };
  hasInvoice: boolean;
}

// Appointment List Item (lighter version)
export interface AppointmentListItem {
  id: string;
  dateTime: Date;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  patient: {
    id: string;
    fullName: string;
    phone: string;
  };
}

// Daily Schedule
export interface DailySchedule {
  date: string;
  appointments: AppointmentListItem[];
  totalCount: number;
  completedCount: number;
  cancelledCount: number;
}

// Appointment Filters
export interface AppointmentFilters {
  status?: AppointmentStatus;
  patientId?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
}

// Appointment Form Data
export interface AppointmentFormData {
  patientId: string;
  dateTime: string;
  duration?: number;
  type: AppointmentType;
  reason?: string;
  notes?: string;
}

// Complete Appointment Form Data (Doctor only)
export interface CompleteAppointmentFormData {
  diagnosis?: string;
  prescription?: string;
  consultationNotes?: string;
}
