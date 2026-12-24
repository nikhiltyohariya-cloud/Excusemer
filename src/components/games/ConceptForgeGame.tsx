import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Delete,
  Lightbulb,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import {
  CONCEPT_FORGE_PUZZLES,
  ConceptForgePuzzle,
  playGameSfx,
} from '../../data/studyGamesData';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

interface ScrambledTile {
  uid: string;
  char: string;
  used: boolean;
}

interface ConceptForgeGameProps {
  muted: boolean;
  totalForged: number;
  onFinishRound: (result: { solvedCount: number; xpEarned: number }) => void;
}

const DECOY_LETTERS = 'AEIOURSTLNMPDK';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRackForPuzzle(puzzle: ConceptForgePuzzle): ScrambledTile[] {
  const letters = puzzle.answer.split('');
  const decoyCount = Math.min(4, Math.max(2, 12 - letters.length));
  const decoys: string[] = [];
  for (let i = 0; i < decoyCount; i += 1) {
    decoys.push(DECOY_LETTERS[(puzzle.answer.length * 3 + i * 5) % DECOY_LETTERS.length]);
  }
  return shuffle(
    [...letters, ...decoys].map((char, idx) => ({
      uid: `${puzzle.id}-t${idx}`,
      char,
      used: false,
    }))
  );
}

