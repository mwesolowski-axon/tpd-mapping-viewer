import { ARREST_AND_CITATION_CHARGES_SQL_EXAMPLES } from './arrestAndCitationChargesSql.js'

// Optional per-table "additional context" shown in the collapsible right
// sidebar (see InfoSidebar.jsx). Most tables don't need an entry here - this
// is only for tables whose V2 side is made of several Records views that
// have to be joined together to reconstruct one row, which isn't obvious
// from the flat V1 -> V2 column mapping alone.
//
// Shape:
//   {
//     title: string
//     summary: string
//     diagram: { nodes: JoinDiagramNode[] }   // see JoinDiagram.jsx
//     notes: string[]                          // extra prose, rendered below the diagram
//     sqlExamples: {                           // optional collapsible "example query" section
//       title: string
//       items?: { title: string, sql: string }[] // flat list (each item is a collapsible block)
//       groups?: { label: string, items: { title, sql }[] }[] // optional V1/V2-style sublabels
//     }
//     columnFanout: {                           // optional "one V1 column -> many V2 columns" callout
//     columnFanouts: { title?, intro?, chipNotes?, ... }[]  // chipNotes: { [columnChipName]: string } adds an “i” hint on that chip
//       title: string
//       intro: string
//       legend: string[]                        // short value-meaning pairs, e.g. "'1' = Yes"
//       columns: string[]                       // the V2 column names, rendered as chips
//       footnote: string
//     }
//     columnNoteOverrides: {                    // optional: replace a column's hover-tooltip
//       [snowflakeColumnName]: string            // note with short text pointing at this sidebar,
//     }                                          // for columns whose full note is covered here instead
//     joinHub: {                                 // optional "one central view, several spokes" diagram
//       hub: { label: string, hint?: string }     // (use `diagram` instead for a straight chain)
//       spokes: {                                 // each spoke joins the hub directly...
//         id, label, hint?, connectorText,
//         chain?: { id, label, hint?, connectorText }[]  // ...unless it needs further hops, e.g.
//       }[]                                        //    hub -> bridge view -> final view
//     }
//     bulletSections: { title: string, items: string[] }[]  // nested report-type routing lists
//   }

/** Shared ReportType / ReportTypeName → Records.* routing (AXON_REPORTS, AXON_REPORTS_TUCSONPDAZ). */
const AXON_REPORTS_REPORT_TYPE_BULLETS = [
  {
    title: 'Standard ReportType → V2 view:',
    items: [
      'GENERAL_OFFENSE (ReportTypeName: Incident Report) → Records.IncidentReport',
      'FIELD_INTERVIEW → Records.FieldInterview',
      'NARRATIVE → Records.NarrativeOnly',
      'WARRANT → Records.Warrant',
      'CUSTOM → See Below:',
    ],
  },
  {
    title: 'Custom ReportTypeName → V2 view:',
    items: [
      'ATF Crime Gun → Records.ATFCrimeGun',
      'Cold Case Summary → Records.ColdCaseSummary',
      'Court Disposition Report → Records.CourtDispositionReport',
      'Deflection → Records.Deflection',
      'Detectives Only - Closing Supplement → Records.DetectivesOnlyClosingSupplement',
      'Form 4C → Records.Form4C',
      'Gang Member Eval → Records.GangMemberEval',
      'IFAK Replacement → Records.IFAKReplacement',
      'Livescan - Name Check → Records.LivescanNameCheck',
      'Motor Vehicle Fatalities → Records.MotorVehicleFatalities',
      'Records Only - TWX Form → Records.RecordsOnlyTWXForm',
      'Runaway Juvenile → Records.RunawayJuvenile',
      'Sex Trafficking → Records.SexTrafficking',
      'TRACS Citation → Records.TRACSCitation',
      'TRACS Collision → Records.TRACSCollision',
    ],
  },
]

/**
 * Form-specific Records.* child views - explicit lists from
 * `V2 Data Dictionary - Views.csv` (workspace reference; not shipped in the app).
 * Do not derive by string replace; suffix views exist only on some parent forms.
 */
const AXON_REPORT_FORM_ENT_USER_VIEWS = [
  'Records.CourtDispositionReport_EntUser',
  'Records.EntCallForService_EntUser',
  'Records.Form4C_EntUser',
  'Records.FounDropPropertyForm_EntUser',
  'Records.GangMemberEval_EntUser',
  'Records.IFAKReplacement_EntUser',
  'Records.ImpoundReleaseForm_EntUser',
  'Records.IncidentReport_EntUser',
  'Records.LatestIncidentReport_EntUser',
  'Records.LeadSheet_EntUser',
  'Records.MotorVehicleFatalities_EntUser',
  'Records.RecordsOnlyTWXForm_EntUser',
  'Records.SpecialCircumstancesCanvass_EntUser',
  'Records.TRACSCitation_EntUser',
  'Records.TRACSCollision_EntUser',
  'Records.Warrant_EntUser',
  'Records.WarrantSupplement_EntUser',
]

const AXON_REPORT_FORM_AXON_VEHICLES_VIEWS = [
  'Records.FieldInterview_AxonVehicles',
  'Records.IncidentReport_AxonVehicles',
  'Records.LatestIncidentReport_AxonVehicles',
]

const AXON_REPORT_FORM_ENT_VEHICLE_VIEWS = [
  'Records.CourtDispositionReport_EntVehicle',
  'Records.FieldInterview_EntVehicle',
  'Records.Form4C_EntVehicle',
  'Records.GangMemberEval_EntVehicle',
  'Records.ImpoundReleaseForm_EntVehicle',
  'Records.IncidentReport_EntVehicle',
  'Records.LatestIncidentReport_EntVehicle',
  'Records.LeadSheet_EntVehicle',
  'Records.RecordsOnlyTWXForm_EntVehicle',
  'Records.RunawayJuvenile_EntVehicle',
  'Records.SocialMedia_EntVehicle',
  'Records.SpecialCircumstancesCanvass_EntVehicle',
  'Records.TRACSCitation_EntVehicle',
  'Records.TRACSCollision_EntVehicle',
  'Records.WarrantSupplement_EntVehicle',
]

const AXON_REPORT_FORM_REL_VEHICLE_TO_OFFENSE_VIEWS = [
  'Records.IncidentReport_RelVehicleToOffense',
  'Records.LatestIncidentReport_RelVehicleToOffense',
  'Records.LeadSheet_RelVehicleToOffense',
  'Records.SpecialCircumstancesCanvass_RelVehicleToOffense',
  'Records.TRACSCitation_RelVehicleToOffense',
  'Records.TRACSCollision_RelVehicleToOffense',
]

/** Master-level Records.Rel* junction views (V2 data dictionary; not prefixed by report form). */
const RECORDS_STANDALONE_REL_VIEWS = [
  'Records.RelBookingDocument',
  'Records.RelBookingIncident',
  'Records.RelCallForServiceDocument',
  'Records.RelCanonicalDuplicate',
  'Records.RelCaseDocument',
  'Records.RelCaseIncident',
  'Records.RelDocumentArrest',
  'Records.RelDocumentCharge',
  'Records.RelDocumentCitation',
  'Records.RelDocumentFlag',
  'Records.RelDocumentLinkedEvent',
  'Records.RelDocumentLinkedIncident',
  'Records.RelDocumentLocation',
  'Records.RelDocumentNarrative',
  'Records.RelDocumentOffense',
  'Records.RelDocumentOrganization',
  'Records.RelDocumentPEPContainer',
  'Records.RelDocumentPerson',
  'Records.RelDocumentProperty',
  'Records.RelDocumentSeal',
  'Records.RelDocumentSubDocument',
  'Records.RelDocumentTowReport',
  'Records.RelDocumentUser',
  'Records.RelDocumentVehicle',
  'Records.RelDocumentWarrant',
  'Records.RelFlagLocation',
  'Records.RelFlagPerson',
  'Records.RelFlagVehicle',
  'Records.RelIncidentCallForService',
  'Records.RelIncidentDocument',
  'Records.RelIncidentIncident',
  'Records.RelIncidentToLatestIncidentReport',
  'Records.RelInvestigationDispositionReview',
  'Records.RelInvestigationDocument',
  'Records.RelOrganizationLocation',
  'Records.RelPermitDocument',
  'Records.RelTaskBooking',
  'Records.RelTaskCase',
  'Records.RelTaskDocument',
  'Records.RelTaskInvestigation',
  'Records.RelTaskSubTask',
  'Records.RelTaskUser',
]

/** Master Records.Rel* views with Document on one side (document ↔ entity junctions). */
const RECORDS_DOCUMENT_REL_VIEWS = RECORDS_STANDALONE_REL_VIEWS.filter((view) =>
  view.includes('Document'),
)

/** Parent forms with Records.*_AxonOffenses (weapon-use rows hang off this subtree). */
const AXON_REPORT_FORM_AXON_OFFENSES_HOWWASTHEWEAPONUSED_VIEWS = [
  'Records.IncidentReport_AxonOffenses_HowWasTheWeaponUsed',
  'Records.LatestIncidentReport_AxonOffenses_HowWasTheWeaponUsed',
]

const AXON_DWFORMS_ROUTING_BULLET = {
  title: 'ReportNumber routing (when ReportType is unknown)',
  items: [
    'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
    'Resolve Records.<ReportType> first; child views on this mapping use the same form prefix (Records.<ReportType>_EntPerson, _EntOffense, _RelPersonToOffense, etc.).',
  ],
}

/** ReportType / ReportTypeName lists plus DWFORMS fallback - attach to any axon.* table scoped by report. */
const AXON_REPORT_TYPE_SIDEBAR_BULLETS = [
  ...AXON_REPORTS_REPORT_TYPE_BULLETS,
  AXON_DWFORMS_ROUTING_BULLET,
]

const AXON_REPORT_SCOPED_INTRO =
  'V1 axon.* warehouse views often flatten every report type into one row shape. V2 splits the same fields across form-specific Records.<ReportType>_* child views. This CSV’s examples usually show Records.IncidentReport_* because the sample row is a general offense; use ReportType / ReportTypeName (or DWFORMS) to pick the correct parent document, then the matching *_ child view below.'

const AXON_REPORT_FORM_ENT_PERSON_VIEWS = [
  'Records.ColdCaseSummary_EntPerson',
  'Records.CourtDispositionReport_EntPerson',
  'Records.Deflection_EntPerson',
  'Records.EntPerson',
  'Records.FieldInterview_EntPerson',
  'Records.Form4C_EntPerson',
  'Records.GangMemberEval_EntPerson',
  'Records.ImpoundReleaseForm_EntPerson',
  'Records.IncidentReport_EntPerson',
  'Records.LatestIncidentReport_EntPerson',
  'Records.LeadSheet_EntPerson',
  'Records.LivescanNameCheck_EntPerson',
  'Records.RecordsOnlyTWXForm_EntPerson',
  'Records.RunawayJuvenile_EntPerson',
  'Records.SexTrafficking_EntPerson',
  'Records.SocialMedia_EntPerson',
  'Records.SpecialCircumstancesCanvass_EntPerson',
  'Records.TRACSCitation_EntPerson',
  'Records.TRACSCollision_EntPerson',
  'Records.Warrant_EntPerson',
  'Records.WarrantSupplement_EntPerson',
]

const AXON_REPORT_FORM_ENT_LOCATION_VIEWS = [
  'Records.CourtDispositionReport_EntLocation',
  'Records.FieldInterview_EntLocation',
  'Records.Form4C_EntLocation',
  'Records.GangMemberEval_EntLocation',
  'Records.IncidentReport_EntLocation',
  'Records.LatestIncidentReport_EntLocation',
  'Records.LeadSheet_EntLocation',
  'Records.SpecialCircumstancesCanvass_EntLocation',
  'Records.TRACSCitation_EntLocation',
  'Records.TRACSCollision_EntLocation',
  'Records.RunawayJuvenile_EntLocation',
]

const AXON_REPORT_FORM_ENT_PROPERTY_VIEWS = [
  'Records.CourtDispositionReport_EntProperty',
  'Records.Form4C_EntProperty',
  'Records.IncidentReport_EntProperty',
  'Records.LatestIncidentReport_EntProperty',
  'Records.LeadSheet_EntProperty',
  'Records.SpecialCircumstancesCanvass_EntProperty',
  'Records.TRACSCitation_EntProperty',
  'Records.TRACSCollision_EntProperty',
]

const AXON_REPORT_FORM_ENT_ARREST_VIEWS = [
  'Records.CourtDispositionReport_EntArrest',
  'Records.Form4C_EntArrest',
  'Records.IncidentReport_EntArrest',
  'Records.LatestIncidentReport_EntArrest',
  'Records.TRACSCitation_EntArrest',
  'Records.TRACSCollision_EntArrest',
  'Records.WarrantSupplement_EntArrest',
]

const AXON_REPORT_FORM_ENT_OFFENSE_VIEWS = [
  'Records.CourtDispositionReport_EntOffense',
  'Records.Form4C_EntOffense',
  'Records.IncidentReport_EntOffense',
  'Records.LatestIncidentReport_EntOffense',
  'Records.LeadSheet_EntOffense',
  'Records.SpecialCircumstancesCanvass_EntOffense',
  'Records.TRACSCitation_EntOffense',
  'Records.TRACSCollision_EntOffense',
  'Records.WarrantSupplement_EntOffense',
]

const AXON_REPORT_FORM_ENT_CHARGE_VIEWS = [
  'Records.CourtDispositionReport_EntCharge',
  'Records.Form4C_EntCharge',
  'Records.IncidentReport_EntCharge',
  'Records.LatestIncidentReport_EntCharge',
  'Records.LeadSheet_EntCharge',
  'Records.SpecialCircumstancesCanvass_EntCharge',
  'Records.TRACSCitation_EntCharge',
  'Records.TRACSCollision_EntCharge',
  'Records.Warrant_EntCharge',
  'Records.WarrantSupplement_EntCharge',
]

const AXON_REPORT_FORM_ENT_NARRATIVE_VIEWS = [
  'Records.FieldInterview_EntNarrative',
  'Records.IncidentReport_EntNarrative',
  'Records.LatestIncidentReport_EntNarrative',
  'Records.RunawayJuvenile_EntNarrative',
  'Records.SocialMedia_EntNarrative',
  'Records.TRACSCitation_EntNarrative',
  'Records.TRACSCollision_EntNarrative',
  'Records.WarrantSupplement_EntNarrative',
]

const AXON_REPORT_FORM_REL_PERSON_TO_OFFENSE_VIEWS = [
  'Records.CourtDispositionReport_RelPersonToOffense',
  'Records.Form4C_RelPersonToOffense',
  'Records.IncidentReport_RelPersonToOffense',
  'Records.LatestIncidentReport_RelPersonToOffense',
  'Records.LeadSheet_RelPersonToOffense',
  'Records.SpecialCircumstancesCanvass_RelPersonToOffense',
  'Records.TRACSCitation_RelPersonToOffense',
  'Records.TRACSCollision_RelPersonToOffense',
]

const AXON_REPORT_FORM_REL_PERSON_TO_ARREST_VIEWS = [
  'Records.CourtDispositionReport_RelPersonToArrest',
  'Records.Form4C_RelPersonToArrest',
  'Records.IncidentReport_RelPersonToArrest',
  'Records.LatestIncidentReport_RelPersonToArrest',
  'Records.TRACSCitation_RelPersonToArrest',
  'Records.TRACSCollision_RelPersonToArrest',
  'Records.WarrantSupplement_RelPersonToArrest',
]

const AXON_REPORT_SCOPED_COLUMNS = {
  incidentFromReport: true,
  columnNoteOverrides: {
    INCIDENTNUMBER: 'See sidebar →',
    INCIDENTID: 'See sidebar →',
    REPORTNUMBER: 'See sidebar →',
  },
}

/** Shared sidebar tail for axon.Vehicles → form-specific *_EntVehicle mappings. */
const AXON_REPORT_ENT_VEHICLE_SIDEBAR = {
  bulletSections: [
    ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    {
      title: 'Examples of Records.*_EntVehicle views (by report form):',
      items: AXON_REPORT_FORM_ENT_VEHICLE_VIEWS,
    },
  ],
  incidentFromReport: true,
  columnNoteOverrides: {
    INCIDENTNUMBER: 'See sidebar →',
    REPORTNUMBER: 'See sidebar →',
  },
}

/** Shared sidebar tail for Tucson / report-scoped *_AxonVehicles mappings. */
const AXON_REPORT_AXON_VEHICLES_SIDEBAR = {
  bulletSections: [
    ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    {
      title: 'Examples of Records.*_AxonVehicles views (by report form):',
      items: AXON_REPORT_FORM_AXON_VEHICLES_VIEWS,
    },
  ],
  incidentFromReport: true,
  columnNoteOverrides: {
    INCIDENTNUMBER: 'See sidebar →',
    INCIDENTID: 'See sidebar →',
    REPORTNUMBER: 'See sidebar →',
  },
}

