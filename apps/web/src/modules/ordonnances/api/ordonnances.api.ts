/**
 * Ordonnances API Client - Mock Implementation
 */

import type {
  CreateOrdonnanceDTO,
} from '../types/ordonnance.types';

// ==================== DTOs ====================

export interface OrdonnanceDTO {
  id: string;
  consultationId: string;
  patientId: string;
  doctorId: string;
  prescribedAt: string;
  validUntil: string;
  printedAt: string | null;
  items: OrdonnanceItemDTO[];
  notes: string | null;
  patient: {
    id: string;
    fullName: string;
    birthDate: string;
    age: number;
  };
  doctor: {
    id: string;
    fullName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrdonnanceItemDTO {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number | null;
  instructions: string | null;
  sortOrder: number;
}

// ==================== MOCK DATA ====================

let MOCK_ORDONNANCES: OrdonnanceDTO[] = [];
let ordonnanceIdCounter = 1;
let itemIdCounter = 1;

// ==================== API MOCK FUNCTIONS ====================

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const ordonnancesApi = {
  async create(data: CreateOrdonnanceDTO): Promise<OrdonnanceDTO> {
    await delay(300);

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + (data.validUntilDays || 90));

    const ordonnance: OrdonnanceDTO = {
      id: `ord-${ordonnanceIdCounter++}`,
      consultationId: data.consultationId,
      patientId: '1', // Would come from consultation
      doctorId: '1',
      prescribedAt: new Date().toISOString(),
      validUntil: validUntil.toISOString(),
      printedAt: null,
      items: data.items.map((item, index) => ({
        id: `item-${itemIdCounter++}`,
        ...item,
        quantity: item.quantity || null,
        instructions: item.instructions || null,
        sortOrder: index,
      })),
      notes: data.notes || null,
      patient: {
        id: '1',
        fullName: 'Ahmed Ben Ali',
        birthDate: '1979-05-15',
        age: 45,
      },
      doctor: {
        id: '1',
        fullName: 'Dr. Mohamed Docteur',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_ORDONNANCES.push(ordonnance);
    return ordonnance;
  },

  async getById(id: string): Promise<OrdonnanceDTO> {
    await delay(300);

    const ordonnance = MOCK_ORDONNANCES.find(o => o.id === id);
    if (ordonnance) return ordonnance;

    throw { message: 'Ordonnance non trouvée', errorCode: 4001 };
  },

  async getByConsultationId(consultationId: string): Promise<OrdonnanceDTO[]> {
    await delay(300);
    return MOCK_ORDONNANCES.filter(o => o.consultationId === consultationId);
  },

  async getByPatientId(patientId: string): Promise<OrdonnanceDTO[]> {
    await delay(400);
    return MOCK_ORDONNANCES.filter(o => o.patientId === patientId);
  },

  async markPrinted(id: string): Promise<OrdonnanceDTO> {
    await delay(200);

    const index = MOCK_ORDONNANCES.findIndex(o => o.id === id);
    if (index !== -1) {
      MOCK_ORDONNANCES[index].printedAt = new Date().toISOString();
      return MOCK_ORDONNANCES[index];
    }

    throw { message: 'Ordonnance non trouvée', errorCode: 4001 };
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    MOCK_ORDONNANCES = MOCK_ORDONNANCES.filter(o => o.id !== id);
  },
};
