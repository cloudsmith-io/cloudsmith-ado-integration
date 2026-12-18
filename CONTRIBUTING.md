# Contributing

Thank you for contributing to the Cloudsmith Azure DevOps integration.

## Public contract

The Marketplace extension and task identities allow existing pipelines to resolve the correct task major. Do not change these values:

| File | Field | Stable value |
| --- | --- | --- |
| `vss-extension.json` | `publisher` | `Cloudsmith` |
| `vss-extension.json` | `id` | `CloudsmithCliSetupAndAuthenticate` |
| `cloudsmith-task/task.json` | `id` | `06C63887-BA6C-4F36-8BB5-34A817634C29` |
| `cloudsmith-task/task.json` | `name` | `CloudsmithCliSetupAndAuthenticate` |

The `cliVersion`, `authMethod`, `oidcNamespace`, `oidcServiceSlug`, and `apiKey` input names are also part of the migration contract. Changes to their meaning require a new task major and a migration guide.

Version 1 remains on the `v1` branch. Version 2 intentionally does not include the removed `pipInstall` and `oidcAuthOnly` compatibility paths.

## Supported agents

The task supports every Azure Pipelines agent that Microsoft supports and that has a Node.js handler the task declares. The task declares `Node24` and `Node20_1`. `minimumAgentVersion` is `3.232.1`, the first agent with the `Node20_1` handler.

Azure DevOps Services supports only the most recent agent. Azure DevOps Server sets the lower limit:

| Azure DevOps Server | Agent | End of support |
| --- | --- | --- |
| 2019.1.2 | 3.225.0 | 2029-04-11 |
| 2020.1.2 | 3.225.0 | 2030-10-09 |
| 2022.2 | 3.238.0 | 2033-01-12 |

Agents from 4.265.0 to 4.270.x select `Node24` with no fallback to Node.js 20. On a host that cannot run Node.js 24, use agent 4.271.0 or later.

Do not remove a handler or raise `minimumAgentVersion` in the same task major. Review this section when an Azure DevOps Server version reaches end of support. Sources: [agent versions](https://learn.microsoft.com/azure/devops/pipelines/agents/v4-agent) and [Azure DevOps Server lifecycle](https://learn.microsoft.com/lifecycle/products/azure-devops-server-2019).

## Prerequisites

- Node.js 24
- pnpm 12
- [Azure DevOps Extension CLI (`tfx-cli`)](https://github.com/microsoft/tfs-cli), when packaging the extension

## Repository layout

- `cloudsmith-task/main.js` contains the Azure Pipelines task handler.
- `cloudsmith-task/task.json` defines the public inputs, outputs, and task version.
- `cloudsmith-task/installer/` contains synchronized Cloudsmith CLI installer scripts.
- `tests/` contains unit, platform-behaviour, security, and public-contract tests.
- `vss-extension.json` defines the Marketplace extension.

## Local development

Install dependencies and run the checks:

```bash
cd cloudsmith-task
pnpm install --frozen-lockfile
node --check main.js
pnpm test
```

Do not use real API keys, PATs, or OIDC tokens in local tests. The test suite uses fake installers and credentials and must not contact Cloudsmith or Azure DevOps.

## Package the extension

From the repository root:

```bash
pnpm dlx tfx-cli extension create \
  --manifest-globs vss-extension.json \
  --output-path dist/
```

Inspect the generated VSIX before publishing and confirm it contains `main.js`, `task.json`, and both installer scripts.

## Pull requests

1. Create a branch from `main`.
2. Make a focused change and update the relevant documentation.
3. Run the local checks and package the extension when task contents change.
4. Describe user-visible behaviour, migration impact, and validation in the pull request.

Use Conventional Commit prefixes such as `feat:`, `fix:`, `test:`, `docs:`, `ci:`, and `chore:`. Use `feat!:` for a breaking task change.

## Releases

See [Automated Release Setup](.github/RELEASE_SETUP.md) for version alignment, tagging, and publishing instructions.

## License

This project is available under the [Apache License 2.0](LICENSE).
