import React from 'react';
import {C, FONT_DISPLAY, FONT_TEXT} from '../theme';
import {RoofGlyph} from '../props/Ep02Props';

// THE BUSINESS PROFILE — an original, fictional, unbranded listing card that has come to life (not a Google
// mascot). Same stick-limb language as the Episode 06 guest cameo. viewBox 300 x 520: the card body spans
// x 20…280, y 0…340; the feet rest at y 512. Arms and legs are computed from the body's own shoulder and
// hip points, so they can never detach.

export type ProfilePose = {
  awake: number; // 0 dormant card … 1 alive (eyes open)
  limbs: number; // 0 folded away … 1 arms and legs fully out
  eyes: number; // 0 closed … 1 open … 1.3 wide
  lookX: number;
  lookY: number;
  brow: number; // -1 angry … 0 … 1 raised
  sad: number; // 0 … 1 inner brows up
  mouth: number; // 0 … 1 open (voice)
  smile: number; // -1 … 1
  tilt: number; // deg, body lean about the hips
  bob: number; // px
  lA1: number; // screen-left arm: shoulder angle (deg from straight down, + = outward/up)
  lA2: number; // screen-left arm: elbow bend (deg, relative)
  rA1: number;
  rA2: number;
  stride: number; // 0 … 1 small step
  neglect: number; // 0 … 1 cobweb, dust, faded photo, broken link
  fresh: number; // 0 … 1 updated photo, working link
};
export const PROFILE_REST: ProfilePose = {awake: 1, limbs: 1, eyes: 1, lookX: 0, lookY: 0, brow: 0, sad: 0, mouth: 0, smile: 0.2, tilt: 0, bob: 0, lA1: 14, lA2: 8, rA1: 14, rA2: 8, stride: 0, neglect: 0, fresh: 0};
/** Arm presets ({a1, a2}) for either side. */
export const ARM = {
  rest: {a1: 14, a2: 8},
  hips: {a1: 52, a2: -104}, // hand on hip: elbow out, forearm back to the body edge
  open: {a1: 64, a2: 30}, // open, exasperated
  point: {a1: 142, a2: 10}, // points up and out (toward the evidence above)
  chest: {a1: 24, a2: -150}, // offended: hand to its own chest
  up: {a1: 158, a2: 6}, // cheer
};

const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const rad = (d: number) => (d * Math.PI) / 180;
const INK = '#1B1B1B';
/** Padded drawing canvas around the 300 x 520 character box (viewBox units). */
/** Container box for a character whose 300 x 520 body box has its top-left at (left, top), `width` wide. */
export const profileBox = (left: number, top: number, width: number) => ({left: left - (PAD.x * width) / 300, top: top - (PAD.y * width) / 300, width: (PAD.w * width) / 300, height: (PAD.h * width) / 300});
export const PAD = {x: 140, y: 80, w: 580, h: 680};

