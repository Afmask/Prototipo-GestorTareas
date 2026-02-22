
import React, { useState } from 'react';
import { AppState, AcademicEvent, Reminder, EventType, UserRole } from '../types';

interface CalendarViewProps {
  state: AppState;
  onUpdateEvents: (events: AcademicEvent[]) => void;
  onUpdateReminders: (reminders: Reminder[]) => void;
  t: (key: any) => string;
}

const CalendarView: React.FC<CalendarViewProps> = ({ state, onUpdateEvents, onUpdateReminders, t }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const [showEventModal, setShowEventModal] = useState(false);
  
  const { events, tasks, reminders, currentUser, courses } = state;

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1));

  const getDayActivities = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return {
      events: events.filter(e => e.date === dateStr),
      // Renamed t to tk to avoid shadowing the translation function t
      tasks: tasks.filter(tk => tk.dueDate === dateStr),
      reminders: reminders.filter(r => r.date === dateStr && r.userId === currentUser?.id)
    };
  };

  const [newEvent, setNewEvent] = useState({ title: '', description: '', date: '', type: EventType.CLASS });

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const event: AcademicEvent = {
      id: 'ev' + Date.now(),
      ...newEvent
    };
    onUpdateEvents([...events, event]);
    setShowEventModal(false);
  };

  const handleAddReminder = (day: number) => {
    const title = prompt("Reminder title / Título del recordatorio:");
    if (!title) return;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const reminder: Reminder = {
      id: 'rem' + Date.now(),
      userId: currentUser!.id,
      title,
      date: dateStr,
      completed: false
    };
    onUpdateReminders([...reminders, reminder]);
  };

  const getTranslatedType = (type: EventType) => {
    switch (type) {
      case EventType.CLASS: return t('typeClass');
      case EventType.EXAM: return t('typeExam');
      case EventType.HOLIDAY: return t('typeHoliday');
      default: return t('typeOther');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in duration-700">
      <div className="lg:col-span-3 bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">
              {currentDate.toLocaleString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">Agenda Académica</p>
          </div>
          <div className="flex gap-4">
            <div className="flex bg-slate-100 p-1 rounded-2xl">
              <button onClick={prevMonth} className="p-3 hover:bg-white rounded-xl transition-all shadow-sm text-slate-600">←</button>
              <button onClick={nextMonth} className="p-3 hover:bg-white rounded-xl transition-all shadow-sm text-slate-600">→</button>
            </div>
            {(currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.TEACHER) && (
              <button 
                onClick={() => setShowEventModal(true)} 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-100 transition-all"
              >
                + {t('newEvent')}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px bg-slate-100 border border-slate-100 rounded-[2rem] overflow-hidden shadow-inner">
          {['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'].map(day => (
            <div key={day} className="bg-slate-50 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{day}</div>
          ))}
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="bg-white/50 min-h-[120px] p-2"></div>
          ))}
          {Array.from({ length: totalDays }).map((_, i) => {
            const day = i + 1;
            const activities = getDayActivities(day);
            const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

            return (
              <div 
                key={day} 
                onClick={() => setSelectedDay(day)}
                className={`bg-white min-h-[120px] p-3 hover:bg-blue-50/50 cursor-pointer transition-all border-t border-l border-slate-50 relative group ${selectedDay === day ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`w-8 h-8 flex items-center justify-center rounded-xl text-xs font-black transition-all ${isToday ? 'bg-blue-600 text-white shadow-lg' : selectedDay === day ? 'text-blue-600' : 'text-slate-700'}`}>{day}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleAddReminder(day); }}
                    className="w-6 h-6 bg-slate-100 text-slate-400 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center text-sm font-bold hover:bg-blue-600 hover:text-white transition-all"
                  >
                    +
                  </button>
                </div>
                <div className="space-y-1.5">
                  {activities.events.slice(0, 2).map(e => (
                    <div key={e.id} className="text-[8px] font-black uppercase tracking-tighter truncate px-2 py-1 rounded-lg bg-purple-100 text-purple-700 border border-purple-200">
                      {e.title}
                    </div>
                  ))}
                  {/* Renamed iteration variable t to tk to avoid shadowing translation function t */}
                  {activities.tasks.slice(0, 2).map(tk => (
                    <div key={tk.id} className="text-[8px] font-black uppercase tracking-tighter truncate px-2 py-1 rounded-lg bg-blue-100 text-blue-700 border border-blue-200">
                      📝 {tk.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-8 flex flex-col">
        <h3 className="text-sm font-black text-slate-800 mb-8 uppercase tracking-widest border-b border-slate-50 pb-4">{t('agendaFor')}</h3>
        {selectedDay ? (
          <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="p-6 bg-blue-600 rounded-3xl text-white shadow-xl shadow-blue-100">
              <p className="text-xl font-black tracking-tighter mb-1">{selectedDay} {currentDate.toLocaleString(undefined, { month: 'long' })}</p>
              <p className="text-[10px] font-bold uppercase opacity-80">{year}</p>
            </div>
            
            {(() => {
              const acts = getDayActivities(selectedDay);
              const all = [
                ...acts.events.map(e => ({...e, displayType: t('newEvent').toUpperCase() })), 
                // Renamed iteration variable t to tk to avoid shadowing translation function t
                ...acts.tasks.map(tk => ({...tk, displayType: t('tasks').toUpperCase(), course: courses.find(c => c.id === tk.courseId)?.name})), 
                ...acts.reminders.map(r => ({...r, displayType: 'REMINDER'}))
              ];
              
              if (all.length === 0) return (
                <div className="text-center py-20 opacity-30">
                  <span className="text-5xl block mb-4">🌙</span>
                  <p className="text-xs font-black uppercase tracking-widest">{t('noEvents')}</p>
                </div>
              );

              return all.map((item: any, idx) => (
                <div key={idx} className={`p-5 rounded-3xl border-l-4 transition-all hover:bg-slate-50 ${item.displayType.includes(t('tasks').toUpperCase()) ? 'border-blue-500 bg-blue-50/20' : item.displayType.includes(t('newEvent').toUpperCase()) ? 'border-purple-500 bg-purple-50/20' : 'border-orange-500 bg-orange-50/20'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border ${item.displayType.includes(t('tasks').toUpperCase()) ? 'text-blue-600 border-blue-100' : item.displayType.includes(t('newEvent').toUpperCase()) ? 'text-purple-600 border-purple-100' : 'text-orange-600 border-orange-100'}`}>
                      {item.displayType}
                    </span>
                  </div>
                  <p className="font-black text-slate-800 text-sm tracking-tight">{item.title}</p>
                </div>
              ));
            })()}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-center opacity-30">
            <span className="text-6xl mb-4">📅</span>
            <p className="text-xs font-black uppercase tracking-widest">{t('selectDay')}</p>
          </div>
        )}
      </div>

      {showEventModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 border border-slate-200">
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter uppercase">{t('newEvent')}</h3>
            <form onSubmit={handleAddEvent} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('name')}</label>
                <input required className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-5 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-slate-400" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} placeholder={t('placeholderTitle')} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('description')}</label>
                <textarea className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-5 text-sm font-black text-slate-950 h-32 resize-none focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder-slate-400" value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} placeholder={t('placeholderDesc')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha</label>
                  <input type="date" required className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-5 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none transition-all" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipo</label>
                  <select className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-5 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none transition-all" value={newEvent.type} onChange={e => setNewEvent({...newEvent, type: e.target.value as EventType})}>
                    <option value={EventType.CLASS}>{t('typeClass')}</option>
                    <option value={EventType.EXAM}>{t('typeExam')}</option>
                    <option value={EventType.HOLIDAY}>{t('typeHoliday')}</option>
                    <option value={EventType.OTHER}>{t('typeOther')}</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setShowEventModal(false)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">{t('publish')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
