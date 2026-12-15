import { CYCLE } from "../engine/world";

// Values follow the scene catalog. Footfalls use a short impact and a
// delayed, softer sole texture. Space is defined by early/late reflections.
const surfaces = {
  stone: [125, 1250, 0.085, 0.26],
  moss: [94, 580, 0.17, 0.48],
  water: [98, 2600, 0.23, 0.54],
  rubble: [113, 1800, 0.15, 0.52],
  sand: [85, 980, 0.26, 0.58],
  wood: [159, 760, 0.11, 0.31],
  soil: [92, 670, 0.17, 0.43],
  frost: [121, 3100, 0.19, 0.46],
};
type Place = {
  ground: keyof typeof surfaces;
  room: number;
  event: string;
  // Register, attack, decay, and relative strengths of the first three partials.
  voice: [number, number, number, number, number];
  pattern: number[];
};
const places: Place[] = [
  {
    ground: "stone",
    room: 0.92,
    event: "bell",
    voice: [12, 0.04, 3.6, 0.28, 0.11],
    pattern: [0, -1, 1, -1],
  },
  {
    ground: "moss",
    room: 0.45,
    event: "drop",
    voice: [12, 0.13, 1.6, 0.08, 0.04],
    pattern: [1, 0, -1, 2],
  },
  {
    ground: "stone",
    room: 1,
    event: "rumble",
    voice: [-12, 0.85, 5, 0.45, 0.15],
    pattern: [0, -1, 1, -1],
  },
  {
    ground: "water",
    room: 0.13,
    event: "whale",
    voice: [0, 0.65, 3.7, 0.09, 0.07],
    pattern: [1, -1, 2, 1],
  },
  {
    ground: "rubble",
    room: 0.54,
    event: "rumble",
    voice: [0, 0.5, 3, 0.33, 0.28],
    pattern: [0, 1, -1, -1],
  },
  {
    ground: "sand",
    room: 0.035,
    event: "gust",
    voice: [-12, 0.7, 4, 0.32, 0.22],
    pattern: [1, -1, 0, -1],
  },
  {
    ground: "wood",
    room: 0.61,
    event: "page",
    voice: [12, 0.012, 1.55, 0.42, 0.18],
    pattern: [0, 2, 1, 2],
  },
  {
    ground: "soil",
    room: 0.23,
    event: "twig",
    voice: [12, 0.09, 1.9, 0.16, 0.13],
    pattern: [2, -1, 1, 0],
  },
  {
    ground: "stone",
    room: 0.78,
    event: "chime",
    voice: [12, 0.9, 5.4, 0.12, 0.04],
    pattern: [1, -1, 0, 2],
  },
  {
    ground: "frost",
    room: 0.39,
    event: "crack",
    voice: [24, 0.025, 3.2, 0.085, 0.03],
    pattern: [0, -1, -1, 1],
  },
  {
    ground: "water",
    room: 0.75,
    event: "whale",
    voice: [-12, 0.95, 5, 0.16, 0.1],
    pattern: [0, -1, 2, -1],
  },
  {
    ground: "water",
    room: 0.17,
    event: "drop",
    voice: [12, 0.53, 4, 0.12, 0.03],
    pattern: [2, -1, 0, -1],
  },
  {
    ground: "wood",
    room: 0.93,
    event: "bell",
    voice: [0, 0.025, 3, 0.49, 0.21],
    pattern: [0, 1, 0, 2],
  },
  {
    ground: "rubble",
    room: 0.24,
    event: "rumble",
    voice: [-12, 0.78, 5, 0.51, 0.23],
    pattern: [0, -1, -1, 1],
  },
  {
    ground: "stone",
    room: 0.81,
    event: "gust",
    voice: [0, 0.86, 4.8, 0.36, 0.14],
    pattern: [2, -1, 1, 0],
  },
  {
    ground: "soil",
    room: 0.09,
    event: "gust",
    voice: [12, 0.07, 2.9, 0.2, 0.05],
    pattern: [0, 1, 2, -1],
  },
];
// Strong tones in each eight-second phrase of score.mp3 (MIDI note numbers).
const harmony = [
  [50, 57, 62],
  [46, 53, 58],
  [43, 50, 55],
  [45, 50, 57],
  [48, 53, 57],
  [48, 55, 60],
  [43, 50, 58],
  [45, 52, 57],
];
const random = (min: number, max: number) => min + Math.random() * (max - min);

