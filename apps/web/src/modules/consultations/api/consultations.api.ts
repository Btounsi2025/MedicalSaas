/**
 * Consultations API Client - Mock Implementation
 */

import { AppointmentType, AppointmentStatus } from '@/common/constants/enums';

// ==================== DTOs ====================

export interface ConsultationDTO {
  id: string;
  appointmentId: string | null;
  patientId: string;
  doctorId: string;
  startedAt: string;
  completedAt: string | null;
  chiefComplaint: string | null;
  // Vital signs
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  heartRate: number | null;
  temperature: number | null;
  weight: number | null;
  height: number | null;
  // Clinical
  diagnosis: string | null;
  notes: string | null;
  followUpDate: string | null;
  followUpNotes: string | null;
  // Relations
  patient: {
    id: string;
    fullName: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    age: number;
    gender: string;
    phone: string;
    email: string | null;
    bloodType: string | null;
    allergies: string | null;
    antecedents: string | null;
    currentMedications: string | null;
  };
  appointment: {
    id: string;
    dateTime: string;
    duration: number;
    type: AppointmentType;
    status: AppointmentStatus;
    reason: string | null;
    notes: string | null;
  } | null;
  doctor: {
    id: string;
    fullName: string;
  };
  hasOrdonnance: boolean;
  hasInvoice: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PreviousConsultationDTO {
  id: string;
  startedAt: string;
  completedAt: string | null;
  chiefComplaint: string | null;
  diagnosis: string | null;
  notes: string | null;
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  heartRate: number | null;
  temperature: number | null;
  weight: number | null;
  height: number | null;
  followUpDate: string | null;
  doctor: {
    id: string;
    fullName: string;
  };
}

export interface StartConsultationDTO {
  appointmentId: string;
  chiefComplaint?: string;
}

export interface UpdateConsultationDTO {
  chiefComplaint?: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
  diagnosis?: string;
  notes?: string;
  followUpDate?: string;
  followUpNotes?: string;
}

export interface CompleteConsultationDTO {
  diagnosis?: string;
  notes?: string;
  followUpDate?: string;
  followUpNotes?: string;
}

// ==================== MOCK DATA ====================

const MOCK_PATIENTS = [
  {
    id: '1',
    fullName: 'Ahmed Ben Ali',
    firstName: 'Ahmed',
    lastName: 'Ben Ali',
    birthDate: '1979-05-15',
    age: 45,
    gender: 'male',
    phone: '55 123 456',
    email: 'ahmed@email.com',
    bloodType: 'A_positive',
    allergies: 'Pénicilline',
    antecedents: 'Hypertension artérielle depuis 2018. Appendicectomie en 2005.',
    currentMedications: null,
  },
  {
    id: '2',
    fullName: 'Sarra Trabelsi',
    firstName: 'Sarra',
    lastName: 'Trabelsi',
    birthDate: '1989-08-22',
    age: 35,
    gender: 'female',
    phone: '22 987 654',
    email: 'sarra.t@email.com',
    bloodType: 'O_positive',
    allergies: 'Aspirine, Ibuprofène',
    antecedents: 'Asthme léger. Grossesse en 2020.',
    currentMedications: 'Vitamine D',
  },
  {
    id: '5',
    fullName: 'Karim Bouzid',
    firstName: 'Karim',
    lastName: 'Bouzid',
    birthDate: '1962-03-10',
    age: 62,
    gender: 'male',
    phone: '71 333 888',
    email: null,
    bloodType: 'B_positive',
    allergies: null,
    antecedents: 'Diabète type 2 depuis 2010. Hypertension depuis 2015.',
    currentMedications: 'Amlodipine 5mg, Metformine 500mg',
  },
];

const MOCK_PREVIOUS_CONSULTATIONS: PreviousConsultationDTO[] = [
  {
    id: 'prev-1',
    startedAt: '2024-12-15T10:00:00Z',
    completedAt: '2024-12-15T10:30:00Z',
    chiefComplaint: 'Contrôle tension',
    diagnosis: 'Hypertension contrôlée',
    notes: 'TA 13/8. Continuer traitement actuel.',
    bloodPressureSystolic: 130,
    bloodPressureDiastolic: 80,
    heartRate: 72,
    temperature: 36.5,
    weight: 78,
    height: 175,
    followUpDate: '2025-01-15',
    doctor: { id: '1', fullName: 'Dr. Mohamed Docteur' },
  },
  {
    id: 'prev-2',
    startedAt: '2024-11-10T09:00:00Z',
    completedAt: '2024-11-10T09:45:00Z',
    chiefComplaint: 'Douleurs thoraciques',
    diagnosis: 'Douleurs musculaires intercostales',
    notes: 'ECG normal. Pas de signe cardiaque. Repos conseillé.',
    bloodPressureSystolic: 135,
    bloodPressureDiastolic: 85,
    heartRate: 78,
    temperature: 36.8,
    weight: 79,
    height: 175,
    followUpDate: null,
    doctor: { id: '1', fullName: 'Dr. Mohamed Docteur' },
  },
];

let MOCK_CONSULTATIONS: ConsultationDTO[] = [];
let consultationIdCounter = 1;

// ==================== API MOCK FUNCTIONS ====================

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const consultationsApi = {
  async startConsultation(data: StartConsultationDTO): Promise<ConsultationDTO> {
    await delay(300);

    // Find patient from appointment (simplified)
    const patientIndex = Math.floor(Math.random() * MOCK_PATIENTS.length);
    const patient = MOCK_PATIENTS[patientIndex];

    const consultation: ConsultationDTO = {
      id: `cons-${consultationIdCounter++}`,
      appointmentId: data.appointmentId,
      patientId: patient.id,
      doctorId: '1',
      startedAt: new Date().toISOString(),
      completedAt: null,
      chiefComplaint: data.chiefComplaint || null,
      bloodPressureSystolic: null,
      bloodPressureDiastolic: null,
      heartRate: null,
      temperature: null,
      weight: null,
      height: null,
      diagnosis: null,
      notes: null,
      followUpDate: null,
      followUpNotes: null,
      patient,
      appointment: {
        id: data.appointmentId,
        dateTime: new Date().toISOString(),
        duration: 30,
        type: AppointmentType.Consultation,
        status: AppointmentStatus.InProgress,
        reason: 'Consultation',
        notes: null,
      },
      doctor: { id: '1', fullName: 'Dr. Mohamed Docteur' },
      hasOrdonnance: false,
      hasInvoice: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_CONSULTATIONS.push(consultation);
    return consultation;
  },

  async getById(id: string): Promise<ConsultationDTO> {
    await delay(300);

    const consultation = MOCK_CONSULTATIONS.find(c => c.id === id);
    if (consultation) return consultation;

    // Return a mock consultation for demo
    const patient = MOCK_PATIENTS[0];
    return {
      id,
      appointmentId: '1',
      patientId: patient.id,
      doctorId: '1',
      startedAt: new Date().toISOString(),
      completedAt: null,
      chiefComplaint: 'Douleurs abdominales',
      bloodPressureSystolic: null,
      bloodPressureDiastolic: null,
      heartRate: null,
      temperature: null,
      weight: null,
      height: null,
      diagnosis: null,
      notes: null,
      followUpDate: null,
      followUpNotes: null,
      patient,
      appointment: {
        id: '1',
        dateTime: new Date().toISOString(),
        duration: 30,
        type: AppointmentType.Consultation,
        status: AppointmentStatus.InProgress,
        reason: 'Douleurs abdominales',
        notes: null,
      },
      doctor: { id: '1', fullName: 'Dr. Mohamed Docteur' },
      hasOrdonnance: false,
      hasInvoice: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async getByAppointmentId(appointmentId: string): Promise<ConsultationDTO | null> {
    await delay(300);
    return MOCK_CONSULTATIONS.find(c => c.appointmentId === appointmentId) || null;
  },

  async update(id: string, data: UpdateConsultationDTO): Promise<ConsultationDTO> {
    await delay(300);

    const index = MOCK_CONSULTATIONS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CONSULTATIONS[index] = {
        ...MOCK_CONSULTATIONS[index],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return MOCK_CONSULTATIONS[index];
    }

    throw { message: 'Consultation non trouvée', errorCode: 4001 };
  },

  async complete(id: string, data: CompleteConsultationDTO): Promise<ConsultationDTO> {
    await delay(300);

    const index = MOCK_CONSULTATIONS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CONSULTATIONS[index] = {
        ...MOCK_CONSULTATIONS[index],
        ...data,
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return MOCK_CONSULTATIONS[index];
    }

    // For demo, return success
    return {
      id,
      ...data,
      completedAt: new Date().toISOString(),
    } as ConsultationDTO;
  },

  async getPatientHistory(_patientId: string): Promise<PreviousConsultationDTO[]> {
    await delay(400);
    // Return mock previous consultations (would filter by patientId in real API)
    return MOCK_PREVIOUS_CONSULTATIONS;
  },

  async getPatientById(patientId: string): Promise<ConsultationDTO['patient'] | null> {
    await delay(200);
    return MOCK_PATIENTS.find(p => p.id === patientId) || null;
  },
};
