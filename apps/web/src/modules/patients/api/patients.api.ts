/**
 * Patients API Client - Mock Implementation
 * This layer handles API communication and returns DTOs
 */

import { Gender, BloodType, PatientStatus } from '@/common/constants/enums';
import { PaginatedResponse, OperationResponse } from '@/common/types/api.types';

// ==================== DTOs (match backend) ====================

export interface PatientDTO {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string; // ISO string from API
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
  bloodType: BloodType | null;
  allergies: string | null;
  antecedents: string | null;
  currentMedications: string | null;
  status: PatientStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PatientListDTO {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  age: number;
  gender: Gender;
  phone: string;
  email: string | null;
  socialSecurityNumber: string | null;
  mutuelle: string | null;
  status: PatientStatus;
  createdAt: string;
}

export interface CreatePatientDTO {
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
  notes?: string;
}

export interface UpdatePatientDTO {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  gender?: Gender;
  phone?: string;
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

// ==================== MOCK DATA ====================

const MOCK_PATIENTS: PatientDTO[] = [
  {
    id: '1',
    firstName: 'Ahmed',
    lastName: 'Ben Ali',
    fullName: 'Ahmed Ben Ali',
    birthDate: '1985-04-12',
    age: 39,
    gender: Gender.Male,
    phone: '55 123 456',
    email: 'ahmed.benali@email.tn',
    address: '15 Rue de la Liberté',
    city: 'Tunis',
    postalCode: '1000',
    socialSecurityNumber: '185041234567',
    mutuelle: 'CNAM',
    mutuelleMemberNumber: 'CN-2024-001',
    bloodType: BloodType.APositive,
    allergies: 'Pénicilline',
    antecedents: 'Hypertension artérielle depuis 2018',
    currentMedications: 'Amlodipine 5mg',
    status: PatientStatus.Active,
    notes: 'Patient régulier, suivi mensuel pour HTA',
    createdAt: '2023-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
  },
  {
    id: '2',
    firstName: 'Sarra',
    lastName: 'Trabelsi',
    fullName: 'Sarra Trabelsi',
    birthDate: '1990-08-25',
    age: 34,
    gender: Gender.Female,
    phone: '22 987 654',
    email: 'sarra.trabelsi@gmail.com',
    address: '42 Avenue Habib Bourguiba',
    city: 'Sousse',
    postalCode: '4000',
    socialSecurityNumber: '290081234567',
    mutuelle: 'CNRPS',
    mutuelleMemberNumber: null,
    bloodType: BloodType.OPositive,
    allergies: null,
    antecedents: 'Diabète gestationnel en 2022',
    currentMedications: null,
    status: PatientStatus.Active,
    notes: null,
    createdAt: '2023-03-20T09:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
  },
  {
    id: '3',
    firstName: 'Mohamed',
    lastName: 'Jaziri',
    fullName: 'Mohamed Jaziri',
    birthDate: '1978-01-30',
    age: 46,
    gender: Gender.Male,
    phone: '98 111 222',
    email: null,
    address: '8 Rue Ibn Khaldoun',
    city: 'Sfax',
    postalCode: '3000',
    socialSecurityNumber: '178011234567',
    mutuelle: 'CNAM',
    mutuelleMemberNumber: 'CN-2023-156',
    bloodType: BloodType.BNegative,
    allergies: 'Aspirine, Latex',
    antecedents: 'Appendicectomie 2005, Cholestérol',
    currentMedications: 'Atorvastatine 20mg',
    status: PatientStatus.Active,
    notes: 'Attention: allergies multiples',
    createdAt: '2022-06-10T15:00:00Z',
    updatedAt: '2024-01-15T16:45:00Z',
  },
  {
    id: '4',
    firstName: 'Leila',
    lastName: 'Mansouri',
    fullName: 'Leila Mansouri',
    birthDate: '1995-12-10',
    age: 29,
    gender: Gender.Female,
    phone: '50 555 444',
    email: 'leila.m@outlook.com',
    address: '27 Avenue de France',
    city: 'Tunis',
    postalCode: '1002',
    socialSecurityNumber: null,
    mutuelle: null,
    mutuelleMemberNumber: null,
    bloodType: null,
    allergies: null,
    antecedents: null,
    currentMedications: null,
    status: PatientStatus.Active,
    notes: 'Nouvelle patiente',
    createdAt: '2024-01-10T10:30:00Z',
    updatedAt: '2024-01-10T10:30:00Z',
  },
  {
    id: '5',
    firstName: 'Karim',
    lastName: 'Bouzid',
    fullName: 'Karim Bouzid',
    birthDate: '1968-07-22',
    age: 56,
    gender: Gender.Male,
    phone: '71 333 888',
    email: 'karim.bouzid@email.tn',
    address: '5 Rue de Carthage',
    city: 'Tunis',
    postalCode: '1000',
    socialSecurityNumber: '168071234567',
    mutuelle: 'CNSS',
    mutuelleMemberNumber: 'CS-2020-789',
    bloodType: BloodType.ABPositive,
    allergies: null,
    antecedents: 'Infarctus 2019, Stent coronarien',
    currentMedications: 'Clopidogrel 75mg, Bisoprolol 5mg, Aspirine 100mg',
    status: PatientStatus.Active,
    notes: 'Patient cardiaque sous surveillance étroite',
    createdAt: '2020-03-15T08:00:00Z',
    updatedAt: '2024-01-22T09:00:00Z',
  },
];

// ==================== API MOCK FUNCTIONS ====================

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const patientsApi = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<PaginatedResponse<PatientListDTO>> {
    await delay(500); // Simulate network delay

    let filtered = [...MOCK_PATIENTS];

    // Apply search filter
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.firstName.toLowerCase().includes(search) ||
          p.lastName.toLowerCase().includes(search) ||
          p.phone.includes(search) ||
          (p.socialSecurityNumber && p.socialSecurityNumber.includes(search))
      );
    }

