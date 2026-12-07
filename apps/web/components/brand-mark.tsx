/** Bildmarke: alte Seite (Umriss) wird zur neuen (gefüllt). */
export function BrandMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect
        x="2.5"
        y="6.5"
        width="17"
        height="19"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        opacity="0.35"
      />
      <rect x="11" y="3" width="19" height="23" rx="4" fill="var(--primary)" />
      <rect x="14.5" y="7.5" width="12" height="3" rx="1.5" fill="#fff" />
      <rect x="14.5" y="13" width="8" height="2.2" rx="1.1" fill="#fff" opacity="0.75" />
      <rect x="14.5" y="17.5" width="10" height="2.2" rx="1.1" fill="#fff" opacity="0.75" />
      <circle cx="27" cy="26" r="4" fill="var(--signal)" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}
