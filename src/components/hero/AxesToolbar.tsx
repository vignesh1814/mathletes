import type { Tool } from "./SurfaceScene";

/** What the plot does with the pointer in each mode, shown under the plot. */
export const TOOL_HINT: Record<Exclude<Tool, "none">, string> = {
  datatip: "click to add datatips · click empty space to clear",
  rotate: "drag to rotate",
  pan: "drag to pan",
  zoomin: "click or scroll to zoom in",
  zoomout: "click or scroll to zoom out",
};

type Icon = () => React.ReactNode;

const svg = (children: React.ReactNode) => (
  <svg viewBox="0 0 16 16" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

const ExportIcon: Icon = () =>
  svg(
    <>
      <path d="M8 2.5v7M5 6.5l3 3 3-3" />
      <path d="M2.5 10.5v2.5h11v-2.5" />
    </>,
  );
const DatatipIcon: Icon = () =>
  svg(
    <>
      <rect x="5.5" y="2" width="8.5" height="6" rx="0.5" />
      <path d="M7.3 4.2h5M7.3 6h3.4" strokeWidth={1} />
      <path d="M6.5 8 3.6 11.4" />
      <rect x="2" y="11" width="3" height="3" fill="currentColor" stroke="none" />
    </>,
  );
const RotateIcon: Icon = () =>
  svg(
    <>
      <path d="M8 5.2 10.6 6.6v2.9L8 10.9 5.4 9.5V6.6z" />
      <path d="M5.4 6.6 8 8l2.6-1.4M8 8v2.9" strokeWidth={1} />
      <path d="M13.2 6.2A5.6 5.6 0 0 0 3.4 4.1" />
      <path d="M2.8 9.8a5.6 5.6 0 0 0 9.8 2.1" />
      <path d="M3.2 1.9v2.4h2.4M12.8 14.1v-2.4h-2.4" />
    </>,
  );
const PanIcon: Icon = () =>
  svg(
    <>
      <path d="M8 1.5v13M1.5 8h13" />
      <path d="M6.2 3.3 8 1.5l1.8 1.8M6.2 12.7 8 14.5l1.8-1.8M3.3 6.2 1.5 8l1.8 1.8M12.7 6.2 14.5 8l-1.8 1.8" />
    </>,
  );
const ZoomInIcon: Icon = () =>
  svg(
    <>
      <circle cx="6.8" cy="6.8" r="4.3" />
      <path d="m10 10 4 4M4.9 6.8h3.8M6.8 4.9v3.8" />
    </>,
  );
const ZoomOutIcon: Icon = () =>
  svg(
    <>
      <circle cx="6.8" cy="6.8" r="4.3" />
      <path d="m10 10 4 4M4.9 6.8h3.8" />
    </>,
  );
const HomeIcon: Icon = () =>
  svg(
    <>
      <path d="M2.2 7.6 8 2.4l5.8 5.2" />
      <path d="M3.8 6.4V13.5h3V10h2.4v3.5h3V6.4" />
    </>,
  );

const MODES: { tool: Exclude<Tool, "none">; label: string; Icon: Icon }[] = [
  { tool: "datatip", label: "Data tips", Icon: DatatipIcon },
  { tool: "rotate", label: "Rotate 3D", Icon: RotateIcon },
  { tool: "pan", label: "Pan", Icon: PanIcon },
  { tool: "zoomin", label: "Zoom in", Icon: ZoomInIcon },
  { tool: "zoomout", label: "Zoom out", Icon: ZoomOutIcon },
];

const btn =
  "grid h-7 w-7 place-items-center rounded-[3px] text-[var(--muted)] transition-colors hover:bg-white/10 hover:text-[var(--fg)] focus-visible:outline-1 focus-visible:outline-[var(--accent)] aria-pressed:bg-[#0072bd] aria-pressed:text-white";

/**
 * The axes toolbar MATLAB shows at the top right of a plot: export, data tips,
 * rotate, pan, zoom in, zoom out and restore view. It fades in when the pointer
 * is over the figure and stays up while a mode is on.
 */
export function AxesToolbar({
  tool,
  touch,
  onTool,
  onExport,
  onRestore,
}: {
  tool: Tool;
  touch: boolean;
  onTool: (t: Tool) => void;
  onExport: () => void;
  onRestore: () => void;
}) {
  const shown = tool !== "none" || touch;
  return (
    <div
      role="toolbar"
      aria-label="Axes toolbar"
      className={`absolute right-2 top-2 z-10 flex items-center gap-0.5 rounded-[4px] border border-[var(--line)] bg-[#16191f]/90 p-0.5 shadow-[0_4px_16px_rgba(0,0,0,.35)] backdrop-blur-sm transition-opacity duration-300 focus-within:opacity-100 group-hover/fig:opacity-100 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <button type="button" className={btn} onClick={onExport} aria-label="Export as PNG" title="Export as PNG">
        <ExportIcon />
      </button>
      <span aria-hidden className="mx-0.5 h-4 w-px bg-[var(--line)]" />
      {MODES.map(({ tool: t, label, Icon }) => (
        <button key={t} type="button" className={btn} aria-pressed={tool === t} onClick={() => onTool(t)} aria-label={label} title={label}>
          <Icon />
        </button>
      ))}
      <span aria-hidden className="mx-0.5 h-4 w-px bg-[var(--line)]" />
      <button type="button" className={btn} onClick={onRestore} aria-label="Restore view" title="Restore view">
        <HomeIcon />
      </button>
    </div>
  );
}
