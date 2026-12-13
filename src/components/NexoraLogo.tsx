export function NexoraLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nexoraGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="11"
        fill="url(#nexoraGrad)"
        fillOpacity="0.14"
        stroke="url(#nexoraGrad)"
        strokeWidth="1.75"
      />
      <path
        d="M12 28V12L24 28V12"
        stroke="url(#nexoraGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29.5" cy="13.5" r="2.2" fill="#00D4FF" />
      <path
        d="M27.5 22.5H31.5M29.5 20.5V24.5"
        stroke="#00D4FF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
