export type SchoolYear = '2026 - 2027' | '2025 - 2026';

export type AdminView =
  | 'classes'
  | 'attendance_history'
  | 'attendance_detail'
  | 'exam_history'
  | 'exam_detail';

export type AttendanceStatus = 'x' | 'o' | 'p' | 'n';

export interface ScheduleSlot {
  dayLabel: string;
  dayShort: string;
  startTime: string;
  endTime: string;
}

export interface Student {
  id: string;
  code: string;
  lastName: string;
  firstName: string;
  parentPhone: string;
  school: string;
}

export interface ClassCourse {
  id: string;
  code: string;
  campus: string;
  grade: '9' | '11' | '12';
  subject: 'Toán Đại' | 'Toán Hình' | 'Vật Lý' | 'Hóa Học';
  teacher: string;
  schoolYear: SchoolYear;
  openingDate: string;
  tuitionPerSession: number;
  studentCount: number;
  maxStudents: number;
  note: string;
  schedule: ScheduleSlot[];
  studentIds: string[];
}

export interface AttendanceEntry {
  studentId: string;
  status: AttendanceStatus;
  note: string;
}

export interface AttendanceSession {
  id: string;
  classId: string;
  dateTimeDisplay: string;
  time24Display: string;
  dateIso: string;
  takenBy: string;
  entries: Record<string, AttendanceEntry>;
}

export interface ExamEntry {
  studentId: string;
  score: string;
  note: string;
}

export interface ExamSession {
  id: string;
  classId: string;
  dateDisplay: string;
  dateIso: string;
  enteredBy: string;
  source: 'manual' | 'excel';
  sourceFileName?: string;
  entries: Record<string, ExamEntry>;
}

export interface AuthUser {
  username: string;
  displayName: string;
  role: string;
}

export interface AppState {
  user: AuthUser | null;
  schoolYear: SchoolYear;
  classes: ClassCourse[];
  students: Record<string, Student>;
  attendanceSessions: AttendanceSession[];
  examSessions: ExamSession[];
}
