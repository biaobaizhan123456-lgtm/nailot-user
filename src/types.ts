/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type NailShape = 'round' | 'square' | 'almond' | 'coffin' | 'stiletto';
export type NailLength = 'short' | 'medium' | 'long' | number;
export type SceneLight = 'indoor' | 'outdoor' | 'sunlight' | 'warm';

export interface CustomStyleParams {
  patternType: 'solid' | 'gradient' | 'french' | 'cateye' | 'marble' | 'embellished';
  shimmerLevel: number;
  transparency: 'jelly' | 'opaque';
  primaryColor: string;
  secondaryColor: string;
  decalsDescription?: string;
}

export type SurchargeCraftType = 'gradient' | 'metal_beads' | 'acetate' | 'hand_painted';

export interface SurchargeItem {
  type: SurchargeCraftType;
  name: string;
  detected: boolean;
  confidence: number;
  reason: string;
}

export interface NailStyle {
  id: string;
  name: string;
  category: string;
  image: string; // generated texture or design visual representation
  tags: string[];
  rating: number;
  description: string;
  colors: string[];
  isCustomUploaded?: boolean;
  customParams?: CustomStyleParams;
  texturePatches?: Array<{ x: number; y: number; w: number; h: number }>;
  surchargeItems?: SurchargeItem[];
  aiAnalyzed?: boolean;
  aiSource?: string;
}

export interface NailCoordinate {
  x: number;      // 0 to 100 percentage
  y: number;      // 0 to 100 percentage
  width: number;  // scale factor (e.g. 5 to 15)
  height: number; // scale factor (e.g. 8 to 20)
  angle: number;  // rotation in degrees (-45 to 45)
  visible: boolean;
}

export interface HandNailsCoordinates {
  thumb: NailCoordinate;
  index: NailCoordinate;
  middle: NailCoordinate;
  ring: NailCoordinate;
  pinky: NailCoordinate;
}

export interface HandAnalysisResult {
  success: boolean;
  source: string;
  handType: string;
  handDescription: string;
  skinTone: string;
  skinToneDescription: string;
  nails: HandNailsCoordinates;
  recommendations: string[];
  calibrated: boolean;
}

export interface TryonResult {
  handImage: string; // raw base64
  style: NailStyle;
  shape: NailShape;
  length: NailLength;
  scene: SceneLight;
  brightness: number;
  opacity: number;
  moreWhitening: boolean;
  moreDaily: boolean;
  coordinates: HandNailsCoordinates;
  aiFeedback?: string;
  timestamp: string;
}

export interface TryonHistoryItem {
  id: string;
  styleName: string;
  shape: NailShape;
  length: NailLength;
  scene: SceneLight;
  handImage: string; // Thumbnail or original
  renderedImage: string; // The Canvas export
  timestamp: string;
}
