import React, { useState, useEffect } from 'react';
import { Target, Loader2, Sparkles, FileText, ArrowRight, Clock, ChevronLeft, CheckCircle, Square, CheckSquare, AlertCircle, Bot, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAnalysisHistory, matchJobWithCv, getJobMatchHistory, getJobMatchById, deleteJobMatch } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function JobMatch() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('new'); 
  
  const [cvList, setCvList] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [selectedCv, setSelectedCv] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  
  const [checkedItems, setCheckedItems] = useState(new Set());
  
  const { t } = useLanguage();

  useEffect(() => {
    const fetchCvs = async () => {
      try {
        const cvs = await getAnalysisHistory();
        setCvList(cvs || []);
        if (cvs && cvs.length > 0) setSelectedCv(cvs[cvs.length - 1].id);
      } catch (err) {
        console.error('CV listesi alınamadı:', err);
      }
    };
    fetchCvs();
  }, []);

  const fetchPastMatches = async () => {
    setHistoryLoading(true);
    try {
      const data = await getJobMatchHistory();
      setHistoryList(data || []);
    } catch (err) {
      console.error('Geçmiş eşleşmeler alınamadı:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setMatchResult(null);
    setCheckedItems(new Set()); 
    if (tab === 'history') fetchPastMatches();
  };

  const handleAnalyze = async () => {
    if (!jobDescription || !selectedCv) return;
    setLoading(true);
    try {
      const response = await matchJobWithCv(selectedCv, jobDescription);
      setMatchResult(response);
      setCheckedItems(new Set()); 
    } catch (error) {
      alert("Analiz sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const loadPastAnalysis = async (id) => {
    setLoading(true);
    try {
      const response = await getJobMatchById(id);
      if (response) {
        setMatchResult(response);
      }
    } catch (error) {
      console.error("Kayıtlı analiz verisi alınırken hata:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMatch = async (e, id) => {
    e.stopPropagation();
    
    if (window.confirm("Bu analizi silmek istediğinize emin misiniz? CV'niz silinmeyecektir.")) {
      try {
        await deleteJobMatch(id);
        setHistoryList(prevList => prevList.filter(item => item.id !== id));
      } catch (error) {
        alert("Analiz silinirken bir hata oluştu.");
      }
    }
  };

  const toggleItem = (idx) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(idx)) {
      newChecked.delete(idx);
    } else {
      newChecked.add(idx);
    }
    setCheckedItems(newChecked);
  };

  const translateDifficulty = (diff) => {
    const map = { EASY: 'Kolay', MEDIUM: 'Orta', HARD: 'Zor' };
    return map[diff] || diff;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors font-sans p-8 ml-64 pb-20">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Target className="text-blue-600" size={32} /> {t('jobMatchTitle')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 mb-6">{t('jobMatchDesc')}</p>
          
          {!matchResult && (
            <div className="flex gap-6 border-b border-slate-200 dark:border-slate-800">
              <button 
                onClick={() => handleTabChange('new')}
                className={`pb-3 font-semibold text-sm transition-all ${activeTab === 'new' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                {t('newComparison')}
              </button>
              <button 
                onClick={() => handleTabChange('history')}
                className={`pb-3 font-semibold text-sm transition-all ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              >
                {t('pastAnalyses')}
              </button>
            </div>
          )}
        </div>

        {!matchResult && activeTab === 'new' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 space-y-6 transition-colors">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-2">
                <FileText size={18} className="text-slate-400" /> {t('selectCvToAnalyze')}
              </label>
              <select 
                value={selectedCv}
                onChange={(e) => setSelectedCv(e.target.value)}
                className="w-full p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-slate-700 dark:text-slate-200"
              >
                <option value="" disabled>{t('selectCvPlaceholder')}</option>
                {cvList.map(cv => (
                  <option key={cv.id} value={cv.id}>{cv.fileName} ({new Date(cv.uploadDate).toLocaleDateString('tr-TR')})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-2">
                <Target size={18} className="text-slate-400" /> {t('jobDetails')}
              </label>
              <textarea 
                rows="8"
                className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 text-sm dark:text-slate-200"
                placeholder={t('jobDetailsPlaceholder')}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              ></textarea>
            </div>
            <div className="flex justify-end pt-2">
              <button 
                onClick={handleAnalyze}
                disabled={!jobDescription || !selectedCv || loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-md shadow-blue-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={18}/> : <Sparkles size={18}/>}
                {loading ? t('analyzing') : t('startMatchAnalysis')}
              </button>
            </div>
          </div>
        )}

        {!matchResult && activeTab === 'history' && (
          <div className="space-y-4">
            {historyLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
            ) : historyList.length === 0 ? (
              <p className="text-center text-slate-500 py-10 italic">{t('noPastMatch')}</p>
            ) : (
              <div className="grid gap-4">
                {historyList.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => loadPastAnalysis(item.id)} 
                    className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:border-blue-500 dark:hover:border-blue-500 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm group"
                  >
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-base">
                        <FileText size={18} className="text-blue-500"/> {item.cvFileName}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-1">{item.jobSnippet}</p>
                      <span className="text-xs text-slate-400 mt-3 flex items-center gap-1 font-medium">
                        <Clock size={14}/> {new Date(item.analysisDate).toLocaleDateString('tr-TR')} - {new Date(item.analysisDate).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-end">
               
                      <div className="text-center bg-slate-50 dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 min-w-[90px]">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">UYUM</span>
                        <span className={`text-xl font-black ${item.matchScore >= 70 ? 'text-emerald-600 dark:text-emerald-400' : item.matchScore >= 40 ? 'text-orange-500 dark:text-orange-400' : 'text-red-500 dark:text-red-400'}`}>
                          {item.matchScore}%
                        </span>
                      </div>

                      <div 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.interviewStatus === 'COMPLETED') {
                            navigate('/mulakat-rapor', { state: { sessionId: item.sessionId } });
                          } else if (item.interviewStatus === 'IN_PROGRESS') {
                            navigate('/mulakat', { 
                              state: { 
                                cvId: item.cvId, 
                                jobMatchId: item.id, 
                                existingSessionId: item.sessionId 
                              } 
                            });
                          } else {
                            navigate('/mulakat', { state: { cvId: item.cvId, jobMatchId: item.id } });
                          }
                        }}
                        className={`flex items-center gap-4 px-5 py-2.5 rounded-xl border transition-all cursor-pointer ${
                          item.interviewStatus === 'COMPLETED'
                            ? 'bg-purple-50/60 dark:bg-purple-950/20 hover:bg-purple-100/60 border-purple-100'
                            : item.interviewStatus === 'IN_PROGRESS'
                            ? 'bg-amber-50/60 dark:bg-amber-950/20 hover:bg-amber-100/60 border-amber-200'
                            : 'bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 border-slate-200'
                        }`}
                        title={item.interviewStatus === 'COMPLETED' ? "Raporu Gör" : item.interviewStatus === 'IN_PROGRESS' ? "Mülakata Devam Et" : "Mülakatı Başlat"}
                      >
                        <div className="flex items-center gap-2">
                          <Bot size={20} className={
                            item.interviewStatus === 'COMPLETED' ? "text-purple-600" : 
                            item.interviewStatus === 'IN_PROGRESS' ? "text-amber-500" : "text-slate-400"
                          } />
                          <div>
                            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">Mülakat Analizi</span>
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              {item.interviewStatus === 'COMPLETED' ? 'BAŞARI' : item.interviewStatus === 'IN_PROGRESS' ? 'DURUM' : 'İŞLEM'}
                            </span>
                          </div>
                        </div>
                        <div className="text-right w-24">
                          <span className={`text-sm md:text-base font-black ${
                            item.interviewStatus === 'COMPLETED' ? 'text-purple-600' : 
                            item.interviewStatus === 'IN_PROGRESS' ? 'text-amber-500 text-xs' : 'text-slate-400 text-xs'
                          }`}>
                            {item.interviewStatus === 'COMPLETED' ? `${item.interviewScore || 100}%` : 
                             item.interviewStatus === 'IN_PROGRESS' ? 'Devam Et 🔄' : 'Başlat ➔'}
                          </span>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => handleDeleteMatch(e, item.id)}
                        className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 ml-1"
                        title="Analizi Sil"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {matchResult && !loading && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between">
              <button 
                onClick={() => setMatchResult(null)}
                className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 w-fit cursor-pointer"
              >
                <ChevronLeft size={16} /> {t('goBack')}
              </button>

              <button 
                onClick={() => {
                  const currentCvId = selectedCv || matchResult.cvId;
                  
                  if (!currentCvId || !matchResult.id) {
                    alert("⚠️ Mülakat başlatılamıyor: CV ID eksik! Lütfen 'Yeni Karşılaştırma' sekmesinden CV'nizi seçerek yeni bir analiz başlatın.");
                    return;
                  }

                  navigate('/mulakat', { 
                    state: { 
                      cvId: currentCvId, 
                      jobMatchId: matchResult.id 
                    } 
                  });
                }}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-200 dark:shadow-none cursor-pointer"
              >
                <Bot size={20} />
                <span>AI Mülakatı Başlat</span>
                <Sparkles size={16} className="text-purple-200" />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
              <div className="bg-slate-900 dark:bg-slate-950 p-10 text-center relative overflow-hidden border-b border-slate-800">
                <div className="relative z-10 flex flex-col items-center justify-center">
                  <h2 className="text-xl font-semibold text-slate-300 mb-2">{t('compatibility')}</h2>
                  <div className="text-7xl font-black text-white flex items-baseline">
                    {matchResult.matchScore}<span className="text-4xl text-blue-400 ml-1">%</span>
                  </div>
                </div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-blue-500 opacity-20 rounded-full blur-3xl"></div>
              </div>

              <div className="p-8 space-y-8">
                
                {matchResult.scoreBreakdown && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/50">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-4">📊 Skor Dağılımı</h3>
                    <div className="space-y-2">
                      {Object.entries(matchResult.scoreBreakdown).map(([key, val], i) => {
                        const labels = {
                          yetkinlikler: 'Yetkinlikler',
                          deneyim: 'Deneyim',
                          egitim: 'Eğitim',
                          dil: 'Dil',
                          eksikBeceriler: 'Eksik Beceriler'
                        };
                        return (
                          <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-slate-200/60 dark:border-slate-700/60 last:border-0">
                            <span className="text-slate-600 dark:text-slate-400 font-medium">
                              {labels[key] || key}
                            </span>
                            <span className="font-bold text-slate-800 dark:text-white">
                              {val.earned} / {val.max}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-4">🟢 {t('matchingSkills')}</h3>
                    <div className="flex flex-wrap gap-2">
                      {matchResult.matchingSkills?.map((skill, i) => (
                        <span key={i} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold text-sm rounded-xl border border-emerald-100 dark:border-emerald-800/50">{skill}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-4">🔴 {t('missingSkills')}</h3>
                    <div className="flex flex-wrap gap-2">
                      {matchResult.missingSkills?.map((skill, i) => (
                        <span key={i} className="px-4 py-2 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-bold text-sm rounded-xl border border-red-100 dark:border-red-800/50">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-2">📄 {t('experience')}</h3>
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50"><p className="text-slate-700 dark:text-slate-300 font-medium">{matchResult.experienceMatch}</p></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-2">🎓 {t('education')}</h3>
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50"><p className="text-slate-700 dark:text-slate-300 font-medium">{matchResult.educationMatch}</p></div>
                  </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-3">🤖 {t('aiEvaluation')}</h3>
                  <div className="bg-blue-50/50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                    <p className="text-blue-900 dark:text-blue-100 leading-relaxed font-medium">{matchResult.summary}</p>
                  </div>
                </div>

                {matchResult.careerRoadmap && matchResult.careerRoadmap.length > 0 && (() => {
                  
                  const totalItems = matchResult.careerRoadmap.length;
                  const backendCompletedCount = matchResult.careerRoadmap.filter(i => i.status === 'COMPLETED').length;
                  const userCheckedCount = checkedItems.size;
                  const totalCompleted = backendCompletedCount + userCheckedCount;
                  const progressPercentage = Math.round((totalCompleted / totalItems) * 100);

                  return (
                    <div className="pt-4">
                      <hr className="border-slate-100 dark:border-slate-800 mb-8" />
                      
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
                        <div>
                          <h3 className="font-bold text-slate-800 dark:text-white text-2xl mb-2 flex items-center gap-2">
                            <Target className="text-blue-600 dark:text-blue-400" size={24} /> 
                            Bu İlan İçin Aksiyon Planı
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Bu iş ilanındaki gereksinimlere göre mevcut durumunuz ve eksikleriniz.
                          </p>
                        </div>
                        
                        <div className="w-full md:w-64 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                          <div className="flex justify-between items-end mb-2">
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">İlerleme</span>
                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{totalCompleted}/{totalItems} Tamamlandı</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                            <div 
                              className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                              style={{ width: `${progressPercentage}%` }}
                            ></div>
                          </div>
                          <p className="text-right text-xs font-bold text-slate-400 mt-1.5">% {progressPercentage}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-5">
                        {matchResult.careerRoadmap
                          .sort((a, b) => a.priority - b.priority)
                          .map((item, idx) => {
                            
                            const isBackendCompleted = item.status === 'COMPLETED';
                            const isUserCompleted = checkedItems.has(idx);
                            const isDone = isBackendCompleted || isUserCompleted;

                            return (
                              <div 
                                key={idx} 
                                className={`p-6 rounded-2xl border transition-all duration-300 shadow-sm hover:shadow-md ${
                                  isDone
                                    ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-900/30 opacity-80'
                                    : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                                }`}
                              >
                                <div className="flex gap-4">
                                  <button 
                                    disabled={isBackendCompleted}
                                    onClick={() => toggleItem(idx)}
                                    className={`mt-1 shrink-0 transition-transform hover:scale-110 active:scale-95 ${isBackendCompleted ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                  >
                                    {isDone ? (
                                      <CheckSquare className="text-emerald-500 drop-shadow-sm" size={28} />
                                    ) : (
                                      <Square className="text-slate-300 dark:text-slate-600 hover:text-blue-400 transition-colors" size={28} />
                                    )}
                                  </button>
                                  
                                  <div className="flex-1">
                                    <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                                      <h5 className={`font-bold text-lg ${isDone ? 'text-emerald-800 dark:text-emerald-400 line-through' : 'text-slate-800 dark:text-white'}`}>
                                        {item.title}
                                      </h5>
                                      
                                      <div className="flex items-center gap-2">
                                        {item.status === 'COMPLETED' && <span className="flex items-center gap-1 text-[11px] font-extrabold px-2 py-1 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 uppercase">🟢 Mevcut</span>}
                                        {item.status === 'PARTIAL' && <span className="flex items-center gap-1 text-[11px] font-extrabold px-2 py-1 rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 uppercase">🟡 Kısmen Var</span>}
                                        {item.status === 'MISSING' && <span className="flex items-center gap-1 text-[11px] font-extrabold px-2 py-1 rounded bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 uppercase">🔴 Eksik</span>}
                                        
                                        {!isDone && (
                                          <span className={`text-[11px] font-extrabold px-2 py-1 rounded uppercase flex items-center gap-1 ${
                                            item.priority === 1 ? 'bg-red-50 text-red-600 border border-red-100 dark:bg-red-900/20 dark:border-red-800/50' : 
                                            item.priority === 2 ? 'bg-orange-50 text-orange-600 border border-orange-100 dark:bg-orange-900/20 dark:border-orange-800/50' : 
                                            'bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-800/50'
                                          }`}>
                                            #{item.priority} {item.priority === 1 ? 'Kritik' : item.priority === 2 ? 'Yüksek' : 'Öncelikli'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    
                                    <div className="mb-4">
                                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                        <AlertCircle size={14} /> Neden Önemli?
                                      </span>
                                      <p className={`text-sm ${isDone ? 'text-emerald-700/80 dark:text-emerald-400/80' : 'text-slate-600 dark:text-slate-300'}`}>
                                        {item.reason}
                                      </p>
                                    </div>
                                    
                                    {!isDone && item.nextStep && (
                                      <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-800/30 space-y-4">
                                        <div>
                                          <span className="text-xs font-bold text-blue-800 dark:text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                            <ArrowRight size={14} /> Yapılacak İlk Adım
                                          </span>
                                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                            {item.nextStep}
                                          </p>
                                        </div>
                                        
                                        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-blue-100/50 dark:border-blue-800/30">
                                          {item.estimatedLearningTime && (
                                            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                              <Clock size={14} className="text-blue-500" />
                                              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{item.estimatedLearningTime}</span>
                                            </div>
                                          )}
                                          {item.estimatedDifficulty && (
                                            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                              <Sparkles size={14} className="text-amber-500" />
                                              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Zorluk: {translateDifficulty(item.estimatedDifficulty)}</span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  );
                })()}
                
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}