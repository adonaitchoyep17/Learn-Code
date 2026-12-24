export default function Logo({ className = "brand-mark" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="12" fill="#102039" />
      <circle cx="32" cy="17" r="7.2" fill="#FFB14C" />
      <path d="M19 47c0-8.2 5.8-13.4 13-13.4S45 38.8 45 47" fill="#3B82C4" />
      <path d="M7 39.5c6.2-3.2 12.4-3.2 18.5 0V51c-6.1-3.2-12.3-3.2-18.5 0V39.5z" fill="#F5EEDF" />
      <path d="M38.5 39.5c6.2-3.2 12.4-3.2 18.5 0V51c-6.1-3.2-12.3-3.2-18.5 0V39.5z" fill="#E8EEF6" />
      <rect x="21" y="48.5" width="22" height="11" rx="1.6" fill="#1A2E4F" stroke="#F5EEDF" strokeWidth="1.2" />
      <text
        x="32"
        y="56.4"
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="6.2"
        fill="#FFB14C"
      >
        {"</>"}
      </text>
    </svg>
  );
}
