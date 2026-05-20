import { Typography } from "@mui/material";
import { api } from "@/lib/api/client";
import { CsvUpload } from "@/components/import/csv-upload";
import { ImportErrorsTable } from "@/components/import/import-errors-table";

type SearchParams = Record<string, string | undefined>;
const PER_PAGE = 15;

export default async function ImportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page) || 1;

  const result = await api
    .GET("/api/import_errors", {
      params: { query: { page, per_page: PER_PAGE } },
    })
    .catch(() => null);

  return (
    <div className="flex flex-col gap-6">
      <Typography variant="h5" component="h1">
        Import cars
      </Typography>
      <Typography variant="body2" color="text.secondary">
        CSV must include columns: id, brand, model, price, registration_date, mileage_km, fuel_type, source.
      </Typography>
      <CsvUpload />
      <Typography variant="h6" component="h2">
        Import errors
      </Typography>
      <ImportErrorsTable
        rows={result?.data?.data ?? []}
        pagination={result?.data?.pagination ?? {}}
      />
    </div>
  );
}