export const ProfileChar: React.FC<{pose: ProfilePose; width?: number; t: number}> = ({pose: p, width = 300, t}) => {
  const L = clamp01(p.limbs);
  // ---- limbs (in body space so they follow tilt); side = -1 screen-left, +1 screen-right
  const arm = (side: number, a1: number, a2: number) => {
    const sh = {x: side < 0 ? 22 : 278, y: 176};
    const u = 66 * L;
    const f = 58 * L;
    const d1 = {x: side * Math.sin(rad(a1)), y: Math.cos(rad(a1))};
    const el = {x: sh.x + d1.x * u, y: sh.y + d1.y * u};
    const d2 = {x: side * Math.sin(rad(a1 + a2)), y: Math.cos(rad(a1 + a2))};
    const hand = {x: el.x + d2.x * f, y: el.y + d2.y * f};
    return (
      <g key={side} opacity={clamp01(L * 3)}>
        <path d={`M${sh.x},${sh.y} L${el.x},${el.y} L${hand.x},${hand.y}`} stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={hand.x} cy={hand.y} r={10} fill={INK} />
      </g>
    );
  };
  const leg = (side: number) => {
    const hip = {x: 150 + side * 52, y: 336};
    const swing = Math.sin(t * 9 + (side > 0 ? Math.PI : 0)) * 10 * p.stride;
    const len = 168 * L;
    const foot = {x: hip.x + Math.sin(rad(swing)) * len, y: hip.y + Math.cos(rad(swing)) * len};
    return (
      <g key={side} opacity={clamp01(L * 3)}>
        <path d={`M${hip.x},${hip.y} L${foot.x},${foot.y}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <ellipse cx={foot.x + side * 9} cy={foot.y + 2} rx={18 * L} ry={8 * L} fill={INK} />
      </g>
    );
  };
  // ---- face
  const eh = 20 * Math.max(0.07, p.eyes * clamp01(p.awake));
  const ex = p.lookX * 7;
  const ey = p.lookY * 6;
  const browY = 92 - p.brow * 8 - p.sad * 3;
  const mo = clamp01(p.mouth);
  const n = clamp01(p.neglect);
  const fr = clamp01(p.fresh);
  return (
    // The canvas is padded on every side so every limb pose (max reach ~100 units past the body edges)
    // is drawn inside the SVG viewport. Place it with profileBox(): its container must span this whole
    // canvas, because Chrome clips content that spills to the left/top of a box inside the 3D world.
    <svg width={(width * PAD.w) / 300} height={(width * PAD.h) / 300} viewBox={`${-PAD.x} ${-PAD.y} ${PAD.w} ${PAD.h}`} style={{display: 'block'}}>
      <defs>
        <linearGradient id="pfBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1EEE6" />
        </linearGradient>
        <filter id="pfShadow" x="-30%" y="-20%" width="160%" height="150%">
          <feDropShadow dx="8" dy="14" stdDeviation="11" floodColor="#192B2A" floodOpacity="0.24" />
        </filter>
      </defs>
      {leg(-1)}
      {leg(1)}
      <g transform={`translate(0 ${p.bob}) rotate(${p.tilt} 150 336)`}>
        <g filter="url(#pfShadow)">
          <rect x={20} y={0} width={260} height={340} rx={34} fill="url(#pfBody)" stroke="rgba(25,43,42,0.10)" strokeWidth={2} />
          {/* header band */}
          <path d="M20,34 A34,34 0 0 1 54,0 L246,0 A34,34 0 0 1 280,34 L280,52 L20,52 Z" fill={C.teal} />
          <g transform="translate(40 12)">
            <rect width={28} height={28} rx={8} fill="rgba(251,250,246,0.2)" />
            <g transform="translate(14 14)">
              <g transform="translate(-9 -9)">
                <RoofGlyph size={18} />
              </g>
            </g>
          </g>
          <text x={80} y={33} fontFamily={FONT_TEXT} fontWeight={800} fontSize={15} fill={C.cream} letterSpacing="1.6">
            BUSINESS PROFILE
          </text>
        </g>
        {/* face */}
        {[112, 188].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={122} rx={17} ry={eh} fill="#FFFFFF" stroke="rgba(25,43,42,0.25)" strokeWidth={2} />
            {p.awake > 0.3 && p.eyes > 0.2 && (
              <>
                <circle cx={x + ex} cy={124 + ey} r={8} fill={C.charcoal} />
                <circle cx={x + ex - 2.5} cy={121 + ey} r={2.6} fill="#FFFFFF" />
              </>
            )}
            {(p.awake <= 0.3 || p.eyes <= 0.2) && <path d={`M${x - 14},124 Q${x},${131} ${x + 14},124`} stroke={C.charcoal} strokeWidth={4} fill="none" strokeLinecap="round" />}
          </g>
        ))}
        {/* brows: left inner end is its right end (x 128), right inner end is its left end (x 172) */}
        <rect x={92} y={browY} width={40} height={8} rx={4} fill={C.charcoal} opacity={clamp01(p.awake * 1.5)} transform={`rotate(${-p.brow * 4 + (p.brow < 0 ? -p.brow * 18 : 0) - p.sad * 16} 112 ${browY + 4})`} />
        <rect x={168} y={browY} width={40} height={8} rx={4} fill={C.charcoal} opacity={clamp01(p.awake * 1.5)} transform={`rotate(${p.brow * 4 - (p.brow < 0 ? -p.brow * 18 : 0) + p.sad * 16} 188 ${browY + 4})`} />
        {/* mouth */}
        {mo < 0.06 ? (
          <path d={`M126,168 Q150,${168 + p.smile * 16} 174,168`} stroke={C.charcoal} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <path d={`M124,164 Q150,${160 - p.smile * 4} 176,164 Q150,${172 + mo * 30 + p.smile * 4} 124,164 Z`} fill="#5A1E1A" />
        )}
        {/* info strip: photo · stars · link (kept small, below the face) */}
        <g transform="translate(36 206)">
          <rect width={92} height={70} rx={12} fill={fr > 0.5 ? C.mintSoft : '#E6E1D5'} />
          <g opacity={lerp(0.35, 1, fr)} style={{filter: `grayscale(${1 - fr}) sepia(${0.6 * n * (1 - fr)})`}}>
            <path d="M16,56 L46,26 L76,56 Z" fill={C.amber} />
            <rect x={28} y={40} width={36} height={16} fill={C.teal} />
            <circle cx={70} cy={20} r={8} fill={fr > 0.5 ? '#F2B640' : '#BDB6A6'} />
          </g>
        </g>
        <g transform="translate(144 212)">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d="M0,-9 L2.6,-2.8 L9,-2.8 L3.8,1.2 L5.8,7.6 L0,3.6 L-5.8,7.6 L-3.8,1.2 L-9,-2.8 L-2.6,-2.8 Z" transform={`translate(${10 + i * 22} 10)`} fill={C.amber} opacity={lerp(0.55, 1, fr)} />
          ))}
          <rect y={30} width={112} height={9} rx={4.5} fill={C.hair} />
          <rect y={46} width={84} height={9} rx={4.5} fill={C.hair} />
        </g>
        <g transform="translate(36 292)">
          <rect width={228} height={34} rx={17} fill={fr > 0.5 ? C.teal : '#EFE7D8'} stroke={fr > 0.5 ? 'none' : C.amber} strokeWidth={2.5} strokeDasharray={fr > 0.5 ? undefined : '6 5'} />
          <text x={114} y={23} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={15} fill={fr > 0.5 ? C.cream : '#9A6526'} letterSpacing="1">
            {fr > 0.5 ? 'WEBSITE ✓' : 'WEBSITE · BROKEN LINK'}
          </text>
        </g>
        {/* neglect: cobweb in the top-right corner, dust specks */}
        {n > 0.01 && (
          <g opacity={n}>
            <g transform="translate(280 52) scale(-1 1)" stroke="rgba(97,113,106,0.75)" strokeWidth={1.6} fill="none">
              {[0, 22, 45, 68, 90].map((a) => (
                <path key={a} d={`M0,0 L${Math.cos(rad(a)) * 70},${Math.sin(rad(a)) * 70}`} />
              ))}
              {[24, 42, 60].map((r) => (
                <path key={r} d={`M${r},0 Q${r * 0.78},${r * 0.32} ${r * 0.71},${r * 0.71} Q${r * 0.32},${r * 0.78} 0,${r}`} />
              ))}
            </g>
            {[
              [60, 70],
              [236, 196],
              [70, 286],
              [214, 262],
              [250, 320],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y + Math.sin(t * 1.3 + i) * 1.5} r={2.6} fill="rgba(140,130,110,0.55)" />
            ))}
          </g>
        )}
        {/* arms in front of the body edge (a hand can reach its own chest) */}
        {arm(-1, p.lA1, p.lA2)}
        {arm(1, p.rA1, p.rA2)}
      </g>
    </svg>
  );
};
