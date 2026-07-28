import React, { useState, useEffect } from 'react';
import { UploadCloud, FileText, CheckCircle, Loader2, Sparkles, Star, TrendingUp, BarChart2, Map, Target, Key, LayoutList, Clock, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { analyzeCv, getUserProfile, getDashboardStats } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState('general');
  
  const [user, setUser] = useState({ firstName: '', lastName: '' });
  
  const [stats, setStats] = useState({
    totalAnalysis: 0,
    lastScore: 0,
    avgScore: 0,
    lastAnalysisDate: null
  });

  const [localCompletedItems, setLocalCompletedItems] = useState([]);

  const navigate = useNavigate();
  const { t } = useLanguage();

  const toggleRoadmapItem = (itemTitle) => {
    setLocalCompletedItems(prev => 
      prev.includes(itemTitle) 
        ? prev.filter(title => title !== itemTitle) 
        : [...prev, itemTitle] 
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await getUserProfile();
        setUser(userData);
      } catch (err) {
        console.error('Kullanıcı bilgisi alınamadı:', err);
      }

      try {
        const statsData = await getDashboardStats();
        if (statsData) {
          setStats(statsData);
        }
      } catch (err) {
        console.error('İstatistikler alınamadı:', err);
      }
    };

    fetchData();
  }, []);

  const renderMiniChart = (colorClass) => (
    <svg className="w-24 h-10 overflow-visible" viewBox="0 0 100 40">
      <path 
        d="M 0 30 Q 25 10, 50 20 T 100 5" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="3" 
        strokeLinecap="round"
        className={colorClass}
      />
    </svg>
  );

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type === 'application/pdf' || selectedFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setFile(selectedFile);
        setError('');
      } else {
        setFile(null);
        setError(t('onlyPdfDocx'));
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setLoading(true);
      setError('');
      const result = await analyzeCv(file);
      setAnalysisResult(result);
      setActiveTab('general');
      
      const statsData = await getDashboardStats();
      if (statsData) {
        setStats(statsData);
      }
    } catch (err) {
      console.error('Analiz hatası:', err);
      setError(t('analysisError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors font-sans pb-12 ml-64">
      
      <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 transition-colors px-8 py-4 flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">{t('dashboard')}</h1>

        <div 
          onClick={() => navigate('/profil')}
          className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
          title="Profile Git"
        >
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center border border-blue-200 dark:border-blue-800/50 transition-colors">
            {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm transition-colors">
            {user.firstName} {user.lastName || ''}
          </span>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto space-y-8">
        
        <div className="flex justify-between items-center bg-white dark:bg-slate-900 transition-colors p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-2 transition-colors">
              {t('welcome')}, {user.firstName || 'Kullanıcı'} 👋
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">{t('subtitle')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-white dark:bg-slate-900 transition-colors p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <BarChart2 size={24} />
              </div>
              <span className="text-blue-500">{renderMiniChart("text-blue-500")}</span>
            </div>
            <div>
              <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">TOPLAM ANALİZ</p>
              <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{stats.totalAnalysis ?? stats.total ?? 0}</h3>
              <p className="text-xs text-slate-400 mt-1">Tüm zamanlar</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 transition-colors p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-500 dark:text-amber-400">
                <Star size={24} />
              </div>
              <span className="text-amber-400">{renderMiniChart("text-amber-400")}</span>
            </div>
            <div>
              <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">SON ANALİZ PUANI</p>
              <h3 className="text-3xl font-extrabold text-amber-500 dark:text-amber-400">{stats.lastScore ?? 0}/100</h3>
              <p className="text-xs text-slate-400 mt-1">Son analiz sonucun</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 transition-colors p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400">
                <TrendingUp size={24} />
              </div>
              <span className="text-emerald-500">{renderMiniChart("text-emerald-500")}</span>
            </div>
            <div>
              <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">ORTALAMA ATS PUANI</p>
              <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{stats.avgScore ?? stats.averageScore ?? 0}/100</h3>
              <p className="text-xs text-slate-400 mt-1">Tüm analizlerin ortalaması</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 transition-colors p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-500 dark:text-purple-400">
                <Clock size={24} />
              </div>
            </div>
            <div>
              <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">SON ANALİZ TARİHİ</p>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white">
                {stats.lastAnalysisDate ? new Date(stats.lastAnalysisDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Henüz yok'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {stats.lastAnalysisDate ? new Date(stats.lastAnalysisDate).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'}) : '-'}
              </p>
            </div>
          </div>

        </div>

        <div className="bg-white dark:bg-slate-900 transition-colors rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-8">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 transition-colors">
            <UploadCloud className="text-blue-600 dark:text-blue-400" /> {t('newAnalysis')}
          </h3>
          
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            {!file ? (
              <>
                <p className="text-slate-700 dark:text-slate-300 font-medium mb-1 transition-colors">{t('dropFile')}</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm mb-4 transition-colors">{t('fileSupport')}</p>
                <label className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 px-6 py-2.5 rounded-xl font-medium cursor-pointer transition-colors shadow-sm">
                  {t('selectFile')}
                  <input type="file" className="hidden" accept=".pdf,.docx" onChange={handleFileChange} />
                </label>
              </>
            ) : (
              <div className="flex flex-col items-center">
                <FileText size={40} className="text-blue-600 dark:text-blue-400 mb-2" />
                <p className="text-slate-800 dark:text-slate-200 font-medium transition-colors">{file.name}</p>
                <label className="text-sm text-blue-600 dark:text-blue-400 cursor-pointer underline mt-2">
                  {t('diffFile')}
                  <input type="file" className="hidden" accept=".pdf,.docx" onChange={handleFileChange} />
                </label>
              </div>
            )}
          </div>

          {error && <p className="text-red-500 dark:text-red-400 text-sm mt-3 font-medium transition-colors">{error}</p>}

          <div className="mt-6 flex justify-end">
            <button 
              onClick={handleUpload}
              disabled={!file || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-md shadow-blue-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={18} />}
              {loading ? t('analyzing') : t('startAnalysis')}
            </button>
          </div>
        </div>

        {analysisResult && (
          <div className="bg-white dark:bg-slate-900 transition-colors rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg text-green-600 dark:text-green-400 transition-colors">
                <CheckCircle size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">{t('aiReport')}</h3>
            </div>
            
            <div className="text-slate-700 dark:text-slate-300 transition-colors space-y-6">
              {(() => {
                let parsed;
                try {
                  parsed = typeof analysisResult === 'string' ? JSON.parse(analysisResult) : analysisResult;
                } catch (e) {
                  return (
                    <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <p>{analysisResult}</p>
                    </div>
                  );
                }

                const rawRoadmap = parsed.careerRoadmap;
                let roadmapData = [];

                if (Array.isArray(rawRoadmap)) {
                  roadmapData = rawRoadmap;
                } else if (rawRoadmap?.categories && Array.isArray(rawRoadmap.categories)) {
                  roadmapData = rawRoadmap.categories.flatMap(cat => cat.items || []);
                }

                const completedItems = roadmapData.filter(item => item.status === 'COMPLETED' || localCompletedItems.includes(item.title)).length;
                const totalItems = roadmapData.length;
                
                const progressPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

                return (
                  <>
                    <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
                      <button 
                        onClick={() => setActiveTab('general')} 
                        className={`flex items-center gap-2 pb-3 px-4 font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'general' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                      >
                        <LayoutList size={18} /> General
                      </button>
                      <button 
                        onClick={() => setActiveTab('roadmap')} 
                        className={`flex items-center gap-2 pb-3 px-4 font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'roadmap' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                      >
                        <Map size={18} /> Roadmap
                      </button>
                      {parsed.atsAnalysis && (
                        <button 
                          onClick={() => setActiveTab('ats')} 
                          className={`flex items-center gap-2 pb-3 px-4 font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'ats' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                        >
                          <Target size={18} /> ATS
                        </button>
                      )}
                      {parsed.atsAnalysis?.missingKeywords?.length > 0 && (
                        <button 
                          onClick={() => setActiveTab('keywords')} 
                          className={`flex items-center gap-2 pb-3 px-4 font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'keywords' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                        >
                          <Key size={18} /> Keywords
                        </button>
                      )}
                    </div>

                    {activeTab === 'general' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                          <h4 className="font-bold text-lg mb-2 text-slate-800 dark:text-white">Genel Değerlendirme</h4>
                          <p>{parsed.generalEvaluation || parsed.summary}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-green-50 dark:bg-green-900/10 p-6 rounded-2xl border border-green-100 dark:border-green-900/30">
                            <h4 className="font-bold text-lg mb-3 text-green-700 dark:text-green-400">Güçlü Yönler</h4>
                            <ul className="list-disc pl-5 space-y-1 text-green-700 dark:text-green-300">
                              {(parsed.strengths || parsed.matchingSkills)?.map((item, i) => <li key={i}>{item}</li>)}
                            </ul>
                          </div>
                          
                          <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-2xl border border-red-100 dark:border-red-900/30">
                            <h4 className="font-bold text-lg mb-3 text-red-700 dark:text-red-400">Gelişime Açık Yönler</h4>
                            <ul className="list-disc pl-5 space-y-1 text-red-700 dark:text-red-300">
                              {(parsed.weaknesses || parsed.missingSkills)?.map((item, i) => <li key={i}>{item}</li>)}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'roadmap' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        
                        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold text-slate-800 dark:text-white">Teknik Hazırlık Seviyesi</h4>
                            <span className="font-bold text-blue-600 dark:text-blue-400">%{progressPercentage}</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3">
                            <div 
                              className="bg-blue-600 dark:bg-blue-500 h-3 rounded-full transition-all duration-1000" 
                              style={{ width: `${progressPercentage}%` }}
                            ></div>
                          </div>
                          <p className="text-xs text-slate-500 mt-2">Toplam {totalItems} hedefin {completedItems} tanesi CV'nizde bulunuyor.</p>
                        </div>

                        <div className="space-y-4">
                          {roadmapData.length > 0 ? (
                            roadmapData.sort((a, b) => (a.priority || 1) - (b.priority || 1)).map((item, idx) => {
                              
                              const isCompleted = item.status === 'COMPLETED' || localCompletedItems.includes(item.title);

                              return (
                                <div key={idx} className={`p-5 rounded-2xl border transition-all duration-300 flex gap-4 ${
                                  isCompleted 
                                    ? 'bg-green-50/50 border-green-200 dark:bg-green-900/10 dark:border-green-900/30' 
                                    : item.status === 'PARTIAL'
                                      ? 'bg-amber-50/50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/30'
                                      : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800'
                                }`}>
                                  
                                  <div 
                                    className="mt-1 cursor-pointer hover:scale-110 transition-transform"
                                    onClick={() => toggleRoadmapItem(item.title)}
                                    title="Tamamlandı olarak işaretle"
                                  >
                                    {isCompleted ? (
                                      <CheckCircle className="text-green-500 drop-shadow-sm" size={24} />
                                    ) : item.status === 'PARTIAL' ? (
                                      <AlertCircle className="text-amber-500" size={24} />
                                    ) : (
                                      <div className="w-6 h-6 rounded-md border-2 border-slate-300 dark:border-slate-600 hover:border-blue-400 transition-colors"></div>
                                    )}
                                  </div>

                                  <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                      <h5 className={`font-bold text-lg transition-colors ${isCompleted ? 'text-green-800 dark:text-green-400' : 'text-slate-800 dark:text-white'}`}>
                                        {item.title}
                                      </h5>
                                      <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded">
                                        Adım {item.priority || 1}
                                      </span>
                                    </div>
                                    
                                    {item.reason && <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{item.reason}</p>}
                                    
                                    {!isCompleted && (
                                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-800 space-y-2 text-sm">
                                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                          <Target size={16} className="text-blue-500" />
                                          <span className="font-medium">Sonraki Adım:</span> {item.nextStep || item.description}
                                        </div>
                                        <div className="flex items-center gap-4 text-slate-500">
                                          <div className="flex items-center gap-1">
                                            <Clock size={14} />
                                            <span>Süre: {item.estimatedLearningTime || item.estimatedDuration}</span>
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <Sparkles size={14} />
                                            <span>Zorluk: {item.estimatedDifficulty || item.priority}</span>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <p className="text-center text-slate-500 py-4">Kariyer haritası bulunamadı.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === 'ats' && parsed.atsAnalysis && (
                      <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div>
                          <h4 className="font-bold text-lg mb-1 text-blue-800 dark:text-blue-300">ATS Uyumluluk Puanı</h4>
                          <p className="text-sm text-blue-600 dark:text-blue-400">Sistemlerin CV'nizi okuyabilme kapasitesi</p>
                        </div>
                        <div className="text-4xl font-extrabold text-blue-700 dark:text-blue-400 text-center">
                          {parsed.atsAnalysis.score}/100
                        </div>
                      </div>
                    )}
                    
                    {activeTab === 'keywords' && parsed.atsAnalysis?.missingKeywords?.length > 0 && (
                      <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-2xl border border-amber-100 dark:border-amber-900/30 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <h4 className="font-bold text-lg mb-3 text-amber-800 dark:text-amber-400">Eksik Anahtar Kelimeler</h4>
                        <div className="flex flex-wrap gap-2">
                          {parsed.atsAnalysis.missingKeywords.map((kw, i) => (
                            <span key={i} className="bg-amber-200 dark:bg-amber-800/50 text-amber-900 dark:text-amber-200 px-3 py-1 rounded-full text-sm font-medium">{kw}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}