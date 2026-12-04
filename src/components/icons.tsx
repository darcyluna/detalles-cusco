/**
 * Minimal line-icon set (stroke-based, currentColor) used across the
 * storefront instead of emoji, so trust badges / stat cards read as a
 * professional digital storefront rather than a casual chat.
 */
type IconProps = { className?: string };

const base = "shrink-0";

export function IconTruck({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`${base} ${className}`}>
      <path d="M2 7h11v9H2z" strokeLinejoin="round" />
      <path d="M13 10h4.5L20 13v3h-7z" strokeLinejoin="round" />
      <circle cx="6.5" cy="17.5" r="1.6" />
      <circle cx="16.5" cy="17.5" r="1.6" />
    </svg>
  );
}

export function IconBolt({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`${base} ${className}`}>
      <path d="M13 2 4 14h6l-1 8 9-12h-6z" />
    </svg>
  );
}

export function IconFlower({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`${base} ${className}`}>
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z" />
      <path d="M12 19.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z" />
      <path d="M9.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z" />
      <path d="M19.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z" />
    </svg>
  );
}

export function IconChat({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`${base} ${className}`}>
      <path d="M4 5h16v11H9l-4 4V5Z" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function IconShieldCheck({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`${base} ${className}`}>
      <path d="M12 3 4.5 6v6c0 4.2 3 7.6 7.5 9 4.5-1.4 7.5-4.8 7.5-9V6L12 3Z" strokeLinejoin="round" />
      <path d="M9 12.2 11.2 14.5 15.3 9.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconStarBadge({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`${base} ${className}`}>
      <path d="M12 2.5 14.9 9l7 .6-5.3 4.6L18 21l-6-3.6L6 21l1.4-6.8L2.1 9.6l7-.6L12 2.5Z" />
    </svg>
  );
}

export function IconGraduationCap({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`${base} ${className}`}>
      <path d="M2 9.5 12 5l10 4.5-10 4.5-10-4.5Z" strokeLinejoin="round" />
      <path d="M6 11.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4" />
      <path d="M21 9.5v5" strokeLinecap="round" />
    </svg>
  );
}

export function IconGift({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`${base} ${className}`}>
      <rect x="3.5" y="9" width="17" height="11" rx="1" strokeLinejoin="round" />
      <path d="M3.5 13h17M12 9v11" />
      <path d="M12 9C9 9 8 7.3 8 6a2 2 0 1 1 4 0c0-1.1.9-2 2-2a2 2 0 1 1 0 4c0 0 0 1-2 1Z" strokeLinejoin="round" />
    </svg>
  );
}
