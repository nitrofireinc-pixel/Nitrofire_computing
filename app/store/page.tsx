import type { Metadata } from "next";
import Link from "next/link";
import { RgbStore } from "@/components/rgb-store";
import { site } from "@/lib/site";

const title = "RGBMatrixFX Store";
const description = "Themes and extras for RGBMatrixFX Pro. Official Themes are included with Pro; extras are one-time purchases.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${site.url}/store` },
  openGraph: { title: `${title} · ${site.name}`, description, url: `${site.url}/store` },
};

export default function StorePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="font-mono text-xs tracking-[0.22em] text-primary uppercase">Store</p>
      <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Themes and extras for RGBMatrixFX Pro.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
        A Theme pairs original wallpapers with matching keyboard and mouse lighting. Browse and apply them from the Store inside the app.
        Looking for add-on effects? See{" "}
        <Link href="/effects" className="text-foreground underline underline-offset-4">Effects</Link>.
      </p>
      <RgbStore />
    </div>
  );
}
