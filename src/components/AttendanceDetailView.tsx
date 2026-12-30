import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Download,
  MessageSquarePlus,
  Save,
} from 'lucide-react';
import {
  AttendanceSession,
  AttendanceStatus,
  ClassCourse,
  Student,
} from '../types';
import { computeAttendanceCounts, formatCurrency } from '../utils/format';
import { exportAttendanceSessionCsv } from '../utils/csv';
import { AnimatedNumber } from './ComicPrimitives';

interface AttendanceDetailViewProps {
  course: ClassCourse;
  session: AttendanceSession;
  students: Record<string, Student>;
  onBackToClasses: () => void;
  onBackToHistory: () => void;
  onUpdateEntry: (
    studentId: string,
    patch: { status?: AttendanceStatus; note?: string }
  ) => void;
  onMarkAllPresent: () => void;
}

const STATUS_OPTIONS: Array<{
  value: AttendanceStatus;
  label: string;
  title: string;
}> = [
  { value: 'x', label: 'x', title: 'Đi học trực tiếp (phím X)' },
  { value: 'o', label: 'o', title: 'Học online (phím O)' },
  { value: 'p', label: 'p', title: 'Nghỉ có phép (phím P)' },
  { value: 'n', label: 'n', title: 'Nghỉ không phép (phím N)' },
];

