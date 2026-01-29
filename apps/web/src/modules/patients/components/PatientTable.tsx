/**
 * Patient Table Component
 */

import React from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  EmptyState,
} from '@/common/components/Table';
import { Badge, StatusBadge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { Phone, Users } from 'lucide-react';
import { GENDER_LABELS } from '@/common/constants/enums';
import type { PatientListItem } from '../types/patient.types';

export interface PatientTableProps {
  patients: PatientListItem[];
  onPatientClick: (patient: PatientListItem) => void;
  isLoading?: boolean;
}

export const PatientTable: React.FC<PatientTableProps> = ({
  patients,
  onPatientClick,
  isLoading,
}) => {
  if (patients.length === 0 && !isLoading) {
    return (
      <EmptyState
        icon={<Users className="w-12 h-12 text-slate-300" />}
        title="Aucun patient"
        message="Aucun patient ne correspond à vos critères de recherche."
      />
    );
  }

  return (
    <Table>
      <TableHead>
        <TableRow hoverable={false}>
          <TableCell isHeader>Nom</TableCell>
          <TableCell isHeader>Téléphone</TableCell>
          <TableCell isHeader>Sexe</TableCell>
          <TableCell isHeader>Mutuelle</TableCell>
          <TableCell isHeader>Statut</TableCell>
          <TableCell isHeader className="text-right rtl:text-left">
            Actions
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {patients.map((patient) => (
          <TableRow
            key={patient.id}
            onClick={() => onPatientClick(patient)}
            hoverable
          >
            <TableCell className="font-medium text-slate-900">
              {patient.fullName}
              <div className="text-xs text-slate-500">{patient.age} ans</div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2 text-slate-500">
                <Phone className="w-3 h-3" />
                {patient.phone}
              </div>
            </TableCell>
            <TableCell>
              <Badge color={patient.gender === 'male' ? 'blue' : 'red'}>
                {GENDER_LABELS[patient.gender]}
              </Badge>
            </TableCell>
            <TableCell className="text-slate-500">
              {patient.mutuelle || '-'}
            </TableCell>
            <TableCell>
              <StatusBadge status={patient.status} />
            </TableCell>
            <TableCell className="text-right rtl:text-left">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onPatientClick(patient);
                }}
              >
                Voir
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
