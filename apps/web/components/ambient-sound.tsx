"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { ThemeKey } from "@/lib/types";

type AudioGraph = {
  context: AudioContext;
  master: GainNode;
  sources: AudioScheduledSourceNode[];
};

const themeNotes: Record<ThemeKey, [number, number, number]> = {
  strawberry: [110, 164.81, 220],
  butter: [130.81, 196, 261.63],
  sky: [98, 146.83, 196],
  mint: [116.54, 174.61, 233.08],
  lavender: [103.83, 155.56, 207.65],
};

function makeAmbientGraph(theme: ThemeKey): AudioGraph {
  const context = new AudioContext();
  const master = context.createGain();
  const warmth = context.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 720;
  warmth.Q.value = 0.5;
  master.gain.value = 0;
  master.connect(warmth).connect(context.destination);

  const sources: AudioScheduledSourceNode[] = [];
  themeNotes[theme].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const voice = context.createGain();
    oscillator.type = index === 0 ? "sine" : "triangle";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index === 1 ? -5 : index === 2 ? 4 : 0;
    voice.gain.value = index === 0 ? 0.46 : 0.17;
    oscillator.connect(voice).connect(master);
    oscillator.start();
    sources.push(oscillator);
  });

  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const channel = buffer.getChannelData(0);
  let previous = 0;
  for (let index = 0; index < channel.length; index += 1) {
    const white = Math.random() * 2 - 1;
    previous = previous * 0.985 + white * 0.015;
    channel[index] = previous * 0.45;
  }
  const texture = context.createBufferSource();
  const textureGain = context.createGain();
  const textureFilter = context.createBiquadFilter();
  texture.buffer = buffer;
  texture.loop = true;
  textureFilter.type = "bandpass";
  textureFilter.frequency.value = 1050;
  textureFilter.Q.value = 0.35;
  textureGain.gain.value = 0.14;
  texture.connect(textureFilter).connect(textureGain).connect(master);
  texture.start();
  sources.push(texture);

  return { context, master, sources };
}

export function AmbientSound({ theme, suspended }: { theme: ThemeKey; suspended: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const graphRef = useRef<AudioGraph | null>(null);

  const fadeTo = (volume: number, seconds = 0.55) => {
    const graph = graphRef.current;
    if (!graph) return;
    const now = graph.context.currentTime;
    graph.master.gain.cancelScheduledValues(now);
    graph.master.gain.setValueAtTime(graph.master.gain.value, now);
    graph.master.gain.linearRampToValueAtTime(volume, now + seconds);
  };

  const turnOn = async () => {
    const graph = makeAmbientGraph(theme);
    graphRef.current = graph;
    await graph.context.resume();
    setEnabled(true);
    fadeTo(suspended ? 0 : 0.045, 0.85);
  };

  const turnOff = () => {
    const graph = graphRef.current;
    if (!graph) return;
    fadeTo(0, 0.35);
    window.setTimeout(() => {
      graph.sources.forEach((source) => {
        try { source.stop(); } catch { /* already stopped */ }
      });
      void graph.context.close();
      if (graphRef.current === graph) graphRef.current = null;
    }, 400);
    setEnabled(false);
  };

  useEffect(() => {
    if (enabled) fadeTo(suspended ? 0 : 0.045, suspended ? 0.3 : 0.7);
  }, [enabled, suspended]);

  useEffect(() => () => {
    const graph = graphRef.current;
    graph?.sources.forEach((source) => {
      try { source.stop(); } catch { /* already stopped */ }
    });
    if (graph) void graph.context.close();
  }, []);

  return (
    <button
      className={`ambient-toggle ${enabled ? "ambient-toggle--on" : ""}`}
      onClick={enabled ? turnOff : turnOn}
      aria-label={enabled ? "Turn off Elsewhere ambience" : "Turn on Elsewhere ambience"}
      title={enabled ? "Ambience on" : "Play Elsewhere ambience"}
    >
      {enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
      <span className="ambient-bars" aria-hidden="true"><i /><i /><i /></span>
      <span className="ambient-label">{enabled ? "Ambience on" : "Sound"}</span>
    </button>
  );
}
