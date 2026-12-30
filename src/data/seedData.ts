import {
  AppState,
  AttendanceEntry,
  AttendanceSession,
  AttendanceStatus,
  ClassCourse,
  ExamEntry,
  ExamSession,
  Student,
} from '../types';

const FIRST_NINE_9T0_1: Student[] = [
  {
    id: 'st-9t01-01',
    code: 'KB9.0555',
    lastName: 'Phạm Trí',
    firstName: 'An',
    parentPhone: '0912868684',
    school: 'Amsterdam',
  },
  {
    id: 'st-9t01-02',
    code: 'KB9.0639',
    lastName: 'Trần Đức',
    firstName: 'Anh',
    parentPhone: '0936900369',
    school: 'Ngô Sĩ Liên',
  },
  {
    id: 'st-9t01-03',
    code: 'KB9.0544',
    lastName: 'Mai Tùng',
    firstName: 'Anh',
    parentPhone: '0989000988',
    school: 'Chu Văn An',
  },
  {
    id: 'st-9t01-04',
    code: 'KB9.0201',
    lastName: 'Quyền Đức',
    firstName: 'Bách',
    parentPhone: '0812121561',
    school: 'Vĩnh Tuy',
  },
  {
    id: 'st-9t01-05',
    code: 'KB9.1075',
    lastName: 'Ngô Gia',
    firstName: 'Bách',
    parentPhone: '0904927137',
    school: 'THCS Yên Nghĩa',
  },
  {
    id: 'st-9t01-06',
    code: 'KB9.0156',
    lastName: 'Lê Hoàng',
    firstName: 'Bách',
    parentPhone: '0932294789',
    school: 'Ngô Sĩ Liên',
  },
  {
    id: 'st-9t01-07',
    code: 'KB9.0203',
    lastName: 'Bùi Gia',
    firstName: 'Bảo',
    parentPhone: '0988688184',
    school: 'Ngô Sĩ Liên',
  },
  {
    id: 'st-9t01-08',
    code: 'KB9.0094',
    lastName: 'Tạ Gia',
    firstName: 'Bảo',
    parentPhone: '0914995399',
    school: 'THCS Định Công',
  },
  {
    id: 'st-9t01-09',
    code: 'KB9.0166',
    lastName: 'Nguyễn Hải Minh',
    firstName: 'Châu',
    parentPhone: '0913482910',
    school: 'Giảng Võ',
  },
];

