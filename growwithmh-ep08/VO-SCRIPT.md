# Episode 08 · Voiceover integration

**Source take:** `ElevenLabs_2026-12-12T06_45_07_Jack_John_-_Conversational_and_Upbeat_eleven_v4.mp3`, 63.48 s, mono 44.1 kHz.
- **Voice:** "Jack John", the series voice (Episodes 02, 03 and 05–07).
- **How the file is ordered:** grouped by speaker:
  - Owner: 0–17.3 s
  - Business Profile: 17.4–38.2 s
  - Maps Assistant: 38.5–49.6 s
  - Narrator: 49.8–63.3 s
- **How it was cut:** each of the 17 lines is cut at the centre of the silence around it and placed in the brief's mandatory order.
- **What was not changed:** no word was altered, re-timed inside a line, sped up or synthesized.
- **Caption label fix:** Whisper heard "You're competitors". The caption reads **"YOUR COMPETITORS!"**, and the audio is untouched.

| Line | Speaker | Text | Source in → out (s) | Film words (s) | Gap after (s) |
|---|---|---|---|---|---|
| L01 | BUSINESS OWNER | "Why isn't my Google Business Profile bringing me more customers?" | 0.10–3.62 | 0.34–3.33 | 1.10 |
| L02 | BUSINESS PROFILE | "Oh! You remember I exist? I thought we broke up!" | 17.47–21.39 | 4.96–8.60 | 0.70 |
| L03 | BUSINESS OWNER | "Wait... you can TALK?!" | 4.11–5.71 | 9.57–10.84 | 0.70 |
| L04 | BUSINESS OWNER | "What?! I check Google Maps every morning!" | 5.89–8.26 | 11.88–14.02 | 0.40 |
| L05 | BUSINESS PROFILE | "YOUR COMPETITORS! You've ignored me for SIX MONTHS!" | 21.70–25.60 | 14.65–18.10 | 0.45 |
| L06 | BUSINESS OWNER | "Come on... it can't be THAT bad." | 8.70–10.82 | 19.02–20.86 | 0.75 |
| L07 | BUSINESS PROFILE | "My last photo is from opening day! Three reviews are waiting for a reply! And my website link leads to NOWHERE!" | 25.86–33.22 | 21.87–28.90 | 0.45 |
| L08 | BUSINESS OWNER | "Okay... that sounds bad." | 11.28–13.06 | 29.68–31.25 | 1.00 |
| L09 | MAPS ASSISTANT | "Sir... even your houseplants get more attention." | 38.51–41.65 | 32.47–35.20 | 0.85 |
| L10 | MAPS ASSISTANT | "Your Business Profile needs maintenance, not relationship counseling." | 42.10–45.88 | 36.45–39.82 | 0.60 |
| L11 | GROWWITHMH NARRATOR | "Managing your Google Business Profile isn't a one-time task." | 49.85–53.30 | 40.83–44.01 | 0.35 |
| L12 | GROWWITHMH NARRATOR | "Keep your business information accurate, fix broken links, add genuine photos, and respond to customer reviews." | 53.65–59.95 | 44.63–50.66 | 0.70 |
| L13 | BUSINESS OWNER | "So... should we have a weekly check-in?" | 13.48–15.80 | 51.64–53.76 | 0.40 |
| L14 | MAPS ASSISTANT | "That's a maintenance routine. Not a ranking guarantee." | 46.18–49.60 | 54.35–57.38 | 0.55 |
| L15 | BUSINESS PROFILE | "Finally! Can you start with Linda's review? She's been waiting since April!" | 33.57–38.24 | 58.38–62.65 | 0.45 |
| L16 | BUSINESS OWNER | "SORRY, LINDA!" | 16.05–17.29 | 63.45–64.23 | 2.00 |
| L17 | GROWWITHMH NARRATOR | "GrowwithMH. Get found. Stay connected." | 60.30–63.33 | 66.69–69.43 | 0.00 |

## Cut quality and voice separation
- **Cut edges:** every cut edge measures −46 dB or lower in the source.
- **Median pitch by role:**

| Role | Median pitch |
|---|---|
| Business Profile | 234–304 Hz (dramatic, the highest) |
| Owner | 140–277 Hz |
| Maps Assistant | 186–227 Hz |
| Narrator | 127–148 Hz |

## Timing
- **Profile wake-up:** 3.48 s.
- **His surprise:** "Wait... you can TALK?!" at 9.57 s, after a 0.7 s beat. Another 0.7 s reaction beat follows before the profile's frustrated pose.
- **Plant joke:** a 0.85 s beat after "...get more attention."
- **"SORRY, LINDA!":** at 63.45 s. The push-in is followed by a 0.75 s hold before the statement card.
- **Runtime:** 0.3 s lead-in and a 2.3 s end-card tail. The film runs 72.000 s.

## Audio assets (EP08-audio-assets.zip)
- `vo-sequenced.wav`: the voiceover in film order, 48 kHz.
- `music-bed.wav`: the original synthesized bed. It shifts with the story:
  - **Opening:** the bright series bed, dipping for the wake-up and the surprise.
  - **The argument:** a tense bed.
  - **Counseling:** a quiet room pad.
  - **Lesson:** an explanation bed.
  - **Reconciliation:** a brighter bed that stops for "SORRY, LINDA!".
  - **End card:** the end chord.
- `sfx.wav`: synthesized effects, in story order:
  - a stale notification, the wake-up rise, sparkle and landing bounce
  - a surprise sting on "TALK?!"
  - competitor card flips and six calendar-page flips
  - a dust puff, three review notifications and a whoosh
  - a soft two-tone 404 error
  - the assistant's rise, room tone and a plant sparkle
  - lesson ticks with update sparkles
  - the weekly reminder, Linda's notification and the skeleton's rattle
  - the comedic impact on "SORRY, LINDA!", the statement hit and the sonic logo
- `master.wav`: the final mix.
  - Music −10 dB, sidechain-ducked under the VO.
  - SFX −1 dB.
  - Loudnorm to −14 LUFS, then a limiter.
- `vo-supplied-original.mp3`: the untouched ElevenLabs file.
