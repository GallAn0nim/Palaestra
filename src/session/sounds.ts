export type Signal = 'countdown' | 'stageStart' | 'finish';

const TONES: Record<Signal, { frequency: number; seconds: number }> = {
  countdown: { frequency: 560, seconds: 0.08 },
  stageStart: { frequency: 880, seconds: 0.15 },
  finish: { frequency: 1040, seconds: 0.22 },
};

const SILENCE = 0.0001;
const VOLUME = 0.09;
const FADE_IN_SECONDS = 0.012;

let audioContext: AudioContext | undefined;

/** Has to be called from a tap or a key press, because browsers allow sound only after one. */
export async function unlockSounds(): Promise<void> {
  try {
    audioContext ??= new AudioContext();
    await audioContext.resume();
  } catch {
    // The session works without sound.
  }
}

export function playSignal(signal: Signal): void {
  if (audioContext === undefined) {
    return;
  }

  if (audioContext.state !== 'running') {
    // An iPhone interrupts sound when it is locked. The next signal is heard again.
    void unlockSounds();

    return;
  }

  try {
    playTone(audioContext, TONES[signal]);
  } catch {
    // The session works without sound.
  }
}

function playTone(context: AudioContext, { frequency, seconds }: { frequency: number; seconds: number }) {
  const start = context.currentTime;
  const end = start + seconds;
  const oscillator = context.createOscillator();
  const volume = context.createGain();

  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(SILENCE, start);
  volume.gain.exponentialRampToValueAtTime(VOLUME, start + FADE_IN_SECONDS);
  volume.gain.exponentialRampToValueAtTime(SILENCE, end);

  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
}
