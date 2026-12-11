// Points "forward" in the reading direction: right in LTR, left in RTL.
export function Arrow({ back = false, className = "size-6" }: { back?: boolean; className?: string }) {
  const flip = back ? "ltr:-scale-x-100" : "rtl:-scale-x-100";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.5}
      strokeLinecap="square"
      className={`${flip} ${className}`}
    >
      <path d="M4 12h15M13 5l7 7-7 7" />
    </svg>
  );
}
