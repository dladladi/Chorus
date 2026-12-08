"use client";;
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { clamp } from "@/lib/decibels";
import { subscribeFrame } from "@/lib/frame-loop";
import { createFrameEmitter } from "@/lib/frame-source";

const bufferedEnd = (element) => {
  const { buffered } = element;
  return buffered.length > 0 ? buffered.end(buffered.length - 1) : 0;
};

const safeDuration = (element) =>
  Number.isFinite(element.duration) ? element.duration : 0;

/** One audio element per player, created on the client on first read. */
const createElementStore = () => {
  let element = null;
  return {
    get: () => {
      if (!element && typeof Audio !== "undefined") {
        element = new Audio();
      }
      return element;
    },
    subscribe: () => () => {
      // The element never changes.
    },
  };
};

const getServerElement = () => null;

/** Mirrors the element's events into React state. */
const usePlaybackState = (
  element,
  callbacks,
  initial
) => {
  const [state, setState] = useState({
    buffered: 0,
    currentTime: 0,
    duration: 0,
    failure: null,
    status: "idle",
    ...initial,
  });
  const emitEnded = useEffectEvent(() => callbacks.onEnded?.());
  const emitError = useEffectEvent((mediaError) =>
    callbacks.onError?.(mediaError)
  );
  const emitPause = useEffectEvent(() => callbacks.onPause?.());
  const emitPlay = useEffectEvent(() => callbacks.onPlay?.());

  useEffect(() => {
    if (!element) {
      return;
    }
    const patch = (next) => {
      setState((previous) => ({ ...previous, ...next }));
    };
    const sync = () => {
      patch({
        buffered: bufferedEnd(element),
        currentTime: element.currentTime,
        duration: safeDuration(element),
      });
    };
    const handlers = {
      canplay: () => {
        setState((previous) =>
          previous.status === "loading"
            ? { ...previous, status: "ready" }
            : previous
        );
      },
      durationchange: sync,
      emptied: () => patch({ buffered: 0, currentTime: 0, duration: 0 }),
      ended: () => {
        patch({ status: "ended" });
        emitEnded();
      },
      error: () => {
        patch({ failure: element.error, status: "error" });
        emitError(element.error);
      },
      loadedmetadata: sync,
      loadstart: () => patch({ failure: null, status: "loading" }),
      pause: () => {
        setState((previous) =>
          previous.status === "ended"
            ? previous
            : { ...previous, status: "paused" }
        );
        emitPause();
      },
      playing: () => {
        patch({ status: "playing" });
        emitPlay();
      },
      progress: () => patch({ buffered: bufferedEnd(element) }),
      ratechange: () => patch({ playbackRate: element.playbackRate }),
      seeked: sync,
      timeupdate: () => patch({ currentTime: element.currentTime }),
      volumechange: () =>
        patch({ muted: element.muted, volume: element.volume }),
    };
    const listeners = new AbortController();
    for (const [event, handler] of Object.entries(handlers)) {
      element.addEventListener(event, handler, { signal: listeners.signal });
    }
    return () => {
      listeners.abort();
      // The player pauses on hide and unmount, after this cleanup, so its
      // pause event never reaches us. Record it here.
      setState((previous) =>
        previous.status === "playing"
          ? { ...previous, status: "paused" }
          : previous
      );
    };
  }, [element]);

  return state;
};

const tryPlay = async (audio) => {
  try {
    await audio.play();
  } catch {
    // Playback was refused, for example before any user gesture.
  }
};

