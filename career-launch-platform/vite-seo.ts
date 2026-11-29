/**
 * SEO / AEO / GEO — everything search engines and AI assistants read.
 *
 * Runs when the site is built (npm run build) and fills these in from
 * src/config/platformConfig.ts, so prices and FAQs are never typed twice:
 *
 *   index.html   <!--seo:head-->      canonical link, share image, structured data (JSON-LD)
 *                <!--seo:noscript-->  a plain-text version of the page for crawlers that do not run JavaScript
 *   dist/sitemap.xml                  the list of pages for search engines
 *   dist/llms.txt                     a short plain-text summary for AI assistants
 *
 * (public/robots.txt and public/og.jpg are ordinary files — edit or replace them directly.)
 *
 * If the site moves to another address, change SITE_URL below and the Sitemap line in public/robots.txt.
 */
import type { Plugin } from "vite";
import { BRAND_CONFIG, FAQS, PRICING, PROGRAMMES_CONFIG, usd } from "./src/config/platformConfig";

const SITE_URL = "https://praxis.birthdaymessaging.io";
const OPERATOR = "BirthdayMessaging";
const SUPPORT_EMAIL = "support@birthdaymessaging.io";
const SHARE_IMAGE = `${SITE_URL}/og.jpg`; // 1200 x 630, shown when the link is shared

const DESCRIPTION =
  "Turn your potential into practical skills. Structured 12-month apprenticeships and 3-to-6 month professional mentorships for university and college students.";

const A = PRICING.apprenticeship;
const M6 = PRICING["mentorship-6mo"];
const M3 = PRICING["mentorship-3mo"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One monthly + one upfront price for a plan. */
const offers = (name: string, p: { monthly: number; months: number; upfront: number }) => [
  {
    "@type": "Offer",
    name: `${name} — monthly`,
    price: p.monthly.toFixed(2),
    priceCurrency: "USD",
    description: `${usd(p.monthly)} per month for ${p.months} months`,
    url: SITE_URL,
    availability: "https://schema.org/InStock",
  },
  {
    "@type": "Offer",
    name: `${name} — paid upfront`,
    price: p.upfront.toFixed(2),
    priceCurrency: "USD",
    description: `One payment of ${usd(p.upfront)} for the ${p.months}-month programme`,
    url: SITE_URL,
    availability: "https://schema.org/InStock",
  },
];

function jsonLd() {
  const org = { "@id": `${SITE_URL}/#organization` };
  const graph = [
    {
      "@type": "Organization",
      ...org,
      name: BRAND_CONFIG.name,
      legalName: OPERATOR,
      url: SITE_URL,
      logo: `${SITE_URL}/apple-touch-icon.png`,
      email: SUPPORT_EMAIL,
      description: DESCRIPTION,
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: BRAND_CONFIG.name, publisher: org },
    {
      "@type": "EducationalOccupationalProgram",
      name: "Apprenticeship Programme",
      description: PROGRAMMES_CONFIG.apprenticeship.description,
      url: `${SITE_URL}/#apprenticeship`,
      provider: org,
      educationalProgramMode: "online",
      timeToComplete: `P${A.months}M`,
      occupationalCategory: ["Software Engineering", "Human Resources"],
      offers: offers("Apprenticeship Programme", A),
    },
    {
      "@type": "EducationalOccupationalProgram",
      name: "Professional Mentorship",
      description: PROGRAMMES_CONFIG.mentorship.description,
      url: `${SITE_URL}/#mentorship`,
      provider: org,
      educationalProgramMode: "online",
      timeToComplete: `P${M3.months}M`,
      offers: [...offers("Professional Mentorship, 6 months", M6), ...offers("Professional Mentorship, 3 months", M3)],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];
  // "<" is escaped so nothing in the text can end the <script> tag early.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

const head = () => `<link rel="canonical" href="${SITE_URL}/" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:image" content="${SHARE_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(BRAND_CONFIG.name)} — ${esc(BRAND_CONFIG.heroHeadline)}" />
    <meta name="twitter:image" content="${SHARE_IMAGE}" />
    <script type="application/ld+json">${jsonLd()}</script>`;

const priceLine = (p: { monthly: number; months: number; upfront: number }) =>
  `${usd(p.monthly)} per month for ${p.months} months, or ${usd(p.upfront)} paid upfront`;

/** The page in plain HTML. Browsers that run JavaScript never show it. */
const noscript = () => `<noscript>
      <h1>${esc(BRAND_CONFIG.name)}: ${esc(BRAND_CONFIG.heroHeadline)}</h1>
      <p>${esc(BRAND_CONFIG.supportingTagline)}</p>
      <h2>Apprenticeship Programme</h2>
      <p>${esc(PROGRAMMES_CONFIG.apprenticeship.description)} Price: ${priceLine(A)}.</p>
      <h2>Professional Mentorship</h2>
      <p>${esc(PROGRAMMES_CONFIG.mentorship.description)} 6-month plan: ${priceLine(M6)}. 3-month plan: ${priceLine(M3)}.</p>
      <h2>Frequently asked questions</h2>
      ${FAQS.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join("\n      ")}
      <p>Operated by ${OPERATOR}. Contact: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.
        <a href="/legal/terms.html">Terms</a> · <a href="/legal/refunds.html">Refund Policy</a> · <a href="/legal/privacy.html">Privacy</a></p>
      <p>This site needs JavaScript to enrol or sign in.</p>
    </noscript>`;

const llmsTxt = () => `# ${BRAND_CONFIG.name}

> ${DESCRIPTION}

${BRAND_CONFIG.name} is an online training platform operated by ${OPERATOR} (United Kingdom). Students and recent graduates build practical skills in software engineering or human resources through guided projects, mentor feedback and a portfolio of work. All prices are in US dollars. Website: ${SITE_URL}

## Programmes

- **Apprenticeship Programme** (${A.months} months): ${PROGRAMMES_CONFIG.apprenticeship.description} Price: ${priceLine(A)}.
- **Professional Mentorship, 6 months**: ${PROGRAMMES_CONFIG.mentorship.description} Price: ${priceLine(M6)}.
- **Professional Mentorship, 3 months**: the same mentorship over a shorter period. Price: ${priceLine(M3)}.

## How to enrol

Choose a programme on ${SITE_URL}, fill in the enrolment form and pay through PayPal. Each application is reviewed; if a place cannot be offered, the payment is refunded in full.

## Frequently asked questions

${FAQS.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}

## Policies and contact

- [Terms and Conditions](${SITE_URL}/legal/terms.html)
- [Refund and Cancellation Policy](${SITE_URL}/legal/refunds.html)
- [Privacy Policy](${SITE_URL}/legal/privacy.html)
- Contact: ${SUPPORT_EMAIL}
`;

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>
</urlset>
`;

export function seo(): Plugin {
  return {
    name: "career-launch-seo",
    transformIndexHtml(html) {
      return html.replace("<!--seo:head-->", head()).replace("<!--seo:noscript-->", noscript());
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
      this.emitFile({ type: "asset", fileName: "llms.txt", source: llmsTxt() });
    },
  };
}
