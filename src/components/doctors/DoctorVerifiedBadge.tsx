/**
 * Reusable circular blue "Hospital Verified" badge with white checkmark.
 * Render strictly when isDoctorVerified(doctor) === true.
 * Uses pure CSS hover/focus tooltip so it works in both Server and Client Components.
 */
export function DoctorVerifiedBadge({
  size = "sm",
  tooltip = "Hospital Verified",
}: {
  size?: "sm" | "md";
  tooltip?: string;
}) {
  const px = size === "md" ? "w-5 h-5 sm:w-[22px] sm:h-[22px]" : "w-4 h-4 sm:w-[18px] sm:h-[18px]";

  return (
    <span
      role="img"
      aria-label={tooltip}
      tabIndex={0}
      title={tooltip}
      data-testid="doctor-verified-badge"
      className="relative inline-flex items-center justify-center shrink-0 align-middle group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 rounded-full"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`${px} drop-shadow-[0_1px_2px_rgba(37,99,235,0.35)]`}
      >
        <circle cx="12" cy="12" r="10.5" fill="#2563EB" />
        <path
          d="M7.75 12.25L10.6 15.1L16.5 9.1"
          stroke="#FFFFFF"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        aria-hidden="true"
        className="pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 whitespace-nowrap rounded-md bg-navy-950 px-2 py-1 text-[10px] font-semibold text-white shadow-lg z-30"
      >
        {tooltip}
      </span>
    </span>
  );
}
