import { Header } from './components/ui/header.jsx'
import { Button } from './components/ui/button.jsx'
import { AppSidebar } from './components/ui/appSidebar.jsx'
import { SidebarProvider, SidebarTrigger} from './components/ui/sidebar.jsx'
import { SongList } from './components/ui/song-list.jsx'
import { Footer } from './components/ui/footer.jsx'


export default function App() {
  return (
      <>
        <div className="flex w-full h-full">
          <SidebarProvider defaultOpen={false} className="w-full">
            <AppSidebar side="left"/>

            <div className="flex flex-col w-full">
              <header className="flex flex-row justify-between p-1 text-white w-full h-10">
                <Header />
              </header>
              <main className="p-2 w-full">
                <SongList />
              </main>
            </div>
          </SidebarProvider>


          <SidebarProvider className="w-auto">
            <AppSidebar side="right"/>
          </SidebarProvider>


          <footer className="fixed bottom-0 left-0 z-50 w-full h-16 bg-sidebar border-t p-2 text-white flex items-center justify-center gap-4">
            <Footer />
          </footer>
        </div>
      </>
  )
}