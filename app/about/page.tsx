import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHead } from "@/components/PageHead";
import { AboutCard } from "@/components/AboutCard";
import { PlacesMap } from "@/components/PlacesMap";
import { Education } from "@/components/Education";
import { Service } from "@/components/Service";
import { Bookshelf } from "@/components/Bookshelf";
import { AwayStrip } from "@/components/AwayStrip";
import { NextUp } from "@/components/NextUp";
import { SectionRail } from "@/components/SectionRail";
import { doors, section } from "@/lib/sections";

export const metadata: Metadata = { title: "About" };

// Who I am: the story and languages, the map of where I have lived and worked, the schools, service,
// and what I read and do away from the desk (the bookshelf, and the hobby strip that steps into /away/).
export default function AboutPage() {
  const s = section("about");
  const { shelf, away } = site;
  return (
    <main className="row page sec">
      <SectionRail sections={[["top", "Top"], ["story", "My path"], ["map", "Places"], ["education", "Education"], ["service", "Service"], ["shelf", "Shelf"], ["away", "Away"]]} />
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={s.say} />
        <div className="sec-stack">
          <div id="story"><AboutCard title={null} /></div>
          <div id="map"><PlacesMap title={site.places.title} items={site.places.items} sponsors={site.sponsors} /></div>
          <div id="education"><Education /></div>
          <div id="service"><Service /></div>
          <div className="bubble" id="shelf">
            <h2 className="mid">On my shelf</h2>
            <Bookshelf books={shelf} />
          </div>
          <div id="away"><AwayStrip tags={away.tags} groups={away.groups} /></div>
        </div>
        <NextUp {...doors("about")} />
      </div>
    </main>
  );
}
