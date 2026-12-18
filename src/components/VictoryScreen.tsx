import React, {useEffect, useRef, useState} from 'react';
import {Crown, Download, Home, RotateCcw, Trophy} from 'lucide-react';
import {Masterpiece, MatchPlayer} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {DrawingCanvas, exportMasterpieceToPng} from './DrawingCanvas';
import {MarkerIcon} from './OinkArt';

interface VictoryScreenProps {
  t: TranslationDict;
  players: MatchPlayer[];
  targetScore: number;
  masterpieces: Masterpiece[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

const CONFETTI_COLORS = [
  '#E6007E',
  '#FFE600',
  '#00AEEF',
  '#FF7A00',
  '#5EB332',
  '#FFFFFF',
];

interface Particle {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  rot: number;
  vRot: number;
  shape: 'rect' | 'circle' | 'star';
  color: string;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  t,
  players,
  targetScore,
  masterpieces,
  onPlayAgain,
  onGoHome,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const sorted = [...players].sort((a, b) => b.score - a.score);
  const topScore = sorted[0]?.score ?? 0;
  const winners = sorted.filter((p) => p.score === topScore);

  const [displayScore, setDisplayScore] = useState(0);

  // Smooth score count-up animation for the champion
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || topScore <= 0) {
      setDisplayScore(topScore);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 680;
    const step = (now: number) => {
      const pct = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - pct, 3);
      setDisplayScore(Math.round(eased * topScore));
      if (pct < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [topScore]);

  // Dual side-cannon firework burst + celebratory confetti rain (Oink palette)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const shapes: Particle['shape'][] = ['rect', 'rect', 'circle', 'star'];
    const particles: Particle[] = [];

    // Initial twin cannon burst from bottom-left and bottom-right corners
    const spawnCannon = (fromLeft: boolean, count: number) => {
      const originX = fromLeft ? -10 : window.innerWidth + 10;
      const originY = window.innerHeight * 0.62;
      for (let i = 0; i < count; i++) {
        const angle = fromLeft
          ? -Math.PI * (0.18 + Math.random() * 0.28)
          : -Math.PI * (0.54 + Math.random() * 0.28);
        const speed = 9 + Math.random() * 11;
        particles.push({
          x: originX,
          y: originY,
          w: 7 + Math.random() * 7,
          h: 9 + Math.random() * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.22 + Math.random() * 0.1,
          drag: 0.985,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        });
      }
    };

    spawnCannon(true, 45);
    spawnCannon(false, 45);

    // Ambient falling celebratory confetti
    for (let i = 0; i < 48; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: -30 - Math.random() * window.innerHeight * 0.8,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 7,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 1.8 + Math.random() * 2.4,
        gravity: 0.012,
        drag: 0.996,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      });
    }

