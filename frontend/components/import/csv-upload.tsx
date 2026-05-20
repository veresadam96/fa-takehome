"use client";

import { useState } from "react";
import { UploadFile } from "@mui/icons-material";
import { Button } from "@mui/material";
import { api } from "@/lib/api/client";
import { useSnackbar } from "@/components/snackbar/snack-bar";
import { useImportPolling } from "@/components/import/import-polling-provider";

export function CsvUpload() {
  const [file, setFile] = useState<File | null>(null);
  const { showSnackbar } = useSnackbar();
  const { activeJobId, startPolling } = useImportPolling();

  async function onImport() {
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);

    const result = await api.POST("/api/upload", {
      body: fd as never,
      bodySerializer: (body) => body,
    })
    .catch(() => null);

    if (!result || result.error) {
      showSnackbar({ severity: "error", message: "Upload failed" });
      return;
    }

    showSnackbar({
      severity: "info",
      message: "Import in progress. The process may take a few minutes, please come back later.",
    });
    setFile(null);

    const newJobId = result.data?.job_id;
    if (newJobId) {
      startPolling(newJobId);
    }
  }

  const polling = activeJobId !== null;

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Button
        variant="outlined"
        component="label"
        startIcon={<UploadFile />}
        disabled={polling}
      >
        {file?.name ?? "Upload file"}
        <input
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </Button>
      <Button
        variant="contained"
        onClick={onImport}
        disabled={!file || polling}
      >
        {polling ? "Import in progress…" : "Import"}
      </Button>
    </div>
  );
}
