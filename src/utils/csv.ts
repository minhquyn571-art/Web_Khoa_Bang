import {
  AttendanceSession,
  ClassCourse,
  ExamSession,
  Student,
} from '../types';
import { computeExamReportAnalytics, normalizeScoreInput } from './format';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvFile(filename: string, rows: Array<Array<string | number>>): void {
  const csvBody = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportClassRosterCsv(
  cls: ClassCourse,
  studentsMap: Record<string, Student>
): void {
  const rows: Array<Array<string | number>> = [
    ['TT', 'Mã HS', 'Họ', 'Tên', 'SĐT PHHS', 'Trường'],
  ];
  cls.studentIds.forEach((id, idx) => {
    const st = studentsMap[id];
    if (!st) return;
    rows.push([
      idx + 1,
      st.code,
      st.lastName,
      st.firstName,
      st.parentPhone,
      st.school,
    ]);
  });
  downloadCsvFile(`danh-sach-${cls.code.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`, rows);
}

export function exportExamTemplateCsv(
  cls: ClassCourse,
  studentsMap: Record<string, Student>
): void {
  const rows: Array<Array<string | number>> = [
    ['TT', 'Mã HS', 'Họ', 'Tên', 'Điểm kiểm tra', 'Chú thích'],
  ];
  cls.studentIds.forEach((id, idx) => {
    const st = studentsMap[id];
    if (!st) return;
    rows.push([idx + 1, st.code, st.lastName, st.firstName, '', '']);
  });
  downloadCsvFile(`mau-nhap-diem-${cls.code.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`, rows);
}

export function exportExamReportCsv(
  cls: ClassCourse,
  session: ExamSession,
  studentsMap: Record<string, Student>,
  options: { includePhone: boolean; hideStudentNames: boolean }
): void {
  const analytics = computeExamReportAnalytics(cls, session, studentsMap);
  const rows: Array<Array<string | number>> = [
    ['TRUNG TÂM LUYỆN THI KHOA BẢNG — BÁO CÁO KẾT QUẢ KIỂM TRA'],
    ['Lớp học', cls.code, 'Môn học', cls.subject, 'Giáo viên', cls.teacher],
    ['Cơ sở', cls.campus, 'Ngày kiểm tra', session.dateDisplay, 'Người lập', session.enteredBy],
    [],
    ['THỐNG KÊ TỔNG QUAN'],
    ['Điểm trung bình', analytics.average !== null ? analytics.average.toFixed(2) : '—', 'Trung vị', analytics.median !== null ? analytics.median.toFixed(2) : '—'],
    ['Cao nhất', analytics.maxScore !== null ? analytics.maxScore : '—', 'Thấp nhất', analytics.minScore !== null ? analytics.minScore : '—'],
    ['Khá - Giỏi (>= 8.0)', `${analytics.goodPlusCount} HS (${analytics.goodPlusPct}%)`, 'Cần lưu ý (< 6.5)', `${analytics.attentionCount} HS`],
    ['Tiến độ chấm', `${analytics.enteredCount} / ${analytics.totalStudents}`],
    [],
    ['PHÂN BỔ XẾP LOẠI', 'Khoảng điểm', 'Số HS', 'Tỷ lệ'],
    ...analytics.tiers.map((t) => [t.label, t.range, t.count, `${t.pct}%`]),
    [],
  ];

  const header: Array<string | number> = ['TT', 'Mã HS'];
  if (!options.hideStudentNames) {
    header.push('Họ và tên');
  }
  if (options.includePhone) {
    header.push('SĐT PHHS');
  }
  header.push('Điểm kiểm tra', 'Xếp loại', 'Nhận xét');
  rows.push(header);

  analytics.rankedRows.forEach((row) => {
    const line: Array<string | number> = [row.order, row.student.code];
    if (!options.hideStudentNames) {
      line.push(`${row.student.lastName} ${row.student.firstName}`);
    }
    if (options.includePhone) {
      line.push(row.student.parentPhone);
    }
    line.push(
      row.scoreRaw || '—',
      row.classification,
      row.note
    );
    rows.push(line);
  });

  const dateSlug = session.dateIso || 'kiem-tra';
  downloadCsvFile(
    `bao-cao-diem-${cls.code.replace(/[^a-zA-Z0-9_-]/g, '_')}-${dateSlug}.csv`,
    rows
  );
}

export function exportAttendanceSessionCsv(
  cls: ClassCourse,
  session: AttendanceSession,
  studentsMap: Record<string, Student>
): void {
  const rows: Array<Array<string | number>> = [
    ['TT', 'Mã HS', 'Họ', 'Tên', 'SĐT PHHS', 'Trường', 'Trạng thái', 'Chú thích'],
  ];
  cls.studentIds.forEach((id, idx) => {
    const st = studentsMap[id];
    if (!st) return;
    const entry = session.entries[id];
    rows.push([
      idx + 1,
      st.code,
      st.lastName,
      st.firstName,
      st.parentPhone,
      st.school,
      entry?.status ?? 'x',
      entry?.note ?? '',
    ]);
  });
  downloadCsvFile(
    `diem-danh-${cls.code.replace(/[^a-zA-Z0-9_-]/g, '_')}-${session.dateIso.slice(0, 10)}.csv`,
    rows
  );
}

export function parseImportedExamCsv(
  text: string,
  cls: ClassCourse,
  studentsMap: Record<string, Student>
): Record<string, { score: string; note: string }> {
  const cleanText = text.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const codeToStudentId = new Map<string, string>();
  cls.studentIds.forEach((id) => {
    const st = studentsMap[id];
    if (st) {
      codeToStudentId.set(st.code.trim().toUpperCase(), id);
    }
  });

  const result: Record<string, { score: string; note: string }> = {};
  lines.forEach((line, lineIdx) => {
    const delimiter = line.includes(';') && !line.includes(',') ? ';' : ',';
    const cols = line.split(delimiter).map((c) => c.replace(/^"|"$/g, '').trim());
    if (lineIdx === 0 && (cols[0]?.toUpperCase() === 'TT' || cols[1]?.toUpperCase().includes('MÃ'))) {
      return;
    }
    const maybeCode = cols.find((c) => /^KB\d+\./i.test(c)) || cols[1];
    if (!maybeCode) return;
    const studentId = codeToStudentId.get(maybeCode.trim().toUpperCase());
    if (!studentId) return;
    const rawScore = cols[4] ?? cols[2] ?? '';
    const note = cols[5] ?? '';
    result[studentId] = { score: normalizeScoreInput(rawScore), note: note.trim() };
  });

  return result;
}
