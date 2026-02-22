
import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface UsersManagementProps {
  users: User[];
  onUpdate: (users: User[]) => void;
  t: (key: any) => string;
}

const UsersManagement: React.FC<UsersManagementProps> = ({ users, onUpdate, t }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({ name: '', email: '', role: UserRole.STUDENT, password: 'password123' });
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');

  const deleteUser = (id: string) => {
    if (confirm(t('deleteUserConfirm') || '¿Eliminar usuario?')) {
      onUpdate(users.filter(u => u.id !== id));
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: Date.now().toString(),
      name: formData.name!,
      email: formData.email!,
      role: formData.role as UserRole,
      password: formData.password || 'password123',
    };
    onUpdate([...users, newUser]);
    setShowAddModal(false);
    setFormData({ name: '', email: '', role: UserRole.STUDENT, password: 'password123' });
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN: return t('roleAdmin');
      case UserRole.TEACHER: return t('roleTeacher');
      case UserRole.STUDENT: return t('roleStudent');
      default: return role;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-xl font-black text-slate-800 tracking-tighter uppercase tracking-widest">{t('userRegistry')}</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative">
            <input 
              type="text" 
              placeholder={t('search')}
              className="bg-white border border-slate-200 rounded-2xl px-10 py-2.5 text-xs font-bold outline-none focus:ring-4 focus:ring-blue-100 w-full sm:w-64 transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          </div>
          <select 
            className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-4 focus:ring-blue-100 transition-all"
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value as any)}
          >
            <option value="ALL">Todos los Roles</option>
            <option value={UserRole.ADMIN}>{t('roleAdmin')}</option>
            <option value={UserRole.TEACHER}>{t('roleTeacher')}</option>
            <option value={UserRole.STUDENT}>{t('roleStudent')}</option>
          </select>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 transition-all font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-100"
          >
            <span>+</span> {t('addUser')}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('name')}</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('email')}</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rol</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredUsers.map(user => (
              <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-xs font-black text-slate-500">
                      {user.name.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-800 tracking-tight">{user.name}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-slate-500 text-sm font-medium">{user.email}</td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                    user.role === UserRole.ADMIN ? 'bg-red-50 text-red-600 border border-red-100' :
                    user.role === UserRole.TEACHER ? 'bg-purple-50 text-purple-600 border border-purple-100' :
                    'bg-green-50 text-green-600 border border-green-100'
                  }`}>
                    {getRoleLabel(user.role)}
                  </span>
                </td>
                <td className="px-8 py-5 text-right">
                  <button 
                    onClick={() => deleteUser(user.id)}
                    className="text-slate-300 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter uppercase">{t('addUser')}</h3>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('name')}</label>
                <input 
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all placeholder-slate-400"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('email')}</label>
                <input 
                  required
                  type="email"
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all placeholder-slate-400"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="john@edu.com"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Rol</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                >
                  <option value={UserRole.STUDENT}>{t('roleStudent')}</option>
                  <option value={UserRole.TEACHER}>{t('roleTeacher')}</option>
                  <option value={UserRole.ADMIN}>{t('roleAdmin')}</option>
                </select>
              </div>
              <div className="flex gap-4 mt-8">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 transition-all"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
