export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type LightingId =
  | 'golden-hour'
  | 'blue-hour'
  | 'harsh-midday'
  | 'overcast'
  | 'rain-mist'
  | 'night-city'
  | 'window-light';

export type AppTab = 'guide' | 'viewfinder' | 'sun-clock' | 'shot-list' | 'library';

export type OverlayType =
  | 'thirds'
  | 'golden'
  | 'level'
  | 'cinema-bars'
  | 'safe-zone'
  | 'crosshair';

export type MotionPathKind =
  | 'push-in'
  | 'pull-back'
  | 'low-glide'
  | 'arc-orbit'
  | 'tilt-up'
  | 'pedestal-rise'
  | 'lateral-slide'
  | 'foreground-wipe'
  | 'top-down-drift'
  | 'breathing-handheld'
  | 'whip-reveal'
  | 'locked-hyperlapse';

export interface SeasonProfile {
  id: SeasonId;
  label: string;
  monthsNorth: string;
  monthsSouth: string;
  sunAngle: string;
  lightCharacter: string;
  colorTempRange: string;
  directorTip: string;
  imageUrl: string;
  accentHex: string;
}

export interface LightingProfile {
  id: LightingId;
  label: string;
  shortLabel: string;
  kelvin: string;
  evDefault: string;
  contrast: string;
  summary: string;
  iphoneTrick: string;
  preferredLenses: string[];
  imageUrl: string;
  accentHex: string;
}

export interface CameraSettings {
  lens: string;
  format: string;
  fps: string;
  evOffset: string;
  mode: string;
  focusLock: string;
  style: string;
  whiteBalance: string;
}

export interface CameraMovement {
  id: string;
  name: string;
  subtitle: string;
  category: 'Gimbal-Free' | 'Depth & Parallax' | 'Reveal' | 'Atmospheric';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationSec: number;
  pace: string;
  pathKind: MotionPathKind;
  bestSeasons: SeasonId[];
  bestLighting: LightingId[];
  description: string;
  whyItWorks: string;
  gripTechnique: string;
  steps: string[];
  commonMistake: string;
  bestSubjects: string[];
  settings: CameraSettings;
  svgPath: string;
  startPoint: {x: number; y: number};
  endPoint: {x: number; y: number};
}

export interface ShotListItem {
  id: string;
  movementId: string;
  movementName: string;
  season: SeasonId;
  lighting: LightingId;
  lens: string;
  format: string;
  note: string;
  location: string;
  completed: boolean;
  createdAt: number;
}

export interface CityPreset {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  utcOffset: number;
}

export interface SolarWindow {
  id: LightingId;
  label: string;
  startMin: number | null;
  endMin: number | null;
  description: string;
}

export interface HourlySolarPoint {
  hour: number;
  elevation: number;
  azimuth: number;
  lightingId: LightingId;
  lightingLabel: string;
}

export interface DailySolarSummary {
  sunriseMin: number | null;
  sunsetMin: number | null;
  solarNoonMin: number;
  maxElevation: number;
  dayLengthHours: number;
  windows: SolarWindow[];
  hourly: HourlySolarPoint[];
}

export interface FieldChecklistItem {
  id: string;
  title: string;
  detail: string;
  category: 'Camera' | 'Exposure' | 'Motion';
}
