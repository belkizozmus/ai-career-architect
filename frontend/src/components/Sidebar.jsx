import React from 'react';
import { LayoutDashboard, FileText, Target, User, Settings, LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const SidebarItem = ({ icon: Icon, label, path, active, onClick }) => (
  <Link to={path} onClick={onClick} className={`flex items-center space-x-3 p-3 rounded-xl cursor-pointer transition-all ${
    active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
  }`}>
    <Icon size={20} />
    <span className="font-medium text-sm">{label}</span>
  </Link>
);

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    navigate('/giris'); 
  };

  return (
    <aside className="w-64 h-screen bg-[#0f172a] text-white p-6 flex flex-col fixed left-0 top-0 z-50 border-r border-slate-800">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
          <span className="text-white font-bold text-sm">AI</span>
        </div> 
        <div>
          <h2 className="font-bold text-sm tracking-wide">AI Career</h2>
          <p className="text-xs text-slate-400">Architect</p>
        </div>
      </div>
      
      <div className="space-y-1.5 flex-grow">
        <SidebarItem icon={LayoutDashboard} label={t('dashboard')} path="/dashboard" active={location.pathname === '/dashboard'} />
        <SidebarItem icon={FileText} label={t('cvAnalysis')} path="/gecmis" active={location.pathname === '/gecmis'} />
        <SidebarItem icon={Target} label={t('jobMatch')} path="/is-uygunluk" active={location.pathname === '/is-uygunluk'} />
      </div>

      <div className="space-y-1.5 border-t border-slate-800 pt-4">
        <SidebarItem icon={User} label={t('profile')} path="/profil" active={location.pathname === '/profil'} />
        <SidebarItem icon={Settings} label={t('settings')} path="/ayarlar" active={location.pathname === '/ayarlar'} />
        <SidebarItem icon={LogOut} label={t('logout')} path="#" onClick={handleLogout} />
      </div>
    </aside>
  );
}