"use client";
/* eslint-disable @next/next/no-img-element -- one small editorial image in the menu panel. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { topCategories } from "@/config/catalogue";
import { sampleCollections } from "@/data/demo/catalogue";

/* Design Vault in the header opens a panel: categories, collections and services in one place, the way large
   jewellery houses organise their menus. Hover opens it on a mouse; the small arrow button opens it from the
   keyboard or on touch. Escape, a click outside, or moving to another page closes it. */
export function VaultMenu({ current }: { current: boolean }) {
  const pathname = usePathname();
  // Open state is tied to the page it was opened on, so moving to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean | ((value: boolean) => boolean)) => setOpenOn((prev) => ((typeof next === "function" ? next(prev === pathname) : next) ? pathname : null));
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null), toggle = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpenOn(null); toggle.current?.focus(); } };
    const onDown = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpenOn(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const hover = (event: React.PointerEvent, next: boolean) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), next ? 120 : 220);
  };
  const close = () => setOpen(false);

  return <div className="vault-menu" ref={root} onPointerEnter={(event) => hover(event, true)} onPointerLeave={(event) => hover(event, false)}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
    <Link href="/designs" prefetch={false} aria-current={current ? "page" : undefined}>Design Vault</Link>
    <button ref={toggle} type="button" className="vault-menu__toggle" aria-expanded={open} aria-controls={panelId} aria-label="Show Design Vault menu" onClick={() => setOpen((value) => !value)}>
      <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
    </button>
    <div id={panelId} className="vault-menu__panel" hidden={!open}>
      <div className="vault-menu__inner">
        <nav aria-label="Jewellery categories" className="vault-menu__col">
          <p className="vault-menu__title">Jewellery</p>
          {topCategories.map((category) => <Link key={category.slug} href={`/designs?category=${category.slug}`} prefetch={false} onClick={close}>{category.label}</Link>)}
          <Link className="vault-menu__all" href="/designs" prefetch={false} onClick={close}>All designs</Link>
        </nav>
        <nav aria-label="Collections" className="vault-menu__col">
          <p className="vault-menu__title">Collections</p>
          {sampleCollections.map((collection) => <Link key={collection.slug} href={`/collections/${collection.slug}`} prefetch={false} onClick={close}>{collection.title}</Link>)}
        </nav>
        <div className="vault-menu__col">
          <p className="vault-menu__title">Services</p>
          <Link href="/gold-rates" prefetch={false} onClick={close}>Gold rates today</Link>
          <Link href="/#try-on" prefetch={false} onClick={close}>See it on</Link>
          <button type="button" data-service="visit" onClick={close}>Plan a private visit</button>
          <button type="button" data-service="enquiry" onClick={close}>Ask about a design</button>
        </div>
        <Link className="vault-menu__feature" href="/collections/the-bridal-edit" prefetch={false} onClick={close}>
          <img src="/images/editorial/bridal-set.webp" alt="" loading="lazy" />
          <span>The Bridal Edit<small>Ceremonial sets for the big day</small></span>
        </Link>
      </div>
    </div>
  </div>;
}
