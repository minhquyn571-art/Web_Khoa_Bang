import React, { useState } from 'react';
import { LogOut, Menu, RotateCcw, X } from 'lucide-react';
import { AdminView, AuthUser, SchoolYear } from '../types';
import { KhoaBangLogo } from './ComicPrimitives';

interface AppShellProps {
  user: AuthUser;
  schoolYear: SchoolYear;
  onChangeSchoolYear: (year: SchoolYear) => void;
  adminView: AdminView;
  onSelectAdminNav: (target: 'classes' | 'attendance_history' | 'exam_history') => void;
  selectedClassCode?: string;
  onResetDemoData: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: Array<{
  id: 'classes' | 'attendance_history' | 'exam_history';
  label: string;
}> = [
  { id: 'classes', label: 'Danh sách ca học' },
  { id: 'attendance_history', label: 'Lịch sử điểm danh' },
  { id: 'exam_history', label: 'Lịch sử điểm kiểm tra' },
];

export const AppShell: React.FC<AppShellProps> = ({
  user,
  schoolYear,
  onChangeSchoolYear,
  adminView,
  onSelectAdminNav,
  selectedClassCode,
  onResetDemoData,
  onLogout,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const activeSidebarItem: 'classes' | 'attendance_history' | 'exam_history' =
    adminView === 'classes'
      ? 'classes'
      : adminView === 'attendance_history' || adminView === 'attendance_detail'
        ? 'attendance_history'
        : 'exam_history';

  const handleSidebarClick = (target: 'classes' | 'attendance_history' | 'exam_history') => {
    onSelectAdminNav(target);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen academic-canvas text-[#0F2942] flex flex-col">
      {/* Topbar: Pure white + 2px Deep Navy bottom border */}
      <header className="no-print sticky top-0 z-30 h-16 bg-[#FFFFFF] border-b-2 border-[#0F2942] px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="btn-25d-secondary lg:hidden h-9 w-9 flex items-center justify-center cursor-pointer"
            aria-label="Mở trình đơn điều hướng"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" strokeWidth={2} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={2} />
            )}
          </button>

          <KhoaBangLogo onClick={() => handleSidebarClick('classes')} />

          <span className="hidden md:inline font-comic-display text-[15px] font-bold text-[#0F2942] truncate">
            Trung tâm luyện thi Khoa Bảng
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            <label
              htmlFor="school-year-select"
              className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#475E75]"
            >
              Năm học
            </label>
            <select
              id="school-year-select"
              value={schoolYear}
              onChange={(e) => onChangeSchoolYear(e.target.value as SchoolYear)}
              className="h-9 px-2.5 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-[12px] font-bold text-[#0F2942] cursor-pointer"
            >
              <option value="2026 - 2027">2026 - 2027</option>
              <option value="2025 - 2026">2025 - 2026</option>
            </select>
          </div>

          <span className="hidden sm:inline px-2.5 py-1 bg-[#F0F6FC] border-[1.5px] border-[#0F2942] rounded-[4px] text-[12.5px] font-bold text-[#0F2942]">
            {user.displayName}
          </span>

          <button
            type="button"
            onClick={onLogout}
            className="btn-25d-secondary h-9 px-3 flex items-center gap-1.5 text-[12.5px] font-bold cursor-pointer"
            title="Đăng xuất khỏi hệ thống"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">Đăng xuất</span>
          </button>
        </div>
      </header>

      {/* Layer 2 Sidebar (#DFE9F2 + 2px solid #0F2942) + Main Workspace */}
      <div className="flex-1 flex">
        <aside className="no-print hidden lg:flex w-64 shrink-0 flex-col justify-between bg-[#DFE9F2] border-r-2 border-[#0F2942]">
          <div className="p-4">
            <div className="px-2 pb-3 border-b-2 border-[#0F2942]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                Phân hệ quản trị
              </div>
              <div className="mt-0.5 font-comic-display text-[15px] font-extrabold text-[#0F2942]">
                Điểm + Điểm danh
              </div>
            </div>

            <nav aria-label="Nghiệp vụ điểm và điểm danh" className="mt-4 space-y-2.5">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = activeSidebarItem === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSidebarClick(item.id)}
                    style={
                      isActive
                        ? { boxShadow: '3px 3px 0 #0F2942', transform: 'translate(-1px, -1px)' }
                        : undefined
                    }
                    className={`w-full text-left px-3.5 py-2.5 rounded-[4px] font-comic-display text-[13.5px] cursor-pointer transition-all duration-150 flex items-center justify-between ${
                      isActive
                        ? 'bg-[#1D4ED8] border-[1.5px] border-[#0F2942] font-extrabold text-[#FFFFFF]'
                        : 'border-[1.5px] border-transparent hover:border-[#0F2942] hover:bg-[#FFFFFF] font-semibold text-[#0F2942]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {selectedClassCode && adminView !== 'classes' && (
              <div className="mt-6 p-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] shadow-[3px_3px_0_#0F2942]">
                <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                  Lớp đang mở
                </div>
                <div className="mt-1 font-mono-num text-sm font-bold text-[#1D4ED8]">
                  {selectedClassCode}
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t-2 border-[#0F2942] bg-[#FFFFFF] space-y-2.5">
            <div>
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                Cơ sở mặc định
              </div>
              <div className="mt-0.5 text-[13px] font-bold text-[#0F2942]">131 Thái Thịnh</div>
              <div className="font-mono-num text-[11px] font-bold text-[#0284C7]">
                Niên khóa {schoolYear}
              </div>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#475E75] hover:text-[#1D4ED8] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={2} />
                <span>Khôi phục dữ liệu mẫu</span>
              </button>
            ) : (
              <div className="p-2.5 bg-[#F0F6FC] border-[1.5px] border-[#0F2942] rounded-[4px] text-[11.5px] space-y-2">
                <div className="font-bold text-[#0F2942]">Đặt lại toàn bộ dữ liệu gốc?</div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setConfirmReset(false);
                    }}
                    className="btn-25d-primary px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    Xác nhận
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="btn-25d-secondary px-2 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="no-print lg:hidden fixed inset-0 top-16 z-40 bg-[#DFE9F2] border-t-2 border-[#0F2942] p-5 overflow-y-auto">
            <div className="mb-5 pb-4 border-b-2 border-[#0F2942] flex items-center justify-between">
              <div className="text-sm font-bold text-[#0F2942]">{user.displayName}</div>
              <select
                value={schoolYear}
                onChange={(e) => onChangeSchoolYear(e.target.value as SchoolYear)}
                className="h-9 px-2 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-xs font-bold text-[#0F2942]"
              >
                <option value="2026 - 2027">2026 - 2027</option>
                <option value="2025 - 2026">2025 - 2026</option>
              </select>
            </div>

            <div className="space-y-2.5">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = activeSidebarItem === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSidebarClick(item.id)}
                    className={`w-full text-left py-2.5 px-3.5 rounded-[4px] border-[1.5px] border-[#0F2942] font-comic-display text-sm font-bold cursor-pointer ${
                      isActive
                        ? 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[3px_3px_0_#0F2942]'
                        : 'bg-[#FFFFFF] text-[#0F2942]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};
