---
sidebar_position: 30
---

# Testing

The integration has two kinds of automated tests. Run them locally before you open a pull request.

| Kind | Location | Scope |
| --- | --- | --- |
| Larva scenarios | `src/test/testtool` | Individual stylesheets and adapters. |
| SoapUI project | `e2e/SoapUI/openforms2xxllnc-e2e-soapui-project.xml` | The whole integration against mocked services. |

## Larva scenarios

Larva scenarios run from the Frank!Console. Each scenario has a `.properties` file and `in.xml` and `out.xml` files. Today there are scenarios for two units:

- `ConvertISO639Taal`: language code conversion between alpha-2, alpha-3t and alpha-3b codes.
- `FilterUwGegevensSection`: selection of the field set by subject type and authentication method (DigiD person, eHerkenning organisation, and the unauthenticated variants).

Add a scenario for every stylesheet or adapter you change when it can be tested in isolation. Larva is the better fit for unit-sized behavior. Interaction with mock services is easier in SoapUI.

## SoapUI end-to-end project

The project has one test suite, `e2e`, and five mock services:

| Mock service | Stands in for |
| --- | --- |
| `ZDS-BeantwoordVraag-Mock` | The xxllnc case lookup. |
| `ZDS-VrijeBerichten-Mock` | The document identifier request. |
| `ZDS-OntvangAsynchroon-Mock` | The document upload. |
| `Documenten API Mock` | The Documenten API. |
| `Objects API Mock` | The Objects API. |

The default endpoint properties in `DeploymentSpecifics.properties` point at the mock ports `8097` (`VrijBericht`), `8098` (`BeantwoordVraag`) and `8099` (`OntvangAsynchroon`) on `host.docker.internal`. Start all mock services before you run a case.

### Test cases

| Test case | Scenario, from the test case name |
| --- | --- |
| `tweewegcommunicatie HappyFlowPersoon`, `HappyFlowBedrijf` | A person with DigiD or an organisation with eHerkenning adds documents to an open case. |
| `tweewegcommunicatie CaseNotFoundPersoon`, `CaseNotFoundBedrijf` | The case does not exist. |
| `tweewegcommunicatie SubjectNotEqualsCaseSubjectBSN`, `SubjectNotEqualsCaseSubjectKvK` | The submitter is not the initiator. |
| `tweewegcommunicatie ClosedCasePersoon`, `ClosedCaseBedrijf` | The case is closed. |
| `tweewegcommunicatie NoAuthPersoon`, `NoAuthBedrijf` | The submitter is not authenticated. |
| `tweewegcommunicatie NoBSN`, `NoKvK` | The identifier is missing. |
| `tweewegcommunicatie MissingUwGegevens` | The `uw-gegevens` section is missing. |
| `workflowselector MissingGegevenstweewegcommunicatie` | The `gegevenstweewegcommunicatie` section is missing. |
| `Illegal Xml Elements - change to tweewegcommunicatie section` | Keys that are not valid XML names. |

:::warning[A passing case does not prove correct behavior]
The SoapUI cases were made for manual testing. They create the right scenario, but assertions are not configured for all of them, so a passing case does not necessarily mean the integration behaved correctly. Inspect the result in Ladybug and in the mocks. Adding proper assertions is a known improvement.
:::

### Coding standards

- Put dynamic properties, the temporary values during a run, in the **Properties** test step. Their values are cleared when the project is saved.
- Put static properties in the **Custom Properties** of the test case, test suite or project.
- A save script clears dynamic values so Git sees only functional changes. SoapUI disables load and save scripts by default. Enable them under **File > Preferences > Global Security Settings**.
- Enable **Pretty Print Project Files** and disable **Cache WSDLs** under **File > Preferences > WSDL Settings**.
- When you open the project in a newer SoapUI, save it and put the resulting changes in a separate pull request.
- Keep changes small. Do not combine changes that add and remove large parts.

## Manual verification

Use the checks in [Deploy the integration](../deploy-and-configure/deployment.mdx#verify-before-accepting-submissions) after a deployment. Use synthetic data only.
