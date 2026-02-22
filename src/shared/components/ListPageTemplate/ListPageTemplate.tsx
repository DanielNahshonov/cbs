import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import type { ColumnDef } from '../../types/listPage';
import type { FilterField, SortDirection } from '../../types/listPage';
import type { FilterValues } from '../../types/listPage';
import { PermissionGuard } from '../PermissionGuard';
import { FiltersPanel } from '../FiltersPanel';
import { DataTable } from '../DataTable';
import { EmptyState } from '../EmptyState';
import styles from './ListPageTemplate.module.css';

export interface ListPageTemplateProps<T> {
  title: string;
  permission?: string;
  filtersSchema?: FilterField[];
  columns: ColumnDef<T>[];
  queryKey: string[];
  queryFn: (params: {
    page: number;
    pageSize: number;
    sortBy?: string;
    sortDir?: SortDirection;
    filters?: FilterValues;
  }) => Promise<{ data: T[]; total: number }>;
  onExport?: () => void;
  toolbarActions?: ReactNode;
  onRowClick?: (row: T) => void;
  getRowId?: (row: T) => string;
  defaultPageSize?: number;
}

export function ListPageTemplate<T>({
  title,
  permission,
  filtersSchema = [],
  columns,
  queryKey: baseQueryKey,
  queryFn,
  onExport,
  toolbarActions,
  onRowClick,
  getRowId,
  defaultPageSize = 20,
}: ListPageTemplateProps<T>) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortBy, setSortBy] = useState<string>(columns[0]?.id ?? '');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [filters, setFilters] = useState<FilterValues>({});

  const queryKey = [
    ...baseQueryKey,
    page,
    pageSize,
    sortBy,
    sortDir,
    JSON.stringify(filters),
  ];

  const { data, isLoading, isError, error } = useQuery({
    queryKey,
    queryFn: () =>
      queryFn({
        page,
        pageSize,
        sortBy: sortBy || undefined,
        sortDir,
        filters: Object.keys(filters).length ? filters : undefined,
      }),
  });

  const handleFilterSubmit = useCallback((values: FilterValues) => {
    setFilters(values);
    setPage(1);
  }, []);

  const handleFilterReset = useCallback(() => {
    setFilters({});
    setPage(1);
  }, []);

  const handlePageChange = useCallback((newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  }, []);

  const handleSortChange = useCallback((newSortBy: string, newSortDir: SortDirection) => {
    setSortBy(newSortBy);
    setSortDir(newSortDir);
    setPage(1);
  }, []);

  const content = (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.toolbar}>
          {onExport && (
            <button
              type="button"
              className={styles.exportBtn}
              onClick={onExport}
              aria-label={t('common.export')}
            >
              {t('common.export')}
            </button>
          )}
          {toolbarActions}
        </div>
      </div>

      {filtersSchema.length > 0 && (
        <FiltersPanel
          schema={filtersSchema}
          onSubmit={handleFilterSubmit}
          onReset={handleFilterReset}
        />
      )}

      {isError && (
        <div className={styles.error} role="alert">
          {error instanceof Error ? error.message : 'An error occurred'}
        </div>
      )}

      {!isError && data && data.data.length === 0 && !isLoading && (
        <EmptyState />
      )}

      {!isError && data && data.data.length > 0 && (
        <DataTable<T>
          columns={columns}
          data={data.data}
          loading={isLoading && data == null}
          pagination={{
            page,
            pageSize,
            total: data.total,
          }}
          onPageChange={handlePageChange}
          sortBy={sortBy}
          sortDir={sortDir}
          onSortChange={handleSortChange}
          onRowClick={onRowClick}
          getRowId={getRowId}
        />
      )}

      {!isError && isLoading && data == null && (
        <DataTable<T>
          columns={columns}
          data={[]}
          loading
        />
      )}
    </div>
  );

  if (permission) {
    return (
      <PermissionGuard permission={permission}>
        {content}
      </PermissionGuard>
    );
  }

  return content;
}
