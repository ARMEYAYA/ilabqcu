import { useMemo, useState } from 'react';
import { IconColumns, IconFilter, IconSearch, IconTrash } from './Icons.jsx';

export default function DataTable({
  heading,
  rows,
  columns,
  filters = [],
  searchPlaceholder = 'Search...',
  selectable = false,
  onBulkDelete,
  toolbarActions,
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

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenCols[col.key]),
    [columns, hiddenCols],
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = rows.filter((row) => {
      for (const filter of filters) {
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

      return columns.some((col) => {
        const val = col.accessor ? col.accessor(row) : row[col.key];
        return String(val ?? '').toLowerCase().includes(query);
      });
    });

    if (sortConfig.key) {
      const sortCol = columns.find((c) => c.key === sortConfig.key);
      if (sortCol) {
        result = [...result].sort((a, b) => {
          const valA = sortCol.accessor ? sortCol.accessor(a) : a[sortCol.key];
          const valB = sortCol.accessor ? sortCol.accessor(b) : b[sortCol.key];
          const strA = String(valA ?? '').toLowerCase();
          const strB = String(valB ?? '').toLowerCase();
          if (strA < strB) return sortConfig.direction === 'asc' ? -1 : 1;
          if (strA > strB) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        });
      }
    }

    return result;
  }, [rows, search, filterValues, filters, columns, sortConfig]);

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
          {toolbarActions}
        </div>

        <div className="table-toolbar-right">
          <div className="search-input-wrap">
            <span className="search-icon">
              <IconSearch size={15} />
            </span>
            <input
              type="text"
              className="search-input"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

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
                      onClick={() => setFilterValues({})}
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
                          onChange={(e) =>
                            setFilterValues((prev) => ({ ...prev, [filter.key]: e.target.value }))
                          }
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
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (selectable ? 1 : 0) + (renderRowActions ? 1 : 0)}
                  className="empty-cell"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.id}>
                  {selectable ? (
                    <td className="col-checkbox">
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
                    <td className="col-actions">{renderRowActions(row)}</td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>
          Showing <strong>{filteredRows.length}</strong> of <strong>{rows.length}</strong> records
        </span>
      </div>
    </div>
  );
}
