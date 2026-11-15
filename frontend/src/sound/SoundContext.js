import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const SoundContext = createContext(null);
const STORAGE_KEY = 'yash-portfolio-sound-enabled-v2';

function readSavedPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function SoundProvider({ children }) {
  const [soundEnabled, setSoundEnabled] = useState(readSavedPreference);
  const contextRef = useRef(null);
  const ambientRef = useRef(null);
  const audioUnlockedRef = useRef(false);

  const getAudioContext = useCallback(() => {
    if (contextRef.current) return contextRef.current;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    contextRef.current = new AudioContextClass();
    return contextRef.current;
  }, []);

  // Proactively unlock AudioContext on the user's first gesture
  useEffect(() => {
    const unlockOnGesture = () => {
      audioUnlockedRef.current = true;
      const context = getAudioContext();
      if (context && context.state === 'suspended') {
        context.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockOnGesture, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture, { capture: true });
      window.removeEventListener('keydown', unlockOnGesture, { capture: true });
      window.removeEventListener('touchstart', unlockOnGesture, { capture: true });
    };
  }, [getAudioContext]);

  const rampAmbient = useCallback((enabled) => {
    const context = getAudioContext();
    if (!context) return;
    audioUnlockedRef.current = true;
    if (!ambientRef.current) {
      const gain = context.createGain();
      const low = context.createOscillator();
      const high = context.createOscillator();
      const highGain = context.createGain();
      low.type = 'sine';
      low.frequency.value = 55;
      high.type = 'sine';
      high.frequency.value = 82.41;
      highGain.gain.value = 0.28;
      gain.gain.value = 0;
      low.connect(gain);
      high.connect(highGain);
      highGain.connect(gain);
      gain.connect(context.destination);
      low.start();
      high.start();
      ambientRef.current = { gain, low, high };
    }
    const now = context.currentTime;
    const gain = ambientRef.current.gain.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(enabled ? 0.022 : 0.0001, now, 0.22);
  }, [getAudioContext]);

  const startSound = useCallback(() => {
    if (!soundEnabled) return;
    audioUnlockedRef.current = true;
    const context = getAudioContext();
    if (!context) return;
    if (context.state === 'suspended') context.resume().catch(() => {});
    rampAmbient(true);
  }, [getAudioContext, rampAmbient, soundEnabled]);

  const playSound = useCallback((kind = 'click') => {
    if (!soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;
    if (context.state === 'suspended') {
      context.resume().then(() => {
        audioUnlockedRef.current = true;
      }).catch(() => {});
    }
    audioUnlockedRef.current = true;
    const now = context.currentTime;

    if (kind === 'whoosh') {
      const duration = 0.42;
      const sampleCount = Math.ceil(context.sampleRate * duration);
      const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        const progress = index / sampleCount;
        const envelope = Math.sin(progress * Math.PI) ** 1.35;
        samples[index] = (Math.random() * 2 - 1) * envelope;
      }
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = 'bandpass';
      filter.Q.value = 0.6;
      filter.frequency.setValueAtTime(540, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + duration * 0.48);
      filter.frequency.exponentialRampToValueAtTime(740, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      source.start(now);
      source.stop(now + duration + 0.005);
      return;
    }

    if (kind === 'dragStart') {
      // Clear, snappy tactile pick-up
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(now);
      osc.stop(now + 0.05);

      const snapDuration = 0.028;
      const snapCount = Math.ceil(context.sampleRate * snapDuration);
      const snapBuffer = context.createBuffer(1, snapCount, context.sampleRate);
      const snapData = snapBuffer.getChannelData(0);
      for (let i = 0; i < snapCount; i += 1) {
        snapData[i] = (Math.random() * 2 - 1) * (1 - i / snapCount);
      }
      const snapSource = context.createBufferSource();
      const snapFilter = context.createBiquadFilter();
      const snapGain = context.createGain();
      snapSource.buffer = snapBuffer;
      snapFilter.type = 'bandpass';
      snapFilter.frequency.setValueAtTime(2200, now);
      snapFilter.Q.value = 1.2;
      snapGain.gain.setValueAtTime(0.06, now);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, now + snapDuration);
      snapSource.connect(snapFilter);
      snapFilter.connect(snapGain);
      snapGain.connect(context.destination);
      snapSource.start(now);
      snapSource.stop(now + snapDuration);
      return;
    }

    if (kind === 'drag') {
      // Clearly audible, satisfying tactile friction glide across the canvas
      const duration = 0.075;
      const sampleCount = Math.ceil(context.sampleRate * duration);
      const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        const progress = index / sampleCount;
        const envelope = Math.sin(progress * Math.PI) ** 1.2;
        samples[index] = (Math.random() * 2 - 1) * envelope;
      }
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = 'bandpass';
      filter.Q.value = 1.5;
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(880, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      source.start(now);
      source.stop(now + duration + 0.005);

      const bodyOsc = context.createOscillator();
      const bodyGain = context.createGain();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(260, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(170, now + duration);
      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.045, now + 0.008);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(context.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + duration + 0.005);
      return;
    }

    if (kind === 'drop') {
      // Soft cushioned landing
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.065);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(now);
      osc.stop(now + 0.07);
      return;
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const profiles = {
      key: { start: 1650, end: 1150, duration: 0.045, volume: 0.085, wave: 'sine' },
      tick: { start: 780, end: 600, duration: 0.05, volume: 0.09, wave: 'sine' },
      click: { start: 580, end: 400, duration: 0.075, volume: 0.11, wave: 'sine' },
      pop: { start: 780, end: 460, duration: 0.095, volume: 0.10, wave: 'sine' },
      whoosh: { start: 380, end: 140, duration: 0.28, volume: 0.14, wave: 'sine' },
      shuffle: { start: 900, end: 440, duration: 0.19, volume: 0.07, wave: 'triangle' },
    };
    const profile = profiles[kind] || profiles.click;
    oscillator.type = profile.wave;
    oscillator.frequency.setValueAtTime(profile.start, now);
    oscillator.frequency.exponentialRampToValueAtTime(profile.end, now + profile.duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(profile.volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + profile.duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + profile.duration + 0.01);
  }, [getAudioContext, soundEnabled]);

  const toggleSound = useCallback(() => {
    if (soundEnabled && !audioUnlockedRef.current) {
      startSound();
      return;
    }
    const next = !soundEnabled;
    setSoundEnabled(next);
    try { window.localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* Storage can be unavailable in private contexts. */ }
    if (next) {
      audioUnlockedRef.current = true;
      const context = getAudioContext();
      if (context?.state === 'suspended') context.resume().catch(() => {});
      rampAmbient(true);
    } else {
      rampAmbient(false);
    }
  }, [getAudioContext, rampAmbient, soundEnabled, startSound]);

  return <SoundContext.Provider value={{ soundEnabled, playSound, toggleSound, startSound }}>{children}</SoundContext.Provider>;
}

export function usePortfolioSound() {
  const context = useContext(SoundContext);
  if (!context) throw new Error('usePortfolioSound must be used inside SoundProvider');
  return context;
}