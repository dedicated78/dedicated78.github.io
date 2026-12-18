# MD Plastics: homepage concept

This is a client-facing homepage demonstration for MD Plastics Inc. (Columbiana, Ohio). GrowwithMH prepared it. It is not the production site. The page is `noindex, nofollow`, and the forms send nothing.

## Running it in the meeting

| Option | How | When to use it |
|---|---|---|
| **Single file (recommended)** | Double-click `dist/md-plastics-homepage-standalone.html` | Offline and portable. Everything is inlined in one 1.6 MB file. |
| Local server | From this folder, run `python3 -m http.server 8765` and open http://localhost:8765 | Editing, or measuring performance with the separate assets |

Open it in Chrome or Edge for the best result. The product-photo morph uses the View Transitions API. Safari and Firefox fall back to an instant swap.

Before the meeting:
- Open the page full-screen at 100% zoom.
- Scroll slowly through the dark "melt path" section. Each scroll step is one stage.

To rebuild the single file after editing: `python3 tools/build_standalone.py`

## Files

```
index.html                  page markup (all content crawlable, no JS needed to read it)
assets/css/site.css         design system + layout
assets/js/site.js           scroll narrative, explorer, matcher, form (no dependencies, ~20 KB)
assets/img/                 MD Plastics product photos (cleaned, cropped, WebP 280/800 px) + hero render
assets/fonts/               Archivo variable (wdth+wght), IBM Plex Mono, both OFL, self-hosted
dist/                       single-file build
screenshots/                desktop (1440x900) and mobile (390x844) captures
tools/                      image processing, standalone build, QA scripts (Playwright)
```

## Homepage architecture

| # | Section | Job it does |
|---|---|---|
| 0 | **Hero** | Positions MD Plastics around *plasticating components*: H1, two CTAs by intent, and four verified spec facts. |
| 1–6 | **The melt path** (scroll narrative) | A sticky stage carries one plasticating unit through the whole story. The conceptual render wipes into a blueprint diagram, which then explodes into labeled components. From there: Prepare (rotating screw, pellets, melt), Deliver (check-ring recovery/injection cycle, shut-off nozzle), Monitor (Temp-Sense sensor and Melt-IQ HUD), Purge (purge front clears contamination) and Systems (the unit rotates into a vertical pellet-fed print head). Each stage maps to one product family and links to its products. |
| 7 | **Portfolio explorer** | All 17 products in five families. Choosing a product morphs its photo into the preview, which shows specs taken verbatim from MD Plastics product pages. Each product has *Product details* and *Request information* (which pre-fills the form). |
| 8 | **Symptom matcher** | Problem-to-product discovery for buyers who arrive with a defect, not a part number. *Ask an engineer* pre-fills the form with the symptom. |
| 9 | **Applications** | Injection molding, extrusion, large-format additive and LSR, each with the products relevant to it. |
| 10 | **Engineering** | A ledger of the five U.S. patents cited on MD Plastics' own product pages, plus three engineering principles. |
| 11 | **Enquiry** | A three-step form: request type, then process and equipment, then contact. It also lists what to have ready and gives direct phone, email and address. |
| 12 | **Technical FAQ** | Six answer-first Q&As for AEO, written from verified product facts. |

Key decisions:
- **One continuous visual narrative instead of a stack of card sections.** The hero render, the exploded view, the cutaway and the print head are the same SVG assembly, so the motion explains the process rather than decorating it.
- **No scroll hijacking.** Native scroll drives the scene. Every stage is ordinary HTML text in normal flow, and every link works without animation.
- **Progressive enhancement.**
  - Without JS, all 17 product cards, every matcher answer and every FAQ answer render as static content. This was verified.
  - With `prefers-reduced-motion`, the diagram jumps between discrete stage states, with no continuous animation.
  - The render loop runs only while the story section is on screen.
- **Zero dependencies and zero third-party requests.** Fonts are self-hosted.

## SEO implementation

- **Title** (63 chars): "Plasticating Components & Melt Monitoring Systems | MD Plastics".
- **Meta description**: 157 chars.
- **Headings**: a single H1; H2 for each stage and section; H3 for families; H4 for products.
- **JSON-LD**: an `@graph` with these nodes:
  - Organization: NAP, founder, `knowsAbout`
  - WebSite
  - WebPage
  - ItemList of all 17 product URLs
