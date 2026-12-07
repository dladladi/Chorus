import { Sidebar, SidebarContent, SidebarGroup, SidebarSeparator, SidebarHeader, SidebarFooter, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from './sidebar.jsx'
import { Button } from './button.jsx'
import { LibraryBigIcon, HeartIcon, Disc3Icon, ListMusicIcon, ClockFadingIcon, DiscAlbumIcon, SettingsIcon} from "lucide-react"

export function AppSidebar({side}) {
  return (
    <Sidebar side={side} variant='floating' collapsible='icon' className="pb-18">
        <SidebarHeader className="items-start">
            <SidebarTrigger size="icon"/>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent className="pt-3">
            <SidebarGroup> 
                <SidebarMenu className="gap-5" >

                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Library">
                            <LibraryBigIcon />
                            <span>Library</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Recents">
                            <ClockFadingIcon />
                            <span>Recents</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Liked Songs">
                            <HeartIcon />
                            <span>Liked Songs</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Artists">
                            <Disc3Icon />
                            <span>Artists</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Playlists">
                            <ListMusicIcon />
                            <span>Playlists</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Albums">
                            <DiscAlbumIcon />
                            <span>Albums</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />

        <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Settings">
                        <SettingsIcon />
                        <span>Settings</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarFooter>

    </Sidebar>

    )
}