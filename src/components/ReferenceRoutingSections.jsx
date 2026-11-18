function parseRoutingItem(item) {
  const arrow = ' → '
  if (item.includes(arrow)) {
    const [pattern, target] = item.split(arrow)
    return { pattern: pattern.trim(), target: target.trim(), example: null }
  }
  const exampleSplit = ' | e.g. '
  if (item.includes(exampleSplit)) {
    const [pattern, example] = item.split(exampleSplit)
    return { pattern: pattern.trim(), target: null, example: example.trim() }
  }
  return { pattern: item, target: null, example: null }
}

function ReferenceRoutingSections({ sections }) {
  if (!sections?.length) return null

  return (
    <div className="reference-routing-grid">
      {sections.map((section) => (
        <section className="reference-routing-card" key={section.title}>
          <h2 className="reference-routing-card-title">{section.title}</h2>
          <ul className="reference-routing-list">
            {section.items?.map((item) => {
              const { pattern, target, example } = parseRoutingItem(item)
              return (
                <li className="reference-routing-row" key={item}>
                  <span className="reference-routing-pattern">{pattern}</span>
                  {target && (
                    <>
                      <span className="reference-routing-arrow" aria-hidden="true">
                        →
                      </span>
                      <span className="reference-routing-target">{target}</span>
                    </>
                  )}
                  {example && (
                    <span className="reference-routing-example">
                      <span className="reference-routing-example-label">e.g.</span>
                      {example}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default ReferenceRoutingSections