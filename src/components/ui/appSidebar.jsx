import { Sidebar, SidebarContent, SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, SidebarTrigger } from './sidebar.jsx'
import { Button } from './button.jsx'

export function AppSidebar() {
  return (
    <Sidebar className="pt-10" side="left" variant='floating' collapsible='icon'>
        <SidebarHeader />
        <SidebarContent>
            <SidebarGroup>
                <SidebarTrigger />
            </SidebarGroup>  
            <SidebarGroup>
                <Button>AHH</Button>
            </SidebarGroup>  
        </ SidebarContent>
        <SidebarFooter />
    </Sidebar>

    )
}