import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import { receiptDocumentsApi } from "../services/api";
import { ReceiptDocument, FilterOptions } from "../types";
import DocumentFilters from "../components/Filters/DocumentFilters";
import ReceiptDocumentDialog from "../components/Dialogs/ReceiptDocumentDialog";

const ReceiptsPage: React.FC = () => {
  const [documents, setDocuments] = useState<ReceiptDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] =
    useState<ReceiptDocument | null>(null);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await receiptDocumentsApi.getAll(filters);
      setDocuments(response.data);
    } catch (err) {
      setError("Ошибка загрузки документов поступления");
      console.error("Ошибка загрузки документов:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [filters]);

  const handleCreate = () => {
    setSelectedDocument(null);
    setDialogOpen(true);
  };

  const handleEdit = (document: ReceiptDocument) => {
    setSelectedDocument(document);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Вы уверены, что хотите удалить этот документ?")) {
      try {
        await receiptDocumentsApi.delete(id);
        loadDocuments();
      } catch (err) {
        setError("Ошибка удаления документа");
        console.error("Ошибка удаления:", err);
      }
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedDocument(null);
  };

  const handleDialogSave = async () => {
    await loadDocuments();
    handleDialogClose();
  };

  const columns: GridColDef[] = [
    {
      field: "number",
      headerName: "Номер",
      flex: 1,
      minWidth: 150,
    },
    {
      field: "date",
      headerName: "Дата",
      flex: 1,
      minWidth: 120,
      valueFormatter: (params) => {
        return new Date(params.value).toLocaleDateString("ru-RU");
      },
    },
    {
      field: "items",
      headerName: "Товары",
      flex: 2,
      minWidth: 300,
      renderCell: (params) => (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
          {params.value.map((item: any, index: number) => (
            <Chip
              key={index}
              label={`${item.resourceName} - ${item.quantity} ${item.unitOfMeasureName}`}
              size="small"
              variant="outlined"
            />
          ))}
        </Box>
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
        <Typography variant="h4">Документы поступления</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Создать документ
        </Button>
      </Box>

      <DocumentFilters filters={filters} onFiltersChange={setFilters} />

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
            rows={documents}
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

      <ReceiptDocumentDialog
        open={dialogOpen}
        document={selectedDocument}
        onClose={handleDialogClose}
        onSave={handleDialogSave}
      />
    </Box>
  );
};

export default ReceiptsPage;
