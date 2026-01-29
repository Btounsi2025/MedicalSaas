/**
 * Patient Details Page
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { StatusBadge } from '@/common/components/Badge';
import { Avatar } from '@/common/components/Avatar';
import { PageLoading } from '@/common/components/Loading';
import { ConfirmModal } from '@/common/components/Modal';
import {
  ArrowLeft,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Clock,
  Plus,
  Edit,
  Trash2,
  FileText,
} from 'lucide-react';
import { formatDate } from '@/common/utils/date';
import { GENDER_LABELS, UserRole } from '@/common/constants/enums';
import { usePatient, useDeletePatient } from '../hooks/usePatients';
import { PatientMedicalInfo } from '../components/PatientMedicalInfo';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { usePatientHistory } from '@/modules/consultations/hooks/useConsultations';
import { Spinner } from '@/common/components/Loading';

export const PatientDetailsPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patient, isLoading, error } = usePatient(patientId || '');
  const { history: consultations, isLoading: isLoadingConsultations } = usePatientHistory(patientId || null);
  const deletePatient = useDeletePatient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const userRole = user?.role || UserRole.Secretary;
  const isAdmin = userRole === UserRole.Admin;

  const handleBack = () => {
    navigate('/patients');
  };

  const handleEdit = () => {
    navigate(`/patients/${patientId}/edit`);
  };

  const handleNewConsultation = () => {
    navigate(`/appointments/new/${patientId}`);
  };

  const handleDelete = async () => {
    if (patientId) {
      await deletePatient.mutateAsync(patientId);
      setShowDeleteConfirm(false);
      navigate('/patients');
    }
  };

  if (isLoading) {
    return <PageLoading message="Chargement du dossier patient..." />;
  }

  if (error || !patient) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600">{error || 'Patient non trouvé'}</p>
        <Button variant="secondary" onClick={handleBack} className="mt-4">
          Retour
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-2xl font-bold text-slate-900">Dossier Patient</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Patient Info Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6">
            {/* Profile */}
            <div className="flex flex-col items-center text-center mb-6">
              <Avatar name={patient.fullName} size="xl" className="mb-4" />
              <h3 className="text-xl font-bold text-slate-900">
                {patient.fullName}
              </h3>
              <p className="text-slate-500">
                {patient.age} ans • {GENDER_LABELS[patient.gender]}
              </p>
              <StatusBadge status={patient.status} className="mt-2" />
            </div>

            {/* Contact Info */}
            <div className="space-y-4 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{patient.phone}</span>
              </div>
              {patient.email && (
                <div className="flex items-center gap-3 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="truncate">{patient.email}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-slate-700">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>{formatDate(patient.birthDate)}</span>
              </div>
              {patient.address && (
                <div className="flex items-start gap-3 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 mt-1" />
                  <span>
                    {patient.address}
                    {patient.city && `, ${patient.city}`}
                    {patient.postalCode && ` ${patient.postalCode}`}
                  </span>
                </div>
              )}
            </div>

            {/* Administrative Info */}
            {(patient.socialSecurityNumber || patient.mutuelle) && (
              <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
                {patient.socialSecurityNumber && (
                  <div>
                    <p className="text-xs text-slate-500">N° Sécu. Sociale</p>
                    <p className="text-sm font-medium text-slate-700">
                      {patient.socialSecurityNumber}
                    </p>
                  </div>
                )}
                {patient.mutuelle && (
                  <div>
                    <p className="text-xs text-slate-500">Mutuelle</p>
                    <p className="text-sm font-medium text-slate-700">
                      {patient.mutuelle}
                      {patient.mutuelleMemberNumber &&
                        ` (${patient.mutuelleMemberNumber})`}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            {patient.notes && (
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                <h4 className="text-sm font-semibold text-yellow-800 mb-1">
                  Notes
                </h4>
                <p className="text-sm text-yellow-700">{patient.notes}</p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 space-y-2">
              {isAdmin && (
                <Button
                  className="w-full"
                  onClick={handleNewConsultation}
                >
                  <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  Nouveau RDV
                </Button>
              )}
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={handleEdit}
                >
                  <Edit className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  Modifier
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Tabs */}
        <div className="lg:col-span-2">
          <Card>
            {/* Medical Info (Admin only) */}
            {isAdmin && (
              <div className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Informations Médicales
                </h3>
                <PatientMedicalInfo patient={patient} />
              </div>
            )}

            {/* Consultations List */}
            <div className="p-6 border-t border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-400" />
                Historique des consultations
              </h3>
              {isLoadingConsultations ? (
                <div className="flex justify-center py-8">
                  <Spinner />
                </div>
              ) : consultations.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Aucune consultation pour ce patient
                </p>
              ) : (
                <div className="space-y-3">
                  {consultations.map((consultation) => (
                    <div
                      key={consultation.id}
                      className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span className="font-medium text-slate-900">
                            {formatDate(new Date(consultation.startedAt))}
                          </span>
                        </div>
                        {consultation.completedAt && (
                          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                            Terminée
                          </span>
                        )}
                      </div>
                      {consultation.chiefComplaint && (
                        <p className="text-sm text-slate-600 mb-1">
                          <span className="font-medium">Motif:</span> {consultation.chiefComplaint}
                        </p>
                      )}
                      {consultation.diagnosis && (
                        <p className="text-sm text-slate-700">
                          <span className="font-medium">Diagnostic:</span> {consultation.diagnosis}
                        </p>
                      )}
                      {consultation.notes && (
                        <p className="text-xs text-slate-500 mt-2">{consultation.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Timestamps */}
            <div className="p-6 border-t border-slate-100 bg-slate-50">
              <div className="flex gap-8 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Créé le {formatDate(patient.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Modifié le {formatDate(patient.updatedAt)}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Supprimer le patient"
        message={`Êtes-vous sûr de vouloir supprimer le patient ${patient.fullName} ? Cette action est irréversible.`}
        confirmText="Supprimer"
        variant="danger"
        isLoading={deletePatient.isPending}
      />
    </div>
  );
};
