import { useEffect, useState } from "react";
import { AspectRatio } from "@/components/ui/aspect-ratio.jsx"

export function CoverArt({ path }) {
  const [coverUrl, setCoverUrl] = useState(null);

  useEffect(() => {
    let objectUrl;

    async function fetchCover() {
      if (!path) return;

      try {
        const root = await navigator.storage.getDirectory();
        const library = await root.getDirectoryHandle("library");

        const fileName = path.split("/").pop();
        const fileHandle = await library.getFileHandle(fileName);
        const file = await fileHandle.getFile();

        objectUrl = URL.createObjectURL(file);
        setCoverUrl(objectUrl);
      } catch (error) {
        console.error("Could not load cover art:", error);
      }
    }

    fetchCover();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  return (
    <AspectRatio ratio={1/1} className="bg-muted flex items-center justify-center h-7 w-7 rounded-sm" >
        <img src={coverUrl || "/placeholder.png"} alt="Album cover" className="h-full w-full rounded-sm object-contain" />
    </AspectRatio>
  );
}