/**
 * Appointment Form Page - Create/Schedule Appointment
 */

import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardBody, CardFooter } from '@/common/components/Card';
import { TextArea } from '@/common/components/Input';
import { Select } from '@/common/components/Select';
import { Button } from '@/common/components/Button';
import { SearchInput } from '@/common/components/SearchInput';
import { Avatar } from '@/common/components/Avatar';
import { Spinner } from '@/common/components/Loading';
import { ArrowLeft, Calendar, Clock, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { AppointmentType, APPOINTMENT_TYPE_LABELS } from '@/common/constants/enums';
import { useCreateAppointment, useSchedule } from '../hooks/useAppointments';
import { usePatients } from '@/modules/patients/hooks/usePatients';
import type { PatientListItem } from '@/modules/patients/types/patient.types';

// Form Schema
const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient requis'),
  date: z.string().min(1, 'Date requise'),
  time: z.string().min(1, 'Heure requise'),
  duration: z.coerce.number().min(15).max(120),
  type: z.nativeEnum(AppointmentType),
  reason: z.string().optional(),
  notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

// Time slots for the day
const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

const DURATION_OPTIONS = [
  { value: '15', label: '15 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '1 heure' },
];

export const AppointmentFormPage: React.FC = () => {
  const { patientId: preselectedPatientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientListItem | null>(null);

  // Fetch patients for search
  const { patients, isLoading: isLoadingPatients } = usePatients({
    search: patientSearch,
  });

  // Fetch schedule for selected date to show occupied slots
  const weekStart = new Date(selectedDate);
  const weekEnd = new Date(selectedDate);
  weekEnd.setDate(weekEnd.getDate() + 1);

  const { appointments: dayAppointments, isLoading: isLoadingSchedule } = useSchedule(
    weekStart,
    weekEnd
  );

  // Create appointment mutation
  const createAppointment = useCreateAppointment();

  // Form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      patientId: preselectedPatientId || '',
      date: selectedDate,
      time: '',
      duration: 30,
      type: AppointmentType.Consultation,
      reason: '',
      notes: '',
    },
  });

  const watchedTime = watch('time');
  const watchedDate = watch('date');

  // Get occupied time slots for selected date
  const occupiedSlots = useMemo(() => {
    if (!dayAppointments) return new Set<string>();

    return new Set(
      dayAppointments
        .filter(apt => {
          const aptDate = new Date(apt.dateTime).toISOString().split('T')[0];
          return aptDate === watchedDate;
        })
        .map(apt => {
          const date = new Date(apt.dateTime);
          return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        })
    );
  }, [dayAppointments, watchedDate]);

  // Handle patient selection
  const handleSelectPatient = (patient: PatientListItem) => {
    setSelectedPatient(patient);
    setValue('patientId', patient.id);
    setPatientSearch('');
  };

  // Handle date change
  const handleDateChange = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    const dateStr = newDate.toISOString().split('T')[0];
    setSelectedDate(dateStr);
    setValue('date', dateStr);
  };

  // Handle time slot selection
  const handleTimeSelect = (time: string) => {
    setValue('time', time);
  };

  // Submit
  const onSubmit = async (data: AppointmentFormData) => {
    const dateTime = `${data.date}T${data.time}:00`;

    try {
      await createAppointment.mutateAsync({
        patientId: data.patientId,
        dateTime,
        duration: data.duration,
        type: data.type,
        reason: data.reason,
        notes: data.notes,
      });
      navigate('/agenda');
    } catch {
      // Error handled by mutation
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  // Type options
  const typeOptions = Object.entries(APPOINTMENT_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  // Format selected date for display
  const selectedDateObj = new Date(selectedDate);
  const dateDisplayStr = selectedDateObj.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-2xl font-bold text-slate-900">Nouveau Rendez-vous</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Patient Selection & Details */}
          <div className="lg:col-span-1 space-y-6">
            {/* Patient Selection */}
            <Card>
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-slate-400" />
                  Patient
                </h3>
              </div>
              <CardBody>
                {selectedPatient ? (
                  <div className="flex items-center gap-3 p-3 bg-primary-50 rounded-lg border border-primary-200">
                    <Avatar name={selectedPatient.fullName} />
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{selectedPatient.fullName}</p>
                      <p className="text-sm text-slate-500">{selectedPatient.phone}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedPatient(null);
                        setValue('patientId', '');
                      }}
                    >
                      Changer
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <SearchInput
                      placeholder="Rechercher un patient..."
                      value={patientSearch}
                      onChange={setPatientSearch}
                    />
                    {errors.patientId && (
                      <p className="text-sm text-red-600">{errors.patientId.message}</p>
                    )}
                    {patientSearch && (
                      <div className="border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
                        {isLoadingPatients ? (
                          <div className="p-4 text-center">
                            <Spinner />
                          </div>
                        ) : patients.length === 0 ? (
                          <div className="p-4 text-center text-slate-500">
                            Aucun patient trouvé
                          </div>
                        ) : (
                          patients.map((patient) => (
                            <button
                              key={patient.id}
                              type="button"
                              onClick={() => handleSelectPatient(patient)}
                              className="w-full p-3 flex items-center gap-3 hover:bg-slate-50 border-b border-slate-100 last:border-0"
                            >
                              <Avatar name={patient.fullName} size="sm" />
                              <div className="text-left">
                                <p className="font-medium text-slate-900">{patient.fullName}</p>
                                <p className="text-sm text-slate-500">{patient.phone}</p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Appointment Details */}
            <Card>
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Détails</h3>
              </div>
              <CardBody className="space-y-4">
                <Select
                  label="Type de rendez-vous"
                  options={typeOptions}
                  {...register('type')}
                  error={errors.type?.message}
                  required
                />
                <Select
                  label="Durée"
                  options={DURATION_OPTIONS}
                  {...register('duration')}
                  error={errors.duration?.message}
                  required
                />
                <TextArea
                  label="Motif"
                  placeholder="Motif de la consultation..."
                  rows={2}
                  {...register('reason')}
                  error={errors.reason?.message}
                />
                <TextArea
                  label="Notes"
                  placeholder="Notes additionnelles..."
                  rows={2}
                  {...register('notes')}
                  error={errors.notes?.message}
                />
              </CardBody>
            </Card>
          </div>

          {/* Right: Date & Time Selection */}
          <div className="lg:col-span-2">
            <Card>
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  Date et Heure
                </h3>
              </div>
              <CardBody>
                {/* Date Navigation */}
                <div className="flex items-center justify-between mb-6">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDateChange(-1)}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-slate-900 capitalize">{dateDisplayStr}</p>
                    <input
                      type="date"
                      {...register('date')}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setValue('date', e.target.value);
                      }}
                      className="text-sm text-primary-600 bg-transparent border-none cursor-pointer text-center"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDateChange(1)}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>

                {errors.date && (
                  <p className="text-sm text-red-600 mb-4">{errors.date.message}</p>
                )}

                {/* Time Slots */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Choisir un créneau
                  </p>
                  {errors.time && (
                    <p className="text-sm text-red-600 mb-2">{errors.time.message}</p>
                  )}

                  {isLoadingSchedule ? (
                    <div className="flex justify-center py-8">
                      <Spinner size="lg" />
                    </div>
                  ) : (
                    <>
                      {/* Morning */}
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Matin</p>
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                          {TIME_SLOTS.filter(t => parseInt(t) < 12).map((time) => {
                            const isOccupied = occupiedSlots.has(time);
                            const isSelected = watchedTime === time;

                            return (
                              <button
                                key={time}
                                type="button"
                                disabled={isOccupied}
                                onClick={() => handleTimeSelect(time)}
                                className={`
                                  py-2 px-3 rounded-lg text-sm font-medium transition-colors
                                  ${isOccupied
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : isSelected
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-slate-50 text-slate-700 hover:bg-primary-50 hover:text-primary-700 border border-slate-200'
                                  }
                                `}
                              >
                                {time}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Afternoon */}
                      <div>
                        <p className="text-xs text-slate-500 mb-2">Après-midi</p>
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                          {TIME_SLOTS.filter(t => parseInt(t) >= 12).map((time) => {
                            const isOccupied = occupiedSlots.has(time);
                            const isSelected = watchedTime === time;

                            return (
                              <button
                                key={time}
                                type="button"
                                disabled={isOccupied}
                                onClick={() => handleTimeSelect(time)}
                                className={`
                                  py-2 px-3 rounded-lg text-sm font-medium transition-colors
                                  ${isOccupied
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : isSelected
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-slate-50 text-slate-700 hover:bg-primary-50 hover:text-primary-700 border border-slate-200'
                                  }
                                `}
                              >
                                {time}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Legend */}
                      <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 bg-slate-100 rounded" />
                          <span>Occupé</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 bg-primary-600 rounded" />
                          <span>Sélectionné</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardBody>
              <CardFooter className="flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={handleBack}>
                  Annuler
                </Button>
                <Button type="submit" isLoading={createAppointment.isPending}>
                  Créer le rendez-vous
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
};
