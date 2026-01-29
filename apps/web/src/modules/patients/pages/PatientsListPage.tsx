/**
 * Patients List Page
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { Pagination, PaginationInfo } from '@/common/components/Pagination';
import { TableSkeleton } from '@/common/components/Loading';
import { Plus } from 'lucide-react';
import { usePatients } from '../hooks/usePatients';
import { PatientFilters } from '../components/PatientFilters';
import { PatientTable } from '../components/PatientTable';
import type { PatientListItem } from '../types/patient.types';

export const PatientsListPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    patients,
    pagination,
    totalPages,
    page,
    filters,
    isLoading,
    goToPage,
    updateFilters,
    clearFilters,
  } = usePatients();

  const handlePatientClick = (patient: PatientListItem) => {
    navigate(`/patients/${patient.id}`);
  };

  const handleAddPatient = () => {
    navigate('/patients/new');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Patients</h2>
        <Button onClick={handleAddPatient}>
          <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          Ajouter Patient
        </Button>
      </div>

      {/* Filters & Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <PatientFilters
            filters={filters || {}}
            onFiltersChange={updateFilters}
            onClear={clearFilters}
          />
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (
          <PatientTable patients={patients} onPatientClick={handlePatientClick} />
        )}

        {/* Pagination */}
        {patients.length > 0 && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <PaginationInfo
              currentPage={page}
              itemsPerPage={pagination.limit}
              totalItems={pagination.total}
            />
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={goToPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
};