- **Product schema is deliberately left out.** There are no prices or reviews to support it, so it belongs on product pages.
- **Internal links**: 96 links point to the real `mdplastics.com/product/*` and `/category/*` URLs. Hub-and-spoke: homepage → family → product.
- **Canonical** points to `https://mdplastics.com/`.
- **`noindex, nofollow`** must be removed at launch.

Live-site issues confirmed by GrowwithMH on 18 Dec 2026 (fix in production; see the presentation for the full picture):
- Core sitemap lists 27 URLs: 19 return 200, 4 return 301 to renamed pages, 4 return 404 (three Temp-Sense variants and an Inject-EX "-copy" page). This concept links directly to the live destinations (`/category/better-melt-preparation`, `/category/better-melt-delivery`, `/product/inject-ex-thermoplastics`, `/product/melt-profiler-system`).
- The footer About link on the live site points to the staging copy `mdplastic.webflow.io/about`; production `/about` is live.
- `/product/all` shows a placeholder phone number "+1 (555) 123-4567".

## Validation results (local, Chromium headless)

| Check | Result |
|---|---|
| Lighthouse desktop | Performance 100 · Accessibility 100 · Best Practices 100 · SEO 66* |
| Lighthouse mobile (simulated 4G) | Performance 95 · Accessibility 100 · Best Practices 100 · SEO 66* |
| Core Web Vitals (lab, mobile) | FCP 1.7 s · LCP 2.6 s (hero render) · TBT 100 ms · CLS 0 |
| Page weight | 308 KB transferred on first load (product photos lazy-load) |
| SEO with noindex removed | 100 |
| Buyer-journey script (`tools/journeys.cjs`) | 24/24 pass, covering: mega menu, family tabs (incl. arrow keys), product morph, Request info → form prefill, symptom → form prefill, form validation, success state, zero network requests from the form, FAQ, mobile menu, reduced motion, no-JS |
| Console errors / horizontal overflow | None at 1440, 820 and 390 px |

\*The SEO score is 66 only because of the intentional `noindex`.

These are lab results from localhost. Real-world field data will differ once the page is hosted.

## Requires client verification before production

**Conflicting or unverified on the live site. Deliberately not stated on this page:**
1. Founding year. The live site says both "Trusted Since 1999" and "Over 45 years". The About page returns 404.
2. "Nine awarded patents". The page lists only the five patent numbers cited on product pages (7,527,493 · 8,734,146 B2 · 7,652,528 · 7,585,166 · 6,649,095). These numbers were not checked against the USPTO.
3. ISO 9001:2015 and CE certification badges.
4. The customer and OEM names Absolute Haitian, Engel, Milacron and Windsor. The partners EdeX, ORNL and DOE AMMTO.
5. Numeric performance claims on live pages: 8% / 92% purge reduction, 15–25% waste reduction, 6–7 year valve life, and others.

**Used on the page because MD Plastics publishes them. Still confirm:**
- Specifications from the product pages:
  - 14–260 mm range
  - Temp-Sense rated 700 °C / 35,000 psi
  - Printer output 10–400 lb/hr
  - Posi-Melt 3D screws 10–500 lb/hr
  - Purge temperature ranges
- Barrel bore. The live site states two maximums: 260 mm in the spec table and 250 mm in the body text.
- "Specified by several molding-machine manufacturers" (MDP NRV).
- "Exclusive North American distributor" (Barrel Blitz).
- Mike Durina named as founder.
- The industries listed: automotive, medical, electronics.
- Company name styling: "MD Plastics" vs "Md Plastics".
- Address: 1361 Wardingley Ave., Columbiana, OH 44408.

**Conceptual assets (labeled on the page):**
- The hero render was supplied as creative reference. It is captioned "Conceptual render · not a specific MD Plastics product".
- The animated cross-section is an explanatory illustration, not an engineering drawing.
- The Melt-IQ HUD trace is marked "Illustrative" and shows no values.
- The logo is a vector approximation. Replace it with the official vector file.

**Asset gaps:**
- The live "3D Printing" product image is a Mini-Shut swivel nozzle drawing. Request a photo of the printer.
- Most product photos had an "MD PLASTICS" watermark, which was removed when the images were cropped. Request the unwatermarked masters.

**Production to-dos:**
- Connect the form to a CRM or email, with spam protection.
- Add real case studies and testimonials once they are supplied.
- Remove `noindex`.
