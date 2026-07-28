import React, { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, CheckCircle, Sparkles, ShieldCheck, Target, Lightbulb, Briefcase, Award, AlertTriangle, Copy, Check, Clock, Star, BookOpen } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCvById, getAnalysisHistory } from '../services/api';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useLanguage } from '../context/LanguageContext';

const ComparisonCard = ({ item, t }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (!item.improved) return;
    navigator.clipboard.writeText(item.improved);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
      <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col">
        <span className="block text-xs font-bold text-slate-400 dark:text-slate-500 mb-3 uppercase tracking-wider">
          {t('originalText') === 'originalText' ? 'Mevcut' : t('originalText')}
        </span>
        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap flex-grow leading-relaxed">
          {item.original || 'Belirtilmemiş'}
        </p>
      </div>

      <div className="p-5 bg-blue-50/50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800/30 relative flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} /> {t('aiSuggestion') === 'aiSuggestion' ? 'AI Önerisi' : t('aiSuggestion')}
            </span>
            <button 
              onClick={handleCopy}
              className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm cursor-pointer font-medium"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? (t('copied') === 'copied' ? 'Kopyalandı' : t('copied')) : (t('copy') === 'copy' ? 'Kopyala' : t('copy'))}
            </button>
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 font-medium whitespace-pre-wrap leading-relaxed">
            {item.improved || 'Öneri bulunamadı'}
          </p>
        </div>
        {item.reason && (
          <div className="mt-5 pt-4 border-t border-blue-100 dark:border-blue-800/30">
            <p className="text-xs text-blue-600 dark:text-blue-400 italic font-medium flex items-start gap-1">
              <span>💡</span> <span>{item.reason}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default function AnalysisDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cvData, setCvData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('genel');
  const { t } = useLanguage();

  const [localCompletedItems, setLocalCompletedItems] = useState([]);

  const toggleRoadmapItem = (itemTitle) => {
    setLocalCompletedItems(prev => 
      prev.includes(itemTitle) 
        ? prev.filter(title => title !== itemTitle) 
        : [...prev, itemTitle] 
    );
  };

  useEffect(() => {
    const fetchCvDetail = async () => {
      try {
        setLoading(true);
        let data;
        if (id) {
          data = await getCvById(id);
        } else {
          const list = await getAnalysisHistory();
          if (list && list.length > 0) {
            data = list[list.length - 1];
          }
        }
        setCvData(data);
      } catch (err) {
        console.error('Gerçek analiz detayı alınamadı:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCvDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="ml-64 h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <Loader2 className="animate-spin text-blue-600 dark:text-blue-400" size={32} />
      </div>
    );
  }

  let aiResult = null;
  let isLegacyText = false;

  if (cvData?.aiAnalysis) {
    try {
      const cleanJson = cvData.aiAnalysis.replace(/```json/gi, '').replace(/```/g, '').trim();
      aiResult = JSON.parse(cleanJson);
    } catch (e) {
      isLegacyText = true;
      aiResult = cvData.aiAnalysis;
    }
  }

  let chartData = [];
  if (!isLegacyText && aiResult?.sectionScores) {
    const scores = aiResult.sectionScores;
    chartData = [
      { subject: 'İletişim', score: scores.contact || 0, fullMark: 100 },
      { subject: 'Profil Özeti', score: scores.summary || 0, fullMark: 100 },
      { subject: 'Eğitim', score: scores.education || 0, fullMark: 100 },
      { subject: 'Deneyim', score: scores.experience || 0, fullMark: 100 },
      { subject: 'Projeler', score: scores.projects || 0, fullMark: 100 },
      { subject: 'Teknik Beceriler', score: scores.technicalSkills || 0, fullMark: 100 },
      { subject: 'Sertifikalar', score: scores.certificates || 0, fullMark: 100 },
      { subject: 'Yabancı Dil', score: scores.languages || 0, fullMark: 100 },
    ];
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors font-sans p-8 ml-64 pb-20">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)} 
              className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white transition-colors">{t('reportDetailTitle')}</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm transition-colors">
                {cvData?.fileName ? `Dosya: ${cvData.fileName}` : t('aiReview')} • {cvData?.uploadDate ? new Date(cvData.uploadDate).toLocaleDateString('tr-TR') : ''}
              </p>
            </div>
          </div>
          
          {!isLegacyText && aiResult?.score && (
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 transition-colors">{t('aiScore')}</span>
              <div className="px-4 py-2 bg-blue-600 text-white rounded-xl font-extrabold text-xl shadow-md shadow-blue-200 dark:shadow-none transition-colors">
                {aiResult.score}/100
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-x-auto transition-colors">
          {[
            { id: 'genel', label: t('genEvalTab') },
            { id: 'ats', label: t('atsTab') },
            { id: 'guclu', label: t('strengthsTab') },
            { id: 'eksik', label: t('weaknessTab') },
            { id: 'oneriler', label: t('suggestionsTab') },
            { id: 'roadmap', label: t('roadmapTab') === 'roadmapTab' ? '🗺️ Gelişim Paneli' : t('roadmapTab') },
            { id: 'iyilestir', label: t('aiImproveTab') === 'aiImproveTab' ? '⭐ AI CV Geliştir' : t('aiImproveTab') }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer whitespace-nowrap ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-none' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              [ {tab.label} ]
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-8 space-y-6 transition-colors">
          
          {!aiResult ? (
            <p className="text-slate-500 dark:text-slate-400 italic text-center py-10 transition-colors">{t('noSavedAnalysis')}</p>
          ) : isLegacyText ? (
            <div className="prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 whitespace-pre-wrap transition-colors">
              {aiResult}
            </div>
          ) : (
            <>
              {activeTab === 'genel' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                  <div className="space-y-6">
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
                      <h3 className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-2 mb-3 transition-colors">
                        <CheckCircle className="text-blue-600 dark:text-blue-400" size={20} /> {t('genEvalTitle')}
                      </h3>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm transition-colors">
                        {aiResult.generalEvaluation || 'Değerlendirme bulunamadı.'}
                      </p>
                    </div>

                    <div className="bg-blue-50/50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30 transition-colors">
                      <h3 className="font-bold text-blue-800 dark:text-blue-400 text-sm flex items-center gap-2 mb-2 uppercase tracking-wider transition-colors">
                        <Briefcase size={16} /> {t('jobFit')}
                      </h3>
                      <p className="text-blue-900 dark:text-blue-100 leading-relaxed text-sm font-medium transition-colors">
                        {aiResult.jobCompatibility || 'Belirtilmemiş.'}
                      </p>
                    </div>

                    {aiResult.rewrittenSummary && aiResult.rewrittenSummary !== "Belirtilmemiş" && (
                      <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800/30 transition-colors">
                        <h3 className="font-bold text-indigo-800 dark:text-indigo-400 text-sm flex items-center gap-2 mb-3 uppercase tracking-wider transition-colors">
                          <Sparkles size={16} /> {t('aiSummarySugg')}
                        </h3>
                        <p className="text-indigo-900 dark:text-indigo-100 leading-relaxed text-sm italic font-medium transition-colors">
                          "{aiResult.rewrittenSummary}"
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex flex-col items-center justify-center h-full min-h-[400px] transition-colors">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6 text-center w-full transition-colors">{t('skillChartTitle')}</h3>
                    {chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={350}>
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ color: '#2563eb', fontWeight: 'bold' }}
                          />
                          <Radar name="Skor" dataKey="score" stroke="#2563eb" strokeWidth={2} fill="#3b82f6" fillOpacity={0.4} />
                        </RadarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-slate-400 dark:text-slate-500 text-sm italic transition-colors">{t('noChartData')}</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'ats' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-2 transition-colors">
                      <ShieldCheck className="text-emerald-600 dark:text-emerald-400" size={20} /> {t('atsScore')}
                    </h3>
                    <span className="px-4 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-extrabold text-lg rounded-xl transition-colors">
                      {aiResult.atsAnalysis?.score || 0}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-red-50/50 dark:bg-red-900/20 p-6 rounded-2xl border border-red-100 dark:border-red-800/30 transition-colors">
                      <h3 className="font-bold text-red-800 dark:text-red-400 text-sm mb-4 uppercase tracking-wider transition-colors">{t('missingKeywords')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {aiResult.atsAnalysis?.missingKeywords?.length > 0 ? (
                          aiResult.atsAnalysis.missingKeywords.map((kw, i) => (
                            <span key={i} className="px-3 py-1 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg shadow-sm transition-colors">
                              {kw}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-red-500 dark:text-red-400 italic transition-colors">{t('noMissingKeywords')}</span>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 space-y-4 transition-colors">
                      <div>
                        <h3 className="font-bold text-slate-600 dark:text-slate-400 text-sm mb-2 uppercase tracking-wider transition-colors">{t('readability')}</h3>
                        <span className="px-3 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-lg transition-colors">
                          {aiResult.atsAnalysis?.readability || 'Belirtilmemiş'}
                        </span>
                      </div>
                      
                      {aiResult.atsAnalysis?.formatIssues?.length > 0 && (
                        <div>
                          <h3 className="font-bold text-slate-600 dark:text-slate-400 text-sm mb-2 uppercase tracking-wider mt-4 transition-colors">{t('formatIssues')}</h3>
                          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300 transition-colors">
                            {aiResult.atsAnalysis.formatIssues.map((issue, i) => (
                              <li key={i}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'guclu' && (
                <div className="space-y-6">
                  <div className="bg-emerald-50/50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 transition-colors">
                    <h3 className="font-bold text-emerald-800 dark:text-emerald-400 text-sm flex items-center gap-2 mb-4 uppercase tracking-wider transition-colors">
                      <Award size={16} /> {t('coreStrengths')}
                    </h3>
                    <ul className="list-disc pl-5 space-y-2 text-sm text-emerald-900 dark:text-emerald-100 font-medium transition-colors">
                      {aiResult.strengths?.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
                      <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-4 uppercase tracking-wider transition-colors">{t('techSkills')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {aiResult.technicalSkills?.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
                      <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-4 uppercase tracking-wider transition-colors">{t('softSkills')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {aiResult.softSkills?.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'eksik' && (
                <div className="space-y-6">
                  <div className="bg-orange-50/50 dark:bg-orange-900/20 p-6 rounded-2xl border border-orange-100 dark:border-orange-800/30 transition-colors">
                    <h3 className="font-bold text-orange-800 dark:text-orange-400 text-sm flex items-center gap-2 mb-4 uppercase tracking-wider transition-colors">
                      <AlertTriangle size={16} /> {t('needsImprovement')}
                    </h3>
                    <ul className="list-disc pl-5 space-y-2 text-sm text-orange-900 dark:text-orange-100 font-medium transition-colors">
                      {aiResult.weaknesses?.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50 transition-colors">
                    <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-4 uppercase tracking-wider transition-colors">{t('recommendedTechs')}</h3>
                    <div className="flex flex-wrap gap-2">
                      {aiResult.missingTechnologies?.length > 0 ? (
                        aiResult.missingTechnologies.map((tech, i) => (
                          <span key={i} className="px-3 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors">
                            + {tech}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-slate-500 dark:text-slate-400 italic transition-colors">{t('noMissingTechs')}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'oneriler' && (
                <div className="bg-purple-50/50 dark:bg-purple-900/20 p-6 rounded-2xl border border-purple-100 dark:border-purple-800/30 h-full transition-colors">
                  <h3 className="font-bold text-purple-800 dark:text-purple-400 text-sm flex items-center gap-2 mb-5 uppercase tracking-wider transition-colors">
                    <Lightbulb size={16} /> {t('careerSuggestions')}
                  </h3>
                  <ul className="space-y-4">
                    {aiResult.careerSuggestions?.map((suggestion, i) => (
                      <li key={i} className="flex gap-3 items-start">
                        <div className="min-w-6 min-h-6 w-6 h-6 rounded-full bg-purple-200 dark:bg-purple-900/50 text-purple-700 dark:text-purple-400 flex items-center justify-center text-xs font-bold mt-0.5 transition-colors">
                          {i + 1}
                        </div>
                        <p className="text-sm text-purple-900 dark:text-purple-100 leading-relaxed font-medium transition-colors">
                          {suggestion}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'roadmap' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {(() => {
                    const roadmapData = aiResult.careerRoadmap;
                    
                    if (!roadmapData || !roadmapData.categories || roadmapData.categories.length === 0) {
                      return (
                        <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                          <p className="text-slate-500 dark:text-slate-400 font-medium">Bu analizde kaydedilmiş bir gelişim paneli bulunmuyor.</p>
                          <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">Lütfen bu yeni özellik için bir CV analizi daha başlatın.</p>
                        </div>
                      );
                    }
                    let completedItemsCount = 0;
                    let totalItemsCount = 0;
                    roadmapData.categories.forEach(cat => {
                      cat.items?.forEach(item => {
                        totalItemsCount++;
                        if (item.status === 'COMPLETED' || localCompletedItems.includes(item.title)) {
                          completedItemsCount++;
                        }
                      });
                    });
                    const displayProgress = totalItemsCount > 0 ? Math.round((completedItemsCount / totalItemsCount) * 100) : (roadmapData.progressEstimate || 0);

                    const renderStars = (priority) => {
                      const level = priority === 'HIGH' ? 3 : priority === 'MEDIUM' ? 2 : 1;
                      return (
                        <div className="flex gap-0.5">
                          {[1, 2, 3].map((star) => (
                            <Star key={star} size={14} className={star <= level ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-700"} />
                          ))}
                        </div>
                      );
                    };

                    return (
                      <>
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 md:p-8 text-white shadow-lg">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div>
                              <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
                                {roadmapData.currentLevel || 'Belirtilmemiş'} • {roadmapData.profession || 'Belirtilmemiş'}
                              </span>
                              <h3 className="text-2xl font-bold mb-2">Kariyer Gelişim Hedefi</h3>
                              <p className="text-blue-100 max-w-2xl text-sm leading-relaxed">
                                {roadmapData.overallGoal || 'Hedef belirtilmemiş.'}
                              </p>
                            </div>
                            
                            {roadmapData.progressEstimate !== undefined && (
                              <div className="bg-white/10 p-4 rounded-2xl border border-white/20 min-w-[140px] text-center shrink-0">
                                <p className="text-blue-100 text-xs font-semibold mb-1 uppercase">Genel İlerleme</p>
                                <p className="text-4xl font-extrabold">% {displayProgress}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-10">
                          {roadmapData.categories.map((category, catIdx) => (
                            <div key={catIdx} className="space-y-4">
                              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                                <h4 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                  <BookOpen className="text-blue-600 dark:text-blue-400" size={24} /> 
                                  {category.title}
                                </h4>
                                {category.description && (
                                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{category.description}</p>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {category.items?.map((item, itemIdx) => {
                                  const isCompleted = item.status === 'COMPLETED' || localCompletedItems.includes(item.title);

                                  return (
                                    <div key={itemIdx} className={`bg-white dark:bg-slate-900 border ${isCompleted ? 'border-emerald-400 dark:border-emerald-600 shadow-emerald-100 dark:shadow-emerald-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'} rounded-2xl p-5 transition-all shadow-sm hover:shadow-md flex flex-col h-full`}>
                                      <div className="flex justify-between items-start mb-3 gap-2">
                                        <h5 className="font-bold text-slate-800 dark:text-white text-lg leading-tight">{item.title}</h5>
                                        <div className="shrink-0 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 rounded-md border border-slate-100 dark:border-slate-700 flex flex-col items-center">
                                          <span className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Öncelik</span>
                                          {renderStars(item.priority)}
                                        </div>
                                      </div>
                                      
                                      <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 flex-grow">{item.description}</p>
                                      
                                      <div className="bg-blue-50/50 dark:bg-blue-900/10 p-3 rounded-xl border border-blue-100/50 dark:border-blue-800/30 mb-4">
                                        <p className="text-xs font-semibold text-blue-800 dark:text-blue-400 mb-1 flex items-center gap-1">
                                          <Lightbulb size={12} /> Neden Önerildi?
                                        </p>
                                        <p className="text-xs text-slate-700 dark:text-slate-300">{item.reason}</p>
                                      </div>
                                      
                                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-sm font-medium">
                                          <Clock size={16} />
                                          <span>{item.estimatedDuration}</span>
                                        </div>
                                        
                                        <button 
                                          onClick={() => toggleRoadmapItem(item.title)}
                                          className={`flex items-center gap-1.5 text-xs font-bold transition-colors px-3 py-1.5 rounded-lg border cursor-pointer ${
                                            isCompleted
                                              ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800/50'
                                              : 'text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 bg-slate-50 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-900/30 border-slate-200 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-800/50'
                                          }`}
                                        >
                                          {isCompleted ? (
                                            <CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" />
                                          ) : (
                                            <div className="w-3.5 h-3.5 rounded border border-current flex items-center justify-center"></div>
                                          )}
                                          {isCompleted ? 'Tamamlandı' : 'Tamamla'}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {activeTab === 'iyilestir' && (
                <div className="space-y-8">
                  <div className="flex items-center gap-4 mb-8 bg-blue-50/50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                    <div className="bg-blue-100 dark:bg-blue-900/40 p-3 rounded-xl text-blue-600 dark:text-blue-400 shadow-inner">
                      <Sparkles size={28} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">
                        {t('aiImproveTab') === 'aiImproveTab' ? 'AI CV Geliştirme' : t('aiImproveTab')}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Yapay zekanın CV'nizdeki cümleleri kurumsal, etken çatılı ve ATS uyumlu hale getirdiği versiyonları inceleyin ve tek tıkla kopyalayın.
                      </p>
                    </div>
                  </div>

                  {!aiResult.improvedSections ? (
                    <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                      <p className="text-slate-500 dark:text-slate-400 font-medium">Bu analiz eski bir sürüme ait olduğu için AI iyileştirme verisi bulunmuyor.</p>
                      <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">Yeni özellikler için yeni bir CV analizi başlatın.</p>
                    </div>
                  ) : (
                    <div className="space-y-10">
                      
                      {aiResult.improvedSections.summary?.original && (
                        <div className="space-y-4">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
                            {t('sectionSummary') === 'sectionSummary' ? 'Profil Özeti' : t('sectionSummary')}
                          </h4>
                          <ComparisonCard item={aiResult.improvedSections.summary} t={t} />
                        </div>
                      )}

                      {aiResult.improvedSections.experience?.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3 mt-4">
                            {t('sectionExperience') === 'sectionExperience' ? 'İş Deneyimi' : t('sectionExperience')}
                          </h4>
                          {aiResult.improvedSections.experience.map((exp, idx) => (
                            <ComparisonCard key={idx} item={exp} t={t} />
                          ))}
                        </div>
                      )}

                      {aiResult.improvedSections.education?.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3 mt-4">
                            {t('sectionEducation') === 'sectionEducation' ? 'Eğitim' : t('sectionEducation')}
                          </h4>
                          {aiResult.improvedSections.education.map((edu, idx) => (
                            <ComparisonCard key={idx} item={edu} t={t} />
                          ))}
                        </div>
                      )}

                      {aiResult.improvedSections.projects?.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3 mt-4">
                            {t('sectionProjects') === 'sectionProjects' ? 'Projeler' : t('sectionProjects')}
                          </h4>
                          {aiResult.improvedSections.projects.map((proj, idx) => (
                            <ComparisonCard key={idx} item={proj} t={t} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}