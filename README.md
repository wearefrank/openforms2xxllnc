# Openforms2xxllnc

Openforms2xxllnc adds the result PDF and attachments from [Open Forms](https://github.com/open-formulieren/open-forms) to an existing xxllnc case through StUF/ZDS. It does not create cases. The submitter must authenticate with DigiD or eHerkenning and match the case initiator.

Open Forms can submit directly to the integration's Objects API endpoint, or use a separate Objects API and trigger the integration through the Notificaties API. Both routes use the Documenten API for the source files.

## Documentation

- Read the [integration documentation](https://wearefrank.github.io/openforms2xxllnc/) for setup, workflow diagrams, cleanup, and retries.
- See [Contributing](./CONTRIBUTING.md) for local development and testing, or the [Docusaurus README](./docusaurus/README.md) to build and edit the documentation.