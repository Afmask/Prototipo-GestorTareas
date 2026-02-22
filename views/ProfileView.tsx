import React, { useState } from 'react';
import { User, UserRole } from '../types';
import * as Lucide from 'lucide-react';

interface ProfileViewProps {
  currentUser: User;
  onUpdateUser: (user: User) => void;
  t: (key: any) => string;
}

const ProfileView: React.FC<ProfileViewProps> = ({ currentUser, onUpdateUser, t }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...currentUser, password: '' });
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: User = {
      ...currentUser,
      name: formData.name,
      email: formData.email,
      password: formData.password || currentUser.password
    };
    onUpdateUser(updatedUser);
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[3rem] shadow-xl border border-slate-200 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-blue-600 to-indigo-800 relative">
          <div className="absolute -bottom-16 left-12">
            <div className="w-32 h-32 rounded-[2.5rem] bg-white p-2 shadow-2xl">
              <div className="w-full h-full rounded-[2rem] bg-slate-100 flex items-center justify-center text-5xl font-black text-blue-600 border-4 border-white">
                {currentUser.name.charAt(0)}
              </div>
            </div>
          </div>
        </div>
        
        <div className="pt-20 pb-12 px-12">
          <div className="flex justify-between items-start mb-12">
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{currentUser.name}</h2>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">{currentUser.role} • EduControl Pro User</p>
            </div>
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-slate-200"
            >
              {isEditing ? t('cancel') : 'Editar Perfil'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('name')}</label>
                <input 
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('email')}</label>
                <input 
                  required
                  type="email"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div className="space-y-2 relative">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('password')}</label>
                <input 
                  type={showPass ? 'text' : 'password'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  placeholder="Nueva contraseña (opcional)"
                />
                <button 
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-10 text-slate-400"
                >
                  {showPass ? '👁️' : '🙈'}
                </button>
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all">
                  Guardar Cambios
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">📧</div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</p>
                    <p className="text-sm font-bold text-slate-800">{currentUser.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">🛡️</div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rol de Acceso</p>
                    <p className="text-sm font-bold text-slate-800">{currentUser.role}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                <Lucide.ShieldCheck className="absolute -right-4 -bottom-4 opacity-10" size={120} />
                <h4 className="text-lg font-black uppercase tracking-widest mb-4">Seguridad</h4>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">Tu cuenta está protegida con cifrado de grado académico. Asegúrate de no compartir tus credenciales.</p>
                <div className="flex items-center gap-3 text-emerald-400">
                  <Lucide.CheckCircle size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Cuenta Verificada</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
