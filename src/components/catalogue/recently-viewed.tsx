"use client";

import { useEffect, useState } from "react";
import type { DesignCardData } from "@/types/catalogue";
import { CatalogueImage } from "./catalogue-image";

const KEY = "rsj:recently-viewed";
const MAX = 8;
const EVENT = "rsj:recently-viewed";

const read = (): DesignCardData[] => { try { const value = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(value) ? value.filter((item) => item?.id && item?.thumbnail) : []; } catch { return []; } };

/** Remembers a design the visitor opened, on this browser only. */
export function rememberDesign(design: DesignCardData) {
  try { localStorage.setItem(KEY, JSON.stringify([design, ...read().filter((item) => item.id !== design.id)].slice(0, MAX))); window.dispatchEvent(new Event(EVENT)); } catch { /* storage unavailable: nothing to remember */ }
}

/* A quiet row of designs opened earlier, so a visitor can go back to one without searching again. */
export function RecentlyViewed({ onView }: { onView: (design: DesignCardData) => void }) {
  const [items, setItems] = useState<DesignCardData[]>([]);
  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);
  if (!items.length) return null;
  const clear = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setItems([]); };
  return <section className="recently-viewed" aria-labelledby="recent-title">
    <div className="recently-viewed__head"><h3 id="recent-title">Recently viewed</h3><button type="button" className="text-link" onClick={clear}>Clear</button></div>
    <ul>{items.map((design) => <li key={design.id}><button type="button" onClick={() => onView(design)} aria-label={`Open ${design.title}, ${design.designCode}`}><CatalogueImage media={design.thumbnail} sizes="96px" /><span>{design.title}<small>{design.designCode}</small></span></button></li>)}</ul>
  </section>;
}
