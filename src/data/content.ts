export interface MetricItem {
  value: string;
  label: string;
  context: string;
}

export interface CapabilityItem {
  index: string;
  title: string;
  summary: string;
  detail: string;
  wide?: boolean;
  glyph: 'shader' | 'scroll' | 'pacing' | 'material' | 'instancing' | 'funnel';
}

export interface CaseStudyItem {
  id: string;
  index: string;
  client: string;
  title: string;
  category: 'Product Launch' | 'WebGL Engine';
  outcome: string;
  timeframe: string;
  quote: string;
  author: string;
  role: string;
}

export const KEY_METRICS: MetricItem[] = [
  {
    value: '99.98%',
    label: 'Runtime uptime',
    context: 'Measured across global edge launches over 12 months',
  },
  {
    value: '120 fps',
    label: 'Frame pacing ceiling',
    context: 'Adaptive pixel scaling across desktop and mobile GPUs',
  },
  {
    value: '38 ms',
    label: 'First scene boot',
    context: 'Zero external asset stalls with procedural shaders',
  },
  {
    value: '4.2x',
    label: 'Demo conversion lift',
    context: 'Median increase vs static product marketing pages',
  },
];

export const PARTNER_BRANDS = [
  'Northstar',
  'Verve Robotics',
  'Kinetix Studio',
  'Helios Labs',
  'Forma Systems',
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01.',
    title: 'Procedural Shader Pipeline',
    summary:
      'Physically based iridescence, liquid-chrome reflections, and custom vertex displacement compiled directly for the browser.',
    detail: 'Zero external HDR stalls · Studio RoomEnvironment IBL · ACES Filmic tone mapping',
    wide: true,
    glyph: 'shader',
  },
  {
    index: '02.',
    title: 'Scroll Choreography',
    summary:
      'Keyframed spatial staging interpolates camera depth, rotation, and ring spread as visitors scroll.',
    detail: 'Exponential damping · Mouse parallax',
    glyph: 'scroll',
  },
  {
    index: '03.',
    title: 'Adaptive GPU Pacing',
    summary:
      'Automatic device pixel clamping, tab-visibility pausing, and software-WebGL pacing keep pages fluid across hardware tiers.',
    detail: 'DPR capped at 2x · Graceful reduced-motion fallback',
    glyph: 'pacing',
  },
  {
    index: '04.',
    title: 'Interactive Material Studio',
    summary:
      'Switch scene geometry, accent lighting, and exploded assembly layers in real time without tearing down the WebGL context.',
    detail: 'Live uniform updates · Stable canvas lifecycle',
    glyph: 'material',
  },
  {
    index: '05.',
    title: 'Instanced Geometry Engine',
    summary:
      'Hundreds of orbiting glass prisms and machined anchor nodes share a single draw call with per-instance color and scale variance.',
    detail: 'Zero per-frame allocations · Single-buffer instancing',
    glyph: 'instancing',
  },
  {
    index: '06.',
    title: 'Conversion-Ready Spatial Overlays',
    summary:
      'High-contrast semantic typography, cursor-lit bento borders, and accessible lead-capture flows layered cleanly above the canvas.',
    detail: 'WCAG AA contrast · Validated demo booking · Keyboard navigation',
    wide: true,
    glyph: 'funnel',
  },
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'helios-launch',
    index: '01.',
    client: 'Helios Labs',
    title: 'Autonomous lidar launch experience',
    category: 'Product Launch',
    outcome: '+148% qualified demo bookings in 90 days',
    timeframe: 'Q3 Launch · 6-week build',
    quote:
      'Our previous launch page relied on heavy video loops that stalled on mobile. Replacing them with a live scroll-driven 3D model cut bounce rate by 41% and kept engineering leads on the page twice as long.',
    author: 'Elena Vance',
    role: 'VP of Product Marketing, Helios Labs',
  },
  {
    id: 'verve-optics',
    index: '02.',
    client: 'Verve Robotics',
    title: 'Interactive actuator inspector',
    category: 'WebGL Engine',
    outcome: '62% faster pre-sales technical reviews',
    timeframe: 'Production deployment · 2026',
    quote:
      'Sales engineers used to share static CAD decks before every call. Now prospects explode the assembly and switch finishes right inside the browser before booking.',
    author: 'Marcus Chen',
    role: 'Head of Creative Engineering, Verve Robotics',
  },
  {
    id: 'forma-showcase',
    index: '03.',
    client: 'Forma Systems',
    title: 'Modular architectural configurator',
    category: 'Product Launch',
    outcome: '3.8x longer average session duration',
    timeframe: 'Global campaign · 4 markets',
    quote:
      'The spatial lighting and glass typography let the product carry the story without feeling cluttered. Every metric held steady across both laptops and mobile browsers.',
    author: 'Nadia Lindqvist',
    role: 'Creative Director, Forma Systems',
  },
];
