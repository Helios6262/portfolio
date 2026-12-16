import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/content/site";
import { AwayGallery } from "@/components/AwayGallery";
import { NextUp } from "@/components/NextUp";

export const metadata: Metadata = { title: "Away from the desk" };

// The hobbies, each with its own wall of photos and clips. Dark like a screening room, so the pictures carry it.
export default function AwayPage() {
  return (
    <main className="row page darkroom">
      <div className="wrap">
        <Link className="back" href="/interests/">← Interests</Link>
        <div className="dr-head">
          <h1 className="page-title">Away from the desk</h1>
          <p>What I do when I am not building batteries. Pick one and step in.</p>
        </div>
        <AwayGallery groups={site.away.groups} />
        <NextUp back={{ href: "/interests/", label: "Interests", kicker: "Back · 04" }} next={{ href: "/#contact", label: "Get in touch", kicker: "Say hello" }} />
      </div>
    </main>
  );
}
