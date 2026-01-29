/**
 * Weekly Calendar Component (Agenda View)
 */

import React from 'react';
import { Card } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { StatusBadge } from '@/common/components/Badge';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AppointmentStatus } from '@/common/constants/enums';
import type { AppointmentListItem } from '../types/appointment.types';

export interface WeeklyCalendarProps {
  appointments: AppointmentListItem[];
  currentWeekStart: Date;
  onWeekChange: (weekStart: Date) => void;
  onAppointmentClick: (appointment: AppointmentListItem) => void;
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  appointments,
  currentWeekStart,
  onWeekChange,
  onAppointmentClick,
}) => {
  const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

  const getWeekDates = () => {
    const dates: Date[] = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const getAppointmentsForSlot = (date: Date, time: string) => {
    const [hours] = time.split(':').map(Number);
    return appointments.filter(apt => {
      const aptDate = new Date(apt.dateTime);
      return (
        aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getHours() === hours
      );
    });
  };

  const goToPreviousWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    onWeekChange(newStart);
  };

  const goToNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    onWeekChange(newStart);
  };

  const formatWeekRange = () => {
    const endDate = new Date(currentWeekStart);
    endDate.setDate(endDate.getDate() + 5);
    return `${currentWeekStart.getDate()} ${currentWeekStart.toLocaleDateString('fr-FR', { month: 'short' })} - ${endDate.getDate()} ${endDate.toLocaleDateString('fr-FR', { month: 'short' })}`;
  };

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
    <div className="space-y-4">
      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Agenda</h2>
        <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 p-1">
          <Button variant="ghost" size="sm" onClick={goToPreviousWeek}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium px-2">{formatWeekRange()}</span>
          <Button variant="ghost" size="sm" onClick={goToNextWeek}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
            <div className="p-4 text-sm font-medium text-slate-500 border-r border-slate-200">
              Heure
            </div>
            {weekDates.map((date, i) => (
              <div
                key={i}
                className="p-4 text-center font-medium text-slate-700 border-r border-slate-200"
              >
                {days[i]}
                <div className="text-xs text-slate-400 font-normal mt-1">
                  {date.getDate()} {date.toLocaleDateString('fr-FR', { month: 'short' })}
                </div>
              </div>
            ))}
          </div>

          {/* Time Slots */}
          <div className="divide-y divide-slate-100">
            {times.map((time) => (
              <div key={time} className="grid grid-cols-7 min-h-[100px]">
                <div className="p-4 text-sm text-slate-500 border-r border-slate-200 bg-slate-50/50">
                  {time}
                </div>
                {weekDates.map((date, dayIndex) => {
                  const slotAppointments = getAppointmentsForSlot(date, time);

                  return (
                    <div
                      key={dayIndex}
                      className="p-2 border-r border-slate-100 relative group hover:bg-slate-50 transition-colors"
                    >
                      {slotAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          onClick={() => onAppointmentClick(apt)}
                          className={`
                            p-2 rounded-lg border text-xs cursor-pointer shadow-sm hover:shadow-md transition-shadow mb-1
                            ${statusColors[apt.status]}
                          `}
                        >
                          <p className="font-bold text-slate-800 truncate">
                            {apt.patient.fullName}
                          </p>
                          <p className="text-slate-500">{apt.reason || 'Consultation'}</p>
                          <div className="mt-1">
                            <StatusBadge status={apt.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};
