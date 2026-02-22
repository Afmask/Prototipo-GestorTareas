
import React, { useState } from 'react';
import { AppState, Payment, PaymentStatus, UserRole } from '../types';
import * as Lucide from 'lucide-react';

interface FinancesViewProps {
  state: AppState;
  onUpdatePayments: (payments: Payment[]) => void;
  t: (key: any) => string;
}

const FinancesView: React.FC<FinancesViewProps> = ({ state, onUpdatePayments, t }) => {
  const { currentUser, payments, users } = state;
  const [showPayModal, setShowPayModal] = useState<Payment | null>(null);

  const isAdmin = currentUser?.role === UserRole.ADMIN;
  
  const displayPayments = isAdmin 
    ? payments 
    : payments.filter(p => p.userId === currentUser?.id);

  const totalPending = displayPayments
    .filter(p => p.status !== PaymentStatus.PAID)
    .reduce((acc, p) => acc + p.amount, 0);

  const handlePay = (paymentId: string) => {
    const updated = payments.map(p => 
      p.id === paymentId 
      ? { ...p, status: PaymentStatus.PAID, paidAt: new Date().toISOString().split('T')[0] } 
      : p
    );
    onUpdatePayments(updated);
    setShowPayModal(null);
  };

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID: return 'bg-green-100 text-green-700 border-green-200';
      case PaymentStatus.PENDING: return 'bg-blue-100 text-blue-700 border-blue-200';
      case PaymentStatus.OVERDUE: return 'bg-red-100 text-red-700 border-red-200';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('financialStatus')}</h3>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('statsPendientes')}</p>
              <p className="text-3xl font-black text-slate-900 dark:text-slate-100">${totalPending.toFixed(2)}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {isAdmin && <th className="py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Usuario</th>}
                  <th className="py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('paymentConcept')}</th>
                  <th className="py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('amount')}</th>
                  <th className="py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('dueDate')}</th>
                  <th className="py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">{t('status')}</th>
                  <th className="py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {displayPayments.map(p => (
                  <tr key={p.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    {isAdmin && <td className="py-4 text-xs font-bold text-slate-700 dark:text-slate-300">{users.find(u => u.id === p.userId)?.name}</td>}
                    <td className="py-4">
                      <p className="text-sm font-black text-slate-800 dark:text-slate-100">{p.concept}</p>
                      {p.paidAt && <p className="text-[8px] font-bold text-green-600 dark:text-green-400 uppercase">Pagado el: {p.paidAt}</p>}
                    </td>
                    <td className="py-4 text-sm font-black text-slate-900 dark:text-slate-100">${p.amount.toFixed(2)}</td>
                    <td className="py-4 text-xs font-bold text-slate-500 dark:text-slate-400">{p.dueDate}</td>
                    <td className="py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${getStatusBadge(p.status)} dark:bg-opacity-20`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {p.status !== PaymentStatus.PAID && !isAdmin && (
                        <button 
                          onClick={() => setShowPayModal(p)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-50 dark:shadow-none"
                        >
                          {t('payNow')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-slate-800 to-slate-950 dark:from-slate-900 dark:to-black p-8 rounded-[2.5rem] text-white shadow-2xl">
            <Lucide.CreditCard className="mb-4 opacity-50" size={32} />
            <h4 className="text-lg font-black uppercase tracking-widest mb-2">Método Predeterminado</h4>
            <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">💳</div>
              <div>
                <p className="text-xs font-black">VISA **** 4421</p>
                <p className="text-[10px] font-bold opacity-60 uppercase">Exp: 12/28</p>
              </div>
            </div>
            <button className="w-full mt-6 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
              Añadir Nuevo Método
            </button>
          </div>
          
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Políticas de Cobro</h4>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">ℹ️</div>
                <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 leading-relaxed">Los pagos deben realizarse antes del 5 de cada mes para evitar recargos por mora.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPayModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tighter uppercase">{t('payNow')}</h3>
              <button onClick={() => setShowPayModal(null)} className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 text-3xl font-light">×</button>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-3xl mb-8 border border-slate-100 dark:border-slate-700">
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase mb-1">{showPayModal.concept}</p>
              <p className="text-4xl font-black text-slate-900 dark:text-slate-100">${showPayModal.amount.toFixed(2)}</p>
            </div>
            <div className="space-y-4 mb-8">
               <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Confirmar Método de Pago</label>
               <div className="p-4 border-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center gap-4">
                  <Lucide.CheckCircle2 className="text-blue-600 dark:text-blue-400" size={20} />
                  <span className="text-sm font-black text-slate-800 dark:text-slate-200 italic">VISA TERMINADA EN 4421</span>
               </div>
            </div>
            <button 
              onClick={() => handlePay(showPayModal.id)}
              className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-blue-200 dark:shadow-none active:scale-95 transition-all"
            >
              Confirmar Transacción
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancesView;
