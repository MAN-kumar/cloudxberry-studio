import React from 'react';
import { BeatCue, MoodPalette, SceneSpecV2 } from '../types/episode';
import { SampleCustomMetaphor } from './SampleCustomMetaphor';
import { AcousticWaveHarmonics } from './AcousticWaveHarmonics';
import { VinylThreeMinuteTimer } from './VinylThreeMinuteTimer';
import { SongStructureTimeline } from './SongStructureTimeline';
import { GenreFamilyTreeCanvas } from './GenreFamilyTreeCanvas';
import { LoudnessWaveformCompare } from './LoudnessWaveformCompare';
import { SensingBeyondHumanScene } from './SensingBeyondHumanScene';
import { MantisShrimpSpectrumScene } from './MantisShrimpSpectrumScene';
import { BatEcholocationCaveScene } from './BatEcholocationCaveScene';
import { CuttlefishSkinWaveScene } from './CuttlefishSkinWaveScene';
import { SeaTurtleMagneticsScene } from './SeaTurtleMagneticsScene';
import { SharedWorldsFinaleScene } from './SharedWorldsFinaleScene';

export interface CustomSceneComponentProps {
  scene: SceneSpecV2;
  palette: MoodPalette;
  props: Record<string, unknown>;
  beats?: BeatCue[];
}

export const CUSTOM_SCENE_REGISTRY: Record<string, React.FC<CustomSceneComponentProps>> = {
  SampleCustomMetaphor,
  AcousticWaveHarmonics,
  VinylThreeMinuteTimer,
  SongStructureTimeline,
  GenreFamilyTreeCanvas,
  LoudnessWaveformCompare,
  SensingBeyondHumanScene,
  MantisShrimpSpectrumScene,
  BatEcholocationCaveScene,
  CuttlefishSkinWaveScene,
  SeaTurtleMagneticsScene,
  SharedWorldsFinaleScene,
};
