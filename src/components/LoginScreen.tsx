import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { AuthUser } from '../types';
import { KhoaBangLogo, LoginGeometricDecor } from './ComicPrimitives';

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
}

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCaptchaCode(length = 6): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)];
  }
  return code;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('0987640351');
  const [password, setPassword] = useState('khoabang2026');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaCode, setCaptchaCode] = useState('AEA6DA');
  const [captchaInput, setCaptchaInput] = useState('AEA6DA');
  const [error, setError] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const captchaGlyphs = useMemo(() => {
    return captchaCode.split('').map((char, idx) => ({
      char,
      x: 18 + idx * 24,
      y: 25 + ((idx % 2 === 0 ? -1 : 1) * (idx % 3)),
      rotate: idx % 2 === 0 ? -7 + idx * 2 : 6 - idx,
    }));
  }, [captchaCode]);

  const handleRefreshCaptcha = () => {
    const next = generateCaptchaCode(6);
    setCaptchaCode(next);
    setCaptchaInput('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser) {
      setError('Vui lòng nhập tên đăng nhập.');
      return;
    }
    if (!password.trim()) {
      setError('Vui lòng nhập mật khẩu.');
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setError('Mã bảo mật chưa chính xác. Vui lòng kiểm tra lại.');
      return;
    }

    setError(null);
    onLogin({
      username: cleanUser,
      displayName: cleanUser === '0987640351' ? 'Đoàn Thị Yến Chi' : cleanUser,
      role: 'Quản trị đào tạo',
    });
  };

  return (
    <div className="min-h-screen academic-canvas text-[#0F2942] flex flex-col justify-center px-5 py-10 sm:px-8 relative overflow-hidden">
      <LoginGeometricDecor />

      <div className="relative z-10 w-full max-w-[1040px] mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-stretch">
        {/* Left Academic Intro Panel */}
        <div className="panel-25d p-7 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <KhoaBangLogo size="lg" />
              <span className="px-2.5 py-1 bg-[#E0F2FE] text-[#0F2942] border-[1.5px] border-[#0284C7] rounded-[4px] font-mono-num text-[11px] font-bold uppercase tracking-wider">
                131 THÁI THỊNH
              </span>
            </div>

            <div className="mt-8">
              <h1 className="font-comic-display text-3xl sm:text-4xl font-extrabold text-[#0F2942] leading-[1.16]">
                Hệ thống Quản trị Đào tạo &amp; Điểm danh
              </h1>
              <p className="mt-4 text-[14.5px] leading-relaxed text-[#475E75] max-w-md font-medium">
                Quản lý danh sách ca học, điểm danh nhanh theo từng buổi và nhập điểm kiểm tra
                định kỳ cho giáo vụ và trợ giảng Trung tâm luyện thi Khoa Bảng.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t-[1.5px] border-[#CBD5E1] grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 bg-[#F0F6FC] border-[1.5px] border-[#0F2942] rounded-[4px]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                Năm học
              </div>
              <div className="font-mono-num mt-1 text-sm font-bold text-[#0F2942]">
                2026 - 2027
              </div>
            </div>
            <div className="p-3.5 bg-[#F0F6FC] border-[1.5px] border-[#0F2942] rounded-[4px]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#475E75]">
                Cơ sở
              </div>
              <div className="mt-1 text-sm font-bold text-[#0F2942]">
                131 Thái Thịnh
              </div>
            </div>
            <div className="p-3.5 bg-[#DCFCE7] border-[1.5px] border-[#0F2942] rounded-[4px]">
              <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                Phân hệ
              </div>
              <div className="mt-1 text-sm font-bold text-[#0F2942]">
                Điểm + Điểm danh
              </div>
            </div>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="panel-25d p-7 sm:p-10 flex flex-col justify-center">
          <div className="pb-4 border-b-2 border-[#0F2942]">
            <span className="inline-block px-2.5 py-0.5 bg-[#DBEAFE] border-[1.5px] border-[#1D4ED8] rounded-[4px] font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              CỔNG QUẢN TRỊ
            </span>
            <h2 className="font-comic-display mt-3 text-2xl font-extrabold text-[#0F2942]">
              Đăng nhập quản trị hệ thống
            </h2>
            <p className="mt-1.5 text-[13px] text-[#475E75] font-medium">
              Để đăng nhập quản trị, vui lòng khai báo đầy đủ thông tin dưới đây.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-username"
                className="block font-comic-display text-[12px] font-bold uppercase tracking-wide text-[#0F2942] mb-1.5"
              >
                Tên đăng nhập
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="Số điện thoại hoặc mã cán bộ"
                className="w-full h-10 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-sm font-bold text-[#0F2942] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block font-comic-display text-[12px] font-bold uppercase tracking-wide text-[#0F2942] mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu"
                  className="w-full h-10 pl-3 pr-10 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] text-sm font-semibold text-[#0F2942] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="btn-press-soft absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-[#475E75] hover:text-[#0F2942] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={2} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="login-captcha"
                className="block font-comic-display text-[12px] font-bold uppercase tracking-wide text-[#0F2942] mb-1.5"
              >
                Mã bảo mật
              </label>
              <div className="flex items-stretch gap-2.5">
                <input
                  id="login-captcha"
                  type="text"
                  maxLength={6}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder="Nhập mã"
                  className="flex-1 min-w-0 h-10 px-3 bg-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] font-mono-num text-sm font-bold uppercase tracking-[0.16em] text-[#0F2942] focus:border-[#1D4ED8]"
                />
                <div
                  className="h-10 w-[158px] shrink-0 bg-[#E2EDF7] border-[1.5px] border-[#0F2942] rounded-[4px] flex items-center justify-center select-none"
                  aria-label={`Mã xác thực: ${captchaCode}`}
                >
                  <svg
                    width="154"
                    height="36"
                    viewBox="0 0 154 36"
                    className="block"
                    role="img"
                    aria-hidden="true"
                  >
                    <line x1="8" y1="11" x2="146" y2="24" stroke="#0F2942" strokeOpacity="0.22" strokeWidth="1.5" />
                    <line x1="12" y1="27" x2="142" y2="10" stroke="#1D4ED8" strokeOpacity="0.28" strokeWidth="1.5" />
                    {captchaGlyphs.map((item, index) => (
                      <text
                        key={`${item.char}-${index}`}
                        x={item.x}
                        y={item.y}
                        transform={`rotate(${item.rotate} ${item.x} ${item.y})`}
                        fill="#0F2942"
                        fontFamily="ui-monospace, 'SF Mono', SFMono-Regular, Menlo, monospace"
                        fontSize="16"
                        fontWeight="700"
                        letterSpacing="1"
                      >
                        {item.char}
                      </text>
                    ))}
                  </svg>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshCaptcha}
                  title="Làm mới mã bảo mật"
                  aria-label="Làm mới mã bảo mật"
                  className="btn-25d-secondary h-10 w-10 shrink-0 flex items-center justify-center cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="px-3 py-2.5 border-[1.5px] border-[#0F2942] bg-[#E6EEF6] text-[#0F2942] text-[13px] font-bold rounded-[4px]"
              >
                {error}
              </div>
            )}

            <div className="pt-2 flex items-center justify-between gap-4">
              <button
                type="submit"
                className="btn-25d-primary h-10 px-6 font-comic-display text-[14px] font-extrabold uppercase tracking-wide cursor-pointer"
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setShowForgotHelp((prev) => !prev)}
                className="text-[13px] font-bold text-[#0284C7] hover:text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
              >
                Quên mật khẩu?
              </button>
            </div>

            {showForgotHelp && (
              <div className="p-3.5 bg-[#F0F6FC] border-[1.5px] border-[#0F2942] rounded-[4px] text-[12.5px] leading-relaxed text-[#0F2942]">
                Liên hệ bộ phận giáo vụ 131 Thái Thịnh để cấp lại mật khẩu.
                <div className="mt-1 font-mono-num text-[11.5px] font-bold text-[#1D4ED8]">
                  Tài khoản mẫu: 0987640351 / khoabang2026
                </div>
              </div>
            )}
          </form>

          <div className="mt-7 pt-4 border-t-[1.5px] border-[#CBD5E1] text-[12px] font-semibold text-[#475E75]">
            © Trung tâm luyện thi Khoa Bảng
          </div>
        </div>
      </div>
    </div>
  );
};
