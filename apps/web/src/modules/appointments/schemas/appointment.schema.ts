/**
 * Appointment Validation Schemas - Zod
 */

import { z } from 'zod';
import { AppointmentType, AppointmentStatus } from '@/common/constants/enums';

export const createAppointmentSchema = z.object({
  patientId: z.string().min(1, 'Le patient est requis'),

  dateTime: z
    .string()
    .min(1, 'La date et l\'heure sont requises')
    .refine(
      (val) => new Date(val) > new Date(),
      'La date doit être dans le futur'
    ),

  duration: z
    .number()
    .min(15, 'Durée minimum: 15 minutes')
    .max(120, 'Durée maximum: 2 heures')
    .optional()
    .default(30),

  type: z.nativeEnum(AppointmentType, {
    errorMap: () => ({ message: 'Le type de rendez-vous est requis' }),
  }),

  reason: z.string().max(200, 'Motif trop long').optional(),

  notes: z.string().max(500, 'Notes trop longues').optional(),
});

export const updateAppointmentSchema = z.object({
  dateTime: z
    .string()
    .refine((val) => !val || new Date(val) > new Date(), 'Date invalide')
    .optional(),

  duration: z.number().min(15).max(120).optional(),

  type: z.nativeEnum(AppointmentType).optional(),

  reason: z.string().max(200).optional(),

  notes: z.string().max(500).optional(),

  status: z.nativeEnum(AppointmentStatus).optional(),
});

export const completeAppointmentSchema = z.object({
  diagnosis: z.string().max(1000, 'Diagnostic trop long').optional(),

  prescription: z.string().max(1000, 'Ordonnance trop longue').optional(),

  consultationNotes: z.string().max(2000, 'Notes trop longues').optional(),
});

export type CreateAppointmentFormData = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentFormData = z.infer<typeof updateAppointmentSchema>;
export type CompleteAppointmentFormData = z.infer<typeof completeAppointmentSchema>;
