import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  ACCENT_PALETTES,
  type AccentTheme,
  type SceneMode,
  type SceneSettings,
} from '../utils/choreography';

interface InspectorDockProps {
  open: boolean;
  collapsed: boolean;
  settings: SceneSettings;
  onUpdate: (patch: Partial<SceneSettings>) => void;
  onReset: () => void;
  onToggleCollapse: () => void;
  onClose: () => void;
}

const MODES: Array<{ id: SceneMode; label: string }> = [
  { id: 'core', label: 'Ядро' },
  { id: 'wave', label: 'Хвилі' },
  { id: 'shards', label: 'Уламки' },
];

export function InspectorDock({
  open,
  collapsed,
  settings,
  onUpdate,
  onReset,
  onToggleCollapse,
  onClose,
}: InspectorDockProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') {
        onToggleCollapse();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onToggleCollapse, onClose]);

  if (!open) return null;

  return (
    <aside
      aria-label="Керування 3D-сценою"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(920px,94vw)] transition-transform duration-200"
    >
      {/* Top collapse toggle tab */}
      <div className="flex justify-center mb-1.5">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="spatial-glass-strong inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Показати 3D-панель</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Сховати 3D-панель</span>
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="spatial-glass-strong rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Scene mode buttons */}
          <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdate({ mode: m.id })}
                aria-pressed={settings.mode === m.id}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.mode === m.id
                    ? 'bg-indigo-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Accent swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Акцент освітлення">
            {(Object.keys(ACCENT_PALETTES) as AccentTheme[]).map((themeId) => {
              const p = ACCENT_PALETTES[themeId];
              const active = settings.accent === themeId;
              return (
                <button
                  key={themeId}
                  type="button"
                  onClick={() => onUpdate({ accent: themeId })}
                  aria-label={`Увімкнути освітлення: ${p.label}`}
                  aria-pressed={active}
                  className={`h-7 w-7 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                    active ? 'border-white scale-105' : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <span className={`h-4 w-4 rounded-full ${p.swatchClass}`} />
                </button>
              );
            })}
          </div>

          {/* Explode slider */}
          <div className="flex items-center gap-2.5 min-w-[155px] flex-1 max-w-[220px]">
            <label htmlFor="dock-explode" className="text-[11px] font-medium text-slate-300 whitespace-nowrap">
              Шари
            </label>
            <input
              id="dock-explode"
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={settings.explode}
              onChange={(e) => onUpdate({ explode: Number(e.target.value) })}
              className="spatial-slider w-full"
            />
            <span className="font-mono text-[11px] text-slate-400 tabular-nums w-8 text-right">
              {Math.round(settings.explode * 100)}%
            </span>
          </div>

          {/* Pause, Reset, Close */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onUpdate({ paused: !settings.paused })}
              aria-label={settings.paused ? 'Відновити 3D-анімацію' : 'Призупинити 3D-анімацію'}
              className="h-8 w-8 rounded-full flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              {settings.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onReset}
              aria-label="Скинути параметри 3D-сцени"
              className="h-8 w-8 rounded-full flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити панель 3D-керування"
              className="h-8 w-8 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
