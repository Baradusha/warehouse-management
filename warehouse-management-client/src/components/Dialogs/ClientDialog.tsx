import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Box,
} from "@mui/material";
import { clientsApi } from "../../services/api";
import { Client } from "../../types";

interface ClientDialogProps {
  open: boolean;
  client: Client | null;
  onClose: () => void;
  onSave: () => void;
}

const ClientDialog: React.FC<ClientDialogProps> = ({
  open,
  client,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name,
        address: client.address,
        isActive: client.isActive,
      });
    } else {
      setFormData({
        name: "",
        address: "",
        isActive: true,
      });
    }
    setError(null);
  }, [client, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (client) {
        await clientsApi.update(client.id, formData);
      } else {
        await clientsApi.create(formData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data?.message || "Ошибка сохранения клиента");
    } finally {
      setLoading(false);
    }
  };

  const handleChange =
    (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        field === "isActive" ? event.target.checked : event.target.value;
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {client ? "Редактировать клиента" : "Создать клиента"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              autoFocus
              margin="dense"
              label="Наименование"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleChange("name")}
              required
              disabled={loading}
            />
            <TextField
              margin="dense"
              label="Адрес"
              fullWidth
              variant="outlined"
              value={formData.address}
              onChange={handleChange("address")}
              required
              disabled={loading}
              multiline
              rows={3}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={handleChange("isActive")}
                  disabled={loading}
                />
              }
              label="Активен"
              sx={{ mt: 2 }}
            />
            {error && <Box sx={{ mt: 2, color: "error.main" }}>{error}</Box>}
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
  );
};

export default ClientDialog;
