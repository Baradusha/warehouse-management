import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  IconButton,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ru } from "date-fns/locale";
import {
  shipmentDocumentsApi,
  resourcesApi,
  unitsOfMeasureApi,
  clientsApi,
} from "../../services/api";
import {
  ShipmentDocument,
  ShipmentItem,
  Resource,
  UnitOfMeasure,
  Client,
} from "../../types";

interface ShipmentDocumentDialogProps {
  open: boolean;
  document: ShipmentDocument | null;
  onClose: () => void;
  onSave: () => void;
}

const ShipmentDocumentDialog: React.FC<ShipmentDocumentDialogProps> = ({
  open,
  document,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    number: "",
    clientId: 0,
    date: new Date(),
    items: [] as ShipmentItem[],
  });
  const [resources, setResources] = useState<Resource[]>([]);
  const [unitsOfMeasure, setUnitsOfMeasure] = useState<UnitOfMeasure[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [resourcesResponse, unitsResponse, clientsResponse] =
          await Promise.all([
            resourcesApi.getAll(),
            unitsOfMeasureApi.getAll(),
            clientsApi.getAll(),
          ]);
        setResources(resourcesResponse.data);
        setUnitsOfMeasure(unitsResponse.data);
        setClients(clientsResponse.data);
      } catch (err) {
        console.error("Ошибка загрузки данных:", err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (document) {
      setFormData({
        number: document.number,
        clientId: document.clientId,
        date: new Date(document.date),
        items: document.items,
      });
    } else {
      setFormData({
        number: "",
        clientId: 0,
        date: new Date(),
        items: [],
      });
    }
    setError(null);
  }, [document, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const documentData = {
        ...formData,
        date: formData.date.toISOString().split("T")[0],
        clientName: clients.find((c) => c.id === formData.clientId)?.name || "",
        isSigned: false,
      };

      if (document) {
        await shipmentDocumentsApi.update(document.id, documentData);
      } else {
        await shipmentDocumentsApi.create(documentData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data?.message || "Ошибка сохранения документа");
    } finally {
      setLoading(false);
    }
  };

  const handleChange =
    (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleDateChange = (date: Date | null) => {
    if (date) {
      setFormData((prev) => ({
        ...prev,
        date,
      }));
    }
  };

  const addItem = () => {
    const newItem: ShipmentItem = {
      id: Date.now(),
      resourceId: 0,
      resourceName: "",
      unitOfMeasureId: 0,
      unitOfMeasureName: "",
      quantity: 0,
    };
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value };

          // Обновляем названия ресурса и единицы измерения
          if (field === "resourceId") {
            const resource = resources.find((r) => r.id === value);
            updatedItem.resourceName = resource?.name || "";
          }
          if (field === "unitOfMeasureId") {
            const unit = unitsOfMeasure.find((u) => u.id === value);
            updatedItem.unitOfMeasureName = unit?.name || "";
          }

          return updatedItem;
        }
        return item;
      }),
    }));
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {document
              ? "Редактировать документ отгрузки"
              : "Создать документ отгрузки"}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    autoFocus
                    margin="dense"
                    label="Номер документа"
                    fullWidth
                    variant="outlined"
                    value={formData.number}
                    onChange={handleChange("number")}
                    required
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth margin="dense">
                    <InputLabel>Клиент</InputLabel>
                    <Select
                      value={formData.clientId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          clientId: e.target.value as number,
                        }))
                      }
                      label="Клиент"
                      required
                    >
                      {clients.map((client) => (
                        <MenuItem key={client.id} value={client.id}>
                          {client.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <DatePicker
                    label="Дата"
                    value={formData.date}
                    onChange={handleDateChange}
                    slotProps={{
                      textField: { fullWidth: true, margin: "dense" },
                    }}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">Товары</Typography>
                  <Button
                    startIcon={<AddIcon />}
                    onClick={addItem}
                    disabled={loading}
                  >
                    Добавить товар
                  </Button>
                </Box>

                {formData.items.map((item, index) => (
                  <Box
                    key={index}
                    sx={{
                      mb: 2,
                      p: 2,
                      border: "1px solid #ddd",
                      borderRadius: 1,
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                          <InputLabel>Ресурс</InputLabel>
                          <Select
                            value={item.resourceId}
                            onChange={(e) =>
                              updateItem(index, "resourceId", e.target.value)
                            }
                            label="Ресурс"
                          >
                            {resources.map((resource) => (
                              <MenuItem key={resource.id} value={resource.id}>
                                {resource.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <FormControl fullWidth>
                          <InputLabel>Единица измерения</InputLabel>
                          <Select
                            value={item.unitOfMeasureId}
                            onChange={(e) =>
                              updateItem(
                                index,
                                "unitOfMeasureId",
                                e.target.value
                              )
                            }
                            label="Единица измерения"
                          >
                            {unitsOfMeasure.map((unit) => (
                              <MenuItem key={unit.id} value={unit.id}>
                                {unit.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <TextField
                          label="Количество"
                          type="number"
                          fullWidth
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "quantity",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          inputProps={{ min: 0, step: 0.01 }}
                        />
                      </Grid>
                      <Grid item xs={12} md={2}>
                        <IconButton
                          onClick={() => removeItem(index)}
                          color="error"
                          disabled={loading}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </Box>
                ))}
              </Box>

              {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose} disabled={loading}>
              Отмена
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? "Сохранение..." : "Сохранить"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </LocalizationProvider>
  );
};

export default ShipmentDocumentDialog;
