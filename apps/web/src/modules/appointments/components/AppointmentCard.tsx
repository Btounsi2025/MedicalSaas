/**
 * Appointment Card Component
 */

import React from 'react';
import { StatusBadge } from '@/common/components/Badge';
import { Avatar } from '@/common/components/Avatar';
import { Clock } from 'lucide-react';
import { formatTime } from '@/common/utils/date';
import { APPOINTMENT_TYPE_LABELS, AppointmentStatus } from '@/common/constants/enums';
import type { AppointmentListItem } from '../types/appointment.types';

export interface AppointmentCardProps {
  appointment: AppointmentListItem;
  onClick?: () => void;
}

export const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  onClick,
}) => {
  const statusColors: Record<AppointmentStatus, string> = {
    [AppointmentStatus.Scheduled]: 'bg-blue-50 border-blue-200',
    [AppointmentStatus.Confirmed]: 'bg-green-50 border-green-200',
    [AppointmentStatus.InWaiting]: 'bg-yellow-50 border-yellow-200',
    [AppointmentStatus.InProgress]: 'bg-indigo-50 border-indigo-200',
    [AppointmentStatus.Completed]: 'bg-slate-50 border-slate-200',
    [AppointmentStatus.Cancelled]: 'bg-red-50 border-red-200',
    [AppointmentStatus.NoShow]: 'bg-red-50 border-red-200',
  };

  return (
    <div
      onClick={onClick}
      className={`
        p-3 rounded-lg border cursor-pointer shadow-sm hover:shadow-md transition-shadow
        ${statusColors[appointment.status] || 'bg-slate-50 border-slate-200'}
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Avatar name={appointment.patient.fullName} size="sm" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-800 truncate text-sm">
              {appointment.patient.fullName}
            </p>
            <p className="text-xs text-slate-500">
              {APPOINTMENT_TYPE_LABELS[appointment.type]}
            </p>
          </div>
        </div>
        <p className="text-sm font-semibold text-primary-600 whitespace-nowrap">
          {formatTime(appointment.dateTime)}
        </p>
      </div>

      {appointment.reason && (
        <p className="text-xs text-slate-600 mt-2 line-clamp-1">
          {appointment.reason}
        </p>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <Clock className="w-3 h-3" />
          <span>{appointment.duration} min</span>
        </div>
        <StatusBadge status={appointment.status} />
      </div>
    </div>
  );
};
