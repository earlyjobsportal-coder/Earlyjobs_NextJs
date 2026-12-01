import type { MetadataRoute } from "next";

/** Shared public crawl policy: indexable pages open, app/API routes closed. */
const publicDisallow = ["/api/"];

type RobotsRule = {
  userAgent: string | string[];
  allow?: string | string[];
  disallow?: string | string[];
};

function rule(userAgent: string | string[]): RobotsRule {
  return {
    userAgent,
    allow: "/",
    disallow: publicDisallow,
  };
}

<<<<<<< HEAD
/** Shared public crawl policy: indexable pages open, app/API routes closed. */
const publicDisallow = ["/api/"];

type RobotsRule = {
  userAgent: string | string[];
  allow?: string | string[];
  disallow?: string | string[];
};

function rule(userAgent: string | string[]): RobotsRule {
  return {
    userAgent,
    allow: "/",
    disallow: publicDisallow,
  };
}

/**
 * Production robots.txt arranged for:
 * - SEO: Google / Bing / Apple classic crawlers
 * - AEO / GEO: AI *search & citation* bots (retrieval) explicitly allowed
 * - AI training bots explicitly allowed (brand + job content discoverability in models)
 *
 * Training vs retrieval are separate tokens (e.g. GPTBot ≠ OAI-SearchBot;
 * Google-Extended ≠ Googlebot / AI Overviews ranking).
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = hostname(await headers());
  const production = host === "www.earlyjobs.ai" || host === "earlyjobs.ai";

  if (!production) {
=======
/**
 * Static robots.txt — do not call headers() here.
 * Reading request headers forces a Fluid invoke on every crawler robots check.
 * Preview deployments stay closed to indexing via VERCEL_ENV.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
>>>>>>> QA
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: [
      // ——— Classic SEO crawlers ———
      rule("Googlebot"),
      rule("Googlebot-Image"),
      rule("Googlebot-News"),
      rule("Bingbot"),
      rule("DuckDuckBot"),
      rule("Applebot"),

      // ——— AEO / GEO: AI search & citation (retrieval) ———
<<<<<<< HEAD
      // OpenAI ChatGPT search / browsing
      rule("OAI-SearchBot"),
      rule("ChatGPT-User"),
      // Anthropic Claude search / fetch
      rule("Claude-SearchBot"),
      rule("Claude-User"),
      // Perplexity, You.com, etc.
=======
      rule("OAI-SearchBot"),
      rule("ChatGPT-User"),
      rule("Claude-SearchBot"),
      rule("Claude-User"),
>>>>>>> QA
      rule("PerplexityBot"),
      rule("YouBot"),
      rule("Amazonbot"),
      rule("meta-externalagent"),

<<<<<<< HEAD
      // ——— AI training / grounding product tokens ———
      // Allowed so EarlyJobs jobs & brand can appear in model knowledge.
      // Opt out later with Disallow if policy changes (does not hurt Google Search SEO).
=======
      // ——— AI training / grounding ———
>>>>>>> QA
      rule("GPTBot"),
      rule("ClaudeBot"),
      rule("Google-Extended"),
      rule("Applebot-Extended"),
      rule("CCBot"),
      rule("Bytespider"),
      rule("anthropic-ai"),
      rule("cohere-ai"),

<<<<<<< HEAD
      // ——— Default for everything else ———
=======
>>>>>>> QA
      rule("*"),
    ],
    sitemap: "https://www.earlyjobs.ai/sitemap.xml",
    host: "https://www.earlyjobs.ai",
  };
}
