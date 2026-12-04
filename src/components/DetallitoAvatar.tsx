/**
 * Illustrated mascot avatar for "Detallito", the on-site chat widget.
 * Deliberately a polished illustration (not a photo of a real person),
 * so the widget never implies a specific human is behind the chat.
 * Uses gradients, soft shadows and a highlight for a glossy, semi-3D
 * look instead of a flat icon.
 */
export default function DetallitoAvatar({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className}>
      <defs>
        <radialGradient id="dt-bg" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FF8A91" />
          <stop offset="100%" stopColor="var(--color-coral)" />
        </radialGradient>
        <radialGradient id="dt-skin" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFDCB8" />
          <stop offset="100%" stopColor="#F2B183" />
        </radialGradient>
        <linearGradient id="dt-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4A2E1C" />
          <stop offset="100%" stopColor="#2E1B12" />
        </linearGradient>
        <radialGradient id="dt-petal-sun" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFD873" />
          <stop offset="100%" stopColor="var(--color-sun)" />
        </radialGradient>
        <radialGradient id="dt-petal-coral" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FF9EA5" />
          <stop offset="100%" stopColor="var(--color-coral-dark)" />
        </radialGradient>
        <filter id="dt-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#000" floodOpacity="0.25" />
        </filter>
      </defs>

      <circle cx="32" cy="32" r="31" fill="url(#dt-bg)" stroke="white" strokeWidth="2" />
      <ellipse cx="22" cy="14" rx="16" ry="8" fill="white" opacity="0.14" />

      <g filter="url(#dt-shadow)">
        <path d="M17 34c0-10 7-17 15-17s15 7 15 17" fill="url(#dt-hair)" />
        <circle cx="32" cy="37" r="16.5" fill="url(#dt-skin)" />
        <circle cx="25.5" cy="36" r="2.1" fill="#2E1B12" />
        <circle cx="38.5" cy="36" r="2.1" fill="#2E1B12" />
        <circle cx="26.1" cy="35.3" r="0.6" fill="white" />
        <circle cx="39.1" cy="35.3" r="0.6" fill="white" />
        <path d="M26 43c2.2 2.2 9.8 2.2 12 0" fill="none" stroke="#8A4A2B" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="21" cy="41" r="2.6" fill="#FF8A91" opacity="0.55" />
        <circle cx="43" cy="41" r="2.6" fill="#FF8A91" opacity="0.55" />
      </g>

      <g filter="url(#dt-shadow)">
        <circle cx="32" cy="16" r="4.4" fill="url(#dt-petal-sun)" />
        <circle cx="23.5" cy="20" r="4.4" fill="url(#dt-petal-coral)" />
        <circle cx="40.5" cy="20" r="4.4" fill="url(#dt-petal-coral)" />
        <circle cx="32" cy="19.5" r="3.3" fill="#FFF3D6" />
      </g>

      <circle cx="49" cy="49" r="9" fill="var(--color-teal)" stroke="white" strokeWidth="2" filter="url(#dt-shadow)" />
      <path
        d="M49 44.5a4 4 0 0 1 0 8 4 4 0 0 1-3.1-1.5l-2 .6.6-1.9A4 4 0 0 1 49 44.5Z"
        fill="#F3C56B"
      />
    </svg>
  );
}
