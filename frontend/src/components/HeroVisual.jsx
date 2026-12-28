export default function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <svg viewBox="0 0 420 320" role="img">
        <defs>
          <linearGradient id="hero-card" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1A416C" />
            <stop offset="1" stopColor="#0C1D31" />
          </linearGradient>
        </defs>
        <circle cx="330" cy="58" r="46" fill="#FBA52A" opacity="0.9" />
        <circle cx="78" cy="250" r="34" fill="#3B82C4" opacity="0.35" />
        <rect x="36" y="78" width="168" height="124" rx="16" fill="#F6F4E8" />
        <path d="M52 98h136M52 122h112M52 146h124M52 170h88" stroke="#1A416C" strokeWidth="8" strokeLinecap="round" />
        <rect x="188" y="118" width="196" height="132" rx="16" fill="url(#hero-card)" />
        <rect x="204" y="134" width="164" height="88" rx="8" fill="#0C1D31" />
        <text x="286" y="188" textAnchor="middle" fill="#FBA52A" fontFamily="ui-monospace, monospace" fontSize="28">
          {"</>"}
        </text>
        <rect x="176" y="250" width="220" height="14" rx="7" fill="#2A6AA8" />
      </svg>
    </div>
  );
}
