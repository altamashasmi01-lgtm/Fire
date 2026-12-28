import { Grid3X3, Play, Star } from 'lucide-react';
import { TOTAL_LEVELS } from '../game/constants';

interface TitleScreenProps {
  unlockedLevel: number;
  totalStars: number;
  onPlay: () => void;
  onOpenChapters: () => void;
}

export function TitleScreen({
  unlockedLevel,
  totalStars,
  onPlay,
  onOpenChapters,
}: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-slate-950">
      {/* Illustrated key-art backdrop with CSS gradient fallback */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_75%,#9a3412_0%,#1e1b2e_48%,#090d1a_100%)]">
        <img
          src="/src/assets/images/title_ricochet_backdrop_1798401722606.jpg"
          alt="Twilight city alley rooftop overlooking hazard barrels"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-95"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/88 via-slate-950/48 to-slate-950/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/40"
        />
      </div>

      {/* Main focal lockup in calm upper-left / center-left negative space */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-7 sm:px-14 md:px-20 max-w-2xl">
        {/* Bespoke inline SVG Title Lockup */}
        <svg
          viewBox="0 0 590 168"
          className="w-full max-w-[560px] h-auto drop-shadow-[0_10px_28px_rgba(0,0,0,0.68)]"
          role="img"
          aria-label="Ricochet Dead — Created by Altmus"
        >
          <defs>
            <linearGradient id="rdAmberGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="rdSteelGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          {/* Decorative ricochet tracer trajectory arrow */}
          <path
            d="M 10 148 L 152 148 L 222 114 L 548 114"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="4"
            strokeDasharray="10 8"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="152" cy="148" r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="562,114 542,104 546,114 542,124" fill="#fef08a" />

          {/* Wordmark: RICOCHET */}
          <text
            x="4"
            y="78"
            fontFamily="Barlow Condensed, Impact, sans-serif"
            fontWeight="900"
            fontSize="94"
            letterSpacing="2"
            fill="url(#rdSteelGrad)"
            stroke="#0f172a"
            strokeWidth="9"
            paintOrder="stroke fill"
          >
            RICOCHET
          </text>
          {/* Wordmark: DEAD */}
          <text
            x="228"
            y="156"
            fontFamily="Barlow Condensed, Impact, sans-serif"
            fontWeight="900"
            fontSize="90"
            letterSpacing="4"
            fill="url(#rdAmberGrad)"
            stroke="#0f172a"
            strokeWidth="9"
            paintOrder="stroke fill"
          >
            DEAD
          </text>
          {/* Creator credit beside the game name */}
          <text
            x="416"
            y="152"
            fontFamily="DM Sans, system-ui, sans-serif"
            fontWeight="600"
            fontSize="16"
            letterSpacing="0.5"
            fill="#e2e8f0"
            stroke="#0f172a"
            strokeWidth="4"
            paintOrder="stroke fill"
          >
            Created by Altmus
          </text>
        </svg>

        {/* Clean unboxed progress line */}
        <div className="mt-4 flex items-center gap-3 text-sm font-medium text-slate-300 tabular-nums">
          <span>Level {unlockedLevel} of {TOTAL_LEVELS}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {totalStars} / {TOTAL_LEVELS * 3}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onPlay}
            className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-lg bg-amber-500 px-8 py-3 font-display text-2xl font-extrabold tracking-wide text-slate-950 shadow-lg shadow-amber-950/40 transition-transform duration-150 hover:bg-amber-400 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-5 w-5 fill-slate-950" />
            {unlockedLevel > 1 ? `Play Level ${unlockedLevel}` : 'Play'}
          </button>

          <button
            type="button"
            onClick={onOpenChapters}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg border border-slate-500/50 bg-slate-900/75 px-6 py-3 font-sans text-sm font-semibold text-slate-100 transition-colors duration-150 hover:border-amber-400/60 hover:bg-slate-800/90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap"
          >
            <Grid3X3 className="h-4 w-4 text-amber-400" />
            Levels
          </button>
        </div>
      </div>

      {/* Single flat control-hint footer line */}
      <div className="relative z-10 px-7 pb-5 sm:px-14 md:px-20 text-xs font-medium tracking-wide text-slate-400">
        Drag to aim · Release to fire · H Hint · R Retry · Esc Pause
      </div>
    </div>
  );
}