/** Playback state for an audio element the hook owns. */
export const useAudioPlayer = (
  {
    src,
    autoPlay = false,
    loop = false,
    volume = 1,
    muted = false,
    playbackRate = 1,
    preload = "metadata",
    crossOrigin,
    onPlay,
    onPause,
    onEnded,
    onError
  } = {}
) => {
  const store = useMemo(() => createElementStore(), []);
  const element = useSyncExternalStore(
    store.subscribe,
    store.get,
    getServerElement
  );
  const state = usePlaybackState(
    element,
    { onEnded, onError, onPause, onPlay },
    { muted, playbackRate, volume }
  );
  const [loopOverride, setLoopOverride] = useState(null);
  const time = useMemo(() => createFrameEmitter(), []);
  // Prop values last written to the element, so a re-run (StrictMode, an
  // Activity show) doesn't undo setVolume and friends.
  const appliedRef = useRef({});
  const shouldAutoPlay = useEffectEvent(() => autoPlay);

  useEffect(() => {
    const audio = store.get();
    return () => {
      audio?.pause();
    };
  }, [store]);

  useEffect(() => {
    const audio = store.get();
    if (audio) {
      audio.preload = preload;
    }
  }, [preload, store]);

  useEffect(() => {
    const audio = store.get();
    if (!audio) {
      return;
    }
    const nextCrossOrigin = crossOrigin ?? null;
    const crossOriginChanged = audio.crossOrigin !== nextCrossOrigin;
    audio.crossOrigin = nextCrossOrigin;
    if (!src) {
      if (audio.hasAttribute("src")) {
        // Removing the attribute alone keeps the old track playing.
        audio.removeAttribute("src");
        audio.load();
      }
      return;
    }
    if (crossOriginChanged || audio.getAttribute("src") !== src) {
      audio.src = src;
      audio.load();
    }
    // A re-run with the same source only resumes a track that never started.
    if (shouldAutoPlay() && audio.paused && audio.currentTime === 0) {
      tryPlay(audio);
    }
  }, [crossOrigin, src, store]);

  useEffect(() => {
    const audio = store.get();
    if (audio && appliedRef.current.volume !== volume) {
      appliedRef.current.volume = volume;
      audio.volume = clamp(volume, 0, 1);
    }
  }, [store, volume]);

  useEffect(() => {
    const audio = store.get();
    if (audio && appliedRef.current.muted !== muted) {
      appliedRef.current.muted = muted;
      audio.muted = muted;
    }
  }, [muted, store]);

  useEffect(() => {
    const audio = store.get();
    if (audio && appliedRef.current.playbackRate !== playbackRate) {
      appliedRef.current.playbackRate = playbackRate;
      audio.playbackRate = playbackRate;
    }
  }, [playbackRate, store]);

  const effectiveLoop = loopOverride ?? loop;

  useEffect(() => {
    const audio = store.get();
    if (audio) {
      audio.loop = effectiveLoop;
    }
  }, [effectiveLoop, store]);

  const status = src ? state.status : "idle";
  const playing = status === "playing";

  useEffect(() => {
    const audio = store.get();
    if (!(audio && playing)) {
      return;
    }
    return subscribeFrame(() => {
      time.emit(audio.currentTime);
    });
  }, [playing, store, time]);

  const play = useCallback(async () => {
    const audio = store.get();
    if (!audio) {
      return;
    }
    if (audio.ended) {
      audio.currentTime = 0;
    }
    await tryPlay(audio);
  }, [store]);

  const pause = useCallback(() => {
    store.get()?.pause();
  }, [store]);

  const toggle = useCallback(async () => {
    if (store.get()?.paused) {
      await play();
    } else {
      pause();
    }
  }, [pause, play, store]);

  const seek = useCallback(
    (seconds) => {
      const audio = store.get();
      if (!audio) {
        return;
      }
      const target = clamp(seconds, 0, safeDuration(audio) || seconds);
      audio.currentTime = target;
      time.emit(target);
    },
    [store, time]
  );

  const setVolume = useCallback(
    (next) => {
      const audio = store.get();
      if (audio) {
        audio.volume = clamp(next, 0, 1);
      }
    },
    [store]
  );

  const setMuted = useCallback(
    (next) => {
      const audio = store.get();
      if (audio) {
        audio.muted = next;
      }
    },
    [store]
  );

  const setPlaybackRate = useCallback(
    (next) => {
      const audio = store.get();
      if (audio) {
        audio.playbackRate = next;
      }
    },
    [store]
  );

  return {
    buffered: state.buffered,
    currentTime: src ? state.currentTime : 0,
    duration: state.duration,
    element,
    error: state.failure,
    loop: effectiveLoop,
    muted: state.muted,
    pause,
    play,
    playbackRate: state.playbackRate,
    playing,
    seek,
    setLoop: setLoopOverride,
    setMuted,
    setPlaybackRate,
    setVolume,
    status,
    time,
    toggle,
    volume: state.volume,
  };
};
