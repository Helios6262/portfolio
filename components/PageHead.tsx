import { Rich } from "@/components/Rich";
import { SectionIcon } from "@/components/SectionIcon";

// The top of a section page: its symbol and number, a big title, and one large line under it.
// small: the line is a longer text (a group's page), set a size smaller.
export function PageHead({ id, n, title, say, small = false }: { id: string; n: string; title: string; say?: string; small?: boolean }) {
  return (
    <header className="phead">
      <span className="phead-k"><SectionIcon id={id} size={16} /><span>{n}</span></span>
      <h1>{title}</h1>
      {say && <p className={small ? "phead-say small" : "phead-say"}><Rich text={say} /></p>}
    </header>
  );
}
