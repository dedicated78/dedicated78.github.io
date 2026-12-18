# QA report: MD Plastics review deck

Date: 18 Dec 2026. Tools: Chromium (Playwright, headless) and direct HTTP checks of the live site. No real laptop, Google Meet or GPU was available here; see "Not verified".

## Functional checks: `tools/journeys.cjs`, 27 checks

| Build | Result |
|---|---|
| Served source (`http://…/index.html`) | 27/27 pass |
| Offline single file opened from disk (`file://…/dist/MD-Plastics-Presentation.html`) | 27/27 pass, 3 consecutive runs |

The checks cover the following:

- **Keyboard:** →, Space, ←, Home, End, number + Enter, and the slide 6 fragment step forward and back.
- **Overlays:** the overview opens and its click-to-jump works; black screen, help and Esc work.
- **Concept site:** D opens it on slide 12, the site loads inside the deck, and Back returns to slide 12. Reopening keeps its scroll position (2500 → 2500 px when served; from disk the frame isn't reloaded, so it keeps its state).
- **Presenter view:** P opens it and it shows the current slide's notes. Presenter → advances the audience window, and audience → updates the presenter. Its previews use the non-interactive preview mode.
- **Privacy and errors:** the audience page contains no private note text, and there are no console or page errors.

Earlier, one check ("step reveals Houston caption") failed intermittently. It sampled opacity 400 ms into a 600 ms fade. That was a test timing issue, not a deck defect; the wait is now 1000 ms.

## Visual review

- Every slide and step was screenshotted at 1920×1080 in static mode and inspected. Final copies are at 2× in `screenshots/`.
- Mid-transition frames were inspected at 350, 900 and 2600 ms for slides 2, 3, 4, 5, 6 (both steps), 7, 10 and 12, plus the concept zoom.
- **Fixed during review:**
  - The title H1 was clipped.
  - Headings overlapped body text on slides 3, 9 and 12.
  - The family cards overflowed the stage.
  - The screw was drawn over the barrel and showed through.
  - The list items on slides 10 and 11 disappeared after animating (keyframe fill used a base opacity of 0).
  - The 27/142 count-up stopped at 0.
  - The fine print overlapped on slide 7.
  - The facts chips wrapped.
- **Viewports:** at 1366×768, 1280×720, 1024×768 (letterboxed) and 2560×1440 the stage fits, with no scrollbars.
- **Reduced motion:** with the OS setting on, all content is visible immediately and the counts show their final values.
- **Fullscreen:** F enters and exits fullscreen (`document.fullscreenElement` confirmed).

## Performance (headless, software rendering, indicative only)

| Scenario | Before | After |
|---|---|---|
| Idle on title (unit animating) | 22 fps | 60 fps |
| Idle on journey | 12 fps | 61 fps |
| Slide transitions 1→2, 2→3, 9→10 | 12–17 fps | 28–35 fps |

The fix was removing a CSS `drop-shadow` filter that forced the whole SVG to repaint every frame. It was replaced with a gradient shadow that needs no filter. These numbers come from CPU-only rendering in a container. A laptop with a GPU should be smoother, but that isn't verified.

- **File sizes:** single-file deck 1.4 MB, concept 1.6 MB, PDF 3.3 MB.
- **Network:** no requests to any external host.

## Content and accuracy

- **Live-site figures:** every number on a slide was re-checked against the live site on 18 Dec 2026.
  - Main sitemap: 27 URLs (19 × 200, 4 × 301, 4 × 404).
  - /feeds sitemap: 142 entries (97 category, 24 service, 20 blog, 1 hub).
  - The footer About link points to `mdplastic.webflow.io`.
  - Melt-IQ / MELTIQ, Houston and China page text confirmed.
- **Speed:** quoted as the supplied homepage-only lab test (93 / 100). No real-user data is claimed.
- **Not shown:** rankings, traffic, lead counts, testimonials and competitor claims. Crawl counts from different research scopes are never combined.
- **Concept labelling:** the concept is labelled as an exploration, and its conceptual imagery is disclosed on slide 12.
- **Private material:** the monthly price, the credit and the objection or negotiation guidance appear only in `private/`. That folder is excluded from git because the repository is public.

## Not verified

- Behaviour on Mehedi's own laptop and inside a live Google Meet share. Rehearse once and check that text is readable on the receiving end.
- Browsers other than Chromium. Use Chrome or Edge; Safari and Firefox should work, but they weren't tested.
- Whether MD Plastics has changed the live pages since the 18 Dec checks.
