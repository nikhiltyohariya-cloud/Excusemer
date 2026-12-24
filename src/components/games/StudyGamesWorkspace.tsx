import { useEffect, useState } from 'react';
import {
  Gamepad2,
  Grid2x2,
  Sparkles,
  Trophy,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  loadStudyGameStats,
  saveStudyGameStats,
  StudyGameId,
  StudyGamesStats,
} from '../../data/studyGamesData';
import { ChronicleCatcherCanvasGame } from './ChronicleCatcherCanvasGame';
import { BoardMatrixMatchGame } from './BoardMatrixMatchGame';
import { ConceptForgeGame } from './ConceptForgeGame';

interface StudyGamesWorkspaceProps {
  onActivity: () => void;
}

export function StudyGamesWorkspace({ onActivity }: StudyGamesWorkspaceProps) {
  const [activeGame, setActiveGame] = useState<StudyGameId>('chronicle_catcher');
  const [muted, setMuted] = useState(false);
  const [stats, setStats] = useState<StudyGamesStats>(() => loadStudyGameStats());

  useEffect(() => {
    saveStudyGameStats(stats);
  }, [stats]);

  const recordChronicleFinish = (result: { score: number; xpEarned: number }) => {
    setStats((prev) => ({
      ...prev,
      highScoreChronicle: Math.max(prev.highScoreChronicle, result.score),
      gamesPlayed: prev.gamesPlayed + 1,
      totalXp: prev.totalXp + result.xpEarned,
    }));
    onActivity();
  };

  const recordMatrixFinish = (result: { stars: number; xpEarned: number }) => {
    setStats((prev) => ({
      ...prev,
      bestMatrixStars: Math.max(prev.bestMatrixStars, result.stars),
      gamesPlayed: prev.gamesPlayed + 1,
      totalXp: prev.totalXp + result.xpEarned,
    }));
    onActivity();
  };

  const recordForgeFinish = (result: { solvedCount: number; xpEarned: number }) => {
    setStats((prev) => ({
      ...prev,
      conceptsForged: prev.conceptsForged + result.solvedCount,
      gamesPlayed: prev.gamesPlayed + 1,
      totalXp: prev.totalXp + result.xpEarned,
    }));
    onActivity();
  };

  return (
    <div className="space-y-6">
      {/* Top Arcade Header + KPI Summary */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4" />
              <span>Interactive 2D Study Arcade · All 5 Arts Subjects</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Board Revision Study Games
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              Reinforce dates, summits, maps, poetics, and PE mechanics through fast 2D mini-games — every round logs your daily study streak!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute game sound effects' : 'Mute game sound effects'}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto shrink-0 cursor-pointer"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span>SFX Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <span>SFX On</span>
              </>
            )}
          </button>
        </div>

        {/* 4 Concise Arcade Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Study XP
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#7A1222] dark:text-[#E5C158] flex items-center gap-1.5">
              <Trophy className="w-5 h-5" />
              <span>{stats.totalXp}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Catcher Best
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {stats.highScoreChronicle}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Matrix Best
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {stats.bestMatrixStars}/3 ★
            </div>
          </div>

          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3.5 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
              Terms Forged
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {stats.conceptsForged}
            </div>
          </div>
        </div>

        {/* 3-Game Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {(
            [
              {
                id: 'chronicle_catcher',
                title: '1. Chronicle Catcher',
                sub: '2D Canvas Arcade · Eras & Summits',
                icon: Sparkles,
              },
              {
                id: 'matrix_match',
                title: '2. Board Matrix Match',
                sub: '2D Felt Card Table · All 5 Subjects',
                icon: Grid2x2,
              },
              {
                id: 'concept_forge',
                title: '3. Concept Forge',
                sub: '2D Tile Scramble · Board Keywords',
                icon: Type,
              },
            ] as const
          ).map((g) => {
            const Icon = g.icon;
            const active = activeGame === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id)}
                className={`min-h-[54px] px-4 py-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] hover:border-[#7A1222]/60 dark:hover:border-[#E5C158]/60'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{g.title}</div>
                  <div
                    className={`text-[11px] truncate ${
                      active ? 'opacity-90' : 'text-[#5C3B40] dark:text-[#D5BFA8]'
                    }`}
                  >
                    {g.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Playable Game Stage */}
      {activeGame === 'chronicle_catcher' && (
        <ChronicleCatcherCanvasGame
          muted={muted}
          bestScore={stats.highScoreChronicle}
          onFinishRound={recordChronicleFinish}
        />
      )}

      {activeGame === 'matrix_match' && (
        <BoardMatrixMatchGame
          muted={muted}
          bestStars={stats.bestMatrixStars}
          onFinishRound={recordMatrixFinish}
        />
      )}

      {activeGame === 'concept_forge' && (
        <ConceptForgeGame
          muted={muted}
          totalForged={stats.conceptsForged}
          onFinishRound={recordForgeFinish}
        />
      )}
    </div>
  );
}