export function soundscape(c: AudioContext) {
  const gain = (to: AudioNode, level = 1) => {
    const g = c.createGain();
    g.gain.value = level;
    g.connect(to);
    return g;
  };
  const master = gain(c.destination, 0);
  const music = gain(master, 0),
    ambient = gain(master, 0),
    feet = gain(master, 0);
  const steps = gain(feet);
  const noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
  // Two fixed stereo impulses avoid replacing a live convolver during a fade.
  function reflections(seconds: number) {
    const impulse = c.createBuffer(
      2,
      Math.round(seconds * c.sampleRate),
      c.sampleRate,
    );
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = Math.floor(c.sampleRate * 0.018); i < data.length; i++)
        data[i] = random(-1, 1) * Math.exp((-6 * i) / data.length);
    }
    const reverb = c.createConvolver();
    reverb.buffer = impulse;
    steps.connect(reverb);
    const wet = gain(feet, 0);
    reverb.connect(wet);
    return wet;
  }
  const early = reflections(0.48),
    late = reflections(3.6);
  function level(node: GainNode, value: number) {
    node.gain.setTargetAtTime(value, c.currentTime, 0.025);
  }
  function envelope(
    bus: AudioNode,
    start: number,
    amp: number,
    attack: number,
    duration: number,
  ) {
    const node = gain(bus, 0);
    node.gain.setValueAtTime(0, start);
    node.gain.linearRampToValueAtTime(amp, start + attack);
    node.gain.exponentialRampToValueAtTime(0.000001, start + duration);
    return node;
  }
  function tone(
    bus: AudioNode,
    hz: number,
    amp: number,
    attack: number,
    duration: number,
    delay = 0,
    end = hz,
  ) {
    const start = c.currentTime + delay,
      osc = c.createOscillator();
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(end, start + duration);
    osc.connect(envelope(bus, start, amp, attack, duration));
    osc.start(start);
    osc.stop(start + duration);
  }
  function rustle(
    bus: AudioNode,
    hz: number,
    amp: number,
    duration: number,
    delay = 0,
    attack = 0.007,
  ) {
    const start = c.currentTime + delay,
      src = c.createBufferSource(),
      filter = c.createBiquadFilter();
    src.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = hz;
    filter.Q.value = 0.75;
    src.connect(filter).connect(envelope(bus, start, amp, attack, duration));
    src.start(start, random(0, 4 - duration), duration);
  }
  function footfall(place: Place, side: number, weight: number) {
    const [bass, texture, length, grain] = surfaces[place.ground];
    const pitch = random(0.94, 1.06) * (side ? 1 : 0.96);
    const impact = weight * (place.ground === "sand" ? 0.55 : 1);
    tone(steps, bass * pitch, 0.085 * impact, 0.006, 0.145, 0, bass * 0.46);
    rustle(steps, texture * pitch, weight * grain, length);
    rustle(steps, texture * 0.56, weight * grain * 0.48, length * 1.35, 0.048);
    if (place.ground === "water") {
      for (let i = 0; i < 4; i++) {
        const f = random(370, 850);
        tone(steps, f, 0.018 * weight, 0.005, 0.11, i * 0.029, f * 1.8);
      }
    }
    if (place.ground === "frost" || place.ground === "rubble")
      for (let i = 0; i < 5; i++)
        rustle(
          steps,
          random(1200, 4100),
          weight * 0.115,
          0.047,
          random(0.02, 0.14),
        );
  }
  function accompany(place: Place, slot: number, weight: number) {
    const index = place.pattern[slot % 4];
    if (index < 0) return;
    const [register, attack, decay, second, third] = place.voice;
    const note = harmony[Math.floor(slot / 4) % 8][index] + register;
    const hz = 440 * 2 ** ((note - 69) / 12);
    const amplitude =
      weight * (register < 0 ? 0.058 : register === 24 ? 0.014 : 0.034);
    [1, second, third].forEach((part, i) =>
      tone(music, hz * (i + 1), amplitude * part, attack, decay),
    );
  }
  function distant(event: string) {
    switch (event) {
      case "bell":
      case "chime": {
        const base = event === "bell" ? 146.83 : 587.33;
        [1, 2.01, 2.97, 4.16].forEach((r, i) =>
          tone(ambient, base * r, 0.042 / (i + 1), 0.04, 7 - i),
        );
        break;
      }
      case "whale":
        tone(ambient, 155, 0.042, 1.3, 5, 0, 260);
        tone(ambient, 210, 0.022, 0.7, 3, 1.6, 112);
        break;
      case "drop":
        tone(ambient, 680, 0.035, 0.01, 0.34, 0, 1250);
        break;
      case "rumble":
        rustle(ambient, 85, 0.44, 3.8, 0, 0.5);
        break;
      case "gust":
        rustle(ambient, 420, 0.21, 3.8, 0, 1.25);
        break;
      case "page":
        rustle(ambient, 1750, 0.085, 0.75, 0, 0.16);
        rustle(ambient, 980, 0.075, 0.45, 0.32);
        break;
      case "twig":
        rustle(ambient, 1150, 0.16, 0.095);
        rustle(ambient, 670, 0.12, 0.22, 0.07);
        break;
      case "crack":
        rustle(ambient, 2450, 0.15, 0.12);
        tone(ambient, 178, 0.055, 0.015, 1.8, 0.03, 52);
        rustle(ambient, 190, 0.24, 2, 0.1);
    }
  }
  let lastStep: number | undefined,
    lastSlot = -1,
    nextEvent = c.currentTime + random(12, 28);
  let previous: number[] = [];
  return {
    music,
    ambient,
    volumes(
      enabled: boolean,
      score: number,
      environment: number,
      footsteps: number,
    ) {
      level(master, +enabled);
      level(music, score);
      level(ambient, environment);
      level(feet, footsteps);
    },
    tick(
      weights: number[],
      walkTime: number,
      scoreTime: number,
      playing: boolean,
    ) {
      const step = Math.floor((2 * walkTime) / CYCLE),
        slot = Math.floor(scoreTime / 2);
      if (playing && c.state === "running") {
        if (previous !== weights) {
          const room = weights.reduce((s, w, i) => s + w * places[i].room, 0);
          level(early, 0.42 * room);
          level(late, 0.88 * room * room);
          previous = weights;
        }
        if (step !== lastStep || slot !== lastSlot) {
          weights.forEach((w, i) => {
            if (w < 0.01) return;
            if (lastStep !== undefined && step !== lastStep)
              footfall(places[i], step % 2, w);
            if (slot !== lastSlot) accompany(places[i], slot, w);
          });
        }
        if (c.currentTime >= nextEvent) {
          distant(places[weights.indexOf(Math.max(...weights))].event);
          nextEvent = c.currentTime + random(28, 62);
        }
        lastSlot = slot;
      }
      lastStep = step;
    },
  };
}
