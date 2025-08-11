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
import { resourcesApi } from "../../services/api";
import { Resource } from "../../types";
import ResourceDialog from "../Dialogs/ResourceDialog";

const ResourcesTab: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(
    null
  );

  const loadResources = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await resourcesApi.getAll();
      setResources(response.data);
    } catch (err) {
      setError("Ошибка загрузки ресурсов");
      console.error("Ошибка загрузки ресурсов:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, []);

  const handleCreate = () => {
    setSelectedResource(null);
    setDialogOpen(true);
  };

  const handleEdit = (resource: Resource) => {
    setSelectedResource(resource);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Вы уверены, что хотите удалить этот ресурс?")) {
      try {
        await resourcesApi.delete(id);
        loadResources();
      } catch (err) {
        setError("Ошибка удаления ресурса");
        console.error("Ошибка удаления:", err);
      }
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedResource(null);
  };

  const handleDialogSave = async () => {
    await loadResources();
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
      field: "isArchived",
      headerName: "Статус",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params ? "Активен" : "Архив"}
          color={params ? "success" : "default"}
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
        <Typography variant="h6">Ресурсы</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Добавить ресурс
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
            rows={resources}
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

      <ResourceDialog
        open={dialogOpen}
        resource={selectedResource}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
      />
    </Box>
  );
};

export default ResourcesTab;
