// Languages as short items: a row of three on a computer, three lines on a phone.
export type Language = { name: string; level: string; note?: string };

export function Languages({ items }: { items: Language[] }) {
  return (
    <div className="langs">
      <span className="label">Languages</span>
      <ul>
        {items.map((l) => (
          <li key={l.name}>
            <b>{l.name}</b>
            <span>{l.level}</span>
            {l.note && <small>{l.note}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}
