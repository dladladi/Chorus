import { createContext, useContext, useState, useEffect } from "react";
import { useAudioEngine } from "@/hooks/use-audio-engine.js";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { wrap } from "comlink";

const AudioEngineContext = createContext(null);
const worker = new Worker(
  new URL('@/db/worker.js', import.meta.url),
  { type: 'module' }
);
const database = wrap(worker);

export function AudioEngineProvider({ children }) {
  const [trackData, setTrackData] = useState(null);
  const [volume, setVolume] = useState(0.5);
  const [mute, setMute] = useState(false);
  const [audioFiles, setAudioFiles] = useState(null);
  const [currentSong, setCurrentSong] = useState(null)
  const player = useAudioPlayer({src: currentSong});
  const [libUpdate, setLibUpdate] = useState(false);
  const { handlePlay } = useAudioEngine(setTrackData, volume, mute, player, audioFiles, database, setLibUpdate);

  useEffect(() => {
    return () => {
      if (currentSong) {
        URL.revokeObjectURL(currentSong);
      }
    };
  }, [currentSong]);
  
  return (
    <AudioEngineContext.Provider
      value={{
        database,
        audioFiles,
        setAudioFiles,
        handlePlay,
        currentSong,
        setCurrentSong,
        trackData,
        setTrackData,
        volume,
        setVolume,
        mute,
        setMute,
        player,
        libUpdate,
        setLibUpdate,
      }}
    >
      {children}
    </AudioEngineContext.Provider>
  );
}

export const useAudioEngineContext = () => useContext(AudioEngineContext);
