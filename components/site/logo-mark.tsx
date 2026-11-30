export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`h-9 w-9 ${className}`}
      fill="none"
    >
      <rect width="40" height="40" rx="12" fill="#4f46e5" />
      <path
        d="M15.5 13.5 9 20l6.5 6.5M24.5 13.5 31 20l-6.5 6.5M21.5 11l-3 18"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
