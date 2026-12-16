import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHead } from "@/components/PageHead";
import { Bookshelf } from "@/components/Bookshelf";
import { AwayStrip } from "@/components/AwayStrip";
import { NextUp } from "@/components/NextUp";

export const metadata: Metadata = { title: "Interests" };

// What I read and what I do away from the desk: the bookshelf and the hobby strip (which steps into /away/).
export default function InterestsPage() {
  const s = site.sections.find((x) => x.id === "interests")!;
  const { shelf, away } = site;
  return (
    <main className="row page sec">
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={s.say} />
        <div className="sec-stack">
          <div className="bubble" id="shelf">
            <h2 className="mid">On my shelf</h2>
            <Bookshelf books={shelf} />
          </div>
          <div id="away"><AwayStrip tags={away.tags} groups={away.groups} /></div>
        </div>
        <NextUp back={{ href: "/experience/", label: "Experience", kicker: "Back · 03" }} next={{ href: "/#contact", label: "Get in touch", kicker: "Say hello" }} />
      </div>
    </main>
  );
}