const EXTRA_9T0_1_PROFILES: Array<{
  code: string;
  lastName: string;
  firstName: string;
  phone: string;
  school: string;
}> = [
  { code: 'KB9.0312', lastName: 'Đỗ Minh', firstName: 'Chi', phone: '0983114502', school: 'Trưng Vương' },
  { code: 'KB9.0418', lastName: 'Vũ Quang', firstName: 'Dũng', phone: '0904218733', school: 'Cầu Giấy' },
  { code: 'KB9.0427', lastName: 'Nguyễn Tiến', firstName: 'Đạt', phone: '0912349811', school: 'Đống Đa' },
  { code: 'KB9.0490', lastName: 'Hoàng Minh', firstName: 'Đức', phone: '0978452109', school: 'Thái Thịnh' },
  { code: 'KB9.0511', lastName: 'Lê Bảo', firstName: 'Hân', phone: '0936221048', school: 'Amsterdam' },
  { code: 'KB9.0528', lastName: 'Phạm Gia', firstName: 'Hiếu', phone: '0982765112', school: 'Thành Công' },
  { code: 'KB9.0563', lastName: 'Trần Khánh', firstName: 'Huy', phone: '0915602834', school: 'Nguyễn Trường Tộ' },
  { code: 'KB9.0598', lastName: 'Đinh Tuấn', firstName: 'Khang', phone: '0903819204', school: 'Ngô Sĩ Liên' },
  { code: 'KB9.0612', lastName: 'Bùi Nhật', firstName: 'Khánh', phone: '0944312098', school: 'Chu Văn An' },
  { code: 'KB9.0645', lastName: 'Nguyễn Trung', firstName: 'Kiên', phone: '0976123980', school: 'Khương Thượng' },
  { code: 'KB9.0677', lastName: 'Lương Ngọc', firstName: 'Linh', phone: '0918274650', school: 'Giảng Võ' },
  { code: 'KB9.0704', lastName: 'Trịnh Hoàng', firstName: 'Long', phone: '0984092173', school: 'Thái Thịnh' },
  { code: 'KB9.0729', lastName: 'Đoàn Phương', firstName: 'Mai', phone: '0902184930', school: 'Trưng Vương' },
  { code: 'KB9.0758', lastName: 'Vương Đức', firstName: 'Minh', phone: '0917263849', school: 'Amsterdam' },
  { code: 'KB9.0789', lastName: 'Chu Quang', firstName: 'Nam', phone: '0934981205', school: 'Đống Đa' },
  { code: 'KB9.0814', lastName: 'Tống Bảo', firstName: 'Ngọc', phone: '0986512039', school: 'Cầu Giấy' },
  { code: 'KB9.0842', lastName: 'Phan Thảo', firstName: 'Nhi', phone: '0919283746', school: 'Lê Quý Đôn' },
  { code: 'KB9.0870', lastName: 'Cao Hải', firstName: 'Phong', phone: '0906723184', school: 'Ngô Sĩ Liên' },
  { code: 'KB9.0895', lastName: 'Đặng Minh', firstName: 'Phúc', phone: '0977812390', school: 'Nguyễn Trường Tộ' },
  { code: 'KB9.0921', lastName: 'Lý Gia', firstName: 'Quân', phone: '0914382901', school: 'Thành Công' },
  { code: 'KB9.0948', lastName: 'Hồ Anh', firstName: 'Thư', phone: '0981237645', school: 'Chu Văn An' },
  { code: 'KB9.0974', lastName: 'Mai Đức', firstName: 'Toàn', phone: '0909381726', school: 'THCS Định Công' },
  { code: 'KB9.1003', lastName: 'Nguyễn Phương', firstName: 'Trang', phone: '0938129475', school: 'Giảng Võ' },
  { code: 'KB9.1029', lastName: 'Lê Minh', firstName: 'Triết', phone: '0916450283', school: 'Amsterdam' },
  { code: 'KB9.1052', lastName: 'Trần Anh', firstName: 'Tú', phone: '0973198204', school: 'Thái Thịnh' },
  { code: 'KB9.1088', lastName: 'Phạm Hoàng', firstName: 'Việt', phone: '0908273615', school: 'Vĩnh Tuy' },
  { code: 'KB9.1112', lastName: 'Vũ Khánh', firstName: 'Vy', phone: '0985912047', school: 'Trưng Vương' },
];

const LAST_NAMES = [
  'Nguyễn Minh',
  'Trần Hoàng',
  'Lê Đức',
  'Phạm Quang',
  'Hoàng Gia',
  'Vũ Bảo',
  'Đặng Tuấn',
  'Bùi Phương',
  'Đỗ Khánh',
  'Ngô Hải',
  'Hồ Nhật',
  'Dương Thảo',
  'Phan Trung',
  'Tạ Thành',
  'Mai Tiến',
];

const FIRST_NAMES = [
  'An',
  'Anh',
  'Bách',
  'Bảo',
  'Châu',
  'Chi',
  'Dũng',
  'Đạt',
  'Đức',
  'Hà',
  'Hân',
  'Hiếu',
  'Huy',
  'Khang',
  'Khánh',
  'Kiên',
  'Lâm',
  'Linh',
  'Long',
  'Mai',
  'Minh',
  'Nam',
  'Ngọc',
  'Nhi',
  'Phong',
  'Phúc',
  'Quân',
  'Thư',
  'Trang',
  'Việt',
];

