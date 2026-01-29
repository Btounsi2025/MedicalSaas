/**
 * Error Handling Utilities
 */

import { getErrorMessage, DEFAULT_ERROR_MESSAGES } from '../constants/error-codes';
import { ApiError } from '../types/api.types';

// Toast notification type (to be implemented with your toast library)
type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  type: ToastType;
  message: string;
  title?: string;
}

// Simple event emitter for toasts
const toastListeners: ((toast: Toast) => void)[] = [];

export const onToast = (callback: (toast: Toast) => void) => {
  toastListeners.push(callback);
  return () => {
    const index = toastListeners.indexOf(callback);
    if (index > -1) toastListeners.splice(index, 1);
  };
};

const emitToast = (toast: Toast) => {
  toastListeners.forEach(listener => listener(toast));
  // Also log to console for debugging
  console.log(`[${toast.type.toUpperCase()}] ${toast.message}`);
};

/**
 * Handle API errors and show appropriate toast message
 */
export const handleApiError = (error: unknown, fallbackMessage?: string): void => {
  let message = fallbackMessage || DEFAULT_ERROR_MESSAGES.unknown;

  if (error && typeof error === 'object') {
    const apiError = error as ApiError;

    // Check for error code
    if (apiError.errorCode) {
      message = getErrorMessage(apiError.errorCode);
    } else if (apiError.message) {
      message = apiError.message;
    }

    // Handle network errors
    if ('code' in error && (error as any).code === 'ERR_NETWORK') {
      message = DEFAULT_ERROR_MESSAGES.network;
    }
  }

  emitToast({
    type: 'error',
    message,
    title: 'Erreur',
  });
};

/**
 * Show success toast
 */
export const handleApiSuccess = (message: string): void => {
  emitToast({
    type: 'success',
    message,
    title: 'Succès',
  });
};

/**
 * Show warning toast
 */
export const showWarning = (message: string): void => {
  emitToast({
    type: 'warning',
    message,
    title: 'Attention',
  });
};

/**
 * Show info toast
 */
export const showInfo = (message: string): void => {
  emitToast({
    type: 'info',
    message,
  });
};

/**
 * Extract error message from API error response
 */
export const extractErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object') {
    const apiError = error as ApiError;

    if (apiError.errorCode) {
      return getErrorMessage(apiError.errorCode);
    }

    if (apiError.message) {
      return apiError.message;
    }
  }

  return DEFAULT_ERROR_MESSAGES.unknown;
};

/**
 * Extract validation errors from API response
 */
export const extractValidationErrors = (
  error: unknown
): Record<string, string> => {
  const validationErrors: Record<string, string> = {};

  if (error && typeof error === 'object') {
    const apiError = error as ApiError;

    if (apiError.errors) {
      Object.entries(apiError.errors).forEach(([field, messages]) => {
        validationErrors[field] = messages[0] || 'Erreur de validation';
      });
    }
  }

  return validationErrors;
};
