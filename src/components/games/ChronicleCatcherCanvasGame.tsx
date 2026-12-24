import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CHRONICLE_DECKS,
  ChronicleDeckId,
  ChronicleItem,
  playGameSfx,
} from '../../data/studyGamesData';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

interface FallingScroll {
  item: ChronicleItem;
  lane: 0 | 1 | 2;
  y: number;
  speed: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface MissedRecord {
  item: ChronicleItem;
  expectedGate: string;
}

interface ChronicleCatcherCanvasGameProps {
  muted: boolean;
  bestScore: number;
  onFinishRound: (result: { score: number; xpEarned: number }) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ChronicleCatcherCanvasGame({
  muted,
  bestScore,
  onFinishRound,
}: ChronicleCatcherCanvasGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [deckId, setDeckId] = useState<ChronicleDeckId>('history');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [caughtCount, setCaughtCount] = useState(0);
  const [totalInDeck, setTotalInDeck] = useState(CHRONICLE_DECKS.history.items.length);
  const [activeLaneUI, setActiveLaneUI] = useState<0 | 1 | 2>(1);
  const [lastFeedback, setLastFeedback] = useState<string>(
    'Match each falling scroll to the right gate!'
  );
  const [missedList, setMissedList] = useState<MissedRecord[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Mutable simulation state inside RAF loop
  const simRef = useRef<{
    catcherLane: 0 | 1 | 2;
    catcherXRatio: number;
    queue: ChronicleItem[];
    activeScroll: FallingScroll | null;
    particles: BurstParticle[];
    score: number;
    combo: number;
    lives: number;
    caught: number;
    missed: MissedRecord[];
    lastTs: number;
    pauseBetweenScrollsMs: number;
  }>({
    catcherLane: 1,
    catcherXRatio: 0.5,
    queue: [],
    activeScroll: null,
    particles: [],
    score: 0,
    combo: 0,
    lives: 3,
    caught: 0,
    missed: [],
    lastTs: 0,
    pauseBetweenScrollsMs: 0,
  });

  const deck = CHRONICLE_DECKS[deckId];

  const moveCatcherToLane = useCallback((lane: 0 | 1 | 2) => {
    simRef.current.catcherLane = lane;
    setActiveLaneUI(lane);
  }, []);

  const stepCatcher = useCallback(
    (dir: -1 | 1) => {
      const next = Math.max(0, Math.min(2, simRef.current.catcherLane + dir)) as 0 | 1 | 2;
      moveCatcherToLane(next);
    },
    [moveCatcherToLane]
  );

  const startNewGame = useCallback(
    (chosenDeck: ChronicleDeckId = deckId) => {
      const chosen = CHRONICLE_DECKS[chosenDeck];
      const shuffled = shuffleArray(chosen.items);
      const firstItem = shuffled.shift() ?? null;

      simRef.current = {
        catcherLane: 1,
        catcherXRatio: 0.5,
        queue: shuffled,
        activeScroll: firstItem
          ? {
              item: firstItem,
              lane: firstItem.gateIndex,
              y: 44,
              speed: 62,
            }
          : null,
        particles: [],
        score: 0,
        combo: 0,
        lives: 3,
        caught: 0,
        missed: [],
        lastTs: 0,
        pauseBetweenScrollsMs: 0,
      };
      setDeckId(chosenDeck);
      setScore(0);
      setCombo(0);
      setLives(3);
      setWave(1);
      setCaughtCount(0);
      setTotalInDeck(chosen.items.length);
      setActiveLaneUI(1);
      setMissedList([]);
      setLastFeedback('Steer the Golden Chest into the matching Era / Category lane!');
      setGameState('PLAYING');
    },
    [deckId]
  );

  // Keyboard navigation when playing
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        stepCatcher(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        stepCatcher(1);
      } else if (e.key === '1') {
        moveCatcherToLane(0);
      } else if (e.key === '2') {
        moveCatcherToLane(1);
      } else if (e.key === '3') {
        moveCatcherToLane(2);
      } else if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        setGameState('PAUSED');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, stepCatcher, moveCatcherToLane]);

  // 2D HTML5 Canvas Game Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    let rafId = 0;

