import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  AttendanceSession,
  ClassCourse,
  ExamSession,
  SchoolYear,
  Student,
} from '../types';
import {
  computeAttendanceCounts,
  computeExamStats,
  formatCurrency,
} from '../utils/format';
import { exportClassRosterCsv } from '../utils/csv';
import { AnimatedNumber, PanelCard25D } from './ComicPrimitives';

interface ClassListViewProps {
  classes: ClassCourse[];
  students: Record<string, Student>;
  attendanceSessions: AttendanceSession[];
  examSessions: ExamSession[];
  schoolYear: SchoolYear;
  onOpenAttendanceHistory: (classId: string) => void;
  onOpenAttendanceDetail: (classId: string, sessionId: string) => void;
  onQuickCreateAttendanceToday: (classId: string) => void;
  onOpenExamHistory: (classId: string) => void;
  onOpenExamDetail: (classId: string, examId: string) => void;
  onQuickCreateExamToday: (classId: string) => void;
}

const GRADE_TABS: Array<{ id: string; label: string }> = [
  { id: '', label: 'Tất cả' },
  { id: '9', label: 'Khối 9' },
  { id: '11', label: 'Khối 11' },
  { id: '12', label: 'Khối 12' },
];

const SUBJECT_TABS: Array<{ id: string; label: string }> = [
  { id: '', label: 'Tất cả' },
  { id: 'Toán Đại', label: 'Toán Đại' },
  { id: 'Toán Hình', label: 'Toán Hình' },
  { id: 'Vật Lý', label: 'Vật Lý' },
  { id: 'Hóa Học', label: 'Hóa Học' },
];

