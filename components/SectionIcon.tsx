// One small line symbol per section of the site. The same symbol marks a section in the menu,
// on the front page and at the top of its own page.
const shapes: Record<string, React.ReactNode> = {
  home: <path d="M2.5 7.2 8 2.5l5.5 4.7V13a.5.5 0 0 1-.5.5H9.6V10H6.4v3.5H3a.5.5 0 0 1-.5-.5Z" />,
  projects: <><path d="M8 1.9 13.4 5v6L8 14.1 2.6 11V5Z" /><path d="M2.6 5 8 8.1 13.4 5M8 8.1v6" /></>,
  about: <><circle cx="8" cy="5.3" r="2.7" /><path d="M2.7 13.8c.6-2.6 2.7-4 5.3-4s4.7 1.4 5.3 4" /></>,
  experience: <><rect x="2" y="5" width="12" height="8.3" rx="1.4" /><path d="M5.8 5V3.7c0-.5.4-.9.9-.9h2.6c.5 0 .9.4.9.9V5M2 9h12" /></>,
  interests: <><path d="M8 4.3C6.5 3.2 4.6 2.9 2.4 3.2v9.1c2.2-.3 4.1 0 5.6 1.1 1.5-1.1 3.4-1.4 5.6-1.1V3.2C11.4 2.9 9.5 3.2 8 4.3Z" /><path d="M8 4.3v9.1" /></>,
  service: <path d="M8 13.5 3.1 8.7a3 3 0 0 1 0-4.2 3 3 0 0 1 4.3 0l.6.6.6-.6a3 3 0 0 1 4.3 0 3 3 0 0 1 0 4.2Z" />,
  contact: <><rect x="2" y="3.5" width="12" height="9" rx="1.4" /><path d="m2.6 4.6 5.4 4.3 5.4-4.3" /></>,
};

export function SectionIcon({ id, size = 14 }: { id: string; size?: number }) {
  if (!shapes[id]) return null;
  return (
    <svg className="sec-ic" viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {shapes[id]}
    </svg>
  );
}
