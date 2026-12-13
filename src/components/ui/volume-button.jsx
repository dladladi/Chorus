import { Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger, } from "./popover.jsx"
import { Button } from "./button.jsx"
import { VolumeControl, VolumeControlMute,VolumeControlSlider,VolumeControlValue } from "./volume-control.jsx"
import { Volume2Icon, Volume1Icon, VolumeXIcon, VolumeIcon } from "lucide-react"

export function VolumeButton({setMute, setVolume, volume, mute}) {

  return (
    <>
      <Popover>
        <PopoverTrigger render={
          <Button variant="ghost" className="px-3" size="icon">
              <Volume2Icon data-icon="inline-start"/>
          </Button>
        } />
        <PopoverContent className="w-fit rounded-full" sideOffset={10} align="center">
          <VolumeControl orientation="vertical" value={volume} onValueChange={setVolume} mute={mute} onMutedChange={setMute}>
            <VolumeControlSlider />
            <VolumeControlValue />
          </VolumeControl>
        </PopoverContent>
      </Popover>
    </>
  )
}