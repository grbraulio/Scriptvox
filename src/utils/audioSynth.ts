/**
 * Web Audio API helper for playing generated speech audio + synthesizing ambient background music tracks
 */

let bgAudioContext: AudioContext | null = null;
let bgMusicOscillators: { stop: () => void }[] = [];

function getAudioContext(): AudioContext {
  if (!bgAudioContext || bgAudioContext.state === "closed") {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    bgAudioContext = new AudioCtx();
  }
  if (bgAudioContext.state === "suspended") {
    bgAudioContext.resume();
  }
  return bgAudioContext;
}

export function stopBackgroundMusic() {
  bgMusicOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch (e) {
      // ignore
    }
  });
  bgMusicOscillators = [];
}

export function startBackgroundMusic(trackId: string, volume: number = 0.15) {
  stopBackgroundMusic();
  if (trackId === "none" || volume <= 0) return;

  try {
    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.min(volume, 0.3), ctx.currentTime);
    masterGain.connect(ctx.destination);

    let intervals: number[] = [];
    let baseFreq = 220; // A3

    if (trackId === "upbeat_pop") {
      baseFreq = 261.63; // C4
      intervals = [0, 4, 7, 11, 12];
    } else if (trackId === "lofi_chill") {
      baseFreq = 196.00; // G3
      intervals = [0, 3, 7, 10];
    } else if (trackId === "corporate_tech") {
      baseFreq = 220.00; // A3
      intervals = [0, 2, 7, 9];
    } else if (trackId === "cinematic_hype") {
      baseFreq = 146.83; // D3
      intervals = [0, 3, 7, 8];
    } else if (trackId === "smooth_ambient") {
      baseFreq = 174.61; // F3
      intervals = [0, 5, 7, 12];
    }

    // Create a gentle rhythmic synth pad loop
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, now);

    osc1.type = "sine";
    osc2.type = "triangle";

    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(baseFreq * Math.pow(2, (intervals[2] || 7) / 12), now);

    // Subtle LFO modulation
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.2, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(150, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    bgMusicOscillators.push(
      { stop: () => { try { osc1.stop(); } catch(e){} } },
      { stop: () => { try { osc2.stop(); } catch(e){} } },
      { stop: () => { try { lfo.stop(); } catch(e){} } }
    );
  } catch (err) {
    console.warn("Background music synth not supported or blocked by browser:", err);
  }
}

/**
 * Downloads a data URL audio file (WAV)
 */
export function downloadAudioFile(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName.endsWith(".wav") ? fileName : `${fileName}.wav`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Download script text as file
 */
export function downloadScriptText(title: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, "_")}_guion.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
