"use client";

import { useEffect } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { components } from "@/lib/api/schema.gen";
import { CarsPagination } from "./cars-pagination";
import { useSnackbar } from "@/components/snackbar/snack-bar";

type Car = components["schemas"]["Car"];
type Pagination = components["schemas"]["Pagination"];

export function CarsTable({
  rows,
  pagination,
  searchParams,
  failed,
}: {
  rows: Car[];
  pagination: Pagination;
  searchParams: Record<string, string | undefined>;
  failed?: boolean;
}) {
  const { showSnackbar } = useSnackbar();
  const page = pagination.page ?? 1;
  const totalPages = pagination.total_pages ?? 1;
  const total = pagination.total ?? 0;

  useEffect(() => {
    if (failed) {
      showSnackbar({
        severity: "error",
        message: "Failed to load cars",
      });
    }
  }, [failed, showSnackbar]);

  return (
    <div className="flex flex-col gap-3">
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Brand</TableCell>
              <TableCell>Model</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell align="right">Mileage (km)</TableCell>
              <TableCell>Fuel</TableCell>
              <TableCell>Source</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">No cars match the current filters.</TableCell>
              </TableRow>
            ) : (
              rows.map((car, i) => (
                <TableRow key={`${car.brand}-${car.model}-${car.registration_date}-${car.source}-${i}`}>
                  <TableCell>{car.brand}</TableCell>
                  <TableCell>{car.model}</TableCell>
                  <TableCell align="right">{car.price?.toLocaleString()}</TableCell>
                  <TableCell>{car.registration_date}</TableCell>
                  <TableCell align="right">{car.mileage_km?.toLocaleString()}</TableCell>
                  <TableCell>{car.fuel_type}</TableCell>
                  <TableCell>{car.source}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <CarsPagination
        page={page}
        totalPages={totalPages}
        total={total}
        searchParams={searchParams}
      />
    </div>
  );
}
