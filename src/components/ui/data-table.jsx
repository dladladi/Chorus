import { useState } from "react";

import {
  useTable,
  tableFeatures,
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  filterFn_includesString,
} from "@tanstack/react-table";
import { Input } from "./input.jsx";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,

  filteredRowModel: createFilteredRowModel(),

  filterFns: {
    includesString: filterFn_includesString,
  },
});

export function DataTable({ columns, data }) {
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useTable({
    features,
    data,
    columns,

    globalFilterFn: "includesString",
    onGlobalFilterChange: setGlobalFilter,

    state: {
      globalFilter,
    },
  });

  return (
    <>
      <Input
        placeholder="Search songs..."
        value={globalFilter}
        onChange={(event) =>
          setGlobalFilter(event.target.value)
        }
        className="max-w-sm"
      />

      <ScrollArea className="h-full w-full border rounded-md pb-10">
        <Table>
          <TableCaption>Songs</TableCaption>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No songs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    </>
  );
}
