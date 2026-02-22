
import React from 'react';
import { AppNotification, NotificationType } from '../types';

interface NotificationsPanelProps {
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onClose: () => void;
  t: (key: any) => string;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ notifications, onMarkRead, onClose, t }) => {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.GRADE: return '📝';
      case NotificationType.TASK: return '📚';
      case NotificationType.ANNOUNCEMENT: return '📢';
      case NotificationType.REMINDER: return '💡';
      default: return '🔔';
    }
  };

  return (
    <div className="absolute right-0 mt-3 w-80 max-h-[450px] bg-white rounded-[2rem] shadow-2xl border border-slate-200 z-[60] overflow-hidden flex flex-col animate-in slide-in-from-top-4">
      <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-black text-slate-800 tracking-tighter uppercase text-xs tracking-widest">{t('notifications')}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl font-light">×</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <div 
              key={notif.id} 
              onClick={() => onMarkRead(notif.id)}
              className={`p-5 border-b border-slate-50 transition-colors cursor-pointer flex gap-4 ${notif.read ? 'opacity-40 bg-white' : 'bg-blue-50/20'}`}
            >
              <div className="text-2xl">{getIcon(notif.type)}</div>
              <div className="flex-1">
                <p className="text-sm font-black text-slate-800">{notif.title}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase">{new Date(notif.date).toLocaleString()}</p>
              </div>
              {!notif.read && <div className="w-2 h-2 bg-blue-500 rounded-full self-center animate-pulse"></div>}
            </div>
          ))
        ) : (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-4">✨</span>
            <p className="text-slate-400 text-sm italic font-medium">{t('noNotifications')}</p>
          </div>
        )}
      </div>
      <div className="p-4 text-center bg-slate-50 border-t border-slate-100">
        <button onClick={onClose} className="text-blue-600 text-xs font-black uppercase tracking-widest hover:underline">{t('closePanel')}</button>
      </div>
    </div>
  );
};

export default NotificationsPanel;
