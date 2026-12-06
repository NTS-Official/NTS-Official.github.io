const soundPreferenceKey = 'nts-fluent-sounds';
const tones = {
  navigation: [523.25, 659.25],
  pane: [440],
  confirm: [659.25, 880],
} as const;

let enabled = false;
try {
  enabled = localStorage.getItem(soundPreferenceKey) === 'on';
} catch {
  // Browsers can block storage. Sound still works for the current page.
}

let context: AudioContext | undefined;
let resuming: Promise<AudioContext | undefined> | undefined;

export function fluentAudioEnabled() {
  return enabled;
}

export function saveFluentAudioPreference(checked: boolean) {
  enabled = checked;
  try {
    if (checked) localStorage.setItem(soundPreferenceKey, 'on');
    else localStorage.removeItem(soundPreferenceKey);
  } catch {
    // Keep the in-memory preference when storage is unavailable.
  }
}

function canPlayFluentAudio() {
  return enabled && document.documentElement.dataset.platformTheme === 'fluent'
    && document.visibilityState !== 'hidden';
}

export function prepareFluentAudio() {
  if (!canPlayFluentAudio() || typeof AudioContext !== 'function') return;
  if (context?.state === 'running') return context;
  if (resuming || navigator.userActivation?.isActive === false) return resuming;

  try {
    const audio = context ??= new AudioContext();
    resuming = audio.resume().then(() => audio).catch((error) => {
      console.warn('无法启动 Fluent 音效', error);
      return undefined;
    }).finally(() => { resuming = undefined; });
    return resuming;
  } catch (error) {
    console.warn('无法创建 Fluent 音效', error);
    return undefined;
  }
}

export async function playFluentSound(cue: keyof typeof tones) {
  const deadline = performance.now() + 250;
  const audio = await prepareFluentAudio();
  if (audio?.state !== 'running' || !canPlayFluentAudio() || performance.now() > deadline) return;

  const start = audio.currentTime;
  for (const [index, frequency] of tones[cue].entries()) {
    const at = start + index * 0.045;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.025, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.addEventListener('ended', () => {
      oscillator.disconnect();
      gain.disconnect();
    }, { once: true });
    oscillator.start(at);
    oscillator.stop(at + 0.125);
  }
}
