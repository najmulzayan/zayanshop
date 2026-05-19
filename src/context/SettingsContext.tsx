import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface Settings {
  shopName: string;
  shopNameBn: string;
  logo: string;
  whatsapp: string;
  email: string;
  address: string;
  facebook: string;
  announcement?: string;
  announcementBn?: string;
  showAnnouncement?: boolean;
  maintenanceMode?: boolean;
  footerText?: string;
  footerTextBn?: string;
  primaryColor?: string;
}

interface SettingsContextType {
  settings: Settings | null;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        setSettings(doc.data() as Settings);
      } else {
        // Default settings if not found
        setSettings({
          shopName: 'Zayan Shop',
          shopNameBn: 'জায়ান শপ',
          logo: '',
          whatsapp: '+8801617493898',
          email: 'contact@zayanshop.com',
          address: 'Dhaka, Bangladesh',
          facebook: '',
          announcement: 'Welcome to our shop! Enjoy 20% off on your first order.',
          announcementBn: 'আমাদের শপে স্বাগতম! আপনার প্রথম অর্ডারে ২০% ছাড় উপভোগ করুন।',
          showAnnouncement: true,
          maintenanceMode: false,
          footerText: '© 2026 Zayan Shop. All rights reserved.',
          footerTextBn: '© ২০২৬ জায়ান শপ। সর্বস্বত্ব সংরক্ষিত।',
          primaryColor: '#ea580c'
        });
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/global');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
