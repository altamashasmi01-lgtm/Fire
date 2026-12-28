import {
  ArrowRight,
  Grid3X3,
  Home,
  Lightbulb,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react';
import { TOTAL_LEVELS } from '../game/constants';
import type { HudSnapshot } from '../game/types';

interface ModalProps {
  hud: HudSnapshot;
  onResume?: () => void;
  onRetry: () => void;
  onNext?: () => void;
  onLevels: () => void;
  onHome?: () => void;
  onHint?: () => void;
}

export function PauseModal({ hud, onResume, onRetry, onLevels, onHome }: ModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/76 p-4">
      <div className="animate-modal-in w-full max-w-sm rounded-xl border border-slate-700/80 bg-slate-900 p-6 text-center shadow-2xl">
        <h2 className="font-display text-4xl font-black tracking-wide text-slate-100">
          Paused
        </h2>
        <p className="mt-1 text-xs font-medium text-slate-400 tabular-nums">
          Level {hud.levelId} · {hud.chapterName}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 font-display text-2xl font-extrabold text-slate-950 transition-colors hover:bg-amber-400 cursor-pointer"
          >
            <Play className="h-5 w-5 fill-slate-950" />
            Resume
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </button>
            <button
              type="button"
              onClick={onLevels}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <Grid3X3 className="h-4 w-4" />
              Levels
            </button>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Title
            </button>
          </div>
        </div>

        <p className="mt-5 text-[11px] font-medium tracking-wide text-slate-500">
          Created by Altmus
        </p>
      </div>
    </div>
  );
}

export function VictoryModal({ hud, onRetry, onNext, onLevels }: ModalProps) {
  const isFinal = hud.levelId >= TOTAL_LEVELS;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/76 p-4">
      <div className="animate-modal-in w-full max-w-sm rounded-xl border border-amber-500/40 bg-slate-900 p-6 text-center shadow-2xl">
        <h2 className="font-display text-4xl font-black tracking-wide text-amber-400">
          {isFinal ? 'Campaign Complete' : 'Level Cleared'}
        </h2>
        <p className="mt-1 text-xs font-medium text-slate-400 tabular-nums">
          Level {hud.levelId} · {hud.ammoLeft} ammo remaining
        </p>

        {/* 1-3 Animated Earned Stars */}
        <div className="my-6 flex items-center justify-center gap-3">
          {[1, 2, 3].map((s, idx) => {
            const earned = s <= hud.starsEarned;
            return (
              <div
                key={s}
                style={{ animationDelay: `${idx * 120}ms` }}
                className="animate-star-pop"
              >
                <Star
                  className={`h-12 w-12 ${
                    earned
                      ? 'fill-amber-400 text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.55)]'
                      : 'fill-slate-800 text-slate-700'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5">
          {!isFinal && hud.canNext && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 font-display text-2xl font-extrabold text-slate-950 transition-colors hover:bg-amber-400 cursor-pointer"
            >
              Next Level
              <ArrowRight className="h-5 w-5" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </button>
            <button
              type="button"
              onClick={onLevels}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <Grid3X3 className="h-4 w-4" />
              Levels
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GameOverModal({ hud, onRetry, onLevels, onHint }: ModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/76 p-4">
      <div className="animate-modal-in w-full max-w-sm rounded-xl border border-rose-500/40 bg-slate-900 p-6 text-center shadow-2xl">
        <h2 className="font-display text-4xl font-black tracking-wide text-rose-400">
          Out of Ammo
        </h2>
        <p className="mt-1 text-xs font-medium text-slate-400 tabular-nums">
          Level {hud.levelId} · {hud.zombiesLeft} zombie{hud.zombiesLeft === 1 ? '' : 's'} left
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 font-display text-2xl font-extrabold text-slate-950 transition-colors hover:bg-amber-400 cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" />
            Retry
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onHint?.()}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-amber-300 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <Lightbulb className="h-4 w-4" />
              Retry + Hint
            </button>
            <button
              type="button"
              onClick={onLevels}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-400 cursor-pointer"
            >
              <Grid3X3 className="h-4 w-4" />
              Levels
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
