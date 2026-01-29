/**
 * Patient Medical Info Component - Admin/Doctor view only
 */

import React from 'react';
import { Card } from '@/common/components/Card';
import { BLOOD_TYPE_LABELS } from '@/common/constants/enums';
import { AlertTriangle, Droplet, Pill, FileText } from 'lucide-react';
import type { Patient } from '../types/patient.types';

export interface PatientMedicalInfoProps {
  patient: Patient;
}

export const PatientMedicalInfo: React.FC<PatientMedicalInfoProps> = ({
  patient,
}) => {
  const hasAllergies = patient.allergies && patient.allergies.trim() !== '';
  const hasMedicalHistory =
    patient.antecedents && patient.antecedents.trim() !== '';
  const hasMedications =
    patient.currentMedications && patient.currentMedications.trim() !== '';

  return (
    <div className="space-y-4">
      {/* Allergies Warning */}
      {hasAllergies && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-800">Allergies</h4>
              <p className="text-sm text-red-700 mt-1">{patient.allergies}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Blood Type */}
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Droplet className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Groupe Sanguin</p>
              <p className="font-semibold text-slate-900">
                {patient.bloodType
                  ? BLOOD_TYPE_LABELS[patient.bloodType]
                  : 'Non renseigné'}
              </p>
            </div>
          </div>
        </Card>

        {/* Current Medications */}
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Pill className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-500">Médicaments en cours</p>
              {hasMedications ? (
                <p className="text-sm text-slate-700 mt-1">
                  {patient.currentMedications}
                </p>
              ) : (
                <p className="text-sm text-slate-400 mt-1">Aucun</p>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Medical History */}
      {hasMedicalHistory && (
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-slate-100 rounded-lg">
              <FileText className="w-5 h-5 text-slate-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-500 font-medium">
                Antécédents Médicaux
              </p>
              <p className="text-sm text-slate-700 mt-2 whitespace-pre-line">
                {patient.antecedents}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
