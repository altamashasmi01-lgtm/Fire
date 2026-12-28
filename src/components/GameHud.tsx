import {
  Grid3X3,
  Lightbulb,
  Pause,
  RotateCcw,
  Skull,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  onHint: () => void;
  onRetry: () => void;
  onMute: () => void;
  onPause: () => void;
  onOpenLevels: () => void;
}

export function GameHud({
  hud,
  onHint,
  onRetry,
  onMute,
  onPause,
  onOpenLevels,
}: GameHudProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between px-3 pt-2.5 sm:px-5 sm:pt-3.5">
      {/* Left compact status cluster */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5 text-slate-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          <span className="font-display text-2xl sm:text-3xl font-black tracking-wide leading-none text-amber-400 tabular-nums">
            {hud.levelId}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-200 whitespace-nowrap">
            {hud.chapterName} · {hud.levelName}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm font-bold text-slate-100 tabular-nums drop-shadow-[0_2px_5px_rgba(0,0,0,0.95)]">
          {/* Zombie counter */}
          <span className="inline-flex items-center gap-1.5 text-lime-400" title="Zombies remaining">
            <Skull className="h-4 w-4 shrink-0" />
            <span>
              {hud.zombiesLeft}/{hud.zombiesTotal}
            </span>
          </span>

          {/* Ammo visual dots / saw icons */}
          <span className="inline-flex items-center gap-1.5" title="Ammo remaining">
            <span className="flex items-center gap-1">
              {Array.from({ length: hud.ammoMax }).map((_, idx) => {
                const filled = idx < hud.ammoLeft;
                return (
                  <span
                    key={idx}
                    className={`inline-block transition-opacity duration-150 ${
                      hud.ammoType === 'saw'
                        ? `h-3.5 w-3.5 rounded-full border-2 border-slate-950 ${
                            filled ? 'bg-rose-500' : 'bg-slate-700/70 opacity-45'
                          }`
                        : `h-4 w-2 rounded-t-full border border-slate-950 ${
                            filled ? 'bg-amber-400' : 'bg-slate-700/70 opacity-45'
                          }`
                    }`}
                  />
                );
              })}
            </span>
            <span className={hud.ammoLeft === 0 ? 'text-rose-400' : 'text-amber-300'}>
              {hud.ammoLeft}
            </span>
          </span>
        </div>
      </div>

      {/* Right compact action buttons (all >= 44px touch targets on mobile) */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onHint}
          title="Toggle Hint (H)"
          aria-label="Toggle hint line"
          className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
            hud.hintActive
              ? 'border-amber-300 bg-amber-500 text-slate-950'
              : 'border-slate-700/90 bg-slate-900/85 text-amber-300 hover:border-amber-400 hover:bg-slate-800'
          }`}
        >
          <Lightbulb className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onRetry}
          title="Retry Level (R)"
          aria-label="Retry level"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/90 bg-slate-900/85 text-slate-100 transition-colors hover:border-amber-400 hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onOpenLevels}
          title="Levels"
          aria-label="Open level select"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/90 bg-slate-900/85 text-slate-100 transition-colors hover:border-amber-400 hover:bg-slate-800 cursor-pointer"
        >
          <Grid3X3 className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onMute}
          title={hud.isMuted ? 'Unmute Audio' : 'Mute Audio'}
          aria-label={hud.isMuted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/90 bg-slate-900/85 text-slate-100 transition-colors hover:border-amber-400 hover:bg-slate-800 cursor-pointer"
        >
          {hud.isMuted ? <VolumeX className="h-5 w-5 text-slate-400" /> : <Volume2 className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onPause}
          title="Pause (Esc)"
          aria-label="Pause game"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700/90 bg-slate-900/85 text-slate-100 transition-colors hover:border-amber-400 hover:bg-slate-800 cursor-pointer"
        >
          <Pause className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
