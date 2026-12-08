import { Sidebar, SidebarContent, SidebarGroup, SidebarSeparator, SidebarHeader, SidebarFooter, SidebarTrigger, SidebarGroupLabel, useSidebar} from './sidebar.jsx'
import { AspectRatio } from "@/components/ui/aspect-ratio.jsx"
import { SmoothWaveform } from "@/components/ui/smooth-waveform";
import { useDemoSignal } from "@/hooks/use-demo-signal"
import { cn } from "@/lib/utils.js"

export function AppSidebarRight() {

    const { state } = useSidebar();
    const isCollapsed = state ===  "collapsed";
    const signal = useDemoSignal({kind: "music", channels: 2, seed: 100})
    return (
        <Sidebar side="right" variant='none' collapsible='icon' className="pb-15">
            <SidebarHeader className="items-start">
                <SidebarTrigger size="icon"/>
            </SidebarHeader>
            <SidebarSeparator />
            <SidebarContent className="pt-3">
                <SidebarGroup>
                    <AspectRatio ratio={1/1} className="w-full p-2 rounded-lg bg-muted">
                    </AspectRatio>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel className="text-base text-primary">
                        Song Name
                    </SidebarGroupLabel>
                    <SidebarGroupLabel className="text-primary">
                        Artist
                    </SidebarGroupLabel>
                </SidebarGroup>
                <SidebarSeparator/>
                <SidebarGroup className={cn("pt-20", isCollapsed && "@container flex-1 flex items-center justify-center p-0")}>
                    <div className={cn("w-full transition-transform", isCollapsed && "w-[50cqh] shrink-0 rotate-90")}>
                        <SmoothWaveform source={signal.visual} lineWidth={2} sensitivity={0.3} mode="wave"/>
                    </div>
                </SidebarGroup>
        </SidebarContent>

            <SidebarFooter>
            </SidebarFooter>

        </Sidebar>

    )
}