    const drawStar = (c: CanvasRenderingContext2D, r: number) => {
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerA = outerA + Math.PI / 5;
        const ox = Math.cos(outerA) * r;
        const oy = Math.sin(outerA) * r;
        const ix = Math.cos(innerA) * (r * 0.45);
        const iy = Math.sin(innerA) * (r * 0.45);
        if (i === 0) c.moveTo(ox, oy);
        else c.lineTo(ox, oy);
        c.lineTo(ix, iy);
      }
      c.closePath();
      c.fill();
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > window.innerHeight + 35) {
          p.y = -25;
          p.x = Math.random() * window.innerWidth;
          p.vx = (Math.random() - 0.5) * 1.8;
          p.vy = 1.9 + Math.random() * 2.4;
          p.gravity = 0.012;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          drawStar(ctx, p.w * 0.65);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-4 pt-3 pb-safe md:mx-auto md:max-w-3xl">
      {/* Dual-cannon celebratory confetti canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto thin-scroll py-1">
        {/* Hero Animated Champion Card */}
        <div className="animate-screen-up oink-card relative shrink-0 overflow-hidden rounded-3xl border-2 border-[#141418] bg-[#E6007E] px-5 py-6 text-center text-white dark:border-white/25">
          {/* Subtle rotating geometric starburst rays behind Trophy */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            className="animate-victory-spin pointer-events-none absolute left-1/2 top-14 h-64 w-64 -translate-x-1/2 -translate-y-1/2 opacity-15"
          >
            {Array.from({length: 12}).map((_, idx) => (
              <polygon
                key={idx}
                points="120,120 112,0 128,0"
                fill="#FFE600"
                transform={`rotate(${idx * 30} 120 120)`}
              />
            ))}
          </svg>

          <div className="relative z-10 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <span
                aria-hidden="true"
                className="animate-victory-halo absolute h-20 w-20 rounded-3xl bg-[#FFE600]"
              />
              <div className="animate-victory-trophy relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#141418] bg-[#FFE600] text-[#141418] shadow-[0_4px_0_#141418]">
                <Trophy className="h-9 w-9" />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wide text-[#FFE600]">
              <Crown className="h-3.5 w-3.5" />
              <span>
                {winners.length > 1 ? t.victoryMultiTitle : t.victoryTitle}
              </span>
            </div>

            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-balance drop-shadow-[0_2px_0_rgba(20,20,24,0.35)]">
              {winners.map((w) => w.name).join(' & ')}
            </h1>

            <div className="mt-2.5 inline-flex items-baseline gap-2 rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-4 py-1 text-[#141418] shadow-[0_3px_0_#141418]">
              <span className="font-mono-num text-2xl font-extrabold tabular-nums">
                {displayScore}
              </span>
              <span className="text-xs font-extrabold">
                {t.victorySub(targetScore)}
              </span>
            </div>
          </div>
        </div>

        {/* Final Standings */}
        <div className="space-y-1.5">
          {sorted.map((p, i) => {
            const marker = getMarkerById(p.colorId);
            const isTop = p.score === topScore;
            return (
              <div
                key={p.id}
                style={{animationDelay: `${120 + i * 70}ms`}}
                className={`animate-screen-up flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 ${
                  isTop
                    ? 'border-[#141418] bg-[#FFE600]/28 dark:border-[#FFE600]/65 dark:bg-[#FFE600]/14'
                    : 'border-black/8 bg-white dark:border-white/10 dark:bg-[#1B1B24]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-5 font-mono-num text-xs font-extrabold text-[#707082] dark:text-[#9898AA]">
                    {i + 1}.
                  </span>
                  <MarkerIcon colorHex={marker.hex} size={22} className="shrink-0" />
                  <span className="font-display text-sm font-bold truncate">
                    {p.name}
                  </span>
                </div>
                <span className="font-mono-num text-base font-extrabold tabular-nums">
                  {p.score}
                </span>
              </div>
            );
          })}
        </div>

        {/* Match Masterpieces Gallery (Phone Canvas Mode) */}
        {masterpieces.length > 0 && (
          <div className="pt-1">
            <p className="mb-2 text-xs font-extrabold text-[#606072] dark:text-[#A4A4B5]">
              {t.masterpiecesGallery}
            </p>
            <div className="flex gap-3 overflow-x-auto pb-1 thin-scroll">
              {masterpieces.map((art) => (
                <div key={art.roundNumber} className="w-44 shrink-0 space-y-1.5">
                  <DrawingCanvas
                    strokes={art.strokes}
                    pendingStroke={null}
                    canDraw={false}
                    activeColorHex="#141418"
                    title={art.title || art.word}
                    className="h-36"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      exportMasterpieceToPng(
                        art.strokes,
                        art.title || art.word,
                        art.category
                      )
                    }
                    className="flex w-full min-h-[34px] items-center justify-center gap-1 rounded-xl border border-black/15 bg-white px-2 text-[11px] font-bold text-[#141418] dark:border-white/15 dark:bg-[#1B1B24] dark:text-white"
                  >
                    <Download className="h-3 w-3 shrink-0" />
                    <span className="truncate">{art.title || art.word}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTAs */}
      <div className="relative z-10 shrink-0 flex items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#141418]/20 bg-white px-4 text-xs font-extrabold text-[#141418] transition-transform active:scale-95 dark:border-white/20 dark:bg-[#1B1B24] dark:text-white whitespace-nowrap shrink-0"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>{t.backToMainMenu}</span>
        </button>

        <button
          type="button"
          onClick={onPlayAgain}
          className="oink-btn-shadow flex flex-1 min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-5 py-3 font-display text-sm font-bold text-white dark:border-white/25 whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span>{t.playAgainSamePlayers}</span>
        </button>
      </div>
    </div>
  );
};
