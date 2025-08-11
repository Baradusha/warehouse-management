export interface Resource {
  id: number;
  name: string;
  isActive: boolean;
}

export interface UnitOfMeasure {
  id: number;
  name: string;
  isActive: boolean;
}

export interface Client {
  id: number;
  name: string;
  address: string;
  isActive: boolean;
}

export interface Balance {
  id: number;
  resourceId: number;
  resourceName: string;
  unitOfMeasureId: number;
  unitOfMeasureName: string;
  quantity: number;
}

export interface ReceiptItem {
  id: number;
  resourceId: number;
  resourceName: string;
  unitOfMeasureId: number;
  unitOfMeasureName: string;
  quantity: number;
}

export interface ReceiptDocument {
  id: number;
  number: string;
  date: string;
  items: ReceiptItem[];
}

export interface ShipmentItem {
  id: number;
  resourceId: number;
  resourceName: string;
  unitOfMeasureId: number;
  unitOfMeasureName: string;
  quantity: number;
}

export interface ShipmentDocument {
  id: number;
  number: string;
  clientId: number;
  clientName: string;
  date: string;
  isSigned: boolean;
  items: ShipmentItem[];
}

export interface FilterOptions {
  resources?: number[];
  unitsOfMeasure?: number[];
  documentNumbers?: string[];
  dateFrom?: string;
  dateTo?: string;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}
