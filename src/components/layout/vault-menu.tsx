"use client";
/* eslint-disable @next/next/no-img-element -- one small editorial image in the menu panel. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { topCategories } from "@/config/catalogue";
import { sampleCollections } from "@/data/demo/catalogue";

type Feature = { image: string; title: string; caption: string; href?: string };
const img = (name: string) => `/images/menu/${name}.webp`;
const categoryFeature: Record<string, Omit<Feature, "href">> = {
  bridal: { image: img("bridal"), title: "Bridal", caption: "Sets, collars and layered haars" },
  rings: { image: img("rings"), title: "Rings", caption: "Floral, sculptural and signet rings" },
  bangles: { image: img("bangles"), title: "Bangles", caption: "Karas, cuffs and bangle pairs" },
  necklaces: { image: img("necklaces"), title: "Necklaces", caption: "Pendants, chains and haars" },
  earrings: { image: img("earrings"), title: "Earrings", caption: "Jhumkas, hoops and drops" },
  mens: { image: img("mens"), title: "Men’s Jewellery", caption: "Signets, karas and chains" },
};
const collectionImage: Record<string, string> = { "the-bridal-edit": img("bridal"), "modern-heirlooms": img("modern-heirlooms"), "everyday-poetry": img("everyday-poetry"), "heritage-forms": img("necklaces") };
const defaultFeature: Feature = { image: img("bridal"), title: "The Bridal Edit", caption: "Ceremonial sets for the big day", href: "/collections/the-bridal-edit" };
const services: Record<"gold" | "seeIt" | "visit" | "ask", Feature> = {
  gold: { image: img("gold-rates"), title: "Gold rates today", caption: "Live 24K and 22K rates by tola", href: "/gold-rates" },
  seeIt: { image: img("see-it-on"), title: "See it on", caption: "How each piece sits when worn", href: "/#try-on" },
  visit: { image: img("visit"), title: "Plan a private visit", caption: "See the pieces in person" },
  ask: { image: img("earrings"), title: "Ask about a design", caption: "Price, weight or a custom piece" },
};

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
  // The picture on the right follows whatever the visitor points at or tabs to in the menu.
  const [feature, setFeature] = useState<Feature>(defaultFeature);
  const show = (next: Feature) => ({ onPointerEnter: () => setFeature(next), onFocus: () => setFeature(next) });
  const preloaded = useRef(false);
  useEffect(() => {
    if (!open || preloaded.current) return;
    preloaded.current = true;
    [...Object.values(categoryFeature).map((item) => item.image), ...Object.values(collectionImage), ...Object.values(services).map((item) => item.image)].forEach((src) => { const image = new Image(); image.src = src; });
  }, [open]);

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
          {topCategories.map((category) => { const href = `/designs?category=${category.slug}`; const base = categoryFeature[category.slug]; return <Link key={category.slug} href={href} prefetch={false} onClick={close} {...(base ? show({ ...base, href }) : {})}>{category.label}</Link>; })}
          <Link className="vault-menu__all" href="/designs" prefetch={false} onClick={close} {...show({ ...defaultFeature, title: "All designs", caption: "Every design in the Vault", href: "/designs" })}>All designs</Link>
        </nav>
        <nav aria-label="Collections" className="vault-menu__col">
          <p className="vault-menu__title">Collections</p>
          {sampleCollections.map((collection) => { const href = `/collections/${collection.slug}`; return <Link key={collection.slug} href={href} prefetch={false} onClick={close} {...show({ image: collectionImage[collection.slug] ?? defaultFeature.image, title: collection.title, caption: collection.subtitle, href })}>{collection.title}</Link>; })}
        </nav>
        <div className="vault-menu__col">
          <p className="vault-menu__title">Services</p>
          <Link href="/gold-rates" prefetch={false} onClick={close} {...show(services.gold)}>Gold rates today</Link>
          <Link href="/#try-on" prefetch={false} onClick={close} {...show(services.seeIt)}>See it on</Link>
          <button type="button" data-service="visit" onClick={close} {...show(services.visit)}>Plan a private visit</button>
          <button type="button" data-service="enquiry" onClick={close} {...show(services.ask)}>Ask about a design</button>
        </div>
        {(() => {
          const body = <><img key={feature.image} src={feature.image} alt="" /><span key={feature.title}>{feature.title}<small>{feature.caption}</small></span></>;
          return feature.href
            ? <Link className="vault-menu__feature" href={feature.href} prefetch={false} onClick={close}>{body}</Link>
            : <div className="vault-menu__feature" aria-hidden="true">{body}</div>;
        })()}
      </div>
    </div>
  </div>;
}
