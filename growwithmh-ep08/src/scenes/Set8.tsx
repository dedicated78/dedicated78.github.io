import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {EZ, Q, keyed, lerp, pr, speakerAt, voice} from '../timing';
import {OWNER_REST, OwnerPose} from '../chars/Owner';
import {Pin, PIN_REST, PinPose} from '../chars/Pin';
import {ARM, PAD, PROFILE_REST, ProfileChar, ProfilePose, profileBox} from '../chars/ProfileChar';
import {armTo} from '../chars/rig';
import {Card3D, EDGE, Obj} from '../components/Card3D';
import {Hl, Kicker} from '../components/Text';
import {Neighborhood, Txt} from '../props/Props';
import {BrowserCard, CAL, CounselSign, EVID, LINDA, LindaCard, MonthCalendar, PhotoCard, Plant, RIVAL, ReviewsCard, RivalCard, WEEK, WaitingSkeleton, WeeklyCard} from '../props/Ep08Props';
import {Cam, OwnerAt, Studio, World} from './common';

// The complaint → the profile wakes up → "competitors / six months" → the evidence → counseling with the
// Maps Assistant (and a thriving houseplant) → (lesson) → a weekly check-in → Linda.

const OWN = {x: 280, y: 1380, w: 370};
const K = OWN.w / 400;
const PROF = {x: 830, y: 1380, w: 300}; // feet at viewBox y 512
const PROF_TOP = PROF.y - 512 * (PROF.w / 300);
const FLOAT_UP = 300; // dormant card floats this much higher, then lands
const PIN = {x: 545, y: 1335, w: 150};
const TILE = {x: 545, y: 1352, size: 200};
const PLANT = {x: 74, y: 1386, w: 130};
const ROW = [205, 540, 875]; // evidence row (x), y 540 — full size, 60 px margins

/** Explicit depth layer inside the 3D world (cards are real 3D planes, so flat elements need a z):
 * floor props 0 · characters 45 · plant/labels 50 · foreground effects 60. */
