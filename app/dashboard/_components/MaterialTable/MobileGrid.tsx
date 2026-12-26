import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Collapse,
  IconButton,
  InputAdornment,
  LinearProgress,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material';
import {
  ArrowDownward,
  ArrowUpward,
  ExpandMore,
  MoreVert,
  Refresh,
  Search,
  Sort as SortIcon
} from '@mui/icons-material';
import { MRT_RowData, MRT_SortingState } from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import Result from '@root/app/types/Result';

type Pagination = { pageIndex: number; pageSize: number };

interface MobileRow {
  id: string;
  index: number;
  depth: number;
  original: MRT_RowData;
  getValue: (key: string) => any;
}

interface MobileGridProps {
  dataApi?: ((filters: GridDataBound) => Promise<Result<PaginatedList<MRT_RowData>>>) | undefined;
  data?: PaginatedList<MRT_RowData>;
  dataSet?: MRT_RowData[];
  columns: any[];
  pagination: Pagination;
  setPagination: React.Dispatch<React.SetStateAction<Pagination>>;
  enablePagination?: boolean;
  enableTopToolbar?: boolean;
  enableSorting?: boolean;
  enableRowActions?: boolean;
  getSubRows?: MaterialTableProps['getSubRows'];
  renderRowActions?: MaterialTableProps['renderRowActions'];
  renderRowActionMenuItems?: MaterialTableProps['renderRowActionMenuItems'];
  renderDetailPanel?: MaterialTableProps['renderDetailPanel'];
  renderTopToolbarCustomActions?: MaterialTableProps['renderTopToolbarCustomActions'];
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
  sorting: MRT_SortingState;
  onSortingChange: (sorting: MRT_SortingState) => void;
  onRefresh: () => void;
  isLoading?: boolean;
  isRefetching?: boolean;
  isError?: boolean;
  localization?: any;
}

// accessorKey supports dot paths, same as MRT/TanStack deep accessors
const getByPath = (obj: any, path?: string) =>
  path ? path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj) : undefined;

const buildRows = (
  items: MRT_RowData[],
  getSubRows: MaterialTableProps['getSubRows'],
  depth = 0,
  parentId = ''
): MobileRow[] =>
  items.flatMap((original, index) => {
    const id = parentId ? `${parentId}.${index}` : String(index);
    const row: MobileRow = { id, index, depth, original, getValue: (key) => getByPath(original, key) };
    const children = getSubRows?.(original, index) ?? [];
    return [row, ...buildRows(children, getSubRows, depth + 1, id)];
  });

const matchesQuery = (value: any, query: string) =>
  value != null && typeof value !== 'object' && String(value).toLowerCase().includes(query);

const compareValues = (left: any, right: any) => {
  if (left == null && right == null) return 0;
  if (left == null) return -1;
  if (right == null) return 1;
  if (typeof left === 'number' && typeof right === 'number') return left - right;
  if (left instanceof Date || right instanceof Date) {
    return new Date(left).getTime() - new Date(right).getTime();
  }
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
};

