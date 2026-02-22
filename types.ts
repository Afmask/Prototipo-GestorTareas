
export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export enum EventType {
  EXAM = 'EXAM',
  CLASS = 'CLASS',
  HOLIDAY = 'HOLIDAY',
  OTHER = 'OTHER'
}

export enum NotificationType {
  GRADE = 'GRADE',
  TASK = 'TASK',
  ANNOUNCEMENT = 'ANNOUNCEMENT',
  REMINDER = 'REMINDER',
  PAYMENT = 'PAYMENT'
}

export enum AttachmentType {
  FILE = 'FILE',
  LINK = 'LINK',
  VIDEO = 'VIDEO',
  ZIP = 'ZIP'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE'
}

export enum DocStatus {
  MISSING = 'MISSING',
  REVIEW = 'REVIEW',
  COMPLETE = 'COMPLETE'
}

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  EXCUSED = 'EXCUSED'
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
}

export interface Payment {
  id: string;
  userId: string;
  concept: string;
  amount: number;
  dueDate: string;
  status: PaymentStatus;
  paidAt?: string;
}

export interface UserDocs {
  userId: string;
  idPhoto: DocStatus;
  birthCertificate: DocStatus;
  previousGrades: DocStatus;
  enrollmentForm: DocStatus;
}

export interface Attachment {
  id: string;
  type: AttachmentType;
  url: string;
  title: string;
}

export interface Resource {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  type: AttachmentType;
  url: string;
  description?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  avatar?: string;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  period: string; // e.g., "2024-1", "2025-1"
  isActive: boolean;
}

export interface Module {
  id: string;
  courseId: string;
  name: string;
  order: number;
  taskIds: string[];
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
}

export enum TaskCategory {
  HOMEWORK = 'HOMEWORK',
  EXAM = 'EXAM',
  PROJECT = 'PROJECT',
  QUIZ = 'QUIZ'
}

export interface Task {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  description: string;
  dueDate: string;
  maxPoints: number;
  category?: TaskCategory;
  resources?: Attachment[];
}

export interface Submission {
  id: string;
  taskId: string;
  studentId: string;
  content: string;
  attachments?: Attachment[];
  submittedAt: string;
  grade?: number;
  feedback?: string;
}

export interface AcademicEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  type: EventType;
  courseId?: string;
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  date: string;
  completed: boolean;
}

export interface Announcement {
  id: string;
  courseId: string;
  teacherId: string;
  title: string;
  content: string;
  isUrgent: boolean;
  date: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  date: string;
  read: boolean;
  link?: string;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  courses: Course[];
  modules: Module[];
  enrollments: Enrollment[];
  tasks: Task[];
  submissions: Submission[];
  events: AcademicEvent[];
  reminders: Reminder[];
  announcements: Announcement[];
  notifications: AppNotification[];
  payments: Payment[];
  documents: UserDocs[];
  attendance: AttendanceRecord[];
  messages: Message[];
  resources: Resource[];
}
