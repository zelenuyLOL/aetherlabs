import { Pause, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { CASE_STUDIES, type CaseStudyItem } from '../data/content';
import {
  ACCENT_PALETTES,
  type AccentTheme,
  type SceneMode,
  type SceneSettings,
} from '../utils/choreography';

interface InteractiveLabProps {
  settings: SceneSettings;
  onUpdate: (patch: Partial<SceneSettings>) => void;
  onReset: () => void;
}

const SCENE_MODES: Array<{ id: SceneMode; label: string; description: string }> = [
  { id: 'core', label: 'Iridescent Core', description: 'Liquid-chrome torus knot & gimbal rings' },
  { id: 'wave', label: 'Wave Field', description: 'Cursor-reactive 3D wireframe terrain grid' },
  { id: 'shards', label: 'Glass Shards', description: 'Floating prisms & concentric neon rings' },
];

type CaseFilter = 'All' | CaseStudyItem['category'];

const CASE_FILTERS: CaseFilter[] = ['All', 'Product Launch', 'WebGL Engine'];

export function InteractiveLab({ settings, onUpdate, onReset }: InteractiveLabProps) {
  const [filter, setFilter] = useState<CaseFilter>('All');

  const visibleCases =
    filter === 'All'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((item) => item.category === filter);

  return (
    <>
      <section
        id="interactive-lab"
        className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left translucent control studio */}
            <div className="lg:col-span-6 spatial-glass rounded-3xl p-6 sm:p-8 lg:p-9">
              <p className="text-sm font-medium text-indigo-300 mb-3">
                Interactive lab
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.12] mb-4">
                Direct the live WebGL scene right in the background
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8">
                Swap procedural geometry rigs, tune layer separation, and shift studio
                lighting palettes instantaneously with zero canvas reload.
              </p>

              <div className="space-y-6">
                {/* Scene Mode Selector */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2.5">
                    Geometry scene
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SCENE_MODES.map((mode) => {
                      const active = settings.mode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => onUpdate({ mode: mode.id })}
                          aria-pressed={active}
                          className={`rounded-xl px-3.5 py-2.5 text-left transition-all border cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                            active
                              ? 'bg-indigo-500/20 border-indigo-400/70 text-white'
                              : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-semibold whitespace-nowrap">
                            {mode.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accent Lighting Palette */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2.5">
                    Studio rim lighting
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(ACCENT_PALETTES) as AccentTheme[]).map((themeId) => {
                      const palette = ACCENT_PALETTES[themeId];
                      const active = settings.accent === themeId;
                      return (
                        <button
                          key={themeId}
                          type="button"
                          onClick={() => onUpdate({ accent: themeId })}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium border transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                            active
                              ? 'bg-white/12 border-white/35 text-white'
                              : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${palette.swatchClass}`}
                            aria-hidden="true"
                          />
                          <span>{palette.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <label htmlFor="lab-explode-slider" className="font-medium text-slate-300">
                        Explode layers
                      </label>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {Math.round(settings.explode * 100)}%
                      </span>
                    </div>
                    <input
                      id="lab-explode-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={settings.explode}
                      onChange={(e) => onUpdate({ explode: Number(e.target.value) })}
                      className="spatial-slider w-full"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <label htmlFor="lab-speed-slider" className="font-medium text-slate-300">
                        Motion speed
                      </label>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {settings.motionSpeed.toFixed(1)}x
                      </span>
                    </div>
                    <input
                      id="lab-speed-slider"
                      type="range"
                      min={0.2}
                      max={2.0}
                      step={0.1}
                      value={settings.motionSpeed}
                      onChange={(e) => onUpdate({ motionSpeed: Number(e.target.value) })}
                      className="spatial-slider w-full"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onUpdate({ paused: !settings.paused })}
                    className="inline-flex items-center gap-2 rounded-full bg-white/8 border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/14 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400"
                  >
                    {settings.paused ? (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Resume motion</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pause motion</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/8 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset defaults</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right column intentionally open so the 3D scene breathes right beside the controls */}
            <div className="lg:col-span-6 hidden lg:flex flex-col justify-end min-h-[380px] pl-6">
              <div className="max-w-xs spatial-glass rounded-2xl p-5 ml-auto">
                <p className="text-xs font-medium text-slate-400 mb-1">Active rig</p>
                <p className="font-display text-base font-semibold text-white mb-1">
                  {SCENE_MODES.find((m) => m.id === settings.mode)?.label}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {SCENE_MODES.find((m) => m.id === settings.mode)?.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Case Studies / Proof of Impact */}
      <section
        id="case-studies"
        className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-indigo-300 mb-3">
                Case studies
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.12]">
                Measured outcomes from live launches
              </h2>
            </div>

            {/* Interactive filter segmented buttons */}
            <div
              role="group"
              aria-label="Filter case studies"
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/10 p-1 self-start sm:self-auto"
            >
              {CASE_FILTERS.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    aria-pressed={active}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                      active
                        ? 'bg-indigo-500 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            data-testid="case-studies-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {visibleCases.map((study) => (
              <article
                key={study.id}
                className="spatial-glass rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-5">
                    <span className="font-mono tabular-nums">{study.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{study.client}</span>
                    <span aria-hidden="true">·</span>
                    <span>{study.category}</span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-white mb-2">
                    {study.title}
                  </h3>
                  <p className="font-mono text-sm font-medium text-indigo-300 mb-4 tabular-nums">
                    {study.outcome}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-300">
                    &ldquo;{study.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <div className="text-sm font-semibold text-white">{study.author}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {study.role} · {study.timeframe}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
