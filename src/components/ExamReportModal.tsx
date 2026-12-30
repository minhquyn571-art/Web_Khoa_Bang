import React, { useMemo, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { ClassCourse, ExamSession, Student } from '../types';
import { computeExamReportAnalytics } from '../utils/format';
import { exportExamReportCsv } from '../utils/csv';
import { KhoaBangLogo } from './ComicPrimitives';

interface ExamReportModalProps {
  course: ClassCourse;
  session: ExamSession;
  students: Record<string, Student>;
  onClose: () => void;
}

const TIER_COLORS: Record<'moss' | 'sage' | 'amber' | 'brick', string> = {
  moss: '#15803D',  // Xuất sắc / Giỏi
  sage: '#1D4ED8',  // Khá
  amber: '#0284C7', // Trung bình
  brick: '#0F2942', // Cần cố gắng
};

const ISO_BAR_PALETTES = [
  { front: '#0F2942', top: '#334E68', side: '#081829' }, // < 5.0 (Deep Navy)
  { front: '#0284C7', top: '#38BDF8', side: '#075985' }, // 5.0 - 6.25 (Sky Ocean)
  { front: '#0284C7', top: '#38BDF8', side: '#075985' }, // 6.5 - 7.75 (Sky Ocean)
  { front: '#1D4ED8', top: '#60A5FA', side: '#1E3A8A' }, // 8.0 - 8.75 (Ocean Blue)
  { front: '#15803D', top: '#4ADE80', side: '#14532D' }, // 9.0 - 10 (Emerald Green)
];

export const ExamReportModal: React.FC<ExamReportModalProps> = ({
  course,
  session,
  students,
  onClose,
}) => {
  const [includePhone, setIncludePhone] = useState(false);
  const [hideStudentNames, setHideStudentNames] = useState(false);

  const analytics = useMemo(
    () => computeExamReportAnalytics(course, session, students),
    [course, session, students]
  );

  const maxHistCount = useMemo(
    () => Math.max(1, ...analytics.histogram.map((b) => b.count)),
    [analytics.histogram]
  );

  const avgMarkerPct = useMemo(() => {
    if (analytics.average === null) return null;
    const avg = analytics.average;
    let pos = 0;
    if (avg < 5) pos = (avg / 5) * 20;
    else if (avg < 6.5) pos = 20 + ((avg - 5) / 1.5) * 20;
    else if (avg < 8) pos = 40 + ((avg - 6.5) / 1.5) * 20;
    else if (avg < 9) pos = 60 + ((avg - 8) / 1) * 20;
    else pos = 80 + ((avg - 9) / 1) * 20;
    return Math.max(2, Math.min(98, pos));
  }, [analytics.average]);

  const formatScoreDisplay = (val: number | null) =>
    val !== null ? (Number.isInteger(val) ? String(val) : val.toFixed(2)) : '—';

  const displayIdentity = (st: Student) =>
    hideStudentNames ? st.code : `${st.lastName} ${st.firstName}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Báo cáo kết quả kiểm tra ${course.code}`}
      className="print-only-root fixed inset-0 z-50 bg-[#0F2942]/55 flex flex-col overflow-hidden"
    >
      {/* Modal Toolbar */}
      <div className="no-print bg-[#FFFFFF] border-b-2 border-[#0F2942] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-4">
          <div className="font-comic-display text-base font-extrabold text-[#0F2942]">
            Xem trước báo cáo A4 · {course.code}
          </div>

          <div className="hidden sm:block h-5 w-[1px] bg-[#CBD5E1]" />

          <label className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#0F2942] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includePhone}
              onChange={(e) => setIncludePhone(e.target.checked)}
              className="accent-[#1D4ED8] w-4 h-4 rounded-[3px] border-[1.5px] border-[#0F2942]"
            />
            <span>Hiển thị SĐT phụ huynh</span>
          </label>

          <label className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#0F2942] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hideStudentNames}
              onChange={(e) => setHideStudentNames(e.target.checked)}
              className="accent-[#1D4ED8] w-4 h-4 rounded-[3px] border-[1.5px] border-[#0F2942]"
            />
            <span>Ẩn họ tên (chỉ hiện Mã HS)</span>
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              exportExamReportCsv(course, session, students, {
                includePhone,
                hideStudentNames,
              })
            }
            className="btn-25d-secondary h-9 px-3.5 font-comic-display text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Tải file Excel (.csv)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="btn-25d-primary h-9 px-4 font-comic-display text-[12.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" strokeWidth={2} />
            <span>In / Lưu PDF chuẩn A4</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ xem trước"
            className="btn-25d-secondary h-9 w-9 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Scrollable A4 Paper Tray */}
      <div className="flex-1 overflow-y-auto academic-canvas p-4 sm:p-8 print-only-root">
        <article
          id="a4-report-sheet"
          className="animate-modal-pop panel-25d mx-auto w-full max-w-[820px] bg-[#FFFFFF] px-7 py-8 sm:px-10 sm:py-9 text-[#0F2942]"
        >
          {/* 1. Header */}
          <header className="pb-5 border-b-2 border-[#0F2942]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <KhoaBangLogo />
                <div>
                  <p className="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#475E75]">
                    TRUNG TÂM LUYỆN THI KHOA BẢNG · CƠ SỞ {course.campus.toUpperCase()}
                  </p>
                  <h1 className="font-comic-display mt-0.5 text-2xl sm:text-[26px] font-extrabold text-[#0F2942]">
                    BÁO CÁO KẾT QUẢ KIỂM TRA
                  </h1>
                </div>
              </div>
              <span className="self-start sm:self-auto px-2.5 py-1 bg-[#E0F2FE] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[11.5px] font-bold text-[#0F2942]">
                Niên khóa {course.schoolYear}
              </span>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#CBD5E1] grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-[12.5px]">
              <div>
                <span className="text-[#475E75] font-medium">Lớp học: </span>
                <span className="font-mono-num font-bold text-[#1D4ED8]">{course.code}</span>
              </div>
              <div>
                <span className="text-[#475E75] font-medium">Môn học: </span>
                <span className="font-bold text-[#0F2942]">
                  {course.subject} (Khối {course.grade})
                </span>
              </div>
              <div>
                <span className="text-[#475E75] font-medium">Giáo viên: </span>
                <span className="font-bold text-[#0F2942]">{course.teacher}</span>
              </div>
              <div>
                <span className="text-[#475E75] font-medium">Ngày kiểm tra: </span>
                <span className="font-mono-num font-bold text-[#0F2942]">
                  {session.dateDisplay}
                </span>
              </div>
              <div>
                <span className="text-[#475E75] font-medium">Người lập: </span>
                <span className="font-bold text-[#0F2942]">{session.enteredBy}</span>
              </div>
              <div>
                <span className="text-[#475E75] font-medium">Cơ sở: </span>
                <span className="font-bold text-[#0F2942]">{course.campus}</span>
              </div>
            </div>
          </header>

          {/* 2. Four Key Metrics Grid */}
          <section className="print-avoid-break mt-5 border-[1.5px] border-[#0F2942] rounded-[4px] grid grid-cols-2 sm:grid-cols-4 overflow-hidden">
            <div className="p-3.5 bg-[#DBEAFE] border-b-[1.5px] sm:border-b-0 border-r-[1.5px] border-[#0F2942]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                Điểm trung bình (ĐTB)
              </div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[#0F2942]">
                {analytics.average !== null ? analytics.average.toFixed(2) : '—'}
              </div>
            </div>

            <div className="p-3.5 bg-[#FFFFFF] border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-[#0F2942]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                Trung vị · Cao / Thấp
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold text-[#0F2942]">
                {analytics.median !== null ? analytics.median.toFixed(2) : '—'}
              </div>
              <div className="font-mono-num text-[11px] font-bold text-[#0284C7]">
                {formatScoreDisplay(analytics.maxScore)} / {formatScoreDisplay(analytics.minScore)}
              </div>
            </div>

            <div className="p-3.5 bg-[#DCFCE7] border-r-[1.5px] border-[#0F2942]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                Khá – Giỏi (≥ 8.0)
              </div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[#15803D]">
                {analytics.goodPlusPct}%
              </div>
              <div className="font-mono-num text-[11px] font-bold text-[#0F2942]">
                {analytics.goodPlusCount} / {analytics.enteredCount} bài
              </div>
            </div>

            <div className="p-3.5 bg-[#E6EEF6]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#0F2942]">
                Tiến độ · Cần lưu ý (&lt; 6.5)
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold text-[#0F2942]">
                {analytics.enteredCount}/{analytics.totalStudents}
              </div>
              <div className="font-mono-num text-[11px] font-bold text-[#475E75]">
                {analytics.attentionCount} HS dưới 6.5
              </div>
            </div>
          </section>

          {/* 3. Isometric 3D Histogram (Navy / Blue / Teal / Emerald, 1.2px #0F2942 stroke) */}
          <section className="print-avoid-break mt-5 border-[1.5px] border-[#0F2942] rounded-[4px] p-4 bg-[#FFFFFF] space-y-5">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <h2 className="font-comic-display text-sm font-extrabold text-[#0F2942]">
                  Phổ điểm kiểm tra toàn lớp
                </h2>
                {analytics.average !== null && (
                  <span className="font-mono-num text-[11.5px] font-bold text-[#1D4ED8]">
                    — — ĐTB lớp: {analytics.average.toFixed(2)}
                  </span>
                )}
              </div>

              <svg
                viewBox="0 0 640 176"
                className="w-full h-auto block"
                role="img"
                aria-label="Biểu đồ phổ điểm 3D Isometric"
              >
                <line x1="20" y1="28" x2="620" y2="28" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="20" y1="80" x2="620" y2="80" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="20" y1="134" x2="620" y2="134" stroke="#0F2942" strokeWidth="1.5" />

                {analytics.histogram.map((bucket, idx) => {
                  const colW = 584 / 5;
                  const barW = 46;
                  const dx = 12;
                  const dy = 8;
                  const x = 26 + idx * colW + (colW - (barW + dx)) / 2;
                  const maxH = 92;
                  const barH =
                    bucket.count > 0 ? Math.max(8, (bucket.count / maxHistCount) * maxH) : 4;
                  const y = 134 - barH;
                  const palette = ISO_BAR_PALETTES[idx];

                  return (
                    <g key={bucket.label}>
                      <g
                        style={{ animationDelay: `${idx * 65}ms` }}
                        className="animate-iso-grow"
                      >
                        <polygon
                          points={`${x},${y} ${x + dx},${y - dy} ${x + barW + dx},${y - dy} ${x + barW},${y}`}
                          fill={palette.top}
                          stroke="#0F2942"
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                        <polygon
                          points={`${x + barW},${y} ${x + barW + dx},${y - dy} ${x + barW + dx},${134 - dy} ${x + barW},134`}
                          fill={palette.side}
                          stroke="#0F2942"
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={barH}
                          fill={palette.front}
                          stroke="#0F2942"
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                      </g>

                      <text
                        x={x + barW / 2 + dx / 2}
                        y={y - dy - 6}
                        textAnchor="middle"
                        fill="#0F2942"
                        fontFamily="ui-monospace, 'SF Mono', SFMono-Regular, Menlo, monospace"
                        fontSize="12"
                        fontWeight="700"
                      >
                        {bucket.count}
                      </text>

                      <text
                        x={x + barW / 2 + dx / 2}
                        y="156"
                        textAnchor="middle"
                        fill="#0F2942"
                        fontFamily="ui-monospace, 'SF Mono', SFMono-Regular, Menlo, monospace"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {bucket.label}
                      </text>
                    </g>
                  );
                })}

                {avgMarkerPct !== null && (
                  <line
                    x1={26 + (584 * avgMarkerPct) / 100}
                    y1="16"
                    x2={26 + (584 * avgMarkerPct) / 100}
                    y2="134"
                    stroke="#1D4ED8"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                )}
              </svg>
            </div>

            {/* Stacked Classification Bar */}
            <div className="pt-3.5 border-t-[1.5px] border-[#CBD5E1]">
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-comic-display text-sm font-extrabold text-[#0F2942]">
                  Tỷ lệ phân loại học lực
                </span>
                <span className="font-mono-num text-[11px] font-bold text-[#475E75]">
                  {analytics.enteredCount} bài đã chấm
                </span>
              </div>

              <svg
                viewBox="0 0 640 24"
                className="w-full h-[24px] block"
                role="img"
                aria-label="Thanh tỷ lệ xếp loại"
              >
                <rect
                  x="1"
                  y="2"
                  width="638"
                  height="20"
                  fill="#F0F6FC"
                  stroke="#0F2942"
                  strokeWidth="1.5"
                  rx="2"
                />
                {(() => {
                  let offset = 2;
                  const innerW = 636;
                  return analytics.tiers.map((tier) => {
                    const width =
                      analytics.enteredCount > 0
                        ? (tier.count / analytics.enteredCount) * innerW
                        : 0;
                    const x = offset;
                    offset += width;
                    if (width <= 0) return null;
                    return (
                      <rect
                        key={tier.label}
                        x={x}
                        y="3"
                        width={width}
                        height="18"
                        fill={TIER_COLORS[tier.tone]}
                        stroke="#0F2942"
                        strokeWidth="1.2"
                      />
                    );
                  });
                })()}
              </svg>

              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11.5px]">
                {analytics.tiers.map((tier) => (
                  <div key={tier.label} className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: TIER_COLORS[tier.tone] }}
                      className="w-3 h-3 border border-[#0F2942] rounded-[2px] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[#0F2942] font-bold truncate">
                        {tier.label} ({tier.range})
                      </div>
                      <div className="font-mono-num font-bold text-[#475E75]">
                        {tier.count} HS · {tier.pct}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Class Highlights (2 Columns) */}
          <section className="print-avoid-break mt-5 border-[1.5px] border-[#0F2942] rounded-[4px] grid grid-cols-1 sm:grid-cols-2 overflow-hidden bg-[#FFFFFF]">
            <div className="p-4 border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-[#0F2942]">
              <h2 className="font-comic-display text-sm font-extrabold text-[#0F2942] pb-2 border-b-[1.5px] border-[#0F2942]">
                Top 5 học sinh xuất sắc nhất
              </h2>
              <ol className="mt-2 divide-y divide-[#E2E8F0] text-[12.5px]">
                {analytics.topFive.length === 0 ? (
                  <li className="py-2 text-[#475E75]">Chưa có dữ liệu điểm.</li>
                ) : (
                  analytics.topFive.map((item, idx) => (
                    <li
                      key={item.student.id}
                      className="py-2 flex items-baseline justify-between gap-3"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-mono-num text-[11px] font-bold text-[#1D4ED8] mr-2">
                          #0{idx + 1}
                        </span>
                        <span className="font-bold text-[#0F2942]">
                          {displayIdentity(item.student)}
                        </span>
                        {!hideStudentNames && (
                          <span className="ml-1.5 font-mono-num text-[11px] text-[#475E75]">
                            ({item.student.code})
                          </span>
                        )}
                      </div>
                      <span className="px-1.5 py-0.5 bg-[#DCFCE7] border border-[#15803D] rounded-[3px] font-mono-num text-[11.5px] font-bold text-[#15803D] shrink-0">
                        {item.score}
                      </span>
                    </li>
                  ))
                )}
              </ol>
            </div>

            <div className="p-4">
              <h2 className="font-comic-display text-sm font-extrabold text-[#0F2942] pb-2 border-b-[1.5px] border-[#0F2942]">
                Học sinh cần kèm thêm (&lt; 6.5)
              </h2>
              <ul className="mt-2 divide-y divide-[#E2E8F0] text-[12.5px]">
                {analytics.attentionList.length === 0 ? (
                  <li className="py-2 text-[#475E75]">Không có học sinh dưới mức 6.5.</li>
                ) : (
                  analytics.attentionList.map((item) => (
                    <li
                      key={item.student.id}
                      className="py-2 flex items-baseline justify-between gap-3"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-bold text-[#0F2942]">
                          {displayIdentity(item.student)}
                        </span>
                        {!hideStudentNames && (
                          <span className="ml-1.5 font-mono-num text-[11px] text-[#475E75]">
                            ({item.student.code})
                          </span>
                        )}
                        {includePhone && (
                          <span className="ml-2 font-mono-num text-[11px] font-bold text-[#0284C7]">
                            · {item.student.parentPhone}
                          </span>
                        )}
                      </div>
                      <span className="px-1.5 py-0.5 bg-[#E6EEF6] border border-[#0F2942] rounded-[3px] font-mono-num text-[11.5px] font-bold text-[#0F2942] shrink-0">
                        {item.score}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </section>

          {/* 5. Full Class Score Table */}
          <section className="mt-5">
            <h2 className="font-comic-display text-sm font-extrabold text-[#0F2942] pb-2">
              Bảng điểm chi tiết toàn lớp ({analytics.totalStudents} học sinh)
            </h2>

            <div className="border-[1.5px] border-[#0F2942] rounded-[4px] overflow-hidden">
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#E2EDF7] border-b-2 border-[#0F2942] text-left">
                    <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942] w-9">
                      TT
                    </th>
                    <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942]">
                      Mã HS
                    </th>
                    {!hideStudentNames && (
                      <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942]">
                        Họ và tên
                      </th>
                    )}
                    {includePhone && (
                      <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942]">
                        SĐT PHHS
                      </th>
                    )}
                    <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942] text-right">
                      Điểm kiểm tra
                    </th>
                    <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942]">
                      Xếp loại
                    </th>
                    <th className="py-2 px-2.5 font-mono-num text-[10px] uppercase font-bold text-[#0F2942]">
                      Nhận xét
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.rankedRows.map((row) => {
                    const isTop = row.scoreNum !== null && row.scoreNum >= 9.0;
                    const isLow = row.scoreNum !== null && row.scoreNum < 6.5;

                    return (
                      <tr
                        key={row.student.id}
                        className="border-b last:border-b-0 border-[#E2E8F0]"
                      >
                        <td className="py-1.5 px-2.5 font-mono-num font-bold text-[#475E75]">
                          {row.order}
                        </td>
                        <td className="py-1.5 px-2.5 font-mono-num font-bold text-[#1D4ED8]">
                          {row.student.code}
                        </td>
                        {!hideStudentNames && (
                          <td className="py-1.5 px-2.5 font-semibold text-[#0F2942]">
                            {row.student.lastName} {row.student.firstName}
                          </td>
                        )}
                        {includePhone && (
                          <td className="py-1.5 px-2.5 font-mono-num font-semibold text-[#475E75]">
                            {row.student.parentPhone}
                          </td>
                        )}
                        <td
                          className={`py-1.5 px-2.5 font-mono-num text-right font-bold ${
                            isTop
                              ? 'text-[#15803D] bg-[#DCFCE7]'
                              : isLow
                                ? 'text-[#0F2942] bg-[#E6EEF6]'
                                : 'text-[#0F2942]'
                          }`}
                        >
                          {row.scoreRaw || '—'}
                        </td>
                        <td className="py-1.5 px-2.5 font-medium text-[#475E75]">
                          {row.classification}
                        </td>
                        <td className="py-1.5 px-2.5 text-[#475E75]">{row.note || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="mt-5 pt-3.5 border-t-[1.5px] border-[#0F2942] flex items-center justify-between text-[11px] font-bold text-[#475E75] font-mono-num">
            <span>© Trung tâm luyện thi Khoa Bảng</span>
            <span>{course.campus}</span>
          </footer>
        </article>
      </div>
    </div>
  );
};
