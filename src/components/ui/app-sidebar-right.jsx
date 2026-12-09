import { Sidebar, SidebarContent, SidebarGroup, SidebarSeparator, SidebarHeader, SidebarFooter, SidebarTrigger, SidebarGroupLabel, useSidebar} from './sidebar.jsx'
import { AspectRatio } from "@/components/ui/aspect-ratio.jsx"
import { useDemoSignal } from "@/hooks/use-demo-signal"
import { BarVisualizer } from "@/components/ui/bar-visualizer";

export function AppSidebarRight() {

    const { state } = useSidebar();
    const isCollapsed = state ===  "collapsed";
    const signal = useDemoSignal({kind: "music", channels: 2, seed: 100})
    return (
        <Sidebar side="right" variant='none' collapsible='icon' className="pb-18">
            <SidebarHeader className="items-start justify-center">
                <SidebarTrigger size="icon" className="justify-center" />
            </SidebarHeader>
            <SidebarSeparator />
            <SidebarContent className="pt-3 gap-3">
                <SidebarGroup>
                    <AspectRatio ratio={1/1} className="w-full p-2 rounded-lg bg-muted" />
                </SidebarGroup>
                <SidebarGroup className="group-data-[collapsible=icon]:hidden">
                    <SidebarGroupLabel className="text-base text-primary">
                        Song Name
                    </SidebarGroupLabel>
                    <SidebarGroupLabel className="text-primary">
                        Artist
                    </SidebarGroupLabel>
                </SidebarGroup>
                <SidebarSeparator/>
                {isCollapsed && (
                    <SidebarGroup className="flex-1 min-h-0 flex items-center justify-center p-2 overflow-hidden">
                        <BarVisualizer orientation="vertical" source={null} barCount={60} align="center" idle="wave" className="justify-center w-9 h-full" />
                    </SidebarGroup>

                    )
                }
                {isCollapsed ?  (
                <>
                    <SidebarSeparator className=""/>                
                    <SidebarGroup className="pt-3 pb-4">
                        <AspectRatio ratio={1/1} className="w-full p-2 rounded-lg bg-muted" />
                    </SidebarGroup>
                </>
                    ) : 
                        <SidebarGroup className="pt-3 items-center">
                            <AspectRatio ratio={7/10} className="w-full p-2 rounded-lg bg-muted" />
                        </SidebarGroup>
                }

            </SidebarContent>
        </Sidebar>

    )
}