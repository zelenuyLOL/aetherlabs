export type SceneMode = 'core' | 'wave' | 'shards';
export type AccentTheme = 'indigo' | 'cyan' | 'silver';

export interface SceneSettings {
  mode: SceneMode;
  accent: AccentTheme;
  explode: number; // 0 to 1
  motionSpeed: number; // 0.2 to 2.0
  paused: boolean;
}

export const DEFAULT_SCENE_SETTINGS: SceneSettings = {
  mode: 'core',
  accent: 'indigo',
  explode: 0.12,
  motionSpeed: 1.0,
  paused: false,
};

export interface AccentPalette {
  id: AccentTheme;
  label: string;
  primaryHex: string;
  secondaryHex: string;
  rimHex: string;
  fillHex: string;
  baseHex: string;
  spotRgba: string;
  spotBorderRgba: string;
  swatchClass: string;
}

export const ACCENT_PALETTES: Record<AccentTheme, AccentPalette> = {
  indigo: {
    id: 'indigo',
    label: 'Електричний індиго',
    primaryHex: '#6366F1',
    secondaryHex: '#EC4899',
    rimHex: '#818CF8',
    fillHex: '#38BDF8',
    baseHex: '#1E1B4B',
    spotRgba: 'rgba(99, 102, 241, 0.2)',
    spotBorderRgba: 'rgba(129, 140, 248, 0.62)',
    swatchClass: 'bg-indigo-500',
  },
  cyan: {
    id: 'cyan',
    label: 'Кібер-ціан',
    primaryHex: '#00F5D4',
    secondaryHex: '#3B82F6',
    rimHex: '#2DD4BF',
    fillHex: '#60A5FA',
    baseHex: '#082F49',
    spotRgba: 'rgba(0, 245, 212, 0.16)',
    spotBorderRgba: 'rgba(45, 212, 191, 0.6)',
    swatchClass: 'bg-teal-300',
  },
  silver: {
    id: 'silver',
    label: 'Рідке срібло',
    primaryHex: '#CBD5E1',
    secondaryHex: '#6366F1',
    rimHex: '#E2E8F0',
    fillHex: '#94A3B8',
    baseHex: '#1E293B',
    spotRgba: 'rgba(226, 232, 240, 0.15)',
    spotBorderRgba: 'rgba(226, 232, 240, 0.55)',
    swatchClass: 'bg-slate-300',
  },
};

export interface ChoreographyPose {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  ringSpread: number;
  rimIntensity: number;
}

interface Keyframe extends ChoreographyPose {
  scroll: number;
}

export const SCROLL_KEYFRAMES: Keyframe[] = [
  {
    scroll: 0.0,
    x: 2.35,
    y: 0.08,
    z: 0.0,
    rotX: 0.22,
    rotY: -0.35,
    rotZ: 0.08,
    scale: 1.0,
    ringSpread: 0.0,
    rimIntensity: 2.8,
  },
  {
    scroll: 0.22,
    x: 0.9,
    y: -0.15,
    z: -1.45,
    rotX: 0.55,
    rotY: 0.65,
    rotZ: -0.18,
    scale: 0.82,
    ringSpread: 0.22,
    rimIntensity: 2.2,
  },
  {
    scroll: 0.48,
    x: -2.45,
    y: 0.12,
    z: -0.7,
    rotX: -0.25,
    rotY: 1.75,
    rotZ: 0.24,
    scale: 0.92,
    ringSpread: 0.45,
    rimIntensity: 3.1,
  },
  {
    scroll: 0.74,
    x: 1.9,
    y: 0.04,
    z: -0.35,
    rotX: 0.38,
    rotY: 3.15,
    rotZ: -0.12,
    scale: 1.04,
    ringSpread: 0.32,
    rimIntensity: 3.2,
  },
  {
    scroll: 1.0,
    x: 0.0,
    y: 0.22,
    z: -2.6,
    rotX: 0.16,
    rotY: 4.45,
    rotZ: 0.04,
    scale: 0.76,
    ringSpread: 0.55,
    rimIntensity: 2.4,
  },
];

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Frame-rate independent exponential damping identical in behavior to THREE.MathUtils.damp.
 */
export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  const clampedDt = Math.max(0, Math.min(dt, 0.25));
  return lerp(current, target, 1 - Math.exp(-lambda * clampedDt));
}

/**
 * Evaluates the scroll choreography pose at normalized scroll progress [0..1].
 * On narrow screens, x offset is damped toward center so the subject stays framed.
 */
export function evaluateScrollPose(
  scrollProgress: number,
  viewportAspect = 1.6,
  extraExplode = 0,
): ChoreographyPose {
  const t = clamp01(scrollProgress);
  let from = SCROLL_KEYFRAMES[0];
  let to = SCROLL_KEYFRAMES[SCROLL_KEYFRAMES.length - 1];

  for (let i = 0; i < SCROLL_KEYFRAMES.length - 1; i++) {
    const a = SCROLL_KEYFRAMES[i];
    const b = SCROLL_KEYFRAMES[i + 1];
    if (t >= a.scroll && t <= b.scroll) {
      from = a;
      to = b;
      break;
    }
  }

  const span = Math.max(0.0001, to.scroll - from.scroll);
  const localT = smoothstep((t - from.scroll) / span);
  const isMobile = viewportAspect < 0.9;
  const xFactor = isMobile ? 0.16 : viewportAspect < 1.25 ? 0.62 : 1.0;

  return {
    x: lerp(from.x, to.x, localT) * xFactor,
    y: lerp(from.y, to.y, localT) + (isMobile ? 0.45 : 0),
    z: lerp(from.z, to.z, localT) + (isMobile ? -2.0 : 0),
    rotX: lerp(from.rotX, to.rotX, localT),
    rotY: lerp(from.rotY, to.rotY, localT),
    rotZ: lerp(from.rotZ, to.rotZ, localT),
    scale: lerp(from.scale, to.scale, localT) * (isMobile ? 0.74 : 1.0),
    ringSpread: clamp01(lerp(from.ringSpread, to.ringSpread, localT) + extraExplode * 0.75),
    rimIntensity: lerp(from.rimIntensity, to.rimIntensity, localT),
  };
}

export function computeScrollProgress(
  scrollY: number,
  documentHeight: number,
  viewportHeight: number,
): number {
  const scrollable = Math.max(1, documentHeight - viewportHeight);
  return clamp01(scrollY / scrollable);
}

export function computeSpotlightCoords(
  clientX: number,
  clientY: number,
  rectLeft: number,
  rectTop: number,
): { x: number; y: number } {
  return {
    x: Math.round(clientX - rectLeft),
    y: Math.round(clientY - rectTop),
  };
}
