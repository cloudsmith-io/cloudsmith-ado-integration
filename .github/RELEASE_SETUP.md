# Automated Release Setup

The release workflow builds and publishes the Azure DevOps extension when a change to `CHANGELOG.md` reaches `main` and the newest version in `CHANGELOG.md` has no GitHub release. A pushed semantic version tag also starts the workflow.

## Required configuration

### Marketplace Trusted Publishing

The GitHub Actions release job uses [Marketplace Trusted Publishing](https://learn.microsoft.com/en-us/azure/devops/extend/publish/overview#publish-with-oidc-trusted-publishing).

### Automation secrets

Configure the following under **Settings > Secrets and variables > Actions**.

| Type | Name | Purpose |
| --- | --- | --- |
| Secret | `CLOUDSMITH_BOT_TOKEN` | Cloudsmith Bot token that opens and merges the Cloudsmith CLI bump pull requests. It needs `Contents: write`, `Pull requests: write`, and `Commit statuses: read` |
| Secret | `CLOUDSMITH_BOT_SSH_SIGNING_KEY` | Private SSH key that signs the commits of Cloudsmith Bot |

Configure the following under **Settings > Secrets and variables > Dependabot**.

| Type | Name | Purpose |
| --- | --- | --- |
| Secret | `CLOUDSMITH_BOT_TOKEN` | Cloudsmith Bot token that approves and merges minor and patch Dependabot pull requests |

## Version and compatibility rules

Before releasing, the following versions must match:

- `vss-extension.json` → `version`
- `cloudsmith-task/task.json` → `version.Major`, `version.Minor`, and `version.Patch`
- `cloudsmith-task/package.json` → `version`
- The newest version in `CHANGELOG.md`

Do not change the extension publisher, extension ID, task GUID, or task name. These stable identifiers allow existing pipelines to continue resolving their selected task major.

Version 1 source is maintained on the `v1` branch. Pipelines using `CloudsmithCliSetupAndAuthenticate@1` remain on that major; publishing version 2 does not require users to migrate automatically.

## Release process

1. Update the extension, task, and package versions.
2. Add the version to `CHANGELOG.md` and update the migration documentation.
3. Run the test suite and package the extension locally.
4. Commit and merge the release changes.

For example:

```bash
cd cloudsmith-task
pnpm install --frozen-lockfile
pnpm test
cd ..
pnpm dlx tfx-cli extension create --manifest-globs vss-extension.json --output-path dist/
```

The workflow then:

1. Confirms the release, extension manifest, task manifest, and package versions match.
2. Runs the unit and public-contract tests.
3. Confirms that the `v1` maintenance branch exists for a version 2 or later release.
4. Builds one VSIX without Marketplace access. A separate reusable workflow hashes it on a fresh runner and generates a [signed build provenance attestation](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations) for its digest.
5. Verifies the VSIX against the signer workflow, source commit and ref in the `publish` job, then writes a portable `.vsix.sha256` checksum.
6. Publishes that VSIX to Marketplace, checks its SHA-256 digest again and attaches the file, checksum and `.sigstore.json` bundle to the GitHub release. The release notes include the [verification command](../README.md#verify-a-release).

## Cloudsmith CLI updates

The `cliVersion` input defaults to a pinned Cloudsmith CLI version. Each Cloudsmith CLI release sends the `cloudsmith-cli-release` event to this repository. The bump workflow then runs `scripts/bump-cli-version.js`, which pins the new CLI version, increments the extension version, and adds a `CHANGELOG.md` section. Cloudsmith Bot opens the pull request and merges it when the checks pass. The merge starts the release workflow.

The script ignores a CLI release with a different major version. A new CLI major version needs a new task major version. To pin a version by hand, run the bump workflow with the `version` input.

## Troubleshooting

| Problem | Check |
| --- | --- |
| Version mismatch | Align all three manifests with the newest version in `CHANGELOG.md`. |
| Contract test failure | Restore the stable extension/task identity or document and plan a new major. |
| Missing `v1` branch | Restore the version 1 maintenance branch before releasing version 2 or later. |
| Attestation failure | Check the `provenance` job's `attestations: write` and `id-token: write` permissions. A verification failure blocks publication. |
| Marketplace authentication failure | Confirm the policy on the manifest publisher matches the repository, workflow filename and environment. Rerun the failed job to obtain a fresh credential. |
