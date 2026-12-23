export type RoomThemeId = 'iron-man' | 'captain-america' | 'thor-storm' | 'iron-spider';

export interface RoomTheme {
  id: RoomThemeId;
  name: string;
  heroTag: string;
  isDay: boolean;
  rgbPrimary: string;
  rgbSecondary: string;
  rgbTertiary: string;
  hexColors: [string, string, string];
  pcFanColor: string;
  signColor: string;
  lampColor: string;
  lampIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  floorInner: string;
  floorOuter: string;
}

export const ROOM_THEMES: Record<RoomThemeId, RoomTheme> = {
  'iron-man': {
    id: 'iron-man',
    name: 'Mark 85',
    heroTag: 'DVEEJ LABS // MK-85',
    isDay: false,
    rgbPrimary: '#ef4444',
    rgbSecondary: '#38bdf8',
    rgbTertiary: '#f59e0b',
    hexColors: ['#ef4444', '#f59e0b', '#38bdf8'],
    pcFanColor: '#38bdf8',
    signColor: '#f59e0b',
    lampColor: '#ffbf73',
    lampIntensity: 4.8,
    ambientColor: '#dce6f5',
    ambientIntensity: 0.44,
    sunColor: '#93c5fd',
    sunIntensity: 0.72,
    floorInner: '#1c1518',
    floorOuter: '#05060b',
  },
  'captain-america': {
    id: 'captain-america',
    name: 'Vibranium',
    heroTag: 'SHIELD // SECTOR-01',
    isDay: false,
    rgbPrimary: '#3b82f6',
    rgbSecondary: '#ef4444',
    rgbTertiary: '#e2e8f0',
    hexColors: ['#3b82f6', '#ef4444', '#93c5fd'],
    pcFanColor: '#3b82f6',
    signColor: '#60a5fa',
    lampColor: '#ffc88a',
    lampIntensity: 4.2,
    ambientColor: '#d0e2ff',
    ambientIntensity: 0.45,
    sunColor: '#60a5fa',
    sunIntensity: 0.75,
    floorInner: '#131724',
    floorOuter: '#04060c',
  },
  'thor-storm': {
    id: 'thor-storm',
    name: 'Mjolnir',
    heroTag: 'ASGARD // STORMBRINGER',
    isDay: false,
    rgbPrimary: '#38bdf8',
    rgbSecondary: '#818cf8',
    rgbTertiary: '#fbbf24',
    hexColors: ['#38bdf8', '#818cf8', '#e0f2fe'],
    pcFanColor: '#38bdf8',
    signColor: '#38bdf8',
    lampColor: '#ffd29a',
    lampIntensity: 4.0,
    ambientColor: '#cde4ff',
    ambientIntensity: 0.46,
    sunColor: '#7dd3fc',
    sunIntensity: 0.8,
    floorInner: '#121826',
    floorOuter: '#04060d',
  },
  'iron-spider': {
    id: 'iron-spider',
    name: 'Iron Spider',
    heroTag: 'AVENGERS // MULTIVERSE',
    isDay: false,
    rgbPrimary: '#ef4444',
    rgbSecondary: '#fbbf24',
    rgbTertiary: '#38bdf8',
    hexColors: ['#ef4444', '#fbbf24', '#38bdf8'],
    pcFanColor: '#ef4444',
    signColor: '#ef4444',
    lampColor: '#ffba75',
    lampIntensity: 4.4,
    ambientColor: '#e4d6e8',
    ambientIntensity: 0.42,
    sunColor: '#93c5fd',
    sunIntensity: 0.68,
    floorInner: '#1d1419',
    floorOuter: '#05050a',
  },
};

export const THEME_ORDER: RoomThemeId[] = [
  'iron-man',
  'captain-america',
  'thor-storm',
  'iron-spider',
];

export interface RoomCustomization {
  themeId: RoomThemeId;
  customAccent: string | null;
  lampOn: boolean;
  arcReactorBoost: boolean;
  fanProfile: 'silent' | 'gaming' | 'overclock';
  suitFormation: 'cycle' | 'exploded' | 'assembled';
  autoOrbit: boolean;
}

export const ACCENT_SWATCHES = [
  { label: 'Default Hero', value: null, preview: 'linear-gradient(135deg,#ef4444,#38bdf8)' },
  { label: 'Arc Cyan', value: '#38bdf8', preview: '#38bdf8' },
  { label: 'Dveej Red', value: '#ef4444', preview: '#ef4444' },
  { label: 'Titanium Gold', value: '#f59e0b', preview: '#f59e0b' },
  { label: 'Vibranium Violet', value: '#a78bfa', preview: '#a78bfa' },
  { label: 'Gamma Emerald', value: '#10b981', preview: '#10b981' },
];
