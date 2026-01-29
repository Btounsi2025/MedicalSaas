/**
 * Appointment Transformer - Anti-Corruption Layer
 */

import {
  AppointmentDTO,
  AppointmentListDTO,
  DailyScheduleDTO,
} from '../api/appointments.api';
import {
  Appointment,
  AppointmentListItem,
  DailySchedule,
} from '../types/appointment.types';

export const transformAppointment = (dto: AppointmentDTO): Appointment => ({
  id: dto.id,
  dateTime: new Date(dto.dateTime),
  duration: dto.duration,
  type: dto.type,
  status: dto.status,
  reason: dto.reason,
  notes: dto.notes,
  diagnosis: dto.diagnosis,
  prescription: dto.prescription,
  consultationNotes: dto.consultationNotes,
  completedAt: dto.completedAt ? new Date(dto.completedAt) : null,
  createdAt: new Date(dto.createdAt),
  updatedAt: new Date(dto.updatedAt),
  patient: dto.patient,
  createdBy: dto.createdBy,
  hasInvoice: dto.hasInvoice,
});

export const transformAppointmentListItem = (
  dto: AppointmentListDTO
): AppointmentListItem => ({
  id: dto.id,
  dateTime: new Date(dto.dateTime),
  duration: dto.duration,
  type: dto.type,
  status: dto.status,
  reason: dto.reason,
  patient: dto.patient,
});

export const transformAppointmentList = (
  dtos: AppointmentListDTO[]
): AppointmentListItem[] => dtos.map(transformAppointmentListItem);

export const transformDailySchedule = (dto: DailyScheduleDTO): DailySchedule => ({
  date: dto.date,
  appointments: transformAppointmentList(dto.appointments),
  totalCount: dto.totalCount,
  completedCount: dto.completedCount,
  cancelledCount: dto.cancelledCount,
});
