import React, { useMemo, useRef, useState } from 'react';
import { ChevronRight, Download, FileSpreadsheet, Plus, Upload } from 'lucide-react';
import { ClassCourse, ExamSession, SchoolYear, Student } from '../types';
import { exportExamTemplateCsv, parseImportedExamCsv } from '../utils/csv';
import { computeExamStats, formatDateInputToDisplay } from '../utils/format';
import { ClassInfoPanel } from './ClassInfoPanel';
import { AnimatedNumber } from './ComicPrimitives';

interface ExamHistoryViewProps {
  course: ClassCourse;
  allClasses: ClassCourse[];
  students: Record<string, Student>;
  schoolYear: SchoolYear;
  sessions: ExamSession[];
  onSwitchClass: (classId: string) => void;
  onBackToClasses: () => void;
  onCreateManualExam: (dateIso: string) => void;
  onCreateImportedExam: (
    dateIso: string,
    fileName: string,
    importedEntries: Record<string, { score: string; note: string }>
  ) => void;
  onOpenExamDetail: (examId: string) => void;
  onUpdateClassNote: (note: string) => void;
}

export const ExamHistoryView: React.FC<ExamHistoryViewProps> = ({
  course,
  allClasses,
  students,
  schoolYear,
  sessions,
  onSwitchClass,
  onBackToClasses,
  onCreateManualExam,
  onCreateImportedExam,
  onOpenExamDetail,
  onUpdateClassNote,
}) => {
  const [manualDateIso, setManualDateIso] = useState('2026-12-29');
  const [excelDateIso, setExcelDateIso] = useState('2026-12-29');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const classExams = useMemo(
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

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualDateIso) return;
    onCreateManualExam(manualDateIso);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setImportError(null);
  };

  const handleExcelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setImportError('Vui lòng chọn tệp bảng điểm (.csv) trước khi thêm.');
      return;
    }
    if (!excelDateIso) {
      setImportError('Vui lòng chọn ngày nhập điểm.');
      return;
    }

    try {
      const content = await selectedFile.text();
      const parsed = parseImportedExamCsv(content, course, students);
      onCreateImportedExam(excelDateIso, selectedFile.name, parsed);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setImportError('Không đọc được nội dung tệp. Vui lòng dùng file mẫu CSV.');
    }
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
            <span className="text-[#0F2942]">Lịch sử điểm kiểm tra {course.code}</span>
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-comic-display text-3xl font-extrabold text-[#0F2942]">
              Lịch sử điểm kiểm tra {course.code}
            </h1>
            <span className="px-2.5 py-0.5 bg-[#DBEAFE] border-[1.5px] border-[#1D4ED8] rounded-[4px] font-mono-num text-[11px] font-bold uppercase text-[#1D4ED8]">
              {course.schoolYear}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="exam-class-switcher"
            className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#475E75]"
          >
            Chuyển lớp
          </label>
          <select
            id="exam-class-switcher"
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

      {/* Asymmetric 2-column grid (58% / 42%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[58%_42%] gap-6 items-start">
        <div className="space-y-6">
          <form onSubmit={handleManualSubmit} className="panel-25d p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h2 className="font-comic-display text-base font-extrabold text-[#0F2942]">
                Thêm thông tin nhập điểm thủ công
              </h2>
              <span className="font-mono-num text-[11.5px] font-bold text-[#0284C7]">
                Ngày: {formatDateInputToDisplay(manualDateIso)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="date"
                value={manualDateIso}
                onChange={(e) => setManualDateIso(e.target.value)}
                required
                aria-label="Ngày nhập điểm thủ công"
                className="flex-1 h-10 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-[13px] font-bold text-[#0F2942] focus:border-[#1D4ED8]"
              />
              <button
                type="submit"
                className="btn-25d-primary h-10 px-4 font-comic-display text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" strokeWidth={2.2} />
                <span>Thêm điểm kiểm tra</span>
              </button>
            </div>
          </form>

          <div className="panel-25d overflow-hidden">
            <div className="px-5 py-3 bg-[#FFFFFF] border-b-2 border-[#0F2942] flex items-center justify-between">
              <h2 className="font-comic-display text-lg font-extrabold text-[#0F2942]">
                Lịch sử điểm kiểm tra
              </h2>
              <span className="px-2.5 py-0.5 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[11.5px] font-bold text-[#0F2942]">
                <AnimatedNumber value={classExams.length} /> kỳ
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
                      Ngày nhập điểm
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942]">
                      Người nhập điểm
                    </th>
                    <th className="py-2.5 px-3 font-mono-num text-[11px] uppercase font-bold text-[#0F2942] text-right">
                      ĐTB lớp
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {classExams.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 px-4 text-center font-medium text-[#475E75]">
                        Chưa có bảng điểm kiểm tra nào cho lớp {course.code}.
                      </td>
                    </tr>
                  ) : (
                    classExams.map((exam, idx) => {
                      const stats = computeExamStats(exam, course.studentCount);
                      return (
                        <tr
                          key={exam.id}
                          style={{ animationDelay: `${Math.min(idx, 12) * 18}ms` }}
                          onClick={() => onOpenExamDetail(exam.id)}
                          className="academic-row animate-stagger-reveal border-b last:border-b-0 border-[#E2E8F0] cursor-pointer"
                        >
                          <td className="py-2.5 px-3 font-mono-num text-[12.5px] font-bold text-[#475E75]">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono-num text-[13px] font-bold text-[#1D4ED8] hover:underline underline-offset-4">
                              {exam.dateDisplay}
                            </span>
                            {exam.source === 'excel' && (
                              <span className="ml-2 px-1.5 py-0.5 bg-[#DCFCE7] border border-[#15803D] rounded-[3px] font-mono-num text-[10px] font-bold text-[#15803D]">
                                IMPORT
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#0F2942]">{exam.enteredBy}</td>
                          <td className="py-2.5 px-3 font-mono-num text-[#0F2942] font-bold text-right">
                            {stats.average}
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

        <aside className="space-y-6">
          <ClassInfoPanel course={course} onUpdateNote={onUpdateClassNote} />

          <div className="panel-25d overflow-hidden">
            <div className="px-5 py-3.5 bg-[#E2EDF7] border-b-2 border-[#0F2942] flex items-center justify-between">
              <h2 className="font-comic-display text-base font-extrabold text-[#0F2942]">
                Nhập điểm từ file Excel (.csv)
              </h2>
              <FileSpreadsheet className="w-4 h-4 text-[#0F2942]" strokeWidth={2} />
            </div>

            <div className="p-5">
              <ol className="space-y-2.5 text-[13px] font-medium text-[#0F2942]">
                <li className="flex items-baseline gap-2">
                  <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#E0F2FE] border border-[#0284C7] rounded-[3px] text-[#0F2942]">
                    01
                  </span>
                  <span>
                    Tải file mẫu tại{' '}
                    <button
                      type="button"
                      onClick={() => exportExamTemplateCsv(course, students)}
                      className="inline-flex items-center gap-1 text-[#1D4ED8] font-bold hover:underline underline-offset-4 cursor-pointer"
                    >
                      <span>đây (CSV mẫu {course.code})</span>
                      <Download className="w-3 h-3" strokeWidth={2} />
                    </button>
                  </span>
                </li>
                <li className="flex items-baseline gap-2">
                  <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#E0F2FE] border border-[#0284C7] rounded-[3px] text-[#0F2942]">
                    02
                  </span>
                  <span>Nhập điểm học sinh tại file vừa tải xuống</span>
                </li>
                <li className="flex items-baseline gap-2">
                  <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#E0F2FE] border border-[#0284C7] rounded-[3px] text-[#0F2942]">
                    03
                  </span>
                  <span>Lưu lại định dạng CSV (UTF-8) và import file</span>
                </li>
              </ol>

              <form onSubmit={handleExcelSubmit} className="mt-4 space-y-3.5">
                <label
                  htmlFor="exam-excel-upload"
                  className="block border-2 border-dashed border-[#0284C7] bg-[#F0F6FC] hover:bg-[#E0F2FE] rounded-[4px] p-3.5 cursor-pointer transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    id="exam-excel-upload"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <div className="flex items-center gap-3">
                    <div className="h-8 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#0F2942] shrink-0">
                      <Upload className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Chọn tệp</span>
                    </div>
                    <span className="font-mono-num text-[12px] font-semibold text-[#475E75] truncate">
                      {selectedFile ? selectedFile.name : 'Không có tệp nào được chọn'}
                    </span>
                  </div>
                </label>

                <div>
                  <label
                    htmlFor="excel-exam-date"
                    className="block font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#475E75] mb-1.5"
                  >
                    Ngày kiểm tra
                  </label>
                  <input
                    id="excel-exam-date"
                    type="date"
                    value={excelDateIso}
                    onChange={(e) => setExcelDateIso(e.target.value)}
                    required
                    className="w-full h-9 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-[13px] font-bold text-[#0F2942] focus:border-[#1D4ED8]"
                  />
                </div>

                {importError && (
                  <div
                    role="alert"
                    className="px-3 py-2 border-[1.5px] border-[#0F2942] bg-[#E6EEF6] text-[#0F2942] text-[12.5px] font-bold rounded-[4px]"
                  >
                    {importError}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-25d-teal h-9 px-4 font-comic-display text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.2} />
                  <span>Thêm điểm kiểm tra</span>
                </button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
