/** The mark. Large and cropped, it is also the pattern on a bill card. */
export function Bolt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 33 52"
      aria-hidden="true"
      className={className}
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="round"
    >
      <path d="M20 2 2 30h12l-3.5 20L31 20.5H18.5L22.5 2z" />
    </svg>
  );
}
