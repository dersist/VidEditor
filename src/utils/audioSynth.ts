/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Web Audio API Sound Effects Synthesizer (No assets needed!)
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playTransitionSFX(type: 'whoosh' | 'pop' | 'click' | 'impact' | 'none', volume: number) {
  if (type === 'none' || volume <= 0) return;

  try {
    const ctx = getAudioContext();
    const destination = ctx.destination;

    // Create a master volume control
    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0, ctx.currentTime);
    mainGain.gain.linearRampToValueAtTime(volume * 0.4, ctx.currentTime + 0.02);
    mainGain.connect(destination);

    if (type === 'click') {
      // High frequency click impulse
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4000, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);

      mainGain.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
      mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(mainGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);

    } else if (type === 'pop') {
      // Sine wave sweep (low to high quickly)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);

      mainGain.gain.setValueAtTime(0, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(volume * 0.5, ctx.currentTime + 0.03);
      mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc.connect(mainGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);

    } else if (type === 'whoosh') {
      // Bandpass swept white noise
      const bufferSize = ctx.sampleRate * 0.4; // 0.4s whoosh
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 4.0;
      filter.frequency.setValueAtTime(150, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.2);
      filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.4);

      mainGain.gain.setValueAtTime(0, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(volume * 0.6, ctx.currentTime + 0.15);
      mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      noiseNode.connect(filter);
      filter.connect(mainGain);

      noiseNode.start();
      noiseNode.stop(ctx.currentTime + 0.41);

    } else if (type === 'impact') {
      // Bass hit combined with noise splash
      // 1. Bass sweep
      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(150, ctx.currentTime);
      subOsc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.25);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(volume * 0.8, ctx.currentTime);
      subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      subOsc.connect(subGain);
      subGain.connect(mainGain);

      // 2. High-freq white noise pop
      const bufferSize = ctx.sampleRate * 0.2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.Q.value = 1.0;
      noiseFilter.frequency.setValueAtTime(800, ctx.currentTime);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(volume * 0.3, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      noiseNode.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(mainGain);

      subOsc.start();
      noiseNode.start();

      subOsc.stop(ctx.currentTime + 0.4);
      noiseNode.stop(ctx.currentTime + 0.4);
    }
  } catch (error) {
    console.warn('Audio synth play SFX failed: ', error);
  }
}

// Generates a simple beautiful generative chord progression in real-time
// so BGM plays if no file is uploaded.
let generativeBgmInterval: any = null;
let generativeBgmNodes: AudioNode[] = [];

export function startGenerativeBGM(volume: number) {
  if (volume <= 0) {
    stopGenerativeBGM();
    return;
  }
  try {
    const ctx = getAudioContext();
    stopGenerativeBGM();

    const bpm = 90;
    const beatSec = 60 / bpm;
    let stepCount = 0;

    // Chords: Cmaj7, Am7, Fmaj7, G7
    const progressions = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
      [220.00, 261.63, 329.63, 392.00], // Am7 (A3, C4, E4, G4)
      [174.61, 220.00, 261.63, 349.23], // Fmaj7 (F3, A3, C4, F4)
      [196.00, 246.94, 293.66, 392.00]  // G7 (G3, B3, D4, G4)
    ];

    const playChord = () => {
      const chordIdx = Math.floor(stepCount / 4) % progressions.length;
      const notes = progressions[chordIdx];
      const time = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        // Gentle spread
        osc.frequency.setValueAtTime(freq, time + idx * 0.05);

        const gNode = ctx.createGain();
        // soft attack, long decay
        gNode.gain.setValueAtTime(0, time);
        gNode.gain.linearRampToValueAtTime(volume * 0.05, time + 0.1);
        gNode.gain.exponentialRampToValueAtTime(0.001, time + beatSec * 3.5);

        osc.connect(gNode);
        gNode.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + beatSec * 4);

        generativeBgmNodes.push(osc);
      });

      // Play soft high melody occasionally
      if (Math.random() > 0.4) {
        const melNotes = [523.25, 587.33, 659.25, 783.99, 880.00]; // Pentatonic C5-A5
        const note = melNotes[Math.floor(Math.random() * melNotes.length)];
        const mOsc = ctx.createOscillator();
        mOsc.type = 'sine';
        mOsc.frequency.setValueAtTime(note, time + 0.5);

        const mGain = ctx.createGain();
        mGain.gain.setValueAtTime(0, time + 0.5);
        mGain.gain.linearRampToValueAtTime(volume * 0.04, time + 0.6);
        mGain.gain.exponentialRampToValueAtTime(0.001, time + 2.0);

        mOsc.connect(mGain);
        mGain.connect(ctx.destination);

        mOsc.start(time + 0.5);
        mOsc.stop(time + 2.1);
        
        generativeBgmNodes.push(mOsc);
      }

      stepCount++;
    };

    // Play immediately and then interval
    playChord();
    generativeBgmInterval = setInterval(playChord, beatSec * 4000);
  } catch (err) {
    console.warn('Start generative BGM error:', err);
  }
}

export function stopGenerativeBGM() {
  if (generativeBgmInterval) {
    clearInterval(generativeBgmInterval);
    generativeBgmInterval = null;
  }
  generativeBgmNodes.forEach(node => {
    try {
      (node as any).stop();
    } catch {}
  });
  generativeBgmNodes = [];
}