export function ConceptForgeGame({
  muted,
  totalForged,
  onFinishRound,
}: ConceptForgeGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [roundSize, setRoundSize] = useState<6 | 10>(6);
  const [puzzles, setPuzzles] = useState<ConceptForgePuzzle[]>([]);
  const [index, setIndex] = useState(0);
  const [rack, setRack] = useState<ScrambledTile[]>([]);
  const [pickedTileUids, setPickedTileUids] = useState<string[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [chapterRevealed, setChapterRevealed] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [statusBanner, setStatusBanner] = useState<{
    tone: 'ok' | 'err' | 'info';
    text: string;
  } | null>(null);

  const currentPuzzle = puzzles[index] ?? null;

  const setupPuzzle = useCallback((p: ConceptForgePuzzle) => {
    setRack(buildRackForPuzzle(p));
    setPickedTileUids([]);
    setChapterRevealed(false);
    setStatusBanner(null);
  }, []);

  const startRound = (size: 6 | 10 = roundSize) => {
    const selected = shuffle(CONCEPT_FORGE_PUZZLES).slice(0, size);
    setRoundSize(size);
    setPuzzles(selected);
    setIndex(0);
    setHintsUsed(0);
    setSolvedCount(0);
    setStreak(0);
    setupPuzzle(selected[0]);
    setGameState('PLAYING');
  };

  const formedWord = useMemo(() => {
    return pickedTileUids
      .map((uid) => rack.find((t) => t.uid === uid)?.char ?? '')
      .join('');
  }, [pickedTileUids, rack]);

  const advanceNext = useCallback(
    (nextSolvedTotal: number) => {
      if (index + 1 >= puzzles.length) {
        playGameSfx('win', muted);
        onFinishRound({
          solvedCount: nextSolvedTotal,
          xpEarned: nextSolvedTotal * 25,
        });
        setGameState('ROUND_SUMMARY');
      } else {
        const nextIdx = index + 1;
        setIndex(nextIdx);
        setupPuzzle(puzzles[nextIdx]);
      }
    },
    [index, puzzles, muted, onFinishRound, setupPuzzle]
  );

  const handleTapTile = useCallback(
    (tile: ScrambledTile) => {
      if (!currentPuzzle || tile.used) return;
      if (pickedTileUids.length >= currentPuzzle.answer.length) return;

      playGameSfx('flip', muted);
      const nextPicked = [...pickedTileUids, tile.uid];
      setPickedTileUids(nextPicked);
      setRack((prev) =>
        prev.map((t) => (t.uid === tile.uid ? { ...t, used: true } : t))
      );
      setStatusBanner(null);

      // Auto-check once full length reached
      if (nextPicked.length === currentPuzzle.answer.length) {
        const attempt = nextPicked
          .map((uid) => rack.find((t) => t.uid === uid)?.char ?? '')
          .join('');
        if (attempt === currentPuzzle.answer) {
          const nextSolved = solvedCount + 1;
          const nextStreak = streak + 1;
          setSolvedCount(nextSolved);
          setStreak(nextStreak);
          playGameSfx(nextStreak >= 2 ? 'combo' : 'catch', muted);
          setStatusBanner({
            tone: 'ok',
            text: `Forged "${currentPuzzle.answer}"! (${currentPuzzle.chapterHint})`,
          });
          window.setTimeout(() => advanceNext(nextSolved), 750);
        } else {
          setStreak(0);
          playGameSfx('wrong', muted);
          setStatusBanner({
            tone: 'err',
            text: `"${attempt}" does not match — tap slots to remove letters or use Hint!`,
          });
        }
      }
    },
    [currentPuzzle, pickedTileUids, rack, muted, solvedCount, streak, advanceNext]
  );

  const handleRemoveSlotAt = useCallback(
    (slotIdx: number) => {
      const uid = pickedTileUids[slotIdx];
      if (!uid) return;
      setPickedTileUids((prev) => prev.filter((_, i) => i !== slotIdx));
      setRack((prev) => prev.map((t) => (t.uid === uid ? { ...t, used: false } : t)));
      setStatusBanner(null);
    },
    [pickedTileUids]
  );

  const handleBackspace = useCallback(() => {
    if (pickedTileUids.length === 0) return;
    handleRemoveSlotAt(pickedTileUids.length - 1);
  }, [pickedTileUids.length, handleRemoveSlotAt]);

  const handleHintRevealLetter = () => {
    if (!currentPuzzle) return;
    const pos = pickedTileUids.length;
    if (pos >= currentPuzzle.answer.length) return;
    const targetChar = currentPuzzle.answer[pos];
    const matchTile = rack.find((t) => !t.used && t.char === targetChar);
    if (matchTile) {
      setHintsUsed((h) => h + 1);
      handleTapTile(matchTile);
    } else {
      // Clear wrong suffix first if needed
      setPickedTileUids([]);
      setRack((prev) => prev.map((t) => ({ ...t, used: false })));
      setStatusBanner({
        tone: 'info',
        text: 'Cleared mismatched letters — tap Hint again to auto-place the next letter.',
      });
    }
  };

  // Keyboard support during Concept Forge play
  useEffect(() => {
    if (gameState !== 'PLAYING' || !currentPuzzle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      const ch = e.key.toUpperCase();
      if (/^[A-Z]$/.test(ch)) {
        const candidate = rack.find((t) => !t.used && t.char === ch);
        if (candidate) handleTapTile(candidate);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, currentPuzzle, rack, handleTapTile, handleBackspace]);

  return (
    <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] overflow-hidden">
      {/* Unobtrusive Top HUD */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15 bg-[#FAF7F2]/80 dark:bg-[#1B0408] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            Board Concept Forge
          </h2>
          <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            Assemble CBSE Arts keywords letter-by-letter from board clues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
          <span>
            PUZZLE:{' '}
            <strong className="text-[#7A1222] dark:text-[#E5C158]">
              {gameState === 'PLAYING' ? `${index + 1}/${puzzles.length}` : `${totalForged} forged`}
            </strong>
          </span>
          <span>·</span>
          <span>
            SOLVED: <strong className="text-emerald-700 dark:text-emerald-400">{solvedCount}</strong>
          </span>
          <span>·</span>
          <span>
            STREAK: <strong>{streak}x</strong>
          </span>
        </div>
      </div>

      {gameState === 'TITLE_MENU' && (
        <div className="p-5 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              2D Term Builder · Total Concepts Forged: {totalForged}
            </div>
            <h3 className="font-display text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Choose Sprint Length
            </h3>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              Tap scrambled letter tiles (or type on your keyboard) to spell key CBSE terms across History, Pol. Science, Geography, English Elective &amp; PE. Includes multi-tier hints.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {([6, 10] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setRoundSize(sz)}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  roundSize === sz
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                {sz} Concept Terms
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => startRound(roundSize)}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Start Concept Forge</span>
          </button>
        </div>
      )}

      {gameState === 'PLAYING' && currentPuzzle && (
        <div className="p-5 sm:p-7 space-y-5">
          {/* Clue Box */}
          <div className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
              <span>{currentPuzzle.subjectLabel}</span>
              <span>{currentPuzzle.answer.length} Letters</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              {currentPuzzle.clue}
            </p>
            {chapterRevealed && (
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Hint · Chapter: {currentPuzzle.chapterHint}
              </div>
            )}
          </div>

          {/* Target Answer Slots */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: currentPuzzle.answer.length }).map((_, slotIdx) => {
              const char = formedWord[slotIdx] ?? '';
              return (
                <button
                  key={slotIdx}
                  type="button"
                  disabled={!char}
                  onClick={() => handleRemoveSlotAt(slotIdx)}
                  className={`w-11 h-12 sm:w-12 sm:h-13 rounded-xl border-2 font-mono text-lg sm:text-xl font-bold flex items-center justify-center transition-colors ${
                    char
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-white dark:bg-[#24060B] text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer'
                      : 'border-dashed border-[#C7B398] dark:border-[#D4AF37]/30 bg-[#FAF7F2]/50 dark:bg-[#160306]/60 text-transparent'
                  }`}
                >
                  {char || '_'}
                </button>
              );
            })}
          </div>

          {statusBanner && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 ${
                statusBanner.tone === 'ok'
                  ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : statusBanner.tone === 'err'
                  ? 'border-rose-500/45 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  : 'border-amber-500/45 bg-amber-500/10 text-amber-900 dark:text-amber-200'
              }`}
            >
              {statusBanner.tone === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{statusBanner.text}</span>
            </div>
          )}

          {/* Tactile Letter Tile Rack (>=44px touch targets) */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {rack.map((tile) => (
              <button
                key={tile.uid}
                type="button"
                disabled={tile.used}
                onClick={() => handleTapTile(tile)}
                className={`min-w-[46px] min-h-[46px] px-3 rounded-xl border font-mono text-base font-bold transition-transform cursor-pointer ${
                  tile.used
                    ? 'border-[#E5D8C5]/40 dark:border-[#D4AF37]/10 bg-[#FAF7F2]/40 dark:bg-[#160306]/40 opacity-30 cursor-default'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12] text-[#1F080C] dark:text-[#E5C158] active:scale-95'
                }`}
              >
                {tile.char}
              </button>
            ))}
          </div>

          {/* 3-Action Bar: Backspace | Tiered Hints | Skip */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleBackspace}
              disabled={pickedTileUids.length === 0}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Delete className="w-4 h-4" />
              <span>Undo Letter</span>
            </button>

            <button
              type="button"
              onClick={handleHintRevealLetter}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#7A1222]/40 dark:border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#160306] text-[#7A1222] dark:text-[#E5C158] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Reveal Next Letter</span>
            </button>

            {!chapterRevealed && (
              <button
                type="button"
                onClick={() => {
                  setChapterRevealed(true);
                  setHintsUsed((h) => h + 1);
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158]" />
                <span>Chapter Clue</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setStreak(0);
                setStatusBanner({
                  tone: 'info',
                  text: `Skipped — Answer was ${currentPuzzle.answer}`,
                });
                window.setTimeout(() => advanceNext(solvedCount), 850);
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold inline-flex items-center gap-1.5 text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
              <span>Skip</span>
            </button>
          </div>
        </div>
      )}

      {gameState === 'ROUND_SUMMARY' && (
        <div className="p-6 sm:p-8 text-center space-y-4">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            <span>Concept Sprint Complete</span>
          </div>
          <h3 className="font-display text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            Forged {solvedCount} of {puzzles.length} CBSE Board Terms
          </h3>
          <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            Hints used: {hintsUsed} · Earned +{solvedCount * 25} Study XP
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => startRound(roundSize)}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold cursor-pointer"
            >
              Options
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
