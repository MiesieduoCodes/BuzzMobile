import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
];

interface TranslationContextType {
  selectedLanguage: Language;
  autoTranslate: boolean;
  setLanguage: (language: Language) => void;
  toggleAutoTranslate: () => void;
  translateText: (text: string, targetLanguage?: string) => Promise<string>;
  isTranslating: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};

// Mock translation service - in real app, you'd use Google Translate API or similar
const mockTranslate = async (text: string, fromLang: string, toLang: string): Promise<string> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock translation - in real app, this would call actual translation API
  const translations: Record<string, Record<string, string>> = {
    'en-es': {
      'Hello': 'Hola',
      'How are you?': '¿Cómo estás?',
      'Thank you': 'Gracias',
      'Goodbye': 'Adiós',
      'Welcome to Buzz': 'Bienvenido a Buzz',
      'This is amazing!': '¡Esto es increíble!',
      'I love this': 'Me encanta esto',
      'See you later': 'Hasta luego',
    },
    'en-fr': {
      'Hello': 'Bonjour',
      'How are you?': 'Comment allez-vous?',
      'Thank you': 'Merci',
      'Goodbye': 'Au revoir',
      'Welcome to Buzz': 'Bienvenue dans Buzz',
      'This is amazing!': 'C\'est incroyable!',
      'I love this': 'J\'adore ça',
      'See you later': 'À plus tard',
    },
    'en-de': {
      'Hello': 'Hallo',
      'How are you?': 'Wie geht es dir?',
      'Thank you': 'Danke',
      'Goodbye': 'Auf Wiedersehen',
      'Welcome to Buzz': 'Willkommen bei Buzz',
      'This is amazing!': 'Das ist unglaublich!',
      'I love this': 'Ich liebe das',
      'See you later': 'Bis später',
    },
    'en-zh': {
      'Hello': '你好',
      'How are you?': '你好吗？',
      'Thank you': '谢谢',
      'Goodbye': '再见',
      'Welcome to Buzz': '欢迎来到Buzz',
      'This is amazing!': '这太棒了！',
      'I love this': '我喜欢这个',
      'See you later': '再见',
    },
  };

  const key = `${fromLang}-${toLang}`;
  const translationMap = translations[key];
  
  if (translationMap && translationMap[text]) {
    return translationMap[text];
  }
  
  // Return original text if no translation found
  return `[${toLang.toUpperCase()}] ${text}`;
};

export const TranslationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(SUPPORTED_LANGUAGES[0]);
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    // Load saved language preference
    const loadSavedLanguage = async () => {
      try {
        // In a real app, you'd load from AsyncStorage
        // const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
        // const savedAutoTranslate = await AsyncStorage.getItem('autoTranslate');
        
        // For now, use defaults
        setSelectedLanguage(SUPPORTED_LANGUAGES[0]);
        setAutoTranslate(false);
      } catch (error) {
        console.error('Error loading language preferences:', error);
      }
    };

    loadSavedLanguage();
  }, []);

  const setLanguage = (language: Language) => {
    setSelectedLanguage(language);
    // In real app, save to AsyncStorage
    // AsyncStorage.setItem('selectedLanguage', language.code);
  };

  const toggleAutoTranslate = () => {
    const newValue = !autoTranslate;
    setAutoTranslate(newValue);
    // In real app, save to AsyncStorage
    // AsyncStorage.setItem('autoTranslate', newValue.toString());
  };

  const translateText = async (text: string, targetLanguage?: string): Promise<string> => {
    if (!text.trim()) return text;
    
    const target = targetLanguage || selectedLanguage.code;
    if (target === 'en') return text; // No translation needed for English
    
    setIsTranslating(true);
    try {
      const translated = await mockTranslate(text, 'en', target);
      return translated;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Return original text on error
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <TranslationContext.Provider
      value={{
        selectedLanguage,
        autoTranslate,
        setLanguage,
        toggleAutoTranslate,
        translateText,
        isTranslating,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
};
