import { PlayIcon, SkipBackIcon, SkipForwardIcon, ShuffleIcon, RepeatIcon } from "lucide-react"
import { Button } from "./button.jsx"

export function Footer(){
    return (
        <>
            <Button variant="ghost" className="rounded-full" size="icon-lg">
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
            <Button variant="ghost" className="rounded-full" size="icon-lg">
                <RepeatIcon data-icon="inline-start" />
            </Button>
        </>
    )
}