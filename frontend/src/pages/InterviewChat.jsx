import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Sparkles, User, Bot, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { startInterview, sendInterviewReply, getInterviewMessages } from '../services/api';

export default function InterviewChat() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cvId, jobMatchId, existingSessionId } = location.state || {}; 
  const [sessionId, setSessionId] = useState(existingSessionId || null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const initOrLoadInterview = async () => {
      console.log("Location State:", location.state);
      try {
        setLoading(true);
        
        if (existingSessionId) {
          const pastMessages = await getInterviewMessages(existingSessionId);
          setMessages(pastMessages);
          
          const hasSystemMessage = pastMessages.some(m => m.role === 'SYSTEM');
          if (hasSystemMessage) {
            setIsCompleted(true);
            setIsReadOnly(true);
          } else {
            setIsReadOnly(false);
          }
        } else {
          if (!cvId || !jobMatchId) {
            console.error("Eksik veri:", { cvId, jobMatchId, state: location.state });
            alert("Mülakat başlatılamadı. Analiz bilgisi bulunamadı.");
            navigate("/job-match");
            return;
          }

          const session = await startInterview(cvId, jobMatchId);
          setSessionId(session.id);
          const initialMessages = await getInterviewMessages(session.id);
          setMessages(initialMessages);
        }
      } catch (err) {
        console.error('Mülakat başlatılamadı/yüklendi:', err);
      } finally {
        setLoading(false);
      }
    };

    initOrLoadInterview();
  }, [cvId, jobMatchId, existingSessionId, navigate]); 

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading || isCompleted || isReadOnly) return;

    const userText = inputMessage;
    setInputMessage('');

    setMessages(prev => [...prev, { role: 'USER', content: userText }]);
    setLoading(true);

    try {
      const responseMessage = await sendInterviewReply(sessionId, userText);
      
      setMessages(prev => [...prev, { role: responseMessage.role, content: responseMessage.content }]);

      if (responseMessage.role === 'SYSTEM') {
        setIsCompleted(true);
        setIsReadOnly(true);
        
        setTimeout(() => {
          navigate('/mulakat-rapor', { state: { sessionId: sessionId } });
        }, 3000);
      }
    } catch (err) {
      console.error('Mesaj gönderilemedi:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans ml-64">
  
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Sparkles className="text-blue-600" size={20} /> 
              {isReadOnly ? 'Geçmiş Mülakat Kaydı' : 'AI Destekli Profesyonel Mülakat'}
            </h1>
            <p className="text-xs text-slate-500">İnsan Kaynakları Uzmanı & İşe Alım Simülasyonu</p>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-4xl w-full mx-auto p-6 overflow-y-auto space-y-6 mb-24">
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`flex gap-4 items-start ${msg.role === 'USER' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              msg.role === 'USER' 
                ? 'bg-blue-600 text-white' 
                : msg.role === 'SYSTEM' 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-purple-600 text-white'
            }`}>
              {msg.role === 'USER' ? <User size={20} /> : <Bot size={20} />}
            </div>

            <div className={`max-w-xl p-5 rounded-2xl text-sm leading-relaxed shadow-sm ${
              msg.role === 'USER' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : msg.role === 'SYSTEM'
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 w-full text-center font-semibold'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && !isReadOnly && (
          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center">
              <Bot size={20} />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 className="animate-spin text-purple-600" size={16} /> 
              <span>Uzman soruları hazırlıyor ve cevabınızı inceliyor...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="fixed bottom-0 left-64 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-3">
          <input 
            type="text" 
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={loading || isCompleted || isReadOnly}
            placeholder={isReadOnly ? "Bu mülakat geçmiş bir kayıttır, cevap yazılamaz." : isCompleted ? "Mülakat tamamlandı." : "Cevabınızı buraya yazın..."}
            className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition-all text-sm"
          />
          <button 
            type="submit" 
            disabled={!inputMessage.trim() || loading || isCompleted || isReadOnly}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-md"
          >
            <span>Gönder</span>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}