import v1NoDateFilter from '../../../AXON_ARRESTANDCITATIONCHARGES_V1_NO_DATE_FILTER.sql?raw'
import v1Dated from '../../../AXON_ARRESTANDCITATIONCHARGES_V1.sql?raw'
import v2NoDateFilter from '../../../AXON_ARRESTANDCITATIONCHARGES_V2_NO_DATE_FILTER.sql?raw'
import v2Dated from '../../../AXON_ARRESTANDCITATIONCHARGES_V2.sql?raw'

/** Collapsible SQL blocks for AXON_ARRESTANDCITATIONCHARGES reference page (repo root is source of truth). */
export const ARREST_AND_CITATION_CHARGES_SQL_EXAMPLES = {
  title: 'Repository queries',
  groups: [
    {
      label: 'V1',
      items: [
        {
          title: 'AXON_ARRESTANDCITATIONCHARGES_V1_NO_DATE_FILTER.sql',
          sql: v1NoDateFilter.trimEnd(),
        },
        {
          title: 'AXON_ARRESTANDCITATIONCHARGES_V1.sql',
          sql: v1Dated.trimEnd(),
        },
      ],
    },
    {
      label: 'V2',
      items: [
        {
          title: 'AXON_ARRESTANDCITATIONCHARGES_V2_NO_DATE_FILTER.sql',
          sql: v2NoDateFilter.trimEnd(),
        },
        {
          title: 'AXON_ARRESTANDCITATIONCHARGES_V2.sql',
          sql: v2Dated.trimEnd(),
        },
      ],
    },
  ],
}