"use client";

import { useId } from "react";

interface XalveriqLogoProps {
  variant?: "light" | "dark";
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Original XALVERIQ crossed-capsule SVG brand mark extracted directly from
 * https://xalveriq.vercel.app/ preserving exact geometry, 4-quadrant fill
 * (#12b3a4 teal, #ffc531 amber, #ff5b57 coral, #fff white) and 3-node S-curve.
 */
export function XalveriqLogo({
  variant = "dark",
  showSubtitle = false,
  size = "md",
  className = "",
}: XalveriqLogoProps) {
  const clipId = useId().replace(/:/g, "");
  const dimensions =
    size === "sm"
      ? { w: 30, h: 26, text: "text-base" }
      : size === "lg"
      ? { w: 46, h: 39, text: "text-2xl" }
      : { w: 38, h: 32, text: "text-xl" };

  const strokeColor = variant === "light" ? "#e6f6fa" : "#17140d";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="-6 -6 132 112"
        width={dimensions.w}
        height={dimensions.h}
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x="-5"
              y="33"
              width="130"
              height="34"
              rx="17"
              transform="rotate(38 60 50)"
            />
            <rect
              x="-5"
              y="33"
              width="130"
              height="34"
              rx="17"
              transform="rotate(-38 60 50)"
            />
          </clipPath>
        </defs>
        <g>
          <rect
            x="-5"
            y="33"
            width="130"
            height="34"
            rx="17"
            transform="rotate(38 60 50)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
          />
          <rect
            x="-5"
            y="33"
            width="130"
            height="34"
            rx="17"
            transform="rotate(-38 60 50)"
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
          />
          <g clipPath={`url(#${clipId})`}>
            <rect width="60" height="50" fill="#12b3a4" />
            <rect x="60" width="60" height="50" fill="#ffc531" />
            <rect x="60" y="50" width="60" height="50" fill="#ff5b57" />
            <rect y="50" width="60" height="50" fill="#fff" />
          </g>
          <path
            d="M28 80 C42 80,44 52,60 50 S80 22,92 20"
            fill="none"
            stroke="#17140d"
            strokeWidth="4"
          />
          <circle cx="28" cy="80" r="7" fill="#fff" stroke="#17140d" strokeWidth="4" />
          <circle cx="60" cy="50" r="7" fill="#fff" stroke="#17140d" strokeWidth="4" />
          <circle cx="92" cy="20" r="7" fill="#fff" stroke="#17140d" strokeWidth="4" />
        </g>
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${dimensions.text} ${
            variant === "light" ? "text-white" : "text-[#0B1D35]"
          }`}
        >
          XALVERIQ
        </span>
        {showSubtitle && (
          <span
            className={`text-[10px] font-medium tracking-[0.18em] uppercase mt-0.5 ${
              variant === "light" ? "text-cyan-400/90" : "text-teal-700"
            }`}
          >
            Healthcare
          </span>
        )}
      </span>
    </span>
  );
}
