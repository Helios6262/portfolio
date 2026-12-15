import Link from "next/link";

// Two wide doors at the foot of an inner page: back to the front page, and on to the next page.
export function NextUp({ back = { href: "/", label: "Back to portfolio" }, next }: { back?: { href: string; label: string }; next: { href: string; label: string; kicker?: string } }) {
  return (
    <nav className="nextup" aria-label="Where to next">
      <Link className="door back-door" href={back.href}>
        <span className="label">Home</span>
        <span className="door-t"><span className="door-a" aria-hidden="true">←</span> {back.label}</span>
      </Link>
      <Link className="door next-door" href={next.href}>
        <span className="label">{next.kicker ?? "Next"}</span>
        <span className="door-t">{next.label} <span className="door-a" aria-hidden="true">→</span></span>
      </Link>
    </nav>
  );
}