export const AttendanceDetailView: React.FC<AttendanceDetailViewProps> = ({
  course,
  session,
  students,
  onBackToClasses,
  onBackToHistory,
  onUpdateEntry,
  onMarkAllPresent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'absent'>('all');
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [activeRowIndex, setActiveRowIndex] = useState<number>(0);

  const rowRefs = useRef<Array<HTMLTableRowElement | null>>([]);
  const noteInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const counts = useMemo(() => computeAttendanceCounts(session), [session]);

  const scheduleText = course.schedule
    .map((s) => `${s.dayLabel}: ${s.startTime} → ${s.endTime}`)
    .join(' · ');

  const rosterStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return course.studentIds
      .map((id, index) => {
        const rawEntry = session.entries[id];
        const safeStatus: AttendanceStatus =
          rawEntry?.status === 'o' ||
          rawEntry?.status === 'p' ||
          rawEntry?.status === 'n'
            ? rawEntry.status
            : 'x';
        return {
          order: index + 1,
          student: students[id],
          entry: {
            studentId: id,
            status: safeStatus,
            note: rawEntry?.note ?? '',
          },
        };
      })
      .filter((row) => {
        if (!row.student) return false;
        if (statusFilter === 'online' && row.entry.status !== 'o') {
          return false;
        }
        if (
          statusFilter === 'absent' &&
          row.entry.status !== 'p' &&
          row.entry.status !== 'n'
        ) {
          return false;
        }
        if (q) {
          const fullName = `${row.student.lastName} ${row.student.firstName}`.toLowerCase();
          return (
            row.student.code.toLowerCase().includes(q) ||
            fullName.includes(q) ||
            row.student.school.toLowerCase().includes(q) ||
            row.student.parentPhone.includes(q)
          );
        }
        return true;
      });
  }, [course.studentIds, students, session.entries, searchQuery, statusFilter]);

  const handleSaveClick = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setSavedNotice(`Đã lưu lúc ${hh}:${mm}`);
  };

  const focusRow = (idx: number) => {
    const bounded = Math.max(0, Math.min(rosterStudents.length - 1, idx));
    setActiveRowIndex(bounded);
    const rowEl = rowRefs.current[bounded];
    if (rowEl) {
      rowEl.focus();
    }
  };

  const handleRowKeyDown = (
    e: React.KeyboardEvent<HTMLTableRowElement>,
    rowIndex: number,
    studentId: string
  ) => {
    const targetTag = (e.target as HTMLElement).tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

    const key = e.key.toLowerCase();
    if (key === 'arrowdown') {
      e.preventDefault();
      focusRow(rowIndex + 1);
    } else if (key === 'arrowup') {
      e.preventDefault();
      focusRow(rowIndex - 1);
    } else if (key === 'x' || key === 'o' || key === 'p' || key === 'n') {
      e.preventDefault();
      onUpdateEntry(studentId, { status: key as AttendanceStatus });
      if (rowIndex + 1 < rosterStudents.length) {
        focusRow(rowIndex + 1);
      }
    }
  };

  const openNoteForStudent = (studentId: string) => {
    setExpandedNotes((prev) => ({ ...prev, [studentId]: true }));
    setTimeout(() => {
      noteInputRefs.current[studentId]?.focus();
    }, 10);
  };

  return (
    <div className="px-5 py-6 lg:px-9 lg:py-7 max-w-[1440px] space-y-5">
      {/* Header & Action Bar */}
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
              Lịch sử điểm danh {course.code}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#0F2942]" strokeWidth={2} />
            <span className="font-mono-num text-[#0F2942]">{session.dateTimeDisplay}</span>
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-comic-display text-3xl font-extrabold text-[#0F2942]">
              Điểm danh {course.code}
            </h1>
            <span className="px-2.5 py-0.5 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[12px] font-bold text-[#0F2942]">
              {session.dateTimeDisplay}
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
            onClick={() => exportAttendanceSessionCsv(course, session, students)}
            className="btn-25d-secondary h-9 px-3.5 font-comic-display text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={handleSaveClick}
            className="btn-25d-primary h-9 px-4 font-comic-display text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Lưu điểm danh</span>
          </button>
        </div>
      </div>

      {/* Unified Overview Panel: Left Class Info + Right 4 Attendance Counters (x, o, p, n) */}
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
              Người điểm danh
            </span>
            <span className="font-bold text-[#0F2942]">{session.takenBy}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-3 xl:pt-0 border-t xl:border-t-0 xl:border-l border-[#CBD5E1] xl:pl-5">
          <div className="px-3.5 py-2 bg-[#DCFCE7] border-[1.5px] border-[#15803D] rounded-[4px] min-w-[90px]">
            <div className="font-mono-num text-[10px] font-bold uppercase text-[#15803D]">
              Đi học (x)
            </div>
            <AnimatedNumber
              value={counts.present}
              className="font-mono-num text-xl font-bold text-[#15803D]"
            />
          </div>
          <div className="px-3.5 py-2 bg-[#CCFBF1] border-[1.5px] border-[#0F766E] rounded-[4px] min-w-[90px]">
            <div className="font-mono-num text-[10px] font-bold uppercase text-[#0F766E]">
              Online (o)
            </div>
            <AnimatedNumber
              value={counts.online}
              className="font-mono-num text-xl font-bold text-[#0F766E]"
            />
          </div>
          <div className="px-3.5 py-2 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] min-w-[90px]">
            <div className="font-mono-num text-[10px] font-bold uppercase text-[#0284C7]">
              Có phép (p)
            </div>
            <AnimatedNumber
              value={counts.excused}
              className="font-mono-num text-xl font-bold text-[#0284C7]"
            />
          </div>
          <div className="px-3.5 py-2 bg-[#E6EEF6] border-[1.5px] border-[#0F2942] rounded-[4px] min-w-[104px]">
            <div className="font-mono-num text-[10px] font-bold uppercase text-[#0F2942]">
              Không phép (n)
            </div>
            <AnimatedNumber
              value={counts.unexcused}
              className="font-mono-num text-xl font-bold text-[#0F2942]"
            />
          </div>
        </div>
      </section>

      {/* Filter & Quick Actions Panel */}
      <div className="panel-25d-sub p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm mã HS, họ tên, SĐT hoặc trường..."
            className="w-64 sm:w-72 h-9 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] text-[12.5px] font-medium text-[#0F2942] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
          />
          <div className="inline-flex border-[1.5px] border-[#0F2942] rounded-[4px] overflow-hidden bg-[#FFFFFF]">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`h-9 px-3 font-comic-display text-[12px] font-bold cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[#1D4ED8] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#475E75] hover:bg-[#F0F6FC] hover:text-[#0F2942]'
              }`}
            >
              Tất cả ({course.studentIds.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('online')}
              className={`h-9 px-3 border-l-[1.5px] border-[#0F2942] font-comic-display text-[12px] font-bold cursor-pointer ${
                statusFilter === 'online'
                  ? 'bg-[#0F766E] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#475E75] hover:bg-[#F0FDFA] hover:text-[#0F2942]'
              }`}
            >
              Online ({counts.online})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('absent')}
              className={`h-9 px-3 border-l-[1.5px] border-[#0F2942] font-comic-display text-[12px] font-bold cursor-pointer ${
                statusFilter === 'absent'
                  ? 'bg-[#0F2942] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#475E75] hover:bg-[#F0F6FC] hover:text-[#0F2942]'
              }`}
            >
              Đang vắng ({counts.excused + counts.unexcused})
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono-num text-[11px] font-bold text-[#475E75]">
            Phím nhanh: chọn dòng + bấm{' '}
            <span className="text-[#15803D]">x</span> /{' '}
            <span className="text-[#0F766E]">o</span> /{' '}
            <span className="text-[#0284C7]">p</span> /{' '}
            <span className="text-[#0F2942]">n</span> ·{' '}
            <span className="text-[#0F2942]">↑ ↓</span>
          </span>
          <button
            type="button"
            onClick={() => {
              onMarkAllPresent();
              setSavedNotice('Đã đặt toàn bộ đi học (x)');
            }}
            className="btn-25d-secondary h-9 px-3.5 font-comic-display text-[12px] font-bold cursor-pointer"
          >
            Đánh dấu tất cả đi học (x)
          </button>
        </div>
      </div>

      {/* Attendance Table */}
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
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                SĐT PHHS
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                Trường
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                Điểm danh
              </th>
              <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] min-w-[200px]">
                Chú thích
              </th>
            </tr>
          </thead>
          <tbody>
            {rosterStudents.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 px-4 text-center font-medium text-[#475E75]">
                  Không có học sinh nào khớp bộ lọc.
                </td>
              </tr>
            ) : (
              rosterStudents.map(({ order, student, entry }, rowIndex) => {
                const isNoteExpanded =
                  Boolean(expandedNotes[student.id]) || entry.note.trim() !== '';
                const rowTone =
                  entry.status === 'n'
                    ? 'bg-[#E6EEF6]'
                    : entry.status === 'p'
                      ? 'bg-[#F0F9FF]'
                      : entry.status === 'o'
                        ? 'bg-[#F0FDFA]'
                        : 'bg-[#FFFFFF]';
                const isFocusedRow = activeRowIndex === rowIndex;

                return (
                  <tr
                    key={student.id}
                    ref={(el) => {
                      rowRefs.current[rowIndex] = el;
                    }}
                    tabIndex={0}
                    onClick={() => setActiveRowIndex(rowIndex)}
                    onKeyDown={(e) => handleRowKeyDown(e, rowIndex, student.id)}
                    style={{ animationDelay: `${Math.min(rowIndex, 14) * 16}ms` }}
                    className={`academic-row animate-stagger-reveal border-b last:border-b-0 border-[#E2E8F0] ${rowTone} ${
                      isFocusedRow && entry.status === 'x' ? 'bg-[#F0F6FC]' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono-num text-[12px] font-bold text-[#475E75]">
                      {order}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-[12.5px] font-bold text-[#1D4ED8] whitespace-nowrap">
                      {student.code}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#0F2942] whitespace-nowrap">
                      {student.lastName}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#0F2942] whitespace-nowrap">
                      {student.firstName}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-[12.5px] font-semibold text-[#475E75] whitespace-nowrap">
                      {student.parentPhone}
                    </td>
                    <td className="py-2.5 px-3 text-[#475E75] whitespace-nowrap">
                      {student.school}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div
                        role="group"
                        aria-label={`Trạng thái điểm danh của ${student.lastName} ${student.firstName}`}
                        className="inline-flex items-center gap-[6px] pb-0.5"
                      >
                        {STATUS_OPTIONS.map((opt) => {
                          const active = entry.status === opt.value;
                          const keycapClass = !active
                            ? 'keycap-25d-idle'
                            : opt.value === 'x'
                              ? 'keycap-25d-x-active'
                              : opt.value === 'o'
                                ? 'keycap-25d-o-active'
                                : opt.value === 'p'
                                  ? 'keycap-25d-p-active'
                                  : 'keycap-25d-n-active';
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              title={opt.title}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveRowIndex(rowIndex);
                                onUpdateEntry(student.id, { status: opt.value });
                              }}
                              className={`keycap-25d cursor-pointer ${keycapClass}`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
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
                          placeholder="Nhập ghi chú..."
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
    </div>
  );
};