    // Apply status filter
    if (params?.status) {
      filtered = filtered.filter(p => p.status === params.status);
    }

    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const end = start + limit;

    const items: PatientListDTO[] = filtered.slice(start, end).map(p => ({
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      fullName: p.fullName,
      birthDate: p.birthDate,
      age: p.age,
      gender: p.gender,
      phone: p.phone,
      email: p.email,
      socialSecurityNumber: p.socialSecurityNumber,
      mutuelle: p.mutuelle,
      status: p.status,
      createdAt: p.createdAt,
    }));

    return {
      items,
      pagination: {
        total: filtered.length,
        page,
        limit,
      },
    };
  },

  async getById(id: string): Promise<PatientDTO> {
    await delay(300);

    const patient = MOCK_PATIENTS.find(p => p.id === id);
    if (!patient) {
      throw { message: 'Patient non trouvé', errorCode: 3001 };
    }

    return patient;
  },

  async create(data: CreatePatientDTO): Promise<OperationResponse> {
    await delay(500);

    // Simulate validation
    if (data.socialSecurityNumber) {
      const exists = MOCK_PATIENTS.some(
        p => p.socialSecurityNumber === data.socialSecurityNumber
      );
      if (exists) {
        throw { message: 'Numéro de sécurité sociale déjà utilisé', errorCode: 3002 };
      }
    }

    // In real app, this would be added to the database
    const newPatient: PatientDTO = {
      id: String(MOCK_PATIENTS.length + 1),
      ...data,
      fullName: `${data.firstName} ${data.lastName}`,
      age: calculateAge(data.birthDate),
      email: data.email || null,
      address: data.address || null,
      city: data.city || null,
      postalCode: data.postalCode || null,
      socialSecurityNumber: data.socialSecurityNumber || null,
      mutuelle: data.mutuelle || null,
      mutuelleMemberNumber: data.mutuelleMemberNumber || null,
      bloodType: data.bloodType || null,
      allergies: data.allergies || null,
      antecedents: data.antecedents || null,
      currentMedications: data.currentMedications || null,
      notes: data.notes || null,
      status: PatientStatus.Active,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_PATIENTS.push(newPatient);

    return { message: 'Patient créé avec succès' };
  },

  async update(id: string, data: UpdatePatientDTO): Promise<OperationResponse> {
    await delay(500);

    const index = MOCK_PATIENTS.findIndex(p => p.id === id);
    if (index === -1) {
      throw { message: 'Patient non trouvé', errorCode: 3001 };
    }

    // In real app, this would update the database
    MOCK_PATIENTS[index] = {
      ...MOCK_PATIENTS[index],
      ...data,
      fullName: data.firstName && data.lastName
        ? `${data.firstName} ${data.lastName}`
        : MOCK_PATIENTS[index].fullName,
      updatedAt: new Date().toISOString(),
    };

    return { message: 'Patient mis à jour avec succès' };
  },

  async delete(id: string): Promise<OperationResponse> {
    await delay(500);

    const index = MOCK_PATIENTS.findIndex(p => p.id === id);
    if (index === -1) {
      throw { message: 'Patient non trouvé', errorCode: 3001 };
    }

    // In real app, would check for pending appointments and invoices
    MOCK_PATIENTS.splice(index, 1);

    return { message: 'Patient supprimé avec succès' };
  },
};

// Helper function
function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}
