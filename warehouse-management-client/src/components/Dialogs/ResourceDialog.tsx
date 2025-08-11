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
import { resourcesApi } from "../../services/api";
import { Resource } from "../../types";

interface ResourceDialogProps {
  open: boolean;
  resource: Resource | null;
  onClose: () => void;
  onSave: () => void;
}

const ResourceDialog: React.FC<ResourceDialogProps> = ({
  open,
  resource,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resource) {
      setFormData({
        name: resource.name,
        isActive: resource.isActive,
      });
    } else {
      setFormData({
        name: "",
        isActive: true,
      });
    }
    setError(null);
  }, [resource, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (resource) {
        await resourcesApi.update(resource.id, formData);
      } else {
        await resourcesApi.create(formData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data?.message || "Ошибка сохранения ресурса");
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
          {resource ? "Редактировать ресурс" : "Создать ресурс"}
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

export default ResourceDialog;
