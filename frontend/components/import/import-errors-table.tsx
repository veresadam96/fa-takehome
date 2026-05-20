"use client";

import Link from "next/link";
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { components } from "@/lib/api/schema.gen";

type CarImportError = components["schemas"]["CarImportError"];
type Pagination = components["schemas"]["Pagination"];

function pageHref(page: number) {
  return `/import?page=${page}`;
}

export function ImportErrorsTable({
  rows,
  pagination,
}: {
  rows: CarImportError[];
  pagination: Pagination;
}) {
  const page = pagination.page ?? 1;
  const totalPages = pagination.total_pages ?? 1;
  const total = pagination.total ?? 0;

  return (
    <div className="flex flex-col gap-3">
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>Error</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} align="center">
                  No import errors.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    {row.time ? new Date(row.time).toLocaleString() : ""}
                  </TableCell>
                  <TableCell>{row.error}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <div className="flex items-center justify-between">
        <span className="text-sm">
          Page {page} of {totalPages} - {total} total
        </span>
        <div className="flex gap-2">
          <Button
            component={Link}
            href={pageHref(Math.max(1, page - 1))}
            disabled={page <= 1}
            variant="outlined"
            size="small"
          >
            Previous
          </Button>
          <Button
            component={Link}
            href={pageHref(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            variant="outlined"
            size="small"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