const SCHOOLS_BY_GRADE: Record<'9' | '11' | '12', string[]> = {
  '9': [
    'Amsterdam',
    'Ngô Sĩ Liên',
    'Chu Văn An',
    'Giảng Võ',
    'Thái Thịnh',
    'Trưng Vương',
    'Cầu Giấy',
    'Đống Đa',
    'Nguyễn Trường Tộ',
    'THCS Yên Nghĩa',
  ],
  '11': [
    'THPT Kim Liên',
    'THPT Yên Hòa',
    'THPT Lê Quý Đôn',
    'THPT Đống Đa',
    'THPT Phan Đình Phùng',
    'THPT Chuyên KHTN',
    'THPT Quang Trung',
  ],
  '12': [
    'THPT Kim Liên',
    'THPT Thăng Long',
    'THPT Chu Văn An',
    'THPT Việt Đức',
    'THPT Yên Hòa',
    'THPT Lê Quý Đôn',
    'THPT Chuyên Sư Phạm',
    'THPT Nhân Chính',
  ],
};

function generateStudentsForClass(
  classId: string,
  grade: '9' | '11' | '12',
  count: number,
  seedOffset: number
): Student[] {
  const list: Student[] = [];
  const schools = SCHOOLS_BY_GRADE[grade];
  for (let i = 0; i < count; i++) {
    const idx = i + seedOffset;
    const codeNum = String(100 + ((idx * 37) % 899)).padStart(4, '0');
    const phoneSuffix = String(1000000 + ((idx * 7919 + 123456) % 8999999)).padStart(7, '0');
    const prefix = grade === '9' ? '091' : grade === '11' ? '098' : '090';
    list.push({
      id: `st-${classId}-${String(i + 1).padStart(2, '0')}`,
      code: `KB${grade}.${codeNum}`,
      lastName: LAST_NAMES[idx % LAST_NAMES.length],
      firstName: FIRST_NAMES[i % FIRST_NAMES.length],
      parentPhone: `${prefix}${phoneSuffix}`,
      school: schools[idx % schools.length],
    });
  }
  return list.sort((a, b) => a.firstName.localeCompare(b.firstName, 'vi'));
}

interface RawClassDef {
  id: string;
  code: string;
  campus: string;
  grade: '9' | '11' | '12';
  subject: 'Toán Đại' | 'Toán Hình' | 'Vật Lý' | 'Hóa Học';
  teacher: string;
  schoolYear: '2026 - 2027' | '2025 - 2026';
  openingDate: string;
  tuitionPerSession: number;
  studentCount: number;
  maxStudents: number;
  schedule: ClassCourse['schedule'];
}

