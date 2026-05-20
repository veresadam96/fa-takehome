import { Typography } from "@mui/material";
import { api } from "@/lib/api/client";
import { TopModelsChart } from "@/components/statistics/top-models-chart";

export default async function Statistics() {
  const result = await api.GET("/api/statistics/top").catch(() => null);
  const failed = !result || !!result.error;

  return (
    <div className="flex flex-col gap-6">
      <Typography variant="h5" component="h1">
        Top 5 most expensive models
      </Typography>
      <TopModelsChart
        data={result?.data ?? []}
        failed={failed}
      />
    </div>
  );
}
