# MD Plastics: independent website review deck and audit walkthrough

Two browser-based 16:9 experiences for the 30-minute call with MD Plastics on Fri 18 Dec 2026, 10:00 AM Ohio time.

1. **The review deck** has 13 slides, plus one extra step on slide 6. It covers their business, strengths, evidence-backed findings, the buyer journey, priorities, the concept homepage, and questions. It contains **no pricing and no company branding**: only "Mehedi Hassan · Independent SEO Consultant".
   - A plasticating unit drawing carries through the deck and changes shape from slide to slide.
   - Screenshots of the live site turn into the findings.
   - The concept homepage opens inside the deck (**D**), and you return to the same spot.
2. **The independent audit walkthrough** (`MD-Plastics-Independent-Audit-Proposal.html`) takes about 2–3 minutes in 11 steps:
   - The four research streams fan out from one report.
   - Each stream is tagged Public, or with the first-party data it needs.
   - The sheets become findings-register rows (Verified / Needs your data / Hypothesis), then illustrative report pages.
   - Next come what the audit needs from MD Plastics and the full scope of 19 deliverables.
   - The report then turns over for a two-press price reveal: "USD $650 · One-time independent website audit · No ongoing commitment."

Both work offline. Neither depends on mdplastics.com or any other online service.

## Launch (meeting day)

1. In Chrome or Edge, open **`dist/MD-Plastics-Presentation.html`**. Keep these files in the same `dist/` folder:
   - `MD-Plastics-Independent-Audit-Proposal.html`: the **A** key opens it inside the deck.
   - `md-plastics-homepage-standalone.html`: the **D** key opens it inside the deck.
   - `private/MD-Plastics-PRIVATE-presenter.html`: the **P** key opens it.
2. Press **P** to open the private presenter view in a second window. Keep it on your own screen.
3. Drag the deck window to the screen you'll share and press **F** for fullscreen.
4. In Google Meet, choose **Present → A tab** or **A window**, and pick the deck only. The concept and the audit walkthrough open inside that same tab, so you never re-share. Don't share your entire screen while the presenter view or playbook is visible.
5. Rehearse once:
   - Click through slides 1→13.
   - On slide 12, press **D**, then Back.
   - Press **A**, step to the end, then press Esc.
   - Press Home to reset.

**Meeting sequence:** slides 1–3 (discovery) → 4–11 (findings and discussion) → 12 (press D for the concept, then A for the audit walkthrough) → price reveal → "Questions & next steps" returns you to slide 13.

The walkthrough also opens on its own: double-click `MD-Plastics-Independent-Audit-Proposal.html`.

**Fallbacks if the browser misbehaves:**
- `dist/MD-Plastics-Presentation.pdf`: 14 pages.
- `dist/MD-Plastics-Independent-Audit-Proposal.pdf`: 12 pages. The price is on the last two.

To run from source, serve the repository root and open `/md-plastics-presentation/index.html`. For example, run `python3 -m http.server` from the repo root.

## Controls

### Deck

| Key | Action |
|---|---|
| → · Space · PgDn | Next (slide 6 reveals a second step first) |
| ← · PgUp | Previous |
| Home / End | First / last slide |
| 1–13, then Enter | Jump to a slide |
| O | Overview grid (click a slide to jump) |
| D | Open / close the concept website (Esc or **← Back to presentation** also closes it) |
| A | Open / close the audit walkthrough |
| R | Replay the current slide's animation |
| F | Fullscreen |
| B | Black screen (any key returns) |
| P | Presenter view (private notes, timer, current + next preview, objections) |
| ? | Shortcut help |

### Inside the audit walkthrough

- The arrows and Space step through it.
- On the price step, the first press turns the report over and the second reveals the amount. Going back hides it again.
- **Questions & next steps**, Esc or A returns to the deck. "Questions & next steps" lands on slide 13.
- Reopening keeps your position.

The control bar appears when you move the mouse and hides after 2.6 s.

**Presenter view.** The arrow keys, Space, D and A work there too. When the walkthrough is open, the presenter view shows its step notes and previews. Inside the concept site, keyboard input goes to the site, so use the Back button, or press D in the presenter view.

## Files

| Path | What | In git |
|---|---|---|
| `index.html`, `proposal.html`, `assets/` | Source: deck and walkthrough HTML, `deck.css`, `deck.js`, `proposal.css`, `proposal.js`, fonts, product photos, evidence screenshots | yes |
| `dist/MD-Plastics-Presentation.html` | Offline single-file deck (no pricing) | yes |
| `dist/MD-Plastics-Independent-Audit-Proposal.html` | Offline single-file audit walkthrough | yes |
| `dist/*.pdf` | Static fallbacks: deck 14 pages, walkthrough 12 pages | yes |
| `dist/md-plastics-homepage-standalone.html` | Concept homepage opened by D (unchanged copy) | yes |
| `private/`, `dist/private/` | Presenter notes, meeting playbook PDF, discovery checklist PDF | **no**: ignored by git, because this repository is public |
| `screenshots/`, `screenshots/proposal/` | Every slide and walkthrough step at 3840×2160 | yes |
| `qa/QA-REPORT.md` | Test results | yes |
| `tools/` | `build.py` (single files), `pdf.cjs` (PDFs), `shoot.cjs` (screenshots), `journeys.cjs` (38 functional checks) | yes |

Rebuild after any edit:

```bash
python3 tools/build.py
```

```bash
node tools/pdf.cjs http://localhost:8000/md-plastics-presentation/index.html "$PWD"
```

## Design decisions

- **One object carries the story.** The plasticating unit appears assembled on the title slide and shows heater bands as agenda markers. It then separates into the five product families and later becomes a cutaway with the melt front moving through the buyer journey. On the finding slides, browser frames of the live site carry the morph instead.
- **The walkthrough builds one report.** In the walkthrough, a single report cover and four sheets carry the morph. They fan out into streams, become register rows, become report pages, and stack back into the report, which turns over to reveal the price. The same type, colors and motion timing as the deck keep the two feeling like one piece.
- **The price is separate and comes last.** The deck establishes the evidence and trust. The price appears only after the full scope has been shown, and both reveal steps are advanced manually. There are no tiers, discounts or monthly figures. If asked early, the private notes say to answer directly.
- **Honesty about data.** Every stream and deliverable names what it needs. Access-dependent analysis is done only where the data is shared, and is otherwise reported as a labeled hypothesis. Report previews are marked "Illustrative layout".
- **Evidence, not adjectives.** Each finding shows the real page with the exact passage highlighted. A fine-print line gives the date and the method.
- **Strengths come before issues.** A slide states that we see no case for a rebuild.
- **The concept is introduced as an exploration.** On slide 12, the screenshot of the current homepage morphs into the concept, which then zooms into the live demo.
- **Numbers are qualified.** The figures are sitemap entries, not indexed pages, and the speed results come from one homepage lab test. Crawl counts from different scopes are never combined. Rankings, traffic and leads aren't claimed.
