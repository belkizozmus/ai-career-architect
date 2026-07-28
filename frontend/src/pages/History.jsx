import React, { useState, useEffect } from 'react';
import { FileText, Loader2, Sparkles, Eye, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAnalysisHistory, deleteCv } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function History() {
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const data = await getAnalysisHistory();
        setCvs(data || []);
      } catch (err) {
        console.error('Geçmiş yüklenirken hata:', err);
        setCvs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm(t('deleteCvConfirm'))) return;

    try {
      setDeletingId(id);
      await deleteCv(id);
      setCvs(Array.isArray(cvs) ? cvs.filter(cv => cv.id !== id) : []);
    } catch (err) {
      console.error('CV silinirken hata:', err);
      alert(t('deleteCvError'));
    } finally {
      setDeletingId(null);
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
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white transition-colors">{t('historyTitle')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">{t('historyDesc')}</p>
        </div>

        {(!Array.isArray(cvs) || cvs.length === 0) ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-16 text-center space-y-4 transition-colors">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto transition-colors">
              <FileText size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white transition-colors">{t('noCvLoaded')}</h3>
            <p className="text-slate-400 dark:text-slate-500 text-sm max-w-sm mx-auto transition-colors">
              {t('noCvLoadedDesc')}
            </p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all shadow-md shadow-blue-200 dark:shadow-none inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles size={16} /> {t('uploadCvNow')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {cvs.map((cv) => (
              <div key={cv.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex items-center justify-between hover:border-slate-200 dark:hover:border-slate-700 transition-all">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl transition-colors">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white text-base transition-colors">{cv.fileName || `CV_${cv.id}.pdf`}</h4>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 transition-colors">
                      {cv.uploadDate ? new Date(cv.uploadDate).toLocaleDateString('tr-TR') : t('today')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-sm rounded-xl transition-colors">
                    {cv.score !== null && cv.score !== undefined ? `${cv.score}/100` : t('reportReady')}
                  </span>
                  
                  <button 
                    onClick={() => navigate(`/rapor/${cv.id}`)}
                    className="px-4 py-2 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-semibold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye size={15} /> {t('view')}
                  </button>

                  <button 
                    onClick={() => handleDelete(cv.id)}
                    disabled={deletingId === cv.id}
                    className="p-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer disabled:opacity-50"
                    title={t('deleteCvTitle')}
                  >
                    {deletingId === cv.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}