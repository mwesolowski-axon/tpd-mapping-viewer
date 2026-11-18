/** Manifest `kind: "reference"` - documentation-only tables (no column mapping UI). */

export function isReferenceTable(table) {
  return table?.kind === 'reference'
}