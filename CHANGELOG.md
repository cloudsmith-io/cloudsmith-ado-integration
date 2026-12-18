# 📦 Changelog

All notable changes to this project will be documented in this file.  
This project adheres to [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

---

## [2.2.3] - 2026-12-18
### 🚀 Changed
- **Node.js 24 task runtime**
  The task declares the `Node24` execution handler. Azure Pipelines agents that support Node.js 24 no longer show the Node.js 20 end-of-life warning. Agents earlier than 4.265.0 continue to use the `Node20_1` handler. On a host that cannot run Node.js 24, use agent 4.271.0 or later.

### 🛡️ Security
- **semver 5.7.3**
  The packaged `semver` dependency is 5.7.3, which fixes a regular expression denial of service in range parsing.

---

## [2.2.2] - 2026-12-10
### 🚀 Changed
- **Cloudsmith CLI 1.32.3**
  The `cliVersion` input defaults to Cloudsmith CLI 1.32.3.

---

## [2.2.1] - 2026-12-04
### 🚀 Changed
- **Cloudsmith CLI 1.32.2**
  The `cliVersion` input defaults to Cloudsmith CLI 1.32.2.

---

## [2.2.0] - 2026-12-04
### 🚀 Changed
- **Cloudsmith CLI 1.32.1**
  The `cliVersion` input defaults to Cloudsmith CLI 1.32.1.
- **Pinned default CLI version**
  The `cliVersion` input defaults to a pinned Cloudsmith CLI version instead of `latest`. A new major version of the CLI does not reach pipelines that use the default. The maintainers update the pinned version for each CLI release with the same major version. Set `cliVersion` to `latest` to install the newest release.

---

## [2.1.0] - 2026-09-24
### ✨ Added
- **`exportAuthToken` input**
  When enabled, the task resolves credentials with `cloudsmith credential-helper generic` and validates the version 1 JSON response. It exports `password` as the secret variable `CLOUDSMITH_API_KEY` and `username` as `CLOUDSMITH_USERNAME`. With OIDC, this restores the `@1` behaviour: later steps and other tools can use the exchanged Cloudsmith token. Requires Cloudsmith CLI 1.21.0 or later.

---

## [2.0.0] - 2026-07-30
### 🚀 Changed
- **Standalone CLI binary**
  The task now installs the self-contained Cloudsmith CLI binary via the bundled installer scripts (`install.sh` / `install.ps1`). No Python or pip is required on the agent.
- **CLI-native OIDC**
  The CLI performs the OIDC token exchange itself on first use. The task only validates the agent OIDC context and exports `CLOUDSMITH_ORG` and `CLOUDSMITH_SERVICE_SLUG`. OIDC now uses audience `api://AzureADTokenExchange` (was `cloudsmith`) — update your Cloudsmith OIDC provider configuration.
- **Install location and PATH**
  The CLI installs under the agent tools directory (configurable via `installDirectory`) instead of `/usr/local/bin`, and the task prepends the binary directory to `PATH` for subsequent steps.
- **New output variables**
  `cliVersion`, `target`, `cliPath`, and `binDirectory`.
- **`verifyAuth` input**
  Optionally runs `cloudsmith whoami` after setup.

### 🛡️ Security
- **API key masked**
  `CLOUDSMITH_API_KEY` is now exported as a secret pipeline variable; map it into the `env` of steps that need it.
- **Dependency updates**
  Applied `npm audit fix` for transitive dependencies, and bumped `azure-pipelines-task-lib` from `^4.17.3` to `^5.278.0`, clearing high-severity advisories in `adm-zip`, `minimatch`, and `uuid` (`uuid` is no longer a dependency of the task lib as of v5).

### ✨ Added
- **Security policy and marketplace overview**
  Added `SECURITY.md` with private vulnerability reporting guidance, and a marketplace overview page with a working license link.

### ✂️ Removed
- **`pipInstall` and `oidcAuthOnly` inputs**
  The task always installs the standalone binary. The exchanged OIDC token is no longer exported as `$(CLOUDSMITH_API_KEY)`.
- **axios dependency**
  The task no longer performs HTTP requests; `azure-pipelines-task-lib` is the only runtime dependency.

---

## [1.2.1] - 2026-02-20
### 🛡️ Security
- **Updated axios dependency**
  Bumped axios from `^1.7.7` to `^1.13.5` to address a security vulnerability flagged by Dependabot.

### 🔧 Changed
- **Fixed Node.js execution handler**
  Corrected the Node 20 execution handler from `Node20` to `Node20_1` (the valid Azure DevOps handler name).
  Modern agents now correctly use Node 20 instead of silently falling back to Node 16.

### ✂️ Removed
- **Dropped Node 16 execution handler**
  Removed the end-of-life Node 16 fallback. The task now requires Azure DevOps agents that support the Node 20 and Node 18 runtime (agent v3.220+). 

---

## [1.2.0] - 2025-11-12
### 🚀 Enhanced
- **Native Azure DevOps OIDC Support**  
  Simplified OIDC authentication by using Azure DevOps' built-in OIDC tokens (`System.OidcRequestUri`).  
  No longer requires Azure AD app registration, client secrets, or tenant configuration.  

### ✂️ Removed
- **Azure AD Client Credentials Dependencies**  
  Eliminated the need for `clientId`, `clientSecret`, `appIdUri`, and `tenantId` parameters.  
  Reduces security risk by removing stored secrets and simplifies pipeline configuration.  

### 🔧 Changed
- **Simplified Task Inputs**  
  OIDC authentication now requires `oidcNamespace` (Cloudsmith organization name) and `oidcServiceSlug` (service account slug).  
  Reduced from 6 required parameters to just 2.  

### 🛡️ Security
- **Enhanced Security Model**  
  Uses short-lived, automatically managed Azure DevOps OIDC tokens.  
  Leverages pipeline context claims for improved authentication security.  

---

## [1.1.2] - 2025-11-12
### 🔧 Fixed
- **Backwards Support**  
  Downgrading to support the Entra OIDC method.

---

## [1.1.1] - 2025-10-27
### 🔧 Fixed
- **Node 16 Support**  
  Added Node 16 execution handler to improve compatibility with older Azure DevOps agent environments.  
  Extension now supports Node 16, 18, and 20 for maximum agent compatibility.  

---

## [1.0.0] - 2025-08-24
### Added
- **`oidcAuthOnly` option**  
  Allows skipping CLI installation entirely and only authenticating via OIDC.  
  When enabled, it saves the OIDC token as `CLOUDSMITH_API_KEY` for use in later pipeline steps.  

- **`pipInstall` option**  
  Provides an alternative installation method using `pip` instead of the zipapp.  
  Useful for environments where zipapp installation is restricted.  

### Changed
- First **production release** of the task with stable functionality.  
- Improved input handling in task UI to hide irrelevant flags when `oidcAuthOnly` is selected.  

---

## [0.0.1] - 2024-11-02
### Added
- Initial preview release of **Cloudsmith CLI Setup and Authenticate** for Azure Pipelines.  
- Features:
  - Install Cloudsmith CLI (`cloudsmith.pyz`) on agent.  
  - Authenticate with Cloudsmith using API Key or OIDC.  
  - Expose authentication via `CLOUDSMITH_API_KEY` environment variable for subsequent tasks.  

---

[2.2.3]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v2.2.3
[2.2.2]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v2.2.2
[2.2.1]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v2.2.1
[2.2.0]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v2.2.0
[2.1.0]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v2.1.0
[1.2.1]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v1.2.1
[1.2.0]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v1.2.0
[1.1.2]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v1.1.2
[1.1.1]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v1.1.1
[1.1.0]: https://github.com/cloudsmith-io/cloudsmith-ado-integration/releases/tag/v1.1.0