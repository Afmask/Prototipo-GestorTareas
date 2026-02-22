
import React, { useState, useEffect } from 'react';
import { loadDB, saveDB } from './db';
import { AppState, User, UserRole, NotificationType } from './types';
import { Language, translations } from './translations';
import Login from './views/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import UsersManagement from './views/UsersManagement';
import CoursesManagement from './views/CoursesManagement';
import TasksView from './views/TasksView';
import CourseDetail from './views/CourseDetail';
import CalendarView from './views/CalendarView';
import FinancesView from './views/FinancesView';
import RegistrarView from './views/RegistrarView';
import ProfileView from './views/ProfileView';
import MessagesView from './views/MessagesView';
import NotificationsPanel from './components/NotificationsPanel';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(loadDB());
  const [currentView, setCurrentView] = useState<'dashboard' | 'users' | 'courses' | 'tasks' | 'course-detail' | 'calendar' | 'finances' | 'registrar' | 'profile' | 'messages'>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [lang, setLang] = useState<Language>('es');
  const [darkMode, setDarkMode] = useState(false);

  const t = (key: keyof typeof translations.en) => translations[lang][key] || key;

  useEffect(() => {
    saveDB(state);
  }, [state]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = (user: User) => {
    setState(prev => ({ ...prev, currentUser: user }));
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
    setCurrentView('dashboard');
    setShowNotifications(false);
  };

  const updateState = (updates: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const addNotification = (userId: string, title: string, message: string, type: NotificationType) => {
    const newNotif = {
      id: 'n' + Date.now() + Math.random(),
      userId, title, message, type,
      date: new Date().toISOString(),
      read: false
    };
    setState(prev => ({ ...prev, notifications: [newNotif, ...prev.notifications] }));
  };

  const navigateToCourse = (id: string) => {
    setSelectedCourseId(id);
    setCurrentView('course-detail');
  };

  if (!state.currentUser) {
    return <Login users={state.users} onLogin={handleLogin} lang={lang} t={t} />;
  }

  const unreadCount = state.notifications.filter(n => n.userId === state.currentUser?.id && !n.read).length;

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard state={state} onNavigateCourse={navigateToCourse} onNavigateCalendar={() => setCurrentView('calendar')} t={t} />;
      case 'users': return <UsersManagement users={state.users} onUpdate={(users) => updateState({ users })} t={t} />;
      case 'courses': return <CoursesManagement state={state} onUpdateCourses={(courses) => updateState({ courses })} onUpdateEnrollments={(enrollments) => updateState({ enrollments })} onViewCourse={navigateToCourse} t={t} />;
      case 'tasks': return <TasksView state={state} t={t} />;
      case 'calendar': return <CalendarView state={state} onUpdateEvents={(events) => updateState({ events })} onUpdateReminders={(reminders) => updateState({ reminders })} t={t} />;
      case 'finances': return <FinancesView state={state} onUpdatePayments={(payments) => updateState({ payments })} t={t} />;
      case 'registrar': return <RegistrarView state={state} onUpdateDocs={(documents) => updateState({ documents })} t={t} />;
      case 'profile': return <ProfileView currentUser={state.currentUser!} onUpdateUser={(user) => updateState({ users: state.users.map(u => u.id === user.id ? user : u), currentUser: user })} t={t} />;
      case 'messages': return <MessagesView state={state} onSendMessage={(msg) => updateState({ messages: [...state.messages, msg] })} t={t} />;
      case 'course-detail': return <CourseDetail 
          courseId={selectedCourseId!} 
          state={state} 
          t={t}
          onUpdateModules={(modules) => updateState({ modules })}
          onUpdateTasks={(tasks) => {
            updateState({ tasks });
            const course = state.courses.find(c => c.id === selectedCourseId);
            state.enrollments.filter(e => e.courseId === selectedCourseId).forEach(e => addNotification(e.studentId, t('createTask'), `${t('createTask')} en ${course?.name}`, NotificationType.TASK));
          }}
          onUpdateSubmissions={(newSub) => {
            updateState({ submissions: newSub });
            // Lógica de notificaciones simplificada para brevedad
          }}
          onUpdateAnnouncements={(ann) => {
            updateState({ announcements: ann });
            state.enrollments.filter(e => e.courseId === selectedCourseId).forEach(e => addNotification(e.studentId, t('announcements'), 'Nuevo aviso.', NotificationType.ANNOUNCEMENT));
          }}
          onUpdateAttendance={(att) => updateState({ attendance: att })}
          onUpdateResources={(resources) => updateState({ resources })}
          onBack={() => setCurrentView('courses')}
        />;
      default: return <Dashboard state={state} onNavigateCourse={navigateToCourse} onNavigateCalendar={() => setCurrentView('calendar')} t={t} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar currentUser={state.currentUser} currentView={currentView} onNavigate={(view) => setCurrentView(view)} onLogout={handleLogout} t={t} />
      <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
        <header className="mb-6 flex items-center justify-between no-print">
          <div>
            <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">
              {t(currentView as any) || currentView}
            </h1>
            <p className="hidden md:block text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-widest">{t('academicControl')} • {state.currentUser.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              {darkMode ? '🌙' : '☀️'}
            </button>
            <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl shadow-inner">
              <button onClick={() => setLang('es')} className={`px-3 py-1 text-[10px] font-black rounded-lg transition-all ${lang === 'es' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>ES</button>
              <button onClick={() => setLang('en')} className={`px-3 py-1 text-[10px] font-black rounded-lg transition-all ${lang === 'en' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>EN</button>
            </div>
            <button onClick={() => setShowNotifications(!showNotifications)} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all relative shadow-sm">
              <span className="text-xl">🔔</span>
              {unreadCount > 0 && <span className="absolute top-2 right-2 w-4 h-4 bg-red-600 text-white text-[8px] flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900 font-black">{unreadCount}</span>}
            </button>
            {showNotifications && <NotificationsPanel notifications={state.notifications.filter(n => n.userId === state.currentUser?.id)} onMarkRead={(id) => updateState({ notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n) })} onClose={() => setShowNotifications(false)} t={t} />}
            <div className="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black shadow-lg border-2 border-white dark:border-slate-800 text-xl">
              {state.currentUser.name.charAt(0)}
            </div>
          </div>
        </header>
        {renderView()}
      </main>
    </div>
  );
};

export default App;