    const spawnParticles = (x: number, y: number, color: string) => {
      for (let i = 0; i < 16; i += 1) {
        const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
        const vel = 65 + Math.random() * 90;
        simRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * vel,
          vy: Math.sin(angle) * vel - 20,
          life: 1,
          color,
        });
      }
    };

    const drawRoundRect = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const tick = (ts: number) => {
      const canvas = canvasRef.current;
      const host = containerRef.current;
      if (!canvas || !host) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = host.clientWidth;
      const height = Math.max(350, Math.min(430, Math.round(width * 0.62)));

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sim = simRef.current;
      const dt = sim.lastTs ? Math.min(0.05, (ts - sim.lastTs) / 1000) : 0.016;
      sim.lastTs = ts;

      // Smooth catcher interpolation
      const targetRatio = (sim.catcherLane + 0.5) / 3;
      sim.catcherXRatio += (targetRatio - sim.catcherXRatio) * Math.min(1, dt * 16);

      // Update active scroll
      const catchLineY = height - 86;
      if (sim.pauseBetweenScrollsMs > 0) {
        sim.pauseBetweenScrollsMs -= dt * 1000;
        if (sim.pauseBetweenScrollsMs <= 0 && !sim.activeScroll && sim.queue.length > 0) {
          const nextItem = sim.queue.shift()!;
          const progressWave = Math.floor(sim.caught / 6) + 1;
          setWave(progressWave);
          // Scroll spawns cleanly in center lane visually so player must decide which gate to steer to!
          sim.activeScroll = {
            item: nextItem,
            lane: 1,
            y: 36,
            speed: 58 + (progressWave - 1) * 14,
          };
        }
      } else if (sim.activeScroll) {
        sim.activeScroll.y += sim.activeScroll.speed * dt;
        // Center horizontal drift subtly follows scroll origin, while player chooses destination gate
        if (sim.activeScroll.y >= catchLineY) {
          const hitItem = sim.activeScroll.item;
          const isMatch = sim.catcherLane === hitItem.gateIndex;
          const catcherPx = sim.catcherXRatio * width;

          if (isMatch) {
            sim.combo += 1;
            const multiplier = Math.min(4, 1 + Math.floor(sim.combo / 3));
            const pts = 100 * multiplier;
            sim.score += pts;
            sim.caught += 1;
            setScore(sim.score);
            setCombo(sim.combo);
            setCaughtCount(sim.caught);
            setLastFeedback(`+${pts} · ${hitItem.label} → ${deck.gates[hitItem.gateIndex]}`);
            playGameSfx(sim.combo >= 3 ? 'combo' : 'catch', muted);
            spawnParticles(catcherPx, catchLineY, '#E5C158');
          } else {
            sim.combo = 0;
            sim.lives -= 1;
            sim.missed.push({
              item: hitItem,
              expectedGate: deck.gates[hitItem.gateIndex],
            });
            setCombo(0);
            setLives(sim.lives);
            setMissedList([...sim.missed]);
            setLastFeedback(
              `Missed! "${hitItem.label}" belongs to ${deck.gates[hitItem.gateIndex]}`
            );
            playGameSfx('wrong', muted);
            spawnParticles(catcherPx, catchLineY, '#EF4444');
          }

          sim.activeScroll = null;

          if (sim.lives <= 0) {
            onFinishRound({
              score: sim.score,
              xpEarned: Math.max(20, Math.round(sim.score / 10)),
            });
            setGameState('GAME_OVER');
            return;
          }
          if (sim.queue.length === 0) {
            const lifeBonus = sim.lives * 150;
            const finalScore = sim.score + lifeBonus;
            sim.score = finalScore;
            setScore(finalScore);
            playGameSfx('win', muted);
            onFinishRound({
              score: finalScore,
              xpEarned: Math.max(40, Math.round(finalScore / 8)),
            });
            setGameState('ROUND_SUMMARY');
            return;
          }
          sim.pauseBetweenScrollsMs = 340;
        }
      } else if (sim.queue.length > 0) {
        const nextItem = sim.queue.shift()!;
        sim.activeScroll = {
          item: nextItem,
          lane: 1,
          y: 36,
          speed: 58,
        };
      }

      // Update particles
      sim.particles = sim.particles
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dt,
          y: p.y + p.vy * dt,
          vy: p.vy + 180 * dt,
          life: p.life - dt * 1.9,
        }))
        .filter((p) => p.life > 0);

      // ===== RENDER CANVAS =====
      ctx.save();
      ctx.scale(dpr, dpr);

      // Background royal arena surface
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#1B0408');
      bgGrad.addColorStop(1, '#2B060B');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 3 Vertical Gate Lanes
      const laneW = width / 3;
      for (let i = 0; i < 3; i += 1) {
        const isSelected = sim.catcherLane === i;
        ctx.fillStyle = isSelected ? 'rgba(212, 175, 55, 0.08)' : 'rgba(255, 255, 255, 0.02)';
        ctx.fillRect(i * laneW, 0, laneW, height);
        if (i > 0) {
          ctx.strokeStyle = 'rgba(212, 175, 55, 0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(i * laneW, 0);
          ctx.lineTo(i * laneW, height);
          ctx.stroke();
        }
      }

      // Bottom Gate Receptacles (Labels)
      for (let i = 0; i < 3; i += 1) {
        const gx = i * laneW + 8;
        const gw = laneW - 16;
        const gy = height - 64;
        const gh = 52;
        const isSelected = sim.catcherLane === i;

        drawRoundRect(ctx, gx, gy, gw, gh, 10);
        ctx.fillStyle = isSelected ? 'rgba(212, 175, 55, 0.22)' : 'rgba(22, 3, 6, 0.85)';
        ctx.fill();
        ctx.strokeStyle = isSelected ? '#E5C158' : 'rgba(212, 175, 55, 0.35)';
        ctx.lineWidth = isSelected ? 2 : 1;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = isSelected ? '#FBF5E9' : '#E5C158';
        ctx.font = `700 ${width < 460 ? 11 : 12.5}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(deck.gates[i], gx + gw / 2, gy + 22);

        ctx.fillStyle = '#D5BFA8';
        ctx.font = `500 ${width < 460 ? 9.5 : 10.5}px "IBM Plex Mono", monospace`;
        ctx.fillText(deck.gateSubtitles[i], gx + gw / 2, gy + 39);
      }

      // Catcher Bar (Moves smoothly across lanes above the Gate Receptacles)
      const catcherW = Math.min(130, laneW - 20);
      const catcherX = sim.catcherXRatio * width - catcherW / 2;
      const catcherY = height - 92;
      drawRoundRect(ctx, catcherX, catcherY, catcherW, 18, 9);
      ctx.fillStyle = '#E5C158';
      ctx.fill();
      ctx.strokeStyle = '#FBF5E9';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#160306';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARCHIVE GATE', catcherX + catcherW / 2, catcherY + 12.5);

      // Active Falling Chronicle Card
      if (sim.activeScroll) {
        const sc = sim.activeScroll;
        const cardW = Math.min(width - 28, 320);
        const cardX = width / 2 - cardW / 2;
        const cardY = sc.y;
        const cardH = 62;

        // Guide line showing progress toward catch line
        ctx.strokeStyle = 'rgba(229, 193, 88, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(width / 2, cardY + cardH);
        ctx.lineTo(sim.catcherXRatio * width, catcherY);
        ctx.stroke();
        ctx.setLineDash([]);

        drawRoundRect(ctx, cardX, cardY, cardW, cardH, 12);
        ctx.fillStyle = '#FAF7F2';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#7A1222';
        ctx.font = `700 ${width < 460 ? 12.5 : 14}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(sc.item.label, width / 2, cardY + 26, cardW - 20);

        ctx.fillStyle = '#5C3B40';
        ctx.font = `500 ${width < 460 ? 10.5 : 11.5}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(sc.item.clue, width / 2, cardY + 46, cardW - 20);
      }

      // Particles
      for (const p of sim.particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [gameState, deck, muted, onFinishRound]);

  const handleCanvasPointer = (clientX: number) => {
    if (gameState !== 'PLAYING' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const lane = Math.min(2, Math.floor((relX / rect.width) * 3)) as 0 | 1 | 2;
    moveCatcherToLane(lane);
  };

  return (
    <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] overflow-hidden">
      {/* Unobtrusive Top HUD */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15 bg-[#FAF7F2]/80 dark:bg-[#1B0408] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            {deck.title}
          </h2>
          <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            {lastFeedback}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
          <span>
            SCORE: <strong className="text-[#7A1222] dark:text-[#E5C158]">{score}</strong>
          </span>
          <span>·</span>
          <span>
            COMBO: <strong className="text-emerald-700 dark:text-emerald-400">{combo}x</strong>
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <strong>HP {lives}/3</strong>
          </span>
          <span>·</span>
          <span>
            WAVE <strong>{wave}</strong> ({caughtCount}/{totalInDeck})
          </span>
        </div>
      </div>

      {/* TITLE MENU */}
      {gameState === 'TITLE_MENU' && (
        <div className="p-5 sm:p-8 space-y-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              2D Canvas Arcade · Personal Best: {bestScore} pts
            </div>
            <h3 className="font-display text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
              Choose Your Chronicle Deck
            </h3>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              Historical &amp; Policy scrolls descend from the archive. Tap a lane (or use Arrow keys / 1-2-3) to position the Golden Gate underneath the matching Era or Subject before impact!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {(Object.keys(CHRONICLE_DECKS) as ChronicleDeckId[]).map((id) => {
              const d = CHRONICLE_DECKS[id];
              const active = deckId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeckId(id)}
                  className={`rounded-xl border p-4 text-left transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/8 dark:bg-[#D4AF37]/15'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306]'
                  }`}
                >
                  <div className="text-sm font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                    {d.title}
                  </div>
                  <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">{d.subtitle}</p>
                  <div className="pt-1 text-[11px] font-mono text-[#7A1222] dark:text-[#E5C158]">
                    {d.gates.join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => startNewGame(deckId)}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Start Game</span>
          </button>
        </div>
      )}

      {/* ACTIVE PLAY CANVAS + TOUCH LANE CONTROLS */}
      {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <div className="p-4 sm:p-5 space-y-3">
          <div
            ref={containerRef}
            className="relative rounded-xl overflow-hidden border border-[#D4AF37]/40 bg-[#1B0408] touch-none select-none"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => handleCanvasPointer(e.clientX)}
              onPointerMove={(e) => {
                if (e.buttons > 0) handleCanvasPointer(e.clientX);
              }}
              className="block w-full cursor-pointer"
            />

            {gameState === 'PAUSED' && (
              <div className="absolute inset-0 bg-[#160306]/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 text-center">
                <div className="font-display text-2xl font-bold text-[#E5C158]">
                  Archive Paused
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      simRef.current.lastTs = 0;
                      setGameState('PLAYING');
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#D4AF37] text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    <span>Resume</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameState('TITLE_MENU')}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-[#FBF5E9] text-xs font-semibold cursor-pointer"
                  >
                    Change Deck
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Dedicated Thumb Lane Controls + Pause */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex-1 grid grid-cols-3 gap-2 min-w-[260px]">
              {deck.gates.map((gateName, idx) => {
                const lane = idx as 0 | 1 | 2;
                const active = activeLaneUI === lane;
                return (
                  <button
                    key={gateName}
                    type="button"
                    onClick={() => moveCatcherToLane(lane)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                        : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9]'
                    }`}
                  >
                    {idx + 1}. {gateName}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Move Left"
                onClick={() => stepCatcher(-1)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Move Right"
                onClick={() => stepCatcher(1)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] flex items-center justify-center cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setGameState(gameState === 'PAUSED' ? 'PLAYING' : 'PAUSED')}
                className="min-h-[44px] px-3.5 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER SUMMARY */}
      {(gameState === 'ROUND_SUMMARY' || gameState === 'GAME_OVER') && (
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE5D7] dark:border-[#D4AF37]/15">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7A1222] dark:text-[#E5C158] inline-flex items-center gap-1.5">
                {gameState === 'ROUND_SUMMARY' ? (
                  <>
                    <Award className="w-4 h-4" />
                    <span>Deck Cleared · Round Victory</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run Ended · Out of Lives</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                Final Score: {score} pts
              </h3>
              <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                Caught {caughtCount} of {totalInDeck} chronicle scrolls · Remaining HP: {lives}/3
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => startNewGame(deckId)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-xs font-semibold cursor-pointer"
              >
                Decks
              </button>
            </div>
          </div>

          {missedList.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#7A1222] dark:text-[#E5C158]">
                Review Missed Cards ({missedList.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {missedList.map((m, i) => (
                  <div
                    key={`${m.item.id}-${i}`}
                    className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] p-3 text-xs space-y-0.5"
                  >
                    <div className="font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                      {m.item.label}
                    </div>
                    <div className="text-[#5C3B40] dark:text-[#D5BFA8]">
                      Correct Gate: <strong>{m.expectedGate}</strong> · {m.item.clue}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
