import { useRef } from "react"
import { ScrollArea } from "./scroll-area.jsx"
import { Separator } from "./separator.jsx"
import { Button } from "./button.jsx"
import { InteractiveGridPattern } from "@/components/ui/interactive-grid-pattern"
import { CirclePlusIcon, PlusIcon } from "lucide-react"
import { useAudioEngineContext } from "./audio-engine-provider.jsx"
import { GridPattern } from "@/components/ui/grid-pattern.jsx";

export function SongList() {
  const inputRef = useRef();
  const { setCurrentSong } = useAudioEngineContext();

  function handleAdd(){
    inputRef.current.click();
  }

  function handleFileChosen(e) {
    const file = Array.from(e.target.files);
    const audioFiles = file.filter(file => file.type.startsWith("audio/"));
    if (audioFiles.length === 0) return;
    setCurrentSong(URL.createObjectURL(audioFiles[0]));
    e.target.value = "";
  }
  return (
        <GridPattern className="min-h-128" fade="radial" size={32} squares={10} dashed>
          <div className="relative h-200 overflow-hidden flex flex-col items-center justify-center">
              <h1 className="text-4xl font-serif text-gray-300 italic tracking-widest pb-1.5 font-medium">Looks like the library is empty</h1>
              <p className="text-sm pb-5 font-serif text-gray-300 tracking-widest italic" >Add some</p>
              <Button variant="secondary" className="px-3 z-10 w-15 h-15 rounded-full" size="icon" onClick={handleAdd}>
                <PlusIcon className="size-full " color="#b0b0b0" />
              </Button>
              <input ref={inputRef} type="file" webkitdirectory="true" directory multiple className="hidden" onChange={handleFileChosen} />

          </div>
        </GridPattern>
  )
}
