// Example technical drawing shown on a project page until it has its own picture or 3D model.
export function Drawing() {
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label="Example technical drawing of a plate with a central bore and four holes, with dimension lines">
      <g fill="none" stroke="var(--fg)" strokeWidth="1.6">
        <rect x="170" y="90" width="300" height="200" rx="18" />
        <circle cx="320" cy="190" r="46" />
        <circle cx="205" cy="125" r="11" />
        <circle cx="435" cy="125" r="11" />
        <circle cx="205" cy="255" r="11" />
        <circle cx="435" cy="255" r="11" />
      </g>
      <g fill="none" stroke="var(--muted)" strokeWidth="1" strokeDasharray="14 4 3 4">
        <line x1="150" y1="190" x2="490" y2="190" />
        <line x1="320" y1="70" x2="320" y2="310" />
      </g>
      <g fill="none" stroke="var(--fg)" strokeWidth="1">
        <line x1="170" y1="300" x2="170" y2="350" />
        <line x1="470" y1="300" x2="470" y2="350" />
        <line x1="170" y1="340" x2="470" y2="340" />
        <line x1="480" y1="90" x2="530" y2="90" />
        <line x1="480" y1="290" x2="530" y2="290" />
        <line x1="520" y1="90" x2="520" y2="290" />
        <polyline points="353,157 400,60 440,60" />
        <polyline points="197,117 130,60 110,60" />
      </g>
      <g fill="var(--fg)" stroke="none">
        <polygon points="170,340 182,336 182,344" />
        <polygon points="470,340 458,336 458,344" />
        <polygon points="520,90 516,102 524,102" />
        <polygon points="520,290 516,278 524,278" />
        <polygon points="353,157 354,145 361,149" />
        <polygon points="197,117 186,113 191,107" />
      </g>
      <rect x="290" y="330" width="60" height="20" fill="var(--bg)" stroke="none" />
      <text x="320" y="345" fontSize="13" textAnchor="middle">[000]</text>
      <rect x="508" y="165" width="24" height="50" fill="var(--bg)" stroke="none" />
      <text x="524" y="190" fontSize="13" textAnchor="middle" transform="rotate(-90 524 190)">[000]</text>
      <text x="446" y="64" fontSize="13">Ø[00] H7</text>
      <text x="104" y="64" fontSize="13" textAnchor="end">4× Ø[0]</text>
      <text x="24" y="382" fontSize="11" fill="var(--muted)">VIEW 1 · UNITS mm</text>
    </svg>
  );
}
