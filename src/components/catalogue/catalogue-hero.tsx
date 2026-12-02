import Link from "next/link";
import { CatalogueImage } from "./catalogue-image";
import type { CatalogueCollection, CatalogueMedia } from "@/types/catalogue";

export type VaultTile = { slug: string; label: string; count: number; image: CatalogueMedia };

/* Design Vault: a short dark intro whose job is to get people to the right designs fast, so it shows the
   categories that have designs (with a real design image each) plus a way to ask for a custom piece.
   Collection pages keep their cover image, because there the image is the collection. */
export function CatalogueHero({ media, collection, tiles = [] }: { media: CatalogueMedia; collection?: CatalogueCollection; tiles?: VaultTile[] }) {
  if (!collection) return <header id="top" data-tone="dark" className="catalogue-hero catalogue-hero--intro">
    <div className="container vault-intro">
      <nav aria-label="Breadcrumb"><Link href="/" prefetch={false}>Home</Link><span aria-hidden="true">/</span><span aria-current="page">Design Vault</span></nav>
      <div className="vault-intro__head"><h1>The Design Vault</h1><p>Bridal sets, rings and bangles in one place. Open any design to see it up close, ask the shop about it, or estimate its gold value at today&apos;s rate.</p></div>
      <ul className="vault-tiles" aria-label="Shop by category">
        {tiles.map((tile) => <li key={tile.slug}><Link href={`/designs?category=${tile.slug}`} prefetch={false} className="vault-tile"><CatalogueImage media={tile.image} sizes="52px" eager /><span>{tile.label}<small>{tile.count} {tile.count === 1 ? "design" : "designs"}</small></span></Link></li>)}
        <li><button type="button" className="vault-tile vault-tile--custom" data-service="enquiry"><span>Have a design in mind?<small>Ask the shop for a custom piece</small></span></button></li>
      </ul>
    </div>
  </header>;
  return <header id="top" data-tone={collection.tone !== "ivory" ? "dark" : "light"} className={`catalogue-hero catalogue-hero--${collection.tone}`}>
    <div className="container catalogue-hero__grid"><div className="catalogue-hero__copy"><nav aria-label="Breadcrumb"><Link href="/" prefetch={false}>Home</Link><span aria-hidden="true">/</span><Link href="/collections" prefetch={false}>Collections</Link><span aria-hidden="true">/</span><span aria-current="page">{collection.title}</span></nav><h1>{collection.title}</h1><p>{collection.description}</p><a href="#browse-title" className="text-link">See the designs <span aria-hidden="true">↓</span></a></div><div className="catalogue-hero__art"><div className="catalogue-hero__image"><CatalogueImage media={media} sizes="(max-width: 767px) 75vw, 36vw" eager /></div></div></div>
  </header>;
}
