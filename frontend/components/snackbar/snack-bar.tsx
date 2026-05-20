"use client"

import { Alert, Snackbar } from "@mui/material";
import { createContext, useContext, useMemo, useState } from "react";

type SnackState = {
  open: boolean;
  severity: "info" | "success" | "error";
  message: string;
};

const SnackbarContext = createContext<{
  showSnackbar: (state: { severity: "info" | "success" | "error", message: string }) => void;
} | null>(null);

export function SnackbarProvider({
  children
}: {
  children: React.ReactNode
}) {
  const [snack, setSnack] = useState<SnackState>({
    open: false,
    severity: "info",
    message: "",
  })

  const value = useMemo(() => ({
    showSnackbar: (state: {
      severity: "info" | "success" | "error",
      message: string,
    }) => {
      setSnack({ open: true, severity: state.severity, message: state.message });
    },
  }), []);

  return (
    <SnackbarContext.Provider value={value}>
      { children }
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => {
          setSnack(s => ({ ...s, open: false }))
        }}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snack.severity} variant="filled">
          {snack.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext);
  if (!ctx) {
    throw new Error("useSnackbar must be used inside SnackbarProvider");
  }
  return ctx;
}
