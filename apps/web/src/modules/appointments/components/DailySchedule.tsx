/**
 * Daily Schedule Component
 */

import React from 'react';
import { Card, CardBody } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { Spinner } from '@/common/components/Loading';
import { Calendar, Users, CheckCircle, XCircle } from 'lucide-react';
import { AppointmentStatus, UserRole } from '@/common/constants/enums';
import type { DailySchedule as DailyScheduleType, AppointmentListItem } from '../types/appointment.types';
import { AppointmentCard } from './AppointmentCard';

export interface DailyScheduleProps {
  schedule: DailyScheduleType | null;
  isLoading: boolean;
  onAppointmentClick: (appointment: AppointmentListItem) => void;
  onRefresh: () => void;
  userRole: UserRole;
}

export const DailySchedule: React.FC<DailyScheduleProps> = ({
  schedule,
  isLoading,
  onAppointmentClick,
  onRefresh,
  userRole: _userRole,
}) => {
  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      </Card>
    );
  }

  if (!schedule) {
    return (
      <Card className="p-6">
        <p className="text-center text-slate-500">Impossible de charger le planning</p>
        <div className="flex justify-center mt-4">
          <Button variant="secondary" onClick={onRefresh}>
            Réessayer
          </Button>
        </div>
      </Card>
    );
  }

  const pendingAppointments = schedule.appointments.filter(
    a => ![AppointmentStatus.Completed, AppointmentStatus.Cancelled, AppointmentStatus.NoShow].includes(a.status)
  );

  return (
    <Card>
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Calendar className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Aujourd'hui</h3>
            <p className="text-sm text-slate-500">
              {new Date().toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onRefresh}>
          Actualiser
        </Button>
      </div>

      {/* Stats */}
      <div className="p-4 grid grid-cols-3 gap-4 bg-slate-50 border-b border-slate-100">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-slate-600">
            <Users className="w-4 h-4" />
            <span className="text-lg font-bold">{schedule.totalCount}</span>
          </div>
          <p className="text-xs text-slate-500">Total</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-lg font-bold">{schedule.completedCount}</span>
          </div>
          <p className="text-xs text-slate-500">Terminés</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-red-600">
            <XCircle className="w-4 h-4" />
            <span className="text-lg font-bold">{schedule.cancelledCount}</span>
          </div>
          <p className="text-xs text-slate-500">Annulés</p>
        </div>
      </div>

      {/* Appointments List */}
      <CardBody className="space-y-3 max-h-[400px] overflow-y-auto">
        {pendingAppointments.length === 0 ? (
          <p className="text-center text-slate-500 py-8">
            Aucun rendez-vous pour aujourd'hui
          </p>
        ) : (
          pendingAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onClick={() => onAppointmentClick(appointment)}
            />
          ))
        )}
      </CardBody>
    </Card>
  );
};
