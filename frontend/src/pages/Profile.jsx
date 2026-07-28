import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Loader2, CheckCircle, Edit3, Lock, AlertCircle } from 'lucide-react';
import { getUserProfile, getAnalysisHistory, changePassword } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function Profile() {
  const [user, setUser] = useState({ firstName: '', lastName: '', email: '' });
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info'); 
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const userData = await getUserProfile();
        setUser(userData || {});

        const history = await getAnalysisHistory();
        setCvs(history || []);
      } catch (err) {
        console.error('Profil bilgileri alınamadı:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const totalAnalysis = cvs.length;
  const validScores = cvs.map(cv => cv.score || cv.aiScore).filter(s => typeof s === 'number');
  const avgScore = validScores.length > 0 
    ? Math.round(validScores.reduce((acc, curr) => acc + curr, 0) / validScores.length) 
    : 0;

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!oldPassword || !newPassword) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Yeni şifre en az 6 karakterden olmalıdır.');
      return;
    }

    try {
      setSubmitting(true);
      const responseText = await changePassword(oldPassword, newPassword);
      setMessage(responseText || 'Şifre başarıyla değiştirildi.');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err.message || 'Şifre değiştirilemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="ml-64 h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <Loader2 className="animate-spin text-blue-600 dark:text-blue-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors font-sans p-8 ml-64">
      <div className="max-w-5xl mx-auto space-y-6">
        
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white transition-colors">{t('profileTitle')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">{t('profileDesc')}</p>
        </div>

        <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800 transition-colors">
          <button 
            onClick={() => setActiveTab('info')}
            className={`pb-3 text-sm font-semibold transition-all cursor-pointer border-b-2 ${activeTab === 'info' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            {t('profileInfo')}
          </button>
          <button 
            onClick={() => setActiveTab('password')}
            className={`pb-3 text-sm font-semibold transition-all cursor-pointer border-b-2 ${activeTab === 'password' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            {t('changePassword')}
          </button>
        </div>

        {message && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-2xl text-sm font-medium flex items-center gap-2 transition-colors">
            <CheckCircle size={18} /> {message}
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-2xl text-sm font-medium flex items-center gap-2 transition-colors">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {activeTab === 'info' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 flex flex-col items-center text-center space-y-4 transition-colors">
              <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold text-2xl flex items-center justify-center border-4 border-blue-50 dark:border-blue-900/50 transition-colors">
                {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
              </div>
              
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-lg transition-colors">
                  {user.firstName || 'Kullanıcı'} {user.lastName || ''}
                </h3>
                <p className="text-slate-400 dark:text-slate-500 text-xs mt-0.5 transition-colors">{user.email || 'email@domain.com'}</p>
              </div>

              <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">
                <Shield size={14} className="text-emerald-500 dark:text-emerald-400" /> {t('activeMembership')}
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between transition-colors">
                <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider transition-colors">{t('totalAnalysis')}</p>
                <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white mt-4 transition-colors">{totalAnalysis}</h3>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between transition-colors">
                <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider transition-colors">{t('avgScore')}</p>
                <h3 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-4 transition-colors">{avgScore}/100</h3>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between transition-colors">
                <p className="text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider transition-colors">{t('systemSuccessRate')}</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-4 transition-colors">
                  {totalAnalysis > 0 ? '%100' : '%0'}
                </h3>
              </div>
            </div>

          </div>
        ) : (

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 max-w-xl transition-colors">
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2 transition-colors">{t('currentPassword')}</label>
                <input 
                  type="password" 
                  value={oldPassword} 
                  onChange={(e) => setOldPassword(e.target.value)}
                  minLength={6}
                  required
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2 transition-colors">{t('newPassword')}</label>
                <input 
                  type="password" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  required
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all shadow-md shadow-blue-200 dark:shadow-none cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="animate-spin" size={16} />}
                  {t('updatePassword')}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}