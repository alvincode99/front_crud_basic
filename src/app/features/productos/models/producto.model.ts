import { PageResponse } from '../../../core/models/page-response.model';

export interface ProductoRequest {
  sku: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  activo: boolean;
}

export interface ProductoResponse {
  id: number;
  sku: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  activo: boolean;
}

export interface ListarProductosParams {
  page: number;
  size: number;
  nombre?: string;
  sort?: string;
}

export interface SpringPageRaw<T> {
  content: T[];
  number?: number;
  page?: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export function normalizePageResponse<T>(
  value: SpringPageRaw<T>
): PageResponse<T> {
  return {
    content: value.content,
    page: value.page ?? value.number ?? 0,
    size: value.size,
    totalElements: value.totalElements,
    totalPages: value.totalPages
  };
}
