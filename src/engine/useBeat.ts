import { spring } from 'remotion';
import { BeatCue, WordTimestamp } from '../types/episode';

export interface ResolvedBeat {
  id: string;
  startSec: number;
  startFrame: number;
  isActive: boolean;
  progress: number;
  cue: BeatCue;
}

const normalizeToken = (raw: string): string =>
  raw.toLowerCase().replace(/[^a-z0-9]/g, '');

export const findPhraseTimeSec = (
  words: WordTimestamp[] | undefined,
  phrase: string | undefined,
): number | null => {
  if (!words || words.length === 0 || !phrase || !phrase.trim()) {
    return null;
  }

  const targetTokens = phrase
    .trim()
    .split(/\s+/)
    .map(normalizeToken)
    .filter(Boolean);

  if (targetTokens.length === 0) {
    return null;
  }

  const normWords = words.map((w) => ({
    token: normalizeToken(w.word),
    start: w.start,
  }));

  for (let i = 0; i <= normWords.length - targetTokens.length; i++) {
    let allMatch = true;
    for (let j = 0; j < targetTokens.length; j++) {
      if (normWords[i + j].token !== targetTokens[j]) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      return normWords[i].start;
    }
  }

  // Fallback: match the longest distinctive keyword in the phrase
  const longestTarget = [...targetTokens].sort((a, b) => b.length - a.length)[0];
  if (longestTarget && longestTarget.length >= 4) {
    const hit = normWords.find((w) => w.token === longestTarget);
    if (hit) {
      return hit.start;
    }
  }

  return null;
};

export const resolveSceneBeats = (
  beats: BeatCue[] | undefined,
  words: WordTimestamp[] | undefined,
  durationInSeconds: number,
  fps: number,
  currentFrame: number,
  springDamping = 20,
): ResolvedBeat[] => {
  if (!beats || beats.length === 0) {
    return [];
  }

  const usableSpan = Math.max(1.5, durationInSeconds - 1.2);
  let lastSec = 0;

  return beats.map((cue, idx) => {
    const matched = findPhraseTimeSec(words, cue.triggerPhrase);
    let startSec: number;

    if (matched !== null) {
      startSec = matched;
    } else if (typeof cue.atSec === 'number') {
      startSec = cue.atSec;
    } else {
      startSec = idx === 0 ? 0.25 : (idx / Math.max(1, beats.length)) * usableSpan;
    }

    if (idx > 0 && startSec < lastSec + 0.15) {
      startSec = lastSec + 0.15;
    }
    lastSec = startSec;

    const startFrame = Math.max(0, Math.round(startSec * fps));
    const isActive = currentFrame >= startFrame;
    const progress = isActive
      ? spring({
          frame: currentFrame - startFrame,
          fps,
          config: { damping: springDamping, stiffness: 150, mass: 0.8 },
        })
      : 0;

    return {
      id: cue.id,
      startSec,
      startFrame,
      isActive,
      progress,
      cue,
    };
  });
};

export const getActiveBeat = (resolved: ResolvedBeat[]): ResolvedBeat | null => {
  let active: ResolvedBeat | null = null;
  for (const beat of resolved) {
    if (beat.isActive) {
      active = beat;
    }
  }
  return active;
};
