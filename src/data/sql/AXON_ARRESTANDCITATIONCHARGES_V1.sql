-- AXON_ARRESTANDCITATIONCHARGES_V1.sql
-- V1 replication of axon.ArrestAndCitationCharges
-- Date filter: dw.Reports UpdatedAt (output UpdatedAt_Indexed_UTC), half-open [@StartDate, @EndDate)

DECLARE @StartDate datetime2 = '2026-11-01T00:00:00';
DECLARE @EndDate   datetime2 = '2026-12-01T00:00:00';

SELECT
    R.[IncidentNumber],
    R.[ReportNumber],
    TRY_CONVERT(DATETIMEOFFSET, R.IncidentFromDate) AS OffenseDate,
    TRY_CONVERT(DATETIMEOFFSET, R.IncidentFromDate) AS IncidentDate,
    A.[ArrestTime] AS ArrestDate,
    CI.[ReportedAt] AS CitationDate,
    P.[FirstName],
    P.[LastName],
    P.[MiddleName],
    P.[BirthDate],
    P.[Age],
    P.[Sex],
    P.[HairColor],
    P.[EyeColor],
    P.[HeightIn],
    P.[WeightLb],
    P.[Race],
    Coretable.[WarrantNumber],
    Coretable.[Counts],
    Coretable.[Drugs],
    Coretable.[DOI],
    Coretable.[IsCorrectable],
    Coretable.[BailAmountCents],
    C.[Description],
    C.[Code],
    C.[Section],
    C.[Severity],
    LOCARRCI.[CrossStreet1_StreetName],
    LOCARRCI.[CrossStreet2_StreetName],
    LOCARRCI.[HouseNumber],
    LOCARRCI.[Street],
    LOCARRCI.[UnitNumber],
    LOCARRCI.[City],
    LOCARRCI.[State],
    LOCARRCI.[PostalCode],
    CONVERT(BIT,
      CASE
        WHEN (
          CONVERT(INT, CONVERT(VARCHAR(8), A.[ArrestTime], 112)) - CONVERT(INT, CONVERT(VARCHAR(8), P.[BirthDate], 112)) < 180000
          AND RELPACI.[ToType] = 'Arrest'
        ) OR (
          CONVERT(INT, CONVERT(VARCHAR(8), CI.[ReportedAt], 112)) - CONVERT(INT, CONVERT(VARCHAR(8), P.[BirthDate], 112)) < 180000
          AND RELPACI.[ToType] = 'Citation'
        ) THEN 0
        ELSE 1
      END
    ) AS Adult,
    A.[ExternalId] AS ArrestMasterId,
    CI.[ExternalId] AS CitationMasterId,
    CI.[CitationNumber],
    LOCPER.[HouseNumber] AS ResidenceHouseNumber,
    LOCPER.[Street] AS ResidenceStreet,
    LOCPER.[UnitNumber] AS ResidenceUnitNumber,
    LOCPER.[City] AS ResidenceCity,
    LOCPER.[State] AS ResidenceState,
    LOCPER.[PostalCode] AS ResidencePostalCode,
    CONVERT(BIT, CASE WHEN ICF.CaseFactor IS NOT NULL THEN 1 ELSE 0 END) AS ConfidentialFlag,
    C.[Hierarchy],
    A.[Disposition],
    P.SuspectStatus,
    RELPACI.[ToType] AS RelationType,
    P.[Ethnicity],
    P.[ExternalID] AS PersonExternalID,
    R.UpdatedAt AS UpdatedAt_Indexed_UTC
FROM (
    SELECT ReportNumber, WarrantNumber, ChargeId AS ChargeExternalId, ParentExternalId AS MasterId, Counts, DOI, AC.BailAmountCents, NULL AS Drugs, NULL AS IsCorrectable
    FROM axon.ArrestsCharges AC
    UNION
    SELECT ReportNumber, WarrantNumber, ChargeId AS ChargeExternalId, ParentExternalId AS MasterId, Counts, DOI, BailAmountCents, Drugs, IsCorrectable
    FROM axon.CitationsCharges CC
) Coretable
INNER JOIN dw.Reports R
    ON R.ReportNumber = Coretable.ReportNumber
   AND R.HasForm > 0
   AND R.UpdatedAt >= @StartDate
   AND R.UpdatedAt < @EndDate
LEFT JOIN axon.Arrests A ON A.ReportNumber = Coretable.ReportNumber AND A.ExternalId = Coretable.MasterId
LEFT JOIN axon.Citations CI ON CI.ReportNumber = Coretable.ReportNumber AND CI.ExternalId = Coretable.MasterId
INNER JOIN (
    SELECT [ReportNumber], [FromExternalId], [ToExternalId], [ToType]
    FROM dw.[Relations] WHERE ToType = 'Citation'
    UNION
    SELECT [ReportNumber], [FromExternalId], [ToExternalId], 'Arrest' AS [ToType]
    FROM dw.PersonToArrest
) RELPACI ON RELPACI.[ReportNumber] = Coretable.[ReportNumber] AND ((RELPACI.[ToExternalId] = A.[ExternalId] AND RELPACI.[ToType] = 'Arrest') OR (RELPACI.[ToExternalId] = CI.[ExternalId] AND RELPACI.[ToType] = 'Citation'))
INNER JOIN axon.[Persons] P ON P.[PersonExternalId] = RELPACI.[FromExternalId] AND P.[ReportNumber] = Coretable.[ReportNumber]
LEFT JOIN axon.[PersonToLocation] RELPL ON RELPL.[FromExternalId] = P.[PersonExternalId] AND RELPL.[ReportNumber] = Coretable.[ReportNumber] AND RELPL.Type = 'HOME'
LEFT JOIN axon.[RecordsLocations] LOCPER ON LOCPER.[ExternalId] = RELPL.[ToExternalId] AND LOCPER.[ReportNumber] = Coretable.[ReportNumber]
LEFT JOIN axon.[RecordsLocations] LOCARRCI ON LOCARRCI.[ReportNumber] = Coretable.[ReportNumber] AND (LOCARRCI.[ExternalId] = CI.[LocationExternalId] OR LOCARRCI.[ExternalId] = A.[ArrestLocation])
LEFT JOIN axon.[CaseFactors] ICF ON ICF.[IncidentNumber] = R.[IncidentNumber] AND ICF.[CaseFactor] = 'confidential'
JOIN axon.[Charges] C ON C.[ExternalId] = Coretable.[ChargeExternalId] AND C.[ReportNumber] = Coretable.[ReportNumber];
