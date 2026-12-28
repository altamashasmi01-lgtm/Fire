import { useState } from 'react';
import { Lock, Star, X } from 'lucide-react';
import { CHAPTERS } from '../game/constants';
import type { ChapterId } from '../game/types';

interface LevelSelectModalProps {
  unlockedLevel: number;
  currentLevelId: number;
  starsByLevel: Record<number, number>;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export function LevelSelectModal({
  unlockedLevel,
  currentLevelId,
  starsByLevel,
  onSelectLevel,
  onClose,
}: LevelSelectModalProps) {
  const initialChapter = Math.max(
    1,
    Math.min(6, Math.ceil(Math.min(unlockedLevel, currentLevelId) / 50))
  ) as ChapterId;
  const [activeChapterId, setActiveChapterId] = useState<ChapterId>(initialChapter);

  const chapter = CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];
  const levels = Array.from(
    { length: chapter.endLevel - chapter.startLevel + 1 },
    (_, i) => chapter.startLevel + i
  );

  const chapterStars = levels.reduce((acc, id) => acc + (starsByLevel[id] ?? 0), 0);
  const chapterCleared = levels.reduce((acc, id) => acc + ((starsByLevel[id] ?? 0) > 0 ? 1 : 0), 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 p-3 sm:p-6">
      <div className="animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-wide text-slate-100 leading-none">
              Select Level
            </h2>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {chapter.name} · {chapter.mechanics} · {chapterCleared}/50 cleared · {chapterStars}/150 stars
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level select"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-200 transition-colors hover:border-amber-400 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 6 Chapter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-950/50 px-4 py-2.5 sm:px-6">
          {CHAPTERS.map((ch) => {
            const active = ch.id === activeChapterId;
            const unlockedInChapter = unlockedLevel >= ch.startLevel;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapterId(ch.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : unlockedInChapter
                      ? 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                      : 'bg-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                {!unlockedInChapter && <Lock className="h-3 w-3 shrink-0" />}
                <span>{ch.name}</span>
                <span className={`tabular-nums ${active ? 'text-slate-900/80' : 'text-slate-500'}`}>
                  {ch.startLevel}-{ch.endLevel}
                </span>
              </button>
            );
          })}
        </div>

        {/* 50-Level Grid */}
        <div className="level-scroll grid flex-1 grid-cols-5 gap-2 overflow-y-auto p-4 sm:grid-cols-8 sm:gap-2.5 sm:p-6 md:grid-cols-10">
          {levels.map((levelId) => {
            const isLocked = levelId > unlockedLevel;
            const stars = starsByLevel[levelId] ?? 0;
            const isCurrent = levelId === currentLevelId && !isLocked;
            const isFrontier = levelId === unlockedLevel;

            return (
              <button
                key={levelId}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (!isLocked) onSelectLevel(levelId);
                }}
                aria-label={
                  isLocked
                    ? `Level ${levelId}, locked`
                    : `Level ${levelId}, ${stars} of 3 stars`
                }
                className={`relative flex min-h-[54px] flex-col items-center justify-center rounded-lg border transition-transform duration-150 tabular-nums ${
                  isLocked
                    ? 'cursor-not-allowed border-slate-800/80 bg-slate-950/60 text-slate-600'
                    : isFrontier || isCurrent
                      ? 'cursor-pointer border-amber-400 bg-slate-800 text-amber-200 hover:bg-slate-700 active:scale-95'
                      : stars > 0
                        ? 'cursor-pointer border-slate-700 bg-slate-800/90 text-slate-100 hover:border-amber-400/70 hover:bg-slate-700 active:scale-95'
                        : 'cursor-pointer border-slate-700/80 bg-slate-800/70 text-slate-200 hover:border-slate-500 active:scale-95'
                }`}
              >
                {isLocked ? (
                  <>
                    <Lock className="h-3.5 w-3.5 text-slate-600" />
                    <span className="mt-0.5 text-[11px] font-medium text-slate-600">
                      {levelId}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-display text-xl font-extrabold leading-none">
                      {levelId}
                    </span>
                    <div className="mt-1 flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-2.5 w-2.5 ${
                            s <= stars
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-700 text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
