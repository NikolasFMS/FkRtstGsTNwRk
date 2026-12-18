import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Eye, Fingerprint} from 'lucide-react';

interface HoldRevealButtonProps {
  idleLabel: string;
  holdingLabel: string;
  revealedLabel: string;
  holdDurationMs?: number;
  onHoldStart?: () => void;
  onRevealStateChange: (revealed: boolean) => void;
  onRevealedOnce?: () => void;
  className?: string;
}

/**
 * Tactile hold-to-reveal button (Requirement 7):
 * Keeps sensitive game information hidden until continuously held for `holdDurationMs`,
 * and immediately hides it again the instant the finger lifts.
 */
export const HoldRevealButton: React.FC<HoldRevealButtonProps> = ({
  idleLabel,
  holdingLabel,
  revealedLabel,
  holdDurationMs = 580,
  onHoldStart,
  onRevealStateChange,
  onRevealedOnce,
  className = '',
}) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const revealedRef = useRef<boolean>(false);

  const stopHolding = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    setProgress(0);
    if (revealedRef.current) {
      revealedRef.current = false;
      setIsRevealed(false);
      onRevealStateChange(false);
    }
  }, [onRevealStateChange]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHolding = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    setIsHolding(true);
    startTimeRef.current = performance.now();
    onHoldStart?.();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / holdDurationMs);
      setProgress(pct);

      if (pct >= 1) {
        rafRef.current = null;
        if (!revealedRef.current) {
          revealedRef.current = true;
          setIsRevealed(true);
          onRevealStateChange(true);
          onRevealedOnce?.();
        }
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [holdDurationMs, onHoldStart, onRevealStateChange, onRevealedOnce]);

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        (e.currentTarget as HTMLButtonElement).setPointerCapture?.(e.pointerId);
        beginHolding();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        stopHolding();
      }}
      onPointerCancel={stopHolding}
      onLostPointerCapture={stopHolding}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          beginHolding();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          stopHolding();
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative flex w-full min-h-[58px] select-none touch-none items-center justify-center overflow-hidden rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-5 py-3 font-display text-sm font-extrabold text-[#141418] shadow-[0_4px_0_#141418] transition-transform active:translate-y-0.5 dark:border-white/25 ${className}`}
    >
      {/* Smooth compositor progress fill */}
      <span
        aria-hidden="true"
        style={{transform: `scaleX(${isRevealed ? 1 : progress})`}}
        className={`pointer-events-none absolute inset-0 origin-left transition-colors ${
          isRevealed ? 'bg-[#00AEEF]' : 'bg-[#E6007E]'
        }`}
      />

      <span
        className={`relative z-10 flex items-center gap-2.5 transition-colors ${
          isRevealed || progress > 0.45 ? 'text-white' : 'text-[#141418]'
        }`}
      >
        {isRevealed ? (
          <Eye className="h-5 w-5 shrink-0" />
        ) : (
          <Fingerprint className="h-5 w-5 shrink-0" />
        )}
        <span className="whitespace-nowrap">
          {isRevealed ? revealedLabel : isHolding ? holdingLabel : idleLabel}
        </span>
      </span>
    </button>
  );
};
