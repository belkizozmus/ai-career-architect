import React, { useState } from 'react';
import { UploadCloud, FileText, File, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { analyzeCv } from '../services/api';

export default function UploadBox() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleStartAnalysis = async () => {
    if (!selectedFile) {
      alert('Lütfen önce bir CV dosyası seçin!');
      return;
    }

    try {
      setLoading(true);
      const result = await analyzeCv(selectedFile);
      
      setLoading(false);
      navigate('/rapor', { state: { analysisResult: result } });
    } catch (error) {
      console.error('Analiz hatası:', error);
      alert('CV analiz edilirken bir hata oluştu. Lütfen Java Spring Boot backend projenizin açık olduğundan ve CORS ayarlarının yapıldığından emin olun.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center h-full">
      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
        <UploadCloud size={32} />
      </div>
      
      <h3 className="text-lg font-semibold text-slate-800 mb-1">
        {selectedFile ? selectedFile.name : 'Dosyayı buraya sürükle ve bırak'}
      </h3>
      <p className="text-slate-500 text-sm mb-5">veya</p>
      
      <input 
        type="file" 
        id="cvInput" 
        className="hidden" 
        accept=".pdf,.docx" 
        onChange={handleFileChange} 
      />
      
      <label 
        htmlFor="cvInput" 
        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-lg font-medium transition-all mb-8 shadow-sm cursor-pointer"
      >
        Dosya Seç
      </label>
      
      <div className="w-full border-t border-gray-100 pt-6">
        <p className="text-sm font-medium text-slate-500 mb-4">Desteklenen Formatlar</p>
        <div className="flex justify-center gap-4 mb-8">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
            <FileText size={16} /> PDF
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium border border-blue-100">
            <File size={16} /> DOCX
          </div>
        </div>
        
        <button 
          onClick={handleStartAnalysis}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-medium transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} /> Yapay Zekâ Analiz Ediyor...
            </>
          ) : (
            'Analizi Başlat'
          )}
        </button>
      </div>
    </div>
  );
}