import type { ReactNode } from "react";

// Shared monochrome line icons (currentColor). One consistent set app-wide.
interface IconProps {
  size?: number;
  className?: string;
}

function svg(size: number, className: string | undefined, children: ReactNode) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const IconNotes = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H18a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 18.5Z" />
      <path d="M8 7h8M8 11h8M8 15h5" />
    </>
  ));

export const IconStar = ({ size = 18, className, filled = false }: IconProps & { filled?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 20.3 4.7 13a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8A4.6 4.6 0 0 1 19.3 13Z" />
  </svg>
);

export const IconBook = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <rect x="6.5" y="3" width="13" height="18" rx="1.5" />
      <path d="M6.5 7H3.5M6.5 12H3.5M6.5 17H3.5" />
      <path d="M10 9h6M10 13h4" />
    </>
  ));

export const IconChevron = ({ size = 18, className }: IconProps) =>
  svg(size, className, <path d="m9 6 6 6-6 6" />);

export const IconDownload = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M12 3v12" />
      <path d="m7 11 5 4 5-4" />
      <path d="M5 21h14" />
    </>
  ));

export const IconUpload = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M12 16V4" />
      <path d="m7 8 5-4 5 4" />
      <path d="M5 21h14" />
    </>
  ));

export const IconFolder = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <path d="M3 7a2 2 0 0 1 2-2h3.5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  ));

export const IconFolderOpen = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h3.5l2 2H19a2 2 0 0 1 2 2v1H3Z" />
      <path d="M3 9h18l-1.6 7.4a2 2 0 0 1-2 1.6H6.6a2 2 0 0 1-2-1.6Z" />
    </>
  ));

export const IconTag = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7.2-7.2A2 2 0 0 1 2.8 12V4.8a2 2 0 0 1 2-2H12a2 2 0 0 1 1.4.6l7.2 7.2a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.4" />
    </>
  ));

export const IconTemplate = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </>
  ));

export const IconClock = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ));

export const IconArchive = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4" />
    </>
  ));

export const IconTrash = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M10 11v6M14 11v6" />
    </>
  ));

export const IconSearch = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ));

export const IconSettings = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
    </>
  ));

export const IconPlus = ({ size = 18, className }: IconProps) =>
  svg(size, className, <path d="M12 5v14M5 12h14" />);

export const IconClose = ({ size = 14, className }: IconProps) =>
  svg(size, className, <path d="M6 6l12 12M18 6 6 18" />);

export const IconDoc = ({ size = 14, className }: IconProps) =>
  svg(size, className, (
    <>
      <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
      <path d="M14 2v4h4" />
    </>
  ));

export const IconExpand = ({ size = 16, className }: IconProps) =>
  svg(size, className, (
    <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
  ));

export const IconCollapse = ({ size = 16, className }: IconProps) =>
  svg(size, className, (
    <path d="M3 8h3a2 2 0 0 0 2-2V3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M21 16h-3a2 2 0 0 0-2 2v3" />
  ));

export const IconSun = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ));

export const IconMoon = ({ size = 18, className }: IconProps) =>
  svg(size, className, (
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  ));

export const IconLogo = ({ size = 16, className }: IconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={className} aria-hidden="true">
    <path
      d="M7 4h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M9 11h6M9 15h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
