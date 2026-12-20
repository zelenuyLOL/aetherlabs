import { ArrowDown, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { ACCENT_PALETTES, type AccentTheme } from '../utils/choreography';

interface HeroSectionProps {
  accent: AccentTheme;
  hideScrollCue?: boolean;
  onBookDemo: () => void;
  onExploreDemo: () => void;
}

export function HeroSection({
  accent,
  hideScrollCue = false,
  onBookDemo,
  onExploreDemo,
}: HeroSectionProps) {
  const palette = ACCENT_PALETTES[accent];

  return (
    <section
      id="top"
      className="relative min-h-screen flex items-center pt-28 pb-16 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-xl lg:max-w-[38rem]">
          {/* Unboxed quiet editorial kicker */}
          <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-300/90 mb-5 flex flex-wrap items-center gap-2.5">
            <span>Інфраструктура просторової графіки</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-indigo-300">WebGL &amp; Three.js</span>
          </p>

          <h1
            className="font-display font-bold tracking-tight text-[#F8FAFC] leading-[1.08] mb-6"
            style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.85rem)' }}
          >
            3D-досвіди реального часу,{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(120deg, ${palette.rimHex} 0%, ${palette.fillHex} 100%)`,
              }}
            >
              створені для сучасного вебу
            </span>
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-lg mb-9">
            AetherLabs перетворює складні CAD-моделі та процедурні шейдери на плавні
            браузерні сцени зі скрол-хореографією. Запускайте виразні презентації
            продуктів, що однаково чітко працюють на ноутбуках і смартфонах.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onBookDemo}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_36px_rgba(99,102,241,0.38)] hover:bg-indigo-400 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 cursor-pointer"
            >
              <span>Замовити демо</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onExploreDemo}
              className="spatial-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-slate-100 hover:text-white hover:border-white/25 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-400 focus-visible:outline-offset-2 cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-indigo-300" aria-hidden="true" />
              <span>Спробувати 3D-демо</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle scroll cue */}
      {!hideScrollCue && (
        <a
          href="#metrics"
          className="hidden sm:inline-flex items-center gap-2 absolute bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <span>Гортайте далі</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </section>
  );
}
