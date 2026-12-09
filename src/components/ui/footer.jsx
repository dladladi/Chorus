import { PlayIcon, SkipBackIcon, SkipForwardIcon, ShuffleIcon, RepeatIcon, LogsIcon, MicVocalIcon, Volume2Icon, BluetoothIcon } from "lucide-react"
import { Button } from "./button.jsx"

export function Player(){
    return (
        <>
            <div className="flex items-center pt-1">
                <Button variant="ghost" className="rounded-full px-5" size="icon-lg">
                    <ShuffleIcon data-icon="inline-start"/>
                </Button>
                <Button variant="ghost" className="rounded-full" size="icon-lg">
                    <SkipBackIcon data-icon="inline-start" className="fill-current"/>
                </Button>
                <Button variant="default" className="rounded-full" size="icon-lg">
                    <PlayIcon data-icon="inline-start" className="fill-current"/>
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