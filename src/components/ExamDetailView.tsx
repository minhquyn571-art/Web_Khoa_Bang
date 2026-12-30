import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FileBarChart2,
  MessageSquarePlus,
  Save,
  Terminal,
  X,
} from 'lucide-react';
import { ClassCourse, ExamSession, Student } from '../types';
import {
  computeExamStats,
  formatCurrency,
  normalizeScoreInput,
} from '../utils/format';
import { AnimatedNumber } from './ComicPrimitives';
import { ExamReportModal } from './ExamReportModal';

interface ExamDetailViewProps {
  course: ClassCourse;
  session: ExamSession;
  students: Record<string, Student>;
  onBackToClasses: () => void;
  onBackToHistory: () => void;
  onUpdateEntry: (
    studentId: string,
    patch: { score?: string; note?: string }
  ) => void;
  onBatchUpdateScores: (updates: Array<{ studentId: string; score: string }>) => void;
}

function stripVietnameseTones(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export const ExamDetailView: React.FC<ExamDetailViewProps> = ({
  course,
  session,
  students,
  onBackToClasses,
  onBackToHistory,
  onUpdateEntry,
  onBatchUpdateScores,
}) => {
  const [commandInput, setCommandInput] = useState('');
  const [selectedMatchIdx, setSelectedMatchIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [flashedIds, setFlashedIds] = useState<Record<string, number>>({});
  const [scoreBubble, setScoreBubble] = useState<{
    studentId: string;
    score: string;
    stamp: number;
  } | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  // Score Input Dialog state (opened on Enter after Tab/selecting student)
  const [dialogStudent, setDialogStudent] = useState<Student | null>(null);
  const [dialogScore, setDialogScore] = useState('');

  const commandInputRef = useRef<HTMLInputElement | null>(null);
  const dialogScoreInputRef = useRef<HTMLInputElement | null>(null);
  const scoreInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const noteInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    commandInputRef.current?.focus();

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !reportOpen && !dialogStudent) {
        const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          commandInputRef.current?.focus();
          commandInputRef.current?.select();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [reportOpen, dialogStudent]);

  // Auto-focus & select score input whenever Score Input Dialog opens
  useEffect(() => {
    if (dialogStudent) {
      setTimeout(() => {
        dialogScoreInputRef.current?.focus();
        dialogScoreInputRef.current?.select();
      }, 15);
    }
  }, [dialogStudent]);

  const stats = useMemo(
    () => computeExamStats(session, course.studentIds.length),
    [session, course.studentIds.length]
  );

  const scheduleText = course.schedule
    .map((s) => `${s.dayLabel}: ${s.startTime} → ${s.endTime}`)
    .join(' · ');

  const parsedCommand = useMemo(() => {
    const raw = commandInput.trim();
    if (!raw) return { query: '', score: null as string | null };

    const withScore = raw.match(/^(.*?)\s+([0-9]+(?:[.,][0-9]+)?)$/);
    if (withScore) {
      return {
        query: withScore[1].trim(),
        score: normalizeScoreInput(withScore[2]),
      };
    }
    return { query: raw, score: null as string | null };
  }, [commandInput]);

  const commandMatches = useMemo(() => {
    const qRaw = parsedCommand.query;
    if (!qRaw) return [];
    const qLower = qRaw.toLowerCase();
    const qNoTone = stripVietnameseTones(qRaw);

    const scored: Array<{ student: Student; rank: number }> = [];

    course.studentIds.forEach((id) => {
      const st = students[id];
      if (!st) return;
      const codeLower = st.code.toLowerCase();
      const suffix = codeLower.split('.').pop() ?? '';
      const firstNoTone = stripVietnameseTones(st.firstName);
      const fullNoTone = stripVietnameseTones(`${st.lastName} ${st.firstName}`);
      const fullLower = `${st.lastName} ${st.firstName}`.toLowerCase();

      let rank = 999;
      if (suffix === qLower || codeLower === qLower) rank = 1;
      else if (suffix.startsWith(qLower) || codeLower.includes(qLower)) rank = 2;
      else if (firstNoTone === qNoTone) rank = 3;
      else if (firstNoTone.startsWith(qNoTone)) rank = 4;
      else if (fullLower.includes(qLower) || fullNoTone.includes(qNoTone)) rank = 5;

      if (rank < 999) {
        scored.push({ student: st, rank });
      }
    });

    return scored
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          a.student.firstName.localeCompare(b.student.firstName, 'vi')
      )
      .slice(0, 6)
      .map((s) => s.student);
  }, [parsedCommand.query, course.studentIds, students]);

  useEffect(() => {
    setSelectedMatchIdx(0);
  }, [parsedCommand.query]);

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qNoTone = stripVietnameseTones(searchQuery.trim());

    return course.studentIds
      .map((id, idx) => ({
        order: idx + 1,
        student: students[id],
        entry: session.entries[id] ?? { studentId: id, score: '', note: '' },
      }))
      .filter((r) => {
        if (!r.student) return false;
        if (!q) return true;
        const fullName = `${r.student.lastName} ${r.student.firstName}`;
        return (
          r.student.code.toLowerCase().includes(q) ||
          fullName.toLowerCase().includes(q) ||
          stripVietnameseTones(fullName).includes(qNoTone)
        );
      });
  }, [course.studentIds, students, session.entries, searchQuery]);

  const triggerRowFlash = (ids: string[]) => {
    const stamp = Date.now();
    setFlashedIds((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = stamp;
      });
      return next;
    });
  };

  const applyQuickScore = (target: Student, score: string) => {
    const normalized = normalizeScoreInput(score);
    const stamp = Date.now();
    onUpdateEntry(target.id, { score: normalized });
    setCommandInput('');
    triggerRowFlash([target.id]);
    setScoreBubble({ studentId: target.id, score: normalized, stamp });
    setTimeout(() => {
      setScoreBubble((cur) => (cur?.stamp === stamp ? null : cur));
    }, 1800);

    rowRefs.current[target.id]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    setSavedNotice(
      `Đã điền ${normalized} điểm cho ${target.lastName} ${target.firstName} (${target.code})`
    );
  };

  const openScoreDialogFor = (student: Student) => {
    setDialogStudent(student);
    setDialogScore(session.entries[student.id]?.score ?? '');
  };

  const closeDialogAndRefocusBar = () => {
    setDialogStudent(null);
    setDialogScore('');
    setTimeout(() => {
      commandInputRef.current?.focus();
    }, 15);
  };

  const handleDialogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dialogStudent) return;
    const normalized = normalizeScoreInput(dialogScore);
    if (normalized !== '') {
      applyQuickScore(dialogStudent, normalized);
    } else {
      onUpdateEntry(dialogStudent.id, { score: '' });
      setCommandInput('');
    }
    setDialogStudent(null);
    setDialogScore('');
    setTimeout(() => {
      commandInputRef.current?.focus();
    }, 20);
  };

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      if (commandMatches.length > 0 && commandInput.trim() !== '') {
        e.preventDefault();
        if (e.shiftKey) {
          setSelectedMatchIdx(
            (i) => (i - 1 + commandMatches.length) % commandMatches.length
          );
        } else {
          setSelectedMatchIdx((i) => (i + 1) % commandMatches.length);
        }
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      if (commandMatches.length > 0) {
        e.preventDefault();
        setSelectedMatchIdx((i) => (i + 1) % commandMatches.length);
      }
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      if (commandMatches.length > 0) {
        e.preventDefault();
        setSelectedMatchIdx(
          (i) => (i - 1 + commandMatches.length) % commandMatches.length
        );
      }
      return;
    }
    if (e.key === 'Escape') {
      setCommandInput('');
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = commandMatches[selectedMatchIdx] ?? commandMatches[0];
      if (!target) return;

      if (parsedCommand.score !== null) {
        applyQuickScore(target, parsedCommand.score);
      } else {
        openScoreDialogFor(target);
      }
    }
  };

  const handleScoreKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIndex: number
  ) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = scoreInputRefs.current[rowIndex + 1];
      if (next) {
        next.focus();
        next.select();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = scoreInputRefs.current[rowIndex - 1];
      if (prev) {
        prev.focus();
        prev.select();
      }
    }
  };

  const handleScorePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    startRowIndex: number
  ) => {
    const raw = e.clipboardData.getData('text');
    if (!raw || (!raw.includes('\n') && !raw.includes('\r') && !raw.includes('\t'))) {
      return;
    }
    e.preventDefault();
    const lines = raw.replace(/\r?\n$/, '').split(/\r?\n/);
    const updates: Array<{ studentId: string; score: string }> = [];

    lines.forEach((line, offset) => {
      const targetRow = rows[startRowIndex + offset];
      if (!targetRow) return;
      const firstCell = line.split('\t')[0] ?? '';
      updates.push({
        studentId: targetRow.student.id,
        score: normalizeScoreInput(firstCell),
      });
    });

    if (updates.length > 0) {
      onBatchUpdateScores(updates);
      triggerRowFlash(updates.map((u) => u.studentId));
      setSavedNotice(`Đã điền điểm cho ${updates.length} học sinh`);
    }
  };

  const handleSave = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setSavedNotice(`Đã lưu bảng điểm lúc ${hh}:${mm}`);
  };

  const openNoteForStudent = (studentId: string) => {
    setExpandedNotes((prev) => ({ ...prev, [studentId]: true }));
    setTimeout(() => {
      noteInputRefs.current[studentId]?.focus();
    }, 10);
  };

  return (
    <div className="no-print px-5 py-6 lg:px-9 lg:py-7 max-w-[1440px] space-y-5">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <nav
            aria-label="Đường dẫn"
            className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-[#475E75]"
          >
            <button
              type="button"
              onClick={onBackToClasses}
              className="text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
            >
              Danh sách ca học
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#0F2942]" strokeWidth={2} />
            <button
              type="button"
              onClick={onBackToHistory}
              className="text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
            >
              Lịch sử điểm kiểm tra {course.code}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#0F2942]" strokeWidth={2} />
            <span className="font-mono-num text-[#0F2942]">{session.dateDisplay}</span>
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-comic-display text-3xl font-extrabold text-[#0F2942]">
              Chi tiết điểm kiểm tra {course.code}
            </h1>
            <span className="px-2.5 py-0.5 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[12px] font-bold text-[#0F2942]">
              Ngày {session.dateDisplay}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {savedNotice && (
            <span className="animate-bubble-pop inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#DCFCE7] border-[1.5px] border-[#15803D] rounded-[4px] font-mono-num text-[11.5px] font-bold text-[#15803D]">
              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
              {savedNotice}
            </span>
          )}
          <button
            type="button"
            onClick={onBackToHistory}
            className="btn-25d-secondary h-9 px-3.5 font-comic-display text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Quay lại</span>
          </button>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="btn-25d-teal h-9 px-3.5 font-comic-display text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileBarChart2 className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Xuất báo cáo</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn-25d-primary h-9 px-4 font-comic-display text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Lưu bảng điểm</span>
          </button>
        </div>
      </div>

      {/* Unified Overview Panel */}
      <section className="panel-25d px-5 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[12.5px]">
          <div>
            <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75] block">
              Ca học · Giáo viên
            </span>
            <span className="font-bold text-[#0F2942]">
              <span className="font-mono-num text-[#1D4ED8]">{course.code}</span> ({course.subject}) · {course.teacher}
            </span>
          </div>
          <div className="hidden sm:block h-8 w-[1px] bg-[#CBD5E1]" />
          <div>
            <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75] block">
              Lịch học · Học phí
            </span>
            <span className="font-mono-num font-bold text-[#0F2942]">
              {scheduleText} · {formatCurrency(course.tuitionPerSession)}đ
            </span>
          </div>
          <div className="hidden sm:block h-8 w-[1px] bg-[#CBD5E1]" />
          <div>
            <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75] block">
              Người nhập điểm
            </span>
            <span className="font-bold text-[#0F2942]">{session.enteredBy}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-3 xl:pt-0 border-t xl:border-t-0 xl:border-l border-[#CBD5E1] xl:pl-5">
          <div className="px-3.5 py-2 bg-[#DBEAFE] border-[1.5px] border-[#1D4ED8] rounded-[4px] min-w-[106px]">
            <div className="font-mono-num text-[10px] font-bold uppercase text-[#1D4ED8]">
              ĐTB lớp
            </div>
            <AnimatedNumber
              value={stats.averageNum !== null ? stats.averageNum : '—'}
              decimals={2}
              className="font-mono-num text-xl font-bold text-[#0F2942]"
            />
          </div>
          <div className="px-3.5 py-2 bg-[#DCFCE7] border-[1.5px] border-[#15803D] rounded-[4px] min-w-[120px]">
            <div className="font-mono-num text-[10px] font-bold uppercase text-[#15803D]">
              Đã chấm bài
            </div>
            <div className="font-mono-num text-xl font-bold text-[#15803D]">
              <AnimatedNumber value={stats.enteredCount} /> / {stats.totalStudents}
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Score Command Bar (Tab cycles student, Enter opens Score Dialog) */}
      <div className="sticky top-16 z-20 panel-25d p-3.5 sm:p-4 bg-[#FFFFFF]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 bg-[#1D4ED8] text-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" strokeWidth={2.2} />
              NHẬP NHANH
            </span>
            <span className="font-comic-display text-[13px] font-bold text-[#0F2942]">
              Thanh Nhập Điểm Tốc Độ
            </span>
          </div>
          <span className="font-mono-num text-[11px] font-bold text-[#475E75]">
            Gõ tên/mã → nhấn <span className="px-1.5 py-0.5 bg-[#E2EDF7] border border-[#0F2942] rounded-[3px] text-[#0F2942]">Tab</span> chọn HS → <span className="px-1.5 py-0.5 bg-[#E2EDF7] border border-[#0F2942] rounded-[3px] text-[#0F2942]">Enter</span> mở ô nhập điểm (hoặc gõ liền <span className="text-[#1D4ED8]">0729 8.5</span>)
          </span>
        </div>

        <input
          ref={commandInputRef}
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          onKeyDown={handleCommandKeyDown}
          placeholder="Gõ tên hoặc đuôi mã HS (vd: hoang) rồi nhấn Tab chọn và Enter nhập điểm..."
          aria-label="Thanh nhập điểm tốc độ"
          className="w-full h-10 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] focus:border-[#1D4ED8] rounded-[4px] font-mono-num text-[13.5px] font-bold text-[#0F2942] placeholder:text-[#64748B]"
        />

        {parsedCommand.query !== '' && (
          <div className="mt-2.5 border-t-[1.5px] border-[#CBD5E1] pt-2.5">
            {commandMatches.length === 0 ? (
              <div className="font-mono-num text-[12px] font-bold text-[#0F2942] py-1">
                Không tìm thấy học sinh khớp “{parsedCommand.query}”.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {commandMatches.map((st, idx) => {
                  const isSelected = idx === selectedMatchIdx;
                  const currentScore = session.entries[st.id]?.score ?? '';
                  return (
                    <button
                      key={st.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        setSelectedMatchIdx(idx);
                        if (parsedCommand.score !== null) {
                          applyQuickScore(st, parsedCommand.score);
                        } else {
                          openScoreDialogFor(st);
                        }
                      }}
                      className={`btn-press-soft px-3 py-1.5 rounded-[4px] border-[1.5px] text-[12px] text-left cursor-pointer flex items-center gap-2 ${
                        isSelected
                          ? 'bg-[#DBEAFE] border-[#1D4ED8] shadow-[2px_2px_0_#0F2942] ring-1 ring-[#1D4ED8]'
                          : 'bg-[#F0F6FC] border-[#CBD5E1] hover:border-[#0F2942]'
                      }`}
                    >
                      <span className="font-mono-num font-bold text-[#1D4ED8]">
                        {st.code}
                      </span>
                      <span className="font-bold text-[#0F2942]">
                        {st.lastName} {st.firstName}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#475E75]">
                        ({st.school})
                      </span>
                      {parsedCommand.score !== null ? (
                        <span className="px-1.5 py-0.5 bg-[#DCFCE7] border border-[#15803D] rounded-[3px] font-mono-num font-bold text-[#15803D]">
                          → {parsedCommand.score}
                        </span>
                      ) : currentScore ? (
                        <span className="font-mono-num text-[11px] font-bold text-[#475E75]">
                          [{currentScore}]
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table Filter & Keyboard Grid Hint Panel */}
      <div className="panel-25d-sub p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Lọc bảng theo mã HS hoặc họ tên..."
          className="w-64 sm:w-72 h-9 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] text-[12.5px] font-medium text-[#0F2942] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
        />
        <span className="font-mono-num text-[11px] font-bold text-[#475E75]">
          Bảng điểm: Enter / ↑ / ↓ nhảy dòng · Tự đổi dấu phẩy (8,5 → 8.5) · Hỗ trợ Ctrl+V dán cột Excel
        </span>
      </div>

      {/* Flat Scores Table */}
      <div className="panel-25d overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#E2EDF7] border-b-2 border-[#0F2942] text-left">
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] w-11">
                TT
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                Mã HS
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                Họ
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                Tên
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] text-center w-44">
                Điểm kiểm tra
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] min-w-[220px]">
                Chú thích
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center font-medium text-[#475E75]">
                  Không tìm thấy học sinh phù hợp.
                </td>
              </tr>
            ) : (
              rows.map(({ order, student, entry }, rowIndex) => {
                const numericVal = Number(entry.score.replace(',', '.'));
                const isLowScore =
                  entry.score.trim() !== '' && !Number.isNaN(numericVal) && numericVal < 6.5;
                const isTopScore =
                  entry.score.trim() !== '' && !Number.isNaN(numericVal) && numericVal >= 9.0;
                const isNoteExpanded =
                  Boolean(expandedNotes[student.id]) || entry.note.trim() !== '';
                const flashStamp = flashedIds[student.id];
                const showBubble = scoreBubble?.studentId === student.id;

                return (
                  <tr
                    key={`${student.id}-${flashStamp ?? 0}`}
                    ref={(el) => {
                      rowRefs.current[student.id] = el;
                    }}
                    style={{ animationDelay: `${Math.min(rowIndex, 14) * 16}ms` }}
                    className={`academic-row border-b last:border-b-0 border-[#E2E8F0] ${
                      flashStamp ? 'animate-blue-flash' : 'animate-stagger-reveal'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono-num text-[12px] font-bold text-[#475E75]">
                      {order}
                    </td>
                    <td className="py-2 px-3 font-mono-num text-[12.5px] font-bold text-[#1D4ED8] whitespace-nowrap">
                      {student.code}
                    </td>
                    <td className="py-2 px-3 font-medium text-[#0F2942] whitespace-nowrap">
                      {student.lastName}
                    </td>
                    <td className="py-2 px-3 font-bold text-[#0F2942] whitespace-nowrap">
                      {student.firstName}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <div className="inline-flex items-center justify-center gap-2 relative">
                        <input
                          ref={(el) => {
                            scoreInputRefs.current[rowIndex] = el;
                          }}
                          type="text"
                          inputMode="decimal"
                          value={entry.score}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            onUpdateEntry(student.id, {
                              score: e.target.value.replace(/,/g, '.'),
                            })
                          }
                          onKeyDown={(e) => handleScoreKeyDown(e, rowIndex)}
                          onPaste={(e) => handleScorePaste(e, rowIndex)}
                          aria-label={`Điểm kiểm tra của ${student.lastName} ${student.firstName}`}
                          placeholder="—"
                          className={`w-24 h-8 px-2 text-center font-mono-num text-[13.5px] font-bold rounded-[4px] border-[1.5px] ${
                            isLowScore
                              ? 'bg-[#E6EEF6] border-[#0F2942] text-[#0F2942] focus:border-[#1D4ED8]'
                              : isTopScore
                                ? 'bg-[#DCFCE7] border-[#15803D] text-[#15803D] focus:border-[#0F2942]'
                                : 'bg-[#FFFFFF] border-[#0F2942] text-[#0F2942] focus:border-[#1D4ED8]'
                          }`}
                        />

                        {showBubble && scoreBubble && (
                          <span className="animate-bubble-pop whitespace-nowrap inline-flex items-center gap-1 px-2 py-0.5 bg-[#DCFCE7] border-[1.5px] border-[#0F2942] rounded-[4px] shadow-[2px_2px_0_#0F2942] font-mono-num text-[11px] font-bold text-[#15803D]">
                            <span>+{scoreBubble.score}</span>
                            <Check className="w-3 h-3" strokeWidth={2.6} />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      {isNoteExpanded ? (
                        <input
                          ref={(el) => {
                            noteInputRefs.current[student.id] = el;
                          }}
                          type="text"
                          value={entry.note}
                          onChange={(e) =>
                            onUpdateEntry(student.id, { note: e.target.value })
                          }
                          onBlur={() => {
                            if (entry.note.trim() === '') {
                              setExpandedNotes((prev) => ({
                                ...prev,
                                [student.id]: false,
                              }));
                            }
                          }}
                          placeholder="Nhận xét bài làm..."
                          className="w-full h-8 px-2.5 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] focus:border-[#1D4ED8] rounded-[4px] text-[12.5px] font-medium text-[#0F2942] placeholder:text-[#64748B]"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => openNoteForStudent(student.id)}
                          className="btn-press-soft inline-flex items-center gap-1 h-7 px-2.5 border border-[#CBD5E1] hover:border-[#0F2942] bg-[#FFFFFF] hover:bg-[#F0F6FC] rounded-[4px] text-[12px] font-semibold text-[#475E75] hover:text-[#0F2942] cursor-pointer"
                        >
                          <MessageSquarePlus className="w-3 h-3" strokeWidth={2} />
                          <span>+ Ghi chú</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Quick Score Input Dialog (triggered by Tab -> Enter on student) */}
      {dialogStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Nhập điểm cho ${dialogStudent.lastName} ${dialogStudent.firstName}`}
          className="fixed inset-0 z-50 bg-[#0F2942]/45 flex items-center justify-center p-4"
          onClick={closeDialogAndRefocusBar}
        >
          <form
            onSubmit={handleDialogSubmit}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                closeDialogAndRefocusBar();
              }
            }}
            className="animate-modal-pop panel-25d w-full max-w-[400px] overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-[#E2EDF7] border-b-2 border-[#0F2942] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#1D4ED8] text-[#FFFFFF] border border-[#0F2942] rounded-[4px] font-mono-num text-[11.5px] font-bold">
                  {dialogStudent.code}
                </span>
                <span className="font-comic-display text-sm font-extrabold text-[#0F2942]">
                  Nhập điểm kiểm tra
                </span>
              </div>
              <button
                type="button"
                onClick={closeDialogAndRefocusBar}
                aria-label="Đóng hộp thoại"
                className="btn-25d-secondary h-7 w-7 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <div className="font-comic-display text-lg font-extrabold text-[#0F2942]">
                  {dialogStudent.lastName} {dialogStudent.firstName}
                </div>
                <div className="text-[12.5px] font-medium text-[#475E75]">
                  Trường: {dialogStudent.school}
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-dialog-score-input"
                  className="block font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#475E75] mb-1.5"
                >
                  Điểm số (tự đổi dấu phẩy sang chấm)
                </label>
                <input
                  ref={dialogScoreInputRef}
                  id="quick-dialog-score-input"
                  type="text"
                  inputMode="decimal"
                  value={dialogScore}
                  onChange={(e) => setDialogScore(e.target.value.replace(/,/g, '.'))}
                  placeholder="Ví dụ: 8.5"
                  className="w-full h-12 px-4 bg-[#FFFFFF] border-2 border-[#1D4ED8] rounded-[4px] font-mono-num text-2xl font-bold text-center text-[#0F2942]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="font-mono-num text-[11px] text-[#475E75]">
                  Enter: Lưu &amp; nhập tiếp · Esc: Hủy
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeDialogAndRefocusBar}
                    className="btn-25d-secondary h-9 px-3 text-[12.5px] font-bold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-25d-primary h-9 px-4 text-[12.5px] font-extrabold cursor-pointer"
                  >
                    Lưu điểm
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* A4 Report Preview Modal */}
      {reportOpen && (
        <ExamReportModal
          course={course}
          session={session}
          students={students}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
};