const RAW_CLASSES: RawClassDef[] = [
  {
    id: '12H2-onoff',
    code: '12H2 (on-off)',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Hóa Học',
    teacher: 'Lê Thị Hiền',
    schoolYear: '2026 - 2027',
    openingDate: '15/06/2026',
    tuitionPerSession: 300000,
    studentCount: 24,
    maxStudents: 60,
    schedule: [{ dayLabel: 'Thứ 4', dayShort: 'T4', startTime: '18:00', endTime: '20:00' }],
  },
  {
    id: '12H1',
    code: '12H1',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Hóa Học',
    teacher: 'Lê Thế Duẩn',
    schoolYear: '2026 - 2027',
    openingDate: '14/06/2026',
    tuitionPerSession: 300000,
    studentCount: 20,
    maxStudents: 60,
    schedule: [{ dayLabel: 'Thứ 6', dayShort: 'T6', startTime: '17:30', endTime: '19:30' }],
  },
  {
    id: '12L2-onoff',
    code: '12L2 (on-off)',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Vật Lý',
    teacher: 'Trần Kiên',
    schoolYear: '2026 - 2027',
    openingDate: '16/06/2026',
    tuitionPerSession: 300000,
    studentCount: 39,
    maxStudents: 80,
    schedule: [{ dayLabel: 'Thứ 5', dayShort: 'T5', startTime: '18:00', endTime: '20:00' }],
  },
  {
    id: '12L1',
    code: '12L1',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Vật Lý',
    teacher: 'Trần Hải Nam',
    schoolYear: '2026 - 2027',
    openingDate: '15/06/2026',
    tuitionPerSession: 300000,
    studentCount: 31,
    maxStudents: 80,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '08:30', endTime: '10:30' }],
  },
  {
    id: '12T2_2',
    code: '12T2_2',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Toán Hình',
    teacher: 'Trần Anh Tuấn',
    schoolYear: '2026 - 2027',
    openingDate: '12/06/2026',
    tuitionPerSession: 150000,
    studentCount: 58,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 3', dayShort: 'T3', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '12T2_1',
    code: '12T2_1',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Toán Đại',
    teacher: 'Trần Anh Tuấn',
    schoolYear: '2026 - 2027',
    openingDate: '12/06/2026',
    tuitionPerSession: 150000,
    studentCount: 58,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 6', dayShort: 'T6', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '12T1_2',
    code: '12T1_2',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Toán Hình',
    teacher: 'Phạm Việt Hà',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 150000,
    studentCount: 52,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 4', dayShort: 'T4', startTime: '19:30', endTime: '21:00' }],
  },
  {
    id: '12T1_1',
    code: '12T1_1',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Toán Đại',
    teacher: 'Phạm Việt Hà',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 150000,
    studentCount: 52,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '17:30', endTime: '19:00' }],
  },
  {
    id: '11P-on',
    code: '11P (on)',
    campus: '131 Thái Thịnh',
    grade: '11',
    subject: 'Vật Lý',
    teacher: 'Vũ Thảo Hương',
    schoolYear: '2026 - 2027',
    openingDate: '20/06/2026',
    tuitionPerSession: 150000,
    studentCount: 5,
    maxStudents: 40,
    schedule: [{ dayLabel: 'Thứ 5', dayShort: 'T5', startTime: '19:30', endTime: '21:00' }],
  },
  {
    id: '11M_2',
    code: '11M_2',
    campus: '131 Thái Thịnh',
    grade: '11',
    subject: 'Toán Hình',
    teacher: 'Nguyễn Hoàng Anh',
    schoolYear: '2026 - 2027',
    openingDate: '18/06/2026',
    tuitionPerSession: 150000,
    studentCount: 7,
    maxStudents: 50,
    schedule: [{ dayLabel: 'Thứ 2', dayShort: 'T2', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '11M_1',
    code: '11M_1',
    campus: '131 Thái Thịnh',
    grade: '11',
    subject: 'Toán Đại',
    teacher: 'Nguyễn Hoàng Anh',
    schoolYear: '2026 - 2027',
    openingDate: '18/06/2026',
    tuitionPerSession: 150000,
    studentCount: 7,
    maxStudents: 50,
    schedule: [{ dayLabel: 'Thứ 5', dayShort: 'T5', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '9T1_2',
    code: '9T1_2',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Hình',
    teacher: 'Cao Thị Vĩ Ba',
    schoolYear: '2026 - 2027',
    openingDate: '14/06/2026',
    tuitionPerSession: 150000,
    studentCount: 34,
    maxStudents: 80,
    schedule: [{ dayLabel: 'Thứ 3', dayShort: 'T3', startTime: '17:30', endTime: '19:00' }],
  },
  {
    id: '9T1_1',
    code: '9T1_1',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Cao Thị Vĩ Ba',
    schoolYear: '2026 - 2027',
    openingDate: '14/06/2026',
    tuitionPerSession: 150000,
    studentCount: 34,
    maxStudents: 80,
    schedule: [{ dayLabel: 'Thứ 6', dayShort: 'T6', startTime: '17:30', endTime: '19:00' }],
  },
  {
    id: '9T2_2',
    code: '9T2_2',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Hình',
    teacher: 'Cao Thị Vĩ Ba',
    schoolYear: '2026 - 2027',
    openingDate: '15/06/2026',
    tuitionPerSession: 150000,
    studentCount: 34,
    maxStudents: 80,
    schedule: [{ dayLabel: 'Thứ 4', dayShort: 'T4', startTime: '17:30', endTime: '19:00' }],
  },
  {
    id: '9T2_1',
    code: '9T2_1',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Cao Thị Vĩ Ba',
    schoolYear: '2026 - 2027',
    openingDate: '15/06/2026',
    tuitionPerSession: 150000,
    studentCount: 34,
    maxStudents: 80,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '14:00', endTime: '15:30' }],
  },
  {
    id: '9T3_2',
    code: '9T3_2',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Hình',
    teacher: 'Phạm Minh Đức',
    schoolYear: '2026 - 2027',
    openingDate: '14/06/2026',
    tuitionPerSession: 150000,
    studentCount: 55,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 7', dayShort: 'T7', startTime: '14:00', endTime: '15:30' }],
  },
  {
    id: '9T3_1',
    code: '9T3_1',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Đào Phương Bắc',
    schoolYear: '2026 - 2027',
    openingDate: '14/06/2026',
    tuitionPerSession: 150000,
    studentCount: 55,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '08:00', endTime: '09:30' }],
  },
  {
    id: '9T02_2',
    code: '9T02_2',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Đào Phương Bắc',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 175000,
    studentCount: 36,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 7', dayShort: 'T7', startTime: '16:00', endTime: '17:30' }],
  },
  {
    id: '9T02_1',
    code: '9T02_1',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Hình',
    teacher: 'Trịnh Kim Nam',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 175000,
    studentCount: 36,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 4', dayShort: 'T4', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '9T01_2',
    code: '9T01_2',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Đào Phương Bắc',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 175000,
    studentCount: 45,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '16:00', endTime: '17:30' }],
  },
  {
    id: '9T01_1',
    code: '9T01_1',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Hình',
    teacher: 'Trịnh Kim Nam',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 175000,
    studentCount: 45,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 5', dayShort: 'T5', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '9T0_3',
    code: '9T0_3',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Nguyễn Tiến Lâm',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 175000,
    studentCount: 37,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '9T0_1',
    code: '9T0_1',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Nguyễn Tiến Lâm',
    schoolYear: '2026 - 2027',
    openingDate: '13/06/2026',
    tuitionPerSession: 180000,
    studentCount: 36,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 7', dayShort: 'T7', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '25-9T0_1',
    code: '9T0_1 (2025)',
    campus: '131 Thái Thịnh',
    grade: '9',
    subject: 'Toán Đại',
    teacher: 'Nguyễn Tiến Lâm',
    schoolYear: '2025 - 2026',
    openingDate: '14/06/2025',
    tuitionPerSession: 170000,
    studentCount: 38,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Thứ 7', dayShort: 'T7', startTime: '18:00', endTime: '19:30' }],
  },
  {
    id: '25-12T1_1',
    code: '12T1_1 (2025)',
    campus: '131 Thái Thịnh',
    grade: '12',
    subject: 'Toán Đại',
    teacher: 'Phạm Việt Hà',
    schoolYear: '2025 - 2026',
    openingDate: '15/06/2025',
    tuitionPerSession: 150000,
    studentCount: 49,
    maxStudents: 100,
    schedule: [{ dayLabel: 'Chủ nhật', dayShort: 'CN', startTime: '17:30', endTime: '19:00' }],
  },
];

