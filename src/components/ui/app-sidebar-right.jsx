import { Sidebar, SidebarContent, SidebarGroup, SidebarSeparator, SidebarHeader, SidebarFooter, SidebarTrigger, SidebarGroupLabel, useSidebar} from './sidebar.jsx'
import { AspectRatio } from "@/components/ui/aspect-ratio.jsx"
import { BarVisualizer } from "@/components/ui/bar-visualizer";
import { useAudioAnalyser } from '@/hooks/use-audio-analyser.js';
import { useAudioEngineContext } from './audio-engine-provider.jsx';

export function AppSidebarRight() {

    const { state } = useSidebar();
    const isCollapsed = state ===  "collapsed";
    const { trackData, songInfo } = useAudioEngineContext();
    const analyzer = useAudioAnalyser(trackData, {bands:60, smoothing:0.12, minHz: 50, maxHz: 10000});
    return (
        <Sidebar side="right" variant='none' collapsible='icon' className="pb-18">
            <SidebarHeader className="items-start justify-center">
                <SidebarTrigger size="icon" className="justify-center" />
            </SidebarHeader>
            <SidebarSeparator />
            <SidebarContent className="pt-3 gap-3">
                <SidebarGroup>
                    <AspectRatio ratio={1/1} className="w-full rounded-lg bg-muted flex items-center justify-center">
                        <img src={songInfo.coverUrl} className="max-w-full max-h-full rounded-sm object-contain"/>
                    </AspectRatio>
                </SidebarGroup>
                <SidebarGroup className="group-data-[collapsible=icon]:hidden">
                    <SidebarGroupLabel className="text-base text-primary">
                        <strong>{songInfo.title}</strong>
                    </SidebarGroupLabel>
                    <SidebarGroupLabel className="text-primary">
                        {songInfo.artist} &bull; {songInfo.album}
                        <input type="file" webkitdirectory directory multiple className="hidden"/>
                    </SidebarGroupLabel>
                </SidebarGroup>
                <SidebarSeparator/>
                {isCollapsed && (
                    <SidebarGroup className="flex-1 min-h-0 flex items-center justify-center p-2 overflow-hidden">
                        <BarVisualizer orientation="vertical" source={analyzer.visual} barCount={60} align="center" idle="wave" className="justify-center w-5 h-full [--bar-gap:6px] [--bar-width:2.5px]" minLevel={0.04} />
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