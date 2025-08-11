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
import { unitsOfMeasureApi } from "../../services/api";
import { UnitOfMeasure } from "../../types";

interface UnitOfMeasureDialogProps {
  open: boolean;
  unit: UnitOfMeasure | null;
  onClose: () => void;
  onSave: () => void;
}

const UnitOfMeasureDialog: React.FC<UnitOfMeasureDialogProps> = ({
  open,
  unit,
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
    if (unit) {
      setFormData({
        name: unit.name,
        isActive: unit.isActive,
      });
    } else {
      setFormData({
        name: "",
        isActive: true,
      });
    }
    setError(null);
  }, [unit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (unit) {
        await unitsOfMeasureApi.update(unit.id, formData);
      } else {
        await unitsOfMeasureApi.create(formData);
      }
      onSave();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Ошибка сохранения единицы измерения"
      );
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
          {unit
            ? "Редактировать единицу измерения"
            : "Создать единицу измерения"}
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
              label="Активна"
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

export default UnitOfMeasureDialog;
