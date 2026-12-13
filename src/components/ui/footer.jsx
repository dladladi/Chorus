import { PlayIcon, SkipBackIcon, SkipForwardIcon, PauseIcon, ShuffleIcon, RepeatIcon, LogsIcon, MicVocalIcon, BluetoothIcon } from "lucide-react"
import { Button } from "./button.jsx"
import { VolumeButton } from "./volume-button.jsx";
import { useAudioEngineContext } from "./audio-engine-provider.jsx";

export function Player(){

    const { handlePlay, player} = useAudioEngineContext();

    return (
        <>
            <div className="flex items-center pt-1">
                <Button variant="ghost" className="rounded-full px-5" size="icon-lg">
                    <ShuffleIcon data-icon="inline-start"/>
                </Button>
                <Button variant="ghost" className="rounded-full" size="icon-lg">
                    <SkipBackIcon data-icon="inline-start" className="fill-current"/>
                </Button>
                <Button variant="default" className="rounded-full" size="icon-lg" onClick={() => handlePlay()} >
                    {player.playing ? <PauseIcon data-icon="inline-start" className="fill-current"/> : <PlayIcon data-icon="inline-start" className="fill-current"/> }
                </Button>
                <Button variant="ghost" className="rounded-full" size="icon-lg">
                    <SkipForwardIcon data-icon="inline-start" className="fill-current"/>
                </Button>
                <Button variant="ghost" className="rounded-full px-5" size="icon-lg">
                    <RepeatIcon data-icon="inline-start" />
                </Button>
            </div>

        </>
    )
}

export function Controls(){
    const { setMute, setVolume, volume, mute } = useAudioEngineContext();
    return (
        <>
            <div className="flex items-center justify-end">
                <VolumeButton setMute={setMute} setVolume={setVolume} mute={mute} volume={volume}/>
                <Button variant="ghost" className="px-3" size="icon">
                    <MicVocalIcon data-icon="inline-start"/>
                </Button>
                <Button variant="ghost" className="px-3" size="icon">
                    <LogsIcon data-icon="inline-start"/>
                </Button>
                <Button variant="ghost" className="px-3" size="icon">
                    <BluetoothIcon data-icon="inline-start"/>
                </Button>
            </div>
        </>
    )
}