import type { Metadata } from "next";
import { site } from "@/content/site";
import { PageHead } from "@/components/PageHead";
import { AboutCard } from "@/components/AboutCard";
import { PlacesMap } from "@/components/PlacesMap";
import { Education } from "@/components/Education";
import { Service } from "@/components/Service";
import { NextUp } from "@/components/NextUp";
import { SectionRail } from "@/components/SectionRail";

export const metadata: Metadata = { title: "About" };

// Who I am: the story and languages, the map of where I have lived and worked, the schools, and service.
export default function AboutPage() {
  const s = site.sections.find((x) => x.id === "about")!;
  return (
    <main className="row page sec">
      <SectionRail sections={[["top", "Top"], ["story", "My path"], ["map", "Places"], ["education", "Education"], ["service", "Service"]]} />
      <div className="wrap">
        <PageHead id={s.id} n={s.n} title={s.title} say={s.say} />
        <div className="sec-stack">
          <div id="story"><AboutCard title={null} /></div>
          <div id="map"><PlacesMap title={site.places.title} items={site.places.items} sponsors={site.sponsors} /></div>
          <div id="education"><Education /></div>
          <div id="service"><Service /></div>
        </div>
        <NextUp back={{ href: "/projects/", label: "Projects", kicker: "Back · 01" }} next={{ href: "/experience/", label: "Experience", kicker: "Next · 03" }} />
      </div>
    </main>
  );
}
