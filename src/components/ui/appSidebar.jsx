import { Sidebar, SidebarContent, SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, SidebarTrigger } from './sidebar.jsx'
import { Button } from './button.jsx'

export function AppSidebar({side}) {
  return (
    <Sidebar side={side} variant='floating' collapsible='icon' className="pb-16">
        <SidebarHeader>
            <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
            <SidebarGroup>
            </SidebarGroup>  
            <SidebarGroup>
                <Button>AHH</Button>
                <Button>AHH</Button>
                <Button>AHH</Button>
                <Button>AHH</Button>
            </SidebarGroup>  
        </ SidebarContent>
        <SidebarFooter />
    </Sidebar>

    )
}