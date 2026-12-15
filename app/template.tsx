// Re-mounts on every page change, so each page fades in under the menu bar, which stays still.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
