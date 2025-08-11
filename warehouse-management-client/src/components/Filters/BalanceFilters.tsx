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
} from "@mui/material";
import { resourcesApi, unitsOfMeasureApi } from "../../services/api";
import { Resource, UnitOfMeasure, FilterOptions } from "../../types";

interface BalanceFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

const BalanceFilters: React.FC<BalanceFiltersProps> = ({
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

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" gutterBottom>
        Фильтры
      </Typography>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <FormControl sx={{ minWidth: 200 }}>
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

        <FormControl sx={{ minWidth: 200 }}>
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
      </Box>
    </Paper>
  );
};

export default BalanceFilters;
