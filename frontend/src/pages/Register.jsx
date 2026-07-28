import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { registerUser } from '../services/api';

export default function Register() {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await registerUser(formData);
      setLoading(false);
      alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
      navigate('/giris');
    } catch (error) {
      console.error('Kayıt hatası:', error);
      alert('Kayıt oluşturulurken bir hata oluştu. Lütfen bilgilerinizi kontrol edin.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8 relative overflow-hidden">
        
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-200 mb-3">
            <span className="text-white font-bold text-lg">AI</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Hesap Oluştur</h2>
          <p className="text-slate-500 text-sm mt-1">Yapay zekâ tabanlı CV analizine hemen başlayın</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Ad</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 text-slate-400" size={18} />
                <input 
                  type="text" 
                  name="firstName"
                  required 
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Adınız" 
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>
            </div>

            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Soyad</label>
              <div className="relative">
                <input 
                  type="text" 
                  name="lastName"
                  required 
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Soyadınız" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">E-Posta Adresi</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 text-slate-400" size={18} />
              <input 
                type="email" 
                name="email"
                required 
                value={formData.email}
                onChange={handleChange}
                placeholder="ornek@mail.com" 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Şifre</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={18} />
              <input 
                type="password" 
                name="password"
                required 
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••" 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <>Kayıt Ol <ArrowRight size={18} /></>}
          </button>
        </form>

        <div className="text-center mt-6">
          <button 
            onClick={() => navigate('/giris')}
            className="text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors"
          >
            Zaten hesabınız var mı? Giriş yapın
          </button>
        </div>

      </div>
    </div>
  );
}