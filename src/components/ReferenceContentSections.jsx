import JoinDiagram from './JoinDiagram'
import InfoBulletSections from './InfoBulletSections'
import SqlExample from './SqlExample'

function hasSqlExamples(sqlExamples) {
  if (!sqlExamples) return false
  if (sqlExamples.groups?.some((group) => group.items?.length > 0)) return true
  return sqlExamples.items?.length > 0
}

function ReferenceSqlExamples({ sqlExamples }) {
  if (sqlExamples.groups?.length) {
    return (
      <>
        {sqlExamples.groups.map((group) =>
          group.items?.length > 0 ? (
            <div className="reference-content-sql-group" key={group.label}>
              <h4 className="reference-content-sql-sublabel">{group.label}</h4>
              <div className="sql-example-list">
                {group.items.map((item) => (
                  <SqlExample key={item.title} title={item.title} sql={item.sql} />
                ))}
              </div>
            </div>
          ) : null,
        )}
      </>
    )
  }

  return (
    <div className="sql-example-list">
      {sqlExamples.items.map((item) => (
        <SqlExample key={item.title} title={item.title} sql={item.sql} />
      ))}
    </div>
  )
}

function ReferenceContentSections({ sections }) {
  if (!sections?.length) return null

  return (
    <div className="reference-content-sections">
      {sections.map((section) => {
        const summaryParagraphs = Array.isArray(section.summary)
          ? section.summary
          : section.summary
            ? [section.summary]
            : []

        return (
          <article className="reference-content-card" key={section.title}>
            <h2 className="reference-content-card-title">{section.title}</h2>
            {summaryParagraphs.map((paragraph) => (
              <p className="reference-content-card-summary" key={paragraph}>
                {paragraph}
              </p>
            ))}
            <JoinDiagram nodes={section.diagram?.nodes} />
            <InfoBulletSections sections={section.bulletSections} />
            {hasSqlExamples(section.sqlExamples) && (
              <div className="reference-content-sql">
                {section.sqlExamples.title ? (
                  <h3 className="reference-content-sql-title">{section.sqlExamples.title}</h3>
                ) : null}
                <ReferenceSqlExamples sqlExamples={section.sqlExamples} />
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

export default ReferenceContentSections