export const TABLE_INFO = {
  AXON_ARRESTANDCITATIONCHARGES: {
    title: 'AXON_ARRESTANDCITATIONCHARGES',
    referenceEyebrow: 'Reference · Custom axon view',
    v1View: 'axon.ArrestAndCitationCharges',
    snowflakeTable: 'AXON_ARRESTANDCITATIONCHARGES',
    pageLead: 'Custom unified arrest + citation charge export',
    summary: [
      'axon.ArrestAndCitationCharges is a custom Data Store view (not Tucson-specific) that flattens arrest and citation charge lines with person, charge, location, and report context into one row shape. There is no meaningful per-column CSV mapping - parity is defined by the V1/V2 SQL in this migration repo.',
      'V1 unions axon.ArrestsCharges and axon.CitationsCharges, joins dw.Reports, persons, relations, charges, and location views. V2 rebuilds the same output column set by UNIONing form-specific pipelines across multiple Records.* document families, with restrictions filtered on the incident.',
    ],
    contentSections: [
      {
        title: 'Repository scripts',
        summary:
          'Source-of-truth queries live at the repo root (Data Store Migration workspace). Use *_NO_DATE_FILTER.sql to (re)build full views; use AXON_ARRESTANDCITATIONCHARGES_V1.sql and _V2.sql when you need @StartDate / @EndDate on UpdatedAt_Indexed_UTC.',
        sqlExamples: ARREST_AND_CITATION_CHARGES_SQL_EXAMPLES,
      },
      {
        title: 'V1 shape (single warehouse join)',
        summary:
          'One SELECT over a Coretable union of arrest and citation charges, keyed by ReportNumber and charge parent ids, with person and HOME location joins and confidential case-factor flag from axon.CaseFactors.',
        diagram: {
          nodes: [
            {
              id: 'Coretable',
              label: 'ArrestsCharges ∪ CitationsCharges',
              hint: 'ReportNumber, MasterId, ChargeExternalId',
              connectorType: 'join',
              connectorText: 'dw.Reports.ReportNumber (HasForm > 0)',
            },
            {
              id: 'dwReports',
              label: 'dw.Reports',
              hint: 'IncidentNumber, UpdatedAt_Indexed_UTC',
              connectorType: 'join',
              connectorText: 'PersonToArrest / dw.Relations → axon.Persons',
            },
            {
              id: 'axonPersons',
              label: 'axon.Persons + Charges + RecordsLocations',
              hint: 'Demographics, charge text, arrest/citation location',
            },
          ],
        },
      },
      {
        title: 'V2 shape (per-form unions)',
        summary:
          'Each report form has its own CTE stack: document row → EntArrest or citation entity → charge child views (AxonCharges / CustomAxonCharges) → RelPersonToArrest → EntPerson and location children. Final UNION ALL must match V1 column order and semantics.',
        bulletSections: [
          {
            title: 'Document families included in V2 script',
            items: [
              'Records.IncidentReport - general offense / incident reports',
              'Records.Form4C',
              'Records.CourtDispositionReport',
              'Records.TRACSCollision',
              'Records.WarrantSupplement',
              'Records.TRACSCitation',
            ],
          },
          {
            title: 'Row identity / QA keys (V2 header comment)',
            items: [
              'ReportNumber',
              'ArrestMasterId',
              'CitationMasterId',
              'PersonExternalID',
            ],
          },
        ],
      },
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    notes: [
      'Incidents with Records.Restriction rows are excluded in V2 (NOT EXISTS on Restrictions), matching confidential handling expectations for exports.',
      'V2 SQL unions multiple Records.<ReportType> families (see “Document families” in Repository scripts) - the same charge line on a Form4C or TRACS report does not live on Records.IncidentReport_*.',
    ],
  },
  AXON_ARRESTS: {
    title: 'Arrest mappings',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'Most columns map to Records.IncidentReport_EntArrest on the report where the arrest was captured. IncidentNumber and IncidentId are not on that view - use the shared incident-from-report section below with this row’s ReportFriendlyId (ReportNumber).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntArrest views (by report form):',
        items: AXON_REPORT_FORM_ENT_ARREST_VIEWS,
      },
    ],
    incidentFromReport: true,
    notes: [
      'Do not use LatestIncidentReport_EntArrest to infer incident number - only the latest report revision is included (e.g. if -3 exists, arrests tied to -1 may not appear).',
      'Person↔arrest junction rows use Records.*_RelPersonToArrest (AXON_PERSONTOARREST). Charge lines use *_EntArrest_AxonCharges (AXON_ARRESTSCHARGES).',
    ],
  },
  AXON_ARRESTSCHARGES: {
    title: 'Arrest charge lines on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.ArrestsCharges combines arrest header keys with charge fields in one row. V2 stores charge lines on form-specific Records.<ReportType>_EntArrest_AxonCharges and related charge entities on Records.<ReportType>_EntCharge - pick the parent form first, then join arrest and charge siblings on that report.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntArrest views (parent arrest entity):',
        items: AXON_REPORT_FORM_ENT_ARREST_VIEWS,
      },
      {
        title: 'Records.*_EntCharge views (charge entity on the same form):',
        items: AXON_REPORT_FORM_ENT_CHARGE_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_CALLFORSERVICE_TUCSONPDAZ: {
    title: 'How the V2 views join together',
    summary: [
      "This table's V2 columns aren't one flat view - they come from four separate Records views. Three of them chain together through real joins (EntIncident → RelIncidentCallForService → EntCallForService → location).",
      'Report-scoped fields in the example query use Records.IncidentReport because Tucson CFS rows often pair with a general-offense report number. Other report types attach through Records.RelIncidentDocument to Records.<ReportType> - resolve ReportType / ReportTypeName (sidebar) before swapping IncidentReport for the parent document view.',
    ],
    diagram: {
      nodes: [
        {
          id: 'IncidentReport',
          label: 'Records.IncidentReport',
          hint: 'ReportId, ReportFriendlyId',
          derived: true,
          connectorType: 'derived',
          connectorText:
            'Not joined. IncidentReport.ReportFriendlyId and EntIncident.IncidentFriendlyId are both derived from the same report number (e.g. "P2411270009-1" vs. "P2411270009").',
        },
        {
          id: 'EntIncident',
          label: 'Records.EntIncident',
          hint: 'Id, IncidentFriendlyId',
          connectorType: 'join',
          connectorText: 'IncidentReport.Id = RelIncidentCallForService.FromId',
        },
        {
          id: 'RelIncidentCallForService',
          label: 'Records.RelIncidentCallForService',
          hint: 'junction view',
          connectorType: 'join',
          connectorText: 'RelIncidentCallForService.ToId = EntCallForService.Id',
        },
        {
          id: 'EntCallForService',
          label: 'Records.EntCallForService',
          hint: 'Id, AxonCfsId, AxonCallType, AxonDisposition',
          connectorType: 'join',
          connectorText: 'EntCallForService.Id = EntCallForService_AxonLocation.CallForServiceId',
        },
        {
          id: 'EntCallForService_AxonLocation',
          label: 'Records.EntCallForService_AxonLocation',
          hint: 'AxonLat, AxonLon',
        },
      ],
    },
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    columnNoteOverrides: {
      REPORTNUMBER: 'See sidebar →',
      INCIDENTNUMBER: 'See sidebar →',
    },
    notes: [
      'Records.IncidentReport does not directly join to any of the other three views used by this table. Its link is inferred rather than joined: the incident number embedded in ReportFriendlyId (e.g. the "P2411270009" in "P2411270009-1") matches EntIncident.IncidentFriendlyId.',
      'Prefer Records.RelIncidentDocument (incident ↔ report) when you know the report’s Records.<ReportType> row and need a firm join instead of ReportFriendlyId LIKE matching.',
    ],
    sqlExamples: {
      title: 'Example V2 query',
      items: [
        {
          title: 'Using Snowflake column names',
          sql: `-- Using Snowflake Column Names

SELECT
    ir.ReportId                          AS EXTERNALID,
    ei.Id                                AS INCIDENTID,
    ei.IncidentFriendlyId                AS INCIDENTNUMBER,
    ir.ReportFriendlyId                  AS REPORTNUMBER,
    ir.CustomUsCfsLocation               AS CALLFORSERVICELOCATION,
    cfs.AxonCreatedOn                    AS CALLFORSERVICECREATEDDATE,
    cfs.AxonCfsId                        AS CFSID,
    cfs.AxonCallType                     AS CALLTYPE,
    cfs.AxonDisposition                  AS DISPOSITION,
    loc.AxonLat                          AS LATITUDE,
    loc.AxonLon                          AS LONGITUDE
FROM Records.EntIncident AS ei
INNER JOIN Records.RelIncidentCallForService AS ric
    ON ei.Id = ric.FromId
INNER JOIN Records.EntCallForService AS cfs
    ON ric.ToId = cfs.Id
INNER JOIN Records.EntCallForService_AxonLocation AS loc
    ON cfs.Id = loc.CallForServiceId
-- IncidentReport isn't joined by a real FK - it's matched by the derived
-- report-number relationship (ReportFriendlyId = IncidentFriendlyId + "-N")
LEFT JOIN Records.IncidentReport AS ir
    ON ir.ReportFriendlyId LIKE ei.IncidentFriendlyId + '-%'
WHERE ei.IncidentFriendlyId = '<Incident Number>';`,
        },
        {
          title: 'Using V2 column names',
          sql: `-- Using V2 Column Names
SELECT
    ir.ReportId                  AS ReportId,
    ei.Id                        AS Id,
    ei.IncidentFriendlyId        AS IncidentFriendlyId,
    ir.ReportFriendlyId          AS ReportFriendlyId,
    ir.CustomUsCfsLocation       AS CustomUsCfsLocation,
    cfs.AxonCreatedOn            AS AxonCreatedOn,
    cfs.AxonCfsId                AS AxonCfsId,
    cfs.AxonCallType             AS AxonCallType,
    cfs.AxonDisposition          AS AxonDisposition,
    loc.AxonLat                  AS AxonLat,
    loc.AxonLon                  AS AxonLon
FROM Records.EntIncident AS ei
INNER JOIN Records.RelIncidentCallForService AS ric
    ON ei.Id = ric.FromId
INNER JOIN Records.EntCallForService AS cfs
    ON ric.ToId = cfs.Id
INNER JOIN Records.EntCallForService_AxonLocation AS loc
    ON cfs.Id = loc.CallForServiceId
-- IncidentReport isn't joined by a real FK - it's matched by the derived
-- report-number relationship (ReportFriendlyId = IncidentFriendlyId + "-N")
LEFT JOIN Records.IncidentReport AS ir
    ON ir.ReportFriendlyId LIKE ei.IncidentFriendlyId + '-%'
WHERE ei.IncidentFriendlyId = '<Incident Number>';`,
        },
      ],
    },
  },
  AXON_CASEFACTORS: {
    title: 'V1 → V2: one column becomes many',
    summary: [
      "V1's CASEFACTOR column holds one case factor per row, so a report with several factors ends up as several Snowflake rows. V2 drops that entirely in favor of one dedicated binary column per factor on the parent Records.<ReportType> document - this mapping’s examples use Records.IncidentReport.",
      'Other report forms may expose their own CustomUsCaseFactors* columns on that form’s parent view instead of IncidentReport. Resolve ReportType / ReportTypeName (or DWFORMS) before joining.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
    columnFanout: {
      intro: 'Each column below lives on Records.IncidentReport and holds:',
      legend: ["'1' = Yes", "'0' = No"],
      columns: [
        'CustomUsCaseFactorsOnlineReportCount',
        'CustomUsCaseFactorsK9DeploymentCount',
        'CustomUsCaseFactorsNonFatalshootingCount',
        'CustomUsCaseFactorsOfficerInvolvedShootingCount',
      ],
      footnote:
        'For K9 deployments specifically, whether it was a K9 Bite or a K9 Show of Force requires also checking the value of CustomUsCaseFactorsK9DeploymentList.',
    },
    columnNoteOverrides: {
      CASEFACTOR: 'See sidebar →',
    },
  },
  AXON_CITATIONS: {
    title: 'Citations split by report form',
    summary: [
      AXON_REPORT_SCOPED_INTRO.replace('Records.IncidentReport_*', 'Records.<ReportType>_SubCitation'),
      "CITATIONTIME and its timezone variants (CITATIONTIME_EASTERN, _CENTRAL, _MOUNTAIN, _ARIZONA, _PACIFIC) show a '1970-01-01' date in the Snowflake example data - that is how Snowflake is currently representing the time-only values. V1 stores these as true time-only fields (hh:mm:ss, no date component at all). V2 doesn't track time-only values separately: citation times on this mapping derive from Records.IncidentReport_SubCitation.AxonReportedAt on the matching form’s *_SubCitation view.",
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_SubCitation views (citation header on each form):',
        items: [
          'Records.CourtDispositionReport_SubCitation',
          'Records.Form4C_SubCitation',
          'Records.IncidentReport_SubCitation',
          'Records.LatestIncidentReport_SubCitation',
          'Records.TRACSCitation_SubCitation',
          'Records.TRACSCollision_SubCitation',
          'Records.WarrantSupplement_SubCitation',
        ],
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_CITATIONSCHARGES: {
    title: 'Citation charge lines on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.CitationsCharges flattens citation and charge fields per row. V2 stores charge lines on form-specific Records.<ReportType>_SubCitation_AxonCharges (and charge entities on Records.<ReportType>_EntCharge). Person↔citation links may use Records.*_RelPersonToSubDocument (AXON_PERSONTOPERSON / DWRELATIONS patterns).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntCharge views (charge entity):',
        items: AXON_REPORT_FORM_ENT_CHARGE_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_CHARGES: {
    title: 'Charge entities on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.Charges is one Snowflake view for charge definitions tied to a report revision. V2 stores charge rows on form-specific Records.<ReportType>_EntCharge. Offense↔charge junctions use Records.<ReportType>_RelOffenseToCharge (AXON_OFFENSES / DW_OFFENSETOCHARGE).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntCharge views (by report form):',
        items: AXON_REPORT_FORM_ENT_CHARGE_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_CONTACTINFORMATIONPHONENUMBERS: {
    title: 'Two V2 views are needed for complete contact info',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      "This table's V2 columns are split across two views on the same report form - name fields on Records.<ReportType>_EntPerson, phone fields on Records.<ReportType>_EntPerson_AxonContactPhoneNumbers. Join them on BOTH PersonFriendlyId and ReportFriendlyId, not PersonFriendlyId alone.",
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntPerson views (by report form):',
        items: AXON_REPORT_FORM_ENT_PERSON_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
    diagram: {
      nodes: [
        {
          id: 'IncidentReport_EntPerson',
          label: 'Records.IncidentReport_EntPerson',
          hint: 'AxonFirstName, AxonMiddleName, AxonLastName',
          connectorType: 'join',
          connectorText:
            'IncidentReport_EntPerson.PersonFriendlyId = IncidentReport_EntPerson_AxonContactPhoneNumbers.PersonFriendlyId AND IncidentReport_EntPerson.ReportFriendlyId = IncidentReport_EntPerson_AxonContactPhoneNumbers.ReportFriendlyId',
        },
        {
          id: 'IncidentReport_EntPerson_AxonContactPhoneNumbers',
          label: 'Records.IncidentReport_EntPerson_AxonContactPhoneNumbers',
          hint: 'Value, Type, PersonFriendlyId, ReportFriendlyId',
        },
      ],
    },
  },
  AXON_DEFLECTION_TUCSONPDAZ: {
    title: 'Records.Deflection is the hub three other views join to',
    summary:
      "This table's V2 columns come from four separate Records views, but they aren't chained together - Records.Officer, Records.Deflection_EntPerson, and Records.Deflection_CustomUsParties_IndividualRole each join directly to the central Records.Deflection view, not to each other.",
    incidentFromReport: true,
    joinHub: {
      hub: {
        label: 'Records.Deflection',
        hint: 'ReportFriendlyId, AuthorId, Custom...',
      },
      spokes: [
        {
          id: 'Officer',
          label: 'Records.Officer',
          hint: 'Id, Username',
          connectorText: 'Deflection.AuthorId = Officer.Id',
        },
        {
          id: 'Deflection_EntPerson',
          label: 'Records.Deflection_EntPerson',
          hint: 'AxonFirstName, AxonLastName',
          connectorText: 'Deflection.ReportFriendlyId = Deflection_EntPerson.ReportFriendlyId',
        },
        {
          id: 'Deflection_CustomUsParties_IndividualRole',
          label: 'Records.Deflection_CustomUsParties_IndividualRole',
          hint: 'AxonInvolvement',
          connectorText:
            'Deflection.ReportFriendlyId = Deflection_CustomUsParties_IndividualRole.ReportFriendlyId',
        },
      ],
    },
    bulletSections: [
      {
        title: 'This table’s parent document',
        items: ['Deflection → Records.Deflection (not Records.IncidentReport)'],
      },
      ...AXON_REPORTS_REPORT_TYPE_BULLETS,
      AXON_DWFORMS_ROUTING_BULLET,
    ],
    notes: [
      'Use this row’s ReportFriendlyId (ReportNumber, e.g. 2507-DEF-00005) as `<ReportNumber>` in the incident-from-report query below - not the P-prefixed IncidentNumber value from Snowflake.',
    ],
  },
  AXON_FORM4C_TUCSONPDAZ: {
    title: 'Records.Form4C is the hub for the Officer and Incident links',
    summary:
      "Most of this table's V2 columns live on Records.Form4C. Records.Officer joins directly to it for the author's username. IncidentNumber is not on Form4C - derive it from ReportFriendlyId via the incident-from-report section below (confirmed with Form4C report ids such as 2610-FORM4C-00037).",
    incidentFromReport: true,
    joinHub: {
      hub: {
        label: 'Records.Form4C',
        hint: 'Id, ReportFriendlyId, AuthorId, Custom...',
      },
      spokes: [
        {
          id: 'Officer',
          label: 'Records.Officer',
          hint: 'Id, Username',
          connectorText: 'Form4C.AuthorId = Officer.Id',
        },
        {
          id: 'RelIncidentDocument',
          label: 'Records.RelIncidentDocument',
          hint: 'junction view',
          connectorText: 'Form4C.Id = RelIncidentDocument.ToId',
          chain: [
            {
              id: 'EntIncident',
              label: 'Records.EntIncident',
              hint: 'IncidentFriendlyId',
              connectorText: 'RelIncidentDocument.FromId = EntIncident.Id',
            },
          ],
        },
      ],
    },
    bulletSections: [
      {
        title: 'This table’s parent document',
        items: ['Form 4C (CUSTOM) → Records.Form4C (not Records.IncidentReport)'],
      },
      ...AXON_REPORTS_REPORT_TYPE_BULLETS,
      AXON_DWFORMS_ROUTING_BULLET,
    ],
    notes: [
      "REPORTSTATUS isn't a direct value conversion to Form4C.IsDraft: V1/Snowflake stores NULL or INDELIBLE, while V2's IsDraft is a plain boolean (0 or 1).",
      'Use ReportFriendlyId (ReportNumber, e.g. 2610-FORM4C-00037) as `<ReportNumber>` in the incident-from-report query - not the P-prefixed IncidentNumber from Snowflake unless it matches that report id.',
    ],
  },
  AXON_INCIDENTS: {
    title: 'Use V2 relationship tables, not direct ID joins',
    summary:
      "Snowflake's Incidents row pulls fields from many V2 views at once - call-for-service, incident, report, location, and case disposition. In V2 those links are not \"match the same business ID on every table.\" They are wired through Records.Rel* relationship views that preserve entity, document, and child-array structure.",
    diagram: {
      nodes: [
        {
          id: 'EntCallForService',
          label: 'Records.EntCallForService',
          hint: 'AxonCfsId, AxonCallType, AxonDisposition',
          connectorType: 'join',
          connectorText: 'EntCallForService.Id = RelIncidentCallForService.ToId',
        },
        {
          id: 'RelIncidentCallForService',
          label: 'Records.RelIncidentCallForService',
          hint: 'incident ↔ CFS junction',
          connectorType: 'join',
          connectorText: 'RelIncidentCallForService.FromId = EntIncident.Id',
        },
        {
          id: 'EntIncident',
          label: 'Records.EntIncident',
          hint: 'Id, IncidentFriendlyId',
          connectorType: 'join',
          connectorText: 'EntIncident.Id = RelIncidentDocument.FromId',
        },
        {
          id: 'RelIncidentDocument',
          label: 'Records.RelIncidentDocument',
          hint: 'incident ↔ report junction',
          connectorType: 'join',
          connectorText: 'RelIncidentDocument.ToId = IncidentReport.Id',
        },
        {
          id: 'IncidentReport',
          label: 'Records.IncidentReport',
          hint: 'CreatedAt, AxonPurpose, AxonDomesticViolenceFlag',
        },
      ],
    },
    notes: [
      'Records.IncidentReport in the diagram is one report family (general offense). Other report types use Records.<ReportType> with the same Rel* wiring - use ReportType / DWFORMS before treating report-scoped columns as IncidentReport-only.',
      'Records.IncidentReport_EntLocation (e.g. ZipCode) attaches to its parent report with a composite key: match both ReportId and Id on Records.IncidentReport - not ReportId alone.',
      'Case disposition fields (clearance dates, UCR disposition, etc.) live on Records.EntCase_AxonDispositions. Reach the case through Records.RelCaseIncident, then join EntCase_AxonDispositions.ParentId to Records.EntCase.Id.',
      'Joining similarly named IDs directly across these views can attach the wrong CFS, report, location row, or disposition. Follow the Rel* paths above so each column comes from the correct related entity.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    columnNoteOverrides: {
      REPORTNUMBER: 'See sidebar →',
      INCIDENTNUMBER: 'See sidebar →',
    },
  },
  AXON_BIASMOTIVATION: {
    title: 'Bias motivation on offense rows',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.BiasMotivation stores bias codes per offense/report row. V2 models bias on form-specific offense children (for example Records.IncidentReport_AxonOffenses or related NIBRS extensions on Records.<ReportType>_EntOffense). Pick the parent form, then the offense subtree that owns bias columns for that report type.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntOffense views (by report form):',
        items: AXON_REPORT_FORM_ENT_OFFENSE_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_CASES: {
    title: 'Cases and related documents',
    summary: [
      'V1 axon.Cases exposes case disposition and linkage fields in CaseRawData. V2 stores case entities on Records.EntCase with dispositions on Records.EntCase_AxonDispositions. Reports tie to cases through Records.RelCaseDocument and incidents through Records.RelCaseIncident - not through a single IncidentReport-only path.',
      'When a column references a report number inside case raw data, resolve the parent Records.<ReportType> with AXON_REPORTS / DWFORMS routing before joining report-scoped child views.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    columnNoteOverrides: {
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_IDENTITYDOCUMENTS: {
    title: 'Identity documents on a person (report-scoped)',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 flattens DL, SSN, passport, and other ID types in one row. V2 splits typed columns on Records.<ReportType>_EntPerson_AxonIdentityDocuments (and related EntPerson fields). The sample maps driver license fields on IncidentReport - other forms use the same pattern on their *_EntPerson_AxonIdentityDocuments sibling.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntPerson views (by report form):',
        items: AXON_REPORT_FORM_ENT_PERSON_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_MARKINGS: {
    title: 'V1 is one view; V2 splits by report type and entity',
    summary:
      'In V1, every marking row maps to axon.Markings - one place for person and vehicle markings regardless of which report captured them. In V2, the same fields are modeled on many separate Records.*_AxonMarkings views: one variant per report type (Person vs Vehicle), plus entity-level views that are not tied to a specific report. Pick the view that matches how the marking is scoped in your query (report type, latest report only, or entity).',
    columnFanouts: [
      {
        title: 'Person',
        intro: 'Each chip is a Records view (Records.<name>) with the same marking column set for that report or entity context.',
        columns: [
          'ColdCaseSummary_EntPerson_AxonMarkings',
          'CourtDispositionReport_EntPerson_AxonMarkings',
          'Deflection_EntPerson_AxonMarkings',
          'EntPerson_AxonMarkings',
          'FieldInterview_EntPerson_AxonMarkings',
          'Form4C_EntPerson_AxonMarkings',
          'GangMemberEval_EntPerson_AxonMarkings',
          'ImpoundReleaseForm_EntPerson_AxonMarkings',
          'IncidentReport_EntPerson_AxonMarkings',
          'LatestIncidentReport_EntPerson_AxonMarkings',
          'LeadSheet_EntPerson_AxonMarkings',
          'LivescanNameCheck_EntPerson_AxonMarkings',
          'RecordsOnlyTWXForm_EntPerson_AxonMarkings',
          'RunawayJuvenile_EntPerson_AxonMarkings',
          'SexTrafficking_EntPerson_AxonMarkings',
          'SocialMedia_EntPerson_AxonMarkings',
          'SpecialCircumstancesCanvass_EntPerson_AxonMarkings',
          'TRACSCitation_EntPerson_AxonMarkings',
          'TRACSCollision_EntPerson_AxonMarkings',
          'Warrant_EntPerson_AxonMarkings',
          'WarrantSupplement_EntPerson_AxonMarkings',
        ],
        chipNotes: {
          EntPerson_AxonMarkings: 'Tied to the Person entity, not a specific report.',
        },
        footnote:
          'Records.LatestIncidentReport_EntPerson_AxonMarkings only includes markings on the latest incident report version (e.g. if -3 exists, -1 will not appear).',
      },
      {
        title: 'Vehicle',
        intro: 'Same pattern as Person - one Records view per report type or entity context.',
        columns: [
          'CourtDispositionReport_EntVehicle_AxonMarkings',
          'EntVehicle_AxonMarkings',
          'FieldInterview_EntVehicle_AxonMarkings',
          'Form4C_EntVehicle_AxonMarkings',
          'GangMemberEval_EntVehicle_AxonMarkings',
          'ImpoundReleaseForm_EntVehicle_AxonMarkings',
          'IncidentReport_EntVehicle_AxonMarkings',
          'LatestIncidentReport_EntVehicle_AxonMarkings',
          'LeadSheet_EntVehicle_AxonMarkings',
          'RecordsOnlyTWXForm_EntVehicle_AxonMarkings',
          'RunawayJuvenile_EntVehicle_AxonMarkings',
          'SocialMedia_EntVehicle_AxonMarkings',
          'SpecialCircumstancesCanvass_EntVehicle_AxonMarkings',
          'TRACSCitation_EntVehicle_AxonMarkings',
          'TRACSCollision_EntVehicle_AxonMarkings',
          'WarrantSupplement_EntVehicle_AxonMarkings',
        ],
        chipNotes: {
          EntVehicle_AxonMarkings: 'Tied to the Vehicle entity, not a specific report.',
        },
        footnote:
          'Records.LatestIncidentReport_EntVehicle_AxonMarkings follows the same latest-version rule as the Person variant.',
      },
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    notes: [
      'The flat mapping rows in this table show one example V2 target (often Records.IncidentReport_EntPerson_AxonMarkings). Other columns may map to the same field names on a different *_AxonMarkings view when the parent entity or report type differs - use ParentEntityType and report context to choose the correct view from the lists above.',
    ],
  },
  AXON_NARRATIVES: {
    title: 'Narratives split by report form',
    summary: [
      AXON_REPORT_SCOPED_INTRO.replace('Records.IncidentReport_*', 'Records.<ReportType>_EntNarrative'),
      'Most mapped V2 fields live on Records.IncidentReport_EntNarrative - one narrative per report revision. Narrative Only reports use Records.NarrativeOnly instead of *_EntNarrative (see AXON_NARRATIVEONLY). Do not use Records.LatestIncidentReport_EntNarrative for this table: that view only reflects the latest report sequence for an incident (e.g. if -3 exists, narratives tied to -1 are omitted).',
      'In V2, narrative body text (AxonContent) is stored as HTML-formatted rich text rather than plain text. When queried directly from the database, the raw HTML markup is returned because it is not automatically rendered or converted to plain text.',
      'If a human-readable narrative is required for reporting, exports, or downstream integrations, the preferred solution is to expose a supported plain-text or rendered-text version of the field at the application or data-model level. If that is not available, the HTML can be converted during extraction, provided the database platform supports an HTML-to-text function.',
    ],
    joinHub: {
      hub: {
        label: 'Records.IncidentReport_EntNarrative',
        hint: 'NarrativeFriendlyId, ReportId, AuthorId, AxonContent, …',
      },
      spokes: [
        {
          id: 'Officer',
          label: 'Records.Officer',
          hint: 'Username',
          connectorText: 'IncidentReport_EntNarrative.AuthorId = Officer.Id',
        },
      ],
    },
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntNarrative views (by report form):',
        items: AXON_REPORT_FORM_ENT_NARRATIVE_VIEWS,
      },
      {
        title: 'Narrative-only reports',
        items: ['NARRATIVE report type → Records.NarrativeOnly (no *_EntNarrative child)'],
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
    columnNoteOverrides: {
      NARRATIVES: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_PROPERTYMANAGEMENTS: {
    title: 'PEP property records and storage locations',
    summary: [
      'V1 axon.PropertyManagements maps to Records.EntProperty for custody fields (status, retention, notes, author). Home and current storage location names/types come from Records.RefStorageLocation via the Id columns on EntProperty.',
      'PEP rows are entity-level, but incident and report context still route through the parent Records.<ReportType> on RelDocumentProperty / RelIncidentDocument. This mapping’s incident-from-report SQL uses IncidentReport as the sample form - pick the correct Records.<ReportType> when the related document is not a general offense.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    joinHub: {
      hub: {
        label: 'Records.EntProperty',
        hint: 'Id, PropertyFriendlyId, HomeLocationId, CurrentLocationStorageLocationId, …',
      },
      spokes: [
        {
          id: 'RefStorageLocation',
          label: 'Records.RefStorageLocation',
          hint: 'Name, Type, CreatedAt, UpdatedAt, Deleted',
          connectorText:
            'EntProperty.HomeLocationId or CurrentLocationStorageLocationId = RefStorageLocation.Id',
        },
      ],
    },
    notes: [
      'This export has no ReportNumber column. Use ReportFriendlyId from the linked incident report as `<ReportNumber>` in the sidebar SQL when deriving EntIncident.',
    ],
  },
  AXON_REPORTS: {
    title: 'Report type drives the V2 document view',
    summary:
      'V1 axon.Reports is a single view for all report kinds. V2 splits documents by form: most column mappings in this CSV use Records.IncidentReport because the sample row is GENERAL_OFFENSE (Incident Report). For any other row, use ReportType and ReportTypeName below to pick the correct Records.* view before joining report-scoped fields or ExternalId.',
    bulletSections: AXON_REPORTS_REPORT_TYPE_BULLETS,
    incidentFromReport: true,
    notes: [
      'RESTRICTED has no direct V2 column on the document view - restrictions are noted by entries on Records.Restriction.',
    ],
    columnNoteOverrides: {
      REPORTTYPE: 'See sidebar →',
      REPORTTYPENAME: 'See sidebar →',
      EXTERNALID: 'See sidebar →',
      INCIDENTNUMBER: 'See sidebar →',
      INCIDENTID: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_REPORTS_TUCSONPDAZ: {
    title: 'Report type drives the V2 document view',
    summary:
      'V1 axon.Reports_TucsonPdAz is the Tucson PD slice of axon.Reports. V2 still splits documents by form: this CSV’s sample row is GENERAL_OFFENSE, so most mapped columns target Records.IncidentReport. For other report kinds, use ReportType and ReportTypeName below to pick the correct Records.* view before joining report-scoped fields.',
    bulletSections: AXON_REPORTS_REPORT_TYPE_BULLETS,
    incidentFromReport: true,
    notes: [
      'Arizona vs UTC: V1 exposes *_Arizona and *_Indexed_Arizona columns as Arizona local wall time. V2 Records.IncidentReport stores the paired business timestamps in UTC (CreatedAt, UpdatedAt, AxonIncidentFromDate, AxonIncidentToDate, CustomUsDateReported, etc.). Columns noted “Only given in UTC” in this mapping have no separate Arizona field in V2 - derive local time from the UTC column when needed, e.g. `AT TIME ZONE \'UTC\' AT TIME ZONE \'US Mountain Standard Time\'`.',
      'RESTRICTED has no direct V2 column on the document view - restrictions are noted by entries on Records.Restriction.',
    ],
    columnNoteOverrides: {
      REPORTTYPE: 'See sidebar →',
      REPORTTYPENAME: 'See sidebar →',
      REPORTCATEGORY: 'See sidebar →',
      INCIDENTNUMBER: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_RESUME_TUCSONPDAZ: {
    title: 'Resume (Tucson) on Records.IncidentReport',
    summary: [
      'V1 axon.Resume_TucsonPdAz exposes resume text and report/incident identifiers. Mapped V2 fields live on Records.IncidentReport (CustomResumeContent, CustomUsOptionalResumeList, ReportFriendlyId, UpdatedAt, Id) and Records.EntIncident (Id, IncidentFriendlyId) for the same logical row.',
      'Tucson resume is modeled only on the Incident Report form in V2 (not a separate Records.<ReportType> family). Other report types use different custom fields on their own parent document - use ReportType routing when comparing resume-like content outside general offense.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    incidentFromReport: true,
    joinHub: {
      hub: {
        label: 'Records.IncidentReport',
        hint: 'CustomResumeContent, ReportFriendlyId, Id, UpdatedAt',
      },
      spokes: [
        {
          id: 'EntIncident',
          label: 'Records.EntIncident',
          hint: 'Id, IncidentFriendlyId',
          connectorText: 'IncidentReport.IncidentId = EntIncident.Id',
        },
      ],
    },
    notes: [
      'In V2 this custom surface is a subset of Records.IncidentReport - only rows where CustomResumeContent is not null. There is no separate Records view name for Resume_TucsonPdAz; apply that filter when reproducing the V1 table.',
      'Use ReportFriendlyId (ReportNumber, e.g. P2603040042-1) as `<ReportNumber>` in the incident-from-report queries below when resolving incident id/number via EntDocument.',
    ],
    columnNoteOverrides: {
      INCIDENTNUMBER: 'See sidebar →',
      INCIDENTID: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_TASKACTIONS: {
    title: 'Task actions (global Records views)',
    summary: [
      'V1 axon.TaskActions maps workflow actions on tasks. V2 uses Records.TaskAction (and Records.TaskActionComment for comment-only columns) - these are not split by report form. ParentNumber / IncidentNumber still tie back to a report; resolve that document’s Records.<ReportType> with AXON_REPORTS or DWFORMS when you need report-scoped fields alongside task actions.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    columnNoteOverrides: {
      INCIDENTNUMBER: 'See sidebar →',
      PARENTNUMBER: 'See sidebar →',
    },
    notes: [
      'LASTTRANSITIONEDBY in V1 is one JSON field (id + username). V2 splits it into LastTransitionedById and LastTransitionedByUserName on the same TaskAction row.',
    ],
  },
  AXON_TASKACTIONSCOMMENTS: {
    title: 'Task action comments',
    summary: [
      'V1 axon.TaskActionsComments maps comment text and metadata for task actions. V2 uses Records.TaskActionComment. Task and task-action headers remain on Records.Task and Records.TaskAction (not report-form-specific). Use ReportType routing only when joining comment rows to report-scoped entities.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    columnNoteOverrides: {
      INCIDENTNUMBER: 'See sidebar →',
      PARENTNUMBER: 'See sidebar →',
    },
  },
  AXON_TASKS: {
    title: 'Workflow tasks',
    summary: [
      'V1 axon.Tasks exposes review and workflow tasks keyed by ParentNumber and IncidentNumber. V2 uses Records.Task - a single global task table, not Records.<ReportType>_*. When you need report metadata, join ParentNumber to the resolved Records.<ReportType> parent (AXON_REPORTS / DWFORMS).',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    columnNoteOverrides: {
      PARENTNUMBER: 'See sidebar →',
      INCIDENTNUMBER: 'See sidebar →',
    },
  },
  AXON_USERS: {
    title: 'User rows on report documents',
    summary:
      'V1 axon.Users is one Snowflake view for user/partner fields on any report revision. In V2 those columns live on a form-specific *_EntUser view tied to the parent document - not always Records.IncidentReport_EntUser. Use the same ReportType / ReportTypeName routing as AXON_REPORTS to pick the parent Records.* document view, then join or select that form’s *_EntUser sibling for badge, name, email, partner id, and report-scoped timestamps.',
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Examples of Records.*_EntUser views (by report form):',
        items: AXON_REPORT_FORM_ENT_USER_VIEWS,
      },
    ],
    incidentFromReport: true,
    columnNoteOverrides: {
      INCIDENTNUMBER: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_VEHICLEIMPOUND_TUCSONPDAZ: {
    title: 'Vehicle impound (Tucson) on report AxonVehicles',
    summary:
      'V1 axon.VehicleImpound_TucsonPdAz is a Tucson PD view for impound-related vehicle fields on a report revision. This CSV targets Records.IncidentReport_AxonVehicles because the sample row is an incident report. In V2, Records.*_AxonVehicles exists only on the report forms listed below (not every custom form). Pick the matching view for Vehicle, impound fields, and report-scoped keys.',
    ...AXON_REPORT_AXON_VEHICLES_SIDEBAR,
  },
  AXON_VEHICLERECOVERYDETAILS_TUCSONPDAZ: {
    title: 'Vehicle recovery (Tucson) on report AxonVehicles',
    summary:
      'V1 axon.VehicleRecoveryDetails_TucsonPdAz is a Tucson PD view for recovery-related vehicle fields on a report revision. This CSV targets Records.IncidentReport_AxonVehicles because the sample row is an incident report. In V2, Records.*_AxonVehicles exists only on the report forms listed below. Pick the matching view for Vehicle, RecoveryDetails* fields, and report-scoped keys.',
    ...AXON_REPORT_AXON_VEHICLES_SIDEBAR,
  },
  AXON_VEHICLES: {
    title: 'Vehicles on report documents',
    summary:
      'V1 axon.Vehicles is one Snowflake view for vehicle identity and descriptive fields on any report revision. In V2 those columns live on a form-specific *_EntVehicle view - only on the parent forms listed below (not every Records.* document has EntVehicle). Use ReportType / ReportTypeName routing as AXON_REPORTS to pick the document, then the matching *_EntVehicle for VIN, plate, make/model, and report-scoped keys. Impound/recovery fields may use *_AxonVehicles where that view exists (see AXON_VEHICLEIMPOUND / VEHICLERECOVERY sidebars).',
    ...AXON_REPORT_ENT_VEHICLE_SIDEBAR,
  },
  AXON_WEAPONSUSED_TUCSONPDAZ: {
    title: 'How weapon was used (Tucson) on a report',
    summary:
      'V1 axon.WeaponsUsed_TucsonPdAz is a Tucson PD view for offense weapon-use rows on a report revision. This CSV targets Records.IncidentReport_AxonOffenses_HowWasTheWeaponUsed because the sample row is an incident report. In V2, that surface exists only under Records.IncidentReport_AxonOffenses and Records.LatestIncidentReport_AxonOffenses - not on other custom forms. Use the views below (or LatestIncidentReport when you need the latest revision only). Field interviews expose weapon use on Records.FieldInterview_CustomPniInformationHowWasTheWeaponUsed instead. IncidentNumber and IncidentId come from Records.EntIncident; resolve them from ReportNumber via the incident-from-report section below.',
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_AxonOffenses_HowWasTheWeaponUsed (incident report forms only):',
        items: AXON_REPORT_FORM_AXON_OFFENSES_HOWWASTHEWEAPONUSED_VIEWS,
      },
      {
        title: 'Other report forms (weapon use on a different view):',
        items: [
          'FIELD_INTERVIEW → Records.FieldInterview_CustomPniInformationHowWasTheWeaponUsed',
        ],
      },
    ],
    incidentFromReport: true,
    columnNoteOverrides: {
      INCIDENTNUMBER: 'See sidebar →',
      INCIDENTID: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_WARRANTS: {
    title: 'Warrant documents (Warrant report type)',
    summary: [
      'V1 axon.Warrants maps warrant header and charge fields in one Snowflake view. V2 splits report ids on Records.Warrant, warrant entity fields on Records.EntWarrant, and charge lines on Records.Warrant_EntCharge (see AXON_WARRANTSCHARGES).',
      'Warrant submissions use the Warrant report family (ReportType WARRANT, ReportNumber often contains -WR-). They are not Records.IncidentReport.',
    ],
    bulletSections: [
      {
        title: 'Primary V2 views for warrants',
        items: [
          'Records.Warrant — report document ids',
          'Records.EntWarrant — warrant number, judge, officer, status',
          'Records.Warrant_EntCharge — charge lines on the warrant document',
        ],
      },
      ...AXON_REPORTS_REPORT_TYPE_BULLETS,
    ],
    notes: [
      'Join Records.Warrant w to Records.EntWarrant ew on w.AxonWarrant = ew.Id (report fields on Warrant, warrant detail on EntWarrant).',
    ],
  },
  AXON_WARRANTSCHARGES: {
    title: 'Connecting warrant charge rows in V2',
    summary: [
      'V1 axon.WarrantsCharges is one row per charge on a warrant, with report id, warrant header fields, and charge details combined. V2 splits those across Records.Warrant_EntCharge (charge line on the warrant document), Records.EntWarrant (warrant number, type, status), Records.Warrant (report ids), and Records.EntWarrant_AxonCharges (warrant entity key on the charge link). Use the join chain below to rebuild a single logical row.',
      'Warrant charges are on the Warrant report family (Records.Warrant / Records.Warrant_EntCharge), not Records.IncidentReport_EntCharge.',
    ],
    bulletSections: [
      {
        title: 'Warrant report type',
        items: [
          'WARRANT (ReportTypeName: Warrant) → Records.Warrant',
          'Warrant charge lines → Records.Warrant_EntCharge',
          'Warrant supplement charges may use Records.WarrantSupplement_EntCharge (see AXON_CHARGES form list)',
        ],
      },
      AXON_DWFORMS_ROUTING_BULLET,
    ],
    diagram: {
      nodes: [
        {
          id: 'Warrant_EntCharge',
          label: 'Records.Warrant_EntCharge',
          hint: 'ReportFriendlyId, Id, ChargeFriendlyId, Section, Severity, Ucr',
          connectorType: 'join',
          connectorText: 'Warrant_EntCharge.ReportFriendlyId = Warrant.ReportFriendlyId',
        },
        {
          id: 'Warrant',
          label: 'Records.Warrant',
          hint: 'ReportFriendlyId, Id, AxonWarrant',
          connectorType: 'join',
          connectorText: 'Warrant.AxonWarrant = EntWarrant.Id',
        },
        {
          id: 'EntWarrant',
          label: 'Records.EntWarrant',
          hint: 'AxonWarrantNumber, AxonType, Status',
          connectorType: 'join',
          connectorText:
            'EntWarrant_AxonCharges.WarrantFriendlyId = EntWarrant.Id (V1 WarrantExternalId → WarrantFriendlyId)',
        },
        {
          id: 'EntWarrant_AxonCharges',
          label: 'Records.EntWarrant_AxonCharges',
          hint: 'WarrantFriendlyId - warrant↔charge association',
        },
      ],
    },
    notes: [
      'ReportNumber maps to Warrant_EntCharge.ReportFriendlyId; pair with Records.Warrant on the same ReportFriendlyId for document-level ids when needed.',
      'Warrant header columns (WarrantNumber, WarrantType, Status) come from EntWarrant after joining Warrant.AxonWarrant = EntWarrant.Id - same join as AXON_WARRANTS.',
    ],
  },
  AXON_VEHICLETOOFFENSE: {
    title: 'Vehicle–offense links on a report',
    summary:
      'V1 axon.VehicleToOffense is one Snowflake view for vehicle↔offense relationship rows on any report revision. V2 stores them on a form-specific *_RelVehicleToOffense view - this CSV’s sample uses Records.IncidentReport_RelVehicleToOffense. Use ReportType and ReportTypeName below to pick the parent Records.* document, then that form’s *_RelVehicleToOffense view for From/To ids, involvement, and status fields.',
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Examples of Records.*_RelVehicleToOffense views (by report form):',
        items: AXON_REPORT_FORM_REL_VEHICLE_TO_OFFENSE_VIEWS,
      },
    ],
    incidentFromReport: true,
    columnNoteOverrides: {
      INCIDENTNUMBER: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_REJECTEDREPORT_TUCSONPDAZ: {
    title: 'Rejected reports - V1 TaskActions slice vs V2 TaskAction query',
    summary: [
      'The V1 Data Store view axon.RejectedReport_TucsonPdAz was a Tucson-specific subset of dw.TaskActions: backward workflow transitions on draft reports where the user who rejected the report is not the report owner. V1 pulled owner, rejector, and comment text from TaskActions.RawData JSON.',
      'In V2, typed columns on Records.TaskAction replace most JSON_VALUE paths. Records.TaskActionComment holds comment text and often IncidentId; parent report ids and incident number stay on TaskAction so rows still appear when there is no comment. COALESCE(TaskActionComment.IncidentId, EntIncident.Id) matches V1 when the comment row lacks an incident id.',
      'The CROSS APPLY on Records.EntTask_AxonActions picks the embedded backward action (Direction = 2) that best matches the TaskAction row - see the V2 query below. Per-column CSV mappings are simplified; the sidebar queries are the source of truth for filters and joins.',
    ],
    joinHub: {
      hub: {
        label: 'Records.TaskAction',
        hint: 'UserId, LastTransitionedById, ParentId, IncidentNumber, WorkflowStateId',
      },
      spokes: [
        {
          id: 'TaskActionComment',
          label: 'Records.TaskActionComment',
          hint: 'Comments, IncidentId',
          connectorText: 'TaskActionComment.TaskActionId = TaskAction.Id (LEFT JOIN)',
        },
        {
          id: 'EntIncident',
          label: 'Records.EntIncident',
          hint: 'Id, IncidentFriendlyId',
          connectorText:
            'EntIncident.IncidentFriendlyId = TaskAction.IncidentNumber when TaskActionComment.IncidentId IS NULL',
        },
        {
          id: 'EntTask_AxonActions',
          label: 'Records.EntTask_AxonActions',
          hint: 'Direction, OwnerId, StateId, CreatedAt#1',
          connectorText:
            'EntTask_AxonActions.TaskId = TaskAction.TaskId AND Direction = 2 (backward); see V2 CROSS APPLY',
        },
      ],
    },
    sqlExamples: {
      title: 'V1 create script vs V2 equivalent',
      items: [
        {
          title: 'V1 - Tucson subset of dw.TaskActions',
          sql: `SELECT
    ta.IncidentId,
    ta.IncidentNumber,
    ta.Parentid AS ReportId,
    ta.ParentNumber AS ReportNumber,
    JSON_VALUE(ta.rawdata, '$.owner.id') AS ReportAuthorID,
    JSON_VALUE(ta.rawdata, '$.owner.username') AS ReportAuthor,
    JSON_VALUE(ta.rawdata, '$.lastTransitionedBy.id') AS RejectedByID,
    JSON_VALUE(ta.rawdata, '$.lastTransitionedBy.username') AS RejectedBy,
    JSON_VALUE(c.[value], '$.comment') AS Comment,
    TRY_CONVERT(DATETIMEOFFSET, ta.TaskActionCreatedAt)
        AT TIME ZONE 'US Mountain Standard Time' AS TaskActionArizonaTime
FROM dw.TaskActions ta
    OUTER APPLY OPENJSON(RawData, '$.comments') AS c
WHERE JSON_VALUE(ta.rawdata, '$.direction') = 'BACKWARDS'
    AND JSON_VALUE(ta.rawdata, '$.workflowState.type') = 'DRAFT'
    AND JSON_VALUE(ta.rawdata, '$.lastTransitionedBy.username')
        <> JSON_VALUE(ta.rawdata, '$.owner.username');`,
        },
        {
          title: 'V2 - Records.TaskAction equivalent',
          sql: `SELECT
    COALESCE(tac.IncidentId, ei.Id) AS IncidentId,
    ta.IncidentNumber,
    ta.ParentId AS ReportId,
    ta.ParentNumber AS ReportNumber,
    ta.UserId AS ReportAuthorID,
    ta.UserName AS ReportAuthor,
    ta.LastTransitionedById AS RejectedByID,
    ta.LastTransitionedByUserName AS RejectedBy,
    tac.Comments AS Comment,
    CONVERT(
        datetime2,
        ta.TaskActionCreatedAt
            AT TIME ZONE 'UTC'
            AT TIME ZONE 'US Mountain Standard Time'
    ) AS TaskActionArizonaTime
FROM Records.TaskAction ta
CROSS APPLY
(
    SELECT TOP (1)
        etaa.Id AS MatchedActionId,
        etaa.TaskId,
        etaa.Direction,
        etaa.OwnerId,
        etaa.StateId,
        etaa.LastTransitionedById,
        etaa.CreatedAt,
        etaa.CreatedAt#1
    FROM Records.EntTask_AxonActions etaa
    WHERE
        etaa.TaskId = ta.TaskId
        AND etaa.Direction = 2
        AND etaa.LastTransitionedById = ta.LastTransitionedById
        AND etaa.OwnerId = ta.UserId
        AND etaa.StateId = ta.WorkflowStateId
    ORDER BY
        ABS(
            DATEDIFF_BIG(
                millisecond,
                etaa.CreatedAt#1,
                ta.TaskActionCreatedAt
            )
        ),
        etaa.Id
) matched
LEFT JOIN Records.TaskActionComment tac
    ON tac.TaskActionId = ta.Id
LEFT JOIN Records.EntIncident ei
    ON tac.IncidentId IS NULL
   AND ei.IncidentFriendlyId = ta.IncidentNumber
WHERE
    ta.WorkflowStateId = 'DRAFT'
    AND ta.LastTransitionedByUserName <> ta.UserName;`,
        },
      ],
    },
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    notes: [
      'ParentNumber on TaskAction is the rejected report’s ReportNumber. Join to Records.<ReportType> from the sidebar lists - not always Records.IncidentReport.',
      'V1 filter direction = BACKWARDS maps to EntTask_AxonActions.Direction = 2 in V2 (0 = null/unspecified, 1 = forwards, 2 = backwards).',
      'V1 workflowState.type = DRAFT maps to TaskAction.WorkflowStateId = \'DRAFT\'.',
      'V1 compared lastTransitionedBy.username to owner.username; V2 uses LastTransitionedByUserName <> UserName on TaskAction.',
    ],
    columnNoteOverrides: {
      INCIDENTID: 'See sidebar →',
      INCIDENTNUMBER: 'See sidebar →',
      REPORTID: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
      REJECTEDBYID: 'See sidebar →',
      REJECTEDBY: 'See sidebar →',
      COMMENT: 'See sidebar →',
      TASKACTIONARIZONATIME: 'See sidebar →',
    },
  },
  AXON_PROPERTIES: {
    title: 'Property entities on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.Properties is one Snowflake view for property descriptors on any report revision. V2 stores property rows on Records.<ReportType>_EntProperty with extended fields on Records.<ReportType>_AxonProperties where that child exists for the form.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntProperty views (by report form):',
        items: AXON_REPORT_FORM_ENT_PROPERTY_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PROPERTYTOOFFENSE: {
    title: 'Property–offense links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PropertyToOffense stores embedded relation rows in one warehouse view. V2 uses form-specific Records.<ReportType>_RelPropertyToOffense (and property/offense entities on the same form). Resolve the parent document, then join the matching *_Rel* view on ReportId and endpoint Ids.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntProperty / *_EntOffense views (entity endpoints):',
        items: [
          ...AXON_REPORT_FORM_ENT_PROPERTY_VIEWS.slice(0, 4),
          '…plus the matching Records.*_EntOffense view on the same form (see AXON_OFFENSES).',
        ],
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_RECORDSLOCATIONS: {
    title: 'Report-scoped locations',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.RecordsLocations flattens geocoded address fields per report row. V2 stores locations on Records.<ReportType>_EntLocation. Attach to the parent report with both ReportId and location Id on that form’s parent document - not ReportId alone (same composite-key rule as AXON_INCIDENTS).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntLocation views (by report form):',
        items: AXON_REPORT_FORM_ENT_LOCATION_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PERSONTOARREST: {
    title: 'Person–arrest links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PersonToArrest is one warehouse view of person↔arrest junction rows. V2 uses Records.<ReportType>_RelPersonToArrest scoped to the parent report document (see DWPERSONTOARREST for the full list).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_RelPersonToArrest views (by report form):',
        items: AXON_REPORT_FORM_REL_PERSON_TO_ARREST_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PERSONTOOFFENSE: {
    title: 'Person–offense links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PersonToOffense flattens involvement and link metadata. V2 stores rows on Records.<ReportType>_RelPersonToOffense. Use DW_ENTITYRELATIONS patterns for join keys (ReportId + form-prefixed From/To ids).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_RelPersonToOffense views (by report form):',
        items: AXON_REPORT_FORM_REL_PERSON_TO_OFFENSE_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PERSONTOLOCATION: {
    title: 'Person–location links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PersonToLocation links people to report locations in one view. V2 uses Records.<ReportType>_RelPersonToLocation when that junction exists on the resolved parent form. Master person↔location links may also use Records.RelPersonLocation (entity-level).',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PERSONTOVEHICLE: {
    title: 'Person–vehicle links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PersonToVehicle is one junction view. V2 uses Records.<ReportType>_RelPersonToVehicle on forms that model that link (commonly incident report family). Pair with Records.*_EntPerson and Records.*_EntVehicle on the same parent form.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Related entity views on the same form:',
        items: [
          'Records.*_EntPerson — see AXON_PERSONS',
          'Records.*_EntVehicle — see AXON_VEHICLES',
        ],
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PERSONTOPROPERTY: {
    title: 'Person–property links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PersonToProperty stores embedded person↔property rows. V2 uses Records.<ReportType>_RelPersonToProperty when exposed on that form. Join person and property entities on the same Records.<ReportType> parent.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_PERSONTOPERSON: {
    title: 'Person–person links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PersonToPerson stores relationship rows between two people on a report. V2 uses Records.<ReportType>_RelPersonToPerson. Some person↔subdocument patterns instead use Records.*_RelPersonToSubDocument (DWRELATIONS).',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_ORGANIZATIONS: {
    title: 'Organizations on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO.replace('Records.IncidentReport_*', 'Records.<ReportType>_EntOrganization'),
      'V1 axon.Organizations is one view for organization entities tied to reports. V2 stores organizations on form-specific Records.<ReportType>_EntOrganization when that entity exists on the parent form.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_ORGANIZATIONTOVEHICLE: {
    title: 'Organization–vehicle links on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.OrganizationToVehicle stores junction metadata in one warehouse view. V2 uses Records.<ReportType>_RelOrganizationToVehicle on forms that expose it (often incident report). Resolve the parent form first.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_OFFENSEWEAPONSUSED: {
    title: 'Offense weapon-use rows',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'Same pattern as AXON_WEAPONSUSED_TUCSONPDAZ: weapon-use columns hang under Records.<ReportType>_AxonOffenses_HowWasTheWeaponUsed on incident-report forms; field interviews use a different custom view. Resolve ReportType before joining.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_AxonOffenses_HowWasTheWeaponUsed:',
        items: AXON_REPORT_FORM_AXON_OFFENSES_HOWWASTHEWEAPONUSED_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_MEDICAL_TUCSONPDAZ: {
    title: 'Medical / injury parties on a report',
    summary: [
      AXON_REPORT_SCOPED_INTRO.replace('Records.IncidentReport_*', 'Records.<ReportType>_AxonParties'),
      'V1 axon.Medical_TucsonPdAz is Tucson-specific injury and medical assessment fields on a report party. V2 maps them to Records.IncidentReport_AxonParties for general-offense samples; other forms use that form’s *_AxonParties or related party child views when present.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
  },
  AXON_OFFICERS: {
    title: 'Officer directory (not report-form-specific)',
    summary: [
      'V1 axon.Officers maps officer identity fields from report-scoped rows. V2 stores the officer entity once on Records.Officer (Id, Username, BadgeNumber, names). Report forms reference officers by AuthorId or user foreign keys on Records.<ReportType>_EntUser - see AXON_USERS for form-specific *_EntUser siblings.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    notes: ['dw.Officers RawData → Records.Officer is documented on DWOFFICERS.'],
  },
  AXON_PROPERTIESRECOVERYDETAILS: {
    title: 'Recovery fields on AxonProperties, friendly id on EntProperty',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.PropertiesRecoveryDetails combines recovery metadata with property identifiers. In V2, recovery fields live on Records.<ReportType>_AxonProperties. PropertyFriendlyId is on Records.<ReportType>_EntProperty - tie with AxonProperties.Property = EntProperty.Id on the same form.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntProperty views (by report form):',
        items: AXON_REPORT_FORM_ENT_PROPERTY_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
    joinHub: {
      hub: {
        label: 'Records.IncidentReport_AxonProperties',
        hint: 'Property, RecoveryDetailsRecoveryDate, RecoveryDetailsNote, …',
      },
      spokes: [
        {
          id: 'EntProperty',
          label: 'Records.IncidentReport_EntProperty',
          hint: 'Id, PropertyFriendlyId',
          connectorText: 'AxonProperties.Property = EntProperty.Id',
        },
      ],
    },
    notes: [
      'RecoveryDate timezone variants (Arizona, Central, Eastern, Mountain, Pacific) exist in V1/Snowflake only; V2 exposes UTC via RecoveryDetailsRecoveryDate on AxonProperties.',
    ],
    columnNoteOverrides: {
      PROPERTYFRIENDLYID: 'See sidebar →',
    },
  },
  AXON_PERSONSENTITYRELATIONS: {
    title: 'Document–person links and canonical EntPerson',
    summary: [
      'V1 axon.PersonsEntityRelations rows describe how a person entity relates to a document. In V2, the relationship keys live on Records.RelDocumentPerson (FromId, ToId, RelationId, RelationType). Canonical person identifiers on this table resolve through RelDocumentPerson.ToId joined to Records.EntPerson.',
      'RelDocumentPerson.FromId is the parent report document id on Records.<ReportType>. Resolve ReportType before joining transactional person fields on that form’s Records.<ReportType>_EntPerson views (AXON_PERSONS).',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntPerson views (by report form):',
        items: AXON_REPORT_FORM_ENT_PERSON_VIEWS,
      },
    ],
    joinHub: {
      hub: {
        label: 'Records.RelDocumentPerson',
        hint: 'FromId, ToId, RelationId, RelationType',
      },
      spokes: [
        {
          id: 'EntPerson',
          label: 'Records.EntPerson',
          hint: 'Id, PersonFriendlyId',
          connectorText: 'RelDocumentPerson.ToId = EntPerson.Id',
        },
      ],
    },
    notes: [
      'CanonicalExternalId and CanonicalPersonNumber map to Records.EntPerson (Id and PersonFriendlyId). FromExternalId and ToExternalId map to FromId and ToId on RelDocumentPerson.',
    ],
  },
  AXON_PERSONS: {
    title: 'Canonical vs transactional person records',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'When Axon links a transactional person to a canonical (deduplicated) person, that relationship is modeled in Records.RelCanonicalDuplicate - not as extra columns on the same EntPerson row.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntPerson views (by report form):',
        items: AXON_REPORT_FORM_ENT_PERSON_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
    diagram: {
      nodes: [
        {
          id: 'CanonicalEntPerson',
          label: 'Records.IncidentReport_EntPerson (canonical)',
          hint: 'Id, PersonFriendlyId',
          connectorType: 'join',
          connectorText: 'RelCanonicalDuplicate.FromId = canonical EntPerson.Id',
        },
        {
          id: 'RelCanonicalDuplicate',
          label: 'Records.RelCanonicalDuplicate',
          hint: 'FromId, ToId',
          connectorType: 'join',
          connectorText: 'RelCanonicalDuplicate.ToId = transactional EntPerson.Id',
        },
        {
          id: 'TransactionalEntPerson',
          label: 'Records.IncidentReport_EntPerson (transactional)',
          hint: 'Id, PersonFriendlyId, AxonLastName, …',
        },
      ],
    },
    notes: [
      'CanonicalExternalId and CanonicalPersonNumber (marked * in the mapping) refer to the canonical side of the link. PersonExternalId maps to RelCanonicalDuplicate.ToId; the canonical person’s Id is FromId.',
    ],
    columnNoteOverrides: {
      CANONICALEXTERNALID: 'See sidebar →',
      CANONICALPERSONNUMBER: 'See sidebar →',
      PERSONEXTERNALID: 'See sidebar →',
    },
  },
  AXON_PERSONALIASES: {
    title: 'PersonId vs PersonFriendlyId',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1/Snowflake PersonId (numeric Axon person identifier on axon.PersonAliases) has no direct column on Records.IncidentReport_EntPerson_AxonAliases. In V2, the human-facing person key is PersonFriendlyId on Records.EntPerson, reached through the form-specific *_EntPerson view - not as a field on the alias row itself.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntPerson views (by report form):',
        items: AXON_REPORT_FORM_ENT_PERSON_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
    columnNoteOverrides: {
      PERSONID: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
  },
  AXON_OFFENSES: {
    title: 'Offense rows pull from several V2 views',
    summary: [
      AXON_REPORT_SCOPED_INTRO,
      'V1 axon.Offenses flattened offense, charge, location, and incident-report fields into one Snowflake row. In V2 those values split across Records.<ReportType>_EntOffense, *_AxonOffenses, *_EntCharge, *_EntLocation, and the parent Records.<ReportType> document. The join hub below uses IncidentReport as the example form.',
    ],
    bulletSections: [
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
      {
        title: 'Records.*_EntOffense views (by report form):',
        items: AXON_REPORT_FORM_ENT_OFFENSE_VIEWS,
      },
    ],
    ...AXON_REPORT_SCOPED_COLUMNS,
    joinHub: {
      hub: {
        label: 'Records.IncidentReport_EntOffense',
        hint: 'Id, ReportFriendlyId, AxonCompletion, AxonNibrsUcrCode, …',
      },
      spokes: [
        {
          id: 'AxonOffenses',
          label: 'Records.IncidentReport_AxonOffenses',
          hint: 'AxonUcr, AxonSeverity',
          connectorText: 'Linked to the same offense entity as EntOffense',
        },
        {
          id: 'EntCharge',
          label: 'Records.IncidentReport_EntCharge',
          hint: 'AxonShortDescription',
          connectorText: 'Offense-to-charge relationship (see OffenseRawData OffenseToCharge in V1)',
        },
        {
          id: 'EntLocation',
          label: 'Records.IncidentReport_EntLocation',
          hint: 'AxonLat, AxonLon, AxonStreetName, …',
          connectorText:
            'Attach to the parent report with both ReportId and Id on Records.IncidentReport - not ReportId alone',
        },
        {
          id: 'IncidentReport',
          label: 'Records.IncidentReport',
          hint: 'AxonIncidentFromDate, AxonClearedExceptionally, AxonDomesticViolenceFlag, …',
          connectorText: 'ReportFriendlyId / report keys shared with EntOffense',
        },
      ],
    },
    notes: [
      'Timezone-specific Occurred* columns exist in V1/Snowflake only; V2 exposes UTC incident dates on Records.IncidentReport.',
    ],
  },
  AXON_NARRATIVEONLY: {
    title: 'Narrative Only report document',
    summary: [
      'V1 axon.NarrativeOnly maps to narrative-only report submissions. V2 uses the parent document Records.NarrativeOnly directly - not Records.IncidentReport and not an *_EntNarrative child view.',
      'In V2, the narrative is stored as HTML-formatted rich text rather than plain text. When queried directly from the database, the raw HTML markup is returned because it is not automatically rendered or converted to plain text.',
    ],
    bulletSections: [
      {
        title: 'Report type for this table',
        items: ['ReportType NARRATIVE / Narrative Only → Records.NarrativeOnly'],
      },
      ...AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ],
    columnNoteOverrides: {
      FORMNARRATIVE: 'See sidebar →',
      REPORTNUMBER: 'See sidebar →',
    },
    incidentFromReport: true,
  },
  AXON_MOSTRECENTGENERALOFFENSE: {
    title: 'Latest incident report + related V2 views',
    summary: [
      'V1 axon.MostRecentGeneralOffense surfaces one row per incident’s latest general-offense report. Most V2 columns live on Records.LatestIncidentReport (only the newest report revision for that incident - older sequence numbers such as -1 do not appear when a newer version exists).',
      'Records.LatestIncidentReport* views apply to the Incident Report form family only. Other report types keep their own parent document (Records.Form4C, Records.TRACSCitation, …) without a Latest* sibling - use AXON_REPORTS / DWFORMS routing per row.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    joinHub: {
      hub: {
        label: 'Records.LatestIncidentReport',
        hint: 'ReportFriendlyId, IncidentFriendlyId, AuthorId, AxonPurpose, …',
      },
      spokes: [
        {
          id: 'Officer',
          label: 'Records.Officer',
          hint: 'Username',
          connectorText: 'LatestIncidentReport.AuthorId = Officer.Id',
        },
        {
          id: 'EntIncident',
          label: 'Records.EntIncident',
          hint: 'AxonClearedExceptionally',
          connectorText: 'LatestIncidentReport.IncidentId = EntIncident.Id',
        },
      ],
    },
    notes: [
      'Timezone-specific CreatedAt and Occurred* columns (Arizona, Central, Eastern, Mountain, Pacific) exist in V1/Snowflake only - V2 exposes the UTC fields on LatestIncidentReport.',
      'ISDRAFT and ReportDateIndicator use boolean strings in V1 (TRUE/FALSE) but 0/1 in V2 (IsDraft, AxonReportDateIndicator).',
      'RESTRICTED has no direct V2 column on the document view - restrictions are noted by entries on Records.Restriction.',
    ],
  },
  AXON_METHODOFTRANSPORTATION_TUCSONPDAZ: {
    title: 'How the V2 views relate',
    summary: [
      AXON_REPORT_SCOPED_INTRO.replace('Records.IncidentReport_*', 'Records.<ReportType>_AxonParties'),
      'Person involvement for this Tucson slice commonly joins Records.IncidentReport_RelPersonToOffense and Records.IncidentReport_AxonParties_MethodofTransportation on the same parent form.',
    ],
    bulletSections: AXON_REPORT_TYPE_SIDEBAR_BULLETS,
    ...AXON_REPORT_SCOPED_COLUMNS,
    diagram: {
      nodes: [
        {
          id: 'MethodofTransportation',
          label: 'Records.IncidentReport_AxonParties_MethodofTransportation',
          hint: 'ReportFriendlyId, ParentId',
          connectorType: 'join',
          connectorText:
            'MethodofTransportation.ReportFriendlyId = RelPersonToOffense.ReportFriendlyId AND MethodofTransportation.ParentId = RelPersonToOffense.IncidentReport_FromEntPersonId',
        },
        {
          id: 'RelPersonToOffense',
          label: 'Records.IncidentReport_RelPersonToOffense',
          hint: 'AxonInvolvement',
          connectorType: 'join',
          connectorText:
            'Same report + person keys tie back to Records.IncidentReport_AxonParties for MethodofTransportationList',
        },
        {
          id: 'AxonParties',
          label: 'Records.IncidentReport_AxonParties',
          hint: 'MethodofTransportationList',
        },
      ],
    },
    notes: [
      'METHODOFTRANSPORTATION in this mapping targets MethodofTransportationList on Records.IncidentReport_AxonParties. The same values can also appear as individual rows on Records.IncidentReport_AxonParties_MethodofTransportation.',
    ],
  },
  DWFORMS: {
    title: 'DWFORMS',
    v1View: 'dw.Forms',
    snowflakeTable: 'DWFORMS',
    pageLead: 'ReportNumber → V2 Records document view',
    summary: [
      'V1 dw.Forms is one Snowflake view for every submitted form row. V2 does not have a single Forms view - each report type is a separate Records.* parent document (IncidentReport, Form4C, TRACSCitation, …) with its own child views.',
      'There is no flat Snowflake-column ↔ V2-column map for dw.Forms. Match ReportNumber patterns below to the parent Records.* document, then join child views the same way you would for AXON_REPORTS or AXON_USERS.',
    ],
    bulletSections: [
      {
        title: 'Prefix rules (ReportNumber LIKE …)',
        items: [
          "P% → Records.IncidentReport or Records.NarrativeOnly",
          "S% → Records.IncidentReport or Records.NarrativeOnly (South Tucson)",
          "U% → Records.IncidentReport or Records.NarrativeOnly (UA)",
          "B% → Records.IncidentReport or Records.NarrativeOnly (STFD)",
          "W% → Records.IncidentReport or Records.NarrativeOnly (web)",
          "T% → Records.IncidentReport or Records.NarrativeOnly (web)",
          "C% → Records.IncidentReport (citation on incident report)",
          "F% / L% → Records.IncidentReport (misc)",
          "E% → Records.EntCallForService",
        ],
      },
      {
        title: 'Infix tokens (ReportNumber contains …)',
        items: [
          "-CS- → Records.DetectivesOnlyClosingSupplement",
          "-TWX- → Records.RecordsOnlyTWXForm",
          "-FORM- → Records.LivescanNameCheck (not FORM4C)",
          "-FORM4C- → Records.Form4C",
          "-FI- → Records.FieldInterview",
          "-IFAK- → Records.IFAKReplacement",
          "-TRACS- → Records.TRACSCitation",
          "-GME- → Records.GangMemberEval",
          "-NIBN- → Records.NIBINLeads",
          "-DISPO- → Records.CourtDispositionReport",
          "-WR- → Records.Warrant",
          "-WSUP- → Records.WarrantSupplement",
          "-DEF- → Records.Deflection",
          "-RAJ- → Records.RunawayJuvenile",
          "-CCS- → Records.ColdCaseSummary",
          "-SM- → Records.SocialMedia",
          "-ST- → Records.SexTrafficking",
          "-CANVASS- → Records.SpecialCircumstancesCanvass",
          "-ATF- → Records.ATFCrimeGun",
          "-MVF- → Records.MotorVehicleFatalities",
          "-CID- → Records.CIDForm",
        ],
      },
      {
        title: 'Legacy numeric web ReportNumbers',
        items: [
          '[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9] | e.g. 2301110025-1',
          '[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9] | e.g. 230111025-1',
          '[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9] | e.g. 23011125-1',
        ],
      },
    ],
    notes: [
      'TRACS collision reports use Records.TRACSCollision - look for collision-specific ReportNumbers separately if they are not covered by -TRACS-.',
    ],
  },
  DWINCIDENTS: {
    title: 'DWINCIDENTS',
    v1View: 'dw.Incidents',
    snowflakeTable: 'DWINCIDENTS',
    pageLead: 'V1 RawData JSON → V2 Records views',
    summary: [
      'V1 dw.Incidents stores much of the incident payload in RawData as JSON. For incident numbers starting with P% (and related incident-centric rows), V2 normalizes that material into typed Records.* views - usually in three areas: call-for-service linkage, related report documents, and core incident/location fields.',
      'Start from Records.EntIncident.IncidentFriendlyId (V1 IncidentNumber). There is no single V2 view that replays the whole RawData document; work through the sections below.',
    ],
    contentSections: [
      {
        title: 'Call for service',
        summary:
          'The RawData call-for-service block maps to Records.EntCallForService and child views. From the incident, follow RelIncidentCallForService to the CFS entity, then open form-specific children for call logs, officers, participants, and related data.',
        diagram: {
          nodes: [
            {
              id: 'EntIncident',
              label: 'Records.EntIncident',
              hint: 'IncidentFriendlyId (IncidentNumber)',
              connectorType: 'join',
              connectorText: 'RelIncidentCallForService.FromId = EntIncident.Id',
            },
            {
              id: 'RelIncidentCallForService',
              label: 'Records.RelIncidentCallForService',
              hint: 'Incident ↔ CFS junction',
              connectorType: 'join',
              connectorText: 'RelIncidentCallForService.ToId = EntCallForService.Id',
            },
            {
              id: 'EntCallForService',
              label: 'Records.EntCallForService',
              hint: 'CallForServiceFriendlyId - main CFS row',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Child views (join on CallForService / parent keys)',
            items: [
              'Records.EntCallForService_CustomAxonCallLogs - call log entries',
              'Records.EntCallForService_CustomAxonOfficers - officer list',
              'Records.EntCallForService_CustomAxonParticipants - participants',
              'Records.EntCallForService_EntLocation - location on the CFS',
              'Records.EntCallForService_EntUser - user fields on the CFS',
            ],
          },
        ],
      },
      {
        title: 'documentsV2 (related reports)',
        summary:
          'The RawData documentsV2 array corresponds to report documents tied to the incident. Resolve Records.EntDocument rows (ReportFriendlyId) through RelIncidentDocument from EntIncident.Id.',
        sqlExamples: {
          title: 'ReportFriendlyId from IncidentFriendlyId',
          items: [
            {
              title: 'All document ReportFriendlyIds on an incident',
              sql: `SELECT d.ReportFriendlyId
FROM Records.EntDocument AS d
WHERE d.Id IN (
    SELECT rid.ToId
    FROM Records.RelIncidentDocument AS rid
    WHERE rid.FromId IN (
        SELECT ei.Id
        FROM Records.EntIncident AS ei
        WHERE ei.IncidentFriendlyId = '<IncidentFriendlyId>'
    )
);`,
            },
          ],
        },
        notes: [],
      },
      {
        title: 'Incident details',
        summary:
          'Header-level incident fields and primary location live on Records.EntIncident. Join Records.EntLocation on EntIncident.IncidentLocationId = EntLocation.Id for the incident location payload (aliases and address fields on child views as needed).',
        diagram: {
          nodes: [
            {
              id: 'EntIncident',
              label: 'Records.EntIncident',
              hint: 'Incident details, IncidentLocationId',
              connectorType: 'join',
              connectorText: 'EntIncident.IncidentLocationId = EntLocation.Id',
            },
            {
              id: 'EntLocation',
              label: 'Records.EntLocation',
              hint: 'Primary incident location',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Common location extensions',
            items: ['Records.EntLocation_AxonAliases - location aliases on the incident location'],
          },
        ],
      },
    ],
    notes: [
      'Other EntIncident children (restrictions, case links, etc.) may apply depending on which RawData keys are populated - this page covers the three main buckets called out for migration.',
    ],
  },
  DWNARRATIVES: {
    title: 'DWNARRATIVES',
    v1View: 'dw.Narratives',
    snowflakeTable: 'DWNARRATIVES',
    pageLead: 'V1 RawData JSON → V2 narrative views',
    summary: [
      'V1 dw.Narratives stores incident-related narrative payloads in RawData as JSON rather than a flat column map. In V2, narrative text and metadata are modeled on either the Narrative Only report document itself or on a form-specific *_EntNarrative child view tied to a parent Records.* report.',
      'There is no single V2 view that replays the whole RawData document. Resolve the report (ReportNumber / document type), then read narratives from Records.NarrativeOnly or the matching Records.<ReportType>_EntNarrative.',
    ],
    contentSections: [
      {
        title: 'Narrative Only reports',
        summary:
          'When the submitted form is a Narrative Only report (ReportType NARRATIVE), narrative body and report fields live on Records.NarrativeOnly - not on an *_EntNarrative child. Compare AXON_NARRATIVEONLY for column-level mappings.',
        diagram: {
          nodes: [
            {
              id: 'NarrativeOnly',
              label: 'Records.NarrativeOnly',
              hint: 'ReportFriendlyId, AxonNarrative, CreatedAt, UpdatedAt',
            },
          ],
        },
      },
      {
        title: 'Narratives on other report types',
        summary:
          'For general offense, field interview, TRACS, warrant supplement, and other typed reports, each narrative row sits on Records.<ParentForm>_EntNarrative for that document revision. Use DWFORMS ReportNumber routing to pick the parent Records.* view, then join or query the sibling *_EntNarrative view on ReportId / narrative keys.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix patterns → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS → parent Records.* document',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'e.g. IncidentReport, FieldInterview, TRACSCitation',
              connectorType: 'join',
              connectorText: 'ReportId / ReportFriendlyId on parent and *_EntNarrative',
            },
            {
              id: 'EntNarrative',
              label: 'Records.<ReportType>_EntNarrative',
              hint: 'AxonContent, AuthorId, NarrativeFriendlyId, …',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_EntNarrative views in V2 (data dictionary)',
            items: [
              'Records.CaseSummary_EntNarrative',
              'Records.FieldInterview_EntNarrative',
              'Records.IncidentReport_EntNarrative',
              'Records.LatestIncidentReport_EntNarrative',
              'Records.RunawayJuvenile_EntNarrative',
              'Records.SocialMedia_EntNarrative',
              'Records.TRACSCitation_EntNarrative',
              'Records.TRACSCollision_EntNarrative',
              'Records.WarrantSupplement_EntNarrative',
            ],
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'After the parent Records.* document is known, use Records.NarrativeOnly when that parent is Narrative Only; otherwise use that form’s *_EntNarrative view from the list above (when it exists for that report type).',
        ],
      },
    ],
    notes: [
      'Prefer Records.IncidentReport_EntNarrative (or the form-specific EntNarrative) for a specific report revision. Records.LatestIncidentReport_EntNarrative only includes the newest incident report sequence (-3 omits narratives on -1, etc.).',
      'Narrative body text (AxonContent) is often HTML in V2; see AXON_NARRATIVES sidebar notes for plain-text export considerations.',
    ],
  },
  DWOFFICERS: {
    title: 'DWOFFICERS',
    v1View: 'dw.Officers',
    snowflakeTable: 'DWOFFICERS',
    pageLead: 'V1 RawData JSON → Records.Officer',
    summary: [
      'V1 dw.Officers stores officer identity and directory fields inside RawData as JSON. V2 flattens that payload into typed columns on Records.Officer (username, badge, name, email, district, rank, Id, and related fields).',
      'There is no per-column Snowflake map for dw.Officers on this site. Use Records.Officer as the single V2 target and join Records.Officer.Id from report or entity AuthorId / user foreign keys elsewhere in Records.*',
    ],
    contentSections: [
      {
        title: 'V2 target',
        summary:
          'One Records.Officer row per officer entity. Report and form views reference officers by Id (for example AuthorId on narratives or reports) and surface Username via join to Records.Officer.',
        diagram: {
          nodes: [
            {
              id: 'dwOfficers',
              label: 'dw.Officers',
              hint: 'RawData JSON (V1 warehouse)',
              connectorType: 'derived',
              connectorText: 'Flattened officer entity',
            },
            {
              id: 'RecordsOfficer',
              label: 'Records.Officer',
              hint: 'Id, Username, BadgeNumber, FirstName, LastName, Email, …',
            },
          ],
        },
      },
    ],
    notes: [
      'Column-level V1 axon.Officers → Records.Officer mappings live in AXON_OFFICERS when you need field-by-field parity from the axon schema.',
    ],
  },
  DWPERSONTOARREST: {
    title: 'DWPERSONTOARREST',
    v1View: 'dw.PersonToArrest',
    snowflakeTable: 'DWPERSONTOARREST',
    pageLead: 'dw.PersonToArrest → Records.*_RelPersonToArrest',
    summary: [
      'V1 dw.PersonToArrest is a single warehouse view of person↔arrest link rows (ReportNumber, FromExternalId, ToExternalId, timestamps, etc.). V2 models the same relationships on form-specific Records.<ReportType>_RelPersonToArrest views scoped to the parent report document.',
      'Row shape and keys are nearly identical once you pick the correct *_RelPersonToArrest for the report type. Not every Records.* form exposes this relation view - only the report families listed below.',
    ],
    contentSections: [
      {
        title: 'Pick the V2 relation view',
        summary:
          'Use DWFORMS ReportNumber rules to determine the parent Records.* document (IncidentReport, Form4C, TRACSCitation, …). Query that form’s Records.<ReportType>_RelPersonToArrest on ReportFriendlyId / ReportId and the form-prefixed From/To arrest link columns (for example IncidentReport_FromEntPersonId and IncidentReport_ToEntArrestId on IncidentReport).',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'Parent report document',
              connectorType: 'join',
              connectorText: 'ReportId / ReportFriendlyId',
            },
            {
              id: 'RelPersonToArrest',
              label: 'Records.<ReportType>_RelPersonToArrest',
              hint: 'Person ↔ arrest link on that form',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_RelPersonToArrest views in V2 (data dictionary)',
            items: [
              'Records.CourtDispositionReport_RelPersonToArrest',
              'Records.Form4C_RelPersonToArrest',
              'Records.IncidentReport_RelPersonToArrest',
              'Records.LatestIncidentReport_RelPersonToArrest',
              'Records.TRACSCitation_RelPersonToArrest',
              'Records.TRACSCollision_RelPersonToArrest',
              'Records.WarrantSupplement_RelPersonToArrest',
            ],
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Map each dw.PersonToArrest row to the *_RelPersonToArrest view that matches the resolved parent form (not every custom form has arrests or this junction).',
        ],
      },
    ],
    notes: [
      'For a specific report revision use Records.IncidentReport_RelPersonToArrest (or the matching form-specific view). Records.LatestIncidentReport_RelPersonToArrest only reflects the newest report sequence for the incident.',
      'Field-level V1 axon.PersonToArrest → V2 column names (including incident derivation) are documented on AXON_PERSONTOARREST.',
    ],
  },
  DWRELATIONS: {
    title: 'DWRELATIONS',
    v1View: 'dw.Relations',
    snowflakeTable: 'DWRELATIONS',
    pageLead: 'dw.Relations → Records.*_RelPersonToSubDocument',
    summary: [
      'V1 dw.Relations is one warehouse view for person↔sub-document link rows across report types (ReportNumber, FromExternalId, ToExternalId, ToType, timestamps, etc.). V2 splits those links onto form-specific Records.<ReportType>_RelPersonToSubDocument views tied to the parent report document.',
      'Match each V1 row to the *_RelPersonToSubDocument view for the resolved report type (citations and other person-linked subdocuments on that form). The same DWFORMS ReportNumber routing applies; only forms that expose this junction are listed below.',
    ],
    contentSections: [
      {
        title: 'Pick the V2 relation view',
        summary:
          'Use DWFORMS ReportNumber rules to resolve Records.<ReportType>, then read person↔sub-document links from Records.<ReportType>_RelPersonToSubDocument on ReportFriendlyId / ReportId and the form-prefixed From/To columns on that view.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'Parent report document',
              connectorType: 'join',
              connectorText: 'ReportId / ReportFriendlyId',
            },
            {
              id: 'RelPersonToSubDocument',
              label: 'Records.<ReportType>_RelPersonToSubDocument',
              hint: 'Person ↔ sub-document link on that form',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_RelPersonToSubDocument views in V2 (data dictionary)',
            items: [
              'Records.CourtDispositionReport_RelPersonToSubDocument',
              'Records.Form4C_RelPersonToSubDocument',
              'Records.IncidentReport_RelPersonToSubDocument',
              'Records.LatestIncidentReport_RelPersonToSubDocument',
              'Records.TRACSCitation_RelPersonToSubDocument',
              'Records.TRACSCollision_RelPersonToSubDocument',
              'Records.WarrantSupplement_RelPersonToSubDocument',
            ],
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Map each dw.Relations row to the *_RelPersonToSubDocument view for the resolved parent form (for example person↔citation links where V1 ToType is Citation).',
        ],
      },
    ],
    notes: [
      'For a specific report revision use Records.IncidentReport_RelPersonToSubDocument (or the matching form-specific view). Records.LatestIncidentReport_RelPersonToSubDocument only reflects the newest report sequence for the incident.',
      'dw.PersonToArrest is a separate warehouse slice; person↔arrest links use Records.*_RelPersonToArrest (see DWPERSONTOARREST).',
    ],
  },
  DWREPORTS: {
    title: 'DWREPORTS',
    v1View: 'dw.Reports',
    snowflakeTable: 'DWREPORTS',
    pageLead: 'dw.Reports → form-specific Records.* documents',
    summary: [
      'V1 dw.Reports is one warehouse view of high-level report metadata for every report type in a single row shape (ReportNumber, IncidentNumber, dates, status flags, HasForm, UpdatedAt, and related header fields).',
      'V2 has no dw.Reports equivalent. That header information lives on the typed parent Records.* document for each report family (and on Records.NarrativeOnly when the submission is a Narrative Only report). Child entities, relations, and form-specific arrays use sibling Records.* views under the same parent.',
    ],
    contentSections: [
      {
        title: 'Resolve the parent document',
        summary:
          'Start from ReportNumber. Use the DWFORMS reference page to map prefix, infix, and legacy patterns to the correct Records.* parent view. Query that parent for report-level columns (ReportFriendlyId, CreatedAt, UpdatedAt, incident dates, workflow fields, and form-specific headers on that document).',
        diagram: {
          nodes: [
            {
              id: 'dwReports',
              label: 'dw.Reports',
              hint: 'Unified header row (all types)',
              connectorType: 'derived',
              connectorText: 'ReportNumber routing (DWFORMS)',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'IncidentReport, Form4C, FieldInterview, …',
            },
          ],
        },
      },
      {
        title: 'Narrative Only',
        summary:
          'Narrative Only submissions are not modeled as Records.IncidentReport. When routing lands on a Narrative Only report, read header and narrative fields from Records.NarrativeOnly (ReportFriendlyId, AxonNarrative, CreatedAt, UpdatedAt, etc.). See DWNARRATIVES and AXON_NARRATIVEONLY.',
        diagram: {
          nodes: [
            {
              id: 'NarrativeOnly',
              label: 'Records.NarrativeOnly',
              hint: 'Narrative-only report document',
            },
          ],
        },
      },
      {
        title: 'Incident and document linkage',
        summary:
          'IncidentNumber / incident ids on dw.Reports rows align with Records.EntIncident via Records.EntDocument and Records.RelIncidentDocument (ReportFriendlyId on the document, IncidentFriendlyId on the incident). Other DW reference pages and AXON_REPORTS sidebars use the same incident-from-report pattern when a column is not on the parent Records.* view.',
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for the full prefix, infix, and legacy web ReportNumber routing table.',
          'P%, S%, U%, B%, W%, and T% prefixes may be Records.IncidentReport or Records.NarrativeOnly - use report type / form context, not the prefix alone.',
          'Custom infix tokens (-FORM4C-, -FI-, -TRACS-, -DISPO-, …) map to the matching Records.* document named on DWFORMS.',
        ],
      },
    ],
    notes: [
      'Records.LatestIncidentReport is a filtered slice for the newest general-offense revision per incident only; prefer Records.IncidentReport when you need a specific ReportNumber sequence (-1, -2, …).',
      'Column-level V1 axon.Reports → Records.* field mappings are on AXON_REPORTS (and AXON_REPORTS_TUCSONPDAZ where applicable). dw.Reports and axon.Reports share the same conceptual header row; use DWFORMS routing then the parent view those mappings target.',
    ],
  },
  DWRESTRICTIONS: {
    title: 'DWRESTRICTIONS',
    v1View: 'dw.Restrictions',
    snowflakeTable: 'DWRESTRICTIONS',
    pageLead: 'dw.Restrictions → Records.Restriction',
    summary: [
      'V1 dw.Restrictions maps almost directly to Records.Restriction.',
      'Records.Restriction carries IncidentId but not IncidentNumber. Join Records.EntIncident on EntIncident.Id = Records.Restriction.IncidentId and use EntIncident.IncidentFriendlyId for the V1-style incident number.',
    ],
    contentSections: [
      {
        title: 'V2 target and incident number',
        summary:
          'Read restriction rows from Records.Restriction. When you need IncidentNumber (or other incident header fields), join EntIncident on the shared incident entity key.',
        diagram: {
          nodes: [
            {
              id: 'dwRestrictions',
              label: 'dw.Restrictions',
              hint: 'V1 warehouse restriction rows',
              connectorType: 'join',
              connectorText: 'EntIncident.Id = Restriction.IncidentId',
            },
            {
              id: 'Restriction',
              label: 'Records.Restriction',
              hint: 'IncidentId, restriction fields',
            },
            {
              id: 'EntIncident',
              label: 'Records.EntIncident',
              hint: 'IncidentFriendlyId (IncidentNumber)',
            },
          ],
        },
        sqlExamples: {
          title: 'Incident number on a restriction',
          items: [
            {
              title: 'Records.Restriction with IncidentFriendlyId',
              sql: `SELECT
    r.*,
    ei.IncidentFriendlyId AS IncidentNumber
FROM Records.Restriction AS r
INNER JOIN Records.EntIncident AS ei
    ON ei.Id = r.IncidentId;`,
            },
          ],
        },
      },
    ],
    notes: [
      'Report-level RESTRICTED flags on axon.Reports / Records.* documents are derived from the presence of restriction rows, not a boolean column on the report view (see AXON_REPORTS notes).',
    ],
  },
  DWTASKS: {
    title: 'DWTASKS',
    v1View: 'dw.Tasks',
    snowflakeTable: 'DWTASKS',
    pageLead: 'dw.Tasks → Records.Task',
    summary: [
      'V1 dw.Tasks carries the same task header fields as axon.Tasks (parent report, incident number, workflow, owner, state, priority, and related columns). V2 maps those fields almost identically to Records.Task.',
      'There is no separate per-column map for dw.Tasks on this site. Use AXON_TASKS for field-level V1 → V2 column names; the V2 target is Records.Task for both warehouse and axon paths.',
    ],
    contentSections: [
      {
        title: 'V2 target',
        summary:
          'Query Records.Task directly for task rows. Task actions, comments, and embedded workflow history use other Records.* views (see AXON_TASKACTIONS, AXON_TASKACTIONSCOMMENTS, and AXON_REJECTEDREPORT_TUCSONPDAZ).',
        diagram: {
          nodes: [
            {
              id: 'dwTasks',
              label: 'dw.Tasks',
              hint: 'Same row shape as axon.Tasks',
              connectorType: 'derived',
              connectorText: 'axon.Tasks (equivalent fields)',
            },
            {
              id: 'RecordsTask',
              label: 'Records.Task',
              hint: 'Id, ParentNumber, IncidentNumber, OwnerUsername, StateLabel, …',
            },
          ],
        },
      },
    ],
    notes: [
      'Column-level mappings for axon.Tasks → Records.Task live on the AXON_TASKS mapping table.',
    ],
  },
  DW_ARRESTS: {
    title: 'DW_ARRESTS',
    v1View: 'dw.Arrests',
    snowflakeTable: 'DW_ARRESTS',
    pageLead: 'dw.Arrests → Records.*_EntArrest',
    summary: [
      'V1 dw.Arrests is the warehouse arrest entity view. axon.Arrests is a flatter slice of the same arrest rows with equivalent business fields. V2 does not have one global arrest table - arrest headers live on form-specific Records.<ReportType>_EntArrest views scoped to the parent report document.',
      'Resolve ReportNumber with DWFORMS routing, then query the matching *_EntArrest for that form. Use AXON_ARRESTS for axon.Arrests → Records.IncidentReport_EntArrest column names as the pattern; other forms use the same field names on their EntArrest sibling.',
    ],
    contentSections: [
      {
        title: 'V1 warehouse vs axon',
        summary:
          'dw.Arrests and axon.Arrests describe the same arrest entities. The axon view is the usual source for per-column CSV mappings; dw.Arrests is the warehouse-facing export with the same logical keys tied to ReportNumber.',
        diagram: {
          nodes: [
            {
              id: 'dwArrests',
              label: 'dw.Arrests',
              hint: 'Warehouse arrest rows',
              connectorType: 'derived',
              connectorText: 'axon.Arrests (flatter equivalent)',
            },
            {
              id: 'axonArrests',
              label: 'axon.Arrests',
              hint: 'Column mappings on AXON_ARRESTS',
            },
          ],
        },
      },
      {
        title: 'Pick the V2 EntArrest view',
        summary:
          'Use DWFORMS ReportNumber rules to determine Records.<ReportType>, then read arrest header fields from Records.<ReportType>_EntArrest on ReportId / ReportFriendlyId. Charge, transport, and warrant lines hang off *_EntArrest_AxonCharges, *_CustomAxonCharges, and related children on that form.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'Parent report document',
              connectorType: 'join',
              connectorText: 'ReportId / ReportFriendlyId',
            },
            {
              id: 'EntArrest',
              label: 'Records.<ReportType>_EntArrest',
              hint: 'ArrestTime, Disposition, ExternalId, …',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_EntArrest views in V2 (data dictionary)',
            items: [
              'Records.CourtDispositionReport_EntArrest',
              'Records.Form4C_EntArrest',
              'Records.IncidentReport_EntArrest',
              'Records.LatestIncidentReport_EntArrest',
              'Records.TRACSCitation_EntArrest',
              'Records.TRACSCollision_EntArrest',
              'Records.WarrantSupplement_EntArrest',
            ],
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Map each arrest row to the *_EntArrest view for the resolved parent form (not every custom form records arrests).',
        ],
      },
    ],
    notes: [
      'For a specific report revision use Records.IncidentReport_EntArrest (or the matching form-specific view). Records.LatestIncidentReport_EntArrest only reflects the newest report sequence for the incident.',
      'Person↔arrest links use Records.*_RelPersonToArrest (DWPERSONTOARREST). Charge lines use *_EntArrest_AxonCharges / *_CustomAxonCharges (AXON_ARRESTSCHARGES).',
    ],
  },
  DW_CITATIONS: {
    title: 'DW_CITATIONS',
    v1View: 'dw.Citations',
    snowflakeTable: 'DW_CITATIONS',
    pageLead: 'dw.Citations → Records.*_SubCitation',
    summary: [
      'V1 dw.Citations is the warehouse citation entity view. axon.Citations is a flatter slice of the same citation rows with equivalent business fields. V2 does not have one global citation table - citation headers live on form-specific Records.<ReportType>_SubCitation views scoped to the parent report document.',
      'Resolve ReportNumber with DWFORMS routing, then query the matching *_SubCitation for that form. Use AXON_CITATIONS for axon.Citations → Records.IncidentReport_SubCitation column names as the pattern; other forms use the same field names on their SubCitation sibling.',
    ],
    contentSections: [
      {
        title: 'V1 warehouse vs axon',
        summary:
          'dw.Citations and axon.Citations describe the same citation entities. The axon view is the usual source for per-column CSV mappings; dw.Citations is the warehouse-facing export with the same logical keys tied to ReportNumber.',
        diagram: {
          nodes: [
            {
              id: 'dwCitations',
              label: 'dw.Citations',
              hint: 'Warehouse citation rows',
              connectorType: 'derived',
              connectorText: 'axon.Citations (flatter equivalent)',
            },
            {
              id: 'axonCitations',
              label: 'axon.Citations',
              hint: 'Column mappings on AXON_CITATIONS',
            },
          ],
        },
      },
      {
        title: 'Pick the V2 SubCitation view',
        summary:
          'Use DWFORMS ReportNumber rules to determine Records.<ReportType>, then read citation header fields from Records.<ReportType>_SubCitation on ReportId / ReportFriendlyId. Charge lines hang off *_SubCitation_AxonCharges on that form.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'Parent report document',
              connectorType: 'join',
              connectorText: 'ReportId / ReportFriendlyId',
            },
            {
              id: 'SubCitation',
              label: 'Records.<ReportType>_SubCitation',
              hint: 'CitationNumber, AxonReportedAt, ExternalId, …',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_SubCitation views in V2 (data dictionary)',
            items: [
              'Records.CourtDispositionReport_SubCitation',
              'Records.Form4C_SubCitation',
              'Records.IncidentReport_SubCitation',
              'Records.LatestIncidentReport_SubCitation',
              'Records.TRACSCitation_SubCitation',
              'Records.TRACSCollision_SubCitation',
              'Records.WarrantSupplement_SubCitation',
            ],
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Map each citation row to the *_SubCitation view for the resolved parent form (not every custom form records citations).',
        ],
      },
    ],
    notes: [
      'For a specific report revision use Records.IncidentReport_SubCitation (or the matching form-specific view). Records.LatestIncidentReport_SubCitation only reflects the newest report sequence for the incident.',
      'Person↔citation links use Records.*_RelPersonToSubDocument (DWRELATIONS). Citation charge lines use *_SubCitation_AxonCharges (AXON_CITATIONSCHARGES).',
    ],
  },
  DW_ENTITYRELATIONS: {
    title: 'DW_ENTITYRELATIONS',
    v1View: 'dw.EntityRelations',
    snowflakeTable: 'DW_ENTITYRELATIONS',
    pageLead: 'V1 relation rows → Records.Rel* and Records.<ReportType>_Rel*',
    summary: [
      'V1 dw.EntityRelations is one warehouse stream of relationship rows keyed by relation type (for example CallForServiceDocument, PersonToOffense, DocumentPerson). V2 splits them into typed junction views: master-level Records.Rel<RelationshipName> tables and report-embedded Records.<ReportType>_Rel<RelationshipName> tables on the parent form.',
      'V2 relation names keep the Rel prefix. Master types from V1 typically become Records.Rel… (CallForServiceDocument → Records.RelCallForServiceDocument). Report-scoped types become Records.<ReportType>_Rel… (for example Records.IncidentReport_RelPersonToLocation). Use relation type plus ReportNumber (DWFORMS) to pick the correct V2 view.',
    ],
    contentSections: [
      {
        title: 'What a relation table does',
        summary:
          'Relation tables answer how two records connect. They model many-to-many links with rows instead of stuffing related IDs into a single field. Report tables describe the document; entity tables describe people, offenses, incidents, and so on; relation tables wire endpoints together.',
        bulletSections: [
          {
            title: 'Table roles',
            items: [
              'Report table - what is the report? (for example Records.IncidentReport)',
              'Entity table - what is the person, offense, incident, etc.? (for example Records.EntPerson, Records.IncidentReport_EntOffense)',
              'Relation table - how are two records connected? (for example Records.RelCaseIncident, Records.IncidentReport_RelPersonToOffense)',
            ],
          },
          {
            title: 'Core columns (all relation tables)',
            items: [
              'FromId - ID of the first side in the relationship (order follows the table name, not your join order)',
              'ToId - ID of the second side',
              'Embedded tables also carry ReportId - the report revision where this link was captured (PK often (Id, ReportId))',
              'Master Records.Rel* tables use (FromId, ToId) as the logical pair key',
            ],
          },
        ],
      },
      {
        title: 'Standalone Rel tables (master relationships)',
        summary:
          'Master relation tables connect two master entities, or a master entity to a report/document. They are not nested under a particular Records.<ReportType> parent. Example: Records.RelCaseIncident (case ↔ incident), Records.RelIncidentDocument (incident entity FromId → report/document ToId).',
        bulletSections: [
          {
            title: 'Records.Rel* views in V2 (data dictionary)',
            items: RECORDS_STANDALONE_REL_VIEWS,
          },
        ],
        sqlExamples: {
          title: 'Example: incident behind an Incident Report',
          items: [
            {
              title: 'RelIncidentDocument (report ToId, incident FromId)',
              sql: `SELECT TOP (100)
    ir.Id AS ReportId,
    inc.Id AS IncidentId
FROM Records.IncidentReport AS ir
INNER JOIN Records.RelIncidentDocument AS rel
    ON rel.ToId = ir.Id
INNER JOIN Records.EntIncident AS inc
    ON inc.Id = rel.FromId;`,
            },
          ],
        },
      },
      {
        title: 'Report-level Rel tables (embedded relationships)',
        summary:
          'Embedded relation tables connect two entities documented within the same report revision. The view name is Records.<ReportType>_Rel<RelationshipName> (for example IncidentReport_RelPersonToOffense: person FromId ↔ offense ToId, scoped by ReportId). Join both endpoints on Id and ReportId, not on endpoint Id alone.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'DWFORMS → Records.<ReportType>',
              connectorType: 'derived',
              connectorText: 'Pick parent report form',
            },
            {
              id: 'EmbeddedRel',
              label: 'Records.<ReportType>_Rel…',
              hint: 'FromId, ToId, ReportId',
              connectorType: 'join',
              connectorText: 'Match Ent* endpoints on Id + ReportId',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Common embedded Rel suffixes (per report form)',
            items: [
              'RelPersonToOffense, RelPersonToArrest, RelPersonToSubDocument, RelPersonToLocation, RelPersonToVehicle, RelPersonToPerson, RelPersonToOrganization',
              'RelVehicleToOffense, RelVehicleToArrest, RelOrganizationToOffense, RelOffenseToCharge, RelPropertyToOffense',
              'Not every form exposes every suffix - use the data dictionary or DW warehouse slices (DWPERSONTOARREST, DWRELATIONS) for frequently used junctions.',
            ],
          },
        ],
        sqlExamples: {
          title: 'Example: person to offense on one report',
          items: [
            {
              title: 'IncidentReport_RelPersonToOffense',
              sql: `SELECT TOP (100)
    rel.ReportId,
    person.Id AS PersonId,
    offense.Id AS OffenseId
FROM Records.IncidentReport_RelPersonToOffense AS rel
INNER JOIN Records.IncidentReport_EntPerson AS person
    ON person.Id = rel.FromId
   AND person.ReportId = rel.ReportId
INNER JOIN Records.IncidentReport_EntOffense AS offense
    ON offense.Id = rel.ToId
   AND offense.ReportId = rel.ReportId;`,
            },
          ],
        },
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (embedded relations)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Master Rel tables ignore report form naming - resolve them from entity or document IDs directly.',
        ],
      },
    ],
    notes: [
      'Same report ≠ related: joining only on ReportId can cross-product people and offenses on a report. Use the *_Rel… table when you need documented connections between endpoints.',
      'Use standalone Records.Rel* for master navigation (incident↔document, case↔incident, CFS↔document). Use <ReportType>_Rel* when the link is defined inside a report revision.',
      'Relationships multiply rows. Keep one row per report with aggregation or EXISTS when you only need to test whether a link exists.',
      'Document-person master links also surface on AXON_PERSONSENTITYRELATIONS → Records.RelDocumentPerson.',
    ],
  },
  DW_FLAGS__OLD: {
    title: 'DW_FLAGS__OLD',
    v1View: 'dw.Flags',
    snowflakeTable: 'DW_FLAGS__OLD',
    pageLead: 'dw.Flags → Records.EntFlag',
    summary: [
      'V1 dw.Flags stores flag entities in the warehouse. V2 maps the same business objects to Records.EntFlag with a close column-for-column alignment on flag identity, category, and status fields.',
      'There is no per-column Snowflake map for dw.Flags on this site; treat Records.EntFlag as the V2 source of truth for flag header data.',
    ],
    contentSections: [
      {
        title: 'V2 target',
        summary:
          'Query Records.EntFlag for flag rows. Link flags to reports/documents through Records.RelDocumentFlag (master document ↔ flag junction). Associations to a person, vehicle, or location use Records.RelFlagPerson, Records.RelFlagVehicle, and Records.RelFlagLocation (see DW_ENTITYRELATIONS). Warrant-scoped flag fields may also appear on Records.Warrant_EntFlag for warrant documents.',
        diagram: {
          nodes: [
            {
              id: 'dwFlags',
              label: 'dw.Flags',
              hint: 'V1 warehouse flag entities',
              connectorType: 'derived',
              connectorText: 'Direct alignment',
            },
            {
              id: 'EntFlag',
              label: 'Records.EntFlag',
              hint: 'Flag entity (master)',
            },
          ],
        },
      },
    ],
  },
  DW_OFFENSES: {
    title: 'DW_OFFENSES',
    v1View: 'dw.Offenses',
    snowflakeTable: 'DW_OFFENSES',
    pageLead: 'dw.Offenses → Records.*_EntOffense',
    summary: [
      'V1 dw.Offenses stores offense entities in the warehouse with much of the payload in RawData as JSON. axon.Offenses is the flattened axon view of the same offenses and is the better match for readable fields and for per-column mappings on this site.',
      'V2 does not have one global offense table. Offense headers live on form-specific Records.<ReportType>_EntOffense views scoped to the parent report document. Resolve ReportNumber with DWFORMS, then query the matching *_EntOffense for that form.',
    ],
    contentSections: [
      {
        title: 'V1 warehouse vs axon',
        summary:
          'dw.Offenses and axon.Offenses describe the same offense rows. Prefer axon.Offenses (and AXON_OFFENSES) for column-level V1 → V2 parity; dw.Offenses is the high-level warehouse export with RawData JSON.',
        diagram: {
          nodes: [
            {
              id: 'dwOffenses',
              label: 'dw.Offenses',
              hint: 'RawData JSON (warehouse)',
              connectorType: 'derived',
              connectorText: 'Flattened in axon.Offenses',
            },
            {
              id: 'axonOffenses',
              label: 'axon.Offenses',
              hint: 'Column mappings on AXON_OFFENSES',
            },
          ],
        },
      },
      {
        title: 'Pick the V2 EntOffense view',
        summary:
          'Use DWFORMS ReportNumber rules to determine Records.<ReportType>, then read offense fields from Records.<ReportType>_EntOffense on ReportId / ReportFriendlyId. NIBRS, bias, weapon, and K9 detail often sit on *_EntOffense_Axon* child views on the same form.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'Parent report document',
              connectorType: 'join',
              connectorText: 'ReportId / ReportFriendlyId',
            },
            {
              id: 'EntOffense',
              label: 'Records.<ReportType>_EntOffense',
              hint: 'OffenseFriendlyId, UCR, completion, …',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_EntOffense views in V2 (data dictionary)',
            items: [
              'Records.CourtDispositionReport_EntOffense',
              'Records.Form4C_EntOffense',
              'Records.IncidentReport_EntOffense',
              'Records.LatestIncidentReport_EntOffense',
              'Records.LeadSheet_EntOffense',
              'Records.SpecialCircumstancesCanvass_EntOffense',
              'Records.TRACSCitation_EntOffense',
              'Records.TRACSCollision_EntOffense',
              'Records.WarrantSupplement_EntOffense',
            ],
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Map each offense row to the *_EntOffense view for the resolved parent form (not every custom form records offenses).',
        ],
      },
    ],
    notes: [
      'For a specific report revision use Records.IncidentReport_EntOffense (or the matching form-specific view). Records.LatestIncidentReport_EntOffense only reflects the newest report sequence for the incident.',
      'Person↔offense links use Records.*_RelPersonToOffense (DW_ENTITYRELATIONS). Charge links use Records.*_RelOffenseToCharge. Weapon-use rows may use *_AxonOffenses_HowWasTheWeaponUsed on incident-report forms (AXON_WEAPONSUSED_TUCSONPDAZ).',
    ],
  },
  DW_OFFENSETOCHARGE: {
    title: 'DW_OFFENSETOCHARGE',
    v1View: 'dw.OffenseToCharge',
    snowflakeTable: 'DW_OFFENSETOCHARGE',
    pageLead: 'dw.OffenseToCharge → Records.*_RelOffenseToCharge',
    summary: [
      'V1 dw.OffenseToCharge is the warehouse offense↔charge link view. V2 represents the same relationships as embedded junction tables Records.<ReportType>_RelOffenseToCharge on the parent report form. Row shape and keys align closely once you pick the correct form-specific view.',
      'This is a report-level Rel table (see DW_ENTITYRELATIONS): join FromId and ToId to the matching *_EntOffense and charge entities on the same ReportId, not on endpoint Id alone.',
    ],
    contentSections: [
      {
        title: 'Pick the V2 RelOffenseToCharge view',
        summary:
          'Use DWFORMS ReportNumber rules to resolve Records.<ReportType>, then read offense↔charge links from Records.<ReportType>_RelOffenseToCharge. FromId is the offense side, ToId is the charge side, following the table name order.',
        diagram: {
          nodes: [
            {
              id: 'ReportNumber',
              label: 'ReportNumber (V1)',
              hint: 'Prefix / infix → document type',
              connectorType: 'derived',
              connectorText: 'Same routing as DWFORMS',
            },
            {
              id: 'ParentReport',
              label: 'Records.<ReportType>',
              hint: 'Parent report document',
              connectorType: 'join',
              connectorText: 'ReportId on parent and junction',
            },
            {
              id: 'RelOffenseToCharge',
              label: 'Records.<ReportType>_RelOffenseToCharge',
              hint: 'FromId, ToId, ReportId',
            },
          ],
        },
        bulletSections: [
          {
            title: 'Records.*_RelOffenseToCharge views in V2 (data dictionary)',
            items: [
              'Records.IncidentReport_RelOffenseToCharge',
              'Records.LatestIncidentReport_RelOffenseToCharge',
              'Records.TRACSCitation_RelOffenseToCharge',
              'Records.TRACSCollision_RelOffenseToCharge',
              'Records.WarrantSupplement_RelOffenseToCharge',
            ],
          },
        ],
        sqlExamples: {
          title: 'Example join pattern',
          items: [
            {
              title: 'IncidentReport_RelOffenseToCharge',
              sql: `SELECT TOP (100)
    rel.ReportId,
    offense.Id AS OffenseId,
    charge.Id AS ChargeId
FROM Records.IncidentReport_RelOffenseToCharge AS rel
INNER JOIN Records.IncidentReport_EntOffense AS offense
    ON offense.Id = rel.FromId
   AND offense.ReportId = rel.ReportId
INNER JOIN Records.IncidentReport_EntCharge AS charge
    ON charge.Id = rel.ToId
   AND charge.ReportId = rel.ReportId;`,
            },
          ],
        },
      },
    ],
    bulletSections: [
      {
        title: 'ReportNumber → parent document (same rules as DWFORMS)',
        items: [
          'Open the DWFORMS reference page for prefix, infix, and legacy web ReportNumber patterns.',
          'Map each dw.OffenseToCharge row to the *_RelOffenseToCharge view for the resolved parent form.',
        ],
      },
    ],
    notes: [
      'For a specific report revision use Records.IncidentReport_RelOffenseToCharge (or the matching form-specific view). Records.LatestIncidentReport_RelOffenseToCharge only reflects the newest report sequence for the incident.',
      'Offense and charge entities on the report live on Records.*_EntOffense and Records.*_EntCharge (DW_OFFENSES, AXON_CHARGES).',
    ],
  },
  DW_TASKACTIONS: {
    title: 'DW_TASKACTIONS',
    v1View: 'dw.TaskActions',
    snowflakeTable: 'DW_TASKACTIONS',
    pageLead: 'dw.TaskActions → Records.TaskAction',
    summary: [
      'V1 dw.TaskActions is the warehouse task-action stream, often with workflow details in RawData JSON. axon.TaskActions is the flattened axon view of the same rows and is the usual source for per-column mappings on this site.',
      'V2 maps dw.TaskActions and axon.TaskActions values to typed columns on Records.TaskAction (single global view for task actions, not split by report form). Comment text and some incident fields may also appear on Records.TaskActionComment.',
    ],
    contentSections: [
      {
        title: 'V1 warehouse vs axon',
        summary:
          'dw.TaskActions and axon.TaskActions describe the same task action events. Prefer AXON_TASKACTIONS for field-level V1 → V2 parity; use dw.TaskActions when you are working from the warehouse export directly.',
        diagram: {
          nodes: [
            {
              id: 'dwTaskActions',
              label: 'dw.TaskActions',
              hint: 'Warehouse (may include RawData JSON)',
              connectorType: 'derived',
              connectorText: 'axon.TaskActions (flatter)',
            },
            {
              id: 'axonTaskActions',
              label: 'axon.TaskActions',
              hint: 'Column mappings on AXON_TASKACTIONS',
              connectorType: 'derived',
              connectorText: 'Typed columns',
            },
            {
              id: 'TaskAction',
              label: 'Records.TaskAction',
              hint: 'ParentNumber, TaskId, UserName, WorkflowStateId, …',
            },
          ],
        },
      },
    ],
    notes: [
      'Comment rows and LEFT JOIN patterns are documented on AXON_TASKACTIONSCOMMENTS. Tucson rejected-report workflow filtering from dw.TaskActions is spelled out on AXON_REJECTEDREPORT_TUCSONPDAZ.',
    ],
  },
  DWELEMENTMAPENTITIES: {
    title: 'DWELEMENTMAPENTITIES',
    v1View: 'dw.ElementMapEntities',
    snowflakeTable: 'DWELEMENTMAPENTITIES',
    pageLead: 'Report entity index → master Records.Rel* (document links)',
    summary: [
      'V1 dw.ElementMapEntities is a single warehouse listing of external IDs for entities tied to a report: locations, officers, charges, offenses, narratives, vehicles, persons, and related types in one place.',
      'V2 has no equivalent one-view index. The closest replacement is to union or query master-level Records.Rel* junction tables, especially those that connect a document/report id to another entity (Records.RelDocument* and other Rel*Document views).',
    ],
    contentSections: [
      {
        title: 'Reconstructing the V1 index in V2',
        summary:
          'Start from the report or document id (ReportNumber → Records.EntDocument or form-specific report id via DWFORMS). Walk outward through RelDocumentPerson, RelDocumentVehicle, RelDocumentOffense, RelDocumentLocation, RelDocumentCharge, RelDocumentNarrative, and the other RelDocument* tables to collect linked entity ids. Resolve display fields on the matching Records.Ent* or report-scoped *_Ent* views.',
        diagram: {
          nodes: [
            {
              id: 'dwElementMap',
              label: 'dw.ElementMapEntities',
              hint: 'One row per report ↔ entity ref',
              connectorType: 'derived',
              connectorText: 'No single V2 view',
            },
            {
              id: 'RelDocument',
              label: 'Records.RelDocument*',
              hint: 'Document ↔ entity master links',
            },
            {
              id: 'EntEntities',
              label: 'Records.Ent* / *_Ent*',
              hint: 'Entity detail after join',
            },
          ],
        },
      },
      {
        title: 'Records.RelDocument* and other document junctions',
        summary:
          'RelDocument* tables tie a document id to arrests, charges, citations, flags, locations, narratives, offenses, organizations, PEP containers, persons, property, sub-documents, users (officers), vehicles, warrants, and related entities. RelIncidentDocument links incident entities to report documents; other master views such as RelCaseDocument, RelCallForServiceDocument, and RelTaskDocument connect documents to cases, CFS, and tasks.',
        bulletSections: [
          {
            title: 'Master Rel* views with Document (data dictionary)',
            items: RECORDS_DOCUMENT_REL_VIEWS,
          },
        ],
      },
    ],
    bulletSections: [
      {
        title: 'When the warehouse row is report-scoped',
        items: [
          'Use DWFORMS to resolve the parent Records.* document, then prefer embedded *_Ent* and *_Rel* views on that form when the entity exists only inside the report revision (see DW_OFFENSES, DW_ARRESTS, DW_ENTITYRELATIONS).',
          'Master RelDocument* rows still apply when V2 stores the association at document entity level rather than on the embedded junction.',
        ],
      },
    ],
    notes: [
      'Join discipline for master Rel tables follows DW_ENTITYRELATIONS: FromId/ToId order follows the view name; pair with EntDocument or EntIncident to interpret which side is the document or report id.',
      'AXON_PERSONSENTITYRELATIONS maps to Records.RelDocumentPerson for document↔person master links.',
    ],
  },
}
