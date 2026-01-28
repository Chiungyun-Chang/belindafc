import React, { createContext, useContext, ReactNode } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import en from './translations/en.json';
import tw from './translations/tw.json';

export type Language = 'en' | 'tw';

const translations: Record<Language, typeof en> = { en, tw };

interface LanguageContextType {
    lang: Language;
    t: (key: string, params?: Record<string, string | number>) => string;
    switchLanguage: (newLang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    const { lang: langParam } = useParams<{ lang: string }>();
    const navigate = useNavigate();
    const location = useLocation();

    // Default to 'en' if no valid language in URL
    const lang: Language = (langParam === 'tw' || langParam === 'en') ? langParam : 'en';

    const t = (key: string, params?: Record<string, string | number>): string => {
        const keys = key.split('.');
        let value: any = translations[lang];

        for (const k of keys) {
            value = value?.[k];
        }

        if (typeof value !== 'string') {
            console.warn(`Translation not found for key: ${key}`);
            return key;
        }

        // Replace parameters like {year} with actual values
        if (params) {
            return value.replace(/\{(\w+)\}/g, (_, paramKey) =>
                String(params[paramKey] ?? `{${paramKey}}`)
            );
        }

        return value;
    };

    const switchLanguage = (newLang: Language) => {
        // Replace current language in path with new language
        const currentPath = location.pathname;
        const newPath = currentPath.replace(/^\/(en|tw)/, `/${newLang}`);
        navigate(newPath);
    };

    return (
        <LanguageContext.Provider value={{ lang, t, switchLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = (): LanguageContextType => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

export default LanguageContext;
