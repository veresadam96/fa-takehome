"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FilterList } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useSnackbar } from "@/components/snackbar/snack-bar";

export type CarsFilterValues = {
  brand?: string;
  model?: string;
  fuel_type?: string;
  source?: string;
  min_price?: string;
  max_price?: string;
  min_mileage?: string;
  max_mileage?: string;
  registered_after?: string;
  registered_before?: string;
  latest_only?: string;
};

export function CarsFilters({
  values,
  fuelTypes,
  failed,
}: {
  values: CarsFilterValues;
  fuelTypes: string[];
  failed?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    if (failed) {
      showSnackbar({
        severity: "error",
        message: "Failed to load fuel types"
      });
    }
  }, [failed, showSnackbar]);

  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const sp = new URLSearchParams();
    for (const [k, v] of formData.entries()) {
      const value = String(v).trim();
      if (value !== "") sp.set(k, value);
    }
    const qs = sp.toString();
    router.push(qs ? `/cars?${qs}` : "/cars");
    setOpen(false);
  }

  function onClear() {
    router.push("/cars");
    setOpen(false);
  }

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<FilterList />}
        onClick={() => setOpen(true)}
      >
        Filters
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Filters</DialogTitle>
        <form onSubmit={onSubmit}>
          <DialogContent className="flex flex-col gap-3">
            <TextField name="brand" label="Brand" defaultValue={values.brand ?? ""} size="small" />
            <TextField name="model" label="Model" defaultValue={values.model ?? ""} size="small" />
            <FormControl size="small">
              <InputLabel id="fuel-type-label">Fuel type</InputLabel>
              <Select
                labelId="fuel-type-label"
                label="Fuel type"
                name="fuel_type"
                defaultValue={values.fuel_type ?? ""}
              >
                <MenuItem value="">- Any -</MenuItem>
                {fuelTypes.map((name) => (
                  <MenuItem key={name} value={name}>{name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField name="source" label="Source" defaultValue={values.source ?? ""} size="small" />
            <div className="flex gap-3">
              <TextField className="flex-1" name="min_price" label="Min price" type="number" defaultValue={values.min_price ?? ""} size="small" slotProps={{ htmlInput: { min: 0 } }} />
              <TextField className="flex-1" name="max_price" label="Max price" type="number" defaultValue={values.max_price ?? ""} size="small" slotProps={{ htmlInput: { min: 0 } }} />
            </div>
            <div className="flex gap-3">
              <TextField className="flex-1" name="min_mileage" label="Min mileage" type="number" defaultValue={values.min_mileage ?? ""} size="small" slotProps={{ htmlInput: { min: 0 } }} />
              <TextField className="flex-1" name="max_mileage" label="Max mileage" type="number" defaultValue={values.max_mileage ?? ""} size="small" slotProps={{ htmlInput: { min: 0 } }} />
            </div>
            <div className="flex gap-3">
              <TextField className="flex-1" name="registered_after" label="Registered after" type="date" defaultValue={values.registered_after ?? ""} size="small" slotProps={{ inputLabel: { shrink: true } }} />
              <TextField className="flex-1" name="registered_before" label="Registered before" type="date" defaultValue={values.registered_before ?? ""} size="small" slotProps={{ inputLabel: { shrink: true } }} />
            </div>
            <FormControlLabel
              control={
                <Checkbox
                  name="latest_only"
                  value="true"
                  defaultChecked={values.latest_only === "true"}
                />
              }
              label="Latest price per model"
            />
          </DialogContent>
          <DialogActions>
            <Button type="button" onClick={onClear}>Clear</Button>
            <Button type="submit" variant="contained">Apply</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
