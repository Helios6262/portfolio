"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Blocks that used to sit on the front page and now live on their own page:
// an old link such as /#map still lands on the block it was pointing at.
const MOVED: Record<string, string> = {
  "#map": "/about/#map",
  "#education": "/about/#education",
  "#results": "/experience/#results",
};

export default function MovedAnchors() {
  const router = useRouter();
  useEffect(() => {
    const to = MOVED[window.location.hash];
    if (to) router.replace(to);
  }, [router]);
  return null;
}
