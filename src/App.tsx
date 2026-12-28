import { useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameOverModal, PauseModal, VictoryModal } from './components/GameModals';
import { LevelSelectModal } from './components/LevelSelectModal';
import { TitleScreen } from './components/TitleScreen';
import { RicochetGameEngine } from './game/engine';
import { getTotalStars, loadMuted, loadProgress } from './game/storage';
import type { HudSnapshot } from './game/types';

function createInitialHud(): HudSnapshot {
  const prog = loadProgress();
  return {
    phase: 'TITLE',
    levelId: prog.unlockedLevel,
    chapterId: 1,
    chapterName: 'City Street',
    levelName: 'First Contact',
    ammoLeft: 4,
    ammoMax: 4,
    ammoType: 'bullet',
    zombiesLeft: 2,
    zombiesTotal: 2,
    hintActive: false,
    starsEarned: 0,
    unlockedLevel: prog.unlockedLevel,
    totalStars: getTotalStars(prog.starsByLevel),
    isMuted: loadMuted(),
    starsByLevel: prog.starsByLevel,
    canNext: false,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<RicochetGameEngine | null>(null);
  const returnPhaseRef = useRef<'TITLE' | 'PLAYING' | 'PAUSED'>('TITLE');
  const [hud, setHud] = useState<HudSnapshot>(createInitialHud);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new RicochetGameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const openLevels = () => {
    if (hud.phase === 'TITLE' || hud.phase === 'PLAYING' || hud.phase === 'PAUSED') {
      returnPhaseRef.current = hud.phase;
    } else {
      returnPhaseRef.current = 'TITLE';
    }
    engineRef.current?.openLevelSelect();
  };

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-slate-950">
      {/* Isolated responsive 16:9 canvas container (1280x720 virtual coordinates, never clips) */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          className="block max-h-full max-w-full aspect-[16/9] w-auto h-auto cursor-crosshair touch-none shadow-2xl"
        />
      </div>

      {/* Low-occlusion HUD while actively playing */}
      {hud.phase === 'PLAYING' && (
        <GameHud
          hud={hud}
          onHint={() => engineRef.current?.toggleHint()}
          onRetry={() => engineRef.current?.retryLevel(false)}
          onMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.setPhase('PAUSED')}
          onOpenLevels={openLevels}
        />
      )}

      {/* Title Screen */}
      {hud.phase === 'TITLE' && (
        <TitleScreen
          unlockedLevel={hud.unlockedLevel}
          totalStars={hud.totalStars}
          onPlay={() => engineRef.current?.startPlay(hud.unlockedLevel)}
          onOpenChapters={openLevels}
        />
      )}

      {/* 300-Level Chapter Select Modal */}
      {hud.phase === 'LEVEL_SELECT' && (
        <LevelSelectModal
          unlockedLevel={hud.unlockedLevel}
          currentLevelId={hud.levelId}
          starsByLevel={hud.starsByLevel}
          onSelectLevel={(id) => engineRef.current?.startPlay(id)}
          onClose={() => engineRef.current?.setPhase(returnPhaseRef.current)}
        />
      )}

      {/* Pause Modal */}
      {hud.phase === 'PAUSED' && (
        <PauseModal
          hud={hud}
          onResume={() => engineRef.current?.setPhase('PLAYING')}
          onRetry={() => engineRef.current?.retryLevel(false)}
          onLevels={openLevels}
          onHome={() => engineRef.current?.setPhase('TITLE')}
        />
      )}

      {/* Victory Modal (Next Level only shown when cleared & unlocked) */}
      {hud.phase === 'VICTORY' && (
        <VictoryModal
          hud={hud}
          onRetry={() => engineRef.current?.retryLevel(false)}
          onNext={() => engineRef.current?.nextLevel()}
          onLevels={openLevels}
        />
      )}

      {/* Game Over Modal */}
      {hud.phase === 'GAME_OVER' && (
        <GameOverModal
          hud={hud}
          onRetry={() => engineRef.current?.retryLevel(false)}
          onHint={() => engineRef.current?.retryLevel(true)}
          onLevels={openLevels}
        />
      )}
    </main>
  );
}