export const ClassListView: React.FC<ClassListViewProps> = ({
  classes,
  students,
  attendanceSessions,
  examSessions,
  schoolYear,
  onOpenAttendanceHistory,
  onOpenAttendanceDetail,
  onQuickCreateAttendanceToday,
  onOpenExamHistory,
  onOpenExamDetail,
  onQuickCreateExamToday,
}) => {
  const [gradeFilter, setGradeFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedClassId, setExpandedClassId] = useState<string | null>(null);

  const carouselRef = useRef<HTMLDivElement | null>(null);

  const yearClasses = useMemo(
    () => classes.filter((c) => c.schoolYear === schoolYear),
    [classes, schoolYear]
  );

  const teacherOptions = useMemo(
    () =>
      Array.from(new Set(yearClasses.map((c) => c.teacher))).sort((a, b) =>
        a.localeCompare(b, 'vi')
      ),
    [yearClasses]
  );

  const classSessionsMap = useMemo(() => {
    const attMap = new Map<string, AttendanceSession[]>();
    const examMap = new Map<string, ExamSession[]>();

    attendanceSessions.forEach((s) => {
      const list = attMap.get(s.classId) ?? [];
      list.push(s);
      attMap.set(s.classId, list);
    });
    attMap.forEach((list) => list.sort((a, b) => b.dateIso.localeCompare(a.dateIso)));

    examSessions.forEach((e) => {
      const list = examMap.get(e.classId) ?? [];
      list.push(e);
      examMap.set(e.classId, list);
    });
    examMap.forEach((list) => list.sort((a, b) => b.dateIso.localeCompare(a.dateIso)));

    return { attMap, examMap };
  }, [attendanceSessions, examSessions]);

  const showcaseClasses = useMemo(() => {
    const priorityIds = [
      '9T0_1',
      '12H2-onoff',
      '12L2-onoff',
      '9T2_2',
      '12T1_1',
      '9T1_2',
    ];
    const picked: ClassCourse[] = [];
    priorityIds.forEach((id) => {
      const found = yearClasses.find((c) => c.id === id);
      if (found) picked.push(found);
    });
    yearClasses.forEach((c) => {
      if (picked.length < 6 && !picked.some((p) => p.id === c.id)) {
        picked.push(c);
      }
    });
    return picked;
  }, [yearClasses]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return yearClasses.filter((cls) => {
      if (gradeFilter && cls.grade !== gradeFilter) return false;
      if (subjectFilter && cls.subject !== subjectFilter) return false;
      if (teacherFilter && cls.teacher !== teacherFilter) return false;

      if (q) {
        const scheduleStr = cls.schedule
          .map((s) => `${s.dayLabel} ${s.dayShort} ${s.startTime}`)
          .join(' ')
          .toLowerCase();
        const matches =
          cls.code.toLowerCase().includes(q) ||
          cls.teacher.toLowerCase().includes(q) ||
          cls.subject.toLowerCase().includes(q) ||
          scheduleStr.includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [
    yearClasses,
    gradeFilter,
    subjectFilter,
    teacherFilter,
    searchQuery,
  ]);

  const hasActiveFilters = Boolean(
    gradeFilter || subjectFilter || teacherFilter || searchQuery.trim()
  );

  const handleResetFilters = () => {
    setGradeFilter('');
    setSubjectFilter('');
    setTeacherFilter('');
    setSearchQuery('');
  };

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  const handleShowcaseCardClick = (cls: ClassCourse) => {
    const sessions = classSessionsMap.attMap.get(cls.id);
    if (sessions && sessions.length > 0) {
      onOpenAttendanceDetail(cls.id, sessions[0].id);
    } else {
      onQuickCreateAttendanceToday(cls.id);
    }
  };

  return (
    <div className="px-5 py-6 lg:px-9 lg:py-7 max-w-[1440px] space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-[#E0F2FE] text-[#0F2942] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[10.5px] font-bold uppercase tracking-wider">
              131 THÁI THỊNH
            </span>
            <span className="px-2.5 py-0.5 bg-[#DBEAFE] text-[#1D4ED8] border-[1.5px] border-[#1D4ED8] rounded-[4px] font-mono-num text-[10.5px] font-bold uppercase tracking-wider">
              NĂM HỌC {schoolYear}
            </span>
          </div>
          <h1 className="font-comic-display mt-2.5 text-3xl sm:text-4xl font-extrabold text-[#0F2942]">
            Danh sách ca học
          </h1>
        </div>

        <div className="panel-25d-sub px-3.5 py-2 font-mono-num text-[12.5px] font-bold text-[#0F2942] self-start sm:self-auto">
          Hiển thị{' '}
          <AnimatedNumber
            value={filteredClasses.length}
            className="text-[#1D4ED8]"
          />{' '}
          / {yearClasses.length} ca học
        </div>
      </div>

      {/* Framed "Ca học hôm nay & gần đây" Panel */}
      {showcaseClasses.length > 0 && (
        <section
          aria-label="Ca học hôm nay và gần đây"
          className="panel-25d p-5"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-comic-display text-lg font-extrabold text-[#0F2942]">
                Ca học hôm nay &amp; gần đây
              </h2>
              <span className="px-2 py-0.5 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[10.5px] font-bold text-[#0F2942]">
                1 CHẠM ĐIỂM DANH
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Cuộn sang trái"
                className="btn-25d-secondary h-8 w-8 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Cuộn sang phải"
                className="btn-25d-secondary h-8 w-8 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-2 pt-1 px-0.5 scroll-smooth"
          >
            {showcaseClasses.map((cls, idx) => {
              const slot = cls.schedule[0];
              const latestAtt = classSessionsMap.attMap.get(cls.id)?.[0];
              const attCounts = latestAtt ? computeAttendanceCounts(latestAtt) : null;
              const attendedCount = attCounts ? attCounts.present + attCounts.online : 0;
              const ratePct =
                attCounts && cls.studentCount > 0
                  ? Math.round((attendedCount / cls.studentCount) * 100)
                  : null;

              return (
                <PanelCard25D
                  key={cls.id}
                  asButton
                  onClick={() => handleShowcaseCardClick(cls)}
                  style={{ animationDelay: `${idx * 25}ms` }}
                  className="group min-w-[260px] sm:min-w-[272px] shrink-0 flex flex-col"
                >
                  <div className="px-4 py-2.5 bg-[#F0F6FC] border-b border-[#CBD5E1] flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 bg-[#1D4ED8] text-[#FFFFFF] border border-[#0F2942] rounded-[4px] font-mono-num text-[12px] font-bold">
                      {cls.code}
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-[#475E75]">
                      {slot ? `${slot.dayShort} · ${slot.startTime}` : '—'}
                    </span>
                  </div>

                  <div className="px-4 py-3 flex-1">
                    <div className="font-comic-display text-[14px] font-bold text-[#0F2942] truncate">
                      {cls.subject} · {cls.teacher}
                    </div>
                  </div>

                  <div className="px-4 py-2.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2 bg-[#FFFFFF]">
                    <div className="font-mono-num text-[11.5px] font-bold text-[#0F2942]">
                      {attCounts ? (
                        <span>
                          <span className="text-[#15803D]">{attendedCount}</span>/{cls.studentCount}{' '}
                          <span className="text-[#475E75]">({ratePct}%)</span>
                          {attCounts.online > 0 && (
                            <span className="ml-1 text-[#0F766E]">· {attCounts.online}o</span>
                          )}
                        </span>
                      ) : (
                        <span>Sĩ số {cls.studentCount}</span>
                      )}
                    </div>
                    <span className="px-2.5 py-1 bg-[#E0F2FE] text-[#0F2942] border border-[#0284C7] group-hover:bg-[#1D4ED8] group-hover:text-[#FFFFFF] group-hover:border-[#0F2942] rounded-[4px] inline-flex items-center gap-1 font-comic-display text-[11px] font-extrabold transition-colors">
                      <span>Điểm danh</span>
                      <ArrowRight className="w-3 h-3" strokeWidth={2.2} />
                    </span>
                  </div>
                </PanelCard25D>
              );
            })}
          </div>
        </section>
      )}

      {/* Region 3A: Framed 2-Tier Compact Filter Cluster */}
      <section aria-label="Bộ lọc ca học" className="panel-25d p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b-[1.5px] border-[#CBD5E1]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#475E75] mr-1">
              Khối
            </span>
            <div className="flex flex-wrap gap-1.5">
              {GRADE_TABS.map((tab) => {
                const isActive = gradeFilter === tab.id;
                return (
                  <button
                    key={tab.id || 'all-g'}
                    type="button"
                    onClick={() => setGradeFilter(tab.id)}
                    className={`btn-press-soft px-3 py-1 rounded-[4px] text-[12.5px] font-comic-display font-bold cursor-pointer border-[1.5px] ${
                      isActive
                        ? 'bg-[#1D4ED8] border-[#0F2942] text-[#FFFFFF] shadow-[2px_2px_0_#0F2942]'
                        : 'bg-[#F0F6FC] border-[#CBD5E1] hover:border-[#0F2942] text-[#475E75] hover:text-[#0F2942]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#475E75] mr-1">
              Môn
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUBJECT_TABS.map((tab) => {
                const isActive = subjectFilter === tab.id;
                return (
                  <button
                    key={tab.id || 'all-s'}
                    type="button"
                    onClick={() => setSubjectFilter(tab.id)}
                    className={`btn-press-soft px-3 py-1 rounded-[4px] text-[12.5px] font-comic-display font-bold cursor-pointer border-[1.5px] ${
                      isActive
                        ? 'bg-[#1D4ED8] border-[#0F2942] text-[#FFFFFF] shadow-[2px_2px_0_#0F2942]'
                        : 'bg-[#F0F6FC] border-[#CBD5E1] hover:border-[#0F2942] text-[#475E75] hover:text-[#0F2942]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#475E75] absolute left-3 top-[10px] pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên lớp, giáo viên, lịch học (ví dụ: 9t, T7, 18:00)..."
              aria-label="Tìm kiếm ca học"
              className="w-full h-9 pl-9 pr-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] text-[13px] font-medium text-[#0F2942] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
            />
          </div>

          <select
            value={teacherFilter}
            onChange={(e) => setTeacherFilter(e.target.value)}
            aria-label="Lọc theo giáo viên"
            className="h-9 px-2.5 sm:w-52 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] text-[13px] font-semibold text-[#0F2942] cursor-pointer"
          >
            <option value="">Tất cả giáo viên</option>
            {teacherOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-25d-secondary h-9 px-3 text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Đặt lại</span>
            </button>
          )}
        </div>
      </section>

      {/* Region 3B: Framed Flat Class Table + Inline Accordion */}
      <div className="panel-25d overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#E2EDF7] border-b-2 border-[#0F2942] text-left">
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942] w-11">
                TT
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942]">
                Tên lớp học
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942] text-center">
                Khối
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942]">
                Môn học
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942]">
                Giáo viên
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942]">
                Lịch học
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942] text-right">
                Sĩ số
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942] text-right">
                Học phí
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942] min-w-[164px]">
                Chuyên cần gần nhất
              </th>
              <th className="py-3 px-3 font-mono-num text-[11px] uppercase tracking-wider font-bold text-[#0F2942] text-right">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredClasses.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 px-4 text-center font-medium text-[#475E75]">
                  Không tìm thấy ca học phù hợp với điều kiện lọc hiện tại.
                </td>
              </tr>
            ) : (
              filteredClasses.map((cls, idx) => {
                const isExpanded = expandedClassId === cls.id;
                const slot = cls.schedule[0];
                const attList = classSessionsMap.attMap.get(cls.id) ?? [];
                const examList = classSessionsMap.examMap.get(cls.id) ?? [];
                const latestAtt = attList[0];
                const latestCounts = latestAtt
                  ? computeAttendanceCounts(latestAtt)
                  : null;
                const attended = latestCounts
                  ? latestCounts.present + latestCounts.online
                  : 0;
                const pct =
                  latestCounts && cls.studentCount > 0
                    ? Math.min(100, Math.round((attended / cls.studentCount) * 100))
                    : 0;

                return (
                  <React.Fragment key={cls.id}>
                    <tr
                      data-expanded={isExpanded}
                      onClick={() =>
                        setExpandedClassId((prev) => (prev === cls.id ? null : cls.id))
                      }
                      style={{ animationDelay: `${Math.min(idx, 12) * 18}ms` }}
                      className={`academic-row animate-stagger-reveal border-b border-[#E2E8F0] cursor-pointer ${
                        isExpanded ? 'bg-[#F0F6FC]' : 'bg-[#FFFFFF]'
                      }`}
                    >
                      <td className="py-3 px-3 font-mono-num text-[12px] font-bold text-[#475E75]">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="inline-flex items-center gap-1.5">
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-[#0F2942] transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[#1D4ED8]' : ''
                            }`}
                            strokeWidth={2}
                          />
                          <span className="font-mono-num text-[13.5px] font-bold text-[#1D4ED8]">
                            {cls.code}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono-num font-bold text-[#0F2942] text-center">
                        {cls.grade}
                      </td>
                      <td className="py-3 px-3 font-medium text-[#0F2942]">{cls.subject}</td>
                      <td className="py-3 px-3 font-medium text-[#0F2942]">{cls.teacher}</td>
                      <td className="py-3 px-3 font-mono-num text-[12px] font-bold text-[#475E75] whitespace-nowrap">
                        {slot ? `${slot.dayShort} · ${slot.startTime}` : '—'}
                      </td>
                      <td className="py-3 px-3 font-mono-num font-bold text-[#0F2942] text-right">
                        {cls.studentCount}
                      </td>
                      <td className="py-3 px-3 font-mono-num font-bold text-[#0F2942] text-right">
                        {formatCurrency(cls.tuitionPerSession)}
                      </td>
                      <td className="py-3 px-3">
                        {latestCounts ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 font-mono-num text-[11px] font-bold text-[#475E75]">
                              <span>
                                {attended}/{cls.studentCount}
                                {latestCounts.online > 0 && (
                                  <span className="text-[#0F766E]"> ({latestCounts.online}o)</span>
                                )}
                              </span>
                              <span className="text-[#15803D]">{pct}%</span>
                            </div>
                            <div className="h-[5px] w-full bg-[#E2E8F0] border border-[#0F2942] rounded-[2px] overflow-hidden">
                              <div
                                style={{ width: `${pct}%` }}
                                className="h-full bg-[#15803D]"
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="font-mono-num text-[11px] text-[#475E75]">
                            Chưa có buổi
                          </span>
                        )}
                      </td>
                      <td
                        className="py-3 px-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-2 text-[12.5px] font-bold">
                          <button
                            type="button"
                            onClick={() => onOpenAttendanceHistory(cls.id)}
                            className="text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
                          >
                            Điểm danh
                          </button>
                          <span className="text-[#CBD5E1]">|</span>
                          <button
                            type="button"
                            onClick={() => onOpenExamHistory(cls.id)}
                            className="text-[#0284C7] hover:underline underline-offset-4 cursor-pointer"
                          >
                            Điểm kiểm tra
                          </button>
                          <span className="text-[#CBD5E1]">|</span>
                          <button
                            type="button"
                            onClick={() => exportClassRosterCsv(cls, students)}
                            title={`Tải danh sách lớp ${cls.code} (CSV)`}
                            aria-label={`Tải danh sách lớp ${cls.code}`}
                            className="btn-25d-secondary p-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="border-b-2 border-[#0F2942] bg-[#F0F6FC]">
                        <td
                          colSpan={10}
                          className="p-4 sm:p-5 border-l-4 border-l-[#1D4ED8]"
                        >
                          <div className="animate-hinge-open space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-[1.5px] border-[#CBD5E1]">
                              <div className="text-[13px] font-semibold text-[#0F2942]">
                                Truy cập nhanh các buổi của{' '}
                                <span className="font-mono-num font-bold text-[#1D4ED8]">
                                  {cls.code}
                                </span>{' '}
                                · {slot ? `${slot.dayLabel} (${slot.startTime} – ${slot.endTime})` : ''}
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => onQuickCreateAttendanceToday(cls.id)}
                                  className="btn-25d-primary h-9 px-3.5 font-comic-display text-[12px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                                  <span>Điểm danh hôm nay</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onQuickCreateExamToday(cls.id)}
                                  className="btn-25d-emerald h-9 px-3.5 font-comic-display text-[12px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                                  <span>Tạo kỳ kiểm tra mới</span>
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#475E75]">
                                    Điểm danh gần nhất ({attList.length})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onOpenAttendanceHistory(cls.id)}
                                    className="text-[12px] font-bold text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
                                  >
                                    Xem toàn bộ lịch sử →
                                  </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {attList.slice(0, 5).map((att) => {
                                    const c = computeAttendanceCounts(att);
                                    const shortDate = att.dateTimeDisplay.slice(0, 5);
                                    return (
                                      <button
                                        key={att.id}
                                        type="button"
                                        onClick={() => onOpenAttendanceDetail(cls.id, att.id)}
                                        className="btn-25d-secondary h-8 px-2.5 font-mono-num text-[11.5px] font-bold cursor-pointer"
                                      >
                                        <span>{shortDate}</span>
                                        <span className="mx-1.5 text-[#94A3B8]">·</span>
                                        <span className="text-[#15803D]">
                                          {c.present + c.online}/{cls.studentCount}
                                        </span>
                                        {c.online > 0 && (
                                          <span className="ml-1 text-[#0F766E]">
                                            ({c.online}o)
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                  {attList.length === 0 && (
                                    <span className="text-[12px] text-[#475E75]">
                                      Chưa có buổi điểm danh.
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#475E75]">
                                    Kiểm tra gần nhất ({examList.length})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onOpenExamHistory(cls.id)}
                                    className="text-[12px] font-bold text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
                                  >
                                    Xem toàn bộ lịch sử →
                                  </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {examList.slice(0, 5).map((ex) => {
                                    const stats = computeExamStats(ex, cls.studentCount);
                                    const shortDate = ex.dateDisplay.slice(0, 5);
                                    return (
                                      <button
                                        key={ex.id}
                                        type="button"
                                        onClick={() => onOpenExamDetail(cls.id, ex.id)}
                                        className="btn-25d-secondary h-8 px-2.5 font-mono-num text-[11.5px] font-bold cursor-pointer"
                                      >
                                        <span>{shortDate}</span>
                                        <span className="mx-1.5 text-[#94A3B8]">·</span>
                                        <span className="text-[#1D4ED8]">
                                          ĐTB {stats.average}
                                        </span>
                                      </button>
                                    );
                                  })}
                                  {examList.length === 0 && (
                                    <span className="text-[12px] text-[#475E75]">
                                      Chưa có kỳ kiểm tra.
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
