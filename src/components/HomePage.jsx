const START_HERE = [
  {
    id: 'AXON_INCIDENTS',
    blurb: 'Incident fields, and how the incident number is reached in V2.',
  },
  {
    id: 'AXON_PERSONS',
    blurb: 'Person fields, friendly ids, and canonical persons.',
  },
  {
    id: 'AXON_ARRESTS',
    blurb: 'Arrest numbers, times, and the Arizona time-zone columns.',
  },
  {
    id: 'AXON_REPORTS',
    blurb: 'How a report type routes to a Records view.',
  },
  {
    id: 'DWFORMS',
    blurb: 'ReportNumber prefix and infix rules for picking a form.',
  },
]

function HomePage({ tables, tablesStatus, onSelectTable }) {
  const byId = new Map(tables.map((table) => [table.id, table]))
  const starters = START_HERE.filter((item) => byId.has(item.id))
  const mappingCount = tables.filter((table) => table.kind !== 'reference').length
  const referenceCount = tables.length - mappingCount

  return (
    <main className="reference-page home-page">
      <div className="reference-page-inner">
        <header className="reference-hero">
          <div className="reference-hero-accent" aria-hidden="true" />
          <div className="reference-hero-content">
            <p className="reference-hero-eyebrow">Tucson PD · Data store migration</p>
            <h1 className="reference-hero-title">Mapping Explorer</h1>
            <p className="reference-hero-lead">
              Where each Snowflake column from Data Store V1 lives in Data Store V2.
            </p>
          </div>
        </header>

        <section className="reference-summary-card" aria-label="About this site">
          <p className="reference-summary-text">
            Reporting today reads V1 <code className="reference-inline-code">axon.*</code> views
            that were copied into Snowflake. V2 keeps the same incident, person, arrest, and
            citation information, organized as <code className="reference-inline-code">Records.*</code>{' '}
            views. This site is the column-by-column map between the two.
          </p>
          <p className="reference-summary-text">
            V1 uses one view per subject, so <code className="reference-inline-code">axon.Persons</code>{' '}
            covers every report type. V2 splits that into one view set per form, such as{' '}
            <code className="reference-inline-code">Records.IncidentReport_EntPerson</code> and{' '}
            <code className="reference-inline-code">Records.Form4C_EntPerson</code>. Notes on each
            column call out time zones, missing fields, and the joins V2 uses instead of a shared id.
          </p>
          <p className="reference-summary-text">
            V1 also keeps much of each record as a JSON document in a <code className="reference-inline-code">RawData</code>{' '}
            column, which has to be extracted. V2 flattens those fields into typed columns on the
            relevant views, and the raw document is not exposed.
          </p>
        </section>

        <section className="reference-content-card" aria-labelledby="home-how-heading">
          <h2 className="reference-content-card-title" id="home-how-heading">
            How to use it
          </h2>
          <ul className="home-steps">
            <li>Choose a Snowflake table in the sidebar. Reference pages are grouped at the bottom.</li>
            <li>
              Each column shows the V1 source, the Snowflake column with an example value, and the V2
              view and column.
            </li>
            <li>Hover the Snowflake node for notes. Click a column in the list to jump to it.</li>
            <li>Use the search bar at the top to find a column across every table.</li>
            <li>Right-click a table or column to copy a link you can share.</li>
          </ul>
        </section>

        <section className="reference-content-card" aria-labelledby="home-start-heading">
          <h2 className="reference-content-card-title" id="home-start-heading">
            Start here
          </h2>
          {tablesStatus === 'loading' && (
            <p className="reference-content-card-summary">Loading the table list…</p>
          )}
          {tablesStatus === 'error' && (
            <p className="reference-content-card-summary">
              The table list did not load. Refresh the page and try again.
            </p>
          )}
          {tablesStatus === 'success' && (
            <>
              <p className="reference-content-card-summary">
                {mappingCount} mapping table{mappingCount === 1 ? '' : 's'} and {referenceCount}{' '}
                reference page{referenceCount === 1 ? '' : 's'}. Pick one below, or any table in the
                sidebar.
              </p>
              <div className="home-start-grid">
                {starters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="home-start-card"
                    onClick={() => onSelectTable(item.id)}
                  >
                    <span className="home-start-card-title">{item.id}</span>
                    <span className="home-start-card-blurb">{item.blurb}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default HomePage
