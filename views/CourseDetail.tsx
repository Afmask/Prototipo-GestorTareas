import React, { useState } from 'react';
import { AppState, Task, Submission, UserRole, Announcement, Attachment, AttachmentType, Module, AttendanceRecord, AttendanceStatus, Resource } from '../types';

interface CourseDetailProps {
  courseId: string;
  state: AppState;
  t: (key: any) => string;
  onUpdateModules: (modules: Module[]) => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onUpdateSubmissions: (submissions: Submission[]) => void;
  onUpdateAnnouncements: (announcements: Announcement[]) => void;
  onUpdateAttendance: (attendance: AttendanceRecord[]) => void;
  onUpdateResources: (resources: Resource[]) => void;
  onBack: () => void;
}

const CourseDetail: React.FC<CourseDetailProps> = ({ 
  courseId, state, t, onUpdateModules, onUpdateTasks, onUpdateSubmissions, onUpdateAnnouncements, onUpdateAttendance, onUpdateResources, onBack 
}) => {
  const { currentUser, courses, tasks, submissions, users, announcements, modules, attendance, enrollments, resources } = state;
  const course = courses.find(c => c.id === courseId);
  const courseModules = modules.filter(m => m.courseId === courseId).sort((a, b) => a.order - b.order);
  const courseAnnouncements = announcements.filter(a => a.courseId === courseId);
  const courseEnrollments = enrollments.filter(e => e.courseId === courseId);
  const courseStudents = users.filter(u => courseEnrollments.some(e => e.studentId === u.id));
  const courseResources = resources.filter(r => r.courseId === courseId);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'content' | 'resources' | 'attendance' | 'grading'>('content');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [showAnnModal, setShowAnnModal] = useState(false);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(
    courseModules.reduce((acc, m) => ({ ...acc, [m.id]: true }), {})
  );

  // Form State
  const [newModuleName, setNewModuleName] = useState('');
  const [taskForm, setTaskForm] = useState({ id: '', title: '', description: '', dueDate: '', maxPoints: 10, moduleId: '' });
  const [newAnn, setNewAnn] = useState({ title: '', content: '', isUrgent: false });
  const [resourceForm, setResourceForm] = useState({ title: '', type: AttachmentType.FILE, url: '', description: '', moduleId: '' });
  const [selectedTaskToView, setSelectedTaskToView] = useState<Task | null>(null);

  // Submission State
  const [activeSubmissionTaskId, setActiveSubmissionTaskId] = useState<string | null>(null);
  const [submissionContent, setSubmissionContent] = useState('');
  const [submissionAttachments, setSubmissionAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Teacher Grading State
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [grade, setGrade] = useState<number>(0);
  const [feedback, setFeedback] = useState('');

  // Attendance State
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

  if (!course) return <div className="p-8 dark:text-slate-100">Curso no encontrado.</div>;

  const isTeacher = currentUser?.role === UserRole.TEACHER && course.teacherId === currentUser.id;

  const getCourseStats = () => {
    const courseTasks = tasks.filter(t => t.courseId === courseId);
    const courseSubmissions = submissions.filter(s => courseTasks.some(ct => ct.id === s.taskId));
    const pendingGrades = courseSubmissions.filter(s => s.grade === undefined).length;
    return {
      students: courseStudents.length,
      tasks: courseTasks.length,
      pending: pendingGrades
    };
  };

  const courseStats = getCourseStats();

  const toggleModule = (id: string) => {
    setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getCourseProgress = () => {
    if (currentUser?.role !== UserRole.STUDENT) return null;
    const courseTasks = tasks.filter(t => t.courseId === courseId);
    if (courseTasks.length === 0) return 0;
    const mySubmissions = submissions.filter(s => s.studentId === currentUser.id && courseTasks.some(ct => ct.id === s.taskId));
    return Math.round((mySubmissions.length / courseTasks.length) * 100);
  };

  const progress = getCourseProgress();

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditingTask) {
      const updatedTasks = tasks.map(tk => tk.id === taskForm.id ? {
        ...tk,
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate,
        maxPoints: taskForm.maxPoints,
        category: taskForm.category as any
      } : tk);
      onUpdateTasks(updatedTasks);
    } else {
      const taskId = 't' + Date.now();
      const task: Task = { 
        id: taskId, 
        courseId, 
        moduleId: taskForm.moduleId,
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate,
        maxPoints: taskForm.maxPoints,
        category: taskForm.category as any
      };
      
      const updatedModules = modules.map(m => 
        m.id === taskForm.moduleId ? { ...m, taskIds: [...m.taskIds, taskId] } : m
      );

      onUpdateTasks([...tasks, task]);
      onUpdateModules(updatedModules);
    }
    
    setShowTaskModal(false);
    setIsEditingTask(false);
    setTaskForm({ id: '', title: '', description: '', dueDate: '', maxPoints: 10, moduleId: '' });
  };

  const openEditTask = (task: Task) => {
    setTaskForm({
      id: task.id,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      maxPoints: task.maxPoints,
      moduleId: modules.find(m => m.taskIds.includes(task.id))?.id || ''
    });
    setIsEditingTask(true);
    setShowTaskModal(true);
  };

  const handlePostAnn = (e: React.FormEvent) => {
    e.preventDefault();
    const ann: Announcement = {
      id: 'a' + Date.now(),
      courseId,
      teacherId: currentUser!.id,
      date: new Date().toISOString().split('T')[0],
      ...newAnn
    };
    onUpdateAnnouncements([...announcements, ann]);
    setShowAnnModal(false);
    setNewAnn({ title: '', content: '', isUrgent: false });
  };

  const handleSubmitTask = (taskId: string) => {
    const sub: Submission = {
      id: 's' + Date.now(),
      taskId,
      studentId: currentUser!.id,
      content: submissionContent,
      attachments: submissionAttachments,
      submittedAt: new Date().toISOString().split('T')[0],
    };
    onUpdateSubmissions([...submissions, sub]);
    setActiveSubmissionTaskId(null);
    setSubmissionContent('');
    setSubmissionAttachments([]);
  };

  const handleGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;
    const updated = submissions.map(s => s.id === gradingSubmission.id ? { ...s, grade, feedback } : s);
    onUpdateSubmissions(updated);
    setGradingSubmission(null);
  };

  const handleAttendance = (studentId: string, status: AttendanceStatus) => {
    const existing = attendance.find(a => a.courseId === courseId && a.studentId === studentId && a.date === attendanceDate);
    if (existing) {
      onUpdateAttendance(attendance.map(a => a.id === existing.id ? { ...a, status } : a));
    } else {
      const newRecord: AttendanceRecord = {
        id: 'att' + Date.now() + Math.random(),
        courseId,
        studentId,
        date: attendanceDate,
        status
      };
      onUpdateAttendance([...attendance, newRecord]);
    }
  };

  const simulateFileUpload = (type: AttachmentType) => {
    setIsUploading(true);
    setTimeout(() => {
      const titles = {
        [AttachmentType.FILE]: "Tarea_Final.pdf",
        [AttachmentType.ZIP]: "Codigo_Fuente.zip",
        [AttachmentType.VIDEO]: "Explicacion.mp4",
        [AttachmentType.LINK]: "Repositorio_Git"
      };
      const newAttach: Attachment = {
        id: 'att' + Date.now(),
        type: type,
        title: titles[type] || "Archivo",
        url: "#"
      };
      setSubmissionAttachments([...submissionAttachments, newAttach]);
      setIsUploading(false);
    }, 1000);
  };

  const renderContent = () => (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-3 space-y-6">
        {courseModules.length > 0 ? courseModules.map(module => (
          <div key={module.id} className="bg-white rounded-[2rem] shadow-sm border border-slate-300 overflow-hidden">
            <div 
              onClick={() => toggleModule(module.id)}
              className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border-b border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center gap-3">
                <span className={`text-slate-400 text-[10px] transition-transform duration-300 ${expandedModules[module.id] ? 'rotate-90' : ''}`}>▶</span>
                <h3 className="text-[11px] font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{module.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase">{module.taskIds.length} Actividades</span>
                {isTeacher && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsEditingTask(false); setShowTaskModal(true); setTaskForm({ ...taskForm, moduleId: module.id }); }}
                    className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:text-blue-600 hover:border-blue-600 flex items-center justify-center font-black transition-all shadow-sm"
                  >
                    +
                  </button>
                )}
              </div>
            </div>

            {expandedModules[module.id] && (
              <div className="divide-y divide-slate-200">
                {module.taskIds.length > 0 ? module.taskIds.map(taskId => {
                  const task = tasks.find(t => t.id === taskId);
                  if (!task) return null;
                  const mySubmission = submissions.find(s => s.taskId === taskId && s.studentId === currentUser?.id);
                  const isGraded = mySubmission?.grade !== undefined;
                  const isOverdue = new Date(task.dueDate) < new Date() && !mySubmission;

                  return (
                    <div 
                      key={taskId} 
                      onClick={() => setSelectedTaskToView(task)}
                      className="flex items-center gap-6 p-5 hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shadow-sm border ${mySubmission ? 'bg-green-100 text-green-800 border-green-200' : isOverdue ? 'bg-red-100 text-red-800 border-red-200' : 'bg-blue-100 text-blue-800 border-blue-200'}`}>
                        {mySubmission ? '✓' : isOverdue ? '⚠️' : '📝'}
                      </div>
                      <div className="flex-1">
                        <p className="font-black text-slate-900 text-sm group-hover:text-blue-600 transition-colors">{task.title}</p>
                        <p className={`text-[10px] font-bold uppercase mt-0.5 ${isOverdue ? 'text-red-700' : 'text-slate-700'}`}>
                          {t('due')}: {task.dueDate} • {task.maxPoints} pts
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {isTeacher && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); openEditTask(task); }}
                            className="p-2 text-slate-700 hover:text-blue-600 hover:bg-blue-100 rounded-xl transition-all border border-transparent hover:border-blue-200"
                            title={t('editTask')}
                          >
                            ✏️
                          </button>
                        )}
                        {mySubmission && (
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isGraded ? 'bg-green-100 text-green-900 border border-green-300' : 'bg-blue-100 text-blue-900 border border-blue-300'}`}>
                            {isGraded ? `${mySubmission.grade}/${task.maxPoints}` : t('submitted')}
                          </span>
                        )}
                        {!mySubmission && (
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isOverdue ? 'bg-red-100 text-red-900 border border-red-300' : 'bg-slate-200 text-slate-800 border border-slate-300'}`}>
                            {isOverdue ? 'Vencida' : t('pending')}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }) : (
                  <div className="p-8 text-center text-slate-600 text-xs font-bold uppercase tracking-widest italic opacity-80">
                    Sin actividades
                  </div>
                )}
              </div>
            )}
          </div>
        )) : (
          <div className="p-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-300">
            <span className="text-6xl mb-6 block">📂</span>
            <p className="text-slate-700 font-black uppercase tracking-widest italic">{t('noHistory')}</p>
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-300">
          <h3 className="text-xs font-black text-slate-900 mb-6 uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-700 rounded-full"></span> {t('announcements')}
          </h3>
          <div className="space-y-4">
            {courseAnnouncements.map(ann => (
              <div key={ann.id} className={`p-4 rounded-2xl border transition-all ${ann.isUrgent ? 'bg-red-50 border-red-300 shadow-sm' : 'bg-slate-50 border-slate-200'}`}>
                <h4 className="font-black text-[11px] text-slate-950 uppercase tracking-tight mb-1">{ann.title}</h4>
                <p className="text-[10px] text-slate-900 line-clamp-3 leading-relaxed font-bold">{ann.content}</p>
                <p className="text-[8px] text-slate-700 font-black text-right mt-2 uppercase">{ann.date}</p>
              </div>
            ))}
            {courseAnnouncements.length === 0 && (
              <p className="text-center text-[10px] text-slate-700 font-bold uppercase py-6 italic opacity-80">Sin avisos</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderResources = () => (
    <div className="space-y-6">
      {courseModules.map(module => {
        const moduleResources = courseResources.filter(r => r.moduleId === module.id);
        return (
          <div key={module.id} className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{module.name}</h3>
              {isTeacher && (
                <button 
                  onClick={() => { setResourceForm({ ...resourceForm, moduleId: module.id }); setShowResourceModal(true); }}
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-blue-100"
                >
                  + {t('addResource')}
                </button>
              )}
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {moduleResources.map(res => (
                <a 
                  key={res.id} 
                  href={res.url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-700 hover:border-blue-300 transition-all flex items-center gap-4 group"
                >
                  <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform">
                    {res.type === AttachmentType.VIDEO ? '🎬' : res.type === AttachmentType.FILE ? '📄' : '🔗'}
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">{res.title}</p>
                    <p className="text-[10px] text-slate-500 font-bold">{res.description || 'Sin descripción'}</p>
                  </div>
                </a>
              ))}
              {moduleResources.length === 0 && (
                <p className="col-span-2 text-center py-8 text-[10px] font-bold text-slate-400 uppercase italic">Sin recursos</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderAttendance = () => (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-300 space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest">{t('attendance')}</h3>
        <div className="flex items-center gap-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fecha:</label>
          <input 
            type="date" 
            className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-black outline-none"
            value={attendanceDate}
            onChange={e => setAttendanceDate(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Alumno</th>
              <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t('status')}</th>
              <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {courseStudents.map(student => {
              const record = attendance.find(a => a.courseId === courseId && a.studentId === student.id && a.date === attendanceDate);
              
              return (
                <tr key={student.id}>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-500 text-xs">{student.name.charAt(0)}</div>
                      <span className="text-sm font-bold text-slate-800">{student.name}</span>
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    {record ? (
                      <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase border ${
                        record.status === AttendanceStatus.PRESENT ? 'bg-green-50 text-green-700 border-green-200' :
                        record.status === AttendanceStatus.ABSENT ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-orange-50 text-orange-700 border-orange-200'
                      }`}>
                        {t(record.status.toLowerCase())}
                      </span>
                    ) : (
                      <span className="text-[8px] font-black text-slate-400 uppercase">Sin registro</span>
                    )}
                  </td>
                  <td className="py-4 text-right">
                    {isTeacher && (
                      <div className="flex justify-end gap-1">
                        <button onClick={() => handleAttendance(student.id, AttendanceStatus.PRESENT)} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all ${record?.status === AttendanceStatus.PRESENT ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-green-100 hover:text-green-600'}`}>P</button>
                        <button onClick={() => handleAttendance(student.id, AttendanceStatus.ABSENT)} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all ${record?.status === AttendanceStatus.ABSENT ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-red-100 hover:text-red-600'}`}>A</button>
                        <button onClick={() => handleAttendance(student.id, AttendanceStatus.LATE)} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-all ${record?.status === AttendanceStatus.LATE ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-orange-100 hover:text-orange-600'}`}>T</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderGrading = () => (
    <div className="space-y-8">
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-300">
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest mb-8">{t('gradeSubmissions')}</h3>
        
        <div className="space-y-6">
          {tasks.filter(tk => tk.courseId === courseId).map(task => {
            const taskSubmissions = submissions.filter(s => s.taskId === task.id);
            const gradedCount = taskSubmissions.filter(s => s.grade !== undefined).length;
            
            return (
              <div key={task.id} className="border border-slate-200 rounded-3xl overflow-hidden">
                <div className="bg-slate-50 p-5 flex justify-between items-center border-b border-slate-200">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight">{task.title}</h4>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{gradedCount} / {taskSubmissions.length} calificados</p>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {taskSubmissions.map(sub => {
                    const student = users.find(u => u.id === sub.studentId);
                    return (
                      <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-500">{student?.name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{student?.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase font-black">Entregado: {sub.submittedAt}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          {sub.grade !== undefined ? (
                            <span className="text-lg font-black text-green-600">{sub.grade} / {task.maxPoints}</span>
                          ) : (
                            <span className="text-[10px] font-black text-orange-600 uppercase">Pendiente</span>
                          )}
                          <button 
                            onClick={() => { setGradingSubmission(sub); setGrade(sub.grade || 0); setFeedback(sub.feedback || ''); }}
                            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all"
                          >
                            {sub.grade !== undefined ? 'Editar' : 'Calificar'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {taskSubmissions.length === 0 && (
                    <p className="p-8 text-center text-xs font-bold text-slate-400 uppercase italic">Sin entregas</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center gap-6 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
        <div className="flex items-center gap-4 flex-1">
          <button onClick={onBack} className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-800 font-black">←</button>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tighter uppercase tracking-widest">{course.name}</h2>
            <p className="text-slate-700 dark:text-slate-400 text-xs font-bold uppercase mt-1">Instructor: {users.find(u => u.id === course.teacherId)?.name}</p>
          </div>
        </div>

        {isTeacher && (
          <div className="hidden lg:flex gap-8 px-8 border-x border-slate-100 dark:border-slate-800">
            <div className="text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">{t('statsAlumnos')}</p>
              <p className="text-lg font-black text-slate-800 dark:text-slate-100">{courseStats.students}</p>
            </div>
            <div className="text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">{t('tasks')}</p>
              <p className="text-lg font-black text-slate-800 dark:text-slate-100">{courseStats.tasks}</p>
            </div>
            <div className="text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">Pendientes</p>
              <p className="text-lg font-black text-orange-600">{courseStats.pending}</p>
            </div>
          </div>
        )}

        {currentUser?.role === UserRole.STUDENT && progress !== null && (
          <div className="hidden lg:flex flex-col justify-center gap-2 px-8 border-x border-slate-100 dark:border-slate-800 min-w-[200px]">
            <div className="flex justify-between items-center">
              <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase">Progreso del Curso</p>
              <p className="text-[10px] font-black text-blue-600 dark:text-blue-400">{progress}%</p>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-1000" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
        
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl shadow-inner">
          <button 
            onClick={() => setActiveTab('content')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'content' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            {t('modules')}
          </button>
          <button 
            onClick={() => setActiveTab('resources')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'resources' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            {t('resources')}
          </button>
          <button 
            onClick={() => setActiveTab('attendance')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'attendance' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            {t('attendance')}
          </button>
          {isTeacher && (
            <button 
              onClick={() => setActiveTab('grading')}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'grading' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              {t('grading')}
            </button>
          )}
        </div>

        {isTeacher && activeTab === 'content' && (
          <div className="flex gap-3">
            <button onClick={() => setShowAnnModal(true)} className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all font-bold text-xs uppercase shadow-sm border border-slate-200 dark:border-slate-700">📢</button>
            <button onClick={() => setShowModuleModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-100 dark:shadow-none">+ {t('createModule')}</button>
          </div>
        )}
      </div>

      {activeTab === 'content' && renderContent()}
      {activeTab === 'resources' && renderResources()}
      {activeTab === 'attendance' && renderAttendance()}
      {activeTab === 'grading' && renderGrading()}

      {/* MODAL: Resource */}
      {showResourceModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 border border-slate-200 dark:border-slate-800">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-8 tracking-tighter uppercase">{t('addResource')}</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const newRes: Resource = {
                id: 'res' + Date.now(),
                courseId,
                moduleId: resourceForm.moduleId,
                title: resourceForm.title,
                type: resourceForm.type,
                url: resourceForm.url,
                description: resourceForm.description
              };
              onUpdateResources([...resources, newRes]);
              setShowResourceModal(false);
              setResourceForm({ title: '', type: AttachmentType.FILE, url: '', description: '', moduleId: '' });
            }} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Título</label>
                <input required className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 text-sm font-black text-slate-950 dark:text-slate-100 focus:ring-4 focus:ring-blue-100 outline-none" value={resourceForm.title} onChange={e => setResourceForm({...resourceForm, title: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Tipo</label>
                <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 text-sm font-black text-slate-950 dark:text-slate-100 focus:ring-4 focus:ring-blue-100 outline-none" value={resourceForm.type} onChange={e => setResourceForm({...resourceForm, type: e.target.value as any})}>
                  <option value={AttachmentType.FILE}>Archivo (PDF/Doc)</option>
                  <option value={AttachmentType.VIDEO}>Video</option>
                  <option value={AttachmentType.LINK}>Enlace Externo</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">URL / Enlace</label>
                <input required className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 text-sm font-black text-slate-950 dark:text-slate-100 focus:ring-4 focus:ring-blue-100 outline-none" value={resourceForm.url} onChange={e => setResourceForm({...resourceForm, url: e.target.value})} />
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setShowResourceModal(false)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Grading */}
      {gradingSubmission && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center z-[80] p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 border border-slate-200">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Calificar Entrega</h3>
              <button onClick={() => setGradingSubmission(null)} className="text-slate-400 hover:text-slate-900 text-3xl font-light">×</button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Contenido de la entrega:</p>
                <p className="text-sm text-slate-800 font-bold whitespace-pre-wrap">{gradingSubmission.content}</p>
              </div>

              <form onSubmit={handleGrade} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('points')}</label>
                    <input 
                      type="number" 
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none"
                      value={grade}
                      onChange={e => setGrade(parseInt(e.target.value))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('feedback')}</label>
                  <textarea 
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 h-32 resize-none focus:ring-4 focus:ring-blue-100 outline-none"
                    value={feedback}
                    onChange={e => setFeedback(e.target.value)}
                    placeholder="Escribe comentarios para el alumno..."
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setGradingSubmission(null)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                  <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100">{t('save')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Task Details & Submission */}
      {selectedTaskToView && !showTaskModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] p-10 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 border border-slate-300">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{selectedTaskToView.title}</h3>
                <p className="text-[11px] text-slate-700 font-black uppercase tracking-widest mt-1">
                  {t('due')}: {selectedTaskToView.dueDate} • {selectedTaskToView.maxPoints} pts
                </p>
              </div>
              <button onClick={() => { setSelectedTaskToView(null); setActiveSubmissionTaskId(null); }} className="text-slate-400 hover:text-slate-950 text-4xl font-light">×</button>
            </div>

            <div className="space-y-8">
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-200">
                <p className="text-slate-950 text-sm leading-relaxed font-bold whitespace-pre-wrap">{selectedTaskToView.description}</p>
              </div>

              {currentUser?.role === UserRole.STUDENT && (
                <div className="pt-8 border-t border-slate-200">
                  {(() => {
                    const mySub = submissions.find(s => s.taskId === selectedTaskToView.id && s.studentId === currentUser.id);
                    const isExpired = new Date(selectedTaskToView.dueDate) < new Date();

                    if (mySub) return (
                      <div className="space-y-6">
                        <div className="bg-green-50 border border-green-200 p-8 rounded-[2.5rem] flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-5">
                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm text-green-700 border border-green-100">✓</div>
                            <div>
                              <p className="text-green-900 font-black text-xs uppercase tracking-widest">{t('submitted')}</p>
                              <p className="text-green-700 text-[10px] font-bold uppercase">{mySub.submittedAt}</p>
                            </div>
                          </div>
                          {mySub.grade !== undefined && (
                            <div className="text-right">
                              <p className="text-green-900 font-black text-4xl tracking-tighter">{mySub.grade}<span className="text-sm font-normal text-green-600">/{selectedTaskToView.maxPoints}</span></p>
                            </div>
                          )}
                        </div>
                      </div>
                    );

                    if (activeSubmissionTaskId === selectedTaskToView.id) return (
                      <div className="space-y-6 animate-in slide-in-from-bottom-8">
                        {isExpired && (
                          <div className="p-4 bg-orange-100 border border-orange-300 rounded-2xl text-orange-900 text-xs font-black uppercase tracking-tighter text-center">
                            ⚠️ ATENCIÓN: Entrega fuera de tiempo
                          </div>
                        )}
                        <textarea 
                          className="w-full bg-slate-50 border border-slate-300 rounded-[2rem] p-6 text-sm h-40 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all resize-none shadow-inner text-slate-950 font-black placeholder-slate-400"
                          placeholder="Escribe tus comentarios aquí..."
                          value={submissionContent}
                          onChange={e => setSubmissionContent(e.target.value)}
                        />
                        <div className="grid grid-cols-4 gap-4 mb-8">
                          <button onClick={() => simulateFileUpload(AttachmentType.FILE)} className="p-4 bg-slate-50 hover:bg-slate-200 rounded-2xl border border-slate-300 text-2xl shadow-sm transition-all">📄</button>
                          <button onClick={() => simulateFileUpload(AttachmentType.ZIP)} className="p-4 bg-slate-50 hover:bg-slate-200 rounded-2xl border border-slate-300 text-2xl shadow-sm transition-all">📦</button>
                          <button onClick={() => simulateFileUpload(AttachmentType.VIDEO)} className="p-4 bg-slate-50 hover:bg-slate-200 rounded-2xl border border-slate-300 text-2xl shadow-sm transition-all">🎬</button>
                          <button onClick={() => simulateFileUpload(AttachmentType.LINK)} className="p-4 bg-slate-50 hover:bg-slate-200 rounded-2xl border border-slate-300 text-2xl shadow-sm transition-all">🔗</button>
                        </div>
                        <div className="flex gap-4">
                          <button onClick={() => setActiveSubmissionTaskId(null)} className="flex-1 py-4 text-slate-700 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                          <button onClick={() => handleSubmitTask(selectedTaskToView.id)} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200">{t('publish')}</button>
                        </div>
                      </div>
                    );

                    return (
                      <button 
                        onClick={() => setActiveSubmissionTaskId(selectedTaskToView.id)}
                        className={`w-full py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl transition-all active:scale-95 ${isExpired ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-100 text-white' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100 text-white'}`}
                      >
                        {isExpired ? 'Realizar Entrega Tardía' : t('startSubmission')}
                      </button>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Nueva Tarea / Editar Tarea */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 border border-slate-200">
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter uppercase">{isEditingTask ? t('editTask') : t('createTask')}</h3>
            <form onSubmit={handleTaskSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('name')}</label>
                <input required className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} placeholder="Título de la actividad" />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('description')}</label>
                <textarea className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 h-32 resize-none focus:ring-4 focus:ring-blue-100 outline-none" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} placeholder="Instrucciones detalladas..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Fecha</label>
                  <input type="date" required className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Puntos</label>
                  <input type="number" required className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none" value={taskForm.maxPoints} onChange={e => setTaskForm({...taskForm, maxPoints: parseInt(e.target.value)})} />
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setShowTaskModal(false)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Nuevo Comunicado */}
      {showAnnModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 border border-slate-200">
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter uppercase">{t('newAnnouncement')}</h3>
            <form onSubmit={handlePostAnn} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Título</label>
                <input required className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none" value={newAnn.title} onChange={e => setNewAnn({...newAnn, title: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Mensaje</label>
                <textarea className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 h-32 resize-none focus:ring-4 focus:ring-blue-100 outline-none" value={newAnn.content} onChange={e => setNewAnn({...newAnn, content: e.target.value})} />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="urgent" className="w-5 h-5 rounded-lg text-blue-600 focus:ring-blue-500" checked={newAnn.isUrgent} onChange={e => setNewAnn({...newAnn, isUrgent: e.target.checked})} />
                <label htmlFor="urgent" className="text-sm font-black text-red-600 uppercase tracking-widest">{t('urgent')}</label>
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setShowAnnModal(false)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100">{t('publish')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Nuevo Módulo */}
      {showModuleModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95 border border-slate-200">
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter uppercase">{t('createModule')}</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Nombre del Módulo</label>
                <input 
                  required 
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-black text-slate-950 focus:ring-4 focus:ring-blue-100 outline-none" 
                  value={newModuleName} 
                  onChange={e => setNewModuleName(e.target.value)} 
                  placeholder="e.g. Unidad 1: Introducción"
                />
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setShowModuleModal(false)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                <button 
                  onClick={() => {
                    const newMod: Module = {
                      id: 'm' + Date.now(),
                      courseId,
                      name: newModuleName,
                      order: modules.length + 1,
                      taskIds: []
                    };
                    onUpdateModules([...modules, newMod]);
                    setShowModuleModal(false);
                    setNewModuleName('');
                  }} 
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100"
                >
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
