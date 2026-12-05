import type { SeoServicePage, ServiceItem } from "@/types";
import { SEO_SERVICE_PAGES } from "@/lib/seo-pages";

/**
 * Computes starting prices for each SEO service page directly from live `data/services.json`
 * so admin price edits immediately propagate to service cards, header dropdown, and SEO pages.
 */
export function getDynamicServicePages(services: ServiceItem[]): SeoServicePage[] {
  const active = services.filter(
    (s) => s.isActive !== false && typeof s.priceFrom === "number" && s.priceFrom > 0
  );

  return SEO_SERVICE_PAGES.map((page) => {
    const keywordMatches = active.filter((s) =>
      page.featuredKeywords.some((kw) => s.name.toLowerCase().includes(kw))
    );

    const categoryMatches =
      page.categoryFilter === "all"
        ? active
        : active.filter((s) => s.category === page.categoryFilter);

    const pool = keywordMatches.length > 0 ? keywordMatches : categoryMatches;
    const minPrice =
      pool.length > 0
        ? Math.min(...pool.map((s) => s.priceFrom as number))
        : page.priceFrom;

    return {
      ...page,
      priceFrom: minPrice,
    };
  });
}

export function getDynamicServicePageBySlug(
  slug: string,
  services: ServiceItem[]
): SeoServicePage | undefined {
  return getDynamicServicePages(services).find((page) => page.slug === slug);
}

/**
 * Extracts HH:MM opening and closing times from settings.workHours for Schema.org JSON-LD.
 */
export function parseOpeningHours(workHours: string): {
  opens: string;
  closes: string;
} {
  const match = workHours.match(/(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})/);
  if (!match) {
    return { opens: "09:00", closes: "21:00" };
  }
  const pad = (t: string) => (t.length === 4 ? `0${t}` : t);
  return { opens: pad(match[1]), closes: pad(match[2]) };
}
