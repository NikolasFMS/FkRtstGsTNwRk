let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delayMs = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + durationMs / 1000 + 0.02);
}

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 12): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Unsupported on iOS Safari — fail silently
    }
  }
}

export function playTap(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, 10);
  if (!sound) return;
  playTone(540, 55, 'triangle', 0.05);
}

export function playHoldStart(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, 14);
  if (!sound) return;
  playTone(340, 110, 'sine', 0.045);
}

export function playRevealSuccess(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, [18, 35, 28]);
  if (!sound) return;
  playTone(523.25, 110, 'triangle', 0.075, 0);
  playTone(783.99, 170, 'triangle', 0.08, 70);
}

export function playStrokeComplete(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, 16);
  if (!sound) return;
  playTone(440, 70, 'sine', 0.06, 0);
  playTone(620, 90, 'sine', 0.065, 55);
}

export function playCountdownTick(sound: boolean, haptics: boolean, final = false): void {
  triggerHaptic(haptics, final ? [45, 30, 65] : 22);
  if (!sound) return;
  if (final) {
    playTone(880, 220, 'triangle', 0.11, 0);
    playTone(1174.66, 260, 'sine', 0.09, 60);
  } else {
    playTone(490, 95, 'triangle', 0.08, 0);
  }
}

export function playTimerWarning(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, 15);
  if (!sound) return;
  playTone(720, 65, 'sine', 0.055);
}

export function playScoreAward(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, [20, 40, 30]);
  if (!sound) return;
  playTone(523.25, 110, 'triangle', 0.07, 0);
  playTone(659.25, 110, 'triangle', 0.075, 85);
  playTone(783.99, 190, 'triangle', 0.085, 170);
}

export function playVictoryFanfare(sound: boolean, haptics: boolean): void {
  triggerHaptic(haptics, [30, 50, 30, 50, 80]);
  if (!sound) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 420 : 140, 'triangle', 0.09, idx * 115);
  });
}
