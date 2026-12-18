# MD Plastics: independent website review deck

A browser-based 16:9 presentation for the 30-minute call with MD Plastics on Fri 18 Dec 2026, 10:00 AM Ohio time. It has 15 slides plus one extra step on slide 6. A plasticating unit drawing carries through the deck and changes shape from slide to slide. Screenshots of the live site turn into the findings. The concept homepage opens inside the deck and you return to the same spot.

Everything works offline. It doesn't depend on mdplastics.com or any other online service.

## Launch (meeting day)

1. In Chrome or Edge, open **`dist/MD-Plastics-Presentation.html`**. It's one file with all assets built in.
   - Keep `md-plastics-homepage-standalone.html` next to it. The **D** key opens that concept site.
   - Keep `private/MD-Plastics-PRIVATE-presenter.html` in `dist/private/`. The **P** key opens it.
2. Press **P** to open the private presenter view in a second window. Keep it on your own screen.
3. Drag the deck window to the screen you'll share and press **F** for fullscreen.
4. In Google Meet, choose **Present → A tab** or **A window**, and pick the deck only. Don't share your entire screen while the presenter view or playbook is visible.
5. Click through slides 1→15 once beforehand, and press **D** on slide 12 so the concept site is loaded.

If the browser misbehaves, share **`dist/MD-Plastics-Presentation.pdf`** instead. It has the same 16 pages, without animation.

To run from source instead of the single file, serve the repository root and open `/md-plastics-presentation/index.html`. For example, run `python3 -m http.server` from the repo root.

## Controls

| Key | Action |
|---|---|
| → · Space · PgDn | Next (slide 6 reveals a second step first) |
| ← · PgUp | Previous |
| Home / End | First / last slide |
| 1–15, then Enter | Jump to a slide |
| O | Overview grid (click a slide to jump) |
| D | Open / close the concept website (Esc or **← Back to presentation** also closes it) |
| R | Replay the current slide's animation |
| F | Fullscreen |
| B | Black screen (any key returns) |
| P | Presenter view (private notes, timer, current + next preview, objections) |
| ? | Shortcut help |

The control bar at the bottom appears when you move the mouse and hides after 2.6 s. A touch swipe also moves between slides.

**Presenter view.** The arrow keys, Space and D work there too. Inside the concept site, keyboard input goes to the site, so use the Back button, or press D in the presenter view.

## Files

| Path | What | In git |
|---|---|---|
| `index.html`, `assets/` | Deck source: one HTML file, `deck.css`, `deck.js`, fonts, product photos, evidence screenshots | yes |
| `dist/MD-Plastics-Presentation.html` | Offline single-file deck (client-safe) | yes |
| `dist/MD-Plastics-Presentation.pdf` | Static fallback, 16 pages | yes |
| `dist/md-plastics-homepage-standalone.html` | Concept homepage opened by D | yes |
| `private/`, `dist/private/` | Presenter notes, meeting playbook PDF, discovery checklist PDF | **no**: ignored by git, because this repository is public |
| `screenshots/` | Every slide at 3840×2160 | yes |
| `qa/QA-REPORT.md` | Test results | yes |
| `tools/` | `build.py` (single files), `pdf.cjs` (PDFs), `shoot.cjs` (screenshots), `journeys.cjs` (27 functional checks) | yes |

Rebuild after any edit:

```bash
python3 tools/build.py
```

```bash
node tools/pdf.cjs http://localhost:8000/md-plastics-presentation/index.html "$PWD"
```

## Design decisions

- **One object carries the story.** The plasticating unit appears assembled on the title slide. It shows heater bands as agenda markers, then separates into the five product families. Later it becomes a cutaway with the melt front moving through the buyer journey, and finally becomes the four roadmap phases. Finding slides move browser frames of the live site around instead; the frames carry the morph there.
- **Evidence, not adjectives.** Each finding shows the real page, with the exact passage highlighted. A fine-print line on the slide gives the date and the method.
- **Strengths come before issues.** A slide states that we see no case for a rebuild.
- **The price is on slide 2.** Mark asked for it in writing; leaving it out would look evasive. The monthly anchor, the credit and the negotiation guidance are only in the private materials.
- **The concept is introduced as an exploration.** On slide 12 the screenshot of the current homepage morphs into the concept, which then zooms into the live demo.
- **Numbers are qualified.** The figures are sitemap entries, not indexed pages, and the speed results come from one homepage lab test. Crawl counts from different scopes are never combined. Rankings, traffic and leads aren't claimed.
