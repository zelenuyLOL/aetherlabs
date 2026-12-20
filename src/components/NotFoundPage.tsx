import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { ACCENT_PALETTES, type AccentTheme } from '../utils/choreography';

interface NotFoundPageProps {
  accent: AccentTheme;
  missingPath: string;
  onGoHome: () => void;
  onBookDemo: () => void;
}

export function NotFoundPage({
  accent,
  missingPath,
  onGoHome,
  onBookDemo,
}: NotFoundPageProps) {
  const palette = ACCENT_PALETTES[accent];

  return (
    <section
      aria-labelledby="not-found-title"
      data-testid="not-found-page"
      className="relative min-h-[calc(100vh-140px)] flex items-center justify-center pt-28 pb-20 px-4 sm:px-6 lg:px-10"
    >
      <div className="spatial-glass-strong mx-auto w-full max-w-2xl rounded-3xl p-8 sm:p-12 text-center">
        <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 mb-6">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="font-mono text-sm font-medium text-indigo-300 tabular-nums mb-3">
          Помилка 404
          {missingPath ? (
            <>
              <span aria-hidden="true" className="mx-2 text-slate-500">
                ·
              </span>
              <span className="text-slate-400 break-all">{missingPath}</span>
            </>
          ) : null}
        </p>

        <h1
          id="not-found-title"
          className="font-display font-bold tracking-tight text-white leading-[1.08] mb-4"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
        >
          Сторінку{' '}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: `linear-gradient(120deg, ${palette.rimHex} 0%, ${palette.fillHex} 100%)`,
            }}
          >
            не знайдено
          </span>
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-slate-300 max-w-md mx-auto mb-9">
          Схоже, ця адреса перемістилася в іншу точку простору або її більше не існує.
          Поверніться на головну, щоб продовжити роботу з 3D-сценою AetherLabs.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_36px_rgba(99,102,241,0.38)] hover:bg-indigo-400 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>На головну</span>
          </button>

          <button
            type="button"
            onClick={onBookDemo}
            className="spatial-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-slate-100 hover:text-white hover:border-white/25 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-400 focus-visible:outline-offset-2 cursor-pointer"
          >
            <span>Замовити демо</span>
            <ArrowRight className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
