/**
 * Patient Card Component
 */

import React from 'react';
import { Card } from '@/common/components/Card';
import { StatusBadge } from '@/common/components/Badge';
import { Avatar } from '@/common/components/Avatar';
import { Phone, Calendar, User } from 'lucide-react';
import { formatDate } from '@/common/utils/date';
import { GENDER_LABELS } from '@/common/constants/enums';
import type { PatientListItem } from '../types/patient.types';

export interface PatientCardProps {
  patient: PatientListItem;
  onClick?: () => void;
}

export const PatientCard: React.FC<PatientCardProps> = ({ patient, onClick }) => {
  return (
    <Card
      className="p-4 cursor-pointer hover:border-primary-500 transition-colors"
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <Avatar name={patient.fullName} size="lg" />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-900 truncate">
                {patient.fullName}
              </h3>
              <p className="text-sm text-slate-500">
                {patient.age} ans • {GENDER_LABELS[patient.gender]}
              </p>
            </div>
            <StatusBadge status={patient.status} />
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{patient.phone}</span>
            </div>
            {patient.mutuelle && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <User className="w-4 h-4 text-slate-400" />
                <span>{patient.mutuelle}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Créé le {formatDate(patient.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
