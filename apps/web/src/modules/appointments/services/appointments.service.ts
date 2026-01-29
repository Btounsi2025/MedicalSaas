/**
 * Appointments Service
 */

import {
  appointmentsApi,
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  CompleteAppointmentDTO,
} from '../api/appointments.api';
import {
  transformAppointment,
  transformAppointmentList,
  transformDailySchedule,
} from '../transformers/appointment.transformer';
import {
  Appointment,
  AppointmentListItem,
  DailySchedule,
  AppointmentFilters,
} from '../types/appointment.types';
import { PaginationMeta } from '@/common/types/api.types';

export interface AppointmentsListResult {
  appointments: AppointmentListItem[];
  pagination: PaginationMeta;
}

export const appointmentsService = {
  async getTodaySchedule(): Promise<DailySchedule> {
    const dto = await appointmentsApi.getToday();
    return transformDailySchedule(dto);
  },

  async getSchedule(startDate: Date, endDate: Date): Promise<AppointmentListItem[]> {
    const dtos = await appointmentsApi.getSchedule(
      startDate.toISOString(),
      endDate.toISOString()
    );
    return transformAppointmentList(dtos);
  },

  async getAppointments(
    page: number = 1,
    limit: number = 10,
    filters?: AppointmentFilters
  ): Promise<AppointmentsListResult> {
    const response = await appointmentsApi.getAll({
      page,
      limit,
      status: filters?.status,
      patientId: filters?.patientId,
      date: filters?.date,
    });

    return {
      appointments: transformAppointmentList(response.items),
      pagination: response.pagination,
    };
  },

  async getAppointmentById(id: string): Promise<Appointment> {
    const dto = await appointmentsApi.getById(id);
    return transformAppointment(dto);
  },

  async createAppointment(data: CreateAppointmentDTO): Promise<void> {
    await appointmentsApi.create(data);
  },

  async updateAppointment(id: string, data: UpdateAppointmentDTO): Promise<void> {
    await appointmentsApi.update(id, data);
  },

  async confirmAppointment(id: string): Promise<void> {
    await appointmentsApi.confirm(id);
  },

  async checkInAppointment(id: string): Promise<void> {
    await appointmentsApi.checkIn(id);
  },

  async startAppointment(id: string): Promise<void> {
    await appointmentsApi.start(id);
  },

  async completeAppointment(id: string, data: CompleteAppointmentDTO): Promise<void> {
    await appointmentsApi.complete(id, data);
  },

  async cancelAppointment(id: string): Promise<void> {
    await appointmentsApi.cancel(id);
  },

  async markNoShow(id: string): Promise<void> {
    await appointmentsApi.markNoShow(id);
  },

  async deleteAppointment(id: string): Promise<void> {
    await appointmentsApi.delete(id);
  },
};
