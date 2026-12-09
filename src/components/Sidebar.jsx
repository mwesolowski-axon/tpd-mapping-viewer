import { isReferenceTable } from '../data/referenceTables'

function TableListIcon({ reference }) {
  if (reference) {
    return (
      <svg
        className="table-icon table-icon-svg"
        viewBox="0 0 16 16"
        width="14"
        height="14"
        aria-hidden="true"
      >
        <path
          d="M4.5 1.5h5.25L13.5 5.25V13.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V2.5a1 1 0 0 1 1-1Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M9.75 1.5V5.25H13.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 8.25h5M5.5 10.5h3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <span className="table-icon table-icon-grid" aria-hidden="true">
      ▤
    </span>
  )
}

function SidebarTableItem({
  table,
  selectedTableId,
  onSelectTable,
  onLinkContextMenu,
}) {
  const reference = isReferenceTable(table)
  return (
    <button
      type="button"
      className={`table-item${reference ? ' table-item-reference' : ''}${
        table.id === selectedTableId ? ' active' : ''
      }`}
      onClick={() => onSelectTable(table.id)}
      onContextMenu={(event) =>
        onLinkContextMenu?.(event, table.id, null, {
          showTableDownload: !reference,
        })
      }
      title={reference ? 'Reference page (no column mapping)' : undefined}
    >
      <TableListIcon reference={reference} />
      <span className="table-name">{table.name}</span>
    </button>
  )
}

function Sidebar({
  tables,
  tablesStatus,
  selectedTableId,
  onSelectTable,
  onSelectHome,
  onLinkContextMenu,
  searchQuery,
  onSearchChange,
}) {
  const query = searchQuery.trim().toLowerCase()
  const filtered = tables.filter((table) => table.name.toLowerCase().includes(query))
  const mappingTables = filtered.filter((table) => !isReferenceTable(table))
  const referenceTables = filtered.filter((table) => isReferenceTable(table))

  return (
    <aside className="sidebar">
      <button type="button" className="sidebar-header" onClick={onSelectHome}>
        <span className="brand-mark" aria-hidden="true">
          ❄
        </span>
        <div>
          <h1 className="app-title">Mapping Explorer</h1>
          <p className="app-subtitle">Snowflake &rarr; V1 / V2 lineage</p>
        </div>
      </button>

      <div className="sidebar-search">
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tables..."
          aria-label="Search tables"
        />
      </div>

      <nav className="table-list" aria-label="Tables">
        <div className="table-list-home">
          <button
            type="button"
            className={`table-item table-item-home${!selectedTableId ? ' active' : ''}`}
            onClick={onSelectHome}
          >
            <span className="table-icon" aria-hidden="true">
              ⌂
            </span>
            <span className="table-name">Introduction</span>
          </button>
        </div>
        {tablesStatus === 'loading' && <p className="empty-hint">Loading tables...</p>}
        {tablesStatus === 'error' && (
          <p className="empty-hint error">Couldn&apos;t load the table list.</p>
        )}
        {tablesStatus === 'success' && filtered.length === 0 && (
          <p className="empty-hint">No tables match &quot;{searchQuery}&quot;.</p>
        )}
        {tablesStatus === 'success' && (
          <>
            {mappingTables.map((table) => (
              <SidebarTableItem
                key={table.id}
                table={table}
                selectedTableId={selectedTableId}
                onSelectTable={onSelectTable}
                onLinkContextMenu={onLinkContextMenu}
              />
            ))}
            {referenceTables.length > 0 ? (
              <>
                <div className="table-list-section-divider" role="presentation">
                  <span className="table-list-section-divider-label">Reference pages</span>
                </div>
                {referenceTables.map((table) => (
                  <SidebarTableItem
                    key={table.id}
                    table={table}
                    selectedTableId={selectedTableId}
                    onSelectTable={onSelectTable}
                    onLinkContextMenu={onLinkContextMenu}
                  />
                ))}
              </>
            ) : null}
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <p>{tables.length} table{tables.length === 1 ? '' : 's'} loaded</p>
      </div>
    </aside>
  )
}

export default Sidebar
