import { PlayIcon } from "lucide-react"
import { Button } from "./button.jsx"

export function Footer(){
    return (
        <>
            <Button variant="default" className="rounded-full">
                <PlayIcon />
            </Button>
        </>
    )
}