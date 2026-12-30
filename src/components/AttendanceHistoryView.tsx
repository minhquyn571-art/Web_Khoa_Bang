import React, { useMemo, useState } from 'react';
import { CalendarPlus, ChevronRight } from 'lucide-react';
import { AttendanceSession, ClassCourse, SchoolYear } from '../types';
import {
  computeAttendanceCounts,
  formatDateTimeInputToDisplay,
} from '../utils/format';
import { ClassInfoPanel } from './ClassInfoPanel';
import { AnimatedNumber } from './ComicPrimitives';

interface AttendanceHistoryViewProps {
  course: ClassCourse;
  allClasses: ClassCourse[];
  schoolYear: SchoolYear;
  sessions: AttendanceSession[];
  onSwitchClass: (classId: string) => void;
  onBackToClasses: () => void;
  onCreateSession: (dateTimeLocal: string) => void;
  onOpenSessionDetail: (sessionId: string) => void;
  onUpdateClassNote: (note: string) => void;
}

export const AttendanceHistoryView: React.FC<AttendanceHistoryViewProps> = ({
  course,
  allClasses,
  schoolYear,
  sessions,
  onSwitchClass,
  onBackToClasses,
  onCreateSession,
  onOpenSessionDetail,
  onUpdateClassNote,
}) => {
  const [dateTimeLocal, setDateTimeLocal] = useState('2026-12-29T21:30');

  const classSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.classId === course.id)
        .sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
    [sessions, course.id]
  );

  const yearClasses = useMemo(
    () => allClasses.filter((c) => c.schoolYear === schoolYear),
    [allClasses, schoolYear]
  );

  const previewFormatted = useMemo(
    () => formatDateTimeInputToDisplay(dateTimeLocal),
    [dateTimeLocal]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateTimeLocal) return;
    onCreateSession(dateTimeLocal);
  };

  return (
    <div className="px-5 py-6 lg:px-9 lg:py-7 max-w-[1440px] space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <nav
            aria-label="Đường dẫn"
            className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#475E75]"
          >
            <button
              type="button"
              onClick={onBackToClasses}
              className="text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
            >
              Danh sách ca học
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#0F2942]" strokeWidth={2} />
            <span className="text-[#0F2942]">Lịch sử điểm danh {course.code}</span>
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-comic-display text-3xl font-extrabold text-[#0F2942]">
              Lịch sử điểm danh {course.code}
            </h1>
            <span className="px-2.5 py-0.5 bg-[#DBEAFE] border-[1.5px] border-[#1D4ED8] rounded-[4px] font-mono-num text-[11px] font-bold uppercase text-[#1D4ED8]">
              {course.schoolYear}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="attendance-class-switcher"
            className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#475E75]"
          >
            Chuyển lớp
          </label>
          <select
            id="attendance-class-switcher"
            value={course.id}
            onChange={(e) => onSwitchClass(e.target.value)}
            className="h-9 px-2.5 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-[12.5px] font-bold text-[#0F2942] cursor-pointer"
          >
            {yearClasses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.teacher}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Asymmetric 2-column grid (62% / 38%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[62%_38%] gap-6 items-start">
        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="panel-25d p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h2 className="font-comic-display text-base font-extrabold text-[#0F2942]">
                Thêm buổi điểm danh mới
              </h2>
              <span className="font-mono-num text-[11.5px] font-bold text-[#0284C7]">
                {previewFormatted.dateTimeDisplay}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="datetime-local"
                value={dateTimeLocal}
                onChange={(e) => setDateTimeLocal(e.target.value)}
                required
                aria-label="Ngày giờ điểm danh"
                className="flex-1 h-10 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-[13px] font-bold text-[#0F2942] focus:border-[#1D4ED8]"
              />
              <button
                type="submit"
                className="btn-25d-primary h-10 px-4 font-comic-display text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <CalendarPlus className="w-4 h-4" strokeWidth={2} />
                <span>Thêm điểm danh</span>
              </button>
            </div>
          </form>

          <div className="panel-25d overflow-hidden">
            <div className="px-5 py-3 bg-[#FFFFFF] border-b-2 border-[#0F2942] flex items-center justify-between">
              <h2 className="font-comic-display text-lg font-extrabold text-[#0F2942]">
                Lịch sử điểm danh
              </h2>
              <span className="px-2.5 py-0.5 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[11.5px] font-bold text-[#0F2942]">
                <AnimatedNumber value={classSessions.length} /> buổi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr className="bg-[#E2EDF7] border-b-2 border-[#0F2942] text-left">
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] w-12">
                      TT
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                      Ngày điểm danh
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                      Người điểm danh
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] text-right">
                      Đi học (x)
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] text-right">
                      Online (o)
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] text-right">
                      Vắng (p / n)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {classSessions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 px-4 text-center font-medium text-[#475E75]">
                        Chưa có buổi điểm danh nào cho lớp {course.code}.
                      </td>
                    </tr>
                  ) : (
                    classSessions.map((session, idx) => {
                      const counts = computeAttendanceCounts(session);
                      return (
                        <tr
                          key={session.id}
                          style={{ animationDelay: `${Math.min(idx, 12) * 18}ms` }}
                          onClick={() => onOpenSessionDetail(session.id)}
                          className="academic-row animate-stagger-reveal border-b last:border-b-0 border-[#E2E8F0] cursor-pointer"
                        >
                          <td className="py-2.5 px-3 font-mono-num text-[12.5px] font-bold text-[#475E75]">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono-num text-[13px] font-bold text-[#1D4ED8] hover:underline underline-offset-4">
                              {session.dateTimeDisplay}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#0F2942]">{session.takenBy}</td>
                          <td className="py-2.5 px-3 font-mono-num text-[#15803D] text-right font-bold">
                            {counts.present}
                          </td>
                          <td className="py-2.5 px-3 font-mono-num text-[#0F766E] text-right font-bold">
                            {counts.online}
                          </td>
                          <td className="py-2.5 px-3 font-mono-num text-[#475E75] text-right font-bold">
                            {counts.excused} / {counts.unexcused}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-20">
          <ClassInfoPanel course={course} onUpdateNote={onUpdateClassNote} />
        </aside>
      </div>
    </div>
  );
};
