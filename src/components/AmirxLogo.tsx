import { useId } from 'react';

interface AmirxLogoProps {
  variant?: 'header' | 'footer';
}

/**
 * Standalone geometric triangular brand mark for AMIRX
 * with electric-blue to violet prism facets and crisp luminous highlights.
 */
export function AmirxLogo({ variant = 'header' }: AmirxLogoProps) {
  const uid = useId().replace(/:/g, '');
  const leftFacetId = `amirx-left-${uid}`;
  const rightFacetId = `amirx-right-${uid}`;
  const apexFacetId = `amirx-apex-${uid}`;
  const edgeGlowId = `amirx-edge-${uid}`;
  const shadowId = `amirx-glow-${uid}`;

  if (variant === 'footer') {
    return (
      <div
        dir="ltr"
        className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-[#6B655D] whitespace-nowrap shrink-0"
      >
        <span>Powered by</span>
        <span className="inline-flex items-center gap-1">
          <svg
            width="14"
            height="13"
            viewBox="0 0 40 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <linearGradient
                id={leftFacetId}
                x1="4"
                y1="34"
                x2="20"
                y2="2"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#1D4ED8" />
                <stop offset="55%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
              <linearGradient
                id={rightFacetId}
                x1="20"
                y1="2"
                x2="37"
                y2="34"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="50%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#A855F7" />
              </linearGradient>
            </defs>
            <path d="M20 2L3 33.5H13.5L20 20.5V2Z" fill={`url(#${leftFacetId})`} />
            <path d="M20 2L37 33.5H26.5L20 20.5V2Z" fill={`url(#${rightFacetId})`} />
            <path d="M13.5 33.5L20 21.5L26.5 33.5H13.5Z" fill="#0EA5E9" fillOpacity="0.22" />
            <path
              d="M20 2.5L36.5 33H3.5L20 2.5Z"
              stroke="#60A5FA"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
          </svg>
          <span className="font-amirx font-extrabold tracking-[0.14em] bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
            AMIRX
          </span>
        </span>
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      aria-label="AMIRX — AI that keeps your business connected."
      className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 select-none"
    >
      {/* Geometric Triangular Prism Emblem */}
      <svg
        viewBox="0 0 44 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-7 h-[26px] sm:w-9 sm:h-[33px] shrink-0"
      >
        <defs>
          <linearGradient
            id={leftFacetId}
            x1="3"
            y1="37"
            x2="22"
            y2="2"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="42%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient
            id={rightFacetId}
            x1="22"
            y1="2"
            x2="41"
            y2="37"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="48%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
          <linearGradient
            id={apexFacetId}
            x1="14"
            y1="24"
            x2="30"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient
            id={edgeGlowId}
            x1="2"
            y1="2"
            x2="42"
            y2="38"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="50%" stopColor="#E0E7FF" />
            <stop offset="100%" stopColor="#D8B4FE" />
          </linearGradient>
          <filter
            id={shadowId}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2.2"
              floodColor="#4F46E5"
              floodOpacity="0.28"
            />
          </filter>
        </defs>

        <g filter={`url(#${shadowId})`}>
          {/* Left sculpted prism wing */}
          <path
            d="M22 2.5L3 36.5H13.5L22 20.8V2.5Z"
            fill={`url(#${leftFacetId})`}
          />
          {/* Right sculpted prism wing */}
          <path
            d="M22 2.5L41 36.5H30.5L22 20.8V2.5Z"
            fill={`url(#${rightFacetId})`}
          />
          {/* Crisp inner connecting crossbar triangle */}
          <path
            d="M15.4 29.8L22 22.8L28.6 29.8L22 33.4L15.4 29.8Z"
            fill={`url(#${apexFacetId})`}
          />
          {/* Luminous outer specular bevel */}
          <path
            d="M22 2.5L41 36.5H30.5L22 20.8L13.5 36.5H3L22 2.5Z"
            stroke={`url(#${edgeGlowId})`}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Subtle central ridge highlight */}
          <path
            d="M22 3.2V20.5"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          {/* Luminous apex diamond dot */}
          <circle cx="22" cy="14.2" r="1.4" fill="#FFFFFF" fillOpacity="0.9" />
        </g>
      </svg>

      {/* Wordmark & Tagline */}
      <div className="flex flex-col leading-none text-left">
        <span className="font-amirx font-extrabold text-[15px] sm:text-[18px] tracking-[0.18em] bg-gradient-to-r from-[#1D4ED8] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent whitespace-nowrap">
          AMIRX
        </span>
        <span className="font-amirx text-[7.5px] sm:text-[9px] font-medium tracking-[0.01em] text-[#475569] mt-0.5 whitespace-nowrap">
          AI that keeps your business connected.
        </span>
      </div>
    </div>
  );
}
