
import React, { useState } from 'react';
import { AppState, UserDocs, DocStatus, UserRole } from '../types';
import * as Lucide from 'lucide-react';

interface RegistrarViewProps {
  state: AppState;
  onUpdateDocs: (docs: UserDocs[]) => void;
  t: (key: any) => string;
}

const RegistrarView: React.FC<RegistrarViewProps> = ({ state, onUpdateDocs, t }) => {
  const { users, documents, submissions, courses, enrollments } = state;
  const students = users.filter(u => u.role === UserRole.STUDENT);
  const [selectedStudentForCert, setSelectedStudentForCert] = useState<string | null>(null);

  const updateDocStatus = (userId: string, field: keyof UserDocs, newStatus: DocStatus) => {
    const updated = documents.map(d => 
      d.userId === userId ? { ...d, [field]: newStatus } : d
    );
    onUpdateDocs(updated);
  };

  const getStudentAverage = (studentId: string) => {
    const studentSubmissions = submissions.filter(s => s.studentId === studentId && s.grade !== undefined);
    if (studentSubmissions.length === 0) return 0;
    const sum = studentSubmissions.reduce((acc, s) => acc + (s.grade || 0), 0);
    return (sum / studentSubmissions.length).toFixed(1);
  };

  const getStatusIcon = (status: DocStatus) => {
    switch (status) {
      case DocStatus.COMPLETE: return <Lucide.CheckCircle2 className="text-green-500" size={16} />;
      case DocStatus.REVIEW: return <Lucide.Clock className="text-blue-500" size={16} />;
      case DocStatus.MISSING: return <Lucide.AlertCircle className="text-red-500" size={16} />;
    }
  };

  const DocToggle = ({ userId, field, current }: { userId: string, field: keyof UserDocs, current: DocStatus }) => (
    <div className="flex items-center gap-1">
      {Object.values(DocStatus).map(status => (
        <button
          key={status}
          onClick={() => updateDocStatus(userId, field, status)}
          className={`w-6 h-6 rounded-md flex items-center justify-center transition-all ${
            current === status 
            ? 'bg-slate-900 text-white scale-110' 
            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
          }`}
          title={status}
        >
          {status === DocStatus.COMPLETE ? '✓' : status === DocStatus.REVIEW ? '?' : '!'}
        </button>
      ))}
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-10">
        <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('documentation')}</h3>
        <div className="flex gap-4">
           <span className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 dark:text-slate-500">
             <div className="w-3 h-3 bg-red-500 rounded-full"></div> {t('pending')}
           </span>
           <span className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 dark:text-slate-500">
             <div className="w-3 h-3 bg-green-500 rounded-full"></div> {t('allComplete')}
           </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th className="py-6 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Alumno</th>
              <th className="py-6 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('docIdPhoto')}</th>
              <th className="py-6 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('docBirthCert')}</th>
              <th className="py-6 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('docGrades')}</th>
              <th className="py-6 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('docEnroll')}</th>
              <th className="py-6 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Certificado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {students.map(student => {
              const doc = documents.find(d => d.userId === student.id) || {
                userId: student.id,
                idPhoto: DocStatus.MISSING,
                birthCertificate: DocStatus.MISSING,
                previousGrades: DocStatus.MISSING,
                enrollmentForm: DocStatus.MISSING
              };
              
              const isComplete = doc.idPhoto === DocStatus.COMPLETE && 
                                doc.birthCertificate === DocStatus.COMPLETE && 
                                doc.previousGrades === DocStatus.COMPLETE && 
                                doc.enrollmentForm === DocStatus.COMPLETE;

              return (
                <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center font-black text-slate-500 dark:text-slate-400">{student.name.charAt(0)}</div>
                      <span className="text-sm font-black text-slate-800 dark:text-slate-100">{student.name}</span>
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(doc.idPhoto)}
                      <DocToggle userId={student.id} field="idPhoto" current={doc.idPhoto} />
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(doc.birthCertificate)}
                      <DocToggle userId={student.id} field="birthCertificate" current={doc.birthCertificate} />
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(doc.previousGrades)}
                      <DocToggle userId={student.id} field="previousGrades" current={doc.previousGrades} />
                    </div>
                  </td>
                  <td className="py-6 px-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(doc.enrollmentForm)}
                      <DocToggle userId={student.id} field="enrollmentForm" current={doc.enrollmentForm} />
                    </div>
                  </td>
                  <td className="py-6 px-4 text-right">
                    <button 
                      onClick={() => setSelectedStudentForCert(student.id)}
                      disabled={!isComplete}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        isComplete 
                        ? 'bg-slate-900 dark:bg-blue-600 text-white hover:bg-blue-600 dark:hover:bg-blue-700 shadow-lg shadow-slate-100 dark:shadow-none' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {t('genCertificate')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedStudentForCert && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4 no-print">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-12 max-w-4xl w-full shadow-2xl animate-in zoom-in-95 border border-slate-200 dark:border-slate-800 relative">
            <button onClick={() => setSelectedStudentForCert(null)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 text-4xl font-light">×</button>
            
            <div className="certificate-border p-12 border-[15px] border-double border-slate-900 dark:border-slate-100 text-center space-y-10">
              <div className="space-y-4">
                <h2 className="text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tighter uppercase">{t('certificateOfStudies')}</h2>
                <div className="h-1 w-32 bg-slate-900 dark:bg-slate-100 mx-auto"></div>
              </div>

              <p className="text-xl font-medium text-slate-700 dark:text-slate-300 italic">{t('certifyThat')}</p>
              
              <h1 className="text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight underline decoration-slate-200 dark:decoration-slate-800 underline-offset-8">
                {users.find(u => u.id === selectedStudentForCert)?.name}
              </h1>

              <p className="text-lg text-slate-700 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
                {t('hasCompleted')} <span className="font-bold">2025-1</span>.
              </p>

              <div className="grid grid-cols-2 gap-12 pt-10">
                <div className="text-center">
                  <p className="text-4xl font-black text-slate-900 dark:text-slate-100">{getStudentAverage(selectedStudentForCert)}</p>
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">{t('avgGrade')}</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-black text-slate-900 dark:text-slate-100">
                    {enrollments.filter(e => e.studentId === selectedStudentForCert).length}
                  </p>
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">{t('statsCursos')}</p>
                </div>
              </div>

              <div className="pt-16 flex justify-between items-end">
                <div className="text-left">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('issuedOn')}</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{new Date().toLocaleDateString()}</p>
                </div>
                <div className="text-center border-t border-slate-900 dark:border-slate-100 pt-4 w-64">
                  <p className="text-[10px] font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest">{t('signature')}</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => window.print()}
              className="w-full mt-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 dark:shadow-none hover:bg-blue-700 transition-all"
            >
              Imprimir Certificado
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegistrarView;
