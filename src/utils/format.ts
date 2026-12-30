import { AttendanceSession, ClassCourse, ExamSession, Student } from '../types';

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US');
}

export function normalizeScoreInput(raw: string): string {
  return raw.replace(/,/g, '.').trim();
}

export function parseScoreNumber(raw: string): number | null {
  const cleaned = normalizeScoreInput(raw);
  if (cleaned === '') return null;
  const num = Number(cleaned);
  if (Number.isNaN(num)) return null;
  return num;
}

export function formatDateTimeInputToDisplay(dateTimeLocal: string): {
  dateTimeDisplay: string;
  time24Display: string;
  dateIso: string;
} {
  const [datePart, timePart = '18:00'] = dateTimeLocal.split('T');
  const [year, month, day] = datePart.split('-');
  const [hourStr, minStr] = timePart.split(':');
  const hour24 = Number(hourStr);
  const ampm = hour24 >= 12 ? 'pm' : 'am';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hour12Pad = String(hour12).padStart(2, '0');

  return {
    dateTimeDisplay: `${day}/${month}/${year} ${hour12Pad}:${minStr} ${ampm}`,
    time24Display: `${hourStr}:${minStr} ${day}/${month}/${year}`,
    dateIso: `${datePart}T${timePart}`,
  };
}

export function formatDateInputToDisplay(dateIso: string): string {
  const [year, month, day] = dateIso.split('-');
  if (!year || !month || !day) return dateIso;
  return `${day}/${month}/${year}`;
}

export function computeAttendanceCounts(session: AttendanceSession): {
  present: number;
  online: number;
  excused: number;
  unexcused: number;
} {
  let present = 0;
  let online = 0;
  let excused = 0;
  let unexcused = 0;

  Object.values(session.entries).forEach((entry) => {
    if (entry.status === 'x') present++;
    else if (entry.status === 'o') online++;
    else if (entry.status === 'p') excused++;
    else unexcused++;
  });

  return { present, online, excused, unexcused };
}

export function computeExamStats(
  session: ExamSession,
  totalStudents: number
): {
  enteredCount: number;
  totalStudents: number;
  averageNum: number | null;
  average: string;
} {
  const numericScores: number[] = [];
  Object.values(session.entries).forEach((entry) => {
    const val = parseScoreNumber(entry.score);
    if (val !== null) {
      numericScores.push(val);
    }
  });

  const averageNum =
    numericScores.length > 0
      ? numericScores.reduce((sum, n) => sum + n, 0) / numericScores.length
      : null;

  return {
    enteredCount: numericScores.length,
    totalStudents,
    averageNum,
    average: averageNum !== null ? averageNum.toFixed(2) : '—',
  };
}

export function classifyScore(score: number | null): string {
  if (score === null) return 'Chưa nhập';
  if (score >= 8.5) return 'Xuất sắc / Giỏi';
  if (score >= 7.0) return 'Khá';
  if (score >= 5.0) return 'Trung bình';
  return 'Cần cố gắng';
}

export interface ExamReportAnalytics {
  enteredCount: number;
  totalStudents: number;
  average: number | null;
  median: number | null;
  maxScore: number | null;
  minScore: number | null;
  goodPlusCount: number; // >= 8.0
  goodPlusPct: number;
  attentionCount: number; // < 6.5
  histogram: Array<{
    label: string;
    count: number;
  }>;
  tiers: Array<{
    label: string;
    range: string;
    count: number;
    pct: number;
    tone: 'moss' | 'sage' | 'amber' | 'brick';
  }>;
  topFive: Array<{
    student: Student;
    score: number;
  }>;
  attentionList: Array<{
    student: Student;
    score: number;
  }>;
  rankedRows: Array<{
    order: number;
    student: Student;
    scoreRaw: string;
    scoreNum: number | null;
    classification: string;
    note: string;
  }>;
}

