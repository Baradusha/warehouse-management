import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { balancesApi } from "../services/api";
import { Balance, FilterOptions } from "../types";
import BalanceFilters from "../components/Filters/BalanceFilters";

const WarehousePage: React.FC = () => {
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({});

  const loadBalances = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await balancesApi.getAll(filters);
      setBalances(response.data);
    } catch (err) {
      setError("Ошибка загрузки данных склада");
      console.error("Ошибка загрузки баланса:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBalances();
  }, [filters]);

  const columns: GridColDef[] = [
    {
      field: "resourceName",
      headerName: "Ресурс",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "unitOfMeasureName",
      headerName: "Единица измерения",
      flex: 1,
      minWidth: 150,
    },
    {
      field: "quantity",
      headerName: "Количество",
      flex: 1,
      minWidth: 120,
      type: "number",
      valueFormatter: (params) => {
        return params.value.toLocaleString("ru-RU");
      },
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Склад
      </Typography>

      <BalanceFilters filters={filters} onFiltersChange={setFilters} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ height: 600, width: "100%" }}>
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
          >
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            rows={balances}
            columns={columns}
            getRowId={(row) => row.id}
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 25 },
              },
            }}
            disableRowSelectionOnClick
            localeText={{
              noRowsLabel: "Нет данных",
              columnMenuLabel: "Меню",
              columnMenuShowColumns: "Показать колонки",
              columnMenuFilter: "Фильтр",
              columnMenuHideColumn: "Скрыть",
              columnMenuUnsort: "Отменить сортировку",
              columnMenuSortAsc: "Сортировать по возрастанию",
              columnMenuSortDesc: "Сортировать по убыванию",
            }}
          />
        )}
      </Paper>
    </Box>
  );
};

export default WarehousePage;
