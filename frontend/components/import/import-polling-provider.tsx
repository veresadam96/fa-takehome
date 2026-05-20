"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { useSnackbar } from "@/components/snackbar/snack-bar";

const SESSION_KEY = "import_job_id";
const STORE_EVENT = "import-job-id-change";
const POLL_INTERVAL_MS = 5000;

function subscribeJobId(callback: () => void) {
  window.addEventListener(STORE_EVENT, callback);
  return () => window.removeEventListener(STORE_EVENT, callback);
}

function getJobIdSnapshot() {
  return sessionStorage.getItem(SESSION_KEY);
}

function getJobIdServerSnapshot(): string | null {
  return null;
}

function writeJobId(value: string | null) {
  if (value === null) {
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, value);
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

function startPolling(jobId: string) {
  writeJobId(jobId);
}

async function fetchJobStatus(jobId: string) {
  const result = await api
    .GET("/api/jobs/{job_id}", { params: { path: { job_id: jobId } } })
    .catch(() => null);
  if (!result || result.error) return null;
  return result.data ?? null;
}

type ImportPollingContextValue = {
  activeJobId: string | null;
  startPolling: (jobId: string) => void;
};

const ImportPollingContext = createContext<ImportPollingContextValue | null>(null);

export function ImportPollingProvider({ children }: { children: React.ReactNode }) {
  const activeJobId = useSyncExternalStore(
    subscribeJobId,
    getJobIdSnapshot,
    getJobIdServerSnapshot,
  );
  const { showSnackbar } = useSnackbar();
  const router = useRouter();

  useEffect(() => {
    if (!activeJobId) {
      return;
    }

    let cancelled = false;

    async function checkJob() {
      const job = await fetchJobStatus(activeJobId!);
      if (cancelled) {
        return;
      }

      if (job === null || !job.status) {
        writeJobId(null);
        return;
      }

      const status = job.status;
      const result: { error: string | undefined } = job.result as never

      if (result?.error) {
        showSnackbar({
          severity: "error",
          message: `Import failed - ${result.error}`
        });
        writeJobId(null);
        router.refresh();
      } else if (status === "finished") {
        showSnackbar({
          severity: "success",
          message: "Import finished"
        });
        writeJobId(null);
        router.refresh();
      }
    }

    checkJob();
    const handle = setInterval(checkJob, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(handle);
    };
  }, [activeJobId, showSnackbar, router]);

  const value = useMemo(() => ({
    activeJobId, startPolling
  }), [activeJobId],);

  return (
    <ImportPollingContext.Provider value={value}>
      {children}
    </ImportPollingContext.Provider>
  );
}

export function useImportPolling() {
  const ctx = useContext(ImportPollingContext);
  if (!ctx) {
    throw new Error("useImportPolling must be used inside ImportPollingProvider");
  }
  return ctx;
}
