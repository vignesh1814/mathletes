/**
 * Page transition: 400ms fade + 8px rise on every navigation. Pure CSS, so the
 * server and client render the same markup and reduced motion is a media query.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