export function computeExamReportAnalytics(
  course: ClassCourse,
  session: ExamSession,
  studentsMap: Record<string, Student>
): ExamReportAnalytics {
  const graded: Array<{ student: Student; score: number }> = [];
  const rankedRows: ExamReportAnalytics['rankedRows'] = [];

  course.studentIds.forEach((id, idx) => {
    const st = studentsMap[id];
    if (!st) return;
    const entry = session.entries[id];
    const scoreRaw = entry?.score ?? '';
    const scoreNum = parseScoreNumber(scoreRaw);
    if (scoreNum !== null) {
      graded.push({ student: st, score: scoreNum });
    }
    rankedRows.push({
      order: idx + 1,
      student: st,
      scoreRaw,
      scoreNum,
      classification: classifyScore(scoreNum),
      note: entry?.note ?? '',
    });
  });

  const sortedScores = graded.map((g) => g.score).sort((a, b) => a - b);
  const enteredCount = sortedScores.length;
  const average =
    enteredCount > 0
      ? sortedScores.reduce((acc, v) => acc + v, 0) / enteredCount
      : null;

  let median: number | null = null;
  if (enteredCount > 0) {
    const mid = Math.floor(enteredCount / 2);
    median =
      enteredCount % 2 === 1
        ? sortedScores[mid]
        : (sortedScores[mid - 1] + sortedScores[mid]) / 2;
  }

  const maxScore = enteredCount > 0 ? sortedScores[enteredCount - 1] : null;
  const minScore = enteredCount > 0 ? sortedScores[0] : null;
  const goodPlusCount = sortedScores.filter((s) => s >= 8.0).length;
  const goodPlusPct =
    enteredCount > 0 ? Math.round((goodPlusCount / enteredCount) * 100) : 0;
  const attentionCount = sortedScores.filter((s) => s < 6.5).length;

  const histogram = [
    { label: '< 5.0', count: sortedScores.filter((s) => s < 5.0).length },
    { label: '5.0 – 6.25', count: sortedScores.filter((s) => s >= 5.0 && s < 6.5).length },
    { label: '6.5 – 7.75', count: sortedScores.filter((s) => s >= 6.5 && s < 8.0).length },
    { label: '8.0 – 8.75', count: sortedScores.filter((s) => s >= 8.0 && s < 9.0).length },
    { label: '9.0 – 10', count: sortedScores.filter((s) => s >= 9.0).length },
  ];

  const tierDefs: Array<{
    label: string;
    range: string;
    match: (s: number) => boolean;
    tone: 'moss' | 'sage' | 'amber' | 'brick';
  }> = [
    { label: 'Xuất sắc / Giỏi', range: '≥ 8.5', match: (s) => s >= 8.5, tone: 'moss' },
    { label: 'Khá', range: '7.0 – 8.25', match: (s) => s >= 7.0 && s < 8.5, tone: 'sage' },
    { label: 'Trung bình', range: '5.0 – 6.75', match: (s) => s >= 5.0 && s < 7.0, tone: 'amber' },
    { label: 'Cần cố gắng', range: '< 5.0', match: (s) => s < 5.0, tone: 'brick' },
  ];

  const tiers = tierDefs.map((t) => {
    const count = sortedScores.filter(t.match).length;
    const pct = enteredCount > 0 ? Math.round((count / enteredCount) * 100) : 0;
    return {
      label: t.label,
      range: t.range,
      count,
      pct,
      tone: t.tone,
    };
  });

  const topFive = [...graded]
    .sort((a, b) => b.score - a.score || a.student.firstName.localeCompare(b.student.firstName, 'vi'))
    .slice(0, 5);

  const belowThreshold = [...graded]
    .filter((g) => g.score < 6.5)
    .sort((a, b) => a.score - b.score || a.student.firstName.localeCompare(b.student.firstName, 'vi'));

  const attentionList =
    belowThreshold.length > 0
      ? belowThreshold.slice(0, 8)
      : [...graded]
          .sort((a, b) => a.score - b.score)
          .slice(0, Math.min(5, graded.length));

  return {
    enteredCount,
    totalStudents: course.studentIds.length,
    average,
    median,
    maxScore,
    minScore,
    goodPlusCount,
    goodPlusPct,
    attentionCount,
    histogram,
    tiers,
    topFive,
    attentionList,
    rankedRows,
  };
}
