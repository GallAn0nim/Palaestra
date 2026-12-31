import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const startedFrequencies: number[] = [];

class FakeAudioContext {
  static failure: Error | undefined;
  state = 'suspended';
  currentTime = 0;
  destination = {};

  async resume() {
    if (FakeAudioContext.failure !== undefined) {
      throw FakeAudioContext.failure;
    }

    this.state = 'running';
  }

  createOscillator() {
    const frequency = { value: 0 };

    return { frequency, connect: vi.fn(), stop: vi.fn(), start: () => startedFrequencies.push(frequency.value) };
  }

  createGain() {
    return { connect: vi.fn(), gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() } };
  }
}

beforeEach(() => {
  vi.resetModules();
  startedFrequencies.length = 0;
  FakeAudioContext.failure = undefined;
  vi.stubGlobal('AudioContext', FakeAudioContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('plays a different tone for each signal', async () => {
  const { playSignal, unlockSounds } = await import('./sounds');
  await unlockSounds();
  playSignal('countdown');
  playSignal('stageStart');
  playSignal('finish');

  expect(new Set(startedFrequencies).size).toBe(3);
});

test('stays silent without an error when the browser refuses to play', async () => {
  FakeAudioContext.failure = new DOMException('Denied', 'NotAllowedError');
  const { playSignal, unlockSounds } = await import('./sounds');

  await expect(unlockSounds()).resolves.toBeUndefined();
  expect(() => playSignal('countdown')).not.toThrow();
  expect(startedFrequencies).toEqual([]);
});

test('stays silent without an error in a browser without sound', async () => {
  vi.stubGlobal('AudioContext', undefined);
  const { playSignal, unlockSounds } = await import('./sounds');

  await expect(unlockSounds()).resolves.toBeUndefined();
  expect(() => playSignal('countdown')).not.toThrow();
});
