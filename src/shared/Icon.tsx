import type { ReactNode } from 'react';
import styles from './Icon.module.css';

const ICON_SHAPES = {
  back: <path d="m15 6-6 6 6 6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  delete: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5" />,
  details: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8v.01" />
    </>
  ),
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  drag: <path d="M5 9h14M5 15h14" />,
  forward: <path d="m9 6 6 6-6 6" />,
  logo: <path d="M4 9l8-5 8 5zM6 12v6M12 12v6M18 12v6M4 21h16" />,
  pause: <path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor" stroke="none" />,
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  settings: (
    <>
      <path d="M4 6h3M11 6h9M4 12h9M17 12h3M4 18h2M10 18h10" />
      <circle cx="9" cy="6" r="2" />
      <circle cx="15" cy="12" r="2" />
      <circle cx="8" cy="18" r="2" />
    </>
  ),
  soundOff: <path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6" />,
  soundOn: <path d="M4 9h4l5-4v14l-5-4H4zM16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICON_SHAPES;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_SHAPES[name]}
    </svg>
  );
}
