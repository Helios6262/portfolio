import Link from "next/link";
import { SectionIcon } from "@/components/SectionIcon";

// The heading of a numbered block on the front page: symbol, number, name, and a pill that opens the section's page.
export function IndexHead({ id, n, title, href, all }: { id: string; n: string; title: string; href: string; all: string }) {
  return (
    <header className="ix-head">
      <span className="ix-k"><SectionIcon id={id} size={16} /><span>{n}</span></span>
      <h2><Link href={href}>{title}</Link></h2>
      <Link className="btn small go ix-all" href={href} aria-label={all}><span>{all}</span><i aria-hidden="true">→</i></Link>
    </header>
  );
}
