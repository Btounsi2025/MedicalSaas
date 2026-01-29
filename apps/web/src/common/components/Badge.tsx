import React from 'react';

export type BadgeColor = 'green' | 'yellow' | 'red' | 'blue' | 'gray' | 'indigo' | 'purple';

export interface BadgeProps {
  children: React.ReactNode;
  color?: BadgeColor;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  color = 'gray',
  size = 'md',
  className = '',
}) => {
  const colors: Record<BadgeColor, string> = {
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
    gray: 'bg-slate-100 text-slate-800',
    indigo: 'bg-indigo-100 text-indigo-800',
    purple: 'bg-purple-100 text-purple-800',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${colors[color]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};

// Predefined status badges
export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className,
}) => {
  const statusColorMap: Record<string, BadgeColor> = {
    // Appointment statuses
    scheduled: 'blue',
    confirmed: 'green',
    in_waiting: 'yellow',
    in_progress: 'indigo',
    completed: 'green',
    cancelled: 'red',
    no_show: 'red',
    // Payment statuses
    pending: 'yellow',
    paid: 'green',
    partial: 'blue',
    refunded: 'purple',
    // Subscription statuses
    trial: 'blue',
    active: 'green',
    suspended: 'yellow',
    expired: 'red',
    // Patient statuses
    inactive: 'gray',
    deceased: 'red',
  };

  const statusLabelMap: Record<string, string> = {
    scheduled: 'Programmé',
    confirmed: 'Confirmé',
    in_waiting: 'En attente',
    in_progress: 'En cours',
    completed: 'Terminé',
    cancelled: 'Annulé',
    no_show: 'Absent',
    pending: 'En attente',
    paid: 'Payé',
    partial: 'Partiel',
    refunded: 'Remboursé',
    trial: 'Essai',
    active: 'Actif',
    suspended: 'Suspendu',
    expired: 'Expiré',
    inactive: 'Inactif',
    deceased: 'Décédé',
  };

  return (
    <Badge color={statusColorMap[status] || 'gray'} className={className}>
      {statusLabelMap[status] || status}
    </Badge>
  );
};
