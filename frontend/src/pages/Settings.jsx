import React, { useState, useEffect } from 'react';
import { CheckCircle, Save } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { lang, changeLanguage, t } = useLanguage();
  const { isDarkMode, toggleTheme } = useTheme(); 
  
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [language, setLanguage] = useState(lang);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const savedSettings = JSON.parse(localStorage.getItem('userSettings'));
    if (savedSettings) {
      setEmailNotifications(savedSettings.emailNotifications ?? true);
      setLanguage(savedSettings.language || 'Türkçe');
    }
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    
    const settings = {
      emailNotifications,
      language
    };

    localStorage.setItem('userSettings', JSON.stringify(settings));
    changeLanguage(language);

    setSuccessMessage(t('successSaved'));
    
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans p-8 ml-64 transition-colors">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{t('settingsTitle')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{t('settingsDesc')}</p>
        </div>

        {successMessage && (
          <div className="p-4 bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-400 rounded-2xl flex items-center gap-2 text-sm font-medium shadow-sm transition-all border border-green-200 dark:border-green-900">
            <CheckCircle size={18} /> {successMessage}
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 space-y-6 transition-colors">
          <form onSubmit={handleSave} className="space-y-6">
            
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{t('emailNotif')}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{t('emailNotifDesc')}</p>
              </div>
              <input 
                type="checkbox" 
                checked={emailNotifications} 
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer" 
              />
            </div>

            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{t('darkMode')}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{t('darkModeDesc')}</p>
              </div>
              <input 
                type="checkbox" 
                checked={isDarkMode} 
                onChange={toggleTheme}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer" 
              />
            </div>

            <div className="flex items-center justify-between pb-6">
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{t('language')}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{t('languageDesc')}</p>
              </div>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 cursor-pointer"
              >
                <option value="Türkçe">Türkçe</option>
                <option value="English">English</option>
              </select>
            </div>

            <div className="flex justify-end pt-4">
              <button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-md shadow-blue-200 dark:shadow-none flex items-center gap-2 cursor-pointer"
              >
                <Save size={16} /> {t('saveChanges')}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}