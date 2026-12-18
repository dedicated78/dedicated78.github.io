# QA report: MD Plastics review deck and audit walkthrough

Date: 18 Dec 2026.

**Tools:** Chromium (Playwright, headless) and direct HTTP checks of the live site. No real laptop, Google Meet or GPU was available here; see "Not verified".

## Functional checks: `tools/journeys.cjs`, 38 checks

| Build | Result |
|---|---|
| Served source (`http://…/index.html`) | 38/38 pass |
| Offline single files opened from disk (`file://…/dist/MD-Plastics-Presentation.html`) | 38/38 pass, repeated runs |

What the checks cover:

- **Deck keys:** →, Space, ←, Home, End (lands on 13), number + Enter, and the slide 6 extra step forward and back.
- **Overlays:**
  - The overview opens and click-to-jump works.
  - The black screen, help and Esc work.
- **Concept site:**
  - D opens it on slide 12 and it loads inside the deck.
  - Back returns to slide 12.
  - Reopening keeps its scroll position.
- **Audit walkthrough:**
  - A opens it inside the deck, and the presenter view switches to the walkthrough notes and previews.
  - Deck keys are forwarded through to step 10 (scope).
  - On the price step, the presenter's first press turns the report over with the amount still hidden; the second press reveals it.
  - "Questions & next steps" appears only after the reveal and lands on slide 13.
  - Reopening keeps the walkthrough's position, and Esc inside the walkthrough closes it.
- **Presenter view:**
  - P opens it with the current notes.
  - Presenter → and audience → keep the two windows in sync.
- **Privacy:**
  - The audience page contains no private note text.
  - The main deck DOM, with embedded image data removed, matches none of `$650`, `USD`, `GrowwithMH`, `invoice`, `investment` or `one-time`.
- **Errors:** none in the console or on the page.

**Standalone walkthrough** (opened directly from disk, not embedded):
- The Back and "Questions & next steps" buttons stay hidden.
- The reveal is off at `#11` and on at `#11.1`; ← hides it again.
- There are no errors and no external requests.

## Branding and pricing sweep

`index.html`, `assets/js/deck.js`, `assets/css/deck.css` and `dist/MD-Plastics-Presentation.html` contain:
- 0 occurrences of "GrowwithMH" or "invoice", and no price.
- The name line "Mehedi Hassan · Independent SEO Consultant" on the title and close slides.

The walkthrough carries the same name line and no company branding. It shows only "USD $650 · One-time independent website audit · No ongoing commitment", with no tiers, discounts or monthly figures.

**Known, not changed by instruction:** the homepage concept (`md-plastics/`, copied into `dist/`) still has a footer line saying "prepared by GrowwithMH". It shows when the concept is scrolled to the bottom during the demo.

## Visual review

- Every deck slide and walkthrough step was screenshotted and inspected. The 2× copies are in `screenshots/` and `screenshots/proposal/`.
- Mid-transition frames were inspected for the walkthrough: fan-out, stream focus, sheet-to-row, row-to-page, the report turning over and the rise of the digits.
- **Fixed during review:**
  - A class name clash made the register text huge.
  - The price digits were clipped.
  - Headings overlapped the body text.
  - Register rows were cut off.
  - The fan titles were hidden by 3D depth.
  - The `hidden` attribute was overridden on the buttons.
- **Viewports:** at 1366×768, 1280×720, 1024×768 (letterboxed) and 2560×1440, the stage fits with no scrollbars.
- **Reduced motion:** with the OS setting on, all content is visible immediately.

## Performance (headless, software rendering, indicative only)

| Scenario | Result |
|---|---|
| Deck idle | about 60 fps |
| Deck slide transitions | 28–35 fps |
| Walkthrough step transitions, before the fix | 14–22 fps |
| Walkthrough step transitions, after the fix | 26–41 fps |

**The fix:**
- The walkthrough's background no longer shifts on every step; the report and sheets carry the motion.
- Large blurred shadows on the sheets were replaced with tighter ones.

All figures come from CPU-only rendering in a container. A laptop GPU should be smoother, but that isn't verified.

- **File sizes:** deck 1.4 MB, walkthrough 226 KB, concept 1.6 MB.
- **Network:** no requests to any external host from either file.

## Content and accuracy

- **Live-site figures:** re-checked against the live site on 18 Dec 2026.
  - Main sitemap: 27 URLs (19 × 200, 4 × 301, 4 × 404).
  - /feeds sitemap: 142 entries.
  - The footer About link points to `mdplastic.webflow.io`.
  - The Melt-IQ / MELTIQ, Houston and China page text is confirmed.
- **Walkthrough register rows:**
  - F-01 and F-02 are marked Verified; both are shown in the deck.
  - F-03 is marked Needs your data.
  - F-04 is marked Hypothesis.
  - Report pages and the cover are labeled "Illustrative".
- **Data-dependent analysis:** every stream names the data it depends on: Public, Search Console, real-user data, GA4, enquiry outcomes, or their confirmation. The scope slide states that access-dependent analysis is done only where the data is shared, and is otherwise reported as a labeled hypothesis.
- **Not shown:** rankings, traffic, lead counts, testimonials and competitor claims.

## Private materials

The presenter view, playbook and discovery checklist are in `private/` and `dist/private/`, and are excluded from git because the repository is public.

- The playbook covers the new sequence: D, then A on slide 12, then the price reveal, then slide 13.
- If asked early, the notes answer the price directly.
- The monthly anchor, the optional credit and the negotiation guidance appear only there.

## Not verified

- Behavior on Mehedi's own laptop and inside a live Google Meet share. Rehearse once and check that text is readable on the receiving end.
- Browsers other than Chromium. Use Chrome or Edge.
- Whether MD Plastics has changed the live pages since the 18 Dec checks.
