/**
 * Patient Validation Schemas - Zod
 */

import { z } from 'zod';
import { Gender, BloodType, PatientStatus } from '@/common/constants/enums';

/**
 * Create Patient Schema
 */
export const createPatientSchema = z.object({
  // Personal Information (Required)
  firstName: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères'),

  lastName: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères'),

  birthDate: z
    .string()
    .min(1, 'La date de naissance est requise')
    .refine(
      (val) => {
        const date = new Date(val);
        return date <= new Date();
      },
      'La date de naissance ne peut pas être dans le futur'
    ),

  gender: z.nativeEnum(Gender, {
    errorMap: () => ({ message: 'Le genre est requis' }),
  }),

  phone: z
    .string()
    .min(1, 'Le téléphone est requis')
    .regex(/^[\d\s+()-]{8,20}$/, 'Format de téléphone invalide'),

  // Optional Personal Information
  email: z
    .string()
    .email('Format email invalide')
    .optional()
    .or(z.literal('')),

  address: z.string().max(200, 'Adresse trop longue').optional(),

  city: z.string().max(100, 'Nom de ville trop long').optional(),

  postalCode: z
    .string()
    .max(10, 'Code postal trop long')
    .optional(),

  // Administrative
  socialSecurityNumber: z
    .string()
    .max(20, 'Numéro de sécurité sociale trop long')
    .optional(),

  mutuelle: z.string().max(100, 'Nom de mutuelle trop long').optional(),

  mutuelleMemberNumber: z
    .string()
    .max(50, 'Numéro de membre trop long')
    .optional(),

  // Medical (Admin only)
  bloodType: z.nativeEnum(BloodType).optional(),

  allergies: z.string().max(500, 'Texte trop long').optional(),

  antecedents: z.string().max(1000, 'Texte trop long').optional(),

  currentMedications: z.string().max(500, 'Texte trop long').optional(),

  notes: z.string().max(1000, 'Notes trop longues').optional(),
});

/**
 * Update Patient Schema - All fields optional
 */
export const updatePatientSchema = z.object({
  firstName: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères')
    .optional(),

  lastName: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères')
    .optional(),

  birthDate: z
    .string()
    .refine(
      (val) => {
        if (!val) return true;
        const date = new Date(val);
        return date <= new Date();
      },
      'La date de naissance ne peut pas être dans le futur'
    )
    .optional(),

  gender: z.nativeEnum(Gender).optional(),

  phone: z
    .string()
    .regex(/^[\d\s+()-]{8,20}$/, 'Format de téléphone invalide')
    .optional(),

  email: z
    .string()
    .email('Format email invalide')
    .optional()
    .or(z.literal('')),

  address: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  postalCode: z.string().max(10).optional(),
  socialSecurityNumber: z.string().max(20).optional(),
  mutuelle: z.string().max(100).optional(),
  mutuelleMemberNumber: z.string().max(50).optional(),
  bloodType: z.nativeEnum(BloodType).optional(),
  allergies: z.string().max(500).optional(),
  antecedents: z.string().max(1000).optional(),
  currentMedications: z.string().max(500).optional(),
  status: z.nativeEnum(PatientStatus).optional(),
  notes: z.string().max(1000).optional(),
});

export type CreatePatientFormData = z.infer<typeof createPatientSchema>;
export type UpdatePatientFormData = z.infer<typeof updatePatientSchema>;
