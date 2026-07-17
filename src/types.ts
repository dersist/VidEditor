/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TitleWord {
  text: string;
  color: string;
  outlineColor: string;
  hasOutline: boolean;
  fontWeight: string;
}

export interface TitleSettings {
  text: string;
  words: TitleWord[];
  fontSize: number;
  x: number; // Percentage of canvas width (0-100)
  y: number; // Percentage of canvas height (0-100)
  rotation: number; // Degrees (-180 to 180)
  scale: number; // Multiplier
  lineSpacing: number;
}

export interface RankItem {
  id: string;
  rankNumber: number;
  label: string;
  textColor: string;
  outlineColor: string;
  hasOutline: boolean;
  glow: boolean;
  glowColor: string;
  fontSize: number;
  font: string;
  x: number; // Percentage of canvas width (0-100)
  y: number; // Percentage of canvas height (0-100)
}

export interface Clip {
  id: string;
  url: string; // Object URL or Stock URL
  fileName: string;
  duration: number; // in seconds
  trimStart: number; // in seconds
  trimEnd: number; // in seconds
  volume: number; // 0 to 1
  xOffset: number; // Manual crop adjustment X (-100 to 100)
  yOffset: number; // Manual crop adjustment Y (-100 to 100)
  scale: number; // Zoom level (1 to 3)
}

export type TransitionType = 'hard cut' | 'fade' | 'zoom' | 'swipe' | 'push';
export type TransitionSFX = 'whoosh' | 'pop' | 'click' | 'impact' | 'none';

export interface TransitionSettings {
  type: TransitionType;
  duration: number; // in seconds
  sfx: TransitionSFX;
  sfxVolume: number; // 0 to 1
}

export interface AudioSettings {
  bgmUrl: string | null;
  bgmFileName: string;
  bgmVolume: number; // 0 to 1
  loop: boolean;
  fadeIn: boolean;
  fadeOut: boolean;
  originalVolume: number; // 0 to 1
}

export interface AutoEffects {
  cameraShake: boolean;
  shakeIntensity: number; // 1 to 5
  subtleZoom: boolean;
  slightMovement: boolean;
  sharpen: boolean;
  contrastBoost: boolean;
  saturationBoost: boolean;
}

export interface Template {
  id: string;
  name: string;
  titleSettings: TitleSettings;
  ranks: RankItem[];
  transitionSettings: TransitionSettings;
  audioSettings: AudioSettings;
  effects: AutoEffects;
}

export interface ExportHistoryItem {
  id: string;
  fileName: string;
  timestamp: string;
  duration: string;
  url: string;
  size: string;
}
