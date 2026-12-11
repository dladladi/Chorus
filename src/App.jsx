import { Header } from './components/ui/header.jsx'
import { AppSidebarLeft } from './components/ui/app-sidebar-left.jsx'
import { AppSidebarRight } from './components/ui/app-sidebar-right.jsx'
import { SidebarProvider } from './components/ui/sidebar.jsx'
import { SongList } from './components/ui/song-list.jsx'
import { Player, Controls } from './components/ui/footer.jsx'
import { AudioPlayer, AudioPlayerSeek } from "./components/ui/audio-player";
import { AspectRatio } from "@/components/ui/aspect-ratio.jsx"
import { useState } from "react";

export default function App() {

  const [trackData, setTrackData] = useState(null);

  return (
      <>
        <div className="flex w-full h-full">
          <SidebarProvider defaultOpen={false} className="w-full">
            <AppSidebarLeft />

            <div className="flex flex-col w-full">
              <Header />
              <main className="p-2 w-full">
                <SongList />
              </main>
            </div>
          </SidebarProvider>


          <SidebarProvider className="w-auto">
            <AppSidebarRight trackData={trackData}/>
          </SidebarProvider>


          <footer className="fixed bottom-0 left-0 z-50 w-full h-18 bg-sidebar border-t p-1.5 grid grid-cols-3 items-center">


            <div className="flex items-center justify-start">
              <div className="w-12 shrink-0">
                  <AspectRatio ratio={1/1} className="w-full rounded-lg bg-muted" />
              </div>
              <div className="flex flex-col px-3">
                <p className="text-sm text-primary py-1">
                  Song Name
                </p>
                <p className="text-xs text-primary py-0.5">
                  Artist
                </p>
              </div>
            </div>


            <div className="flex flex-col items-center justify-center">
              <Player setTrackData={setTrackData}/>
              <AudioPlayer>
                <AudioPlayerSeek className="pt-1"/>
              </AudioPlayer>
            </div>

            <Controls/>
          </footer>
        </div>
      </>
  )
}