export function Chevron({ direction = "right", size = 16 }: { direction?: "right" | "down"; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={direction === "down" ? { transform: "rotate(90deg)" } : undefined}
    >
      <path d="M6 3.5 10.5 8 6 12.5" />
    </svg>
  );
}
