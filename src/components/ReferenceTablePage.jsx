import ReferenceRoutingSections from './ReferenceRoutingSections'
import ReferenceContentSections from './ReferenceContentSections'
import { TABLE_INFO } from '../data/tableInfo'

function ReferenceTablePage({ table }) {
  const info = TABLE_INFO[table?.id]
  if (!info) {
    return (
      <main className="reference-page">
        <p className="reference-page-empty">No reference content for {table?.name ?? table?.id}.</p>
      </main>
    )
  }

  const summaryParagraphs = Array.isArray(info.summary)
    ? info.summary
    : info.summary
      ? [info.summary]
      : []

  const displayTitle = info.title ?? table?.name ?? table?.id
  const v1View = info.v1View ?? `dw.${table?.name ?? table?.id}`
  const snowflakeTable = info.snowflakeTable ?? table?.id

  return (
    <main className="reference-page">
      <div className="reference-page-inner">
        <header className="reference-hero">
          <div className="reference-hero-accent" aria-hidden="true" />
          <div className="reference-hero-content">
            <p className="reference-hero-eyebrow">
              {info.referenceEyebrow ?? 'Reference · Data warehouse'}
            </p>
            <h1 className="reference-hero-title">{displayTitle}</h1>
            {info.pageLead ? <p className="reference-hero-lead">{info.pageLead}</p> : null}
            <p className="reference-hero-meta">
              V1 <code className="reference-inline-code">{v1View}</code>
              <span className="reference-hero-meta-sep" aria-hidden="true">
                ·
              </span>
              Snowflake <code className="reference-inline-code">{snowflakeTable}</code>
            </p>
          </div>
        </header>

        {summaryParagraphs.length > 0 && (
          <section className="reference-summary-card" aria-label="Overview">
            {summaryParagraphs.map((paragraph) => (
              <p className="reference-summary-text" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </section>
        )}

        <ReferenceContentSections sections={info.contentSections} />

        <ReferenceRoutingSections sections={info.bulletSections} />

        {info.notes?.map((note) => (
          <aside className="reference-callout" key={note}>
            <p className="reference-callout-text">{note}</p>
          </aside>
        ))}
      </div>
    </main>
  )
}

export default ReferenceTablePage