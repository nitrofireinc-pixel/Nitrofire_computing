"use client";

// RGBMatrixFX 2.0 Store page: Themes (included with Pro) and one-time extras. The catalog comes from the license Worker
// (/api/rgbmatrixfx/store/catalog.json); the extra is bought with the buyer's Pro license key and Square.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, LoaderCircle, Snowflake, Sparkles, Palette, X, Ghost, Orbit } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CardSkeleton, ErrorNote } from "@/components/square-card";
import { api, cardStyle, loadSquare, SDK, type SquareCard, type SquareEnv } from "@/lib/square";
import { cn } from "cn";

type Item = {
  id: string;
  type: "theme" | "feature";
  name: string;
  description: string;
  included_with_pro: boolean;
  image?: string;
  price: { amount: string; label: string };
};
type Session = { id: string; token: string; appId: string; locationId: string; env: SquareEnv; amount: number };
type Done = { name: string; amount: number; test: boolean; already?: boolean };

const BASE = "/api/rgbmatrixfx/store";
const usd = (c: number) => `$${(c / 100).toFixed(2)}`;

// Original CSS art per Theme (no photos, so nothing to license).
const art: Record<string, { bg: string; Icon: typeof Snowflake }> = {
  snowfall: { bg: "linear-gradient(135deg,#0b2545 0%,#13315c 45%,#8da9c4 100%)", Icon: Snowflake },
  halloween: { bg: "linear-gradient(135deg,#1a0b2e 0%,#3d1a6b 50%,#ff7200 130%)", Icon: Ghost },
  nebula: { bg: "linear-gradient(135deg,#0a1128 0%,#4b2a7b 55%,#1fb5a8 120%)", Icon: Orbit },
};

function ThemeCard({ t }: { t: Item }) {
  const a = art[t.id] ?? art.nebula;
  // Real preview when the catalog has one (same-origin path so it loads on previews too); CSS art otherwise.
  const img = t.image ? new URL(t.image, "https://x").pathname : "";
  return (
    <article id={`theme-${t.id}`} className="flex scroll-mt-24 flex-col rounded-xl border border-border bg-card/80 p-4">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={img}
          alt={`${t.name} Theme preview`}
          width={960}
          height={540}
          loading="lazy"
          decoding="async"
          className="aspect-[16/9] w-full rounded-lg bg-[#0a0a0d] object-cover"
        />
      ) : (
        <div
          className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-lg"
          style={{ background: a.bg }}
          role="img"
          aria-label={`${t.name} Theme artwork`}
        >
          <a.Icon className="size-12 text-white/80" aria-hidden />
        </div>
      )}
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="text-xl font-semibold">{t.name}</h3>
        <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">Included with Pro</span>
      </div>
      <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{t.description}</p>
    </article>
  );
}

function ExtraCard({ f, onBuy }: { f: Item; onBuy: (f: Item) => void }) {
  const cents = Math.round(Number(f.price.amount) * 100);
  const live = cents > 0;
  return (
    <article id={f.id} className="flex scroll-mt-24 flex-col rounded-xl border border-border bg-card/80 p-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Palette className="size-7" aria-hidden />
      </div>
      <div className="mt-4 flex-1 sm:mt-0">
        <h3 className="text-xl font-semibold">{f.name}</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{f.description}</p>
        <p className="mt-2 font-mono text-sm font-semibold">{f.price.label}</p>
      </div>
      <button
        type="button"
        disabled={!live}
        onClick={() => onBuy(f)}
        aria-haspopup="dialog"
        className={cn(buttonVariants({ variant: live ? "default" : "outline" }), "mt-4 w-full sm:mt-0 sm:w-auto sm:px-8")}
      >
        {live ? `Buy — ${usd(cents)}` : "Coming soon"}
      </button>
    </article>
  );
}

