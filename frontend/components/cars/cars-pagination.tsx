"use client";

import Link from "next/link";
import { Button } from "@mui/material";

function pageHref(searchParams: Record<string, string | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (v != null && v !== "") sp.set(k, v);
  }
  sp.set("page", String(page));
  return `/cars?${sp.toString()}`;
}

export function CarsPagination({
  page,
  totalPages,
  total,
  searchParams,
}: {
  page: number;
  totalPages: number;
  total: number;
  searchParams: Record<string, string | undefined>;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">
        Page {page} of {totalPages} - {total} total
      </span>
      <div className="flex gap-2">
        <Button
          component={Link}
          href={pageHref(searchParams, Math.max(1, page - 1))}
          disabled={page <= 1}
          variant="outlined"
          size="small"
        >
          Previous
        </Button>
        <Button
          component={Link}
          href={pageHref(searchParams, Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          variant="outlined"
          size="small"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
