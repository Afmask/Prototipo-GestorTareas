
import React from 'react';
import { AppState, UserRole, PaymentStatus } from '../types';

interface DashboardProps {
  state: AppState;
  onNavigateCourse: (id: string) => void;
  onNavigateCalendar: () => void;
  t: (key: any) => string;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onNavigateCourse, onNavigateCalendar, t }) => {
  const { currentUser, users, courses, enrollments, announcements, events, reminders, submissions, tasks, payments } = state;

  const getStats = () => {
    if (currentUser?.role === UserRole.STUDENT) {
      const mySubmissions = submissions.filter(s => s.studentId === currentUser.id && s.grade !== undefined);
      const avg = mySubmissions.length > 0 ? (mySubmissions.reduce((acc, s) => acc + (s.grade || 0), 0) / mySubmissions.length).toFixed(1) : '0.0';
      const pendingPayments = payments.filter(p => p.userId === currentUser.id && p.status !== PaymentStatus.PAID).length;
      return [
        { label: t('avgGrade'), value: avg, icon: '📈', color: 'bg-blue-500' },
        { label: t('statsCursos'), value: enrollments.filter(e => e.studentId === currentUser.id).length, icon: '📚', color: 'bg-green-500' },
        { label: t('statsPendientes'), value: pendingPayments, icon: '💰', color: 'bg-red-500' },
        { label: t('statsEventos'), value: events.length, icon: '📅', color: 'bg-purple-500' },
      ];
    } else if (currentUser?.role === UserRole.TEACHER) {
      const myCourses = courses.filter(c => c.teacherId === currentUser.id);
      const myTasks = tasks.filter(tk => myCourses.some(c => c.id === tk.courseId));
      const pendingGrades = submissions.filter(s => myTasks.some(tk => tk.id === s.taskId) && s.grade === undefined).length;
      return [
        { label: t('statsCursos'), value: myCourses.length, icon: '📚', color: 'bg-blue-500' },
        { label: t('statsAlumnos'), value: enrollments.filter(e => myCourses.some(c => c.id === e.courseId)).length, icon: '🎓', color: 'bg-green-500' },
        { label: t('statsPendingGrades'), value: pendingGrades, icon: '📝', color: 'bg-orange-500' },
        { label: t('statsEventos'), value: events.length, icon: '📅', color: 'bg-purple-500' },
      ];
    } else {
      const totalRevenue = payments.filter(p => p.status === PaymentStatus.PAID).reduce((acc, p) => acc + p.amount, 0);
      return [
        { label: t('statsRevenue'), value: `$${totalRevenue}`, icon: '💵', color: 'bg-emerald-500' },
        { label: t('statsActiveUsers'), value: users.length, icon: '👥', color: 'bg-blue-500' },
        { label: t('statsCursos'), value: courses.length, icon: '📚', color: 'bg-indigo-500' },
        { label: t('statsAlumnos'), value: users.filter(u => u.role === UserRole.STUDENT).length, icon: '🎓', color: 'bg-green-500' },
      ];
    }
  };

  const stats = getStats();

  const myCourses = currentUser?.role === UserRole.STUDENT
    ? courses.filter(c => enrollments.some(e => e.courseId === c.id && e.studentId === currentUser.id))
    : currentUser?.role === UserRole.TEACHER
      ? courses.filter(c => c.teacherId === currentUser.id)
      : courses;

  const urgentAnnouncements = announcements
    .filter(a => myCourses.some(c => c.id === a.courseId) && a.isUrgent)
    .slice(0, 2);

  const upcomingEvents = events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 3);

  const getOverallProgress = () => {
    if (currentUser?.role !== UserRole.STUDENT) return null;
    const myEnrollments = enrollments.filter(e => e.studentId === currentUser.id);
    if (myEnrollments.length === 0) return 0;
    
    const totalProgress = myEnrollments.reduce((acc, e) => {
      const courseTasks = tasks.filter(t => t.courseId === e.courseId);
      if (courseTasks.length === 0) return acc + 100;
      const mySubmissions = submissions.filter(s => s.studentId === currentUser.id && courseTasks.some(ct => ct.id === s.taskId));
      return acc + (mySubmissions.length / courseTasks.length) * 100;
    }, 0);

    return Math.round(totalProgress / myEnrollments.length);
  };

  const overallProgress = getOverallProgress();

  const recentActivity = [
    ...submissions
      .filter(s => {
        if (currentUser?.role === UserRole.STUDENT) return s.studentId === currentUser.id;
        if (currentUser?.role === UserRole.TEACHER) return myCourses.some(c => tasks.find(t => t.id === s.taskId)?.courseId === c.id);
        return true;
      })
      .map(s => ({ type: 'submission', date: s.submittedAt, user: users.find(u => u.id === s.studentId)?.name, title: tasks.find(t => t.id === s.taskId)?.title })),
    ...announcements
      .filter(a => myCourses.some(c => c.id === a.courseId))
      .map(a => ({ type: 'announcement', date: a.date, user: users.find(u => u.id === a.teacherId)?.name, title: a.title })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);

  const weekDays = [t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday')];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 p-5 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all hover:scale-[1.02]">
            <div className={`w-10 h-10 ${stat.color} rounded-2xl flex items-center justify-center text-xl text-white shadow-lg`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-black text-slate-800 dark:text-slate-100">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Content Area */}
        <div className="xl:col-span-8 space-y-6">
          {/* Weekly Schedule - ONLY FOR STUDENTS/TEACHERS */}
          {currentUser?.role !== UserRole.ADMIN && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('weeklySchedule')}</h3>
                <span className="text-[10px] font-bold text-blue-600 uppercase">Ciclo 2025-1</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {weekDays.map((day, i) => (
                  <div key={i} className="space-y-2">
                    <p className="text-center text-[9px] font-black text-slate-400 uppercase">{day}</p>
                    <div className="h-24 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center">
                      {i < 3 ? (
                        <div className="w-full h-full p-2">
                          <div className="w-full h-full bg-blue-100 dark:bg-blue-900/30 rounded-xl border border-blue-200 dark:border-blue-800 flex flex-col items-center justify-center text-center">
                            <span className="text-[8px] font-black text-blue-700 dark:text-blue-400 uppercase leading-tight">Mate I</span>
                            <span className="text-[7px] font-bold text-blue-500">08:00</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-300 dark:text-slate-600">--</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Courses Grid */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('myCourses')}</h3>
              <button onClick={() => onNavigateCourse('all')} className="text-[10px] font-black text-blue-600 uppercase hover:underline">{t('viewAll')}</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCourses.slice(0, 4).map(course => (
                <div key={course.id} onClick={() => onNavigateCourse(course.id)} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-800 cursor-pointer transition-all flex items-center gap-4 group">
                  <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-lg shadow-sm group-hover:scale-110 transition-transform">📖</div>
                  <div className="flex-1 truncate">
                    <p className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{course.name}</p>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Prof. {users.find(u => u.id === course.teacherId)?.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity - NEW */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('recentActivity')}</h3>
            <div className="space-y-4">
              {recentActivity.map((act, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${act.type === 'submission' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                    {act.type === 'submission' ? '📤' : '📢'}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      <span className="font-black">{act.user}</span> {act.type === 'submission' ? 'entregó' : 'publicó'} <span className="text-blue-600">{act.title}</span>
                    </p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">{act.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="xl:col-span-4 space-y-6">
          {/* Overall Progress - NEW */}
          {currentUser?.role === UserRole.STUDENT && overallProgress !== null && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-[10px] font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">Progreso General</h3>
              <div className="flex items-center gap-6">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      className="text-slate-100 dark:text-slate-800"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={226.2}
                      strokeDashoffset={226.2 - (226.2 * overallProgress) / 100}
                      className="text-blue-600 transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100">{overallProgress}%</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase leading-tight">Vas por buen camino. Sigue así para completar el semestre.</p>
                </div>
              </div>
            </div>
          )}

          {/* Urgent Announcements - COMPACT */}
          {urgentAnnouncements.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-5 rounded-[2rem]">
              <h3 className="text-red-900 dark:text-red-400 text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">🚨 {t('urgentAnnouncements')}</h3>
              <div className="space-y-2">
                {urgentAnnouncements.map(ann => (
                  <div key={ann.id} className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-sm border border-red-100 dark:border-red-900/20">
                    <p className="font-black text-slate-800 dark:text-slate-100 text-[11px] uppercase tracking-tight">{ann.title}</p>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{ann.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Events - MINIMAL */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-[10px] font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest mb-6">{t('upcomingEvents')}</h3>
            <div className="space-y-4">
              {upcomingEvents.map(event => (
                <div key={event.id} className="flex items-center gap-4 group">
                  <div className="text-center min-w-[40px] p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
                    <p className="text-[8px] font-black text-blue-600 uppercase">{new Date(event.date).toLocaleString(undefined, { month: 'short' })}</p>
                    <p className="text-lg font-black text-slate-800 dark:text-slate-100 leading-none">{new Date(event.date).getDate() + 1}</p>
                  </div>
                  <div className="flex-1 truncate">
                    <p className="font-bold text-slate-800 dark:text-slate-100 text-xs truncate">{event.title}</p>
                    <p className="text-[9px] text-slate-500 uppercase font-bold">{event.type}</p>
                  </div>
                </div>
              ))}
              {upcomingEvents.length === 0 && <p className="text-slate-400 text-center text-[10px] italic py-4">{t('noEvents')}</p>}
            </div>
          </div>

          {/* Quick Actions - NEW */}
          <div className="bg-slate-900 dark:bg-slate-800 p-6 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
            <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-60">{t('quickActions')}</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={onNavigateCalendar} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase transition-all text-center">📅 {t('calendar')}</button>
              <button onClick={() => onNavigateCourse('all')} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase transition-all text-center">📚 {t('courses')}</button>
              {currentUser?.role === UserRole.ADMIN && (
                <button onClick={() => {}} className="col-span-2 p-3 bg-blue-600 hover:bg-blue-700 rounded-2xl text-[10px] font-black uppercase transition-all text-center">⚙️ Configuración</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
