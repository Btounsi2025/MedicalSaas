// User Roles
export enum UserRole {
  SuperAdmin = 'super_admin',
  Admin = 'admin',       // Doctor
  Secretary = 'secretary',
}

// Medical Specialty
export enum MedicalSpecialty {
  Generalist = 'generalist',
  Psychiatrist = 'psychiatrist',
  Dermatologist = 'dermatologist',
  Pediatrician = 'pediatrician',
  Cardiologist = 'cardiologist',
  Gynecologist = 'gynecologist',
  Ophthalmologist = 'ophthalmologist',
  Dentist = 'dentist',
  Other = 'other',
}

// Gender
export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

// Blood Type
export enum BloodType {
  APositive = 'A_positive',
  ANegative = 'A_negative',
  BPositive = 'B_positive',
  BNegative = 'B_negative',
  ABPositive = 'AB_positive',
  ABNegative = 'AB_negative',
  OPositive = 'O_positive',
  ONegative = 'O_negative',
}

// Patient Status
export enum PatientStatus {
  Active = 'active',
  Inactive = 'inactive',
  Deceased = 'deceased',
}

// Subscription Status
export enum SubscriptionStatus {
  Trial = 'trial',
  Active = 'active',
  Suspended = 'suspended',
  Cancelled = 'cancelled',
  Expired = 'expired',
}

// Subscription Tier
export enum SubscriptionTier {
  Basic = 'basic',
  Premium = 'premium',
}

// Appointment Type
export enum AppointmentType {
  Consultation = 'consultation',
  FollowUp = 'follow_up',
  Emergency = 'emergency',
  Checkup = 'checkup',
  Administrative = 'administrative',
}

// Appointment Status
export enum AppointmentStatus {
  Scheduled = 'scheduled',
  Confirmed = 'confirmed',
  InWaiting = 'in_waiting',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
  NoShow = 'no_show',
}

// Payment Status
export enum PaymentStatus {
  Pending = 'pending',
  Paid = 'paid',
  Partial = 'partial',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
}

// Payment Method
export enum PaymentMethod {
  Cash = 'cash',
  Card = 'card',
  Check = 'check',
  Transfer = 'transfer',
  Mutuelle = 'mutuelle',
}
