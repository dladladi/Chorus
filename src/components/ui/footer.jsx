import { PlayIcon, SkipBackIcon, SkipForwardIcon, PauseIcon, ShuffleIcon, RepeatIcon, LogsIcon, MicVocalIcon, Volume2Icon, BluetoothIcon } from "lucide-react"
import { Button } from "./button.jsx"
import { useState, useRef } from "react"
import { useAudioContext } from "@/hooks/use-audio-context.jsx";

export function Player( { setTrackData} ){
    const [state, setState] = useState(false);
    const { context, status, resume } = useAudioContext();
    const song = useRef();
    async function handlePlay(){
            await resume();
            setTrackData(song.current);
        if (state) {
            song.current.pause();
        } else {
            await song.current.play();
        }
    }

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
                    {state ? <PauseIcon data-icon="inline-start" className="fill-current"/> : <PlayIcon data-icon="inline-start" className="fill-current"/> }
                </Button>
                <audio src="/Tame Impala - The Less I Know The Better.mp3" ref={song}
                    onEnded={() => setState(false)}
                    onPlay={() => setState(true)}
                    onPause={() => setState(false)} />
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
    return (
        <>
            <div className="flex items-center justify-end">
                <Button variant="ghost" className="px-3" size="icon">
                    <Volume2Icon data-icon="inline-start"/>
                </Button>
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