/**
 * Translations - French and Arabic
 */

export type Language = 'fr' | 'ar';

export interface Translation {
  [key: string]: {
    fr: string;
    ar: string;
  };
}

export const TRANSLATIONS: Translation = {
  // Auth
  loginTitle: { fr: 'Connexion', ar: 'تسجيل الدخول' },
  email: { fr: 'Email', ar: 'البريد الإلكتروني' },
  password: { fr: 'Mot de passe', ar: 'كلمة المرور' },
  signIn: { fr: 'Se connecter', ar: 'دخول' },

  // Navigation Common
  dashboard: { fr: 'Tableau de bord', ar: 'لوحة القيادة' },
  settings: { fr: 'Paramètres', ar: 'الإعدادات' },
  logout: { fr: 'Déconnexion', ar: 'خروج' },
  back: { fr: 'Retour', ar: 'عودة' },

  // Navigation Medical
  patients: { fr: 'Patients', ar: 'المرضى' },
  agenda: { fr: 'Agenda', ar: 'المواعيد' },
  consultations: { fr: 'Consultations', ar: 'الاستشارات' },
  billing: { fr: 'Facturation', ar: 'الفواتير' },

  // Navigation Admin SaaS
  clients: { fr: 'Gestion Clients', ar: 'إدارة العملاء' },
  revenue: { fr: 'Revenus', ar: 'الإيرادات' },
  reports: { fr: 'Rapports', ar: 'التقارير' },

  // Roles
  super_admin: { fr: 'Super Admin', ar: 'المشرف العام' },
  admin: { fr: 'Médecin', ar: 'طبيب' },
  secretary: { fr: 'Secrétaire', ar: 'سكرتير' },

  // Dashboard Medical
  todayAppointments: { fr: 'RDV Aujourd\'hui', ar: 'مواعيد اليوم' },
  totalPatients: { fr: 'Total Patients', ar: 'مجموع المرضى' },
  nextRdv: { fr: 'Prochain RDV', ar: 'الموعد القادم' },
  statsTitle: { fr: 'Activité de la semaine', ar: 'نشاط الأسبوع' },

  // Dashboard Admin SaaS
  totalClients: { fr: 'Total Cabinets', ar: 'مجموع العيادات' },
  activeSubscriptions: { fr: 'Abonnements Actifs', ar: 'اشتراكات نشطة' },
  monthlyRevenue: { fr: 'Revenu Mensuel', ar: 'الدخل الشهري' },
  newClients: { fr: 'Nouveaux Clients', ar: 'عملاء جدد' },

  // Patients/Clients Common
  searchPlaceholder: { fr: 'Rechercher...', ar: 'بحث...' },
  addPatient: { fr: 'Ajouter Patient', ar: 'إضافة مريض' },
  addClient: { fr: 'Ajouter Cabinet', ar: 'إضافة عيادة' },
  phone: { fr: 'Téléphone', ar: 'الهاتف' },
  city: { fr: 'Ville', ar: 'المدينة' },
  plan: { fr: 'Forfait', ar: 'الخطة' },
  lastVisit: { fr: 'Dernière visite', ar: 'آخر زيارة' },
  actions: { fr: 'Actions', ar: 'إجراءات' },

  // Patient Details
  patientFile: { fr: 'Dossier Patient', ar: 'ملف المريض' },
  generalInfo: { fr: 'Informations Générales', ar: 'معلومات عامة' },
  medicalHistory: { fr: 'Historique Médical', ar: 'التاريخ الطبي' },
  appointmentsHistory: { fr: 'Historique des RDV', ar: 'سجل المواعيد' },
  age: { fr: 'Age', ar: 'العمر' },
  birthDate: { fr: 'Date de naissance', ar: 'تاريخ الميلاد' },
  gender: { fr: 'Sexe', ar: 'الجنس' },
  notes: { fr: 'Notes', ar: 'ملاحظات' },
  newConsultation: { fr: 'Nouvelle Consultation', ar: 'استشارة جديدة' },

  // Forms & Commons
  save: { fr: 'Enregistrer', ar: 'حفظ' },
  cancel: { fr: 'Annuler', ar: 'إلغاء' },
  delete: { fr: 'Supprimer', ar: 'حذف' },
  edit: { fr: 'Modifier', ar: 'تعديل' },
  view: { fr: 'Voir', ar: 'عرض' },
  status: { fr: 'Statut', ar: 'الحالة' },
  date: { fr: 'Date', ar: 'التاريخ' },
  time: { fr: 'Heure', ar: 'الوقت' },
  reason: { fr: 'Motif', ar: 'السبب' },
  diagnosis: { fr: 'Diagnostic', ar: 'التشخيص' },
  prescription: { fr: 'Ordonnance', ar: 'الوصفة الطبية' },
  loading: { fr: 'Chargement...', ar: 'جاري التحميل...' },
  noData: { fr: 'Aucune donnée', ar: 'لا توجد بيانات' },

  // Statuses - Appointments
  scheduled: { fr: 'Programmé', ar: 'مبرمج' },
  confirmed: { fr: 'Confirmé', ar: 'مؤكد' },
  in_waiting: { fr: 'En attente', ar: 'قيد الانتظار' },
  in_progress: { fr: 'En cours', ar: 'جاري' },
  completed: { fr: 'Terminé', ar: 'مكتمل' },
  cancelled: { fr: 'Annulé', ar: 'ملغى' },
  no_show: { fr: 'Absent', ar: 'غائب' },

  // Statuses - Payment
  pending: { fr: 'En attente', ar: 'قيد الانتظار' },
  paid: { fr: 'Payé', ar: 'مدفوع' },
  partial: { fr: 'Partiel', ar: 'جزئي' },
  refunded: { fr: 'Remboursé', ar: 'مسترد' },

  // Success Messages
  successCreated: { fr: 'Créé avec succès', ar: 'تم الإنشاء بنجاح' },
  successUpdated: { fr: 'Mis à jour avec succès', ar: 'تم التحديث بنجاح' },
  successDeleted: { fr: 'Supprimé avec succès', ar: 'تم الحذف بنجاح' },

  // Error Messages
  errorOccurred: { fr: 'Une erreur s\'est produite', ar: 'حدث خطأ' },
  requiredField: { fr: 'Ce champ est obligatoire', ar: 'هذا الحقل مطلوب' },
};
