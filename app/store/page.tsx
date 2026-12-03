import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { EffectsStore } from "@/components/effects-store";
import { RgbStore } from "@/components/rgb-store";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const title = "RGBMatrixFX Store";
const description =
  "Themes, add-on effects, and extras for RGBMatrixFX Pro. Official Themes are included with Pro; extras are one-time purchases.";

export const metadata: Metadata = pageMeta("/store", title, description);

type CatalogEffect = { slug: string; name: string; description: string; price: number; free: boolean; available: boolean };

async function effectsJsonLd() {
  let list: CatalogEffect[] = [];
  try {
    const res = await fetch(`${site.url}/api/effects`);
    if (res.ok) list = ((await res.json()) as { effects: CatalogEffect[] }).effects ?? [];
  } catch {
    list = [];
  }
  list = list.filter((e) => e.available);
  if (!list.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "RGBMatrixFX Pro effects",
    url: `${site.url}/store#effects`,
    itemListElement: list.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: `${e.name} effect for RGBMatrixFX Pro`,
        description: e.description,
        image: `${site.url}/api/effects/${e.slug}/thumb`,
        brand: { "@type": "Brand", name: site.name },
        offers: {
          "@type": "Offer",
          price: e.free ? "0" : (e.price / 100).toFixed(2),
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${site.url}/store#effects`,
        },
      },
    })),
  };
}

export default async function StorePage() {
  const jsonLd = await effectsJsonLd();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {jsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      ) : null}
      <p className="font-mono text-xs tracking-[0.22em] text-primary uppercase">Store</p>
      <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Themes, effects, and extras for RGBMatrixFX Pro.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
        Official Themes are included with Pro and pair original wallpapers with matching lighting. Add-on effects load
        into Pro. Extras are one-time purchases that stay on your license.
      </p>

      <RgbStore />

      <section id="effects" aria-labelledby="effects-h" className="mt-14 scroll-mt-24">
        <h2 id="effects-h" className="text-2xl font-semibold tracking-tight">
          Effects
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Add-on lighting effects you load into RGBMatrixFX Pro. Works with Razer keyboards on Linux.
        </p>
        <div className="mt-6 flex max-w-2xl items-start gap-3 rounded-xl border border-brand-blue/40 bg-brand-blue/10 p-4 text-sm leading-6">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden="true" />
          <p>
            These effects require{" "}
            <Link href="/rgbmatrixfx" className="font-medium text-foreground underline underline-offset-4">
              RGBMatrixFX Pro
            </Link>
            . They will not load in the free app.
          </p>
        </div>
        <EffectsStore />
      </section>
    </div>
  );
}
