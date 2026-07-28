import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, ShieldCheck, Zap, Sliders, FileText, BarChart3, TrendingUp, ArrowRight } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 overflow-x-hidden">
      
      <header className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <span className="text-white font-bold text-lg">AI</span>
          </div>
          <span className="text-xl font-bold text-slate-900">AI Career Architect</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/giris')}
            className="px-5 py-2.5 text-slate-600 hover:text-blue-600 font-medium transition-colors"
          >
            Giriş Yap
          </button>
          <button 
            onClick={() => navigate('/kayit')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-blue-200"
          >
            Kayıt Ol
          </button>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-8 pt-12 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        <div className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-bold tracking-wide uppercase border border-blue-100">
            ✨ AI DESTEKLİ KARİYER PLATFORMU
          </div>
          
          <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight">
            CV'nizi Yapay Zekâ ile <span className="text-blue-600">Geleceğinize Yön Verin.</span>
          </h1>
          
          <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
            AI Career Architect, CV'nizi analiz eder, eksiklerinizi gösterir, ATS puanınızı hesaplar ve iş ilanlarına uygunluğunuzu ölçerek kariyer yolculuğunuzda size rehberlik eder.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button 
              onClick={() => navigate('/kayit')}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-3 text-base"
            >
              <UploadCloud size={20} /> CV Analiz Et <ArrowRight size={18} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-1"><ShieldCheck size={20} /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-800">Güvenli</h4>
                <p className="text-xs text-slate-500 mt-0.5">Verileriniz 256-bit SSL ile korunur.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-1"><Zap size={20} /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-800">Hızlı Analiz</h4>
                <p className="text-xs text-slate-500 mt-0.5">Yapay zekâ ile saniyeler içinde analiz.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-1"><Sliders size={20} /></div>
              <div>
                <h4 className="font-bold text-sm text-slate-800">Kişiselleştirilmiş</h4>
                <p className="text-xs text-slate-500 mt-0.5">Size özel öneriler ve gelişim planı.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 relative transform lg:rotate-1 hover:rotate-0 transition-transform duration-300">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              </div>
              <span className="text-xs font-semibold text-slate-400">Dashboard Önizleme</span>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-xs text-slate-500 font-medium">Genel CV Skoru</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-bold text-green-500">84</span>
                  <span className="text-xs text-slate-400">/100</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl text-xs font-medium">
                  <span className="flex items-center gap-2 text-blue-600"><FileText size={14} /> Belkiz_Ozmus_CV.pdf</span>
                  <span className="text-slate-800 font-bold">84 Puan</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl text-xs font-medium">
                  <span className="flex items-center gap-2 text-blue-600"><FileText size={14} /> Software_Engineer_CV.pdf</span>
                  <span className="text-slate-800 font-bold">79 Puan</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      <section className="bg-white py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 text-center hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-6">
              <FileText size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">AI CV Analizi</h3>
            <p className="text-sm text-slate-600">CV'nizin güçlü ve eksik yönlerini yapay zekâ ile analiz edin.</p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 text-center hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-6">
              <BarChart3 size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">ATS Analizi</h3>
            <p className="text-sm text-slate-600">ATS uyumluluğunu ölçün ve puanınızı öğrenin.</p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 text-center hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-6">
              <TrendingUp size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Kariyer Önerileri</h3>
            <p className="text-sm text-slate-600">Size özel gelişim önerileri ve kariyer yol haritası alın.</p>
          </div>
        </div>
      </section>

    </div>
  );
}