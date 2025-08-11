import React, { useState, useEffect } from "react";
import {
  Paper,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  SelectChangeEvent,
  TextField,
  Grid,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ru } from "date-fns/locale";
import { resourcesApi, unitsOfMeasureApi } from "../../services/api";
import { Resource, UnitOfMeasure, FilterOptions } from "../../types";

interface DocumentFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

const DocumentFilters: React.FC<DocumentFiltersProps> = ({
  filters,
  onFiltersChange,
}) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [unitsOfMeasure, setUnitsOfMeasure] = useState<UnitOfMeasure[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [resourcesResponse, unitsResponse] = await Promise.all([
          resourcesApi.getAll(),
          unitsOfMeasureApi.getAll(),
        ]);
        setResources(resourcesResponse.data);
        setUnitsOfMeasure(unitsResponse.data);
      } catch (error) {
        console.error("Ошибка загрузки данных для фильтров:", error);
      }
    };
    loadData();
  }, []);

  const handleResourceChange = (event: SelectChangeEvent<number[]>) => {
    const value = event.target.value as number[];
    onFiltersChange({ ...filters, resources: value });
  };

  const handleUnitOfMeasureChange = (event: SelectChangeEvent<number[]>) => {
    const value = event.target.value as number[];
    onFiltersChange({ ...filters, unitsOfMeasure: value });
  };

  const handleDocumentNumbersChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value as string[];
    onFiltersChange({ ...filters, documentNumbers: value });
  };

  const handleDateFromChange = (date: Date | null) => {
    onFiltersChange({
      ...filters,
      dateFrom: date ? date.toISOString().split("T")[0] : undefined,
    });
  };

  const handleDateToChange = (date: Date | null) => {
    onFiltersChange({
      ...filters,
      dateTo: date ? date.toISOString().split("T")[0] : undefined,
    });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Фильтры
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Ресурсы</InputLabel>
              <Select
                multiple
                value={filters.resources || []}
                onChange={handleResourceChange}
                input={<OutlinedInput label="Ресурсы" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((value) => {
                      const resource = resources.find((r) => r.id === value);
                      return (
                        <Chip
                          key={value}
                          label={resource?.name || value}
                          size="small"
                        />
                      );
                    })}
                  </Box>
                )}
              >
                {resources.map((resource) => (
                  <MenuItem key={resource.id} value={resource.id}>
                    {resource.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Единицы измерения</InputLabel>
              <Select
                multiple
                value={filters.unitsOfMeasure || []}
                onChange={handleUnitOfMeasureChange}
                input={<OutlinedInput label="Единицы измерения" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((value) => {
                      const unit = unitsOfMeasure.find((u) => u.id === value);
                      return (
                        <Chip
                          key={value}
                          label={unit?.name || value}
                          size="small"
                        />
                      );
                    })}
                  </Box>
                )}
              >
                {unitsOfMeasure.map((unit) => (
                  <MenuItem key={unit.id} value={unit.id}>
                    {unit.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Номера документов</InputLabel>
              <Select
                multiple
                value={filters.documentNumbers || []}
                onChange={handleDocumentNumbersChange}
                input={<OutlinedInput label="Номера документов" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" />
                    ))}
                  </Box>
                )}
              >
                {/* Здесь можно добавить список номеров документов */}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={3}>
            <DatePicker
              label="Дата с"
              value={filters.dateFrom ? new Date(filters.dateFrom) : null}
              onChange={handleDateFromChange}
              slotProps={{ textField: { fullWidth: true } }}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <DatePicker
              label="Дата по"
              value={filters.dateTo ? new Date(filters.dateTo) : null}
              onChange={handleDateToChange}
              slotProps={{ textField: { fullWidth: true } }}
            />
          </Grid>
        </Grid>
      </Paper>
    </LocalizationProvider>
  );
};

export default DocumentFilters;
