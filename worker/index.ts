interface Fetcher {
  fetch: (input: Request) => Promise<Response>;
}

interface Env {
  ASSETS: Fetcher;
  // Service binding to the license Worker (rgbmatrixfx-license, or rgbmatrixfx-license-staging on staging).
  LICENSE?: Fetcher;
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

// The site is a static export. /software and /rgbmatrixfx are pages.
// Files under /software/ (screenshots, the social image) are assets.
// /api/checkout* (the Buy Pro popup) and /api/donate* (the Donate popup) are forwarded
// and /api/effects* (Effects page catalog, previews, checkout) are forwarded
// to the license Worker, so the browser only ever talks to this origin.
const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const checkout = url.pathname === "/api/checkout" || url.pathname.startsWith("/api/checkout/");
    const donate = url.pathname === "/api/donate" || url.pathname.startsWith("/api/donate/");
    const effects = url.pathname === "/api/effects" || url.pathname.startsWith("/api/effects/");
    // RGBMatrixFX 2.0 Store: /api/rgbmatrixfx/store/* -> license Worker /api/store/* (catalog, checkout, signed pack links)
    const store = url.pathname.startsWith("/api/rgbmatrixfx/store/");
    if (store) {
      if (!env.LICENSE) return json({ error: "The store isn't available right now. Please try again later.", code: "not_configured" }, 503);
      const target = new URL("/api/store/" + url.pathname.slice("/api/rgbmatrixfx/store/".length) + url.search, "https://license.internal");
      return env.LICENSE.fetch(new Request(target, new Request(request, { redirect: "manual" })));
    }
    if (checkout || donate || effects) {
      if (!env.LICENSE) {
        const what = donate ? "Donations aren't" : "Checkout isn't";
        return json({ error: `${what} available right now. Please try again later.`, code: "not_configured" }, 503);
      }
      const target = new URL(url.pathname + url.search, "https://license.internal");
      return env.LICENSE.fetch(new Request(target, request));
    }
    // Old /effects page lives in the Store now. Keep bookmarks and search results working.
    // Do not redirect /effects/* (preview GIFs, .rfxpro files) or /api/effects*.
    if (url.pathname === "/effects" || url.pathname === "/effects/") {
      return Response.redirect(new URL("/store#effects", url), 301);
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "not found" }, 404);
    return env.ASSETS.fetch(request);
  },
};

export default worker;
