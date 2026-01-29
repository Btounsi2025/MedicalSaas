/**
 * Consultations List Page - Today's Consultations for Doctor
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { StatusBadge } from '@/common/components/Badge';
import { Avatar } from '@/common/components/Avatar';
import { Spinner } from '@/common/components/Loading';
import {
  Stethoscope,
  Clock,
  Play,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useTodaySchedule } from '@/modules/appointments/hooks/useAppointments';
import { AppointmentStatus, APPOINTMENT_TYPE_LABELS } from '@/common/constants/enums';
import { formatTime } from '@/common/utils/date';
import type { AppointmentListItem } from '@/modules/appointments/types/appointment.types';

export const ConsultationsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { schedule, isLoading } = useTodaySchedule();

  // Filter appointments by consultation-relevant statuses
  const waitingPatients = schedule?.appointments.filter(
    a => a.status === AppointmentStatus.InWaiting
  ) || [];

  const inProgressConsultations = schedule?.appointments.filter(
    a => a.status === AppointmentStatus.InProgress
  ) || [];

  const upcomingAppointments = schedule?.appointments.filter(
    a => a.status === AppointmentStatus.Scheduled || a.status === AppointmentStatus.Confirmed
  ).sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()) || [];

  const completedConsultations = schedule?.appointments.filter(
    a => a.status === AppointmentStatus.Completed
  ) || [];

  const handleStartConsultation = (appointment: AppointmentListItem) => {
    navigate(`/consultations/${appointment.id}`);
  };

  // Today's date formatted
  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Stethoscope className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Consultations</h2>
            <p className="text-slate-500 capitalize">{dateStr}</p>
          </div>
        </div>
      </div>

      {/* In Progress */}
      {inProgressConsultations.length > 0 && (
        <Card>
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <h3 className="font-semibold text-slate-900">En cours ({inProgressConsultations.length})</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {inProgressConsultations.map((apt) => (
              <div
                key={apt.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
                onClick={() => handleStartConsultation(apt)}
              >
                <div className="flex items-center gap-4">
                  <Avatar name={apt.patient.fullName} />
                  <div>
                    <p className="font-semibold text-slate-900">{apt.patient.fullName}</p>
                    <p className="text-sm text-slate-500">
                      {apt.reason || APPOINTMENT_TYPE_LABELS[apt.type]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />
                  <Button size="sm">
                    Continuer
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Waiting Patients */}
      <Card>
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Clock className="w-5 h-5 text-yellow-600" />
          <h3 className="font-semibold text-slate-900">Salle d'attente ({waitingPatients.length})</h3>
        </div>
        {waitingPatients.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <Clock className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <p>Aucun patient en attente</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {waitingPatients.map((apt) => (
              <div
                key={apt.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50"
              >
                <div className="flex items-center gap-4">
                  <Avatar name={apt.patient.fullName} />
                  <div>
                    <p className="font-semibold text-slate-900">{apt.patient.fullName}</p>
                    <p className="text-sm text-slate-500">
                      RDV {formatTime(apt.dateTime)} • {apt.reason || APPOINTMENT_TYPE_LABELS[apt.type]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />
                  <Button size="sm" onClick={() => handleStartConsultation(apt)}>
                    <Play className="w-4 h-4 mr-1" />
                    Commencer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Upcoming */}
      {upcomingAppointments.length > 0 && (
        <Card>
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-slate-900">À venir ({upcomingAppointments.length})</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingAppointments.map((apt) => (
              <div
                key={apt.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
                onClick={() => handleStartConsultation(apt)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <p className="font-semibold text-slate-900">{formatTime(apt.dateTime)}</p>
                    <p className="text-xs text-slate-500">{apt.duration}min</p>
                  </div>
                  <Avatar name={apt.patient.fullName} />
                  <div>
                    <p className="font-semibold text-slate-900">{apt.patient.fullName}</p>
                    <p className="text-sm text-slate-500">
                      {apt.reason || APPOINTMENT_TYPE_LABELS[apt.type]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Completed Today */}
      {completedConsultations.length > 0 && (
        <Card>
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-slate-900">Terminées ({completedConsultations.length})</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {completedConsultations.map((apt) => (
              <div
                key={apt.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer opacity-75"
                onClick={() => handleStartConsultation(apt)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <p className="font-medium text-slate-600">{formatTime(apt.dateTime)}</p>
                  </div>
                  <Avatar name={apt.patient.fullName} />
                  <div>
                    <p className="font-medium text-slate-700">{apt.patient.fullName}</p>
                    <p className="text-sm text-slate-500">
                      {apt.reason || APPOINTMENT_TYPE_LABELS[apt.type]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={apt.status} />
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
