import type { CSSProperties, PointerEvent } from 'react';
import { CAPABILITIES, type CapabilityItem } from '../data/content';
import {
  ACCENT_PALETTES,
  type AccentTheme,
  computeSpotlightCoords,
} from '../utils/choreography';

interface CapabilitiesBentoProps {
  accent: AccentTheme;
}

function CapabilityGlyph({ glyph }: { glyph: CapabilityItem['glyph'] }) {
  const stroke = 'currentColor';
  switch (glyph) {
    case 'shader':
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-indigo-300" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.85" />
          <ellipse cx="16" cy="16" rx="10" ry="4.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.55" />
          <path d="M16 6v20" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.4" />
        </svg>
      );
    case 'scroll':
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-indigo-300" fill="none" aria-hidden="true">
          <rect x="7" y="5" width="18" height="22" rx="9" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.7" />
          <path d="M16 11v6m0 0-3-3m3 3 3-3" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pacing':
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-sky-300" fill="none" aria-hidden="true">
          <path d="M5 20h6l3-9 4 14 3-7h6" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'material':
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-sky-300" fill="none" aria-hidden="true">
          <polygon points="16,4 27,10.5 27,21.5 16,28 5,21.5 5,10.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.8" />
          <path d="M16 16 27 10.5M16 16v12M16 16 5 10.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.45" />
        </svg>
      );
    case 'instancing':
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-indigo-300" fill="none" aria-hidden="true">
          <rect x="6" y="6" width="8" height="8" rx="1.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.8" />
          <rect x="18" y="6" width="8" height="8" rx="1.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.55" />
          <rect x="6" y="18" width="8" height="8" rx="1.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.55" />
          <rect x="18" y="18" width="8" height="8" rx="1.5" stroke={stroke} strokeWidth="1.25" strokeOpacity="0.8" />
        </svg>
      );
    case 'funnel':
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-indigo-300" fill="none" aria-hidden="true">
          <path d="M6 9h20M6 16h14M6 23h9" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.8" />
          <path d="m20 22 2.5 2.5L27 19" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function CapabilitiesBento({ accent }: CapabilitiesBentoProps) {
  const palette = ACCENT_PALETTES[accent];

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const { x, y } = computeSpotlightCoords(e.clientX, e.clientY, rect.left, rect.top);
    card.style.setProperty('--spot-x', `${x}px`);
    card.style.setProperty('--spot-y', `${y}px`);
    card.style.setProperty('--spot-opacity', '1');
  };

  const handlePointerLeave = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--spot-opacity', '0');
  };

  const spotStyle = {
    '--spot-color': palette.spotRgba,
    '--spot-border': palette.spotBorderRgba,
  } as CSSProperties;

  return (
    <section
      id="capabilities"
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-300 mb-3">
              Ключові можливості
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-white leading-[1.14]">
              Створено для тактильної глибини без втрати частоти кадрів
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-400 max-w-md leading-relaxed">
            Під час прокручування просторова модель зміщується по екрану, тож кожен
            архітектурний шар залишається поруч із живим візуальним контекстом.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITIES.map((item) => (
            <article
              key={item.index}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={spotStyle}
              className={`spatial-glass spotlight-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[230px] ${
                item.wide ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-6">
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                    {item.index}
                  </span>
                  <CapabilityGlyph glyph={item.glyph} />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300 max-w-xl">
                  {item.summary}
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-white/10 text-xs font-medium text-slate-400">
                {item.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
