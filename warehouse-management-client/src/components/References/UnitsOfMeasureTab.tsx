import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import { unitsOfMeasureApi } from "../../services/api";
import { UnitOfMeasure } from "../../types";
import UnitOfMeasureDialog from "../Dialogs/UnitOfMeasureDialog";

const UnitsOfMeasureTab: React.FC = () => {
  const [units, setUnits] = useState<UnitOfMeasure[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<UnitOfMeasure | null>(null);

  const loadUnits = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await unitsOfMeasureApi.getAll();
      setUnits(response.data);
    } catch (err) {
      setError("Ошибка загрузки единиц измерения");
      console.error("Ошибка загрузки единиц измерения:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUnits();
  }, []);

  const handleCreate = () => {
    setSelectedUnit(null);
    setDialogOpen(true);
  };

  const handleEdit = (unit: UnitOfMeasure) => {
    setSelectedUnit(unit);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (
      window.confirm("Вы уверены, что хотите удалить эту единицу измерения?")
    ) {
      try {
        await unitsOfMeasureApi.delete(id);
        loadUnits();
      } catch (err) {
        setError("Ошибка удаления единицы измерения");
        console.error("Ошибка удаления:", err);
      }
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedUnit(null);
  };

  const handleDialogSave = async () => {
    await loadUnits();
    handleDialogClose();
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Наименование",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "isActive",
      headerName: "Статус",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Активна" : "Архив"}
          color={params.value ? "success" : "default"}
          size="small"
        />
      ),
    },
    {
      field: "actions",
      type: "actions",
      headerName: "Действия",
      width: 120,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Редактировать"
          onClick={() => handleEdit(params.row)}
        />,
        <GridActionsCellItem
          icon={<DeleteIcon />}
          label="Удалить"
          onClick={() => handleDelete(params.row.id)}
        />,
      ],
    },
  ];

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6">Единицы измерения</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Добавить единицу измерения
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ height: 400, width: "100%" }}>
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
            rows={units}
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
      </Box>

      <UnitOfMeasureDialog
        open={dialogOpen}
        unit={selectedUnit}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
      />
    </Box>
  );
};

export default UnitsOfMeasureTab;
