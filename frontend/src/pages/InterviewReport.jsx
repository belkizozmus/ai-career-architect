import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getInterviewReport } from '../services/api';
import { Loader2, ArrowLeft, Trophy, CheckCircle, AlertTriangle, MessageSquare, BrainCircuit, Sparkles } from 'lucide-react';

export default function InterviewReport() {
  const location = useLocation();
  const navigate = useNavigate();
  const { sessionId } = location.state || {};

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      navigate(-1);
      return;
    }

    const fetchReport = async () => {
      try {
        const data = await getInterviewReport(sessionId);
        const parsedReport = typeof data === 'string' ? JSON.parse(data) : data;
        setReport(parsedReport);
      } catch (error) {
        console.error("Rapor alınamadı:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [sessionId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center ml-64">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
        <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300">Mülakat Sonucunuz Hazırlanıyor...</h2>
        <p className="text-slate-500">Yapay zeka uzmanımız yanıtlarınızı analiz ediyor.</p>
      </div>
    );
  }

  if (!report) return null;

  const score = report.generalScore || report.score || report.overallScore || 0;
  const scoreReason = report.scoreReason || "";
  const evaluation = report.hrComment || report.generalEvaluation || report.summary || "Değerlendirme metni bulunamadı.";
  const strengths = report.strengths || report.positivePoints || [];
  const weaknesses = report.areasForImprovement || report.weaknesses || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors font-sans p-8 ml-64 pb-20">
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        <div className="flex items-center justify-between">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <ArrowLeft size={16} /> Geri Dön
          </button>

          <button 
            onClick={() => navigate('/mulakat', { state: { existingSessionId: sessionId } })}
            className="bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm"
          >
            <MessageSquare size={18} />
            Mülakat Kaydını Oku
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
    
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-center relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center justify-center">
              <Trophy className="text-yellow-400 mb-4" size={48} />
              <h2 className="text-xl font-semibold text-blue-100 mb-2">Mülakat Başarı Puanınız</h2>
              <div className="text-7xl font-black text-white flex items-baseline">
                {score}<span className="text-4xl text-blue-300 ml-1">/100</span>
              </div>
            </div>
            <Sparkles className="absolute top-10 right-10 text-white opacity-20" size={100} />
            <BrainCircuit className="absolute bottom-[-20px] left-[-20px] text-white opacity-10" size={150} />
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-center relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center justify-center">
              <Trophy className="text-yellow-400 mb-4" size={48} />
              <h2 className="text-xl font-semibold text-blue-100 mb-2">Mülakat Başarı Puanınız</h2>
              <div className="text-7xl font-black text-white flex items-baseline">
                {score}<span className="text-4xl text-blue-300 ml-1">/100</span>
              </div>
              
              {scoreReason && (
                <p className="mt-4 text-blue-100 text-sm max-w-xl bg-blue-800/40 px-4 py-2.5 rounded-xl border border-blue-400/20 leading-relaxed">
                  💡 <span className="font-semibold">Neden Bu Puan?</span> {scoreReason}
                </p>
              )}
            </div>
          </div>

          <div className="p-8 space-y-8">

            <div>
              <h3 className="font-bold text-slate-800 dark:text-white text-xl mb-4 flex items-center gap-2">
                <BrainCircuit className="text-purple-500" /> Genel Değerlendirme
              </h3>
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  {evaluation}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      
              <div>
                <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-lg mb-4 flex items-center gap-2">
                  <CheckCircle size={20} /> Öne Çıkan Güçlü Yönleriniz
                </h3>
                <ul className="space-y-3">
                  {strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                      <div className="mt-0.5 text-emerald-500"><CheckCircle size={16} /></div>
                      <span className="text-emerald-900 dark:text-emerald-200 text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-amber-700 dark:text-amber-400 text-lg mb-4 flex items-center gap-2">
                  <AlertTriangle size={20} /> Gelişim Alanları
                </h3>
                <ul className="space-y-3">
                  {weaknesses.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/10 p-4 rounded-xl border border-amber-100 dark:border-amber-900/30">
                      <div className="mt-0.5 text-amber-500"><AlertTriangle size={16} /></div>
                      <span className="text-amber-900 dark:text-amber-200 text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}