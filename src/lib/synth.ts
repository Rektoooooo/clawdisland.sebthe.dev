/**
 * A WebAudio port of Sources/App/Synth.swift for three of Clawd's chip-tunes: "complete", "approval"
 * and "boot". Notes are square, soft-square or triangle waves built from odd harmonics up to 20 kHz
 * (createPeriodicWave), with a 2 ms attack, an 8 ms release, an optional hold then exponential decay,
 * a pitch slide and a triangle one octave below. Like the app, each tune is rendered once and scaled
 * so its peak matches the tune's level (OfflineAudioContext), then played as a buffer.
 */
type Wave = "square" | "soft" | "triangle";
type Note = {
  midi: number;
  start: number;
  length: number;
  gain: number;
  wave: Wave;
  decay?: number;
  hold: number;
  slideTo?: number;
  sub: number;
};
type Tune = { notes: Note[]; level: number };

const n = (
  midi: number,
  start: number,
  length: number,
  gain = 1,
  wave: Wave = "square",
  o: { decay?: number; hold?: number; slideTo?: number; sub?: number } = {},
): Note => ({
  midi,
  start,
  length,
  gain,
  wave,
  decay: o.decay,
  hold: o.hold ?? 0,
  slideTo: o.slideTo,
  sub: o.sub ?? 0,
});

const TUNES = {
  // Turn finished: E5, G5, then C6 held and fading over a soft C5 an octave below and a faint triangle tail.
  complete: {
    notes: [
      n(76, 0, 0.06, 0.88),
      n(79, 0.065, 0.08, 0.87),
      n(84, 0.17, 0.62, 1, "square", { decay: 0.09, hold: 0.3, sub: 0.5 }),
      n(84, 0.4, 0.55, 0.11, "triangle", { decay: 0.22 }),
    ],
    level: 0.3,
  },
  // Permission, question or plan: C5→F5, a short gap with a faint F3, F5→A5.
  approval: {
    notes: [
      n(72, 0, 0.09, 0.92),
      n(77, 0.095, 0.105),
      n(53, 0.2, 0.075, 0.2, "triangle", { decay: 0.05 }),
      n(77, 0.275, 0.095, 0.92),
      n(81, 0.375, 0.16, 0.95),
    ],
    level: 0.3,
  },
  // The island launching: a swoop up into a C5 E5 G5 run, a bright C major landing, a soft high C sparkle.
  boot: {
    notes: [
      n(60, 0, 0.1, 0.45, "triangle", { decay: 0.07, slideTo: 72 }),
      n(72, 0.06, 0.06, 0.7, "soft", { decay: 0.05 }),
      n(76, 0.1, 0.06, 0.75, "soft", { decay: 0.05 }),
      n(79, 0.14, 0.06, 0.8, "soft", { decay: 0.05 }),
      n(84, 0.2, 0.62, 1, "soft", { decay: 0.3, hold: 0.04, sub: 0.3 }),
      n(88, 0.21, 0.55, 0.5, "triangle", { decay: 0.3 }),
      n(91, 0.22, 0.5, 0.4, "triangle", { decay: 0.28 }),
      n(96, 0.34, 0.45, 0.18, "triangle", { decay: 0.2 }),
    ],
    level: 0.2,
  },
} satisfies Record<string, Tune>;

export type TuneName = keyof typeof TUNES;

const SAMPLE_RATE = 48_000;
const MAX_HARMONIC = 20_000;
const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Odd harmonics up to 20 kHz, with the app's per-wave roll-off and gain. */
function periodicWave(ctx: BaseAudioContext, wave: Wave, f: number) {
  const top = Math.max(1, Math.floor(MAX_HARMONIC / f));
  const real = new Float32Array(top + 2);
  const imag = new Float32Array(top + 2);
  let sign = 1;
  for (let k = 1; k <= top; k += 2) {
    if (wave === "square") imag[k] = 4 / Math.PI / k;
    else if (wave === "soft") imag[k] = 1.15 / k ** 1.25;
    else {
      imag[k] = (sign * 8) / (Math.PI * Math.PI) / (k * k);
      sign = -sign;
    }
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: true });
}

function schedule(ctx: OfflineAudioContext, out: AudioNode, tune: Tune) {
  for (const note of tune.notes) {
    const t0 = note.start;
    const t1 = t0 + note.length;
    const env = ctx.createGain();
    const release = ctx.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(note.gain, t0 + 0.002);
    if (note.decay) {
      env.gain.setValueAtTime(note.gain, t0 + note.hold);
      env.gain.setTargetAtTime(0, t0 + note.hold, note.decay);
    }
    release.gain.setValueAtTime(1, Math.max(t0, t1 - 0.008));
    release.gain.linearRampToValueAtTime(0, t1);
    env.connect(release).connect(out);

    const voice = (wave: Wave, ratio: number, level: number) => {
      const osc = ctx.createOscillator();
      const f = frequency(note.midi) * ratio;
      osc.setPeriodicWave(periodicWave(ctx, wave, f * (note.slideTo !== undefined ? 2 : 1)));
      if (note.slideTo !== undefined) {
        // Slides move fast at first and ease out.
        const curve = new Float32Array(48).map((_, i) => {
          const p = i / 47;
          return frequency(note.midi + (note.slideTo! - note.midi) * (1 - (1 - p) * (1 - p))) * ratio;
        });
        osc.frequency.setValueCurveAtTime(curve, t0, note.length);
      } else osc.frequency.setValueAtTime(f, t0);
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(env);
      osc.start(t0);
      osc.stop(t1 + 0.02);
    };
    voice(note.wave, 1, 1);
    if (note.sub > 0) voice("triangle", 0.5, note.sub);
  }
}

const rendered = new Map<TuneName, Promise<AudioBuffer>>();

function render(name: TuneName): Promise<AudioBuffer> {
  const hit = rendered.get(name);
  if (hit) return hit;
  const tune: Tune = TUNES[name];
  const end = Math.max(...tune.notes.map((x) => x.start + x.length)) + 0.02;
  const ctx = new OfflineAudioContext(1, Math.ceil(end * SAMPLE_RATE), SAMPLE_RATE);
  schedule(ctx, ctx.destination, tune);
  const p = ctx.startRendering().then((buffer) => {
    // Scale so the tune's peak is its level, as the app does.
    const data = buffer.getChannelData(0);
    let peak = 0;
    for (const v of data) peak = Math.max(peak, Math.abs(v));
    const k = peak > 0 ? tune.level / peak : 0;
    for (let i = 0; i < data.length; i++) data[i] *= k;
    return buffer;
  });
  rendered.set(name, p);
  return p;
}

let audio: AudioContext | null = null;

/** Plays a tune. The AudioContext is created on the first call, which must come from a click. Resolves with its length in ms. */
export async function playTune(name: TuneName): Promise<number> {
  const Ctx =
    window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  audio ??= new Ctx();
  if (audio.state === "suspended") void audio.resume();
  const buffer = await render(name);
  const src = audio.createBufferSource();
  src.buffer = buffer;
  src.connect(audio.destination);
  src.start();
  return buffer.duration * 1000;
}
