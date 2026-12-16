import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/content/site";
import { AwayGallery } from "@/components/AwayGallery";
import { NextUp } from "@/components/NextUp";
import { contactDoor, section } from "@/lib/sections";

export const metadata: Metadata = { title: "Away from the desk" };

// The hobbies, each with its own wall of photos and clips. Dark like a screening room, so the pictures carry it.
export default function AwayPage() {
  const about = section("about");
  return (
    <main className="row page darkroom">
      <div className="wrap">
        <Link className="back" href={`${about.href}#away`}>← {about.title}</Link>
        <div className="dr-head">
          <h1 className="page-title">Away from the desk</h1>
          <p>What I do when I am not building batteries. Pick one and step in.</p>
        </div>
        <AwayGallery groups={site.away.groups} />
        <NextUp back={{ href: `${about.href}#away`, label: about.title, kicker: `Back · ${about.n}` }} next={contactDoor} />
      </div>
    </main>
  );
}
