// Runs after `vite build`. Adds every live product to dist/sitemap.xml.
// If the API is unreachable the static sitemap from public/ stays as is, so a build never fails because of this.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SITE = (process.env.VITE_SITE_URL || "https://appbazaar-web.onrender.com").replace(/\/$/, "");
const API = (process.env.VITE_API_URL || "").replace(/\/$/, "");
const OUT = "dist/sitemap.xml";

if (!API) { console.log("[sitemap] VITE_API_URL not set, keeping static sitemap"); process.exit(0); }
if (!existsSync(OUT)) { console.log("[sitemap] dist/sitemap.xml missing, skipping"); process.exit(0); }

async function load() {
  // the free backend sleeps, so allow a long first response and retry a few times
  for (let i = 1; i <= 4; i++) {
    try {
      const res = await fetch(API + "/api/products", { signal: AbortSignal.timeout(70000) });
      if (res.ok) return await res.json();
      console.log(`[sitemap] attempt ${i}: HTTP ${res.status}`);
    } catch (e) {
      console.log(`[sitemap] attempt ${i}: ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  return null;
}

const products = await load();
if (!Array.isArray(products)) { console.log("[sitemap] API unavailable, keeping static sitemap"); process.exit(0); }

const urls = products.filter((p) => p && p.id != null).map((p) => `  <url><loc>${SITE}/product/${p.id}</loc></url>`).join("\n");
const xml = readFileSync(OUT, "utf8").replace("</urlset>", urls + (urls ? "\n" : "") + "</urlset>");
writeFileSync(OUT, xml);
console.log(`[sitemap] added ${products.length} product URLs`);
