import {LightingId} from './camera';

export interface RecognizedObject {
  label: string;
  role: string;
  detail: string;
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface PhotoSuggestion {
  area: 'Framing' | 'Exposure' | 'Lighting' | 'Angle' | 'Focus' | 'Cleanup';
  title: string;
  tip: string;
}

export interface SceneAnalysisResult {
  sceneTitle: string;
  sceneCategory: string;
  sceneSummary: string;
  lightingRead: string;
  detectedLightingId: LightingId;
  objects: RecognizedObject[];
  suggestions: PhotoSuggestion[];
  iphoneSettings: {
    lens: string;
    mode: string;
    evAdjustment: string;
    focusPoint: string;
    whiteBalanceTip: string;
  };
  recommendedMovementId: string;
  movementReason: string;
}
