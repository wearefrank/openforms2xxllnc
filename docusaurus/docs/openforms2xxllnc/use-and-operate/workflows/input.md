---
sidebar_position: 15
---

# Submission object and form fields

Both registration routes deliver an Objects API object to the selector. On the notification route, the HTTP callback is **not** that object: it carries `resourceUrl`, and the integration fetches the object before queueing it. On the direct route, Open Forms posts the object itself.

## What goes where

| Location in the object | Expected content |
| --- | --- |
| `record.data.public_reference` | Open Forms' submission reference. Used with the target case number to identify queued commands. Do not put this in the case-number field. |
| `record.data.data.gegevenstweewegcommunicatie.zaaknummer` | Existing target case number. The named form section selects the workflow. |
| `record.data.data.uw-gegevens…` | Subject type, authentication method, and the matching authenticated field set. A top-level BSN or email is not a substitute. |
| `record.data.attachments` | Array of **document resource URLs**, not file contents, form upload widgets or download URLs. |
| `record.data.pdf_url` | Document resource URL of the result PDF, when present. Its metadata supplies the `inhoud` download URL, just as for an attachment. |

This shortened synthetic example shows the nesting and field names, **not** a complete schema for creating objects in a particular Objects API. Configure that service's object type, type version and other registration metadata separately. Replace all example identifiers for a real test.

```json title="Direct submission or object fetched from resourceUrl (excerpt)"
{
  "record": {
    "data": {
      "public_reference": "OF-EXAMPLE-01",
      "data": {
        "gegevenstweewegcommunicatie": { "zaaknummer": "ZAAK-EXAMPLE-01" },
        "uw-gegevenscompleet": {
          "initiatingSubject": "persoon",
          "initiatingSubjectAuth": "DigiD",
          "fieldSetMetDigiD": {
            "persoonsgegevensMD": { "bsnPMD": "SYNTHETIC-BSN" },
            "contactgegevensMD": { "eMailadresPMD": "test@example.invalid" }
          }
        }
      },
      "attachments": [
        "https://documents.example.invalid/api/v1/enkelvoudiginformatieobjecten/00000000-0000-4000-8000-000000000001"
      ],
      "pdf_url": "https://documents.example.invalid/api/v1/enkelvoudiginformatieobjecten/00000000-0000-4000-8000-000000000002"
    }
  }
}
```

## Authenticated initiator

The [field-set filter](https://github.com/wearefrank/openforms2xxllnc/blob/main/src/main/configurations/xxllnc/Common/xsl/FilterUwGegevensSection.xslt) selects the field set by `initiatingSubject` (or `bentUEenPersoonOfEenBedrijf`) and `initiatingSubjectAuth`, comparing their values case-insensitively. The property names themselves are case-sensitive. Unauthenticated field sets do not qualify for this workflow.

| | Person | Organisation |
| --- | --- | --- |
| Subject / authentication | `persoon` / `DigiD` | `bedrijf` / `eHerkenning` |
| Selected field set | `fieldSetMetDigiD` | `fieldSetBedrijfMEH` |
| Identifier (example form keys) | `persoonsgegevensMD.bsnPMD` | `gegevensBedrijfOrganisatieMEH.kvKNummerMEH` |
| Compared to in `zakLa01` | `heeftAlsInitiator/gerelateerde/natuurlijkPersoon/inp.bsn` | `heeftAlsInitiator/extraElementen/extraElement[@naam='kvkNummer']` |
| Recipient when email is used | `contactgegevensMD.eMailadresPMD` | `communicatieMEH.eMailadresMEH` |

Both identifiers in the comparison must be non-empty and equal. The integration checks the authenticated field-set structure; it does not perform the DigiD or eHerkenning login. Configure authentication **in Open Forms** and restrict who can submit to the integration. A missing `uw-gegevens` section and an unsupported workflow are processing errors, not an instruction to email the submitter.

For complete examples, see the integration's [SoapUI scenarios](https://github.com/wearefrank/openforms2xxllnc/blob/main/e2e/SoapUI/openforms2xxllnc-e2e-soapui-project.xml). Use synthetic data when reproducing a case.

## Keys that are not valid XML names

The integration converts the submission to XML. Before that, it renames every key that starts with a digit, because such a key is not a valid XML element name. A top-level key gets the prefix `item`. A key inside an object gets the name of that object as prefix. For example, a key `2fa` inside `contactgegevens` becomes `contactgegevens2fa`. Keys inside arrays are not renamed. The same step replaces control characters (other than tab, line feed and carriage return) and surrogate code units in the JSON text with the replacement character `U+FFFD`. Characters outside the Basic Multilingual Plane, such as emoji, are therefore replaced too, one replacement character per code unit.

The renamed keys appear in the stored XML and in Ladybug reports, not in Open Forms. Keep this in mind when you search a failed message for a field.
