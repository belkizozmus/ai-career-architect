import React from 'react';
import { FileText, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const mockAnalyses = [
  { id: 1, fileName: 'Gizem_AKKAYA_CV.pdf', role: 'Java Backend Developer', date: '19.07.2026', score: 84 },
  { id: 2, fileName: 'Gizem_AKKAYA_CV_v2.pdf', role: 'Software Engineer', date: '15.07.2026', score: 79 },
  { id: 3, fileName: 'Gizem_DataScience.pdf', role: 'Data Scientist', date: '10.07.2026', score: 81 },
];

export default function AnalysisTable() {
  const navigate = useNavigate(); 

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800">Son Analizler</h3>
        <button className="text-blue-600 text-sm font-medium hover:underline">Tümünü Gör</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <tbody>
            {mockAnalyses.map((item) => (
              <tr key={item.id} className="border-b border-gray-50 last:border-0 hover:bg-slate-50 transition-colors">
                <td className="py-4 px-2">
                  <div className="flex items-center gap-3 text-blue-600 font-medium">
                    <FileText size={18} />
                    {item.fileName}
                  </div>
                </td>
                <td className="py-4 px-2">{item.role}</td>
                <td className="py-4 px-2">{item.date}</td>
                <td className="py-4 px-2 font-semibold text-slate-800">{item.score}</td>
                <td className="py-4 px-2 text-right">
                  <button 
                    onClick={() => navigate('/rapor')}
                    className="text-slate-400 hover:text-blue-600 flex items-center justify-end gap-1 w-full font-medium transition-colors"
                  >
                    Detaylar <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}