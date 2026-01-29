/**
 * Patient Filters Component
 */

import React from 'react';
import { SearchInput } from '@/common/components/SearchInput';
import { Select } from '@/common/components/Select';
import { Button } from '@/common/components/Button';
import { PatientStatus, PATIENT_STATUS_LABELS } from '@/common/constants/enums';
import type { PatientFilters as PatientFiltersType } from '../types/patient.types';
import { X } from 'lucide-react';

export interface PatientFiltersProps {
  filters: PatientFiltersType;
  onFiltersChange: (filters: PatientFiltersType) => void;
  onClear: () => void;
}

export const PatientFilters: React.FC<PatientFiltersProps> = ({
  filters,
  onFiltersChange,
  onClear,
}) => {
  const statusOptions = [
    { value: '', label: 'Tous les statuts' },
    ...Object.entries(PATIENT_STATUS_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
  ];

  const hasActiveFilters = filters.search || filters.status;

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      <SearchInput
        value={filters.search || ''}
        onChange={(value) => onFiltersChange({ ...filters, search: value })}
        placeholder="Rechercher un patient..."
        className="max-w-md flex-1"
      />

      <Select
        options={statusOptions}
        value={filters.status || ''}
        onChange={(e) =>
          onFiltersChange({
            ...filters,
            status: e.target.value as PatientStatus || undefined,
          })
        }
        className="w-40"
      />

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClear}>
          <X className="w-4 h-4 mr-1" />
          Effacer
        </Button>
      )}
    </div>
  );
};
