/**
 * Date Utilities
 */

/**
 * Calculate age from birth date
 */
export const calculateAge = (birthDate: Date | string): number => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

/**
 * Format date to locale string
 */
export const formatDate = (date: Date | string, locale = 'fr-FR'): string => {
  return new Date(date).toLocaleDateString(locale);
};

/**
 * Format time to locale string
 */
export const formatTime = (date: Date | string, locale = 'fr-FR'): string => {
  return new Date(date).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format datetime to locale string
 */
export const formatDateTime = (date: Date | string, locale = 'fr-FR'): string => {
  return new Date(date).toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Get start of day
 */
export const startOfDay = (date: Date | string): Date => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Get end of day
 */
export const endOfDay = (date: Date | string): Date => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

/**
 * Check if date is today
 */
export const isToday = (date: Date | string): boolean => {
  const today = new Date();
  const d = new Date(date);
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

/**
 * Check if date is in the past
 */
export const isPast = (date: Date | string): boolean => {
  return new Date(date) < new Date();
};

/**
 * Format date to ISO string for API
 */
export const toISODateString = (date: Date | string): string => {
  return new Date(date).toISOString().split('T')[0];
};

/**
 * Get week days starting from Monday
 */
export const getWeekDays = (locale = 'fr-FR'): string[] => {
  const baseDate = new Date(2024, 0, 1); // A Monday
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    days.push(
      baseDate.toLocaleDateString(locale, { weekday: 'short' })
    );
    baseDate.setDate(baseDate.getDate() + 1);
  }
  return days;
};
