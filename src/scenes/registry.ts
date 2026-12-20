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
import { SlackApprovalHookScene, FullCircleFinaleScene } from './SlackApprovalHookScene';
import { AgentNaiveLoopScene, AmbiguousTimeoutScene } from './AgentLoopSimulatorScene';
import { IdempotencyStateMachineScene } from './IdempotencyStateMachineScene';
import { LlmKeyDriftTwistScene, DeterministicKeyFunnelScene } from './LlmKeyDriftTwistScene';
import { OutboxCdcFlowScene } from './OutboxCdcFlowScene';
import { FencingTokenGateScene } from './FencingTokenGateScene';
import { SafetyCircuitBreakerScene } from './SafetyCircuitBreakerScene';
import { HttpPlaintextLeakScene } from './HttpPlaintextLeakScene';
import { SharedKeyTrapScene } from './SharedKeyTrapScene';
import { DiffieHellmanBeakersScene } from './DiffieHellmanBeakersScene';
import { MitmExchangeAttackScene } from './MitmExchangeAttackScene';
import { CertificateChainScene } from './CertificateChainScene';
import { AesGcmTamperTagScene } from './AesGcmTamperTagScene';
import { Tls13HandshakeScene } from './Tls13HandshakeScene';
import { LiveStressTestFinaleScene } from './LiveStressTestFinaleScene';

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
  SlackApprovalHookScene,
  AgentNaiveLoopScene,
  AmbiguousTimeoutScene,
  IdempotencyStateMachineScene,
  LlmKeyDriftTwistScene,
  DeterministicKeyFunnelScene,
  OutboxCdcFlowScene,
  FencingTokenGateScene,
  SafetyCircuitBreakerScene,
  FullCircleFinaleScene,
  HttpPlaintextLeakScene,
  SharedKeyTrapScene,
  DiffieHellmanBeakersScene,
  MitmExchangeAttackScene,
  CertificateChainScene,
  AesGcmTamperTagScene,
  Tls13HandshakeScene,
  LiveStressTestFinaleScene,
};
