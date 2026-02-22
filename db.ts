
import { UserRole, AppState, EventType, NotificationType, PaymentStatus, DocStatus, AttendanceStatus, AttachmentType, TaskCategory } from './types';

const DB_KEY = 'educontrol_db_v1';

const INITIAL_DATA: AppState = {
  currentUser: null,
  users: [
    { id: '1', name: 'Admin Root', email: 'admin@edu.com', role: UserRole.ADMIN, password: 'password123' },
    { id: '2', name: 'Prof. John Doe', email: 'john@edu.com', role: UserRole.TEACHER, password: 'password123' },
    { id: '3', name: 'Alice Smith', email: 'alice@edu.com', role: UserRole.STUDENT, password: 'password123' },
    { id: '4', name: 'Bob Johnson', email: 'bob@edu.com', role: UserRole.STUDENT, password: 'password123' },
  ],
  courses: [
    { id: 'c1', name: 'Matemática I', description: 'Introducción al Cálculo Diferencial e Integral', teacherId: '2', period: '2025-1', isActive: true },
    { id: 'c2', name: 'Programación III', description: 'Fundamentos de Algoritmos Avanzados', teacherId: '2', period: '2025-1', isActive: true },
    { id: 'ch1', name: 'Física Básica', description: 'Mecánica de Newton', teacherId: '2', period: '2024-2', isActive: false },
  ],
  modules: [
    { id: 'm1', courseId: 'c1', name: 'Semana 1: Límites y Continuidad', order: 1, taskIds: ['t1'] },
    { id: 'm2', courseId: 'c1', name: 'Semana 2: La Derivada', order: 2, taskIds: [] },
  ],
  enrollments: [
    { id: 'e1', studentId: '3', courseId: 'c1' },
    { id: 'e2', studentId: '3', courseId: 'c2' },
    { id: 'e3', studentId: '4', courseId: 'c1' },
    { id: 'eh1', studentId: '3', courseId: 'ch1' },
  ],
  tasks: [
    { id: 't1', courseId: 'c1', moduleId: 'm1', title: 'Hoja de Trabajo: Límites', description: 'Resolver ejercicios del 1 al 15 sobre límites laterales.', dueDate: '2025-05-15', maxPoints: 10, category: TaskCategory.HOMEWORK },
    { id: 'th1', courseId: 'ch1', moduleId: 'm_hist', title: 'Proyecto Cinemática', description: 'Análisis de tiro parabólico', dueDate: '2024-11-10', maxPoints: 100, category: TaskCategory.PROJECT },
  ],
  submissions: [
    { 
      id: 's_ontime', taskId: 't1', studentId: '3', content: 'Adjunto mi hoja de trabajo resuelta. Saludos.', submittedAt: '2025-05-14', grade: 10, feedback: 'Excelente trabajo.'
    },
    { 
      id: 's_hist', taskId: 'th1', studentId: '3', content: 'Proyecto final física.', submittedAt: '2024-11-09', grade: 95, feedback: 'Muy detallado.'
    },
    { 
      id: 's_late', taskId: 't1', studentId: '4', content: 'Entrega tardía.', submittedAt: '2025-05-16' 
    }
  ],
  events: [
    { id: 'ev1', title: 'Examen Final - Mate', description: 'Evaluación presencial', date: '2025-05-20', type: EventType.EXAM, courseId: 'c1' },
  ],
  reminders: [],
  announcements: [],
  notifications: [],
  payments: [
    { id: 'p1', userId: '3', concept: 'Colegiatura Mayo 2025', amount: 250, dueDate: '2025-05-05', status: PaymentStatus.PAID, paidAt: '2025-05-02' },
    { id: 'p2', userId: '3', concept: 'Colegiatura Junio 2025', amount: 250, dueDate: '2025-06-05', status: PaymentStatus.PENDING },
    { id: 'p3', userId: '4', concept: 'Colegiatura Mayo 2025', amount: 250, dueDate: '2025-05-05', status: PaymentStatus.OVERDUE },
  ],
  documents: [
    { userId: '3', idPhoto: DocStatus.COMPLETE, birthCertificate: DocStatus.COMPLETE, previousGrades: DocStatus.REVIEW, enrollmentForm: DocStatus.COMPLETE },
    { userId: '4', idPhoto: DocStatus.MISSING, birthCertificate: DocStatus.MISSING, previousGrades: DocStatus.MISSING, enrollmentForm: DocStatus.REVIEW },
  ],
  attendance: [
    { id: 'a1', courseId: 'c1', studentId: '3', date: '2025-05-10', status: AttendanceStatus.PRESENT },
    { id: 'a2', courseId: 'c1', studentId: '4', date: '2025-05-10', status: AttendanceStatus.ABSENT },
  ],
  messages: [
    { id: 'msg1', senderId: '2', receiverId: '3', content: 'Hola Alice, ¿tienes dudas sobre la tarea de límites?', timestamp: '2025-05-12T10:00:00Z', read: false },
    { id: 'msg2', senderId: '3', receiverId: '2', content: 'Sí profesor, no entiendo el ejercicio 5.', timestamp: '2025-05-12T10:05:00Z', read: true },
  ],
  resources: [
    { id: 'res1', courseId: 'c1', moduleId: 'm1', title: 'Guía de Estudio: Límites', type: AttachmentType.FILE, url: '#', description: 'PDF con teoría y ejemplos.' },
    { id: 'res2', courseId: 'c1', moduleId: 'm1', title: 'Video Tutorial: Continuidad', type: AttachmentType.VIDEO, url: '#', description: 'Video explicativo de 10 minutos.' },
  ]
};

export const loadDB = (): AppState => {
  const saved = localStorage.getItem(DB_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    return { ...INITIAL_DATA, ...parsed };
  }
  return INITIAL_DATA;
};

export const saveDB = (state: AppState) => {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
};
