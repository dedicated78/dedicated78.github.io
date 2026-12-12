# Episode 08: visual QA findings and corrections

**Depth layering:** used from the start, applying the Episode 07 lessons. Flat elements sit in explicit layers inside the 3D world:
- floor props: z 0
- characters: z 45
- plant and labels: z 50

Cards are real 3D planes, so sorting stays stable while they tilt. Kickers and captions are drawn in screen space on top.

## Pass 1: composition (still frames from every scene, before the final render)
| Time | Finding | Correction |
|---|---|---|
| 33.4–35.2 | Plant close-up: the "PROFILE COUNSELING" sign was clipped at the top-right. The Maps Assistant was cut in half by the frame edge. | The sign fades out for the close-up. The camera was re-aimed (230, 1180, ×1.25) so the assistant is fully in frame and the profile fully out. The plant was enlarged (130 px). |
| 63.4–65.0 | "SORRY, LINDA!" push-in cut the Business Profile at the right edge. | Push-in re-aimed (530, 960, ×1.1), so all three characters stay fully in frame. |
| 21.9–31.4 | Evidence cards and their labels were too small to read comfortably. | Shown at full size in a row with 60 px side margins. |
| 62.2–65.0 | The waiting skeleton and clock were too small. | Enlarged to 280 px. |

## Pass 2: animation (10 fps strips, at least half speed)
Checked:
- the wake-up (3.3–5.7)
- the jump and surprise (4.9–11.5)
- pointing at the evidence (21.7–29)
- the counseling and plant beat (31–36)
- the weekly check-in (51–58)
- "SORRY, LINDA!" (62–65.2)

**Result:**
- **Limbs:** the profile's stick limbs unfold smoothly from fixed shoulder and hip points. There are no detached limbs or elbow snaps, and the right arm is used for the right-hand side.
- **Landing:** the dormant card lands smoothly, with its contact shadow growing in.
- **Owner:** gestures are approved patterns only:
  - palm-up question
  - hand to chest
  - open hands at chest height
  - lowered shoulders for embarrassment
  - clasped hands for hope

  The elbows stay under the hands, and there are no handheld props or phones.

| Time | Finding | Correction |
|---|---|---|
| 63.4–63.7 | As the camera pushed in, Linda's fading card was briefly cut by the top edge of the frame. | The card now clears before the push-in reaches it (fade 0.26 s, starting 0.32 s earlier). Verified at 10 fps: no clipping. |

## Pass 3: full timeline (2 fps across all 72 s, plus every scene boundary)
| Time | Finding | Correction |
|---|---|---|
| 40.2–40.5 | At the set-to-lesson cut, the fading "NOT RELATIONSHIP COUNSELING" kicker overlapped the "SET IT UP." header for a few frames. | The header now appears 0.2 s after the cut, once the kicker has cleared. The empty beat is now about 0.1 s, and frames 40.1–40.6 were checked at 10 fps. |

Checked and clean:
- No card, notification, label, calendar, website preview or Linda card leaves the frame during normal display.
- Off-frame entrances are intentional.
- No caption covers a face or important information. Captions sit at y 1404–1560 and every card sits above y 1300.
- No accidental intersections between limbs, cards and the tile.
- No abrupt layer flips and no unintended blank frames.
- Crossfades into and out of the lesson and the outro have no gaps.

## Pass 4: final playback and technical verification
**File:**
- 1080x1920, 30 fps, 2160 frames, 72.000 s.
- H.264 High yuv420p, AAC LC 48 kHz.
- 0 decode errors, no black frames, no freezes.

**Audio:**
- −14.3 LUFS integrated, −1.8 dBFS peak. No clipping.
- Planned silence only after "SORRY, LINDA!" (64.6–66.4) before the narrator's close.

**Dialogue:**
- All 17 lines are in the mandatory order, with no word edited or sped up.
- All four roles use the same series voice ("Jack John"), told apart by delivery and pitch. This is the same voice-casting setup as Episodes 06–07.

**Subtitles:**
- Word-synced, with speaker tags OWNER / BUSINESS PROFILE / MAPS ASSISTANT / GROWWITHMH.
- Hidden on the end card.

**Branding:**
- Series palette, studio, kickers, captions, and the established end card with the series logo file.

**Limit of this QA:** I can't play video in real time. Timing and motion were verified frame by frame, and audio by measurement, so please give the episode one normal-speed playback with sound.

## Post-delivery fix: Business Profile stick arm clipped (reported from ~50 s)

- **Defect (confirmed):** the profile's left stick arm, the one on the viewer's left, was cut at a vertical line, world x ≈ 684. The clip line was the left edge of the character's container. Wide poses lost the arm (open, cheer, point). Only a short stub stayed visible, so the limb looked like it pointed backward. Seen from ~50 s to 65 s (53.6, 58.6 and 61.0 s). The same wide poses before 50 s rendered correctly (checked at 4.6, 8.0 and 22.4 s in the old render).
- **Cause:** Chrome clipped SVG drawing that spilled to the left of its positioned container inside the 3D world layer. Overflow there is not reliable.
- **Fix:** in `ProfileChar.tsx`, `PAD` and `profileBox()` make the container span the full padded drawing canvas, and the SVG viewBox is padded to match. Nothing is drawn at negative coordinates any more. Set8 positions the profile with `profileBox()`; its shadow and stale badge are offset by `PAD`. The character design and poses are unchanged.
- **Verification:**
  - Full re-render: 2160 frames, 72.000 s, H.264/AAC, 0 decode errors, 0 black or frozen segments.
  - Loudness −14.3 LUFS, peak −1.8 dBFS. Audio is bit-identical to the earlier render.
  - Profile-region strips at 3 fps (3.4–34.4 s) and 4 fps (51–65 s): both arms are complete and attached at the shoulders in every pose.
