/**
 * Patient Form Component
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, TextArea } from '@/common/components/Input';
import { Select } from '@/common/components/Select';
import { Button } from '@/common/components/Button';
import { Card, CardBody, CardFooter } from '@/common/components/Card';
import {
  Gender,
  GENDER_LABELS,
  BLOOD_TYPE_LABELS,
  PATIENT_STATUS_LABELS,
} from '@/common/constants/enums';
import {
  createPatientSchema,
  updatePatientSchema,
  CreatePatientFormData,
  UpdatePatientFormData,
} from '../schemas/patient.schema';
import type { Patient } from '../types/patient.types';

export interface PatientFormProps {
  patient?: Patient | null;
  onSubmit: (data: CreatePatientFormData | UpdatePatientFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  isAdmin?: boolean; // Whether user can edit medical fields
}

export const PatientForm: React.FC<PatientFormProps> = ({
  patient,
  onSubmit,
  onCancel,
  isLoading = false,
  isAdmin = false,
}) => {
  const isEditing = !!patient;
  const schema = isEditing ? updatePatientSchema : createPatientSchema;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreatePatientFormData | UpdatePatientFormData>({
    resolver: zodResolver(schema),
    defaultValues: patient
      ? {
          firstName: patient.firstName,
          lastName: patient.lastName,
          birthDate: patient.birthDate.toISOString().split('T')[0],
          gender: patient.gender,
          phone: patient.phone,
          email: patient.email || '',
          address: patient.address || '',
          city: patient.city || '',
          postalCode: patient.postalCode || '',
          socialSecurityNumber: patient.socialSecurityNumber || '',
          mutuelle: patient.mutuelle || '',
          mutuelleMemberNumber: patient.mutuelleMemberNumber || '',
          bloodType: patient.bloodType || undefined,
          allergies: patient.allergies || '',
          antecedents: patient.antecedents || '',
          currentMedications: patient.currentMedications || '',
          status: patient.status,
          notes: patient.notes || '',
        }
      : {
          gender: Gender.Male,
        },
  });

  const genderOptions = Object.entries(GENDER_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const bloodTypeOptions = [
    { value: '', label: 'Non renseigné' },
    ...Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
  ];

  const statusOptions = Object.entries(PATIENT_STATUS_LABELS).map(
    ([value, label]) => ({ value, label })
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-6">
        {/* Personal Information */}
        <Card>
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-900">
              Informations Personnelles
            </h3>
          </div>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Prénom"
                {...register('firstName')}
                error={errors.firstName?.message}
                required
              />
              <Input
                label="Nom"
                {...register('lastName')}
                error={errors.lastName?.message}
                required
              />
              <Input
                label="Date de naissance"
                type="date"
                {...register('birthDate')}
                error={errors.birthDate?.message}
                required
              />
              <Select
                label="Genre"
                options={genderOptions}
                {...register('gender')}
                error={errors.gender?.message}
                required
              />
              <Input
                label="Téléphone"
                type="tel"
                {...register('phone')}
                error={errors.phone?.message}
                required
              />
              <Input
                label="Email"
                type="email"
                {...register('email')}
                error={errors.email?.message}
              />
              <Input
                label="Adresse"
                {...register('address')}
                error={errors.address?.message}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Ville"
                  {...register('city')}
                  error={errors.city?.message}
                />
                <Input
                  label="Code postal"
                  {...register('postalCode')}
                  error={errors.postalCode?.message}
                />
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Administrative Information */}
        <Card>
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-900">
              Informations Administratives
            </h3>
          </div>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="N° Sécurité Sociale"
                {...register('socialSecurityNumber')}
                error={errors.socialSecurityNumber?.message}
              />
              <Input
                label="Mutuelle"
                {...register('mutuelle')}
                error={errors.mutuelle?.message}
              />
              <Input
                label="N° Adhérent Mutuelle"
                {...register('mutuelleMemberNumber')}
                error={errors.mutuelleMemberNumber?.message}
              />
              {isEditing && (
                <Select
                  label="Statut"
                  options={statusOptions}
                  {...register('status')}
                  error={(errors as any).status?.message}
                />
              )}
            </div>
          </CardBody>
        </Card>

        {/* Medical Information - Admin Only */}
        {isAdmin && (
          <Card>
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">
                Informations Médicales
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Visible uniquement par le médecin
              </p>
            </div>
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Groupe Sanguin"
                  options={bloodTypeOptions}
                  {...register('bloodType')}
                  error={errors.bloodType?.message}
                />
                <div className="md:col-span-2">
                  <TextArea
                    label="Allergies"
                    placeholder="Ex: Pénicilline, Latex..."
                    rows={2}
                    {...register('allergies')}
                    error={errors.allergies?.message}
                  />
                </div>
                <div className="md:col-span-2">
                  <TextArea
                    label="Antécédents Médicaux"
                    placeholder="Historique médical du patient..."
                    rows={3}
                    {...register('antecedents')}
                    error={errors.antecedents?.message}
                  />
                </div>
                <div className="md:col-span-2">
                  <TextArea
                    label="Médicaments en cours"
                    placeholder="Traitements actuels..."
                    rows={2}
                    {...register('currentMedications')}
                    error={errors.currentMedications?.message}
                  />
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Notes */}
        <Card>
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-900">Notes</h3>
          </div>
          <CardBody>
            <TextArea
              placeholder="Notes additionnelles..."
              rows={3}
              {...register('notes')}
              error={errors.notes?.message}
            />
          </CardBody>
          <CardFooter className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEditing ? 'Mettre à jour' : 'Créer le patient'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </form>
  );
};
