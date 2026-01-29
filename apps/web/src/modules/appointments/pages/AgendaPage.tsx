/**
 * Agenda Page - Weekly/Day Calendar View
 */

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/common/components/Button';
import { PageLoading } from '@/common/components/Loading';
import { Plus } from 'lucide-react';
import { appointmentsService } from '../services/appointments.service';
import { WeeklyCalendar } from '../components/WeeklyCalendar';
import type { AppointmentListItem } from '../types/appointment.types';

export interface AgendaPageProps {
  viewMode?: 'week' | 'day';
}

export const AgendaPage: React.FC<AgendaPageProps> = ({ viewMode: _viewMode = 'week' }) => {
  const navigate = useNavigate();
  const { date: dateParam } = useParams<{ date: string }>();

  // Start from Monday of current week
  const getMonday = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    if (dateParam) {
      return getMonday(new Date(dateParam));
    }
    return getMonday(new Date());
  });

  // Calculate week end (Saturday)
  const weekEnd = new Date(currentWeekStart);
  weekEnd.setDate(weekEnd.getDate() + 5);

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['schedule', currentWeekStart.toISOString()],
    queryFn: () => appointmentsService.getSchedule(currentWeekStart, weekEnd),
  });

  const handleAppointmentClick = (appointment: AppointmentListItem) => {
    navigate(`/patients/${appointment.patient.id}`);
  };

  const handleNewAppointment = () => {
    navigate('/appointments/new');
  };

  if (isLoading) {
    return <PageLoading message="Chargement de l'agenda..." />;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-end">
        <Button onClick={handleNewAppointment}>
          <Plus className="w-4 h-4 mr-2" />
          Nouveau RDV
        </Button>
      </div>

      {/* Calendar */}
      <WeeklyCalendar
        appointments={appointments}
        currentWeekStart={currentWeekStart}
        onWeekChange={setCurrentWeekStart}
        onAppointmentClick={handleAppointmentClick}
      />
    </div>
  );
};
