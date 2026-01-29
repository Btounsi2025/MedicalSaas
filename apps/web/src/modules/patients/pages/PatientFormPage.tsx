/**
 * Patient Form Page - Create/Edit Patient
 */

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/common/components/Button';
import { PageLoading } from '@/common/components/Loading';
import { ArrowLeft } from 'lucide-react';
import { UserRole } from '@/common/constants/enums';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { usePatient, useCreatePatient, useUpdatePatient } from '../hooks/usePatients';
import { PatientForm } from '../components/PatientForm';
import type { CreatePatientFormData, UpdatePatientFormData } from '../schemas/patient.schema';
import type { UpdatePatientDTO } from '../api/patients.api';

export const PatientFormPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isEditing = !!patientId;
  const { patient, isLoading: isLoadingPatient } = usePatient(patientId || '');

  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();

  const userRole = user?.role || UserRole.Secretary;
  const isAdmin = userRole === UserRole.Admin;

  const handleBack = () => {
    if (isEditing && patientId) {
      navigate(`/patients/${patientId}`);
    } else {
      navigate('/patients');
    }
  };

  const handleSubmit = async (data: CreatePatientFormData | UpdatePatientFormData) => {
    try {
      if (isEditing && patientId) {
        await updatePatient.mutateAsync({ id: patientId, data: data as UpdatePatientDTO });
        navigate(`/patients/${patientId}`);
      } else {
        await createPatient.mutateAsync(data as CreatePatientFormData);
        navigate('/patients');
      }
    } catch {
      // Error handled by mutation
    }
  };

  if (isEditing && isLoadingPatient) {
    return <PageLoading message="Chargement du patient..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-2xl font-bold text-slate-900">
          {isEditing ? 'Modifier Patient' : 'Nouveau Patient'}
        </h2>
      </div>

      {/* Form */}
      <div className="max-w-4xl">
        <PatientForm
          patient={isEditing ? patient : null}
          onSubmit={handleSubmit}
          onCancel={handleBack}
          isLoading={createPatient.isPending || updatePatient.isPending}
          isAdmin={isAdmin}
        />
      </div>
    </div>
  );
};
