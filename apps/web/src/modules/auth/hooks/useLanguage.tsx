/**
 * Language Context and Hook
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { TRANSLATIONS, Language } from '@/common/constants/translations';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('fr');

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => (prev === 'fr' ? 'ar' : 'fr'));
  }, []);

  const t = useCallback(
    (key: string): string => {
      const translation = TRANSLATIONS[key];
      if (!translation) return key;
      return translation[language] || key;
    },
    [language]
  );

  const isRtl = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
