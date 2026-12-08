"use client";;
import { createContext, useContext, useMemo } from "react";

const AudioConfigContext = createContext({});

/** Merges `value` over any config from a parent provider. */
export const AudioConfigProvider = ({
  value,
  children
}) => {
  const parent = useContext(AudioConfigContext);
  const {
    ballistics,
    dimmed,
    disabled,
    maxDb,
    minDb,
    orientation,
    size,
    zones,
  } = value;

  const merged = useMemo(() => ({
    ballistics: ballistics ?? parent.ballistics,
    dimmed: (dimmed ?? false) || (parent.dimmed ?? false),
    disabled: (disabled ?? false) || (parent.disabled ?? false),
    maxDb: maxDb ?? parent.maxDb,
    minDb: minDb ?? parent.minDb,
    orientation: orientation ?? parent.orientation,
    size: size ?? parent.size,
    zones: zones ?? parent.zones,
  }), [
    ballistics,
    dimmed,
    disabled,
    maxDb,
    minDb,
    orientation,
    parent,
    size,
    zones,
  ]);

  return (
    <AudioConfigContext.Provider value={merged}>
      {children}
    </AudioConfigContext.Provider>
  );
};

/** The config from the nearest mixer or channel strip, or `{}`. */
export const useAudioConfig = () => useContext(AudioConfigContext);
