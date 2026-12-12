import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame} from 'remotion';
import {C} from './theme';
import {FPS, Q, pr} from './timing';
import {Captions} from './components/Text';
import {Set8} from './scenes/Set8';
import {Lesson8} from './scenes/Lesson8';
import {Outro8} from './scenes/Outro8';

export type EpisodeProps = {voSrc: string | null; musicSrc: string | null; sfxSrc: string | null};

// The set (complaint → the profile wakes → evidence → counseling), the lesson, back to the set
// (weekly check-in, Linda), the outro.
export const Episode: React.FC<EpisodeProps> = ({voSrc, musicSrc, sfxSrc}) => {
  const t = useCurrentFrame() / FPS;
  const on = (a: number, b: number) => t >= a && t < b;
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      {on(0, Q.lessonIn + 0.4) && <Set8 t={t} />}
      {on(Q.lessonIn - 0.1, Q.lessonOut + 0.25) && <Lesson8 t={t} />}
      {on(Q.lessonOut - 0.3, Q.outro + 0.4) && <Set8 t={t} fade={pr(t, Q.lessonOut - 0.3, 0.35)} />}
      {on(Q.outro - 0.05, 999) && <Outro8 t={t} />}
      <Captions t={t} hideFrom={Q.outro} />
      {voSrc && <Audio src={voSrc} />}
      {musicSrc && <Audio src={musicSrc} volume={0.3} />}
      {sfxSrc && <Audio src={sfxSrc} />}
    </AbsoluteFill>
  );
};
