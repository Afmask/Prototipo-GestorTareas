
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Language } from '../translations';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
  lang: Language;
  t: (key: any) => string;
}

const Login: React.FC<LoginProps> = ({ users, onLogin, t }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError(t('welcome') === 'Manage your academic journey' 
        ? 'Invalid credentials' 
        : 'Credenciales inválidas');
    }
  };

  const handleDemoClick = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  const getRoleAbbreviation = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return 'Adm';
      case UserRole.TEACHER: return 'Prof';
      case UserRole.STUDENT: return 'Est';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-10 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white text-4xl font-black mb-4 shadow-xl shadow-blue-200 animate-in zoom-in-50 duration-500">E</div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tighter">EduControl Pro</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2 text-center text-sm font-bold opacity-80">{t('welcome')}</p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-700 dark:text-red-400 p-4 rounded-2xl mb-6 text-xs font-black flex items-center gap-3 animate-in slide-in-from-top-4">
            <span className="text-lg">⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest ml-1">{t('email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-500 outline-none transition-all font-bold text-slate-950 dark:text-slate-100 placeholder-slate-400"
              placeholder="correo@ejemplo.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest ml-1">{t('password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-500 outline-none transition-all font-bold text-slate-950 dark:text-slate-100 placeholder-slate-400"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 px-4 rounded-2xl shadow-2xl shadow-blue-100 dark:shadow-none transition-all active:scale-95 text-xs uppercase tracking-widest"
          >
            {t('signIn')}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800">
          <p className="text-[10px] text-slate-700 dark:text-slate-400 font-black uppercase tracking-widest mb-4 text-center">{t('demoAccounts')}</p>
          <div className="max-h-40 overflow-y-auto pr-2 custom-scrollbar">
            <div className="grid grid-cols-2 gap-2">
              {users.map(u => (
                <button 
                  key={u.id} 
                  type="button"
                  onClick={() => handleDemoClick(u.email)}
                  className={`group flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-left ${
                    email === u.email 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg' 
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="truncate flex-1">
                    <p className={`text-[10px] font-black truncate ${email === u.email ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                      {u.name.split(' ')[0]}
                    </p>
                    <p className={`text-[8px] font-bold uppercase tracking-tighter truncate ${email === u.email ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {u.email.split('@')[0]}
                    </p>
                  </div>
                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md ml-2 border ${
                    email === u.email 
                    ? 'bg-white/20 border-white/30 text-white' 
                    : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400'
                  }`}>
                    {getRoleAbbreviation(u.role)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