const ATTENDANCE_9T0_1_META = [
  { dateTimeDisplay: '26/12/2026 06:25 pm', time24Display: '18:25 26/12/2026', dateIso: '2026-12-26T18:25', takenBy: 'Đoàn Thị Yến Chi', present: 32, excused: 0 },
  { dateTimeDisplay: '19/12/2026 06:33 pm', time24Display: '18:33 19/12/2026', dateIso: '2026-12-19T18:33', takenBy: 'Nguyễn Minh Quý', present: 34, excused: 1 },
  { dateTimeDisplay: '12/12/2026 06:41 pm', time24Display: '18:41 12/12/2026', dateIso: '2026-12-12T18:41', takenBy: 'Nguyễn Minh Quý', present: 34, excused: 1 },
  { dateTimeDisplay: '05/12/2026 07:03 pm', time24Display: '19:03 05/12/2026', dateIso: '2026-12-05T19:03', takenBy: 'Nguyễn Minh Quý', present: 31, excused: 2 },
  { dateTimeDisplay: '28/11/2026 07:12 pm', time24Display: '19:12 28/11/2026', dateIso: '2026-11-28T19:12', takenBy: 'Nguyễn Minh Quý', present: 31, excused: 2 },
  { dateTimeDisplay: '21/11/2026 07:19 pm', time24Display: '19:19 21/11/2026', dateIso: '2026-11-21T19:19', takenBy: 'Nguyễn Minh Quý', present: 29, excused: 3 },
  { dateTimeDisplay: '14/11/2026 06:55 pm', time24Display: '18:55 14/11/2026', dateIso: '2026-11-14T18:55', takenBy: 'Nguyễn Minh Quý', present: 29, excused: 2 },
  { dateTimeDisplay: '07/11/2026 06:53 pm', time24Display: '18:53 07/11/2026', dateIso: '2026-11-07T18:53', takenBy: 'Nguyễn Minh Quý', present: 30, excused: 2 },
  { dateTimeDisplay: '31/10/2026 07:02 pm', time24Display: '19:02 31/10/2026', dateIso: '2026-10-31T19:02', takenBy: 'Nguyễn Minh Quý', present: 34, excused: 1 },
  { dateTimeDisplay: '24/10/2026 07:08 pm', time24Display: '19:08 24/10/2026', dateIso: '2026-10-24T19:08', takenBy: 'Nguyễn Minh Quý', present: 34, excused: 1 },
  { dateTimeDisplay: '17/10/2026 07:17 pm', time24Display: '19:17 17/10/2026', dateIso: '2026-10-17T19:17', takenBy: 'Nguyễn Minh Quý', present: 35, excused: 1 },
  { dateTimeDisplay: '10/10/2026 06:42 pm', time24Display: '18:42 10/10/2026', dateIso: '2026-10-10T18:42', takenBy: 'Nguyễn Minh Quý', present: 34, excused: 1 },
  { dateTimeDisplay: '03/10/2026 07:02 pm', time24Display: '19:02 03/10/2026', dateIso: '2026-10-03T19:02', takenBy: 'Nguyễn Minh Quý', present: 35, excused: 0 },
  { dateTimeDisplay: '26/09/2026 06:44 pm', time24Display: '18:44 26/09/2026', dateIso: '2026-09-26T18:44', takenBy: 'Nguyễn Minh Quý', present: 33, excused: 1 },
];

