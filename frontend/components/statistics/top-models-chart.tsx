"use client";

import { BarChart } from "@mui/x-charts/BarChart";
import type { components } from "@/lib/api/schema.gen";
import { useSnackbar } from "../snackbar/snack-bar";
import { useEffect } from "react";

type TopModel = components["schemas"]["TopModel"];

export function TopModelsChart({
  data,
  failed,
}: {
  data: TopModel[],
  failed: boolean,
}) {
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    if (failed) {
      showSnackbar({
        severity: "error",
        message: "Failed to load statistics",
      });
    }
  }, [failed, showSnackbar]);

  const labels = data.map((d) => `${d.brand ?? ""} ${d.model ?? ""}`.trim());
  const prices = data.map((d) => d.max_price ?? 0);

  return (
    <BarChart
      height={420}
      borderRadius={12}
      xAxis={[
        {
          data: labels,
          scaleType: "band",
          categoryGapRatio: 0.4,
        },
      ]}
      yAxis={[{ label: "Max price" }]}
      series={[
        {
          data: prices,
          label: "Max price",
          valueFormatter: (v) => (v ?? 0).toLocaleString(),
        },
      ]}
    />
  );
}
