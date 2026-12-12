import React from 'react';
import {C, FONT_DISPLAY} from '../theme';
import {Card3D, EDGE} from '../components/Card3D';
import {Icon, IconName} from '../components/Icons';
import {Disp, Txt} from './Props';
import {RoofGlyph} from './Ep02Props';

// Episode 08 props. Every business, reviewer, review, page and listing here is a fictional illustration,
// not a Google screen or real customer data.

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

const Star: React.FC<{size: number; on?: boolean}> = ({size, on = true}) => (
  <svg width={size} height={size} viewBox="-10 -10 20 20">
    <path d="M0,-9 L2.6,-2.8 L9,-2.8 L3.8,1.2 L5.8,7.6 L0,3.6 L-5.8,7.6 L-3.8,1.2 L-9,-2.8 L-2.6,-2.8 Z" fill={on ? C.amber : C.hair} />
  </svg>
);
const Stars: React.FC<{size: number; n?: number}> = ({size, n = 5}) => (
  <div style={{display: 'flex', gap: size * 0.15}}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Star key={i} size={size} on={i < n} />
    ))}
  </div>
);

// ---------------------------------------------------------------- competitor listings (fictional)
export const RIVAL = {w: 330, h: 150};
export const RivalCard: React.FC<{name: string; rating: string}> = ({name, rating}) => (
  <Card3D w={RIVAL.w} h={RIVAL.h} depth={16} radius={28} face={C.paper} edge={EDGE.paper} lift={50} shadowColor="25,43,42">
    <div style={{position: 'absolute', left: 20, top: 20, right: 20, display: 'flex', gap: 14, alignItems: 'center'}}>
      <div style={{width: 56, height: 56, borderRadius: 16, background: '#5C7A74', display: 'grid', placeItems: 'center', flexShrink: 0}}>
        <RoofGlyph size={32} />
      </div>
      <div style={{minWidth: 0}}>
        <Txt size={22} weight={800}>
          {name}
        </Txt>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 6}}>
          <Stars size={18} />
          <Txt size={18} weight={700} color={C.muted}>
            {rating}
          </Txt>
        </div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 20, bottom: 18, padding: '3px 10px', borderRadius: 999, background: C.ivory}}>
      <Txt size={14} weight={800} color={C.muted} style={{letterSpacing: '0.12em'}}>
        COMPETITOR · FICTIONAL
      </Txt>
    </div>
  </Card3D>
);

