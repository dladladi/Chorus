import { Button } from './button.jsx'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './resizable.jsx'

export function Panels() {
    return (
      <div>
        <ResizablePanelGroup orientation="horizontal" className="min-h-screen rounded border">
          <ResizablePanel defaultSize="70px" minSize="70px" maxSize="200px">
            <Button>Left</Button>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="50%" minSize="2">
            <Button>Middle</Button>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    )
}