/**
 * Error Codes Map - French Localization
 * Maps backend error codes to user-friendly French messages
 */

export const ERROR_CODES_MAP: Record<number, string> = {
  // Authentication errors (1000-1999)
  1001: 'Email ou mot de passe incorrect',
  1002: 'Votre session a expiré, veuillez vous reconnecter',
  1003: 'Session invalide',
  1004: 'Votre compte a été désactivé',
  1005: 'Veuillez vérifier votre email',
  1006: 'Les mots de passe ne correspondent pas',
  1007: 'Session expirée',

  // User/Customer errors (2000-2999)
  2001: 'Utilisateur introuvable',
  2002: 'Cet email est déjà utilisé',
  2003: 'Rôle utilisateur invalide',
  2004: 'Nombre maximum d\'utilisateurs atteint',
  2010: 'Cabinet introuvable',
  2011: 'Cabinet suspendu',
  2012: 'Abonnement expiré',

  // Patient errors (3000-3999)
  3001: 'Patient introuvable',
  3002: 'Un patient avec ce numéro de sécurité sociale existe déjà',
  3003: 'Statut du patient invalide',
  3004: 'Ce patient a des rendez-vous en attente',
  3005: 'Ce patient a des factures impayées',

  // Appointment errors (4000-4999)
  4001: 'Rendez-vous introuvable',
  4002: 'Statut du rendez-vous invalide',
  4003: 'Ce créneau est déjà réservé',
  4004: 'Impossible de créer un rendez-vous dans le passé',
  4005: 'Ce rendez-vous est déjà terminé',
  4006: 'Ce rendez-vous est déjà annulé',
  4007: 'Impossible d\'annuler un rendez-vous terminé',
  4008: 'Ce rendez-vous a déjà une facture associée',

  // Billing errors (5000-5999)
  5001: 'Facture introuvable',
  5002: 'Ce numéro de facture existe déjà',
  5003: 'Statut de paiement invalide',
  5004: 'Cette facture est déjà payée',
  5005: 'Cette facture est déjà annulée',
  5006: 'Impossible de supprimer une facture payée',
  5007: 'Montant invalide',

  // Access errors (9000-9999)
  9001: 'Accès refusé',
  9002: 'Permissions insuffisantes',
  9003: 'Accès non autorisé à cette ressource',
  9004: 'Données invalides',
  9005: 'Ressource introuvable',
};

/**
 * Get localized error message from error code
 */
export const getErrorMessage = (code: number): string => {
  return ERROR_CODES_MAP[code] || 'Une erreur inattendue s\'est produite';
};

/**
 * Default error messages by category
 */
export const DEFAULT_ERROR_MESSAGES = {
  network: 'Erreur de connexion au serveur',
  unknown: 'Une erreur inattendue s\'est produite',
  validation: 'Veuillez vérifier les données saisies',
  unauthorized: 'Vous n\'êtes pas autorisé à effectuer cette action',
  notFound: 'Ressource introuvable',
};
