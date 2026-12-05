import { useMemo, useState } from 'react';
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconColumns,
  IconFilter,
  IconSearch,
  IconTrash,
} from './Icons.jsx';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  if (start > 2) pages.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis-end');
  pages.push(totalPages);
  return pages;
}

export default function DataTable({
  heading,
  rows,
  columns,
  filters = [],
  inlineFilters = [],
  searchPlaceholder = 'Search...',
  searchKeys,
  selectable = false,
  onBulkDelete,
  toolbarActions,
  toolbarSearchLeft = false,
  showColumnToggle = true,
  showSortIndicators = false,
  paginated = false,
  pageSizeOptions = [10, 25, 50],
  onRowClick,
  renderRowActions,
  emptyText = 'No records found',
}) {
  const [search, setSearch] = useState('');
  const [filterValues, setFilterValues] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [hiddenCols, setHiddenCols] = useState(() =>
    columns.reduce((acc, col) => {
      if (col.defaultHidden) {
        acc[col.key] = true;
      }
      return acc;
    }, {}),
  );
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [selectedIds, setSelectedIds] = useState([]);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0] ?? 10);
  const [currentPage, setCurrentPage] = useState(1);

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenCols[col.key]),
    [columns, hiddenCols],
  );

  const allFilters = useMemo(() => [...filters, ...inlineFilters], [filters, inlineFilters]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const searchableCols = searchKeys
      ? columns.filter((col) => searchKeys.includes(col.key))
      : columns;

    let result = rows.filter((row) => {
      for (const filter of allFilters) {
        const activeVal = filterValues[filter.key];
        if (activeVal !== undefined && activeVal !== '' && activeVal !== 'all') {
          if (!filter.match(row, activeVal)) {
            return false;
          }
        }
      }

      if (!query) {
        return true;
      }

      return searchableCols.some((col) => {
        const val = col.accessor ? col.accessor(row) : row[col.key];
        return String(val ?? '').toLowerCase().includes(query);
      });
    });

    if (sortConfig.key) {
      const sortCol = columns.find((c) => c.key === sortConfig.key);
      if (sortCol) {
        result = [...result].sort((a, b) => {
          const valA = sortCol.sortValue
            ? sortCol.sortValue(a)
            : sortCol.accessor
              ? sortCol.accessor(a)
              : a[sortCol.key];
          const valB = sortCol.sortValue
            ? sortCol.sortValue(b)
            : sortCol.accessor
              ? sortCol.accessor(b)
              : b[sortCol.key];
          if (typeof valA === 'number' && typeof valB === 'number') {
            return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
          }
          const strA = String(valA ?? '').toLowerCase();
          const strB = String(valB ?? '').toLowerCase();
          if (strA < strB) return sortConfig.direction === 'asc' ? -1 : 1;
          if (strA > strB) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        });
      }
    }

    return result;
  }, [rows, search, searchKeys, filterValues, allFilters, columns, sortConfig]);

  const totalPages = paginated ? Math.max(1, Math.ceil(filteredRows.length / pageSize)) : 1;
  const safePage = Math.min(currentPage, totalPages);

  const displayedRows = useMemo(() => {
    if (!paginated) {
      return filteredRows;
    }
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, paginated, safePage, pageSize]);

  const activeFilterCount = Object.values(filterValues).filter((v) => v && v !== 'all').length;

  function toggleSort(key) {
    setSortConfig((prev) => {
      if (prev.key !== key) {
        return { key, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { key, direction: 'desc' };
      }
      return { key: null, direction: 'asc' };
    });
    if (paginated) {
      setCurrentPage(1);
    }
  }

  function toggleSelectAll() {
    if (selectedIds.length === filteredRows.length && filteredRows.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRows.map((r) => r.id));
    }
  }

  function toggleSelectRow(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function handleBulkDelete() {
    if (!onBulkDelete || selectedIds.length === 0) {
      return;
    }
    onBulkDelete(selectedIds);
    setSelectedIds([]);
  }

  const searchBox = (
    <div className="search-input-wrap">
      <span className="search-icon">
        <IconSearch size={15} />
      </span>
      <input
        type="text"
        className="search-input"
        placeholder={searchPlaceholder}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
      />
    </div>
  );

  const inlineFilterControls = inlineFilters.map((filter) => (
    <select
      key={filter.key}
      className="toolbar-select"
      aria-label={filter.label}
      value={filterValues[filter.key] ?? 'all'}
      onChange={(e) => {
        setFilterValues((prev) => ({ ...prev, [filter.key]: e.target.value }));
        setCurrentPage(1);
      }}
    >
      <option value="all">{filter.allLabel ?? `All ${filter.label}`}</option>
      {filter.options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  ));

  return (
    <div className="card table-card">
      <div className="table-toolbar">
        <div className="table-toolbar-left">
          {heading ? <h2 className="table-heading">{heading}</h2> : null}
          {selectable && selectedIds.length > 0 && onBulkDelete ? (
            <button type="button" className="btn btn-danger btn-sm" onClick={handleBulkDelete}>
              <IconTrash size={14} /> Delete selected ({selectedIds.length})
            </button>
          ) : null}
          {toolbarSearchLeft ? (
            <>
              {searchBox}
              {inlineFilterControls}
            </>
          ) : (
            toolbarActions
          )}
        </div>

        <div className="table-toolbar-right">
          {!toolbarSearchLeft ? (
            <>
              {searchBox}
              {inlineFilterControls}
            </>
          ) : null}

          {filters.length > 0 ? (
            <div className="dropdown-anchor">
              <button
                type="button"
                className={`btn btn-outline btn-sm ${activeFilterCount > 0 ? 'btn-active-filter' : ''}`}
                onClick={() => {
                  setShowFilters((v) => !v);
                  setShowColumns(false);
                }}
              >
                <IconFilter size={14} />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </button>
              {showFilters ? (
                <div className="popover-panel">
                  <div className="popover-header">
                    <span>Filters</span>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => {
                        setFilterValues({});
                        setCurrentPage(1);
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <div className="popover-body">
                    {filters.map((filter) => (
                      <label key={filter.key} className="form-field">
                        <span className="form-label">{filter.label}</span>
                        <select
                          className="form-control"
                          value={filterValues[filter.key] ?? 'all'}
                          onChange={(e) => {
                            setFilterValues((prev) => ({ ...prev, [filter.key]: e.target.value }));
                            setCurrentPage(1);
                          }}
                        >
                          <option value="all">All</option>
                          {filter.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {showColumnToggle ? (
            <div className="dropdown-anchor">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setShowColumns((v) => !v);
                  setShowFilters(false);
                }}
                title="Toggle columns"
              >
                <IconColumns size={14} />
              </button>
              {showColumns ? (
                <div className="popover-panel popover-narrow">
                  <div className="popover-header">
                    <span>Columns</span>
                  </div>
                  <div className="popover-body">
                    {columns.map((col) => (
                      <label key={col.key} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={!hiddenCols[col.key]}
                          onChange={() =>
                            setHiddenCols((prev) => ({ ...prev, [col.key]: !prev[col.key] }))
                          }
                        />
                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {toolbarSearchLeft ? toolbarActions : null}
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {selectable ? (
                <th className="col-checkbox">
                  <input
                    type="checkbox"
                    checked={filteredRows.length > 0 && selectedIds.length === filteredRows.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all rows"
                  />
                </th>
              ) : null}
              {visibleColumns.map((col) => (
                <th key={col.key}>
                  {col.sortable !== false ? (
                    <button type="button" className="sort-btn" onClick={() => toggleSort(col.key)}>
                      <span>{col.label}</span>
                      {sortConfig.key === col.key ? (
                        <span className="sort-arrow">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                      ) : showSortIndicators ? (
                        <span className="sort-idle" aria-hidden="true">↕</span>
                      ) : null}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
              {renderRowActions ? <th className="col-actions">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {displayedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (selectable ? 1 : 0) + (renderRowActions ? 1 : 0)}
                  className="empty-cell"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              displayedRows.map((row) => (
                <tr
                  key={row.id}
                  className={onRowClick ? 'table-row-clickable' : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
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
                  tabIndex={onRowClick ? 0 : undefined}
                >
                  {selectable ? (
                    <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleSelectRow(row.id)}
                        aria-label={`Select row ${row.id}`}
                      />
                    </td>
                  ) : null}
                  {visibleColumns.map((col) => {
                    const value = col.accessor ? col.accessor(row) : row[col.key];
                    return (
                      <td key={col.key}>
                        {col.render ? col.render(value, row) : (value ?? '—')}
                      </td>
                    );
                  })}
                  {renderRowActions ? (
                    <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                      {renderRowActions(row)}
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {paginated ? (
        <div className="table-footer table-pagination-footer">
          <div className="pagination-meta">
            <span>Rows per page</span>
            <select
              className="pagination-select"
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <span>
              of <strong>{filteredRows.length}</strong> rows
            </span>
          </div>

          <div className="pagination-controls" aria-label="Pagination">
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage(1)}
              disabled={safePage === 1}
              aria-label="First page"
              title="First page"
            >
              <IconChevronsLeft size={14} />
            </button>
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Previous page"
              title="Previous page"
            >
              <IconChevronLeft size={14} />
            </button>

            {getPageNumbers(safePage, totalPages).map((item, idx) =>
              typeof item === 'number' ? (
                <button
                  key={item}
                  type="button"
                  className={`page-btn ${item === safePage ? 'active' : ''}`}
                  onClick={() => setCurrentPage(item)}
                  aria-current={item === safePage ? 'page' : undefined}
                >
                  {item}
                </button>
              ) : (
                <span key={`${item}-${idx}`} className="page-ellipsis">
                  ...
                </span>
              ),
            )}

            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Next page"
              title="Next page"
            >
              <IconChevronRight size={14} />
            </button>
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage(totalPages)}
              disabled={safePage === totalPages}
              aria-label="Last page"
              title="Last page"
            >
              <IconChevronsRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div className="table-footer">
          <span>
            Showing <strong>{filteredRows.length}</strong> of <strong>{rows.length}</strong> records
          </span>
        </div>
      )}
    </div>
  );
}
