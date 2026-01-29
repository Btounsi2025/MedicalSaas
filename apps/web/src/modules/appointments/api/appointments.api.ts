/**
 * Appointments API Client - Mock Implementation
 */

import { AppointmentType, AppointmentStatus } from '@/common/constants/enums';
import { PaginatedResponse, OperationResponse } from '@/common/types/api.types';

// ==================== DTOs ====================

export interface AppointmentDTO {
  id: string;
  dateTime: string;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  diagnosis: string | null;
  prescription: string | null;
  consultationNotes: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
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

export interface AppointmentListDTO {
  id: string;
  dateTime: string;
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

export interface DailyScheduleDTO {
  date: string;
  appointments: AppointmentListDTO[];
  totalCount: number;
  completedCount: number;
  cancelledCount: number;
}

export interface CreateAppointmentDTO {
  patientId: string;
  dateTime: string;
  duration?: number;
  type: AppointmentType;
  reason?: string;
  notes?: string;
}

export interface UpdateAppointmentDTO {
  dateTime?: string;
  duration?: number;
  type?: AppointmentType;
  reason?: string;
  notes?: string;
  status?: AppointmentStatus;
}

export interface CompleteAppointmentDTO {
  diagnosis?: string;
  prescription?: string;
  consultationNotes?: string;
}

// ==================== MOCK DATA ====================

// Helper to create today's date at specific time
const createTodayAt = (hours: number, minutes: number = 0): string => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

// Helper to create tomorrow's date at specific time
const createTomorrowAt = (hours: number, minutes: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

const MOCK_APPOINTMENTS: AppointmentDTO[] = [
  {
    id: '1',
    dateTime: createTodayAt(9, 0),
    duration: 30,
    type: AppointmentType.Consultation,
    status: AppointmentStatus.Confirmed,
    reason: 'Douleurs abdominales',
    notes: null,
    diagnosis: null,
    prescription: null,
    consultationNotes: null,
    completedAt: null,
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
    patient: { id: '1', fullName: 'Ahmed Ben Ali', phone: '55 123 456', age: 45, allergies: 'Pénicilline', currentMedications: null },
    createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
    hasInvoice: false,
  },
  {
    id: '2',
    dateTime: createTodayAt(10, 30),
    duration: 30,
    type: AppointmentType.FollowUp,
    status: AppointmentStatus.InWaiting,
    reason: 'Contrôle tension',
    notes: 'Patient hypertendu sous traitement',
    diagnosis: null,
    prescription: null,
    consultationNotes: null,
    completedAt: null,
    createdAt: '2024-01-14T10:00:00Z',
    updatedAt: '2024-01-14T10:00:00Z',
    patient: { id: '5', fullName: 'Karim Bouzid', phone: '71 333 888', age: 62, allergies: null, currentMedications: 'Amlodipine 5mg' },
    createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
    hasInvoice: false,
  },
  {
    id: '3',
    dateTime: createTodayAt(14, 0),
    duration: 45,
    type: AppointmentType.Consultation,
    status: AppointmentStatus.Confirmed,
    reason: 'Première consultation',
    notes: null,
    diagnosis: null,
    prescription: null,
    consultationNotes: null,
    completedAt: null,
    createdAt: '2024-01-13T15:00:00Z',
    updatedAt: '2024-01-13T15:00:00Z',
    patient: { id: '4', fullName: 'Leila Mansouri', phone: '50 555 444', age: 28, allergies: null, currentMedications: null },
    createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
    hasInvoice: false,
  },
  {
    id: '4',
    dateTime: createTodayAt(15, 30),
    duration: 30,
    type: AppointmentType.Checkup,
    status: AppointmentStatus.InWaiting,
    reason: 'Bilan annuel',
    notes: null,
    diagnosis: null,
    prescription: null,
    consultationNotes: null,
    completedAt: null,
    createdAt: '2024-01-12T09:00:00Z',
    updatedAt: '2024-01-20T15:25:00Z',
    patient: { id: '2', fullName: 'Sarra Trabelsi', phone: '22 987 654', age: 35, allergies: 'Aspirine, Ibuprofène', currentMedications: 'Vitamine D' },
    createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
    hasInvoice: false,
  },
  {
    id: '5',
    dateTime: createTomorrowAt(9, 30),
    duration: 30,
    type: AppointmentType.Consultation,
    status: AppointmentStatus.Scheduled,
    reason: 'Maux de tête persistants',
    notes: null,
    diagnosis: null,
    prescription: null,
    consultationNotes: null,
    completedAt: null,
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
    patient: { id: '3', fullName: 'Mohamed Jaziri', phone: '98 111 222', age: 52, allergies: null, currentMedications: 'Metformine 500mg' },
    createdBy: { id: '2', fullName: 'Sarra Secrétaire' },
    hasInvoice: false,
  },
];

// ==================== API MOCK FUNCTIONS ====================

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const appointmentsApi = {
  async getToday(): Promise<DailyScheduleDTO> {
    await delay(400);

    const todayStr = new Date().toISOString().split('T')[0];
    const todayAppointments = MOCK_APPOINTMENTS.filter(a => {
      const aptDate = new Date(a.dateTime).toISOString().split('T')[0];
      return aptDate === todayStr;
    }).map(a => ({
      id: a.id,
      dateTime: a.dateTime,
      duration: a.duration,
      type: a.type,
      status: a.status,
      reason: a.reason,
      patient: a.patient,
    }));

    return {
      date: todayStr,
      appointments: todayAppointments,
      totalCount: todayAppointments.length,
      completedCount: todayAppointments.filter(a => a.status === AppointmentStatus.Completed).length,
      cancelledCount: todayAppointments.filter(a => a.status === AppointmentStatus.Cancelled).length,
    };
  },

  async getSchedule(startDate: string, endDate: string): Promise<AppointmentListDTO[]> {
    await delay(400);

    const start = new Date(startDate);
    const end = new Date(endDate);

    return MOCK_APPOINTMENTS
      .filter(a => {
        const aptDate = new Date(a.dateTime);
        return aptDate >= start && aptDate <= end;
      })
      .map(a => ({
        id: a.id,
        dateTime: a.dateTime,
        duration: a.duration,
        type: a.type,
        status: a.status,
        reason: a.reason,
        patient: a.patient,
      }));
  },

  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
    patientId?: string;
    date?: string;
  }): Promise<PaginatedResponse<AppointmentListDTO>> {
    await delay(500);

    let filtered = [...MOCK_APPOINTMENTS];

    if (params?.status) {
      filtered = filtered.filter(a => a.status === params.status);
    }

    if (params?.patientId) {
      filtered = filtered.filter(a => a.patient.id === params.patientId);
    }

    if (params?.date) {
      filtered = filtered.filter(a => {
        const aptDate = new Date(a.dateTime).toISOString().split('T')[0];
        return aptDate === params.date;
      });
    }

    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const start = (page - 1) * limit;
    const end = start + limit;

    const items = filtered.slice(start, end).map(a => ({
      id: a.id,
      dateTime: a.dateTime,
      duration: a.duration,
      type: a.type,
      status: a.status,
      reason: a.reason,
      patient: a.patient,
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

  async getById(id: string): Promise<AppointmentDTO> {
    await delay(300);

    const appointment = MOCK_APPOINTMENTS.find(a => a.id === id);
    if (!appointment) {
      throw { message: 'Rendez-vous non trouvé', errorCode: 4001 };
    }

    return appointment;
  },

  async create(data: CreateAppointmentDTO): Promise<OperationResponse> {
    await delay(500);

    // Check for past date
    if (new Date(data.dateTime) < new Date()) {
      throw { message: 'Date dans le passé', errorCode: 4004 };
    }

    return { message: 'Rendez-vous créé avec succès' };
  },

  async update(id: string, _data: UpdateAppointmentDTO): Promise<OperationResponse> {
    await delay(500);

    const index = MOCK_APPOINTMENTS.findIndex(a => a.id === id);
    if (index === -1) {
      throw { message: 'Rendez-vous non trouvé', errorCode: 4001 };
    }

    return { message: 'Rendez-vous mis à jour' };
  },

  async confirm(_id: string): Promise<OperationResponse> {
    await delay(300);
    return { message: 'Rendez-vous confirmé' };
  },

  async checkIn(_id: string): Promise<OperationResponse> {
    await delay(300);
    return { message: 'Patient enregistré' };
  },

  async start(_id: string): Promise<OperationResponse> {
    await delay(300);
    return { message: 'Consultation démarrée' };
  },

  async complete(_id: string, _data: CompleteAppointmentDTO): Promise<OperationResponse> {
    await delay(500);
    return { message: 'Consultation terminée' };
  },

  async cancel(_id: string): Promise<OperationResponse> {
    await delay(300);
    return { message: 'Rendez-vous annulé' };
  },

  async markNoShow(_id: string): Promise<OperationResponse> {
    await delay(300);
    return { message: 'Marqué comme absent' };
  },

  async delete(_id: string): Promise<OperationResponse> {
    await delay(500);
    return { message: 'Rendez-vous supprimé' };
  },
};
