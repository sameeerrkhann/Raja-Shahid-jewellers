"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* Every page opens at its top. The homepage pins and smooth scroll used to leave the next page at the old
   scroll position (for example 1961px, near the footer). A link with a #hash still lands on its section. */
// Next does not report hash changes through its hooks; listen for them so a second /#section link also lands.
function useHashKey() {
  const [key, setKey] = useState(0);
  useEffect(() => {
    const bump = () => setKey((value) => value + 1);
    window.addEventListener("hashchange", bump);
    return () => window.removeEventListener("hashchange", bump);
  }, []);
  return key;
}

export function ScrollReset() {
  const pathname = usePathname();
  const hashKey = useHashKey();
  useEffect(() => { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; }, []);
  useIsoLayoutEffect(() => {
    if (window.location.hash) {
      // A link to a section (/#try-on, /#auria) must land on it. The homepage builds pinned scroll scenes
      // after the first paint, which moves sections down, so the jump is repeated while the layout settles,
      // and stops the moment the visitor scrolls on their own.
      const id = decodeURIComponent(window.location.hash.slice(1));
      let stopped = false;
      const stop = () => { stopped = true; };
      const jump = () => { if (stopped) return; const target = document.getElementById(id); if (target) target.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior }); };
      const timers = [0, 120, 400, 900, 1600].map((delay) => window.setTimeout(jump, delay));
      window.addEventListener("wheel", stop, { passive: true, once: true });
      window.addEventListener("touchstart", stop, { passive: true, once: true });
      window.addEventListener("keydown", stop, { once: true });
      return () => { timers.forEach((timer) => window.clearTimeout(timer)); window.removeEventListener("wheel", stop); window.removeEventListener("touchstart", stop); window.removeEventListener("keydown", stop); };
    }
    const top = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    top();
    // Pins and smooth scroll from the page we left are torn down a frame or two later; settle after them.
    const a = requestAnimationFrame(() => { top(); b = requestAnimationFrame(top); });
    let b = 0;
    const late = window.setTimeout(top, 120);
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); window.clearTimeout(late); };
  }, [pathname, hashKey]);
  return null;
}
