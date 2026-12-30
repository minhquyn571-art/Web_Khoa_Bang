import React from 'react';
import { ClassCourse } from '../types';
import { formatCurrency } from '../utils/format';

interface ClassInfoPanelProps {
  course: ClassCourse;
  onUpdateNote?: (note: string) => void;
}

export const ClassInfoPanel: React.FC<ClassInfoPanelProps> = ({ course, onUpdateNote }) => {
  const fields: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: 'Tên lớp học', value: course.code, mono: true },
    { label: 'Tên cơ sở', value: course.campus },
    { label: 'Tên khối', value: `Khối ${course.grade}`, mono: true },
    { label: 'Tên môn học', value: course.subject },
    { label: 'Tên giáo viên', value: course.teacher },
    { label: 'Ngày khai giảng', value: course.openingDate, mono: true },
    { label: 'Học phí/buổi học', value: `${formatCurrency(course.tuitionPerSession)} đ`, mono: true },
    { label: 'Sĩ số / Tối đa', value: `${course.studentCount} / ${course.maxStudents}`, mono: true },
  ];

  return (
    <div className="panel-25d overflow-hidden">
      <div className="px-5 py-3.5 bg-[#E2EDF7] border-b-2 border-[#0F2942] flex items-baseline justify-between">
        <h2 className="font-comic-display text-lg font-extrabold text-[#0F2942]">
          Thông tin ca học
        </h2>
        <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
          {course.schoolYear}
        </span>
      </div>

      <div className="p-5 space-y-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
          {fields.map((field) => (
            <div key={field.label} className="border-b border-[#E2E8F0] pb-2">
              <dt className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                {field.label}
              </dt>
              <dd
                className={`mt-1 text-[13.5px] font-bold text-[#0F2942] ${
                  field.mono ? 'font-mono-num' : ''
                }`}
              >
                {field.value}
              </dd>
            </div>
          ))}
        </dl>

        <div>
          <label
            htmlFor={`class-note-${course.id}`}
            className="block font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75] mb-1.5"
          >
            Chú thích ca học
          </label>
          {onUpdateNote ? (
            <input
              id={`class-note-${course.id}`}
              type="text"
              value={course.note}
              onChange={(e) => onUpdateNote(e.target.value)}
              placeholder="Ghi chú nội bộ cho ca học..."
              className="w-full h-9 px-2.5 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] text-[13px] font-medium text-[#0F2942] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
            />
          ) : (
            <div className="text-[13px] text-[#475E75]">{course.note || '—'}</div>
          )}
        </div>

        <div>
          <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75] mb-2">
            Lịch học cố định
          </div>
          <table className="w-full border-collapse border-[1.5px] border-[#0F2942] text-[13px]">
            <thead>
              <tr className="bg-[#E2EDF7] border-b-2 border-[#0F2942] text-left">
                <th className="py-2 px-3 font-mono-num text-[10.5px] uppercase font-bold text-[#0F2942]">
                  Thứ
                </th>
                <th className="py-2 px-3 font-mono-num text-[10.5px] uppercase font-bold text-[#0F2942]">
                  Bắt đầu
                </th>
                <th className="py-2 px-3 font-mono-num text-[10.5px] uppercase font-bold text-[#0F2942]">
                  Kết thúc
                </th>
              </tr>
            </thead>
            <tbody>
              {course.schedule.map((slot, index) => (
                <tr key={`${slot.dayLabel}-${index}`} className="border-b last:border-b-0 border-[#E2E8F0]">
                  <td className="py-2 px-3 font-bold text-[#0F2942]">{slot.dayLabel}</td>
                  <td className="py-2 px-3 font-mono-num font-bold text-[#1D4ED8]">{slot.startTime}</td>
                  <td className="py-2 px-3 font-mono-num font-bold text-[#0F2942]">{slot.endTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
