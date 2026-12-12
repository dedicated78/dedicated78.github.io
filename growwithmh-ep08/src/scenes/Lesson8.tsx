import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT_DISPLAY} from '../theme';
import {EZ, Q, lerp, pr} from '../timing';
import {Obj} from '../components/Card3D';
import {Txt} from '../props/Props';
import {LCARD, LessonCard} from '../props/Ep08Props';
import {Studio, World} from './common';

// GrowwithMH lesson (narrator): a profile isn't a one-time setup. Four practical maintenance cards, each
// turning its outdated element into the updated one. No ranking or traffic claims.
const GRID = [
  {x: 300, y: 770},
  {x: 780, y: 770},
  {x: 300, y: 1140},
  {x: 780, y: 1140},
];
export const Lesson8: React.FC<{t: number}> = ({t}) => {
  const inP = pr(t, Q.lessonIn - 0.05, 0.35);
  const outP = pr(t, Q.lessonOut - 0.2, 0.35, EZ.in);
  const head = pr(t, Q.lessonIn + 0.2, 0.4, EZ.back); // right after the set's last kicker has cleared
  const sub = pr(t, Q.oneTime - 0.1, 0.4, EZ.back);
  const at = [Q.accurate, Q.links, Q.photos12, Q.reviews12];
  return (
    <AbsoluteFill style={{opacity: inP * (1 - outP)}}>
      <Studio haloX={540} haloY={760} floorY={1600} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 300, textAlign: 'center', opacity: Math.min(1, head * 2), transform: `translateY(${(1 - head) * 30}px)`}}>
        <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 66, lineHeight: 1.08, color: C.charcoal}}>
          SET IT UP.
        </div>
        <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 66, lineHeight: 1.08, color: C.teal, opacity: Math.min(1, sub * 2), transform: `scale(${lerp(0.9, 1, sub)})`}}>
          KEEP IT ACCURATE.
        </div>
      </div>
      <World cam={{x: 540, y: 960, s: lerp(1.02, 1, pr(t, Q.lessonIn, 8, EZ.linear))}}>
        {GRID.map((g, i) => {
          const p = pr(t, at[i] - 0.25, 0.45, EZ.back);
          if (p <= 0.01) return null;
          return (
            <Obj key={i} cx={g.x} cy={g.y} w={LCARD.w} h={LCARD.h} pose={{s: lerp(0.6, 1, p), z: lerp(-250, 0, p), rx: lerp(35, 3, p), ry: Math.sin(t * 0.8 + i) * 2}}>
              <div style={{opacity: Math.min(1, p * 2)}}>
                <LessonCard i={i} fix={pr(t, at[i] + 0.35, 0.5, EZ.inOut)} />
              </div>
            </Obj>
          );
        })}
      </World>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1336, textAlign: 'center', opacity: pr(t, Q.reviews12 + 0.6, 0.4)}}>
        <Txt size={22} weight={700} color={C.muted}>
          Keeps your profile useful and reliable. No ranking is guaranteed.
        </Txt>
      </div>
    </AbsoluteFill>
  );
};
