import { createContext, useContext, useState } from "react";
import { useAudioEngine } from "@/hooks/use-audio-engine.js";
import { useAudioPlayer } from "@/hooks/use-audio-player";

const AudioEngineContext = createContext(null);

export function AudioEngineProvider({ children }) {
  const [trackData, setTrackData] = useState(null);
  const [volume, setVolume] = useState(0.5);
  const [mute, setMute] = useState(false);
  const [currentSong, setCurrentSong] = useState("/1.mp3")
  const player = useAudioPlayer({src: currentSong});
  const { handlePlay, songInfo } = useAudioEngine(setTrackData, volume, mute, player, currentSong);

  return (
    <AudioEngineContext.Provider
      value={{
        handlePlay,
        currentSong,
        setCurrentSong,
        songInfo,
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
