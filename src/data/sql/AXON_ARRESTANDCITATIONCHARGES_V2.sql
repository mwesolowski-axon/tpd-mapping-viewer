-- AXON_ARRESTANDCITATIONCHARGES_V2.sql
-- V2 replication of axon.ArrestAndCitationCharges (multi-form)
-- quality_test_keys: ReportNumber, ArrestMasterId, CitationMasterId, PersonExternalID
-- Date filter: parent document UpdatedAt (output UpdatedAt_Indexed_UTC), half-open [@StartDate, @EndDate)

DECLARE @StartDate datetime2 = '2026-11-01T00:00:00';
DECLARE @EndDate   datetime2 = '2026-12-01T00:00:00';

WITH RecentReports AS
(
    SELECT
        r.ReportId,
        r.ReportFriendlyId,
        r.AxonIncidentFromDate,
        r.UpdatedAt,
        ei.IncidentFriendlyId,
        ei.Id AS IncidentId
    FROM Records.IncidentReport AS r
    INNER JOIN Records.EntDocument AS d
        ON d.ReportFriendlyId = r.ReportFriendlyId
    INNER JOIN Records.RelIncidentDocument AS rid
        ON rid.ToId = d.Id
    INNER JOIN Records.EntIncident AS ei
        ON ei.Id = rid.FromId
    WHERE r.UpdatedAt >= @StartDate
      AND r.UpdatedAt < @EndDate
      AND NOT EXISTS
      (
          SELECT 1
          FROM Records.Restriction AS x
          WHERE x.IncidentId = ei.Id
      )
),
Form4CReports AS
(
    SELECT
        r.ReportId,
        r.ReportFriendlyId,
        r.CustomForm4CIncidentDate AS AxonIncidentFromDate,
        r.UpdatedAt,
        ei.IncidentFriendlyId,
        ei.Id AS IncidentId
    FROM Records.Form4C AS r
    INNER JOIN Records.EntDocument AS d
        ON d.ReportFriendlyId = r.ReportFriendlyId
    INNER JOIN Records.RelIncidentDocument AS rid
        ON rid.ToId = d.Id
    INNER JOIN Records.EntIncident AS ei
        ON ei.Id = rid.FromId
    WHERE r.UpdatedAt >= @StartDate
      AND r.UpdatedAt < @EndDate
      AND NOT EXISTS
      (
          SELECT 1
          FROM Records.Restriction AS x
          WHERE x.IncidentId = ei.Id
      )
),
CourtDispositionReports AS
(
    SELECT
        r.ReportId,
        r.ReportFriendlyId,
        CAST(NULL AS datetime2) AS AxonIncidentFromDate,
        r.UpdatedAt,
        ei.IncidentFriendlyId,
        ei.Id AS IncidentId
    FROM Records.CourtDispositionReport AS r
    INNER JOIN Records.EntDocument AS d
        ON d.ReportFriendlyId = r.ReportFriendlyId
    INNER JOIN Records.RelIncidentDocument AS rid
        ON rid.ToId = d.Id
    INNER JOIN Records.EntIncident AS ei
        ON ei.Id = rid.FromId
    WHERE r.UpdatedAt >= @StartDate
      AND r.UpdatedAt < @EndDate
      AND NOT EXISTS
      (
          SELECT 1
          FROM Records.Restriction AS x
          WHERE x.IncidentId = ei.Id
      )
),
TracsCollisionReports AS
(
    SELECT
        r.ReportId,
        r.ReportFriendlyId,
        r.CustomUsIncidentFromDate AS AxonIncidentFromDate,
        r.UpdatedAt,
        ei.IncidentFriendlyId,
        ei.Id AS IncidentId
    FROM Records.TRACSCollision AS r
    INNER JOIN Records.EntDocument AS d
        ON d.ReportFriendlyId = r.ReportFriendlyId
    INNER JOIN Records.RelIncidentDocument AS rid
        ON rid.ToId = d.Id
    INNER JOIN Records.EntIncident AS ei
        ON ei.Id = rid.FromId
    WHERE r.UpdatedAt >= @StartDate
      AND r.UpdatedAt < @EndDate
      AND NOT EXISTS
      (
          SELECT 1
          FROM Records.Restriction AS x
          WHERE x.IncidentId = ei.Id
      )
),
WarrantSupplementReports AS
(
    SELECT
        r.ReportId,
        r.ReportFriendlyId,
        CAST(NULL AS datetime2) AS AxonIncidentFromDate,
        r.UpdatedAt,
        ei.IncidentFriendlyId,
        ei.Id AS IncidentId
    FROM Records.WarrantSupplement AS r
    INNER JOIN Records.EntDocument AS d
        ON d.ReportFriendlyId = r.ReportFriendlyId
    INNER JOIN Records.RelIncidentDocument AS rid
        ON rid.ToId = d.Id
    INNER JOIN Records.EntIncident AS ei
        ON ei.Id = rid.FromId
    WHERE r.UpdatedAt >= @StartDate
      AND r.UpdatedAt < @EndDate
      AND NOT EXISTS
      (
          SELECT 1
          FROM Records.Restriction AS x
          WHERE x.IncidentId = ei.Id
      )
),
TracsReports AS
(
    SELECT
        r.ReportId,
        r.ReportFriendlyId,
        r.CustomUsIncidentFromDate AS AxonIncidentFromDate,
        r.UpdatedAt,
        ei.IncidentFriendlyId,
        ei.Id AS IncidentId
    FROM Records.TRACSCitation AS r
    LEFT JOIN Records.EntDocument AS d
        ON d.ReportFriendlyId = r.ReportFriendlyId
    LEFT JOIN Records.RelIncidentDocument AS rid
        ON rid.ToId = d.Id
    LEFT JOIN Records.EntIncident AS ei
        ON ei.Id = rid.FromId
    WHERE r.UpdatedAt >= @StartDate
      AND r.UpdatedAt < @EndDate
),
PartyStatus AS
(
    SELECT
        ap.ReportId,
        ap.IndividualPerson AS PersonId,
        MAX(ap.IndividualSuspectStatus) AS SuspectStatus
    FROM Records.IncidentReport_AxonParties AS ap
    WHERE ap.IndividualPerson IS NOT NULL
    GROUP BY
        ap.ReportId,
        ap.IndividualPerson
),
HomeRelationship AS
(
    SELECT
        h.ReportId,
        h.IncidentReport_FromEntPersonId AS PersonId,
        h.IncidentReport_ToEntLocationId AS LocationId
    FROM Records.IncidentReport_RelPersonToLocation AS h
    WHERE h.AxonType = 'HOME'
),
ArrestCharges AS
(
    SELECT
        ac.ReportId,
        ac.ParentId,
        ac.Charge,
        ac.WarrantNumber,
        ac.Counts,
        ac.Drugs,
        ac.Doi,
        ac.BailAmountCents
    FROM Records.IncidentReport_EntArrest_AxonCharges AS ac
    UNION ALL
    SELECT
        cc.ReportId,
        cc.ParentId,
        cc.Charge,
        cc.WarrantNumber,
        cc.Counts,
        cc.Drugs,
        CAST(NULL AS datetime2) AS Doi,
        CAST(NULL AS decimal(38, 10)) AS BailAmountCents
    FROM Records.IncidentReport_EntArrest_CustomAxonCharges AS cc
),
Form4CArrestCharges AS
(
    SELECT
        ac.ReportId,
        ac.ParentId,
        ac.Charge,
        ac.WarrantNumber,
        ac.Counts,
        ac.Drugs,
        ac.Doi,
        ac.BailAmountCents
    FROM Records.Form4C_EntArrest_AxonCharges AS ac
    UNION ALL
    SELECT
        cc.ReportId,
        cc.ParentId,
        cc.Charge,
        cc.WarrantNumber,
        cc.Counts,
        cc.Drugs,
        CAST(NULL AS datetime2),
        CAST(NULL AS decimal(38, 10))
    FROM Records.Form4C_EntArrest_CustomAxonCharges AS cc
),
CourtDispositionArrestCharges AS
(
    SELECT
        ac.ReportId,
        ac.ParentId,
        ac.Charge,
        ac.WarrantNumber,
        ac.Counts,
        ac.Drugs,
        ac.Doi,
        ac.BailAmountCents
    FROM Records.CourtDispositionReport_EntArrest_AxonCharges AS ac
    UNION ALL
    SELECT
        cc.ReportId,
        cc.ParentId,
        cc.Charge,
        cc.WarrantNumber,
        cc.Counts,
        cc.Drugs,
        CAST(NULL AS datetime2),
        CAST(NULL AS decimal(38, 10))
    FROM Records.CourtDispositionReport_EntArrest_CustomAxonCharges AS cc
),
TracsCollisionArrestCharges AS
(
    SELECT
        ac.ReportId,
        ac.ParentId,
        ac.Charge,
        ac.WarrantNumber,
        ac.Counts,
        ac.Drugs,
        ac.Doi,
        ac.BailAmountCents
    FROM Records.TRACSCollision_EntArrest_AxonCharges AS ac
    UNION ALL
    SELECT
        cc.ReportId,
        cc.ParentId,
        cc.Charge,
        cc.WarrantNumber,
        cc.Counts,
        cc.Drugs,
        CAST(NULL AS datetime2),
        CAST(NULL AS decimal(38, 10))
    FROM Records.TRACSCollision_EntArrest_CustomAxonCharges AS cc
),
WarrantSupplementArrestCharges AS
(
    SELECT
        ac.ReportId,
        ac.ParentId,
        ac.Charge,
        ac.WarrantNumber,
        ac.Counts,
        ac.Drugs,
        ac.Doi,
        ac.BailAmountCents
    FROM Records.WarrantSupplement_EntArrest_AxonCharges AS ac
    UNION ALL
    SELECT
        cc.ReportId,
        cc.ParentId,
        cc.Charge,
        cc.WarrantNumber,
        cc.Counts,
        cc.Drugs,
        CAST(NULL AS datetime2),
        CAST(NULL AS decimal(38, 10))
    FROM Records.WarrantSupplement_EntArrest_CustomAxonCharges AS cc
),
TracsArrestCharges AS
(
    SELECT
        ac.ReportId,
        ac.ParentId,
        ac.Charge,
        ac.WarrantNumber,
        ac.Counts,
        ac.Drugs,
        ac.Doi,
        ac.BailAmountCents
    FROM Records.TRACSCitation_EntArrest_AxonCharges AS ac
    UNION ALL
    SELECT
        cc.ReportId,
        cc.ParentId,
        cc.Charge,
        cc.WarrantNumber,
        cc.Counts,
        cc.Drugs,
        CAST(NULL AS datetime2),
        CAST(NULL AS decimal(38, 10))
    FROM Records.TRACSCitation_EntArrest_CustomAxonCharges AS cc
),
ArrestRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        a.AxonArrestTime AS ArrestDate,
        CAST(NULL AS datetime2) AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        ac.WarrantNumber AS WarrantNumber,
        ac.Counts AS Counts,
        ac.Drugs AS Drugs,
        ac.Doi AS DOI,
        CAST(NULL AS bit) AS IsCorrectable,
        ac.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND a.AxonArrestTime IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > a.AxonArrestTime THEN 0 ELSE 1 END) AS Adult,
        a.Id AS ArrestMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        a.AxonDisposition AS Disposition,
        ps.SuspectStatus AS SuspectStatus,
        CAST('Arrest' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM RecentReports AS r
    INNER JOIN Records.IncidentReport_EntArrest AS a ON a.ReportId = r.ReportId
    INNER JOIN ArrestCharges AS ac ON ac.ReportId = a.ReportId AND ac.ParentId = a.Id
    INNER JOIN Records.IncidentReport_RelPersonToArrest AS rel
        ON rel.ReportId = a.ReportId AND rel.IncidentReport_ToEntArrestId = a.Id
    INNER JOIN Records.IncidentReport_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.IncidentReport_FromEntPersonId
    INNER JOIN Records.IncidentReport_EntCharge AS ch ON ch.ReportId = ac.ReportId AND ch.Id = ac.Charge
    LEFT JOIN Records.IncidentReport_EntLocation AS eventloc
        ON eventloc.ReportId = a.ReportId AND eventloc.Id = a.AxonArrestLocationLocation
    LEFT JOIN HomeRelationship AS hr ON hr.ReportId = p.ReportId AND hr.PersonId = p.Id
    LEFT JOIN Records.IncidentReport_EntLocation AS homeloc ON homeloc.ReportId = hr.ReportId AND homeloc.Id = hr.LocationId
    LEFT JOIN PartyStatus AS ps ON ps.ReportId = p.ReportId AND ps.PersonId = p.Id
),
CitationRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        CAST(NULL AS datetime2) AS ArrestDate,
        ci.AxonReportedAt AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        cc.WarrantNumber AS WarrantNumber,
        cc.Counts AS Counts,
        cc.Drugs AS Drugs,
        cc.Doi AS DOI,
        cc.IsCorrectable AS IsCorrectable,
        cc.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND ci.AxonReportedAt IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > ci.AxonReportedAt THEN 0 ELSE 1 END) AS Adult,
        CAST(NULL AS nvarchar(4000)) AS ArrestMasterId,
        ci.Id AS CitationMasterId,
        ci.AxonCitationNumber AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        CAST(NULL AS nvarchar(4000)) AS Disposition,
        ps.SuspectStatus AS SuspectStatus,
        CAST('Citation' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM RecentReports AS r
    INNER JOIN Records.IncidentReport_SubCitation AS ci ON ci.ReportId = r.ReportId
    INNER JOIN Records.IncidentReport_SubCitation_AxonCharges AS cc ON cc.ReportId = ci.ReportId AND cc.ParentId = ci.Id
    INNER JOIN Records.IncidentReport_RelPersonToSubDocument AS rel
        ON rel.ReportId = ci.ReportId AND rel.IncidentReport_ToEntSubDocumentId = ci.Id AND rel.SubType = 'Citation'
    INNER JOIN Records.IncidentReport_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.IncidentReport_FromEntPersonId
    INNER JOIN Records.IncidentReport_EntCharge AS ch ON ch.ReportId = cc.ReportId AND ch.Id = cc.Charge
    LEFT JOIN Records.IncidentReport_EntLocation AS eventloc ON eventloc.ReportId = ci.ReportId AND eventloc.Id = ci.AxonLocation
    LEFT JOIN HomeRelationship AS hr ON hr.ReportId = p.ReportId AND hr.PersonId = p.Id
    LEFT JOIN Records.IncidentReport_EntLocation AS homeloc ON homeloc.ReportId = hr.ReportId AND homeloc.Id = hr.LocationId
    LEFT JOIN PartyStatus AS ps ON ps.ReportId = p.ReportId AND ps.PersonId = p.Id
),
Form4CArrestRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        a.AxonArrestTime AS ArrestDate,
        CAST(NULL AS datetime2) AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        ac.WarrantNumber AS WarrantNumber,
        ac.Counts AS Counts,
        ac.Drugs AS Drugs,
        ac.Doi AS DOI,
        CAST(NULL AS bit) AS IsCorrectable,
        ac.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND a.AxonArrestTime IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > a.AxonArrestTime THEN 0 ELSE 1 END) AS Adult,
        a.Id AS ArrestMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        a.AxonDisposition AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Arrest' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM Form4CReports AS r
    INNER JOIN Records.Form4C_EntArrest AS a ON a.ReportId = r.ReportId
    INNER JOIN Form4CArrestCharges AS ac ON ac.ReportId = a.ReportId AND ac.ParentId = a.Id
    INNER JOIN Records.Form4C_RelPersonToArrest AS rel
        ON rel.ReportId = a.ReportId AND rel.Form4C_ToEntArrestId = a.Id
    INNER JOIN Records.Form4C_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.Form4C_FromEntPersonId
    INNER JOIN Records.Form4C_EntCharge AS ch ON ch.ReportId = ac.ReportId AND ch.Id = ac.Charge
    LEFT JOIN Records.Form4C_EntLocation AS eventloc
        ON eventloc.ReportId = a.ReportId AND eventloc.Id = a.AxonArrestLocationLocation
    LEFT JOIN Records.Form4C_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.Form4C_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.Form4C_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.Form4C_ToEntLocationId
),
Form4CCitationRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        CAST(NULL AS datetime2) AS ArrestDate,
        ci.AxonReportedAt AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        cc.WarrantNumber AS WarrantNumber,
        cc.Counts AS Counts,
        cc.Drugs AS Drugs,
        cc.Doi AS DOI,
        cc.IsCorrectable AS IsCorrectable,
        cc.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND ci.AxonReportedAt IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > ci.AxonReportedAt THEN 0 ELSE 1 END) AS Adult,
        CAST(NULL AS nvarchar(4000)) AS ArrestMasterId,
        ci.Id AS CitationMasterId,
        ci.AxonCitationNumber AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        CAST(NULL AS nvarchar(4000)) AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Citation' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM Form4CReports AS r
    INNER JOIN Records.Form4C_SubCitation AS ci ON ci.ReportId = r.ReportId
    INNER JOIN Records.Form4C_SubCitation_AxonCharges AS cc ON cc.ReportId = ci.ReportId AND cc.ParentId = ci.Id
    INNER JOIN Records.Form4C_RelPersonToSubDocument AS rel
        ON rel.ReportId = ci.ReportId AND rel.Form4C_ToEntSubDocumentId = ci.Id AND rel.SubType = 'Citation'
    INNER JOIN Records.Form4C_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.Form4C_FromEntPersonId
    INNER JOIN Records.Form4C_EntCharge AS ch ON ch.ReportId = cc.ReportId AND ch.Id = cc.Charge
    LEFT JOIN Records.Form4C_EntLocation AS eventloc ON eventloc.ReportId = ci.ReportId AND eventloc.Id = ci.AxonLocation
    LEFT JOIN Records.Form4C_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.Form4C_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.Form4C_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.Form4C_ToEntLocationId
),
CourtDispositionArrestRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        a.AxonArrestTime AS ArrestDate,
        CAST(NULL AS datetime2) AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        ac.WarrantNumber AS WarrantNumber,
        ac.Counts AS Counts,
        ac.Drugs AS Drugs,
        ac.Doi AS DOI,
        CAST(NULL AS bit) AS IsCorrectable,
        ac.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND a.AxonArrestTime IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > a.AxonArrestTime THEN 0 ELSE 1 END) AS Adult,
        a.Id AS ArrestMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        a.AxonDisposition AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Arrest' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM CourtDispositionReports AS r
    INNER JOIN Records.CourtDispositionReport_EntArrest AS a ON a.ReportId = r.ReportId
    INNER JOIN CourtDispositionArrestCharges AS ac ON ac.ReportId = a.ReportId AND ac.ParentId = a.Id
    INNER JOIN Records.CourtDispositionReport_RelPersonToArrest AS rel
        ON rel.ReportId = a.ReportId AND rel.CourtDispositionReport_ToEntArrestId = a.Id
    INNER JOIN Records.CourtDispositionReport_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.CourtDispositionReport_FromEntPersonId
    INNER JOIN Records.CourtDispositionReport_EntCharge AS ch ON ch.ReportId = ac.ReportId AND ch.Id = ac.Charge
    LEFT JOIN Records.CourtDispositionReport_EntLocation AS eventloc
        ON eventloc.ReportId = a.ReportId AND eventloc.Id = a.AxonArrestLocationLocation
    LEFT JOIN Records.CourtDispositionReport_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.CourtDispositionReport_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.CourtDispositionReport_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.CourtDispositionReport_ToEntLocationId
),
CourtDispositionCitationRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        CAST(NULL AS datetime2) AS ArrestDate,
        ci.AxonReportedAt AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        cc.WarrantNumber AS WarrantNumber,
        cc.Counts AS Counts,
        cc.Drugs AS Drugs,
        cc.Doi AS DOI,
        cc.IsCorrectable AS IsCorrectable,
        cc.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND ci.AxonReportedAt IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > ci.AxonReportedAt THEN 0 ELSE 1 END) AS Adult,
        CAST(NULL AS nvarchar(4000)) AS ArrestMasterId,
        ci.Id AS CitationMasterId,
        ci.AxonCitationNumber AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        CAST(NULL AS nvarchar(4000)) AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Citation' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM CourtDispositionReports AS r
    INNER JOIN Records.CourtDispositionReport_SubCitation AS ci ON ci.ReportId = r.ReportId
    INNER JOIN Records.CourtDispositionReport_SubCitation_AxonCharges AS cc ON cc.ReportId = ci.ReportId AND cc.ParentId = ci.Id
    INNER JOIN Records.CourtDispositionReport_RelPersonToSubDocument AS rel
        ON rel.ReportId = ci.ReportId AND rel.CourtDispositionReport_ToEntSubDocumentId = ci.Id AND rel.SubType = 'Citation'
    INNER JOIN Records.CourtDispositionReport_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.CourtDispositionReport_FromEntPersonId
    INNER JOIN Records.CourtDispositionReport_EntCharge AS ch ON ch.ReportId = cc.ReportId AND ch.Id = cc.Charge
    LEFT JOIN Records.CourtDispositionReport_EntLocation AS eventloc ON eventloc.ReportId = ci.ReportId AND eventloc.Id = ci.AxonLocation
    LEFT JOIN Records.CourtDispositionReport_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.CourtDispositionReport_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.CourtDispositionReport_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.CourtDispositionReport_ToEntLocationId
),
TracsCollisionArrestRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        a.AxonArrestTime AS ArrestDate,
        CAST(NULL AS datetime2) AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        ac.WarrantNumber AS WarrantNumber,
        ac.Counts AS Counts,
        ac.Drugs AS Drugs,
        ac.Doi AS DOI,
        CAST(NULL AS bit) AS IsCorrectable,
        ac.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND a.AxonArrestTime IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > a.AxonArrestTime THEN 0 ELSE 1 END) AS Adult,
        a.Id AS ArrestMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        a.AxonDisposition AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Arrest' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM TracsCollisionReports AS r
    INNER JOIN Records.TRACSCollision_EntArrest AS a ON a.ReportId = r.ReportId
    INNER JOIN TracsCollisionArrestCharges AS ac ON ac.ReportId = a.ReportId AND ac.ParentId = a.Id
    INNER JOIN Records.TRACSCollision_RelPersonToArrest AS rel
        ON rel.ReportId = a.ReportId AND rel.TRACSCollision_ToEntArrestId = a.Id
    INNER JOIN Records.TRACSCollision_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.TRACSCollision_FromEntPersonId
    INNER JOIN Records.TRACSCollision_EntCharge AS ch ON ch.ReportId = ac.ReportId AND ch.Id = ac.Charge
    LEFT JOIN Records.TRACSCollision_EntLocation AS eventloc
        ON eventloc.ReportId = a.ReportId AND eventloc.Id = a.AxonArrestLocationLocation
    LEFT JOIN Records.TRACSCollision_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.TRACSCollision_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.TRACSCollision_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.TRACSCollision_ToEntLocationId
),
TracsCollisionCitationRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        CAST(NULL AS datetime2) AS ArrestDate,
        ci.AxonReportedAt AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        cc.WarrantNumber AS WarrantNumber,
        cc.Counts AS Counts,
        cc.Drugs AS Drugs,
        cc.Doi AS DOI,
        cc.IsCorrectable AS IsCorrectable,
        cc.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND ci.AxonReportedAt IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > ci.AxonReportedAt THEN 0 ELSE 1 END) AS Adult,
        CAST(NULL AS nvarchar(4000)) AS ArrestMasterId,
        ci.Id AS CitationMasterId,
        ci.AxonCitationNumber AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        CAST(NULL AS nvarchar(4000)) AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Citation' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM TracsCollisionReports AS r
    INNER JOIN Records.TRACSCollision_SubCitation AS ci ON ci.ReportId = r.ReportId
    INNER JOIN Records.TRACSCollision_SubCitation_AxonCharges AS cc ON cc.ReportId = ci.ReportId AND cc.ParentId = ci.Id
    INNER JOIN Records.TRACSCollision_RelPersonToSubDocument AS rel
        ON rel.ReportId = ci.ReportId AND rel.TRACSCollision_ToEntSubDocumentId = ci.Id AND rel.SubType = 'Citation'
    INNER JOIN Records.TRACSCollision_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.TRACSCollision_FromEntPersonId
    INNER JOIN Records.TRACSCollision_EntCharge AS ch ON ch.ReportId = cc.ReportId AND ch.Id = cc.Charge
    LEFT JOIN Records.TRACSCollision_EntLocation AS eventloc ON eventloc.ReportId = ci.ReportId AND eventloc.Id = ci.AxonLocation
    LEFT JOIN Records.TRACSCollision_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.TRACSCollision_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.TRACSCollision_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.TRACSCollision_ToEntLocationId
),
WarrantSupplementArrestRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        a.AxonArrestTime AS ArrestDate,
        CAST(NULL AS datetime2) AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        ac.WarrantNumber AS WarrantNumber,
        ac.Counts AS Counts,
        ac.Drugs AS Drugs,
        ac.Doi AS DOI,
        CAST(NULL AS bit) AS IsCorrectable,
        ac.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND a.AxonArrestTime IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > a.AxonArrestTime THEN 0 ELSE 1 END) AS Adult,
        a.Id AS ArrestMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        a.AxonDisposition AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Arrest' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM WarrantSupplementReports AS r
    INNER JOIN Records.WarrantSupplement_EntArrest AS a ON a.ReportId = r.ReportId
    INNER JOIN WarrantSupplementArrestCharges AS ac ON ac.ReportId = a.ReportId AND ac.ParentId = a.Id
    INNER JOIN Records.WarrantSupplement_RelPersonToArrest AS rel
        ON rel.ReportId = a.ReportId AND rel.WarrantSupplement_ToEntArrestId = a.Id
    INNER JOIN Records.WarrantSupplement_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.WarrantSupplement_FromEntPersonId
    INNER JOIN Records.WarrantSupplement_EntCharge AS ch ON ch.ReportId = ac.ReportId AND ch.Id = ac.Charge
    LEFT JOIN Records.WarrantSupplement_EntLocation AS eventloc
        ON eventloc.ReportId = a.ReportId AND eventloc.Id = a.AxonArrestLocationLocation
    LEFT JOIN Records.WarrantSupplement_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.WarrantSupplement_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.WarrantSupplement_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.WarrantSupplement_ToEntLocationId
),
WarrantSupplementCitationRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        CAST(NULL AS datetime2) AS ArrestDate,
        ci.AxonReportedAt AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        cc.WarrantNumber AS WarrantNumber,
        cc.Counts AS Counts,
        cc.Drugs AS Drugs,
        cc.Doi AS DOI,
        cc.IsCorrectable AS IsCorrectable,
        cc.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND ci.AxonReportedAt IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > ci.AxonReportedAt THEN 0 ELSE 1 END) AS Adult,
        CAST(NULL AS nvarchar(4000)) AS ArrestMasterId,
        ci.Id AS CitationMasterId,
        ci.AxonCitationNumber AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        CAST(NULL AS nvarchar(4000)) AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Citation' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM WarrantSupplementReports AS r
    INNER JOIN Records.WarrantSupplement_SubCitation AS ci ON ci.ReportId = r.ReportId
    INNER JOIN Records.WarrantSupplement_SubCitation_AxonCharges AS cc ON cc.ReportId = ci.ReportId AND cc.ParentId = ci.Id
    INNER JOIN Records.WarrantSupplement_RelPersonToSubDocument AS rel
        ON rel.ReportId = ci.ReportId AND rel.WarrantSupplement_ToEntSubDocumentId = ci.Id AND rel.SubType = 'Citation'
    INNER JOIN Records.WarrantSupplement_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.WarrantSupplement_FromEntPersonId
    INNER JOIN Records.WarrantSupplement_EntCharge AS ch ON ch.ReportId = cc.ReportId AND ch.Id = cc.Charge
    LEFT JOIN Records.WarrantSupplement_EntLocation AS eventloc ON eventloc.ReportId = ci.ReportId AND eventloc.Id = ci.AxonLocation
    LEFT JOIN Records.WarrantSupplement_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.WarrantSupplement_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.WarrantSupplement_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.WarrantSupplement_ToEntLocationId
),
TracsArrestRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        a.AxonArrestTime AS ArrestDate,
        CAST(NULL AS datetime2) AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        ac.WarrantNumber AS WarrantNumber,
        ac.Counts AS Counts,
        ac.Drugs AS Drugs,
        ac.Doi AS DOI,
        CAST(NULL AS bit) AS IsCorrectable,
        ac.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND a.AxonArrestTime IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > a.AxonArrestTime THEN 0 ELSE 1 END) AS Adult,
        a.Id AS ArrestMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationMasterId,
        CAST(NULL AS nvarchar(4000)) AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        a.AxonDisposition AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Arrest' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM TracsReports AS r
    INNER JOIN Records.TRACSCitation_EntArrest AS a ON a.ReportId = r.ReportId
    INNER JOIN TracsArrestCharges AS ac ON ac.ReportId = a.ReportId AND ac.ParentId = a.Id
    INNER JOIN Records.TRACSCitation_RelPersonToArrest AS rel
        ON rel.ReportId = a.ReportId AND rel.TRACSCitation_ToEntArrestId = a.Id
    INNER JOIN Records.TRACSCitation_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.TRACSCitation_FromEntPersonId
    INNER JOIN Records.TRACSCitation_EntCharge AS ch ON ch.ReportId = ac.ReportId AND ch.Id = ac.Charge
    LEFT JOIN Records.TRACSCitation_EntLocation AS eventloc
        ON eventloc.ReportId = a.ReportId AND eventloc.Id = a.AxonArrestLocationLocation
    LEFT JOIN Records.TRACSCitation_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.TRACSCitation_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.TRACSCitation_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.TRACSCitation_ToEntLocationId
),
TracsCitationRows AS
(
    SELECT
        r.IncidentFriendlyId AS IncidentNumber,
        r.ReportFriendlyId AS ReportNumber,
        r.AxonIncidentFromDate AS OffenseDate,
        r.AxonIncidentFromDate AS IncidentDate,
        CAST(NULL AS datetime2) AS ArrestDate,
        ci.AxonReportedAt AS CitationDate,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonFirstName END AS FirstName,
        CASE WHEN p.AxonType LIKE '%UNKNOWN%' THEN 'UNKNOWN' ELSE p.AxonLastName END AS LastName,
        p.AxonMiddleName AS MiddleName,
        CASE WHEN CAST(p.AxonBirthdate AS date) > CAST(GETDATE() AS date) THEN NULL ELSE CAST(p.AxonBirthdate AS date) END AS BirthDate,
        p.AxonAge AS Age,
        p.AxonSex AS Sex,
        p.AxonHairColor AS HairColor,
        p.AxonEyeColor AS EyeColor,
        p.AxonHeightIn AS HeightIn,
        p.AxonWeightLb AS WeightLb,
        p.AxonRace AS Race,
        cc.WarrantNumber AS WarrantNumber,
        cc.Counts AS Counts,
        cc.Drugs AS Drugs,
        cc.Doi AS DOI,
        cc.IsCorrectable AS IsCorrectable,
        cc.BailAmountCents AS BailAmountCents,
        ch.AxonDescription AS Description,
        ch.AxonCode AS Code,
        ch.AxonSection AS Section,
        ch.AxonSeverity AS Severity,
        COALESCE(eventloc.AxonStreet1StreetName, eventloc.AxonCrossStreet1) AS CrossStreet1_StreetName,
        COALESCE(eventloc.AxonStreet2StreetName, eventloc.AxonCrossStreet2) AS CrossStreet2_StreetName,
        eventloc.AxonHouseNumber AS HouseNumber,
        eventloc.AxonStreet AS Street,
        eventloc.AxonUnitNumber AS UnitNumber,
        eventloc.AxonCity AS City,
        eventloc.AxonState AS State,
        eventloc.AxonPostalCode AS PostalCode,
        CONVERT(bit, CASE WHEN p.AxonBirthdate IS NOT NULL AND ci.AxonReportedAt IS NOT NULL AND DATEADD(YEAR, 18, p.AxonBirthdate) > ci.AxonReportedAt THEN 0 ELSE 1 END) AS Adult,
        CAST(NULL AS nvarchar(4000)) AS ArrestMasterId,
        ci.Id AS CitationMasterId,
        ci.AxonCitationNumber AS CitationNumber,
        homeloc.AxonHouseNumber AS ResidenceHouseNumber,
        homeloc.AxonStreet AS ResidenceStreet,
        homeloc.AxonUnitNumber AS ResidenceUnitNumber,
        homeloc.AxonCity AS ResidenceCity,
        homeloc.AxonState AS ResidenceState,
        homeloc.AxonPostalCode AS ResidencePostalCode,
        CAST(NULL AS bit) AS ConfidentialFlag,
        ch.AxonHierarchyNumber AS Hierarchy,
        CAST(NULL AS nvarchar(4000)) AS Disposition,
        CAST(NULL AS nvarchar(4000)) AS SuspectStatus,
        CAST('Citation' AS nvarchar(20)) AS RelationType,
        p.Id AS PersonExternalID,
        r.UpdatedAt AS UpdatedAt_Indexed_UTC
    FROM TracsReports AS r
    INNER JOIN Records.TRACSCitation_SubCitation AS ci ON ci.ReportId = r.ReportId
    INNER JOIN Records.TRACSCitation_SubCitation_AxonCharges AS cc ON cc.ReportId = ci.ReportId AND cc.ParentId = ci.Id
    INNER JOIN Records.TRACSCitation_RelPersonToSubDocument AS rel
        ON rel.ReportId = ci.ReportId AND rel.TRACSCitation_ToEntSubDocumentId = ci.Id AND rel.SubType = 'Citation'
    INNER JOIN Records.TRACSCitation_EntPerson AS p
        ON p.ReportId = rel.ReportId AND p.Id = rel.TRACSCitation_FromEntPersonId
    INNER JOIN Records.TRACSCitation_EntCharge AS ch ON ch.ReportId = cc.ReportId AND ch.Id = cc.Charge
    LEFT JOIN Records.TRACSCitation_EntLocation AS eventloc ON eventloc.ReportId = ci.ReportId AND eventloc.Id = ci.AxonLocation
    LEFT JOIN Records.TRACSCitation_RelPersonToLocation AS hrl
        ON hrl.ReportId = p.ReportId AND hrl.TRACSCitation_FromEntPersonId = p.Id AND hrl.AxonType = 'HOME'
    LEFT JOIN Records.TRACSCitation_EntLocation AS homeloc
        ON homeloc.ReportId = hrl.ReportId AND homeloc.Id = hrl.TRACSCitation_ToEntLocationId
),
CombinedRows AS
(
    SELECT * FROM ArrestRows
    UNION ALL SELECT * FROM CitationRows
    UNION ALL SELECT * FROM Form4CArrestRows
    UNION ALL SELECT * FROM Form4CCitationRows
    UNION ALL SELECT * FROM CourtDispositionArrestRows
    UNION ALL SELECT * FROM CourtDispositionCitationRows
    UNION ALL SELECT * FROM TracsCollisionArrestRows
    UNION ALL SELECT * FROM TracsCollisionCitationRows
    UNION ALL SELECT * FROM WarrantSupplementArrestRows
    UNION ALL SELECT * FROM WarrantSupplementCitationRows
    UNION ALL SELECT * FROM TracsArrestRows
    UNION ALL SELECT * FROM TracsCitationRows
)
SELECT
    IncidentNumber,
    ReportNumber,
    OffenseDate,
    IncidentDate,
    ArrestDate,
    CitationDate,
    FirstName,
    LastName,
    MiddleName,
    BirthDate,
    Age,
    Sex,
    HairColor,
    EyeColor,
    HeightIn,
    WeightLb,
    Race,
    WarrantNumber,
    Counts,
    Drugs,
    DOI,
    IsCorrectable,
    BailAmountCents,
    Description,
    Code,
    Section,
    Severity,
    CrossStreet1_StreetName,
    CrossStreet2_StreetName,
    HouseNumber,
    Street,
    UnitNumber,
    City,
    State,
    PostalCode,
    Adult,
    ArrestMasterId,
    CitationMasterId,
    CitationNumber,
    ResidenceHouseNumber,
    ResidenceStreet,
    ResidenceUnitNumber,
    ResidenceCity,
    ResidenceState,
    ResidencePostalCode,
    ConfidentialFlag,
    Hierarchy,
    Disposition,
    SuspectStatus,
    RelationType,
    PersonExternalID,
    UpdatedAt_Indexed_UTC
FROM CombinedRows;
