import { ClockIcon } from "lucide-react";
import { CoverArt } from "@/components/ui/cover-art-fetch.jsx";
function calculateDuration(durationInSeconds) {
  const minutes = Math.floor(durationInSeconds / 60);
  const seconds = Math.floor(durationInSeconds % 60);

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
export const columns = [
  {
    id: "index",
    header: "#",
    cell: ({ row }) => row.index + 1,
    enableSorting: false,
    enableGlobalFilter: false,
  },
  {
    accessorKey: "title",
    header: "Title",
    enableGlobalFilter: true,
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <CoverArt path={row.original.cover_art_path} className="h-5 w-5" />
        <span className="font-semibold">{row.original.title}</span>
      </div>
    ),
  },
  {
    accessorKey: "display_artist", 
    header: "Artist",
    enableGlobalFilter: true,
  },
  {
    accessorKey: "album_name",
    header: "Album",
    enableGlobalFilter: true,
  },
  {
    accessorKey: "duration",
    header: () => <ClockIcon className="w-4 ml-auto" />,
    cell: ({ row }) => (
      <div className="text-right">
        {calculateDuration(row.original.duration)}
      </div>
    ),
    enableGlobalFilter: false,
  },
];