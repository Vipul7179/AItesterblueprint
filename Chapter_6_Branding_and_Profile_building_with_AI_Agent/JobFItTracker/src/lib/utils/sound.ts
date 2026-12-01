let audioCtx: AudioContext | null = null;
let lastPlayedAt = 0;
let unlockBound = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

/**
 * Unlocks Web Audio on the user's first pointer/key gesture to respect browser autoplay rules.
 */
export function initAudioUnlock(): void {
  if (typeof window === "undefined" || unlockBound) return;
  unlockBound = true;

  const unlock = () => {
    try {
      const ctx = getAudioContext();
      if (ctx && ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore unlock errors
    }
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };

  window.addEventListener("pointerdown", unlock, { passive: true, once: true });
  window.addEventListener("keydown", unlock, { passive: true, once: true });
}

/**
 * Plays a crisp, clearly audible, pleasant wooden-tap sound using Web Audio API.
 * Never throws and never delays UI updates.
 */
export function playWoodenTapSound(): void {
  try {
    const nowMs = Date.now();
    // Prevent overlapping sounds during rapid card movements
    if (nowMs - lastPlayedAt < 90) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Master limiter/compressor to prevent clipping at higher volume
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.85, now);
    masterGain.connect(ctx.destination);

    // 1. Warm wooden body tap
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = "triangle";
    bodyOsc.frequency.setValueAtTime(240, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(105, now + 0.065);

    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(0.32, now + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(masterGain);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.08);

    // 2. Subtle crisp click transient for clarity
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(620, now);
    clickOsc.frequency.exponentialRampToValueAtTime(220, now + 0.025);

    clickGain.gain.setValueAtTime(0.001, now);
    clickGain.gain.linearRampToValueAtTime(0.22, now + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    clickOsc.connect(clickGain);
    clickGain.connect(masterGain);
    clickOsc.start(now);
    clickOsc.stop(now + 0.035);

    lastPlayedAt = nowMs;
  } catch {
    // Gracefully ignore audio errors if autoplay or Web Audio is unavailable
  }
}
