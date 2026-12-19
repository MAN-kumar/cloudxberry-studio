import React from 'react';
import { BeatCue, MoodPalette, SceneSpecV2 } from '../types/episode';
import { SampleCustomMetaphor } from './SampleCustomMetaphor';

export interface CustomSceneComponentProps {
  scene: SceneSpecV2;
  palette: MoodPalette;
  props: Record<string, unknown>;
  beats?: BeatCue[];
}

export const CUSTOM_SCENE_REGISTRY: Record<string, React.FC<CustomSceneComponentProps>> = {
  SampleCustomMetaphor,
};
