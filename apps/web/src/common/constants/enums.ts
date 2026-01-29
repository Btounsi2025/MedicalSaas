/**
 * Frontend Enums - Mirror backend enums
 */

// User Roles
export enum UserRole {
  SuperAdmin = 'super_admin',
  Admin = 'admin',       // Doctor
  Secretary = 'secretary',
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.SuperAdmin]: 'Super Admin',
  [UserRole.Admin]: 'Médecin',
  [UserRole.Secretary]: 'Secrétaire',
};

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

export const MEDICAL_SPECIALTY_LABELS: Record<MedicalSpecialty, string> = {
  [MedicalSpecialty.Generalist]: 'Médecin Généraliste',
  [MedicalSpecialty.Psychiatrist]: 'Psychiatre',
  [MedicalSpecialty.Dermatologist]: 'Dermatologue',
  [MedicalSpecialty.Pediatrician]: 'Pédiatre',
  [MedicalSpecialty.Cardiologist]: 'Cardiologue',
  [MedicalSpecialty.Gynecologist]: 'Gynécologue',
  [MedicalSpecialty.Ophthalmologist]: 'Ophtalmologue',
  [MedicalSpecialty.Dentist]: 'Dentiste',
  [MedicalSpecialty.Other]: 'Autre',
};

// Gender
export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

export const GENDER_LABELS: Record<Gender, string> = {
  [Gender.Male]: 'Homme',
  [Gender.Female]: 'Femme',
  [Gender.Other]: 'Autre',
};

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

export const BLOOD_TYPE_LABELS: Record<BloodType, string> = {
  [BloodType.APositive]: 'A+',
  [BloodType.ANegative]: 'A-',
  [BloodType.BPositive]: 'B+',
  [BloodType.BNegative]: 'B-',
  [BloodType.ABPositive]: 'AB+',
  [BloodType.ABNegative]: 'AB-',
  [BloodType.OPositive]: 'O+',
  [BloodType.ONegative]: 'O-',
};

// Patient Status
export enum PatientStatus {
  Active = 'active',
  Inactive = 'inactive',
  Deceased = 'deceased',
}

export const PATIENT_STATUS_LABELS: Record<PatientStatus, string> = {
  [PatientStatus.Active]: 'Actif',
  [PatientStatus.Inactive]: 'Inactif',
  [PatientStatus.Deceased]: 'Décédé',
};

// Subscription Status
export enum SubscriptionStatus {
  Trial = 'trial',
  Active = 'active',
  Suspended = 'suspended',
  Cancelled = 'cancelled',
  Expired = 'expired',
}

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  [SubscriptionStatus.Trial]: 'Essai',
  [SubscriptionStatus.Active]: 'Actif',
  [SubscriptionStatus.Suspended]: 'Suspendu',
  [SubscriptionStatus.Cancelled]: 'Annulé',
  [SubscriptionStatus.Expired]: 'Expiré',
};

// Subscription Tier
export enum SubscriptionTier {
  Basic = 'basic',
  Premium = 'premium',
}

export const SUBSCRIPTION_TIER_LABELS: Record<SubscriptionTier, string> = {
  [SubscriptionTier.Basic]: 'Basic',
  [SubscriptionTier.Premium]: 'Premium',
};

// Appointment Type
export enum AppointmentType {
  Consultation = 'consultation',
  FollowUp = 'follow_up',
  Emergency = 'emergency',
  Checkup = 'checkup',
  Administrative = 'administrative',
}

export const APPOINTMENT_TYPE_LABELS: Record<AppointmentType, string> = {
  [AppointmentType.Consultation]: 'Consultation',
  [AppointmentType.FollowUp]: 'Suivi',
  [AppointmentType.Emergency]: 'Urgence',
  [AppointmentType.Checkup]: 'Bilan',
  [AppointmentType.Administrative]: 'Administratif',
};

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

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  [AppointmentStatus.Scheduled]: 'Programmé',
  [AppointmentStatus.Confirmed]: 'Confirmé',
  [AppointmentStatus.InWaiting]: 'En attente',
  [AppointmentStatus.InProgress]: 'En cours',
  [AppointmentStatus.Completed]: 'Terminé',
  [AppointmentStatus.Cancelled]: 'Annulé',
  [AppointmentStatus.NoShow]: 'Absent',
};

// Payment Status
export enum PaymentStatus {
  Pending = 'pending',
  Paid = 'paid',
  Partial = 'partial',
  Cancelled = 'cancelled',
  Refunded = 'refunded',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.Pending]: 'En attente',
  [PaymentStatus.Paid]: 'Payé',
  [PaymentStatus.Partial]: 'Partiel',
  [PaymentStatus.Cancelled]: 'Annulé',
  [PaymentStatus.Refunded]: 'Remboursé',
};

// Payment Method
export enum PaymentMethod {
  Cash = 'cash',
  Card = 'card',
  Check = 'check',
  Transfer = 'transfer',
  Mutuelle = 'mutuelle',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.Cash]: 'Espèces',
  [PaymentMethod.Card]: 'Carte bancaire',
  [PaymentMethod.Check]: 'Chèque',
  [PaymentMethod.Transfer]: 'Virement',
  [PaymentMethod.Mutuelle]: 'Mutuelle',
};