export const MobileGrid: React.FC<MobileGridProps> = ({
  dataApi,
  data,
  dataSet,
  columns,
  pagination,
  setPagination,
  enablePagination = true,
  enableTopToolbar = true,
  enableSorting = true,
  enableRowActions = false,
  getSubRows,
  renderRowActions,
  renderRowActionMenuItems,
  renderDetailPanel,
  renderTopToolbarCustomActions,
  globalFilter,
  onGlobalFilterChange,
  sorting,
  onSortingChange,
  onRefresh,
  isLoading,
  isRefetching,
  isError,
  localization
}) => {
  const theme = useTheme();
  const [searchText, setSearchText] = useState(globalFilter ?? '');
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [menuState, setMenuState] = useState<{ anchorEl: HTMLElement; row: MobileRow } | null>(null);
  const [sortMenuAnchor, setSortMenuAnchor] = useState<HTMLElement | null>(null);

  const loc = {
    search: localization?.search ?? 'Search',
    expand: localization?.expand ?? 'Expand',
    collapse: localization?.collapse ?? 'Collapse',
    rowActions: localization?.rowActions ?? 'Row Actions',
    noRecordsToDisplay: localization?.noRecordsToDisplay ?? 'No records to display',
    rowsPerPage: localization?.rowsPerPage ?? 'Rows per page',
    of: localization?.of ?? 'of',
    clearSort: localization?.clearSort ?? 'Clear sort',
    sort: localization?.sort ?? 'Sort'
  };

  const sortableColumns = useMemo(
    () => columns.filter((col) => !!col.accessorKey && col.enableSorting !== false),
    [columns]
  );

  const activeSort = sorting[0];

  useEffect(() => {
    if (searchText === globalFilter) return;
    const handle = setTimeout(() => onGlobalFilterChange(searchText), 400);
    return () => clearTimeout(handle);
  }, [searchText]);

  useEffect(() => {
    setExpandedRows({});
  }, [data, dataSet, pagination.pageIndex, pagination.pageSize, globalFilter, sorting]);

  const allRows = buildRows(dataApi ? data?.items ?? [] : dataSet ?? [], getSubRows);
  const query = (globalFilter ?? '').trim().toLowerCase();
  let visibleRows =
    dataApi || !query
      ? allRows
      : allRows.filter((row) => columns.some((col) => matchesQuery(row.getValue(col.accessorKey), query)));

  // Client-side sort for local datasets; server lists already arrive sorted
  if (!dataApi && activeSort?.id) {
    const { id, desc } = activeSort;
    visibleRows = [...visibleRows].sort((a, b) => {
      const result = compareValues(a.getValue(id), b.getValue(id));
      return desc ? -result : result;
    });
  }

  const paginateLocally = !dataApi && enablePagination;
  const totalRowCount = dataApi ? data?.totalItems ?? 0 : visibleRows.length;
  const pageStart = pagination.pageIndex * pagination.pageSize;
  const pageRows = paginateLocally ? visibleRows.slice(pageStart, pageStart + pagination.pageSize) : visibleRows;
  const rowsPerPageOptions = Array.from(new Set([5, 10, 20, 50, 100, pagination.pageSize])).sort((a, b) => a - b);

  const table = { getState: () => ({ pagination, globalFilter, sorting }) } as any;
  const isBusy = !!isLoading || !!isRefetching;
  const hasRowActions = enableRowActions && (!!renderRowActions || !!renderRowActionMenuItems);

  const handleSortColumn = (columnId: string) => {
    if (activeSort?.id === columnId) {
      if (!activeSort.desc) {
        onSortingChange([{ id: columnId, desc: true }]);
      } else {
        onSortingChange([]);
      }
    } else {
      onSortingChange([{ id: columnId, desc: false }]);
    }
    setSortMenuAnchor(null);
  };

  const renderCellValue = (col: any, row: MobileRow) => {
    const value = row.getValue(col.accessorKey);
    if (!col.Cell) return value == null || typeof value === 'object' ? null : String(value);
    const CellComponent = col.Cell;
    return (
      <CellComponent
        cell={{ getValue: () => value, row, column: col }}
        row={row}
        column={col}
        renderedCellValue={value}
        table={table}
      />
    );
  };

  const toggleExpanded = (rowId: string) => {
    setExpandedRows((prev) => ({ ...prev, [rowId]: !prev[rowId] }));
  };

  const closeMenu = () => setMenuState(null);

  return (
    <Box sx={{ p: 1 }}>
      {enableTopToolbar && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1.5 }}>
          {renderTopToolbarCustomActions ? (
            renderTopToolbarCustomActions({ table })
          ) : (
            <IconButton aria-label="refresh" onClick={onRefresh}>
              <Refresh />
            </IconButton>
          )}
          <TextField
            size="small"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder={loc.search}
            sx={{ flex: '1 1 180px', minWidth: 0 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                )
              }
            }}
          />
          {enableSorting && sortableColumns.length > 0 && (
            <>
              <Tooltip title={loc.sort}>
                <IconButton
                  aria-label={loc.sort}
                  color={activeSort ? 'primary' : 'default'}
                  onClick={(event) => setSortMenuAnchor(event.currentTarget)}
                >
                  {activeSort?.desc ? <ArrowDownward /> : activeSort ? <ArrowUpward /> : <SortIcon />}
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={sortMenuAnchor}
                open={!!sortMenuAnchor}
                onClose={() => setSortMenuAnchor(null)}
              >
                {sortableColumns.map((col) => {
                  const isActive = activeSort?.id === col.accessorKey;
                  return (
                    <MenuItem
                      key={col.accessorKey}
                      selected={isActive}
                      onClick={() => handleSortColumn(col.accessorKey)}
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        {isActive ? (
                          activeSort.desc ? <ArrowDownward fontSize="small" /> : <ArrowUpward fontSize="small" />
                        ) : (
                          <SortIcon fontSize="small" color="disabled" />
                        )}
                      </ListItemIcon>
                      <ListItemText>{col.header}</ListItemText>
                    </MenuItem>
                  );
                })}
                {activeSort && (
                  <MenuItem
                    onClick={() => {
                      onSortingChange([]);
                      setSortMenuAnchor(null);
                    }}
                  >
                    <ListItemText>{loc.clearSort}</ListItemText>
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
        </Box>
      )}

      {isBusy && <LinearProgress sx={{ mb: 1 }} />}
      {isError && (
        <Alert severity="error" sx={{ mb: 1 }}>
          Error loading data
        </Alert>
      )}

      {!isBusy && pageRows.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
          {loc.noRecordsToDisplay}
        </Typography>
      )}

      {pageRows.map((row) => {
        const expanded = !!expandedRows[row.id];
        return (
          <Paper
            key={row.id}
            variant="outlined"
            sx={{
              p: 1.5,
              mb: 1.5,
              ...(row.depth > 0 && {
                marginInlineStart: row.depth * 2,
                borderInlineStartWidth: 3,
                borderInlineStartColor: 'primary.light'
              })
            }}
          >
            {columns.map((col) => (
              <Box
                key={col.accessorKey ?? col.id ?? col.header}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  py: 0.75,
                  '&:not(:last-of-type)': { borderBottom: `1px dashed ${theme.palette.divider}` }
                }}
              >
                <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0, maxWidth: '45%', fontWeight: 600 }}>
                  {col.header}
                </Typography>
                <Box sx={{ minWidth: 0, textAlign: 'end', overflowWrap: 'anywhere' }}>{renderCellValue(col, row)}</Box>
              </Box>
            ))}

            {(hasRowActions || renderDetailPanel) && (
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 1,
                  pt: 1,
                  mt: 0.5,
                  borderTop: `1px solid ${theme.palette.divider}`
                }}
              >
                {enableRowActions &&
                  renderRowActions?.({ row, cell: undefined, staticRowIndex: row.index, table } as any)}
                {enableRowActions && renderRowActionMenuItems && (
                  <Tooltip title={loc.rowActions}>
                    <IconButton onClick={(event) => setMenuState({ anchorEl: event.currentTarget, row })}>
                      <MoreVert />
                    </IconButton>
                  </Tooltip>
                )}
                {renderDetailPanel && (
                  <Button
                    size="small"
                    onClick={() => toggleExpanded(row.id)}
                    sx={{ marginInlineStart: 'auto' }}
                    endIcon={
                      <ExpandMore
                        sx={{
                          transform: expanded ? 'rotate(180deg)' : 'none',
                          transition: theme.transitions.create('transform')
                        }}
                      />
                    }
                  >
                    {expanded ? loc.collapse : loc.expand}
                  </Button>
                )}
              </Box>
            )}

            {renderDetailPanel && (
              <Collapse in={expanded} unmountOnExit>
                <Box sx={{ pt: 1.5, overflowX: 'auto' }}>{renderDetailPanel({ row, table } as any)}</Box>
              </Collapse>
            )}
          </Paper>
        );
      })}

      <Menu anchorEl={menuState?.anchorEl} open={!!menuState} onClose={closeMenu}>
        {menuState &&
          renderRowActionMenuItems?.({
            closeMenu,
            row: menuState.row,
            staticRowIndex: menuState.row.index,
            table
          } as any)}
      </Menu>

      {enablePagination && (
        <TablePagination
          component="div"
          count={totalRowCount}
          page={pagination.pageIndex}
          rowsPerPage={pagination.pageSize}
          rowsPerPageOptions={rowsPerPageOptions}
          labelRowsPerPage={loc.rowsPerPage}
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${loc.of} ${count}`}
          onPageChange={(_event, newPage) => {
            setPagination((prev) => ({ ...prev, pageIndex: newPage }));
          }}
          onRowsPerPageChange={(event) => {
            setPagination({ pageIndex: 0, pageSize: parseInt(event.target.value, 10) });
          }}
          sx={{
            '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'center', px: 0 },
            '& .MuiTablePagination-spacer': { display: 'none' }
          }}
        />
      )}
    </Box>
  );
};
