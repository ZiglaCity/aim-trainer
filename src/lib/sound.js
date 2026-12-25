// Tiny synthesized sound effects via Web Audio — no audio files needed.
let ctx = null;
let enabled = true;

export function setSoundEnabled(value) {
    enabled = value;
}

function audio() {
    if (!ctx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        ctx = new Ctor();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}

function tone({ freq, to, dur = 0.08, type = 'sine', gain = 0.12, delay = 0 }) {
    if (!enabled) return;
    const a = audio();
    if (!a) return;
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const amp = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
}

export const sfx = {
    hit: () => tone({ freq: 880, to: 1400, dur: 0.07, type: 'triangle', gain: 0.1 }),
    bonus: () => {
        tone({ freq: 1046, dur: 0.08, type: 'triangle', gain: 0.1 });
        tone({ freq: 1568, dur: 0.1, type: 'triangle', gain: 0.08, delay: 0.05 });
    },
    miss: () => tone({ freq: 240, to: 120, dur: 0.09, gain: 0.1 }),
    click: () => tone({ freq: 520, to: 380, dur: 0.035, type: 'square', gain: 0.025 }),
    bad: () => tone({ freq: 160, to: 55, dur: 0.28, type: 'sawtooth', gain: 0.07 }),
    tick: () => tone({ freq: 620, dur: 0.08, gain: 0.08 }),
    go: () => tone({ freq: 990, dur: 0.16, type: 'triangle', gain: 0.1 }),
    finish: () => {
        tone({ freq: 660, dur: 0.12, type: 'triangle', gain: 0.09 });
        tone({ freq: 880, dur: 0.18, type: 'triangle', gain: 0.09, delay: 0.1 });
    },
    best: () => {
        tone({ freq: 660, dur: 0.12, type: 'triangle', gain: 0.09 });
        tone({ freq: 880, dur: 0.12, type: 'triangle', gain: 0.09, delay: 0.1 });
        tone({ freq: 1320, dur: 0.28, type: 'triangle', gain: 0.09, delay: 0.2 });
    },
};