export function RgbStore() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [buying, setBuying] = useState<Item | null>(null);

  useEffect(() => {
    let off = false;
    fetch(`${BASE}/catalog.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { items: Item[] }) => !off && setItems(d.items))
      .catch(() => !off && setFailed(true));
    return () => {
      off = true;
    };
  }, []);

  const themes = items?.filter((i) => i.type === "theme") ?? [];
  const extras = items?.filter((i) => i.type === "feature") ?? [];

  return (
    <>
      <section aria-labelledby="themes-h" className="mt-12">
        <h2 id="themes-h" className="text-2xl font-semibold tracking-tight">Themes</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Every official Theme is included with{" "}
          <Link href="/rgbmatrixfx" className="text-foreground underline underline-offset-4">RGBMatrixFX Pro</Link>. No extra cost.
          Without Pro, try any Theme free for 5 minutes in the app.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items
            ? themes.map((t) => <ThemeCard key={t.id} t={t} />)
            : !failed && [0, 1, 2].map((i) => <div key={i} aria-hidden className="h-64 animate-pulse rounded-xl border border-border bg-card/80" />)}
        </div>
      </section>

      <section aria-labelledby="extras-h" className="mt-14">
        <h2 id="extras-h" className="text-2xl font-semibold tracking-tight">Extras</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          One-time purchases that add to your Pro license. You keep them, and they work on every PC you use your key on.
        </p>
        <div className="mt-6 grid gap-5">
          {extras.map((f) => <ExtraCard key={f.id} f={f} onBuy={setBuying} />)}
        </div>
      </section>

      {failed && !items && (
        <p role="alert" className="mt-10 text-sm text-muted-foreground">The store couldn&apos;t load. Please refresh the page.</p>
      )}
      <Checkout key={buying?.id ?? ""} item={buying} onClose={() => setBuying(null)} />
    </>
  );
}

type Step = "key" | "card" | "done";

function Checkout({ item, onClose }: { item: Item | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const card = useRef<SquareCard | null>(null);
  const busyRef = useRef(false);
  const [step, setStep] = useState<Step>("key");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cardReady, setCardReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  const setBusyBoth = (v: boolean) => {
    busyRef.current = v;
    setBusy(v);
  };

  useEffect(() => {
    if (item) dialogRef.current?.showModal();
  }, [item]);

  const close = useCallback(() => {
    if (!busyRef.current) dialogRef.current?.close();
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onCancel = (e: Event) => {
      if (busyRef.current) e.preventDefault();
    };
    const onClosed = () => onClose();
    d.addEventListener("cancel", onCancel);
    d.addEventListener("close", onClosed);
    return () => {
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("close", onClosed);
    };
  }, [onClose]);

  useEffect(() => {
    if (step !== "card" || !session || !cardRef.current) return;
    let cancelled = false;
    setCardReady(false);
    (async () => {
      try {
        await loadSquare(SDK[session.env]);
        if (cancelled || !window.Square) return;
        const c = await window.Square.payments(session.appId, session.locationId).card({ style: cardStyle });
        if (cancelled) {
          void c.destroy();
          return;
        }
        await c.attach(cardRef.current!);
        card.current = c;
        setCardReady(true);
      } catch {
        if (!cancelled) setError("The card form couldn't load. Please refresh the page and try again.");
      }
    })();
    return () => {
      cancelled = true;
      const c = card.current;
      card.current = null;
      if (c) void c.destroy();
    };
  }, [step, session]);

  async function submitKey(e: React.FormEvent) {
    e.preventDefault();
    if (!item || busyRef.current) return;
    const k = key.replace(/\s+/g, "");
    if (!k.startsWith("RFXP1.")) {
      setError("Paste your whole RGBMatrixFX Pro license key. It starts with RFXP1.");
      return;
    }
    setError("");
    setBusyBoth(true);
    try {
      setSession(await api<Session>(`${BASE}/checkout`, { feature: item.id, license: k }));
      setStep("card");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyBoth(false);
    }
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (busyRef.current || !card.current || !session) return;
    setBusyBoth(true);
    setError("");
    try {
      const t = await card.current.tokenize({
        amount: (session.amount / 100).toFixed(2),
        currencyCode: "USD",
        intent: "CHARGE",
        customerInitiated: true,
        sellerKeyedIn: false,
        billingContact: {},
      });
      if (t.status !== "OK" || !t.token) {
        const msg = t.errors?.[0]?.message;
        throw new Error(msg ? `${msg}.`.replace(/\.\.$/, ".") : "Please check your card details.");
      }
      setDone(await api<Done>(`${BASE}/checkout/${session.id}/pay`, { token: session.token, source_id: t.token }));
      setStep("done");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyBoth(false);
    }
  }

  const sandbox = session ? session.env !== "production" : !!done?.test;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="store-checkout-title"
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-card p-0 text-card-foreground shadow-2xl ring-1 ring-border backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {item && (
        <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="store-checkout-title" className="text-lg font-semibold">{step === "done" ? "Unlocked" : item.name}</h2>
              {step !== "done" && <p className="mt-1 text-sm text-muted-foreground">{item.price.label}</p>}
            </div>
            <button type="button" onClick={close} disabled={busy} aria-label="Close"
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "-mt-1 -mr-2")}>
              <X />
            </button>
          </div>

          {sandbox && (
            <p className="mt-3 inline-block rounded-md bg-secondary px-2 py-1 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
              Sandbox test mode
            </p>
          )}

          {step === "key" && (
            <form onSubmit={submitKey} noValidate className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="store-key">Your RGBMatrixFX Pro license key</Label>
                <textarea
                  id="store-key"
                  rows={4}
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="RFXP1.…"
                  aria-invalid={!!error}
                  className="w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-2 font-mono text-xs break-all outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/30 aria-invalid:border-destructive"
                />
                <p className="text-xs text-muted-foreground">
                  The key from your Pro purchase email. This unlock is added to that key. Need Pro first?{" "}
                  <Link href="/rgbmatrixfx" className="text-primary hover:underline">Get Pro</Link>.
                </p>
              </div>
              <ErrorNote message={error} />
              <button type="submit" disabled={busy} className={cn(buttonVariants({ size: "lg" }), "h-10 w-full")}>
                {busy ? <LoaderCircle className="animate-spin" aria-hidden /> : null}
                {busy ? "One moment…" : "Continue"}
              </button>
            </form>
          )}

          {step === "card" && session && (
            <form onSubmit={pay} className="mt-6 space-y-4" aria-busy={busy}>
              <div role="group" aria-labelledby="store-card-label" className="space-y-2">
                <p id="store-card-label" className="text-sm leading-none font-medium">Card details</p>
                <div className="relative min-h-[142px]">
                  <div ref={cardRef} className={cn("transition-opacity duration-300", cardReady ? "opacity-100" : "opacity-0")} />
                  {!cardReady && !error && <CardSkeleton />}
                </div>
              </div>
              <ErrorNote message={error} />
              <button type="submit" disabled={busy || !cardReady} className={cn(buttonVariants({ size: "lg" }), "h-10 w-full")}>
                {busy ? <LoaderCircle className="animate-spin" aria-hidden /> : null}
                {busy ? "Processing…" : `Pay ${usd(session.amount)}`}
              </button>
              <p className="text-center text-xs text-muted-foreground">One-time purchase of {usd(session.amount)} USD.</p>
            </form>
          )}

          {step === "done" && done && (
            <div className="mt-5 space-y-4" role="status">
              <p className="flex items-start gap-2 text-sm leading-6">
                <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                <span>{done.name} is now part of your Pro license.</span>
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                Open RGBMatrixFX Pro and it&apos;s ready to use. There&apos;s nothing to download or enter.
              </p>
              <button type="button" onClick={close} className={cn(buttonVariants({ size: "lg" }), "h-10 w-full")}>
                <Sparkles aria-hidden /> Done
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
