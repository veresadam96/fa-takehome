import { api } from "@/lib/api/client";
import { CarsTable } from "@/components/cars/cars-table";
import { CarsFilters, CarsFilterValues } from "@/components/cars/cars-filters";

type SearchParams = Record<string, string | undefined>;
const PER_PAGE = 15;

function pickFilters(sp: SearchParams): CarsFilterValues {
  return {
    brand: sp.brand,
    model: sp.model,
    fuel_type: sp.fuel_type,
    source: sp.source,
    min_price: sp.min_price,
    max_price: sp.max_price,
    min_mileage: sp.min_mileage,
    max_mileage: sp.max_mileage,
    registered_after: sp.registered_after,
    registered_before: sp.registered_before,
    latest_only: sp.latest_only,
  };
}

export default async function Cars({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const filters = pickFilters(sp);
  const page = Number(sp.page) || 1;

  const carsPromise = api.GET("/api/cars", {
    params: {
      query: {
        page,
        per_page: PER_PAGE,
        ...(filters.brand && { brand: filters.brand }),
        ...(filters.model && { model: filters.model }),
        ...(filters.fuel_type && { fuel_type: filters.fuel_type }),
        ...(filters.source && { source: filters.source }),
        ...(filters.min_price && { min_price: Number(filters.min_price) }),
        ...(filters.max_price && { max_price: Number(filters.max_price) }),
        ...(filters.min_mileage && { min_mileage: Number(filters.min_mileage) }),
        ...(filters.max_mileage && { max_mileage: Number(filters.max_mileage) }),
        ...(filters.registered_after && { registered_after: filters.registered_after }),
        ...(filters.registered_before && { registered_before: filters.registered_before }),
        ...(filters.latest_only === "true" && { latest_only: true }),
      },
    },
  });
  const fuelTypesPromise = api.GET("/api/cars/fuel_types");
  const carsResult = await carsPromise.catch(() => null);
  const fuelTypesResult = await fuelTypesPromise.catch(() => null);

  const carsFailed = !carsResult || !!carsResult.error;
  const fuelTypesFailed = !fuelTypesResult || !!fuelTypesResult.error;

  const fuelTypes = (fuelTypesResult?.data ?? [])
    .map(ft => ft.name)
    .filter(ft => ft !== undefined);

  return (
    <div className="flex flex-col gap-6">
      <CarsFilters
        values={filters}
        fuelTypes={fuelTypes}
        failed={fuelTypesFailed}
      />
      <CarsTable
        rows={carsResult?.data?.data ?? []}
        pagination={carsResult?.data?.pagination ?? {}}
        searchParams={sp}
        failed={carsFailed}
      />
    </div>
  );
}
