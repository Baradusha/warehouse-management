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
import { clientsApi } from "../../services/api";
import { Client } from "../../types";
import ClientDialog from "../Dialogs/ClientDialog";

const ClientsTab: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const loadClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await clientsApi.getAll();
      setClients(response.data);
    } catch (err) {
      setError("Ошибка загрузки клиентов");
      console.error("Ошибка загрузки клиентов:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleCreate = () => {
    setSelectedClient(null);
    setDialogOpen(true);
  };

  const handleEdit = (client: Client) => {
    setSelectedClient(client);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Вы уверены, что хотите удалить этого клиента?")) {
      try {
        await clientsApi.delete(id);
        loadClients();
      } catch (err) {
        setError("Ошибка удаления клиента");
        console.error("Ошибка удаления:", err);
      }
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedClient(null);
  };

  const handleDialogSave = async () => {
    await loadClients();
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
      field: "address",
      headerName: "Адрес",
      flex: 1,
      minWidth: 300,
    },
    {
      field: "isActive",
      headerName: "Статус",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Активен" : "Архив"}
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
        <Typography variant="h6">Клиенты</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Добавить клиента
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
            rows={clients}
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

      <ClientDialog
        open={dialogOpen}
        client={selectedClient}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
      />
    </Box>
  );
};

export default ClientsTab;