const EXAM_9T0_1_DATES = [
  { dateDisplay: '05/12/2026', dateIso: '2026-12-05' },
  { dateDisplay: '28/11/2026', dateIso: '2026-11-28' },
  { dateDisplay: '21/11/2026', dateIso: '2026-11-21' },
  { dateDisplay: '14/11/2026', dateIso: '2026-11-14' },
  { dateDisplay: '07/11/2026', dateIso: '2026-11-07' },
  { dateDisplay: '31/10/2026', dateIso: '2026-10-31' },
  { dateDisplay: '24/10/2026', dateIso: '2026-10-24' },
  { dateDisplay: '17/10/2026', dateIso: '2026-10-17' },
  { dateDisplay: '10/10/2026', dateIso: '2026-10-10' },
  { dateDisplay: '03/10/2026', dateIso: '2026-10-03' },
  { dateDisplay: '26/09/2026', dateIso: '2026-09-26' },
];

function buildAttendanceEntries(
  studentIds: string[],
  presentCount: number,
  onlineCount: number,
  excusedCount: number,
  sessionIndex: number
): Record<string, AttendanceEntry> {
  const entries: Record<string, AttendanceEntry> = {};
  const total = studentIds.length;
  const absentTotal = Math.max(0, total - presentCount - onlineCount);
  const absentIndices = new Set<number>();
  const excusedIndices = new Set<number>();
  const onlineIndices = new Set<number>();

  let cursor = total > 10 ? 10 + ((sessionIndex * 5) % (total - 10)) : 0;
  for (let i = 0; i < absentTotal; i++) {
    let safety = 0;
    while ((absentIndices.has(cursor) || (total > 14 && cursor < 9)) && safety < total) {
      cursor = (cursor + 3) % total;
      if (cursor < 9 && total > 14) cursor = 9 + (cursor % (total - 9));
      safety++;
    }
    absentIndices.add(cursor);
    if (i < excusedCount) {
      excusedIndices.add(cursor);
    }
    cursor = (cursor + 4) % total;
  }

  let onCursor = (sessionIndex * 2) % Math.max(1, total);
  for (let i = 0; i < onlineCount; i++) {
    let safety = 0;
    while ((absentIndices.has(onCursor) || onlineIndices.has(onCursor)) && safety < total) {
      onCursor = (onCursor + 1) % total;
      safety++;
    }
    if (!absentIndices.has(onCursor)) {
      onlineIndices.add(onCursor);
    }
    onCursor = (onCursor + 3) % total;
  }

  studentIds.forEach((studentId, index) => {
    let status: AttendanceStatus = 'x';
    let note = '';
    if (absentIndices.has(index)) {
      if (excusedIndices.has(index)) {
        status = 'p';
        note = 'Phụ huynh xin phép nghỉ';
      } else {
        status = 'n';
      }
    } else if (onlineIndices.has(index)) {
      status = 'o';
    }
    entries[studentId] = { studentId, status, note };
  });

  return entries;
}

