import React, { useEffect, useRef, useState } from 'react';
import khoaBangEmblem from '../assets/khoa-bang-logo.jpg';

interface PanelCard25DProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  asButton?: boolean;
  style?: React.CSSProperties;
}

/**
 * Crisp 2.5D card with subtle offset elevation on hover and zero 3D font blurring.
 */
export const PanelCard25D: React.FC<PanelCard25DProps> = ({
  children,
  className = '',
  onClick,
  asButton = false,
  style,
}) => {
  return (
    <div
      role={asButton ? 'button' : undefined}
      tabIndex={asButton ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        asButton && onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={style}
      className={`panel-25d panel-25d-hover overflow-hidden ${
        asButton ? 'cursor-pointer text-left' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface KhoaBangLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'lg';
}

export const KhoaBangLogo: React.FC<KhoaBangLogoProps> = ({
  onClick,
  size = 'sm',
}) => {
  const isLg = size === 'lg';

  const content = (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={khoaBangEmblem}
        alt="Logo Trung tâm luyện thi Khoa Bảng"
        className={`rounded-[999px] object-cover border-[1.5px] border-[#0F2942] bg-[#FFFFFF] shrink-0 ${
          isLg ? 'w-12 h-12' : 'w-9 h-9'
        }`}
      />
      <span
        className={`inline-flex items-center bg-[#0F2942] text-[#FFFFFF] border-[1.5px] border-[#0F2942] rounded-[4px] overflow-hidden ${
          isLg ? 'h-10 pr-4' : 'h-8 pr-3'
        }`}
      >
        <span
          aria-hidden="true"
          className="w-[4px] h-full bg-[#10B981] shrink-0 mr-2.5"
        />
        <span
          className={`font-comic-display font-extrabold uppercase tracking-wide leading-none ${
            isLg ? 'text-xl' : 'text-[14px]'
          }`}
        >
          KHOA BẢNG
        </span>
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="btn-press-soft cursor-pointer inline-flex items-center"
        title="Về danh sách ca học"
      >
        {content}
      </button>
    );
  }

  return content;
};

interface AnimatedNumberProps {
  value: number | string;
  decimals?: number;
  suffix?: string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  suffix = '',
  className = '',
}) => {
  const numericTarget = typeof value === 'number' ? value : Number(value);
  const isNumeric = typeof value === 'number' && !Number.isNaN(numericTarget);

  const [displayVal, setDisplayVal] = useState<number>(
    isNumeric ? numericTarget : 0
  );
  const [flashKey, setFlashKey] = useState(0);
  const prevRawRef = useRef<string | number>(value);
  const currentNumRef = useRef<number>(isNumeric ? numericTarget : 0);

  useEffect(() => {
    if (prevRawRef.current !== value) {
      prevRawRef.current = value;
      setFlashKey((k) => k + 1);
    }

    if (!isNumeric) return;

    const start = currentNumRef.current;
    const end = numericTarget;
    if (start === end) {
      setDisplayVal(end);
      return;
    }

    const duration = 240;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = start + (end - start) * eased;
      currentNumRef.current = next;
      setDisplayVal(next);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentNumRef.current = end;
        setDisplayVal(end);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, isNumeric, numericTarget]);

  const formatted = isNumeric
    ? decimals > 0
      ? displayVal.toFixed(decimals)
      : Math.round(displayVal).toString()
    : String(value);

  return (
    <span
      key={flashKey}
      className={`inline-block rounded-[3px] px-1 -mx-1 ${
        flashKey > 0 ? 'animate-blue-flash' : ''
      } ${className}`}
    >
      {formatted}
      {suffix}
    </span>
  );
};

export const LoginGeometricDecor: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Top-left isometric Ocean Blue + Ice White cube */}
      <svg
        viewBox="0 0 120 120"
        className="animate-prop-float-a absolute top-10 left-6 sm:left-12 w-24 h-24 sm:w-28 sm:h-28"
      >
        <defs>
          <pattern id="navy-dots-prop" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="#0F2942" fillOpacity="0.22" />
          </pattern>
        </defs>
        <polygon
          points="60,14 102,38 60,62 18,38"
          fill="#E0F2FE"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="18,38 60,62 60,104 18,80"
          fill="#1D4ED8"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon points="18,38 60,62 60,104 18,80" fill="url(#navy-dots-prop)" />
        <polygon
          points="60,62 102,38 102,80 60,104"
          fill="#0F2942"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom-left Sky Ocean prism */}
      <svg
        viewBox="0 0 120 120"
        className="animate-prop-float-b hidden md:block absolute bottom-10 left-12 w-24 h-24"
      >
        <polygon
          points="24,88 56,22 76,34 44,100"
          fill="#FFFFFF"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="24,88 56,22 92,88"
          fill="#0284C7"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="56,22 92,88 106,76 74,16"
          fill="#075985"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>

      {/* Top-right Emerald + White block */}
      <svg
        viewBox="0 0 120 120"
        className="animate-prop-float-b absolute top-12 right-6 sm:right-14 w-20 h-20 sm:w-24 sm:h-24"
      >
        <polygon
          points="22,42 64,20 98,38 56,60"
          fill="#DCFCE7"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="22,42 56,60 56,94 22,76"
          fill="#15803D"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="56,60 98,38 98,72 56,94"
          fill="#14532D"
          stroke="#0F2942"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
