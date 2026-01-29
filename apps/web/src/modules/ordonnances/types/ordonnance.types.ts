/**
 * Ordonnance (Prescription) Types - Frontend Domain Models
 */

// Single medication item in prescription
export interface OrdonnanceItem {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number | null;
  instructions: string | null;
  sortOrder: number;
}

// Form data for ordonnance item
export interface OrdonnanceItemFormData {
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity?: number;
  instructions?: string;
}

// Full Ordonnance entity
export interface Ordonnance {
  id: string;
  consultationId: string;
  patientId: string;
  doctorId: string;
  // Dates
  prescribedAt: Date;
  validUntil: Date;
  printedAt: Date | null;
  // Content
  items: OrdonnanceItem[];
  notes: string | null;
  // Relations
  patient: {
    id: string;
    fullName: string;
    birthDate: Date;
    age: number;
  };
  doctor: {
    id: string;
    fullName: string;
  };
  // Meta
  createdAt: Date;
  updatedAt: Date;
}

// Ordonnance list item
export interface OrdonnanceListItem {
  id: string;
  consultationId: string;
  prescribedAt: Date;
  validUntil: Date;
  printedAt: Date | null;
  itemCount: number;
  patient: {
    id: string;
    fullName: string;
  };
}

// Create ordonnance DTO
export interface CreateOrdonnanceDTO {
  consultationId: string;
  items: OrdonnanceItemFormData[];
  notes?: string;
  validUntilDays?: number; // Default 90 days
}

// Update ordonnance DTO
export interface UpdateOrdonnanceDTO {
  items?: OrdonnanceItemFormData[];
  notes?: string;
}

// Print data for PDF generation
export interface OrdonnancePrintData {
  // Header
  doctorName: string;
  doctorSpecialty: string;
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  // Patient
  patientName: string;
  patientAge: number;
  patientAddress?: string;
  // Prescription
  prescribedAt: Date;
  validUntil: Date;
  items: OrdonnanceItem[];
  notes: string | null;
  // Footer
  ordonnanceId: string;
}