const Z: React.FC<{z: number; children: React.ReactNode}> = ({z, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateZ(${z}px)`, transformStyle: 'preserve-3d', pointerEvents: 'none'}}>{children}</div>
);
const bump = (t: number, a: number, d: number) => (t < a || t > a + d ? 0 : Math.sin((Math.PI * (t - a)) / d));
const blink = (t: number, period: number, phase: number) => {
  const u = (t + phase) % period;
  return u < 0.13 ? 0.12 + 0.88 * Math.abs(u / 0.065 - 1) : 1;
};
const talking = (who: 'owner' | 'assistant' | 'profile', t: number, k = 1.6) => (speakerAt(t) === who ? Math.min(1, voice(t) * k) : 0);

// ---------------------------------------------------------------- owner
const ownerKeys = (t: number): OwnerPose => {
  const base: OwnerPose = {...OWNER_REST, smile: -0.1, brow: 0.3, angry: 0.35, eyes: 1.05, lookX: 0.5, lookY: -0.2, head: 2};
  return keyed(t, base, [
    // 01 · frustrated question (approved palm-up), toward the card
    {t: Q.L01 + 0.6, d: 0.3, e: EZ.inOut, aRs: 6, aRe: 26},
    {t: Q.L01 + 0.9, d: 0.42, e: EZ.inOut, aRs: 15, aRe: -64, wR: 4, head: 5},
    {t: Q.L01 + 1.02, d: 0.42, e: EZ.inOut, hR: 0.85},
    {t: Q.customers1 - 0.1, d: 0.34, e: EZ.back, aRs: 18, aRe: -80, wR: 12, hR: 1, brow: 0.6},
    {t: Q.L01e + 0.05, d: 0.45, e: EZ.inOut, aRs: 10, aRe: 14, wR: 0},
    {t: Q.L01e + 0.12, d: 0.4, e: EZ.inOut, hR: 0},
    // the card wakes: he stares; it talks: he jumps (small hop back, open hands at chest height)
    {t: Q.wake, d: 0.4, lookX: 0.95, lookY: -0.4, angry: 0, eyes: 1.2, brow: 0.7},
    {t: Q.jump, d: 0.16, e: EZ.out, bob: -16, eyes: 1.42, brow: 1, smile: -0.4, lean: -5, shrug: 0.45, ...armTo('L', {x: 116, y: 410}), ...armTo('R', {x: 284, y: 410}), hL: 0.85, hR: 0.85},
    {t: Q.jump + 0.18, d: 0.3, e: EZ.inOut, bob: 0},
    {t: Q.talk - 0.05, d: 0.14, e: EZ.out, bob: -8},
    {t: Q.talk + 0.15, d: 0.25, e: EZ.inOut, bob: 0},
    {t: Q.L03e + 0.6, d: 0.5, e: EZ.inOut, lean: 0, shrug: 0, aLs: 8, aLe: 10, aRs: 10, aRe: 14, hL: 0, hR: 0, eyes: 1.15, brow: 0.6, smile: -0.2},
    // 02 · defensive: hand to his chest on "I check"; a confident look up at the competitors
    {t: Q.L04 + 0.35, d: 0.35, e: EZ.inOut, ...armTo('R', {x: 224, y: 382}), hR: 0.6, brow: 0.9, angry: 0.2},
    {t: Q.maps4 - 0.2, d: 0.45, e: EZ.inOut, lookX: 0.0, lookY: -0.9, head: -3, smile: 0.45, angry: 0},
    {t: Q.L04e + 0.1, d: 0.45, e: EZ.inOut, aRs: 10, aRe: 14, hR: 0},
    {t: Q.competitors, d: 0.3, e: EZ.back, eyes: 1.3, lookX: 0.9, lookY: -0.2, smile: -0.2, lean: -2, head: 3},
    // "Come on... it can't be THAT bad." — palm up
    {t: Q.L06 - 0.1, d: 0.3, e: EZ.inOut, aRs: 6, aRe: 26, lean: 0},
    {t: Q.L06 + 0.2, d: 0.42, e: EZ.inOut, aRs: 15, aRe: -64, wR: 4, head: 5},
    {t: Q.L06 + 0.32, d: 0.42, e: EZ.inOut, hR: 0.85},
    {t: Q.thatBad - 0.05, d: 0.34, e: EZ.back, aRs: 18, aRe: -80, wR: 12, hR: 1, smile: 0.3},
    {t: Q.L06e + 0.1, d: 0.45, e: EZ.inOut, aRs: 10, aRe: 14, wR: 0},
    {t: Q.L06e + 0.17, d: 0.4, e: EZ.inOut, hR: 0},
    // 03 · the evidence: his confidence drains
    {t: Q.photo7 - 0.1, d: 0.4, e: EZ.inOut, lookX: -0.4, lookY: -0.85, head: -2, smile: -0.1},
    {t: Q.three, d: 0.4, e: EZ.inOut, lookX: 0.2, lookY: -0.85, blush: 0.25},
    {t: Q.website7, d: 0.4, e: EZ.inOut, lookX: 0.8, lookY: -0.85, blush: 0.4, smile: -0.3, brow: 0.8},
    // "Okay... that sounds bad." — shoulders lower, minimal movement
    {t: Q.L08 - 0.1, d: 0.6, e: EZ.inOut, shrug: -0.3, nod: 0.18, blush: 0.5, lookX: 0.7, lookY: 0.2, smile: -0.35, brow: 0.5, sad: 0.4, head: 4},
    // 04 · counseling: looks to the assistant, then at his (thriving) plant
    {t: Q.counsel + 0.4, d: 0.5, e: EZ.inOut, lookX: 0.8, lookY: 0.1, nod: 0.1, shrug: -0.15},
    {t: Q.houseplants - 0.15, d: 0.45, e: EZ.inOut, lookX: -0.95, lookY: 0.5, head: -4, smile: 0.1},
    {t: Q.L10, d: 0.45, e: EZ.inOut, lookX: 0.8, lookY: 0.1, head: 3, smile: -0.2},
    // 05 · back from the lesson: hopeful, hands together
    {t: Q.lessonOut - 0.2, d: 0.02, shrug: 0, nod: 0, sad: 0, blush: 0.15, smile: 0.45, brow: 0.75, eyes: 1.1, lookX: 0.8, lookY: 0, head: 5, ...armTo('L', {x: 190, y: 420}), ...armTo('R', {x: 210, y: 420})},
    {t: Q.L14 + 0.3, d: 0.4, e: EZ.inOut, lookX: 0.8, lookY: 0.1, smile: 0.35},
    {t: Q.guarantee + 0.2, d: 0.2, nod: 0.18},
    {t: Q.guarantee + 0.45, d: 0.25, nod: 0},
    // 06 · Linda: dawning embarrassment, then "SORRY, LINDA!" — open hands, apologetic lean
    {t: Q.lindaCard + 0.2, d: 0.5, e: EZ.inOut, lookX: 0.2, lookY: -0.8, eyes: 1.25, brow: 0.9, smile: -0.25, blush: 0.4, aLs: 8, aLe: 10, aRs: 10, aRe: 14},
    {t: Q.sorry - 0.12, d: 0.22, e: EZ.back, ...armTo('L', {x: 116, y: 410}), ...armTo('R', {x: 284, y: 410}), hL: 0.85, hR: 0.85, lean: 4, eyes: 1.35, brow: 1, sad: 0.7, blush: 0.65, lookX: 0, lookY: -0.2, shrug: 0.3},
  ]);
};
const feetShift = (p: OwnerPose) => {
  const a = (p.lean * Math.PI) / 180;
  return {dx: -230 * Math.sin(a) * K, dy: -230 * (1 - Math.cos(a)) * K};
};
const ownerPose = (t: number): OwnerPose => {
  const p = ownerKeys(t);
  p.bob += Math.sin(t * 2.1) * 1.3;
  p.mouth = talking('owner', t, 1.7);
  if (p.eyes > 0.5) p.eyes *= blink(t, 3.1, 0.7);
  p.legL -= p.lean;
  p.legR -= p.lean;
  return p;
};

// ---------------------------------------------------------------- the Business Profile
const arms = (l: {a1: number; a2: number}, r: {a1: number; a2: number}) => ({lA1: l.a1, lA2: l.a2, rA1: r.a1, rA2: r.a2});
const profileKeys = (t: number): ProfilePose =>
  keyed(t, {...PROFILE_REST, awake: 0, limbs: 0, eyes: 0, neglect: 1, lookX: -0.8, smile: 0}, [
    // wakes: eyes pop open, limbs unfold, it lands and turns to him
    {t: Q.wake, d: 0.22, e: EZ.back, awake: 1, eyes: 1.25, brow: 0.8},
    {t: Q.wake + 0.25, d: 0.55, e: EZ.out, limbs: 1},
    {t: Q.L02, d: 0.3, e: EZ.inOut, eyes: 1.05, brow: 0.6, smile: -0.15, ...arms(ARM.open, ARM.open)},
    {t: Q.brokeUp - 0.1, d: 0.3, e: EZ.inOut, brow: 0.2, sad: 0.6, smile: -0.4},
    // after his "you can TALK?!": the frustrated pose
    {t: Q.L03e + 0.25, d: 0.4, e: EZ.inOut, ...arms(ARM.hips, ARM.hips), brow: -0.7, sad: 0, smile: -0.35, eyes: 1, tilt: -3},
    {t: Q.maps4 - 0.1, d: 0.4, lookX: -0.6, lookY: -0.7},
    // "YOUR COMPETITORS!" — points at them; "SIX MONTHS!"
    {t: Q.competitors - 0.15, d: 0.3, e: EZ.back, ...arms(ARM.point, ARM.hips), brow: -1, lookX: -0.7, lookY: -0.6, tilt: -5},
    {t: Q.sixMonths - 0.2, d: 0.35, e: EZ.inOut, ...arms(ARM.hips, ARM.hips), lookX: -0.9, lookY: 0, tilt: -2},
    // the unimpressed stare
    {t: Q.L06e + 0.05, d: 0.35, e: EZ.inOut, eyes: 0.62, brow: -0.3, smile: -0.3, lookX: -1, lookY: 0, tilt: 0},
    // the evidence, item by item
    {t: Q.photo7 - 0.2, d: 0.35, e: EZ.back, ...arms(ARM.point, ARM.hips), eyes: 1.1, brow: -0.6, lookX: -0.8, lookY: -0.8},
    {t: Q.three - 0.1, d: 0.3, e: EZ.inOut, lA1: 150, lA2: 4, lookX: -0.6, lookY: -0.9},
    {t: Q.website7 - 0.2, d: 0.35, e: EZ.inOut, ...arms(ARM.hips, ARM.point), lookX: 0.2, lookY: -0.95},
    {t: Q.L07e + 0.1, d: 0.4, e: EZ.inOut, ...arms(ARM.hips, ARM.hips), lookX: -1, lookY: 0, brow: -0.5},
    // counseling: looks to the assistant; offended by the plant
    {t: Q.counsel + 0.4, d: 0.45, e: EZ.inOut, lookX: -0.9, lookY: 0.2, brow: -0.2},
    {t: Q.houseplants + 0.3, d: 0.35, e: EZ.back, ...arms(ARM.hips, ARM.chest), brow: 0.9, sad: 0.6, eyes: 1.25, smile: -0.5, lookX: -1, lookY: 0.2, tilt: 3},
    {t: Q.L10 + 0.4, d: 0.45, e: EZ.inOut, ...arms(ARM.rest, ARM.rest), brow: 0.2, sad: 0.2, eyes: 1, smile: -0.1, tilt: 0},
    // 05 · cleaned up after the lesson; it smiles at the weekly check-in
    {t: Q.lessonOut - 0.2, d: 0.02, neglect: 0, fresh: 1, lookX: -0.9, lookY: 0, smile: 0.3, brow: 0.3, sad: 0},
    {t: Q.weekly, d: 0.35, e: EZ.back, smile: 0.85, eyes: 1.15, brow: 0.6, ...arms(ARM.open, ARM.open)},
    {t: Q.L14 + 0.4, d: 0.4, e: EZ.inOut, ...arms(ARM.rest, ARM.rest), smile: 0.5, lookX: -0.6, lookY: 0.1},
    // "Finally! Can you start with Linda's review?" — cheer, then point at the card
    {t: Q.L15 - 0.05, d: 0.25, e: EZ.back, ...arms(ARM.up, ARM.up), smile: 0.8, brow: 0.8, eyes: 1.2, bob: -10},
    {t: Q.L15 + 0.35, d: 0.3, e: EZ.inOut, bob: 0},
    {t: Q.linda15 - 0.2, d: 0.35, e: EZ.inOut, ...arms(ARM.point, ARM.rest), lookX: -0.7, lookY: -0.8, smile: 0.2, brow: 0.5},
    {t: Q.L15e + 0.1, d: 0.4, e: EZ.inOut, ...arms(ARM.rest, ARM.rest), lookX: -1, lookY: 0},
    {t: Q.sorry + 0.3, d: 0.4, e: EZ.inOut, smile: 0.9, eyes: 1.1, brow: 0.5},
  ]);
const profilePose = (t: number): ProfilePose => {
  const p = profileKeys(t);
  p.mouth = talking('profile', t, 1.7);
  if (p.awake > 0.9 && p.eyes > 0.5) p.eyes *= blink(t, 3.4, 1.2);
  return p;
};

// ---------------------------------------------------------------- Maps Assistant
const pinPose = (t: number): PinPose => {
  const p = keyed(t, {...PIN_REST, eyes: 0.05, lookX: 0}, [
    {t: Q.counsel + 0.5, d: 0.25, eyes: 0.8, lookX: 0.9, lookY: 0}, // the profile …
    {t: Q.counsel + 0.95, d: 0.25, lookX: -0.9}, // … then him
    {t: Q.L09, d: 0.3, eyes: 0.7, brow: 0.45},
    {t: Q.houseplants - 0.1, d: 0.3, lookX: -1, lookY: 0.55},
    {t: Q.L09e, d: 0.3, lookX: -0.9, lookY: 0},
    {t: Q.L10, d: 0.3, lookX: 0.7, brow: 0.3},
    {t: Q.lessonOut - 0.2, d: 0.02, eyes: 0.75, lookX: -0.9, lookY: 0, brow: 0.2},
    {t: Q.L14, d: 0.3, eyes: 0.65, brow: 0.5},
    {t: Q.lindaCard, d: 0.3, lookX: 0, lookY: -0.7},
    {t: Q.sorry + 0.25, d: 0.3, lookX: -1, lookY: 0, eyes: 0.5, brow: 0.65}, // unimpressed
  ]);
  p.talk = talking('assistant', t, 1.6);
  p.tilt = Math.sin(t * 1.3) * 2;
  if (p.eyes > 0.4) p.eyes *= blink(t, 3.7, 1.9);
  return p;
};

// ---------------------------------------------------------------- camera
const camAt = (t: number): Cam => {
  const k = (a: number, d: number, e = EZ.inOut) => pr(t, a, d, e);
  let x = 560;
  let y = 930;
  let s = 0.95;
  const mv = (p: number, nx: number, ny: number, ns: number) => {
    x = lerp(x, nx, p);
    y = lerp(y, ny, p);
    s = lerp(s, ns, p);
  };
  mv(k(Q.L01 + 1.4, 1.4), 660, 860, 1.04); // drift toward the neglected card
  mv(k(Q.wake + 0.2, 0.9), 560, 930, 0.95);
  mv(k(Q.L04 + 0.2, 0.8), 540, 890, 0.95);
  mv(k(Q.L07 - 0.3, 0.8), 560, 890, 0.95);
  mv(k(Q.counsel, 0.9), 560, 920, 0.9); // the counseling room, wide
  mv(k(Q.houseplants - 0.35, 0.6), 230, 1180, 1.25); // the plant (the assistant stays fully in frame, the profile fully out)
  mv(k(Q.L09e + 0.1, 0.7), 560, 920, 0.9);
  if (t > Q.lessonOut - 0.4) {
    x = 560;
    y = 920;
    s = 0.93;
    mv(k(Q.lindaCard - 0.2, 0.8), 560, 890, 0.95);
    mv(k(Q.sorry - 0.08, 0.25, EZ.out), 530, 960, 1.1); // quick push-in on "SORRY, LINDA!" (all three stay fully in frame)
  }
  return {x, y, s};
};

export const Set8: React.FC<{t: number; fade?: number}> = ({t, fade = 1}) => {
  const o = ownerPose(t);
  const pp = profilePose(t);
  const ap = pinPose(t);
  const cam = camAt(t);
  const fs = feetShift(o);

  // profile: floats as a dormant card, then lands
  const land = pr(t, Q.wake + 0.3, 0.8, EZ.inOut);
  const floatY = (1 - land) * (-FLOAT_UP + Math.sin(t * 1.6) * 8);
  const stale = pr(t, Q.L01 + 0.3, 0.4) * (1 - pr(t, Q.wake, 0.3)); // stale notification badge on the dormant card

  // competitor cards, calendar, evidence
  const rivals = pr(t, Q.maps4 - 0.15, 0.4, EZ.back) * (1 - pr(t, Q.sixMonths - 0.5, 0.35, EZ.in));
  const calP = pr(t, Q.sixMonths - 0.35, 0.35, EZ.back) * (1 - pr(t, Q.L06 + 0.5, 0.35, EZ.in));
  const flip = 6 * pr(t, Q.sixMonths - 0.1, 0.6, EZ.linear);
  const evOut = pr(t, Q.counsel - 0.1, 0.35, EZ.in);
  const ev = [pr(t, Q.photo7 - 0.15, 0.4, EZ.back), pr(t, Q.three - 0.15, 0.4, EZ.back), pr(t, Q.website7 - 0.2, 0.4, EZ.back)].map((v) => v * (1 - evOut));
  const reviewsShown = 3 * pr(t, Q.three, 1.6, EZ.linear);
  const dust = pr(t, Q.openingDay, 0.8, EZ.out) * (1 - pr(t, Q.openingDay + 0.8, 0.4));
  const browserOpen = pr(t, Q.website7 + 0.1, 0.4, EZ.out);

  // counseling room
  const room = pr(t, Q.counsel, 0.6, EZ.out) * (1 - pr(t, Q.roomOut, 0.4, EZ.in));
  const plantP = pr(t, Q.counsel + 0.2, 0.5, EZ.back) * (1 - pr(t, Q.roomOut, 0.4, EZ.in));
  const plantGlow = bump(t, Q.houseplants - 0.2, 1.8);
  const plantFocus = pr(t, Q.houseplants - 0.4, 0.35) * (1 - pr(t, Q.L09e + 0.1, 0.5)); // the sign steps out of the close-up

  // Maps Assistant (Episode 01 entrance), stays once it has arrived
  const tileIn = pr(t, Q.counsel - 0.1, 0.45, EZ.out);
  const riseP = pr(t, Q.counsel + 0.05, 0.55, EZ.back);
  const hover = Math.sin(t * 2.2) * 5 * riseP;

  // reconciliation
  const weekP = pr(t, Q.weekly - 0.25, 0.4, EZ.back) * (1 - pr(t, Q.lindaCard - 0.35, 0.35, EZ.in));
  const mark = pr(t, Q.weekly + 0.35, 0.3, EZ.back);
  const remind = pr(t, Q.routine - 0.1, 0.35, EZ.back) * (1 - pr(t, Q.lindaCard - 0.35, 0.35, EZ.in));
  const habit = pr(t, Q.guarantee, 0.35) * (1 - pr(t, Q.lindaCard - 0.35, 0.35, EZ.in));
  const lindaP = pr(t, Q.lindaCard, 0.45, EZ.back) * (1 - pr(t, Q.sorry - 0.32, 0.26, EZ.in)); // gone before the push-in reaches it
  const skel = pr(t, Q.april - 0.25, 0.4, EZ.back);

  return (
    <AbsoluteFill style={{opacity: fade}}>
      <Studio haloX={600} haloY={760} floorY={1300} />
      <World cam={cam}>
        {/* counseling room: rug + sign (floor/background layer) */}
        {room > 0.01 && (
          <>
            <div style={{position: 'absolute', left: 20, top: 1336, width: 1060, height: 110, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(211,155,79,0.30), rgba(211,155,79,0.12) 70%, rgba(211,155,79,0))', opacity: room}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', width: 1120}}>
              <div style={{opacity: 1 - plantFocus}}>
                <CounselSign p={room} />
              </div>
            </div>
          </>
        )}

        {/* competitor listings */}
        {rivals > 0.01 &&
          [
            {x: 250, y: 420, name: 'Rival Roofing Co.', r: '4.8'},
            {x: 420, y: 570, name: 'Summit Roof Pros', r: '4.7'},
            {x: 590, y: 720, name: 'Peak Roofers', r: '4.9'},
          ].map((c, i) => {
            const q = Math.max(0, Math.min(1, rivals * 1.6 - i * 0.25));
            return (
              <Obj key={c.name} cx={c.x} cy={c.y} w={RIVAL.w} h={RIVAL.h} pose={{s: lerp(0.6, 1, q), z: lerp(-200, 0, q), rx: lerp(30, 3, q), rz: -3 + i * 2, ry: Math.sin(t * 0.8 + i) * 2}}>
                <div style={{opacity: Math.min(1, q * 2)}}>
                  <RivalCard name={c.name} rating={c.r} />
                </div>
              </Obj>
            );
          })}

        {/* six months of calendar pages */}
        {calP > 0.01 && (
          <Obj cx={560} cy={520} w={CAL.w} h={CAL.h} pose={{s: lerp(0.6, 1, calP), z: lerp(-200, 0, calP), rx: lerp(30, 3, calP), ry: Math.sin(t * 0.8) * 2}}>
            <div style={{opacity: Math.min(1, calP * 2)}}>
              <MonthCalendar flip={flip} />
            </div>
          </Obj>
        )}

        {/* the evidence, one at a time, in a row above the characters */}
        {ev[0] > 0.01 && (
          <Obj cx={ROW[0]} cy={540} w={EVID.w} h={EVID.h} pose={{s: lerp(0.6, 1, ev[0]), z: lerp(-200, 0, ev[0]), rx: lerp(30, 3, ev[0]), rz: -2}}>
            <div style={{opacity: Math.min(1, ev[0] * 2)}}>
              <PhotoCard fresh={0} dust={dust} />
            </div>
          </Obj>
        )}
        {ev[1] > 0.01 && (
          <Obj cx={ROW[1]} cy={540} w={EVID.w} h={EVID.h} pose={{s: lerp(0.6, 1, ev[1]), z: lerp(-200, 0, ev[1]), rx: lerp(30, 3, ev[1])}}>
            <div style={{opacity: Math.min(1, ev[1] * 2)}}>
              <ReviewsCard shown={reviewsShown} t={t} />
            </div>
          </Obj>
        )}
        {ev[2] > 0.01 && (
          <Obj cx={ROW[2]} cy={540} w={EVID.w} h={EVID.h} pose={{s: lerp(0.6, 1, ev[2]), z: lerp(-200, 0, ev[2]), rx: lerp(30, 3, ev[2]), rz: 2}}>
            <div style={{opacity: Math.min(1, ev[2] * 2)}}>
              <BrowserCard open={browserOpen} />
            </div>
          </Obj>
        )}

        {/* weekly check-in + reminder */}
        {weekP > 0.01 && (
          <Obj cx={560} cy={500} w={WEEK.w} h={WEEK.h} pose={{s: lerp(0.6, 1, weekP), z: lerp(-200, 0, weekP), rx: lerp(30, 3, weekP), ry: Math.sin(t * 0.8) * 2}}>
            <div style={{opacity: Math.min(1, weekP * 2)}}>
              <WeeklyCard p={weekP} mark={mark} />
            </div>
          </Obj>
        )}

        {/* Linda's review */}
        {lindaP > 0.01 && (
          <Obj cx={560} cy={470} w={LINDA.w} h={LINDA.h} pose={{s: 0.95 * lerp(0.6, 1, lindaP), z: lerp(-200, 0, lindaP), rx: lerp(30, 3, lindaP), ry: Math.sin(t * 0.7) * 2}}>
            <div style={{opacity: Math.min(1, lindaP * 2)}}>
              <LindaCard t={t} />
            </div>
          </Obj>
        )}

        {/* Maps Assistant tile */}
        {tileIn > 0 && (
          <Obj cx={TILE.x} cy={TILE.y} w={TILE.size} h={TILE.size} pose={{rx: lerp(90, 66, tileIn), s: lerp(0.4, 1, tileIn)}}>
            <Card3D w={TILE.size} h={TILE.size} depth={16} step={4} radius={30} face="#1E3533" edge={EDGE.dark} border="3px solid rgba(183,216,197,0.35)" lift={24} shadow={0.6} glow={`0 0 ${40 + 24 * riseP}px rgba(183,216,197,${0.28 * riseP})`}>
              <Neighborhood w={TILE.size} h={TILE.size} pins={0.4} ownPin={0} />
            </Card3D>
          </Obj>
        )}

        <Z z={45}>
          {riseP > 0 && riseP < 1 && <div style={{position: 'absolute', left: PIN.x - 75, top: PIN.y - 320, width: 150, height: 320, background: 'linear-gradient(0deg, rgba(183,216,197,0.5), rgba(183,216,197,0))', opacity: 1 - riseP, filter: 'blur(8px)'}} />}
          {riseP > 0 && (
            <div style={{position: 'absolute', left: PIN.x - PIN.w / 2, top: PIN.y - PIN.w * (388 / 300) - 26 * riseP + hover + (1 - riseP) * 120, transform: `scale(${riseP})`, transformOrigin: '50% 100%'}}>
              <Pin pose={ap} width={PIN.w} t={t} />
            </div>
          )}
          <OwnerAt x={OWN.x + fs.dx} y={OWN.y + fs.dy} w={OWN.w} pose={o} />
          {/* the Business Profile */}
          {/* the Business Profile — its container spans the whole padded canvas, so no limb is ever clipped */}
          <div style={{position: 'absolute', ...profileBox(PROF.x - 150, PROF_TOP + floatY + Math.sin(t * 2) * 2 * land, PROF.w)}}>
            <div style={{position: 'absolute', left: (PAD.x * PROF.w) / 300, top: (PAD.y * PROF.w) / 300, width: PROF.w, height: (520 * PROF.w) / 300}}>
              {land > 0.05 && <div style={{position: 'absolute', left: 60, top: 500, width: 180, height: 26, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(25,43,42,0.28), rgba(25,43,42,0))', opacity: land, transform: `translateY(${-floatY}px)`}} />}
            </div>
            <div style={{position: 'absolute', left: 0, top: 0}}>
              <ProfileChar pose={pp} width={PROF.w} t={t} />
            </div>
            <div style={{position: 'absolute', left: (PAD.x * PROF.w) / 300, top: (PAD.y * PROF.w) / 300, width: PROF.w, height: (520 * PROF.w) / 300}}>
              {stale > 0.01 && (
                <div style={{position: 'absolute', right: -8, top: -14, width: 46, height: 46, borderRadius: '50%', background: '#B5792C', display: 'grid', placeItems: 'center', boxShadow: '0 8px 16px -6px rgba(25,43,42,0.5)', transform: `scale(${stale})`}}>
                  <Txt size={22} weight={800} color={C.cream}>
                    3
                  </Txt>
                </div>
              )}
            </div>
          </div>
        </Z>

        <Z z={50}>
          {plantP > 0.01 && (
            <div style={{position: 'absolute', left: PLANT.x - PLANT.w / 2, top: PLANT.y - PLANT.w * 1.55, transform: `scale(${plantP})`, transformOrigin: '50% 100%'}}>
              <Plant w={PLANT.w} t={t} glow={plantGlow} />
            </div>
          )}
          {/* the reminder chips under the weekly card */}
          {remind > 0.01 && (
            <div style={{position: 'absolute', left: 0, width: 1120, top: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, remind * 2), transform: `translateY(${(1 - remind) * 20}px)`}}>
              <div style={{padding: '10px 22px', borderRadius: 999, background: C.charcoal, boxShadow: '0 12px 24px -12px rgba(25,43,42,0.6)'}}>
                <Txt size={24} weight={800} color={C.cream} style={{letterSpacing: '0.08em'}}>
                  REVIEW YOUR PROFILE REGULARLY
                </Txt>
              </div>
              <div style={{opacity: habit}}>
                <Txt size={20} weight={700} color={C.muted}>
                  A maintenance habit, not a ranking requirement.
                </Txt>
              </div>
            </div>
          )}
          {/* the waiting skeleton, under Linda's card */}
          {skel > 0.01 && (
            <div style={{position: 'absolute', left: 560 - 140, top: 630}}>
              <WaitingSkeleton w={280} t={t} p={skel} />
            </div>
          )}
        </Z>
      </World>

      {/* kickers */}
      <Kicker t={t} at={Q.remember - 0.1} out={Q.brokeUp - 0.15} lines={[<span key="a">YOU REMEMBER <Hl>I EXIST?</Hl></span>]} size={72} top={200} />
      <Kicker t={t} at={Q.brokeUp - 0.05} out={Q.L02e + 0.35} lines={[<span key="a">I THOUGHT WE <Hl>BROKE UP!</Hl></span>]} size={72} top={200} />
      <Kicker t={t} at={Q.sixMonths} out={Q.L05e + 0.4} lines={[<span key="a" style={{color: '#B5792C'}}>SIX MONTHS!</span>]} size={100} top={200} />
      <Kicker t={t} at={Q.website7 - 0.05} out={Q.L07e + 0.4} lines={[<span key="a">MY WEBSITE LINK</span>, <Hl key="b">LEADS TO NOWHERE!</Hl>]} size={64} top={200} />
      <Kicker t={t} at={Q.houseplants - 0.1} out={Q.L09e + 0.4} lines={[<span key="a">EVEN YOUR <Hl>HOUSEPLANTS</Hl></span>]} size={74} top={200} />
      <Kicker t={t} at={Q.counseling - 0.6} out={Q.L10e + 0.3} lines={[<span key="a">NOT <Hl>RELATIONSHIP COUNSELING</Hl></span>]} size={56} top={200} />
      <Kicker t={t} at={Q.guarantee - 0.5} out={Q.L14e + 0.4} lines={[<span key="a">NOT A <Hl>RANKING GUARANTEE</Hl></span>]} size={62} top={200} />
      <Kicker t={t} at={Q.sorry} out={Q.outro + 0.1} lines={[<span key="a" style={{color: '#B5792C'}}>SORRY, LINDA!</span>]} size={104} top={200} />
    </AbsoluteFill>
  );
};
