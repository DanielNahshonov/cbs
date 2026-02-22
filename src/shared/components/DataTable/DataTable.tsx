import type { ColumnDef } from '../../types/listPage';
import type { SortDirection } from '../../types/listPage';
import styles from './DataTable.module.css';

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  pagination?: PaginationProps;
  onPageChange?: (page: number, pageSize: number) => void;
  sortBy?: string;
  sortDir?: SortDirection;
  onSortChange?: (sortBy: string, sortDir: SortDirection) => void;
  onRowClick?: (row: T) => void;
  getRowId?: (row: T) => string;
}

function getValue<T>(row: T, accessorKey: keyof T | string): unknown {
  const key = accessorKey as keyof T;
  return row[key];
}

export function DataTable<T>({
  columns,
  data,
  loading = false,
  pagination,
  onPageChange,
  sortBy,
  sortDir,
  onSortChange,
  onRowClick,
  getRowId,
}: DataTableProps<T>) {
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;
  const from = pagination
    ? (pagination.page - 1) * pagination.pageSize + 1
    : 0;
  const to = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.total)
    : data.length;

  const handleSort = (colId: string) => {
    if (!onSortChange || !columns.find((c) => c.id === colId)?.sortable) return;
    const nextDir: SortDirection =
      sortBy === colId && sortDir === 'asc' ? 'desc' : 'asc';
    onSortChange(colId, nextDir);
  };

  return (
    <div className={styles.wrapper}>
      {loading && (
        <div className={styles.skeleton} aria-hidden>
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} />
        </div>
      )}
      {!loading && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.id}
                      className={`${styles.th} ${col.numeric ? styles.numeric : ''}`}
                    >
                      <button
                        type="button"
                        className={col.sortable ? styles.sortBtn : styles.thText}
                        onClick={() => col.sortable && handleSort(col.id)}
                        disabled={!col.sortable}
                      >
                        {col.header}
                        {col.sortable && sortBy === col.id && (
                          <span className={styles.sortIcon} aria-hidden>
                            {sortDir === 'asc' ? ' ↑' : ' ↓'}
                          </span>
                        )}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, idx) => (
                  <tr
                    key={getRowId ? getRowId(row) : idx}
                    className={onRowClick ? styles.clickableRow : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    role={onRowClick ? 'button' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                  >
                    {columns.map((col) => (
                      <td
                        key={col.id}
                        className={`${styles.td} ${col.numeric ? styles.numeric : ''}`}
                      >
                        {col.render
                          ? col.render(row)
                          : String(getValue(row, col.accessorKey) ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && pagination.total > 0 && (
            <div className={styles.pagination}>
              <span className={styles.paginationSummary}>
                {from}–{to} of {pagination.total}
              </span>
              <div className={styles.paginationButtons}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    onPageChange?.(pagination.page - 1, pagination.pageSize)
                  }
                  aria-label="Previous page"
                >
                  ←
                </button>
                <span className={styles.pageInfo}>
                  {pagination.page} / {totalPages}
                </span>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={pagination.page >= totalPages}
                  onClick={() =>
                    onPageChange?.(pagination.page + 1, pagination.pageSize)
                  }
                  aria-label="Next page"
                >
                  →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