const SCREENSHOT_8_SCORES: Record<string, string> = {
  'st-9t01-01': '8',
  'st-9t01-02': '8',
  'st-9t01-03': '10',
  'st-9t01-06': '8',
  'st-9t01-04': '10',
  'st-9t01-07': '4',
  'st-9t01-08': '7',
  'st-9t01-09': '8',
};

const SCORE_POOL = ['7.5', '8', '8.5', '9', '9.5', '10', '6', '7', '5.5', '8.25', '6.75', '4.5'];

function buildExamEntries(
  studentIds: string[],
  sessionIndex: number,
  isPrimary9T01: boolean
): Record<string, ExamEntry> {
  const entries: Record<string, ExamEntry> = {};
  studentIds.forEach((studentId, idx) => {
    if (isPrimary9T01 && sessionIndex === 0 && SCREENSHOT_8_SCORES[studentId] !== undefined) {
      entries[studentId] = {
        studentId,
        score: SCREENSHOT_8_SCORES[studentId],
        note: '',
      };
      return;
    }
    const score = SCORE_POOL[(idx * 5 + sessionIndex * 2) % SCORE_POOL.length];
    entries[studentId] = {
      studentId,
      score,
      note: '',
    };
  });
  return entries;
}

export function createInitialSeedState(): AppState {
  const students: Record<string, Student> = {};
  const classes: ClassCourse[] = [];
  const attendanceSessions: AttendanceSession[] = [];
  const examSessions: ExamSession[] = [];

  RAW_CLASSES.forEach((raw, classIndex) => {
    let classStudents: Student[];
    if (raw.id === '9T0_1') {
      const extras: Student[] = EXTRA_9T0_1_PROFILES.map((p, idx) => ({
        id: `st-9t01-${String(idx + 10).padStart(2, '0')}`,
        code: p.code,
        lastName: p.lastName,
        firstName: p.firstName,
        parentPhone: p.phone,
        school: p.school,
      }));
      classStudents = [...FIRST_NINE_9T0_1, ...extras];
    } else {
      classStudents = generateStudentsForClass(
        raw.id,
        raw.grade,
        raw.studentCount,
        classIndex * 7 + 3
      );
    }

    classStudents.forEach((st) => {
      students[st.id] = st;
    });

    const studentIds = classStudents.map((s) => s.id);
    classes.push({
      id: raw.id,
      code: raw.code,
      campus: raw.campus,
      grade: raw.grade,
      subject: raw.subject,
      teacher: raw.teacher,
      schoolYear: raw.schoolYear,
      openingDate: raw.openingDate,
      tuitionPerSession: raw.tuitionPerSession,
      studentCount: studentIds.length,
      maxStudents: raw.maxStudents,
      note: '',
      schedule: raw.schedule,
      studentIds,
    });

    if (raw.id === '9T0_1') {
      ATTENDANCE_9T0_1_META.forEach((meta, idx) => {
        attendanceSessions.push({
          id: `att-9t01-${idx + 1}`,
          classId: raw.id,
          dateTimeDisplay: meta.dateTimeDisplay,
          time24Display: meta.time24Display,
          dateIso: meta.dateIso,
          takenBy: meta.takenBy,
          entries: buildAttendanceEntries(
            studentIds,
            meta.present,
            0,
            meta.excused,
            idx
          ),
        });
      });

      EXAM_9T0_1_DATES.forEach((d, idx) => {
        examSessions.push({
          id: `exam-9t01-${idx + 1}`,
          classId: raw.id,
          dateDisplay: d.dateDisplay,
          dateIso: d.dateIso,
          enteredBy: 'Nguyễn Minh Quý',
          source: 'manual',
          entries: buildExamEntries(studentIds, idx, true),
        });
      });
    } else {
      const recentDates = [
        { disp: '26/12/2026 06:15 pm', t24: '18:15 26/12/2026', iso: '2026-12-26T18:15' },
        { disp: '19/12/2026 06:20 pm', t24: '18:20 19/12/2026', iso: '2026-12-19T18:20' },
        { disp: '12/12/2026 06:10 pm', t24: '18:10 12/12/2026', iso: '2026-12-12T18:10' },
      ];
      recentDates.forEach((rd, idx) => {
        const absentTarget = Math.min(studentIds.length - 1, ((classIndex + idx) % 4) + (studentIds.length > 20 ? 1 : 0));
        const attended = Math.max(1, studentIds.length - absentTarget);
        const isPureOnline = raw.code.includes('(on)');
        const isHybrid = raw.code.includes('(on-off)');
        const online = isPureOnline ? attended : isHybrid ? Math.min(attended - 1, 6) : 0;
        const present = attended - online;
        const excused = absentTarget > 0 ? 1 : 0;
        attendanceSessions.push({
          id: `att-${raw.id}-${idx + 1}`,
          classId: raw.id,
          dateTimeDisplay: rd.disp,
          time24Display: rd.t24,
          dateIso: rd.iso,
          takenBy: idx === 0 ? 'Đoàn Thị Yến Chi' : 'Nguyễn Minh Quý',
          entries: buildAttendanceEntries(studentIds, present, online, excused, idx),
        });
      });

      [
        { disp: '05/12/2026', iso: '2026-12-05' },
        { disp: '21/11/2026', iso: '2026-11-21' },
      ].forEach((ed, idx) => {
        examSessions.push({
          id: `exam-${raw.id}-${idx + 1}`,
          classId: raw.id,
          dateDisplay: ed.disp,
          dateIso: ed.iso,
          enteredBy: 'Nguyễn Minh Quý',
          source: 'manual',
          entries: buildExamEntries(studentIds, idx, false),
        });
      });
    }
  });

  return {
    user: null,
    schoolYear: '2026 - 2027',
    classes,
    students,
    attendanceSessions,
    examSessions,
  };
}
