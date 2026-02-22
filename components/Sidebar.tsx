
import React from 'react';
import { User, UserRole } from '../types';
import * as Lucide from 'lucide-react';

interface SidebarProps {
  currentUser: User;
  currentView: string;
  onNavigate: (view: any) => void;
  onLogout: () => void;
  t: (key: any) => string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentUser, currentView, onNavigate, onLogout, t }) => {
  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: Lucide.LayoutDashboard, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'calendar', label: t('calendar'), icon: Lucide.CalendarDays, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'users', label: t('users'), icon: Lucide.Users, roles: [UserRole.ADMIN] },
    { id: 'registrar', label: t('registrar'), icon: Lucide.FileCheck, roles: [UserRole.ADMIN] },
    { id: 'courses', label: t('courses'), icon: Lucide.BookOpen, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'tasks', label: t('tasks'), icon: Lucide.GraduationCap, roles: [UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'finances', label: t('finances'), icon: Lucide.Wallet, roles: [UserRole.ADMIN, UserRole.STUDENT] },
    { id: 'messages', label: t('messages'), icon: Lucide.MessageSquare, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'profile', label: 'Mi Perfil', icon: Lucide.UserCircle, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside className="w-20 md:w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full transition-all duration-300 no-print">
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-100">
          <Lucide.GraduationCap size={24} />
        </div>
        <span className="hidden md:block text-xl font-black text-slate-900 dark:text-slate-100 tracking-tighter">EduControl</span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
        {filteredMenu.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group ${
              currentView === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <item.icon size={18} strokeWidth={currentView === item.id ? 3 : 2} />
            <span className="hidden md:block font-bold text-[11px] uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-100 dark:border-slate-900">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all font-bold text-[11px] uppercase tracking-widest"
        >
          <Lucide.LogOut size={18} />
          <span className="hidden md:block">{t('logout')}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
