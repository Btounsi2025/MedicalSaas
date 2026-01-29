/**
 * Consultation Page - Enhanced Doctor's Consultation View
 * Features: Patient history, vital signs, ordonnance creation
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardBody, CardFooter } from '@/common/components/Card';
import { Input, TextArea } from '@/common/components/Input';
import { Button } from '@/common/components/Button';
import { Avatar } from '@/common/components/Avatar';
import { Badge, StatusBadge } from '@/common/components/Badge';
import { PageLoading, Spinner } from '@/common/components/Loading';
import { ConfirmModal } from '@/common/components/Modal';
import {
  ArrowLeft,
  User,
  Phone,
  AlertTriangle,
  Pill,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Stethoscope,
  History,
  Plus,
  Printer,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { formatTime, formatDate } from '@/common/utils/date';
import { AppointmentStatus, APPOINTMENT_TYPE_LABELS } from '@/common/constants/enums';
import {
  useAppointment,
  useStartAppointment,
  useCompleteAppointment,
  useCancelAppointment,
  useCheckInAppointment,
  useMarkNoShow,
} from '@/modules/appointments/hooks/useAppointments';
import {
  usePatientHistory,
  useStartConsultation,
  useUpdateConsultation,
} from '../hooks/useConsultations';

// Form Schema
const consultationSchema = z.object({
  // Chief complaint
  chiefComplaint: z.string().optional(),
  // Clinical notes
  diagnosis: z.string().optional(),
  notes: z.string().optional(),
});

type ConsultationFormData = z.infer<typeof consultationSchema>;

// Ordonnance Item type
interface OrdonnanceItemInput {
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export const ConsultationPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showNoShowModal, setShowNoShowModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [ordonnanceItems, setOrdonnanceItems] = useState<OrdonnanceItemInput[]>([]);
  const [consultationId, setConsultationId] = useState<string | null>(null);

  // Fetch appointment
  const { appointment, isLoading, error } = useAppointment(appointmentId || '');

  // Patient history
  const { history: patientHistory, isLoading: isLoadingHistory } = usePatientHistory(
    appointment?.patient.id || null
  );

  // Mutations
  const startAppointment = useStartAppointment();
  const completeAppointment = useCompleteAppointment();
  const cancelAppointment = useCancelAppointment();
  const checkInAppointment = useCheckInAppointment();
  const markNoShow = useMarkNoShow();
  const startConsultation = useStartConsultation();
  const updateConsultation = useUpdateConsultation();

  // Form
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      chiefComplaint: appointment?.reason || '',
      diagnosis: '',
      notes: '',
    },
  });

  // Auto-start consultation when page loads if patient is waiting
  useEffect(() => {
    if (appointment && appointment.status === AppointmentStatus.InWaiting && appointmentId) {
      startAppointment.mutate(appointmentId);
      // Create consultation record
      startConsultation.mutate(
        { appointmentId, chiefComplaint: appointment.reason || undefined },
        {
          onSuccess: (consultation) => {
            setConsultationId(consultation.id);
          },
        }
      );
    }
  }, [appointment?.id, appointment?.status]);

  // Update chief complaint from appointment reason
  useEffect(() => {
    if (appointment?.reason) {
      setValue('chiefComplaint', appointment.reason);
    }
  }, [appointment?.reason, setValue]);

  const handleBack = () => {
    navigate('/consultations');
  };

  const handleViewPatient = () => {
    if (appointment) {
      navigate(`/patients/${appointment.patient.id}`);
    }
  };

  const handleCheckIn = async () => {
    if (appointmentId) {
      await checkInAppointment.mutateAsync(appointmentId);
    }
  };

  const handleStart = async () => {
    if (appointmentId) {
      await startAppointment.mutateAsync(appointmentId);
    }
  };

  const handleSaveNotes = async (data: ConsultationFormData) => {
    if (consultationId) {
      await updateConsultation.mutateAsync({
        id: consultationId,
        data: {
          chiefComplaint: data.chiefComplaint,
          diagnosis: data.diagnosis,
          notes: data.notes,
        },
      });
    }
  };

  const handleComplete = async (data: ConsultationFormData) => {
    if (appointmentId) {
      // Save final consultation data
      await handleSaveNotes(data);

      // Complete the appointment
      await completeAppointment.mutateAsync({
        id: appointmentId,
        data: {
          diagnosis: data.diagnosis,
          prescription: ordonnanceItems.length > 0
            ? ordonnanceItems.map(i => `${i.medication} ${i.dosage} - ${i.frequency} pendant ${i.duration}`).join('\n')
            : undefined,
          consultationNotes: data.notes,
        },
      });
      setShowCompleteModal(false);
      navigate('/consultations');
    }
  };

  const handleCancel = async () => {
    if (appointmentId) {
      await cancelAppointment.mutateAsync(appointmentId);
      setShowCancelModal(false);
      navigate('/consultations');
    }
  };

  const handleNoShow = async () => {
    if (appointmentId) {
      await markNoShow.mutateAsync(appointmentId);
      setShowNoShowModal(false);
      navigate('/consultations');
    }
  };

  // Ordonnance handlers
  const addOrdonnanceItem = () => {
    setOrdonnanceItems([
      ...ordonnanceItems,
      { medication: '', dosage: '', frequency: '', duration: '', instructions: '' },
    ]);
  };

  const updateOrdonnanceItem = (index: number, field: keyof OrdonnanceItemInput, value: string) => {
    const updated = [...ordonnanceItems];
    updated[index][field] = value;
    setOrdonnanceItems(updated);
  };

  const removeOrdonnanceItem = (index: number) => {
    setOrdonnanceItems(ordonnanceItems.filter((_, i) => i !== index));
  };


  const handlePrintOrdonnance = () => {
    // Open print dialog
    window.print();
  };

  if (isLoading) {
    return <PageLoading message="Chargement de la consultation..." />;
  }

  if (error || !appointment) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600">{error || 'Rendez-vous non trouvé'}</p>
        <Button variant="secondary" onClick={handleBack} className="mt-4">
          Retour
        </Button>
      </div>
    );
  }

  const isScheduled = appointment.status === AppointmentStatus.Scheduled;
  const isConfirmed = appointment.status === AppointmentStatus.Confirmed;
  const isWaiting = appointment.status === AppointmentStatus.InWaiting;
  const isInProgress = appointment.status === AppointmentStatus.InProgress;
  const isCompleted = appointment.status === AppointmentStatus.Completed;
  const isCancelled = appointment.status === AppointmentStatus.Cancelled;
  const isNoShow = appointment.status === AppointmentStatus.NoShow;
  const canStart = isWaiting;
  const canComplete = isInProgress || isWaiting;
  const canCheckIn = isScheduled || isConfirmed;
  const canEdit = isInProgress || isWaiting;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Consultation</h2>
            <p className="text-slate-500">
              {formatDate(appointment.dateTime)} à {formatTime(appointment.dateTime)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={appointment.status} />
          {canComplete && (
            <Button
              onClick={handleSubmit(() => {
                setShowCompleteModal(true);
              })}
              isLoading={completeAppointment.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Terminer
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar: Patient Info & History */}
        <div className="lg:col-span-1 space-y-4">
          {/* Patient Card */}
          <Card className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={appointment.patient.fullName} size="lg" />
              <div>
                <h3 className="font-bold text-slate-900">{appointment.patient.fullName}</h3>
                <div className="flex items-center gap-1 text-slate-500 text-sm">
                  <Phone className="w-3 h-3" />
                  <span>{appointment.patient.phone}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Type</span>
                <Badge color="blue">{APPOINTMENT_TYPE_LABELS[appointment.type]}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Durée</span>
                <span className="font-medium">{appointment.duration} min</span>
              </div>
            </div>

            <Button variant="secondary" size="sm" className="w-full mt-4" onClick={handleViewPatient}>
              <User className="w-4 h-4 mr-2" />
              Dossier patient
            </Button>
          </Card>

          {/* Medical Alerts */}
          {(appointment.patient.allergies || appointment.patient.currentMedications) && (
            <Card className="p-4">
              <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Alertes
              </h4>
              <div className="space-y-3">
                {appointment.patient.allergies && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-xs font-medium text-red-800">Allergies</p>
                    <p className="text-sm text-red-700">{appointment.patient.allergies}</p>
                  </div>
                )}
                {appointment.patient.currentMedications && (
                  <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs font-medium text-blue-800">Médicaments</p>
                    <p className="text-sm text-blue-700">{appointment.patient.currentMedications}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Quick Actions */}
          {!isCompleted && !isCancelled && !isNoShow && (
            <Card className="p-4">
              <h4 className="font-semibold text-slate-900 mb-3">Actions</h4>
              <div className="space-y-2">
                {canCheckIn && (
                  <Button variant="secondary" size="sm" className="w-full" onClick={handleCheckIn} isLoading={checkInAppointment.isPending}>
                    <Clock className="w-4 h-4 mr-2" />
                    Marquer arrivé
                  </Button>
                )}
                {canStart && (
                  <Button size="sm" className="w-full" onClick={handleStart} isLoading={startAppointment.isPending}>
                    <Stethoscope className="w-4 h-4 mr-2" />
                    Démarrer
                  </Button>
                )}
                <Button variant="danger" size="sm" className="w-full" onClick={() => setShowNoShowModal(true)}>
                  <XCircle className="w-4 h-4 mr-2" />
                  Absent
                </Button>
                <Button variant="secondary" size="sm" className="w-full text-red-600" onClick={() => setShowCancelModal(true)}>
                  Annuler RDV
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Main Content: Consultation Form */}
        <div className="lg:col-span-3 space-y-6">
          <form onSubmit={handleSubmit(handleSaveNotes)}>
            {/* Clinical Notes */}
            <Card className="mb-6">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-400" />
                <h3 className="font-semibold text-slate-900">Notes cliniques</h3>
              </div>
              <CardBody className="space-y-4">
                <TextArea
                  label="Motif de consultation"
                  placeholder="Motif principal de la visite..."
                  rows={2}
                  {...register('chiefComplaint')}
                  disabled={!canEdit}
                />
                <TextArea
                  label="Diagnostic"
                  placeholder="Diagnostic et observations cliniques..."
                  rows={3}
                  {...register('diagnosis')}
                  error={errors.diagnosis?.message}
                  disabled={!canEdit}
                />
                <TextArea
                  label="Notes"
                  placeholder="Observations, examens, recommandations..."
                  rows={3}
                  {...register('notes')}
                  error={errors.notes?.message}
                  disabled={!canEdit}
                />
              </CardBody>
            </Card>
          </form>

          {/* Ordonnance Section */}
          <Card>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-slate-400" />
                <h3 className="font-semibold text-slate-900">Ordonnance</h3>
              </div>
              {canEdit && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (ordonnanceItems.length === 0) addOrdonnanceItem();
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Ajouter
                </Button>
              )}
            </div>
            <CardBody>
              {ordonnanceItems.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  Aucune prescription pour cette consultation
                </p>
              ) : (
                <div className="space-y-4">
                  {ordonnanceItems.map((item, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                        <div className="md:col-span-2">
                          <Input
                            placeholder="Médicament"
                            value={item.medication}
                            onChange={(e) => updateOrdonnanceItem(index, 'medication', e.target.value)}
                            disabled={!canEdit}
                          />
                        </div>
                        <Input
                          placeholder="Dosage"
                          value={item.dosage}
                          onChange={(e) => updateOrdonnanceItem(index, 'dosage', e.target.value)}
                          disabled={!canEdit}
                        />
                        <Input
                          placeholder="Fréquence"
                          value={item.frequency}
                          onChange={(e) => updateOrdonnanceItem(index, 'frequency', e.target.value)}
                          disabled={!canEdit}
                        />
                        <Input
                          placeholder="Durée"
                          value={item.duration}
                          onChange={(e) => updateOrdonnanceItem(index, 'duration', e.target.value)}
                          disabled={!canEdit}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <Input
                          placeholder="Instructions (optionnel)"
                          value={item.instructions}
                          onChange={(e) => updateOrdonnanceItem(index, 'instructions', e.target.value)}
                          disabled={!canEdit}
                          className="flex-1 mr-2"
                        />
                        {canEdit && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOrdonnanceItem(index)}
                          >
                            <XCircle className="w-4 h-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  {canEdit && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={addOrdonnanceItem}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Ajouter un médicament
                    </Button>
                  )}
                </div>
              )}
            </CardBody>
            {ordonnanceItems.length > 0 && (
              <CardFooter className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handlePrintOrdonnance}
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Imprimer
                </Button>
              </CardFooter>
            )}
          </Card>

          {/* Patient History */}
          <Card className="mt-6">
            <div className="px-6 py-4 border-b border-slate-100">
              <button
                onClick={() => setShowHistoryPanel(!showHistoryPanel)}
                className="w-full flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-slate-400" />
                  <h3 className="font-semibold text-slate-900">Historique des consultations</h3>
                </div>
                {showHistoryPanel ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>

            {showHistoryPanel && (
              <CardBody>
                {isLoadingHistory ? (
                  <div className="flex justify-center py-4">
                    <Spinner />
                  </div>
                ) : patientHistory.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4">
                    Aucune consultation précédente
                  </p>
                ) : (
                  <div className="space-y-3">
                    {patientHistory.map((prev) => (
                      <div key={prev.id} className="p-3 bg-slate-50 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-slate-900">
                            {new Date(prev.startedAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        {prev.diagnosis && (
                          <p className="text-sm text-slate-600">{prev.diagnosis}</p>
                        )}
                        {prev.notes && (
                          <p className="text-xs text-slate-500 mt-1">{prev.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            )}
          </Card>

          {/* Action Footer */}
          {(isCompleted || isCancelled || isNoShow) && (
            <Card className="bg-slate-50">
              <CardBody>
                <p className="text-sm text-slate-500 text-center">
                  Cette consultation est {isCompleted ? 'terminée' : isCancelled ? 'annulée' : 'marquée comme absence'}.
                </p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancel}
        title="Annuler le rendez-vous"
        message={`Êtes-vous sûr de vouloir annuler le rendez-vous de ${appointment.patient.fullName} ?`}
        confirmText="Annuler le RDV"
        variant="danger"
        isLoading={cancelAppointment.isPending}
      />

      {/* No Show Modal */}
      <ConfirmModal
        isOpen={showNoShowModal}
        onClose={() => setShowNoShowModal(false)}
        onConfirm={handleNoShow}
        title="Marquer comme absent"
        message={`Marquer ${appointment.patient.fullName} comme absent ?`}
        confirmText="Confirmer absence"
        variant="danger"
        isLoading={markNoShow.isPending}
      />

      {/* Complete Modal */}
      <ConfirmModal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        onConfirm={handleSubmit(handleComplete)}
        title="Terminer la consultation"
        message="Confirmer la fin de la consultation ? Les notes et prescriptions seront enregistrées."
        confirmText="Terminer"
        variant="primary"
        isLoading={completeAppointment.isPending}
      />
    </div>
  );
};
