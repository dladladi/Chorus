import { Header } from './components/ui/header.jsx'
import { Panels } from './components/ui/panels.jsx'
import { AppSidebar } from './components/ui/appSidebar.jsx'
import { SidebarProvider, SidebarTrigger} from './components/ui/sidebar.jsx'


export default function App() {
  return (
      <>
        <div className="flex row justify-between p-1 text-white w-full h-10">
          <Header />
        </div>

        <SidebarProvider>
          <AppSidebar />
          <div className="w-full">
          </div>
        </SidebarProvider>
      </>
  )
}