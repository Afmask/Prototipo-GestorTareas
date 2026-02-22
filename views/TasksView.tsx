
import React, { useState } from 'react';
import { AppState, UserRole, Course, Task, Submission } from '../types';
import * as Lucide from 'lucide-react';

interface TasksViewProps {
  state: AppState;
  t: (key: any) => string;
}

const TasksView: React.FC<TasksViewProps> = ({ state, t }) => {
  const { currentUser, tasks, courses, enrollments, submissions } = state;
  const [showCertificate, setShowCertificate] = useState(false);
  const [periodFilter, setPeriodFilter] = useState<string>('all');

  const myEnrollments = enrollments.filter(e => e.studentId === currentUser?.id);
  const myCourses = courses.filter(c => myEnrollments.some(e => e.id === c.id || e.courseId === c.id));
  
  const filteredCourses = periodFilter === 'all' 
    ? myCourses 
    : myCourses.filter(c => c.period === periodFilter);

  const calculateAvg = (courseId: string) => {
    const courseTasks = tasks.filter(t => t.courseId === courseId);
    if (courseTasks.length === 0) return 0;
    const mySubs = submissions.filter(s => s.studentId === currentUser?.id && courseTasks.some(ct => ct.id === s.taskId));
    const totalEarned = mySubs.reduce((acc, s) => acc + (s.grade || 0), 0);
    const maxPossible = courseTasks.reduce((acc, t) => acc + t.maxPoints, 0);
    return Math.round((totalEarned / (maxPossible || 1)) * 100);
  };

  const generalAvg = filteredCourses.length > 0 
    ? Math.round(filteredCourses.reduce((acc, c) => acc + calculateAvg(c.id), 0) / filteredCourses.length)
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 no-print">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Summary Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 dark:bg-blue-950 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
            <Lucide.Trophy className="absolute -right-6 -bottom-6 opacity-10" size={180} />
            <p className="text-blue-300 text-[10px] font-black uppercase tracking-widest mb-2">{t('avgGrade')}</p>
            <h4 className="text-7xl font-black tracking-tighter mb-8">{generalAvg}%</h4>
            <div className="space-y-4 pt-6 border-t border-white/10">
               <div className="flex justify-between items-center">
                 <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Estatus</span>
                 <span className="px-3 py-1 bg-white/10 rounded-full text-[9px] font-black uppercase tracking-widest">
                   {generalAvg >= 80 ? 'Excelente' : generalAvg >= 60 ? 'Regular' : 'En Riesgo'}
                 </span>
               </div>
            </div>
            <button 
              onClick={() => setShowCertificate(true)}
              className="w-full mt-10 bg-white text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl"
            >
              {t('genCertificate')}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Metas Académicas</h4>
             <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                   <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-blue-600 shadow-sm">🎯</div>
                   <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 leading-relaxed">Mantén tu promedio arriba del 90% para calificar a becas.</p>
                </div>
             </div>
          </div>
        </div>

        {/* Right: Courses List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
               <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('taskTimeline')}</h3>
               <select 
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value)}
                >
                  <option value="all">Todo el Historial</option>
                  <option value="2025-1">Ciclo 2025-1</option>
                  <option value="2024-2">Ciclo 2024-2</option>
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCourses.map(course => {
                const avg = calculateAvg(course.id);
                return (
                  <div key={course.id} className="p-6 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-700 flex flex-col justify-between group hover:border-blue-300 transition-all">
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${course.isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                        {course.isActive ? '📘' : '📚'}
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-black text-slate-800 dark:text-slate-100 truncate">{course.name}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{course.period}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-end">
                       <div>
                         <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Nota Final</p>
                         <p className={`text-2xl font-black ${avg >= 60 ? 'text-green-600' : 'text-slate-900 dark:text-slate-100'}`}>{avg}%</p>
                       </div>
                       <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${course.isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'}`}>
                         {course.isActive ? t('activeCourses') : t('pastCourses')}
                       </span>
                    </div>
                  </div>
                );
              })}
              {filteredCourses.length === 0 && (
                <div className="col-span-2 py-20 text-center">
                  <p className="text-slate-400 font-bold italic text-xs uppercase tracking-widest">{t('noHistory')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Certificado Imprimible */}
      {showCertificate && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center z-[100] p-4 print:p-0">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] p-12 shadow-2xl animate-in zoom-in-95 no-print">
             <div className="flex justify-between items-center mb-10 no-print">
                <button onClick={() => window.print()} className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3">
                   <Lucide.Printer size={18} /> Imprimir Certificación
                </button>
                <button onClick={() => setShowCertificate(false)} className="text-slate-400 hover:text-slate-900 text-4xl">×</button>
             </div>
             
             <div className="border-8 border-slate-100 p-8 rounded-[2rem] bg-white certificate-border min-h-[600px] flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center text-white mb-6">
                   <Lucide.GraduationCap size={48} />
                </div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-2">Certificación Académica</h1>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-10">EduControl Pro - Institución Educativa</p>
                
                <div className="max-w-xl space-y-6 mb-12">
                   <p className="text-slate-800 text-lg">Se hace constar que el estudiante:</p>
                   <p className="text-3xl font-black text-slate-900 underline decoration-blue-600 underline-offset-8">{currentUser?.name}</p>
                   <p className="text-slate-800 leading-relaxed">Ha completado satisfactoriamente sus estudios durante el ciclo académico {periodFilter === 'all' ? 'Completo' : periodFilter}, obteniendo un promedio global de rendimiento de:</p>
                   <div className="text-6xl font-black text-slate-900">{generalAvg}%</div>
                </div>

                <div className="grid grid-cols-2 gap-20 w-full mt-auto pt-10 px-20">
                   <div className="border-t-2 border-slate-900 pt-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Secretaría Académica</p>
                   </div>
                   <div className="border-t-2 border-slate-900 pt-4 flex flex-col items-center">
                      <Lucide.QrCode size={48} className="mb-2" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Verificación Digital</p>
                   </div>
                </div>
             </div>
          </div>
          
          {/* Estructura optimizada para la impresión real */}
          <div className="hidden print:block print-only w-full h-full bg-white p-20">
             <div className="border-[20px] border-slate-900 p-12 rounded-none bg-white min-h-screen flex flex-col items-center text-center">
                <h1 className="text-5xl font-black uppercase mb-10">Certificación Académica</h1>
                <p className="text-2xl mb-10 italic">A quien interese:</p>
                <p className="text-xl mb-10">El infrascrito Director de **EduControl Pro** certifica que el alumno:</p>
                <p className="text-4xl font-black mb-10 underline">{currentUser?.name}</p>
                <p className="text-xl mb-20">Aprobó satisfactoriamente sus cursos con un promedio final de **{generalAvg}%**.</p>
                <div className="w-full grid grid-cols-2 mt-auto">
                   <div className="text-center pt-8 border-t border-black">Director General</div>
                   <div className="text-center pt-8 border-t border-black">Secretario Académico</div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksView;
