import Link from "next/link";

// Two wide doors at the foot of a page: back to where you came from, and on to the next page.
type Door = { href: string; label: string; kicker?: string };

export function NextUp({ back = { href: "/", label: "Back to portfolio", kicker: "Home" }, next }: { back?: Door; next: Door }) {
  return (
    <nav className="nextup" aria-label="Where to next">
      <Link className="door back-door" href={back.href}>
        <span className="label">{back.kicker ?? "Back"}</span>
        <span className="door-t"><span className="door-a" aria-hidden="true">←</span> {back.label}</span>
      </Link>
      <Link className="door next-door" href={next.href}>
        <span className="label">{next.kicker ?? "Next"}</span>
        <span className="door-t">{next.label} <span className="door-a" aria-hidden="true">→</span></span>
      </Link>
    </nav>
  );
}
