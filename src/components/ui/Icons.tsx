/** Small inline icon set (24px grid, currentColor). */
type P = { className?: string; size?: number };
const svg = (size: number, className: string | undefined, children: React.ReactNode, fill = false) => (
  <svg
    aria-hidden
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill={fill ? "currentColor" : "none"}
    stroke={fill ? "none" : "currentColor"}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

export const LinkedInIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.75v5.7h-4v-5.05c0-1.2-.02-2.75-1.75-2.75-1.75 0-2.02 1.3-2.02 2.65v5.15H9.5v-11Z" />, true);

export const GitHubIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />, true);

/** MATLAB Central: a speech bubble with a membrane-like peak inside. */
export const CentralIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5v-9Z" />
    <path d="M7 12.5c1.6 0 2.2-5 4-5 1.6 0 1.8 3.2 3 3.2.8 0 1.2-1 3-1" />
  </>);

export const GlobeIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.7 3.6 5.7 3.6 9s-1.1 6.3-3.6 9c-2.5-2.7-3.6-5.7-3.6-9S9.5 5.7 12 3Z" />
  </>);

export const InstagramIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
  </>);

export const MailIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </>);

export const PinIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <path d="M12 21s-7-5.9-7-11.5a7 7 0 0 1 14 0C19 15.1 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </>);

export const CopyIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
    <path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
  </>);

export const CheckIcon = ({ className, size = 16 }: P) => svg(size, className, <path d="m4.5 12.5 5 5 10-11" />);

export const ArrowUpRightIcon = ({ className, size = 16 }: P) => svg(size, className, <path d="M7 17 17 7M8 7h9v9" />);

export const SendIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" />);

export const ClockIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>);

export const CalendarIcon = ({ className, size = 16 }: P) =>
  svg(size, className, <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </>);
