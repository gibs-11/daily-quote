import type { ReactNode } from 'react';

// Path data and transforms come from the approved mockup.
const STAR = 'M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z';

const CASCADE = [
  { transform: 'translate(-2.2 -2.2) scale(.66)', opacity: 0.3 },
  { transform: 'translate(2.2 2.2) scale(.66)', opacity: 0.6 },
  { transform: 'translate(6.6 6.6) scale(.66)', opacity: 1 },
];

function Icon({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

export function StarIcon({ filled }: { filled: boolean }) {
  return (
    <Icon className={filled ? 'icon-small icon-filled' : 'icon-small'}>
      <path d={STAR} />
    </Icon>
  );
}

export function CascadeIcon() {
  return (
    <Icon className="icon-large icon-cascade">
      {CASCADE.map(({ transform, opacity }) => (
        <path
          key={transform}
          d={STAR}
          transform={transform}
          opacity={opacity}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function BackIcon() {
  return (
    <Icon>
      <path d="M15 5l-7 7 7 7" />
    </Icon>
  );
}
