
import React, { useState } from 'react';
import { AppState, Course, UserRole, Enrollment } from '../types';

interface CoursesManagementProps {
  state: AppState;
  onUpdateCourses: (courses: Course[]) => void;
  onUpdateEnrollments: (enrollments: Enrollment[]) => void;
  onViewCourse: (id: string) => void;
  t: (key: any) => string;
}

const CoursesManagement: React.FC<CoursesManagementProps> = ({ state, onUpdateCourses, onUpdateEnrollments, onViewCourse, t }) => {
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [courseData, setCourseData] = useState({ name: '', description: '', teacherId: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [teacherFilter, setTeacherFilter] = useState<string>('ALL');
  
  const { currentUser, courses, users, enrollments } = state;
  const teachers = users.filter(u => u.role === UserRole.TEACHER);
  const students = users.filter(u => u.role === UserRole.STUDENT);

  const isAdmin = currentUser?.role === UserRole.ADMIN;

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const newCourse: Course = {
      id: 'c' + Date.now(),
      name: courseData.name,
      description: courseData.description,
      teacherId: courseData.teacherId || (currentUser?.role === UserRole.TEACHER ? currentUser.id : ''),
      period: '2025-1',
      isActive: true,
    };
    onUpdateCourses([...courses, newCourse]);
    setShowAddCourse(false);
    setCourseData({ name: '', description: '', teacherId: '' });
  };

  const handleEnroll = (courseId: string, studentId: string) => {
    const exists = enrollments.some(e => e.courseId === courseId && e.studentId === studentId);
    if (exists) return alert(t('studentEnrolledAlert') || 'Alumno ya inscrito');
    
    const newEnroll: Enrollment = {
      id: 'e' + Date.now(),
      courseId,
      studentId
    };
    onUpdateEnrollments([...enrollments, newEnroll]);
  };

  const filteredCourses = (isAdmin 
    ? courses 
    : currentUser?.role === UserRole.TEACHER 
      ? courses.filter(c => currentUser ? c.teacherId === currentUser.id : false)
      : courses.filter(c => enrollments.some(e => e.courseId === c.id && e.studentId === currentUser?.id))
  ).filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTeacher = teacherFilter === 'ALL' || c.teacherId === teacherFilter;
    return matchesSearch && matchesTeacher;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-xl font-black text-slate-800 tracking-tighter uppercase tracking-widest">{t('coursePortfolio')}</h2>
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
          {isAdmin && (
            <select 
              className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-4 focus:ring-blue-100 transition-all"
              value={teacherFilter}
              onChange={e => setTeacherFilter(e.target.value)}
            >
              <option value="ALL">{t('filterByTeacher')}</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          )}
          {isAdmin && (
            <button 
              onClick={() => setShowAddCourse(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 transition-all font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-100"
            >
              + {t('createCourse')}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCourses.map(course => {
          const teacher = users.find(u => u.id === course.teacherId);
          const enrolledCount = enrollments.filter(e => e.courseId === course.id).length;
          
          return (
            <div key={course.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:shadow-xl transition-all flex flex-col group">
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-[1.5rem] flex items-center justify-center text-2xl transition-transform group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">📚</div>
                {isAdmin && (
                  <button 
                    onClick={() => onUpdateCourses(courses.filter(c => c.id !== course.id))}
                    className="text-slate-300 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl"
                  >
                    ×
                  </button>
                )}
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2 tracking-tight group-hover:text-blue-600 transition-colors">{course.name}</h3>
              <p className="text-slate-400 text-xs mb-6 line-clamp-2 flex-1 font-medium leading-relaxed">{course.description}</p>
              
              <div className="pt-6 border-t border-slate-50 flex items-center justify-between mb-8">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black mb-1">{t('roleTeacher')}</p>
                  <p className="text-slate-700 font-bold text-xs">{teacher?.name || t('unassigned')}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black mb-1">{t('statsAlumnos')}</p>
                  <p className="text-slate-700 font-bold text-xs">{enrolledCount}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => onViewCourse(course.id)}
                  className="w-full py-3.5 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-50 hover:bg-blue-700 active:scale-95"
                >
                  {t('viewTasks')}
                </button>
                {isAdmin && (
                  <select 
                    onChange={(e) => handleEnroll(course.id, e.target.value)}
                    className="w-full py-3.5 bg-slate-50 text-slate-950 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest px-4 outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                    defaultValue=""
                  >
                    <option value="" disabled>{t('enrollStudent')}</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showAddCourse && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <h3 className="text-2xl font-black text-slate-800 mb-8 tracking-tighter uppercase">{t('createCourse')}</h3>
            <form onSubmit={handleCreateCourse} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('courseName')}</label>
                <input 
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all placeholder-slate-400"
                  value={courseData.name}
                  onChange={e => setCourseData({...courseData, name: e.target.value})}
                  placeholder="e.g. Modern Physics"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('description')}</label>
                <textarea 
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 h-32 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all resize-none placeholder-slate-400"
                  value={courseData.description}
                  onChange={e => setCourseData({...courseData, description: e.target.value})}
                  placeholder="Detalles del curso..."
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('assignTeacher')}</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-950 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                  value={courseData.teacherId}
                  onChange={e => setCourseData({...courseData, teacherId: e.target.value})}
                >
                  <option value="">{t('unassigned')}</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4 mt-8">
                <button type="button" onClick={() => setShowAddCourse(false)} className="flex-1 py-4 text-slate-400 font-black uppercase tracking-widest text-xs">{t('cancel')}</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesManagement;