// ---------------------------------------------------------------- six months of calendar pages
export const MONTHS = ['JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export const CAL = {w: 360, h: 330};
export const MonthCalendar: React.FC<{flip: number}> = ({flip}) => {
  // flip 0..6: pages tear off one by one
  const k = Math.min(6, Math.floor(flip));
  const f = flip - k;
  const page = (m: string, extra: React.CSSProperties = {}) => (
    <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: C.paper, boxShadow: '0 16px 30px -16px rgba(25,43,42,0.5)', overflow: 'hidden', ...extra}}>
      <div style={{height: 80, background: C.teal, display: 'grid', placeItems: 'center'}}>
        <Disp size={44} weight={800} color={C.cream} style={{letterSpacing: '0.08em'}}>
          {m}
        </Disp>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, padding: '16px 18px'}}>
        {Array.from({length: 28}).map((_, i) => (
          <div key={i} style={{height: 26, borderRadius: 6, background: C.ivory}} />
        ))}
      </div>
    </div>
  );
  return (
    <div style={{position: 'relative', width: CAL.w, height: CAL.h}}>
      {page(MONTHS[Math.min(6, k + 1)])}
      {k < 6 && page(MONTHS[k], {transformOrigin: '50% 0%', transform: `perspective(800px) rotateX(${f * 120}deg)`, opacity: 1 - clamp01((f - 0.6) * 2.5)})}
      <div style={{position: 'absolute', right: -24, top: -24, padding: '8px 16px', borderRadius: 999, background: '#B5792C', boxShadow: '0 10px 20px -8px rgba(25,43,42,0.5)', opacity: clamp01(flip / 2)}}>
        <Disp size={28} weight={800} color={C.cream} style={{fontVariantNumeric: 'tabular-nums'}}>
          {Math.min(6, Math.max(1, Math.round(flip)))} MONTH{Math.round(flip) > 1 ? 'S' : ''}
        </Disp>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- the evidence
export const EVID = {w: 290, h: 300};
const Tag: React.FC<{children: React.ReactNode; tone?: 'amber' | 'teal'}> = ({children, tone = 'amber'}) => (
  <div style={{display: 'inline-block', padding: '5px 12px', borderRadius: 999, background: tone === 'amber' ? C.amberSoft : C.mintSoft}}>
    <Txt size={16} weight={800} color={tone === 'amber' ? '#8A5A1E' : C.teal} style={{letterSpacing: '0.1em'}}>
      {children}
    </Txt>
  </div>
);
/** Faded opening-day photo (or the fresh version). */
export const PhotoCard: React.FC<{fresh: number; dust: number}> = ({fresh, dust}) => (
  <Card3D w={EVID.w} h={EVID.h} depth={18} radius={30} face={C.paper} edge={EDGE.paper} lift={60} shadowColor="25,43,42">
    <div style={{position: 'absolute', left: 18, right: 18, top: 18, height: 180, borderRadius: 18, overflow: 'hidden', background: lerp(0, 1, fresh) > 0.5 ? '#CFE6EE' : '#E9E2D2'}}>
      <svg width={254} height={180} viewBox="0 0 254 180" style={{filter: `grayscale(${1 - fresh}) sepia(${0.7 * (1 - fresh)}) contrast(${lerp(0.75, 1, fresh)})`, opacity: lerp(0.6, 1, fresh)}}>
        <rect y={130} width={254} height={50} fill="#8DB580" />
        <path d="M50,130 L50,82 L127,30 L204,82 L204,130 Z" fill="#EFE7D8" />
        <path d="M36,88 L127,22 L218,88" stroke="#C9603F" strokeWidth={14} fill="none" strokeLinejoin="round" />
        <rect x={110} y={96} width={34} height={34} fill={C.teal} />
        <circle cx={210} cy={34} r={16} fill="#F2B640" />
        {fresh < 0.5 && <text x={127} y={168} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={16} fill="#6E6A62">GRAND OPENING</text>}
      </svg>
      {dust > 0.01 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={{position: 'absolute', left: 30 + i * 30, top: 60 + ((i * 37) % 70) - dust * 30, width: 22 + (i % 3) * 8, height: 22 + (i % 3) * 8, borderRadius: '50%', background: 'rgba(190,180,160,0.55)', opacity: Math.sin(Math.PI * clamp01(dust)), filter: 'blur(3px)', transform: `scale(${0.5 + dust})`}} />
        ))}
    </div>
    <div style={{position: 'absolute', left: 18, right: 18, bottom: 22}}>
      {fresh > 0.5 ? <Tag tone="teal">NEW: RECENT PROJECT</Tag> : <Tag>LAST PHOTO: OPENING DAY</Tag>}
    </div>
  </Card3D>
);
/** Three unanswered reviews, each with a waiting indicator. */
export const ReviewsCard: React.FC<{shown: number; t: number; replied?: number}> = ({shown, t, replied = 0}) => (
  <Card3D w={EVID.w} h={EVID.h} depth={18} radius={30} face={C.paper} edge={EDGE.paper} lift={60} shadowColor="25,43,42">
    <div style={{position: 'absolute', left: 18, right: 18, top: 18, display: 'flex', flexDirection: 'column', gap: 10}}>
      {[0, 1, 2].map((i) => {
        const q = clamp01(shown - i);
        return (
          <div key={i} style={{height: 64, borderRadius: 16, background: C.ivory, display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', opacity: q, transform: `translateY(${(1 - q) * 16}px)`}}>
            <div style={{width: 36, height: 36, borderRadius: '50%', background: ['#C9603F', '#5C7A74', C.amber][i], display: 'grid', placeItems: 'center'}}>
              <Disp size={18} weight={800} color={C.cream}>
                {['R', 'J', 'M'][i]}
              </Disp>
            </div>
            <div style={{flex: 1}}>
              <Stars size={13} />
              <div style={{width: 96, height: 7, borderRadius: 4, background: C.hair, marginTop: 6}} />
            </div>
            {replied > 0.5 ? (
              <Icon name="check" size={24} color={C.teal} stroke={3} />
            ) : (
              <div style={{display: 'flex', gap: 3}}>
                {[0, 1, 2].map((d) => (
                  <div key={d} style={{width: 7, height: 7, borderRadius: '50%', background: C.amber, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 5 - d * 0.9))}} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
    <div style={{position: 'absolute', left: 18, right: 18, bottom: 22}}>{replied > 0.5 ? <Tag tone="teal">REPLIED</Tag> : <Tag>3 AWAITING A REPLY</Tag>}</div>
  </Card3D>
);
/** Fictional website preview: 404, or the working page. */
export const BrowserCard: React.FC<{open: number; fixed?: number}> = ({open, fixed = 0}) => (
  <Card3D w={EVID.w} h={EVID.h} depth={18} radius={30} face={C.paper} edge={EDGE.paper} lift={60} shadowColor="25,43,42">
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 48, background: C.ivory, display: 'flex', alignItems: 'center', gap: 7, padding: '0 16px'}}>
      {['#E3A79A', C.amber, C.mint].map((c) => (
        <div key={c} style={{width: 11, height: 11, borderRadius: '50%', background: c}} />
      ))}
      <div style={{marginLeft: 8, flex: 1, height: 26, borderRadius: 999, background: C.paper, display: 'flex', alignItems: 'center', padding: '0 10px'}}>
        <Txt size={13} weight={600} color={C.muted}>
          myroofing.example
        </Txt>
      </div>
    </div>
    <div style={{position: 'absolute', left: 18, right: 18, top: 66, height: 150, borderRadius: 16, background: fixed > 0.5 ? C.mintSoft : '#F6EFE4', display: 'grid', placeItems: 'center', transform: `scaleY(${lerp(0.2, 1, open)})`, transformOrigin: '50% 0%'}}>
      {fixed > 0.5 ? (
        <div style={{textAlign: 'center'}}>
          <Disp size={30} weight={800} color={C.teal}>
            PAGE LOADED
          </Disp>
          <div style={{width: 150, height: 9, borderRadius: 5, background: C.mint, margin: '10px auto 0'}} />
        </div>
      ) : (
        <div style={{textAlign: 'center', opacity: clamp01(open * 2 - 0.6)}}>
          <Disp size={64} weight={800} color="#B5792C" style={{lineHeight: 1}}>
            404
          </Disp>
          <Txt size={18} weight={800} color={C.charcoalSoft} style={{letterSpacing: '0.08em', marginTop: 6}}>
            PAGE NOT FOUND
          </Txt>
        </div>
      )}
    </div>
    <div style={{position: 'absolute', left: 18, right: 18, bottom: 22}}>{fixed > 0.5 ? <Tag tone="teal">LINK FIXED</Tag> : <Tag>WEBSITE LINK: BROKEN</Tag>}</div>
  </Card3D>
);

// ---------------------------------------------------------------- the counseling room (minimal)
export const CounselSign: React.FC<{p: number}> = ({p}) => (
  <div style={{padding: '14px 30px', borderRadius: 22, background: C.paper, boxShadow: '0 16px 30px -16px rgba(25,43,42,0.45), inset 0 0 0 3px rgba(23,97,90,0.2)', opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * -30}px)`, textAlign: 'center'}}>
    <Txt size={18} weight={800} color={C.muted} style={{letterSpacing: '0.18em'}}>
      FICTIONAL · SESSION 1
    </Txt>
    <Disp size={40} weight={800} style={{marginTop: 4}}>
      PROFILE <span style={{color: C.teal}}>COUNSELING</span>
    </Disp>
  </div>
);
/** A thriving, well-watered houseplant (bottom-centre at 0,0 of its box). */
export const Plant: React.FC<{w: number; t: number; glow: number}> = ({w, t, glow}) => {
  const sway = Math.sin(t * 1.4) * 3;
  return (
    <svg width={w} height={w * 1.55} viewBox="0 0 100 155" style={{overflow: 'visible'}}>
      {glow > 0.01 && <circle cx={50} cy={60} r={62} fill={`rgba(243,214,138,${0.35 * glow})`} />}
      <g transform={`rotate(${sway} 50 108)`}>
        {[
          [-48, 24, 46],
          [-24, 18, 58],
          [0, 16, 66],
          [24, 18, 58],
          [48, 24, 46],
          [-12, 12, 40],
          [14, 12, 42],
        ].map(([a, rx, ry], i) => (
          <ellipse key={i} cx={50} cy={108 - ry} rx={rx * 0.5} ry={ry * 0.62} fill={i % 2 ? '#3F8A5C' : '#5BAE74'} transform={`rotate(${a} 50 108)`} />
        ))}
      </g>
      <path d="M24,104 L76,104 L70,150 Q50,156 30,150 Z" fill="#C9603F" />
      <rect x={20} y={98} width={60} height={12} rx={5} fill="#B5532F" />
      {glow > 0.3 &&
        [0, 1, 2].map((i) => {
          const u = ((t * 0.7 + i * 0.33) % 1 + 1) % 1;
          return <path key={i} d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z" fill="#F2B640" opacity={Math.sin(Math.PI * u) * glow} transform={`translate(${20 + i * 30} ${30 - u * 20})`} />;
        })}
    </svg>
  );
};

// ---------------------------------------------------------------- the lesson
export type LessonKey = 'info' | 'links' | 'photos' | 'reviews';
export const LESSON_CARDS: Array<{key: LessonKey; n: number; title: string; line: string; icon: IconName; before: string; after: string}> = [
  {key: 'info', n: 1, title: 'ACCURATE INFORMATION', line: 'Business details, hours and contact info', icon: 'clock', before: 'Hours: ??', after: 'Mon–Fri 8–6'},
  {key: 'links', n: 2, title: 'WORKING WEBSITE LINKS', line: 'Help customers reach the right website', icon: 'link', before: '404', after: 'Page loads'},
  {key: 'photos', n: 3, title: 'GENUINE PHOTOS', line: 'Real services, finished projects, the team at work', icon: 'page', before: 'Opening day', after: 'Recent project'},
  {key: 'reviews', n: 4, title: 'CUSTOMER REVIEWS', line: 'Read and reply to genuine customer feedback', icon: 'chat', before: '3 waiting', after: 'Replied'},
];
export const LCARD = {w: 440, h: 340};
export const LessonCard: React.FC<{i: number; fix: number}> = ({i, fix}) => {
  const c = LESSON_CARDS[i];
  return (
    <Card3D w={LCARD.w} h={LCARD.h} depth={20} radius={34} face={C.paper} edge={EDGE.paper} lift={60} shadowColor="25,43,42">
      <div style={{position: 'absolute', left: 26, top: 24, right: 26, display: 'flex', alignItems: 'center', gap: 12}}>
        <div style={{width: 50, height: 50, borderRadius: 15, background: C.teal, display: 'grid', placeItems: 'center', flexShrink: 0}}>
          <Icon name={c.icon} size={28} color={C.cream} />
        </div>
        <Txt size={16} weight={800} color={C.muted} style={{letterSpacing: '0.14em'}}>
          CARD {c.n}
        </Txt>
      </div>
      <div style={{position: 'absolute', left: 26, right: 26, top: 92}}>
        <Disp size={30} weight={800} style={{lineHeight: 1.1}}>
          {c.title}
        </Disp>
        <Txt size={20} weight={600} color={C.muted} style={{marginTop: 8, whiteSpace: 'normal', lineHeight: 1.3}}>
          {c.line}
        </Txt>
      </div>
      {/* the outdated element becomes the updated one */}
      <div style={{position: 'absolute', left: 26, right: 26, bottom: 24, height: 58, borderRadius: 16, background: fix > 0.5 ? C.mintSoft : '#F6EFE4', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', overflow: 'hidden'}}>
        <div style={{position: 'relative', height: 30, flex: 1}}>
          <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - clamp01(fix * 2), transform: `translateY(${-clamp01(fix) * 24}px)`}}>
            <Txt size={22} weight={800} color="#9A6526">
              {c.before}
            </Txt>
          </div>
          <div style={{position: 'absolute', left: 0, top: 0, opacity: clamp01(fix * 2 - 1), transform: `translateY(${(1 - clamp01(fix)) * 24}px)`}}>
            <Txt size={22} weight={800} color={C.teal}>
              {c.after}
            </Txt>
          </div>
        </div>
        <div style={{width: 34, height: 34, borderRadius: '50%', background: fix > 0.5 ? C.teal : 'transparent', border: `3px solid ${fix > 0.5 ? C.teal : C.amber}`, display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.25 * Math.sin(Math.PI * clamp01(fix))})`}}>
          {fix > 0.5 && <Icon name="check" size={20} color={C.cream} stroke={3.4} />}
        </div>
      </div>
    </Card3D>
  );
};

// ---------------------------------------------------------------- weekly check-in
export const WEEK = {w: 600, h: 250};
export const WeeklyCard: React.FC<{p: number; mark: number}> = ({p, mark}) => (
  <Card3D w={WEEK.w} h={WEEK.h} depth={20} radius={34} face={C.paper} edge={EDGE.paper} lift={60} shadowColor="25,43,42">
    <div style={{position: 'absolute', left: 28, top: 24, right: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <Disp size={30} weight={800}>
        WEEKLY <span style={{color: C.teal}}>CHECK-IN</span>
      </Disp>
      <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <Icon name="clock" size={26} color={C.teal} />
        <Txt size={18} weight={800} color={C.teal}>
          REMINDER
        </Txt>
      </div>
    </div>
    <div style={{position: 'absolute', left: 28, right: 28, top: 92, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10}}>
      {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d, i) => (
        <div key={d} style={{height: 118, borderRadius: 18, background: i === 0 ? C.mintSoft : C.ivory, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: i === 0 ? `inset 0 0 0 ${3 * p}px ${C.teal}` : undefined}}>
          <Txt size={16} weight={800} color={i === 0 ? C.teal : C.muted} style={{letterSpacing: '0.08em'}}>
            {d}
          </Txt>
          {i === 0 && (
            <div style={{width: 36, height: 36, borderRadius: '50%', background: C.teal, display: 'grid', placeItems: 'center', transform: `scale(${clamp01(mark)})`}}>
              <Icon name="check" size={22} color={C.cream} stroke={3.4} />
            </div>
          )}
        </div>
      ))}
    </div>
  </Card3D>
);

// ---------------------------------------------------------------- Linda
export const LINDA = {w: 640, h: 280};
export const LindaCard: React.FC<{t: number}> = ({t}) => (
  <Card3D w={LINDA.w} h={LINDA.h} depth={20} radius={34} face={C.paper} edge={EDGE.paper} lift={60} shadowColor="25,43,42">
    <div style={{position: 'absolute', left: 30, top: 28, right: 30, display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 64, height: 64, borderRadius: '50%', background: '#C9603F', display: 'grid', placeItems: 'center'}}>
        <Disp size={32} weight={800} color={C.cream}>
          L
        </Disp>
      </div>
      <div style={{flex: 1}}>
        <Disp size={34} weight={800}>
          LINDA
        </Disp>
        <div style={{marginTop: 4}}>
          <Stars size={24} />
        </div>
      </div>
      <div style={{padding: '4px 12px', borderRadius: 999, background: C.ivory}}>
        <Txt size={14} weight={800} color={C.muted} style={{letterSpacing: '0.12em'}}>
          ILLUSTRATIVE
        </Txt>
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, right: 30, top: 118}}>
      <Disp size={36} weight={700} color={C.charcoalSoft}>
        &ldquo;Great service. Thank you!&rdquo;
      </Disp>
    </div>
    <div style={{position: 'absolute', left: 30, bottom: 26, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999, background: C.amberSoft}}>
      <div style={{display: 'flex', gap: 4}}>
        {[0, 1, 2].map((d) => (
          <div key={d} style={{width: 8, height: 8, borderRadius: '50%', background: '#B5792C', opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - d * 0.9))}} />
        ))}
      </div>
      <Txt size={18} weight={800} color="#8A5A1E" style={{letterSpacing: '0.12em'}}>
        AWAITING RESPONSE
      </Txt>
    </div>
  </Card3D>
);
/** A playful waiting clock with a tiny cartoon skeleton leaning on it (fictional, minimal). */
export const WaitingSkeleton: React.FC<{w: number; t: number; p: number}> = ({w, t, p}) => {
  const tick = Math.floor(t * 2) * 30;
  const nod = Math.sin(t * 3) * 3;
  return (
    <svg width={w} height={w * 0.62} viewBox="0 0 260 160" style={{overflow: 'visible', opacity: clamp01(p * 2)}}>
      {/* clock */}
      <g transform="translate(70 84)">
        <circle r={58} fill={C.paper} stroke={C.charcoal} strokeWidth={6} />
        {[0, 90, 180, 270].map((a) => (
          <rect key={a} x={-3} y={-50} width={6} height={10} rx={3} fill={C.muted} transform={`rotate(${a})`} />
        ))}
        <rect x={-3} y={-36} width={6} height={36} rx={3} fill={C.charcoal} transform={`rotate(${tick})`} />
        <rect x={-3} y={-26} width={6} height={26} rx={3} fill="#B5792C" transform={`rotate(${tick / 12 + 60})`} />
        <circle r={6} fill={C.charcoal} />
      </g>
      {/* skeleton: skull, spine, ribs, stick limbs — leaning on the clock, chin on hand */}
      <g transform={`translate(190 30) rotate(${nod} 0 60)`} stroke={C.charcoal} strokeLinecap="round" fill="none">
        <circle cx={0} cy={0} r={22} fill="#FBFAF6" strokeWidth={4} />
        <circle cx={-8} cy={-2} r={5} fill={C.charcoal} stroke="none" />
        <circle cx={8} cy={-2} r={5} fill={C.charcoal} stroke="none" />
        <path d="M-7,12 L7,12" strokeWidth={3} />
        <path d="M0,22 L0,82" strokeWidth={5} />
        {[36, 48, 60].map((y) => (
          <path key={y} d={`M-14,${y} Q0,${y + 6} 14,${y}`} strokeWidth={4} />
        ))}
        <path d="M0,40 L-30,58 L-38,36" strokeWidth={5} strokeLinejoin="round" />
        <path d="M0,40 L22,62" strokeWidth={5} />
        <path d="M0,82 L-14,124 M0,82 L14,124" strokeWidth={5} />
      </g>
    </svg>
  );
};
