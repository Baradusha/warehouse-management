import axios from "axios";
import {
  Resource,
  UnitOfMeasure,
  Client,
  Balance,
  ReceiptDocument,
  ShipmentDocument,
  FilterOptions,
} from "../types";

const API_BASE_URL = "https://localhost:7127/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Resources API
export const resourcesApi = {
  getAll: () => api.get<Resource[]>("/resources"),
  getById: (id: number) => api.get<Resource>(`/resources/${id}`),
  create: (resource: Omit<Resource, "id">) =>
    api.post<Resource>("/resources", resource),
  update: (id: number, resource: Partial<Resource>) =>
    api.put<Resource>(`/resources/${id}`, resource),
  delete: (id: number) => api.delete(`/resources/${id}`),
};

// Units of Measure API
export const unitsOfMeasureApi = {
  getAll: () => api.get<UnitOfMeasure[]>("/unitsofmeasure"),
  getById: (id: number) => api.get<UnitOfMeasure>(`/unitsofmeasure/${id}`),
  create: (unit: Omit<UnitOfMeasure, "id">) =>
    api.post<UnitOfMeasure>("/unitsofmeasure", unit),
  update: (id: number, unit: Partial<UnitOfMeasure>) =>
    api.put<UnitOfMeasure>(`/unitsofmeasure/${id}`, unit),
  delete: (id: number) => api.delete(`/unitsofmeasure/${id}`),
};

// Clients API
export const clientsApi = {
  getAll: () => api.get<Client[]>("/clients"),
  getById: (id: number) => api.get<Client>(`/clients/${id}`),
  create: (client: Omit<Client, "id">) => api.post<Client>("/clients", client),
  update: (id: number, client: Partial<Client>) =>
    api.put<Client>(`/clients/${id}`, client),
  delete: (id: number) => api.delete(`/clients/${id}`),
};

// Balances API
export const balancesApi = {
  getAll: (filters?: FilterOptions) => {
    const params = new URLSearchParams();
    if (filters?.resources) {
      filters.resources.forEach((id) =>
        params.append("resourceIds", id.toString())
      );
    }
    if (filters?.unitsOfMeasure) {
      filters.unitsOfMeasure.forEach((id) =>
        params.append("unitOfMeasureIds", id.toString())
      );
    }
    return api.get<Balance[]>(`/balances?${params.toString()}`);
  },
};

// Receipt Documents API
export const receiptDocumentsApi = {
  getAll: (filters?: FilterOptions) => {
    const params = new URLSearchParams();
    if (filters?.resources) {
      filters.resources.forEach((id) =>
        params.append("resourceIds", id.toString())
      );
    }
    if (filters?.unitsOfMeasure) {
      filters.unitsOfMeasure.forEach((id) =>
        params.append("unitOfMeasureIds", id.toString())
      );
    }
    if (filters?.documentNumbers) {
      filters.documentNumbers.forEach((number) =>
        params.append("documentNumbers", number)
      );
    }
    if (filters?.dateFrom) {
      params.append("dateFrom", filters.dateFrom);
    }
    if (filters?.dateTo) {
      params.append("dateTo", filters.dateTo);
    }
    return api.get<ReceiptDocument[]>(`/receiptdocuments?${params.toString()}`);
  },
  getById: (id: number) => api.get<ReceiptDocument>(`/receiptdocuments/${id}`),
  create: (document: Omit<ReceiptDocument, "id">) =>
    api.post<ReceiptDocument>("/receiptdocuments", document),
  update: (id: number, document: Partial<ReceiptDocument>) =>
    api.put<ReceiptDocument>(`/receiptdocuments/${id}`, document),
  delete: (id: number) => api.delete(`/receiptdocuments/${id}`),
};

// Shipment Documents API
export const shipmentDocumentsApi = {
  getAll: (filters?: FilterOptions) => {
    const params = new URLSearchParams();
    if (filters?.resources) {
      filters.resources.forEach((id) =>
        params.append("resourceIds", id.toString())
      );
    }
    if (filters?.unitsOfMeasure) {
      filters.unitsOfMeasure.forEach((id) =>
        params.append("unitOfMeasureIds", id.toString())
      );
    }
    if (filters?.documentNumbers) {
      filters.documentNumbers.forEach((number) =>
        params.append("documentNumbers", number)
      );
    }
    if (filters?.dateFrom) {
      params.append("dateFrom", filters.dateFrom);
    }
    if (filters?.dateTo) {
      params.append("dateTo", filters.dateTo);
    }
    return api.get<ShipmentDocument[]>(
      `/shipmentdocuments?${params.toString()}`
    );
  },
  getById: (id: number) =>
    api.get<ShipmentDocument>(`/shipmentdocuments/${id}`),
  create: (document: Omit<ShipmentDocument, "id">) =>
    api.post<ShipmentDocument>("/shipmentdocuments", document),
  update: (id: number, document: Partial<ShipmentDocument>) =>
    api.put<ShipmentDocument>(`/shipmentdocuments/${id}`, document),
  delete: (id: number) => api.delete(`/shipmentdocuments/${id}`),
  sign: (id: number) => api.post(`/shipmentdocuments/${id}/sign`),
  revoke: (id: number) => api.post(`/shipmentdocuments/${id}/revoke`),
};

export default api;
