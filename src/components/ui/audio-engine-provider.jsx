import { createContext, useContext, useState } from "react";
import { useAudioEngine } from "@/hooks/use-audio-engine.js";
import { useAudioPlayer } from "@/hooks/use-audio-player";

const AudioEngineContext = createContext(null);

export function AudioEngineProvider({ children }) {
  const [trackData, setTrackData] = useState(null);
  const [volume, setVolume] = useState(0.5);
  const [mute, setMute] = useState(false);
  const player = useAudioPlayer({src: "/Tame Impala - The Less I Know The Better.mp3"});
  const { handlePlay } = useAudioEngine(setTrackData, volume, mute, player);

  return (
    <AudioEngineContext.Provider
      value={{
        handlePlay,
        trackData,
        setTrackData,
        volume,
        setVolume,
        mute,
        setMute,
        player
      }}
    >
      {children}
    </AudioEngineContext.Provider>
  );
}

export const useAudioEngineContext = () => useContext(AudioEngineContext);
