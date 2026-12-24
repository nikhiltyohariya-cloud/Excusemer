import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Layers, Play, RotateCcw, Star } from 'lucide-react';
import {
  MATRIX_MATCH_PAIRS,
  MatrixMatchPair,
  playGameSfx,
} from '../../data/studyGamesData';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';
type SubjectFilter = 'all' | 'his' | 'pol' | 'geo' | 'eng' | 'pe';

interface MatrixCardTile {
  uid: string;
  pairId: string;
  kind: 'prompt' | 'answer';
  text: string;
  subjectLabel: string;
}

interface BoardMatrixMatchGameProps {
  muted: boolean;
  bestStars: number;
  onFinishRound: (result: { stars: number; xpEarned: number }) => void;
}

function shuffle<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function BoardMatrixMatchGame({
  muted,
  bestStars,
  onFinishRound,
}: BoardMatrixMatchGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');
  const [pairCount, setPairCount] = useState<6 | 8>(6);

  const [tiles, setTiles] = useState<MatrixCardTile[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [lockInput, setLockInput] = useState(false);

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [gameState]);

  const startTable = (chosenSubject: SubjectFilter = subjectFilter, count: 6 | 8 = pairCount) => {
    const pool =
      chosenSubject === 'all'
        ? MATRIX_MATCH_PAIRS
        : MATRIX_MATCH_PAIRS.filter((p) => p.subject === chosenSubject);
    const actualCount = Math.min(count, pool.length);
    const picked: MatrixMatchPair[] = shuffle(pool).slice(0, actualCount);

    const cardDeck: MatrixCardTile[] = shuffle(
      picked.flatMap((pair) => [
        {
          uid: `${pair.id}-p`,
          pairId: pair.id,
          kind: 'prompt' as const,
          text: pair.promptCard,
          subjectLabel: pair.subjectLabel,
        },
        {
          uid: `${pair.id}-a`,
          pairId: pair.id,
          kind: 'answer' as const,
          text: pair.answerCard,
          subjectLabel: pair.subjectLabel,
        },
      ])
    );

    setSubjectFilter(chosenSubject);
    setPairCount(count);
    setTiles(cardDeck);
    setFlippedUids([]);
    setMatchedPairIds([]);
    setMoves(0);
    setCombo(0);
    setElapsedSec(0);
    setLockInput(false);
    setGameState('PLAYING');
  };

  const handleFlipCard = (tile: MatrixCardTile) => {
    if (lockInput) return;
    if (matchedPairIds.includes(tile.pairId)) return;
    if (flippedUids.includes(tile.uid)) return;

    playGameSfx('flip', muted);
    const nextFlipped = [...flippedUids, tile.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length < 2) return;

    const firstTile = tiles.find((t) => t.uid === nextFlipped[0]);
    const secondTile = tile;
    if (!firstTile) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (firstTile.pairId === secondTile.pairId) {
      const nextMatched = [...matchedPairIds, tile.pairId];
      const nextCombo = combo + 1;
      setMatchedPairIds(nextMatched);
      setCombo(nextCombo);
      setFlippedUids([]);
      playGameSfx(nextCombo >= 2 ? 'combo' : 'catch', muted);

      const totalPairs = tiles.length / 2;
      if (nextMatched.length >= totalPairs) {
        const stars =
          nextMoves <= totalPairs + 3 ? 3 : nextMoves <= totalPairs + 7 ? 2 : 1;
        playGameSfx('win', muted);
        onFinishRound({
          stars,
          xpEarned: stars * 35 + Math.max(0, 60 - elapsedSec),
        });
        window.setTimeout(() => setGameState('ROUND_SUMMARY'), 280);
      }
    } else {
      setCombo(0);
      setLockInput(true);
      playGameSfx('wrong', muted);
      window.setTimeout(() => {
        setFlippedUids([]);
        setLockInput(false);
      }, 680);
    }
  };

  const totalPairs = tiles.length / 2 || pairCount;
  const computedStars =
    moves <= totalPairs + 3 ? 3 : moves <= totalPairs + 7 ? 2 : 1;

  return (
    <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] overflow-hidden">
      {/* Unobtrusive Top HUD */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15 bg-[#FAF7F2]/80 dark:bg-[#1B0408] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            Board Matrix Card Match
          </h2>
          <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            Pair each Arts key term or thinker card with its official CBSE Board concept.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
          <span>
            PAIRS: <strong className="text-[#7A1222] dark:text-[#E5C158]">{matchedPairIds.length}/{totalPairs}</strong>
          </span>
          <span>·</span>
          <span>
            MOVES: <strong>{moves}</strong>
          </span>
          <span>·</span>
          <span>
            TIME: <strong>{elapsedSec}s</strong>
          </span>
        </div>
      </div>

      {gameState === 'TITLE_MENU' && (
        <div className="p-5 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              2D Card Table · Best Rating: {bestStars}/3 Stars
            </div>
            <h3 className="font-display text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Select Subject Deck &amp; Table Size
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All 5 Arts Subjects' },
                { id: 'his', label: 'History (027)' },
                { id: 'pol', label: 'Pol. Science (028)' },
                { id: 'geo', label: 'Geography (029)' },
                { id: 'eng', label: 'English Elec. (001)' },
                { id: 'pe', label: 'Phy. Edu (048)' },
              ] as { id: SubjectFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSubjectFilter(opt.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  subjectFilter === opt.id
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {subjectFilter === 'all' && (
            <div className="flex items-center gap-2">
              {([6, 8] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPairCount(sz)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    pairCount === sz
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/10 dark:bg-[#D4AF37]/15 text-[#7A1222] dark:text-[#E5C158]'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 text-[#5C3B40] dark:text-[#D5BFA8]'
                  }`}
                >
                  {sz === 6 ? '12 Cards (4×3)' : '16 Cards (4×4)'}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => startTable(subjectFilter, subjectFilter === 'all' ? pairCount : 6)}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Deal Cards</span>
          </button>
        </div>
      )}

      {gameState === 'PLAYING' && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Rich emerald felt card table surface (60% dominant table) */}
          <div className="rounded-2xl border-2 border-[#D4AF37]/45 bg-[#0F5132] p-3.5 sm:p-5 shadow-inner">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
              {tiles.map((tile) => {
                const isMatched = matchedPairIds.includes(tile.pairId);
                const isFlipped = isMatched || flippedUids.includes(tile.uid);

                return (
                  <button
                    key={tile.uid}
                    type="button"
                    disabled={isMatched || isFlipped || lockInput}
                    onClick={() => handleFlipCard(tile)}
                    className={`min-h-[96px] sm:min-h-[108px] rounded-xl border p-3 text-left transition-transform duration-150 flex flex-col justify-between cursor-pointer ${
                      isMatched
                        ? 'border-emerald-300 bg-emerald-50 text-[#0F5132] scale-[0.98] opacity-90'
                        : isFlipped
                        ? 'border-[#D4AF37] bg-[#FFFFFF] text-[#1F080C] shadow-md -translate-y-0.5'
                        : 'border-[#D4AF37]/40 bg-[#1B0408] hover:bg-[#2B060B] text-[#E5C158] hover:-translate-y-0.5'
                    }`}
                  >
                    {isFlipped ? (
                      <>
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#7A1222]">
                          <span>{tile.subjectLabel}</span>
                          <span>{tile.kind === 'prompt' ? 'TERM' : 'CONCEPT'}</span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-semibold leading-snug">
                          {tile.text}
                        </div>
                        <div className="flex justify-end">
                          {isMatched && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-center">
                        <Layers className="w-5 h-5 opacity-80" />
                        <span className="font-display text-[10px] font-bold tracking-[0.16em]">
                          VVV
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:underline cursor-pointer"
            >
              ← Change Subject Deck
            </button>
            <button
              type="button"
              onClick={() => startTable(subjectFilter, subjectFilter === 'all' ? pairCount : 6)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reshuffle</span>
            </button>
          </div>
        </div>
      )}

      {gameState === 'ROUND_SUMMARY' && (
        <div className="p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 text-[#E5C158]">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-7 h-7 ${
                  s <= computedStars
                    ? 'fill-[#E5C158] text-[#E5C158]'
                    : 'text-[#E5D8C5] dark:text-[#3A0A12]'
                }`}
              />
            ))}
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
              <Award className="w-4 h-4" />
              <span>Table Cleared!</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              {totalPairs} Pairs Matched in {moves} Moves ({elapsedSec}s)
            </h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => startTable(subjectFilter, subjectFilter === 'all' ? pairCount : 6)}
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
              Change Deck
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
