export type StartupSoundResult = "played" | "blocked" | "failed";

const SOUND_URL = "/audio/film-projector-start.mp3";
const START_TIME_SECONDS = 0;
const SEGMENT_DURATION_MS = 3_000;
const FADE_DURATION_MS = 120;
const PLAYBACK_VOLUME = 0.1;
const RESUME_TIMEOUT_MS = 400;
const LOAD_TIMEOUT_MS = 4_000;

type AudioContextConstructor = typeof AudioContext;

let audioContext: AudioContext | null = null;
let bufferPromise: Promise<AudioBuffer | null> | null = null;
let startupSoundPromise: Promise<StartupSoundResult> | null = null;
let stopCurrentStartupSound: (() => void) | null = null;
let preparingStartupSound: Promise<void> | null = null;

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;

  return window.AudioContext
    ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext
    ?? null;
}

function getAudioContext() {
  if (audioContext && audioContext.state !== "closed") return audioContext;

  const AudioContextClass = getAudioContextConstructor();
  if (!AudioContextClass) return null;

  try {
    audioContext = new AudioContextClass();
  } catch {
    audioContext = null;
  }

  return audioContext;
}

function releaseAudioContext() {
  const context = audioContext;
  audioContext = null;
  if (context && context.state !== "closed") void context.close().catch(() => undefined);
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T) {
  return new Promise<T>((resolve) => {
    const timer = window.setTimeout(() => resolve(fallback), timeoutMs);
    promise
      .then((value) => resolve(value))
      .catch(() => resolve(fallback))
      .finally(() => window.clearTimeout(timer));
  });
}

function loadStartupBuffer(context: AudioContext) {
  if (bufferPromise) return bufferPromise;

  bufferPromise = fetch(SOUND_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`Falha ao carregar o som de abertura (${response.status}).`);
      return response.arrayBuffer();
    })
    .then((data) => context.decodeAudioData(data))
    .catch(() => {
      bufferPromise = null;
      return null;
    });

  return bufferPromise;
}

async function resumeAudioContext(context: AudioContext) {
  if (context.state === "running") return true;

  await withTimeout(context.resume().then(() => true), RESUME_TIMEOUT_MS, false);
  return (context.state as AudioContextState) === "running";
}

function stopSource(source: AudioBufferSourceNode) {
  try {
    source.stop();
    return true;
  } catch {
    return false;
  }
}

export function prepareStartupSound() {
  if (startupSoundPromise) return Promise.resolve();
  if (preparingStartupSound) return preparingStartupSound;

  const context = getAudioContext();
  if (!context) return Promise.resolve();

  preparingStartupSound = Promise.all([
    context.resume().catch(() => undefined),
    loadStartupBuffer(context),
  ]).then(() => undefined);

  return preparingStartupSound;
}

export function playStartupSound() {
  if (startupSoundPromise) return startupSoundPromise;

  const context = getAudioContext();
  if (!context) return Promise.resolve<StartupSoundResult>("failed");

  startupSoundPromise = (async (): Promise<StartupSoundResult> => {
    if (preparingStartupSound) await preparingStartupSound;

    const isRunning = await resumeAudioContext(context);
    if (!isRunning) {
      releaseAudioContext();
      return "blocked";
    }

    const buffer = await withTimeout(loadStartupBuffer(context), LOAD_TIMEOUT_MS, null);
    if (!buffer || context.state !== "running") {
      releaseAudioContext();
      return "failed";
    }

    return new Promise<StartupSoundResult>((resolve) => {
      const source = context.createBufferSource();
      const gain = context.createGain();
      const startAt = context.currentTime;
      const segmentSeconds = Math.max(0, Math.min(SEGMENT_DURATION_MS / 1000, buffer.duration - START_TIME_SECONDS));
      const fadeStartAt = startAt + Math.max(0, segmentSeconds - FADE_DURATION_MS / 1000);
      let finished = false;

      source.buffer = buffer;
      source.connect(gain);
      gain.connect(context.destination);
      gain.gain.setValueAtTime(PLAYBACK_VOLUME, startAt);
      gain.gain.setValueAtTime(PLAYBACK_VOLUME, fadeStartAt);
      gain.gain.linearRampToValueAtTime(0, startAt + segmentSeconds);

      function finishPlayback(result: StartupSoundResult, allowRetry = false) {
        if (finished) return;
        finished = true;
        source.onended = null;
        stopSource(source);
        source.disconnect();
        gain.disconnect();
        stopCurrentStartupSound = null;
        releaseAudioContext();
        if (allowRetry) startupSoundPromise = null;
        resolve(result);
      }

      source.onended = () => finishPlayback("played");
      stopCurrentStartupSound = () => finishPlayback("failed", true);

      try {
        source.start(startAt, START_TIME_SECONDS, segmentSeconds);
      } catch {
        finishPlayback("failed");
      }
    });
  })();

  return startupSoundPromise;
}

export function stopStartupSound() {
  stopCurrentStartupSound?.();
  startupSoundPromise = null;
  preparingStartupSound = null;
  releaseAudioContext();
}
