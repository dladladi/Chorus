"use client";;
import { useEffect, useMemo } from "react";

import { useAudioContext } from "@/hooks/use-audio-context";
import { bandsFromSpectrum, logBandEdges } from "@/lib/bands";
import { dbToLevel, peakDb, rmsDb } from "@/lib/decibels";
import { subscribeFrame } from "@/lib/frame-loop";
import { createFrameRelay } from "@/lib/frame-source";
import { appendHistory } from "@/lib/history";

const mediaElementSources = new WeakMap();

/**
 * Connects a media element to the context once, and routes it to the
 * speakers through the context so it keeps playing.
 */
export const getMediaElementSource = (context, element) => {
  const existing = mediaElementSources.get(element);
  if (existing) {
    return existing;
  }
  const node = context.createMediaElementSource(element);
  node.connect(context.destination);
  mediaElementSources.set(element, node);
  return node;
};

/** Turns any analyser input into an audio node, and says whether you own it. */
export const createInputNode = (context, input) => {
  if (input instanceof MediaStream) {
    return { node: context.createMediaStreamSource(input), owned: true };
  }
  if (input instanceof HTMLMediaElement) {
    return { node: getMediaElementSource(context, input), owned: false };
  }
  return { node: input, owned: false };
};

/**
 * Disconnects one connection, if it still exists. A node you don't own may
 * already have been disconnected by its owner, and Web Audio throws then.
 */
export const disconnectFrom = (node, destination) => {
  try {
    node.disconnect(destination);
  } catch {
    // Already disconnected.
  }
};

/**
 * Taps an audio node with analysers and exposes meter and visual frame
 * sources. Analysis runs only while something is subscribed.
 */
export const createAnalyserTap = (
  context,
  node,
  {
    fftSize = 2048,
    smoothing = 0.3,
    bands = 32,
    minHz = 40,
    maxHz = 16_000,
    historySize = 60,
    historyIntervalMs = 50,
    intervalMs = 0,
    channels = "mono"
  } = {}
) => {
  const createAnalyser = () => {
    const analyser = context.createAnalyser();
    analyser.fftSize = fftSize;
    analyser.smoothingTimeConstant = smoothing;
    return analyser;
  };

  const mix = createAnalyser();
  node.connect(mix);
  const analysers = [];
  let splitter = null;
  if (channels === "stereo") {
    splitter = context.createChannelSplitter(2);
    node.connect(splitter);
    for (let channel = 0; channel < 2; channel += 1) {
      const analyser = createAnalyser();
      splitter.connect(analyser, channel);
      analysers.push(analyser);
    }
  } else {
    analysers.push(mix);
  }

  const timeDomain = new Float32Array(fftSize);
  const mixTimeDomain = new Float32Array(fftSize);
  const spectrum = new Float32Array(mix.frequencyBinCount);
  const edges = logBandEdges(
    bands,
    minHz,
    Math.min(maxHz, context.sampleRate / 2)
  );
  const meterFrame = { channels: [] };
  const visualFrame = {
    bands: new Float32Array(bands),
    history: new Float32Array(historySize),
    historyLength: 0,
    historyStart: 0,
    peakDb: Number.NEGATIVE_INFINITY,
    timeDomain: mixTimeDomain,
  };
  const meterSubscribers = new Set();
  const visualSubscribers = new Set();
  let lastFrameMs = 0;
  let stopLoop = null;
  let disposed = false;

  const tick = (nowMs) => {
    if (nowMs - lastFrameMs < intervalMs) {
      return;
    }
    lastFrameMs = nowMs;

    if (meterSubscribers.size > 0) {
      meterFrame.channels.length = analysers.length;
      for (const [index, analyser] of analysers.entries()) {
        analyser.getFloatTimeDomainData(timeDomain);
        meterFrame.channels[index] = {
          peakDb: peakDb(timeDomain),
          rmsDb: rmsDb(timeDomain),
        };
      }
      for (const subscriber of meterSubscribers) {
        subscriber(meterFrame);
      }
    }

    if (visualSubscribers.size === 0) {
      return;
    }
    mix.getFloatTimeDomainData(mixTimeDomain);
    mix.getFloatFrequencyData(spectrum);
    bandsFromSpectrum(spectrum, context.sampleRate, edges, visualFrame.bands);
    visualFrame.peakDb = peakDb(mixTimeDomain);
    appendHistory(
      visualFrame,
      dbToLevel(visualFrame.peakDb),
      nowMs,
      historyIntervalMs
    );
    for (const subscriber of visualSubscribers) {
      subscriber(visualFrame);
    }
  };

  const updateLoop = () => {
    const active =
      !disposed && meterSubscribers.size + visualSubscribers.size > 0;
    if (active && !stopLoop) {
      stopLoop = subscribeFrame(tick, "update");
    } else if (!active && stopLoop) {
      stopLoop();
      stopLoop = null;
    }
  };

  const sourceFor = subscribers => ({
    subscribe: (listener) => {
      subscribers.add(listener);
      updateLoop();
      return () => {
        subscribers.delete(listener);
        updateLoop();
      };
    }
  });

  const dispose = () => {
    disposed = true;
    updateLoop();
    disconnectFrom(node, mix);
    if (splitter) {
      disconnectFrom(node, splitter);
      splitter.disconnect();
    }
  };

  return {
    dispose,
    meter: sourceFor(meterSubscribers),
    visual: sourceFor(visualSubscribers),
  };
};

/**
 * Turns a `MediaStream`, media element or `AudioNode` into meter and visual
 * frame sources. The sources stay the same when the input changes.
 */
export const useAudioAnalyser = (
  input,
  {
    fftSize,
    smoothing,
    bands,
    minHz,
    maxHz,
    historySize,
    historyIntervalMs,
    intervalMs,
    channels,
    enabled = true
  } = {}
) => {
  const { context, status: contextStatus } = useAudioContext();
  const relays = useMemo(
    () => ({
      meter: createFrameRelay(),
      visual: createFrameRelay(),
    }),
    []
  );

  useEffect(() => {
    if (!(context && input && enabled)) {
      return;
    }
    const { node, owned } = createInputNode(context, input);
    const tap = createAnalyserTap(context, node, {
      bands,
      channels,
      fftSize,
      historyIntervalMs,
      historySize,
      intervalMs,
      maxHz,
      minHz,
      smoothing,
    });
    relays.meter.setSource(tap.meter);
    relays.visual.setSource(tap.visual);

    return () => {
      relays.meter.setSource(null);
      relays.visual.setSource(null);
      tap.dispose();
      if (owned) {
        node.disconnect();
      }
    };
  }, [
    bands,
    channels,
    context,
    enabled,
    fftSize,
    historyIntervalMs,
    historySize,
    input,
    intervalMs,
    maxHz,
    minHz,
    relays,
    smoothing,
  ]);

  let status = "idle";
  if (input !== null && enabled) {
    status = contextStatus === "running" ? "running" : "suspended";
  }

  return { meter: relays.meter, status, visual: relays.visual };
};
