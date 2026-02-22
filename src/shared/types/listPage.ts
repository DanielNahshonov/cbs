/**
 * Shared types for ListPageTemplate, FiltersPanel, and DataTable.
 */
import type { ReactNode } from 'react';

export interface FilterField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number';
  options?: { label: string; value: string }[];
}

export type SortDirection = 'asc' | 'desc';

export interface ColumnDef<T> {
  id: string;
  header: string;
  accessorKey: keyof T | string;
  sortable?: boolean;
  numeric?: boolean;
  render?: (row: T) => ReactNode;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface SortState {
  sortBy: string;
  sortDir: SortDirection;
}

export type FilterValues = Record<string, string | number | undefined>;

export interface ListQueryParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: SortDirection;
  filters?: FilterValues;
}
