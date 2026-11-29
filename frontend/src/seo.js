import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const SITE = (import.meta.env.VITE_SITE_URL || "https://appbazaar-web.onrender.com").replace(/\/$/, "");
const NAME = "AppBazaar";

const PAGES = {
  "/": {
    title: "AppBazaar – Buy & Sell Apps, Templates & College Projects",
    description: "Marketplace for apps, SaaS products, templates, games, AI tools and college or mini projects. Developers and students sell, buyers ship this week.",
  },
  "/browse": {
    title: "Browse Apps, Templates & Source Code | AppBazaar",
    description: "Browse approved apps, SaaS products, templates, game source code, AI tools and student projects from independent developers and studios.",
  },
  "/projects": {
    title: "College & Mini Projects for Sale | AppBazaar",
    description: "Buy ready-made college projects and mini projects with source code, or register your own project and sell it to other students.",
  },
  "/games": {
    title: "Games & Game Source Code | AppBazaar",
    description: "Find games and game source code from indie developers, or list your own game for sale on AppBazaar.",
  },
  "/about": {
    title: "About AppBazaar",
    description: "AppBazaar is a marketplace where developers, studios and students list what they built and buyers pick it up.",
  },
  "/contact": {
    title: "Contact AppBazaar",
    description: "Questions about buying or selling on AppBazaar? Get in touch with the team.",
  },
  "/privacy": { title: "Privacy Policy | AppBazaar", description: "How AppBazaar collects, uses and protects your data." },
  "/terms": { title: "Terms and Conditions | AppBazaar", description: "The terms for buying and selling digital products on AppBazaar." },
};

const PRIVATE = ["/login", "/staff", "/fee", "/cart", "/account", "/buyer", "/seller", "/admin", "/payment/success", "/payment/cancel", "/projects/register", "/games/sell"];

function meta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute("content", content);
}

function canonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement("link"); el.setAttribute("rel", "canonical"); document.head.appendChild(el); }
  el.setAttribute("href", href);
}

function jsonLd(data) {
  let el = document.getElementById("ld-page");
  if (!data) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("script"); el.id = "ld-page"; el.type = "application/ld+json"; document.head.appendChild(el); }
  el.textContent = JSON.stringify(data);
}

export function applySeo({ title, description, path, noindex, ld }) {
  document.title = title;
  meta("name", "description", description);
  meta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
  meta("property", "og:title", title);
  meta("property", "og:description", description);
  meta("property", "og:url", SITE + path);
  meta("property", "og:site_name", NAME);
  meta("name", "twitter:title", title);
  meta("name", "twitter:description", description);
  canonical(SITE + path);
  jsonLd(ld);
}

/** Per-product SEO. Call from the Product page (before any early return). */
export function useProductSeo(p, id) {
  useEffect(() => {
    const path = `/product/${id}`;
    if (!p) {
      applySeo({ title: `Product | ${NAME}`, description: PAGES["/browse"].description, path, noindex: false });
      return;
    }
    const desc = (p.description || "").replace(/\s+/g, " ").trim();
    const description = (desc.length > 155 ? desc.slice(0, 152) + "..." : desc) || `${p.name} on ${NAME}`;
    const ld = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: desc || p.name,
      category: p.category,
      brand: p.seller ? { "@type": "Brand", name: p.seller } : undefined,
      offers: {
        "@type": "Offer",
        price: Number(p.price),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: SITE + path,
      },
    };
    if (p.reviewCount > 0 && p.rating) {
      ld.aggregateRating = { "@type": "AggregateRating", ratingValue: Number(p.rating), reviewCount: p.reviewCount };
    }
    applySeo({ title: `${p.name} – ${p.category} | ${NAME}`, description, path, noindex: false, ld });
    return () => jsonLd(null);
  }, [p, id]);
}

/** Route-level SEO. Call once from App. Product pages manage their own tags. */
export function useRouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/product/")) return;
    const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : "/";
    if (PAGES[path]) return applySeo({ ...PAGES[path], path, noindex: false });
    if (PRIVATE.includes(path)) {
      return applySeo({ title: `${NAME}`, description: PAGES["/"].description, path, noindex: true });
    }
    applySeo({ title: `Page not found | ${NAME}`, description: "This page does not exist.", path, noindex: true });
  }, [pathname]);
}
