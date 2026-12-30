# Vercel Cheat Sheet

Test a Vercel Function, read query parameters and return structured HTTP errors.

## Vercel commands

Use a project-local Vercel CLI from a trusted checkout. Verify your active team, linked project and deployment URL. Preview builds execute project code and may use paid resources. Keep environment files outside version control.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://vercel.com/docs/cli) · 31 commands

### Scope and source

**Check** · Confirm the installed CLI version.

```bash
npx vercel --version
```

**Change** · Authenticate interactively using the intended account.

```bash
npx vercel login
```

**Check** · Read the current user before selecting a team.

```bash
npx vercel whoami
```

**Check** · Discover team slugs for explicit scoping.

```bash
npx vercel teams ls
```

**Change** · Change the active team interactively.

```bash
npx vercel switch
```

**Check** · Identify the project in the selected scope.

```bash
npx vercel project ls
```

**Check** · Review build configuration and project metadata.

```bash
npx vercel project inspect lab-web
```

**Change** · Bind this directory to an existing project and inspect local .vercel metadata.

```bash
npx vercel link --project lab-web
```

**Check** · Compare variable names and environments without downloading secret values.

```bash
npx vercel env ls
```

**Change** · Enter a preview-only value interactively. Redeploy to apply it.

```bash
npx vercel env add API_URL preview
```

**Change** · Write a sensitive local environment file. Check ignore rules before pulling.

```bash
npx vercel env pull .env.preview.local --environment=preview
```

### Development and promotion

**Change** · Refresh settings and environment data required by a local preview build.

```bash
npx vercel pull --environment=preview
```

**Change** · Run framework development behavior locally on the specified port.

```bash
npx vercel dev --listen 3000
```

**Change** · Create local build output under .vercel/output for inspection.

```bash
npx vercel build
```

**Change** · Upload a reviewed local preview build without rebuilding it remotely.

```bash
npx vercel deploy --prebuilt
```

**Change** · Upload source for a new preview deployment and record its URL.

```bash
npx vercel deploy
```

**Check** · Compare recent deployment status and age for one project.

```bash
npx vercel ls lab-web
```

**Check** · Check project, target and readiness for the exact deployment.

```bash
npx vercel inspect "$DEPLOYMENT_URL"
```

**Check** · Read build diagnostics privately before retrying a failure.

```bash
npx vercel inspect "$DEPLOYMENT_URL" --logs
```

**Check** · Inspect runtime events for the deployment experiencing errors.

```bash
npx vercel logs "$DEPLOYMENT_URL"
```

**Change** · Rebuild an existing deployment after checking whether it targets production.

```bash
npx vercel redeploy "$DEPLOYMENT_URL"
```

**Change** · Publish the current checkout to production after review and smoke testing.

```bash
npx vercel deploy --prod
```

**Change** · Move production routing to a selected ready deployment. Check environment compatibility.

```bash
npx vercel promote "$DEPLOYMENT_URL"
```

**Change** · Return traffic to a previous eligible production deployment without reverting database changes.

```bash
npx vercel rollback "$DEPLOYMENT_URL"
```

### Domains and cleanup

**Check** · Confirm the domain belongs to the active team.

```bash
npx vercel domains ls
```

**Check** · Review verification state and expected nameserver configuration.

```bash
npx vercel domains inspect example.com
```

**Check** · Inspect DNS records managed by Vercel for the zone.

```bash
npx vercel dns ls example.com
```

**Check** · Map friendly domains to deployment URLs.

```bash
npx vercel alias ls
```

**Change** · Route a verified test hostname to a specific deployment.

```bash
npx vercel alias set "$DEPLOYMENT_URL" test.example.com
```

**Remove** · Remove the temporary alias after confirming it has no users.

```bash
npx vercel alias rm test.example.com
```

**Change** · End the local CLI login without deleting the project.

```bash
npx vercel logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `api/` | Function directory |
| `vercel dev` | Local runtime |
| `Preview` | Deployment for review |
| `Production` | Live deployment target |

## Before you start

Use Node.js and the Vercel CLI. Run in a new test folder. The CLI may prompt for login and project linking. Review the selected team first.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `package.json`

```json
{"private":true,"type":"module"}
```

### `api/greet.js`

```javascript
export default function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const name = (url.searchParams.get("name") || "").trim();
  if (!name || name.length > 40) {
    return res.status(400).json({error: "Use 1 to 40 characters"});
  }
  return res.status(200).json({greeting: "Hello " + name});
}
```

## Run locally

```bash
node --check api/greet.js
npx vercel dev --listen 3000
```

Select the test project when prompted. The function path follows the file name under api.

## Exercise the input boundary

```bash
curl -i 'http://localhost:3000/api/greet?name=Ali'
curl -i 'http://localhost:3000/api/greet?name=%20'
```

The first response contains Hello Ali. The second returns 400 because the decoded space becomes empty after trimming.

## Troubleshooting

**Unexpected 404** — Check the linked project root and request /api/greet without a file extension.

**Different environment** — Compare development and preview variables by name. Keep credentials out of function responses.

## Further reading

[Vercel documentation](https://vercel.com/docs/cli/dev)


## Practice lab

### Preview succeeds and production fails

Compare the selected project, root directory, runtime and environment variable names. Reproduce a request using the deployment-specific URL before the public domain. Inspect the function logs for a single request ID and keep configuration values outside shared reports.

## Vercel Terraform provider

The provider manages projects, DNS records and deployment settings from Terraform. Check the provider resource schema before transferring a field into application code.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Alias lookup / Blob store secrets lookup

### Alias lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/alias.md)

#### vercel_alias (Data Source)

Provides information about an existing Alias resource.

An Alias allows a `vercel_deployment` to be accessed through a different URL.

#### Required

`alias` (String) The Alias or Alias ID to be retrieved.

#### Optional

`team_id` (String) The ID of the team the Alias and Deployment exist under. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`deployment_id` (String) The ID of the Deployment the Alias is associated with.

`id` (String) The ID of this resource.

### Blob object lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/blob_object.md)

#### vercel_blob_object (Data Source)

Provides metadata about an existing object in a Vercel Blob store.

#### Required

`pathname` (String) The pathname of the Blob object within the store.

`store_id` (String) The ID of the Blob store that contains the object.

#### Optional

`team_id` (String) The ID of the team that owns the Blob store. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`cache_control` (String) The full Cache-Control header stored on the Blob object.

`cache_control_max_age` (Number) The cache max-age, in seconds, stored on the Blob object.

`content_disposition` (String) The content disposition returned for the Blob object.

`content_type` (String) The content type stored on the Blob object.

`download_url` (String) The Blob object URL with download semantics enabled.

`etag` (String) The current ETag for the Blob object.

`id` (String) The unique identifier for this Blob object. Format: `store_id/pathname`.

`size` (Number) The size of the Blob object in bytes.

`uploaded_at` (String) The timestamp at which the Blob object was uploaded.

`url` (String) The canonical URL for the Blob object.

### Blob project connections lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/blob_project_connections.md)

#### vercel_blob_project_connections (Data Source)

Provides the project connections for a Vercel Blob store.

#### Required

`store_id` (String) The ID of the Blob store whose project connections should be read.

#### Nested Schema for connections

`env_var_prefix` (String) The prefix used for the generated Blob environment variable names.

`environments` (Set of String) The environments in which the generated Blob environment variables exist.

`id` (String) The ID of the Blob store project connection.

`production_deployment_id` (String) The ID of the latest production deployment for the connected project, if any.

`production_deployment_url` (String) The URL of the latest production deployment for the connected project, if any.

`project_framework` (String) The framework configured for the connected Vercel project, if any.

`project_id` (String) The ID of the connected Vercel project.

`project_name` (String) The name of the connected Vercel project.

`read_write_token_env_var_name` (String) The generated environment variable name that contains the Blob read/write token. Null when the connection doesn't include the token or its environment variables can't be read.

### Blob store lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/blob_store.md)

#### vercel_blob_store (Data Source)

Provides information about an existing Vercel Blob store.

#### Required

`id` (String) The ID of the Blob store.

#### Read-Only

`access` (String) Whether blobs created in this store are `public` or `private` by default.

`created_at` (Number) The Unix timestamp, in milliseconds, when the Blob store was created.

`file_count` (Number) The number of files currently stored in the Blob store.

`name` (String) The name of the Blob store.

`region` (String) The region in which the Blob store exists.

`size` (Number) The size of the Blob store in bytes.

`status` (String) The current status of the Blob store.

`updated_at` (Number) The Unix timestamp, in milliseconds, when the Blob store was last updated.

### Blob store secrets lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/blob_store_secrets.md)

#### vercel_blob_store_secrets (Data Source)

Provides the default read/write token for a Vercel Blob store.

#### Required

`store_id` (String) The ID of the Blob store whose secrets should be read.

#### Read-Only

`read_write_token` (String, Sensitive) The default Blob read/write token for the store.

## Blob stores lookup / Edge config lookup

### Blob stores lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/blob_stores.md)

#### vercel_blob_stores (Data Source)

Provides the Blob stores available to the configured team or personal account.

#### Optional

`team_id` (String) The ID of the team whose Blob stores should be listed. Required when configuring a team resource if a default team has not been set in the provider.

### Deployment lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/deployment.md)

#### vercel_deployment (Data Source)

Provides information about an existing Deployment.

A Deployment is the result of building your Project and making it available through a live URL.

#### Required

`id` (String) The ID or URL of the Deployment to read.

#### Optional

`team_id` (String) The Team ID to the Deployment belong to. Required when reading a team resource if a default team has not been set in the provider.

#### Read-Only

`custom_environment_id` (String) The ID of the Custom Environment that the deployment was deployed to, if any.

`domains` (List of String) A list of all the domains (default domains, staging domains and production domains) that were assigned upon deployment creation.

`meta` (Map of String) Arbitrary key/value metadata associated with the deployment.

`production` (Boolean) true if the deployment is a production deployment, meaning production aliases will be assigned.

`ref` (String) The branch or commit hash that has been deployed. Note this will only work if the project is configured to use a Git repository.

`url` (String) A unique URL that is automatically generated for a deployment.

### Domain lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/domain.md)

#### vercel_domain (Data Source)

Looks up an apex domain on a Vercel account or team without managing it. For project-specific DNS recommendations and configuration status, use `vercel_domain_config`.

#### Required

`name` (String) The lowercase apex domain name, such as `example.com`. Use Punycode for internationalized names.

#### Optional

`team_id` (String) The ID of the team the domain exists under. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`bought_at` (Number) Timestamp in milliseconds when the domain was purchased, if it was purchased through Vercel.

`created_at` (Number) Unix timestamp in milliseconds when the domain was added to Vercel.

`custom_nameservers` (List of String) A list of custom nameservers for the domain to point to. Only applies to domains purchased with Vercel.

`expires_at` (Number) Timestamp in milliseconds at which the domain is set to expire. Null if not bought with Vercel.

`id` (String) The unique identifier of the domain.

`intended_nameservers` (List of String) A list of the intended nameservers for the domain to point to Vercel DNS.

`nameservers` (List of String) A list of the current nameservers of the domain.

`zone` (Boolean) Whether a DNS zone has been created for the domain on Vercel.

### Domain config lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/domain_config.md)

#### vercel_domain_config (Data Source)

Provides domain configuration information for a Vercel project.

This data source returns configuration details for a domain associated with a specific project, including its DNS configuration status and recommended CNAME and IPv4 values.

#### Required

`project_id_or_name` (String) The project ID or name associated with the domain.

#### Optional

`team_id` (String) The ID of the team the domain config exists under. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`misconfigured` (Boolean) Whether the domain has an invalid DNS configuration or Vercel cannot automatically generate a TLS certificate for it.

`recommended_cname` (String) The recommended CNAME value for the domain.

`recommended_ipv4s` (List of String) The recommended IPv4 values for the domain.

### Edge config lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/edge_config.md)

#### vercel_edge_config (Data Source)

Provides information about an existing Edge Config.

An Edge Config is a global data store that enables experimentation with feature flags, A/B testing, critical redirects, and more.

#### Required

`id` (String) The Edge Config ID to be retrieved. This can be found by navigating to the Edge Config in the Vercel UI and looking at the URL. It should begin with `ecfg_`.

#### Optional

`team_id` (String) The ID of the team the Edge Config should exist under. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`name` (String) The name/slug of the Edge Config.

## Edge config item lookup / Project lookup

### Edge config item lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/edge_config_item.md)

#### vercel_edge_config_item (Data Source)

Provides the value of an existing Edge Config Item.

An Edge Config Item is a value within an Edge Config.

#### Required

`id` (String) The ID of the Edge Config that the item should exist under.

`key` (String) The name of the key you want to retrieve within your Edge Config.

#### Read-Only

`value` (String) The value assigned to the key (only set for string values).

`value_json` (Dynamic) Structured JSON value (object/array/number/bool/null) assigned to the key.

### Edge config schema lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/edge_config_schema.md)

#### vercel_edge_config_schema (Data Source)

An Edge Config Schema provides an existing Edge Config with a JSON schema. Use schema protection to prevent unexpected updates that may cause bugs or downtime.

#### Read-Only

`definition` (String) A JSON schema that will be used to validate data in the Edge Config.

### Edge config token lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/edge_config_token.md)

#### vercel_edge_config_token (Data Source)

Provides information about an existing Edge Config Token.

An Edge Config token is used to authenticate against an Edge Config's endpoint.

#### Required

`edge_config_id` (String) The label of the Edge Config Token.

`token` (String, Sensitive) A read access token used for authenticating against the Edge Config's endpoint for high volume, low-latency requests.

#### Read-Only

`connection_string` (String, Sensitive) A connection string is a URL that connects a project to an Edge Config. The variable can be called anything, but our Edge Config client SDK will search for process.env.EDGE_CONFIG by default.

`label` (String) The label of the Edge Config Token.

### Log drain lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/log_drain.md)

#### vercel_log_drain (Data Source)

Provides information about an existing Log Drain.

Log Drains collect all of your logs using a service specializing in storing app logs.

Teams on Pro and Enterprise plans can subscribe to log drains that are generic and configurable from the Vercel dashboard without creating an integration. This allows you to use a HTTP service to receive logs through Vercel's log drains.

If the Vercel API hides drain secrets in its responses, headers values and the endpoint credentials, path and query are returned masked (for example ).

#### Required

`endpoint` (String) Logs will be sent as POST requests to this URL. The endpoint will be verified, and must return a `200` status code and an `x-vercel-verify` header taken from the endpoint_verification data source. The value the `x-vercel-verify` header should be can be read from the `vercel_endpoint_verification_code` data source.

`id` (String) The ID of the Log Drain.

#### Optional

`team_id` (String) The ID of the team the Log Drain should exist under. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`delivery_format` (String) The format log data should be delivered in. Can be `json` or `ndjson`.

`environments` (Set of String) Logs from the selected environments will be forwarded to your webhook. At least one must be present.

`headers` (Map of String, Sensitive) Custom headers to include in requests to the log drain endpoint.

`name` (String) The human-readable name of the Log Drain.

`project_ids` (Set of String) A list of project IDs that the log drain should be associated with. Logs from these projects will be sent log events to the specified endpoint. If omitted, logs will be sent for all projects.

`sampling_rate` (Number) The sampling rate when the drain has exactly one unconditional sampling rule. Null otherwise; use sampling_rules for the full configuration.

`sources` (Set of String) A set of sources that the log drain should send logs for. Valid values are `static`, `edge`, `external`, `build`, `lambda`, `firewall`, and `redirect`.

#### Nested Schema for sampling_rules

`rate` (Number) Sampling rate from 0 to 1.

### Project lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project.md)

#### vercel_project (Data Source)

Provides information about an existing project within Vercel.

A Project groups deployments and custom domains. To deploy on Vercel, you need a Project.

For more detailed information, please see the Vercel documentation.

#### Optional

`build_machine_type` (String) The build machine type to use for this project.

`id` (String) The stable ID of the project. Specify exactly one of name or id.

`name` (String) The name of the project. Specify exactly one of name or id.

`on_demand_concurrent_builds` (Boolean) Instantly scale build capacity to skip the queue, even if all build slots are in use. You can also choose a larger build machine; charges apply per minute if it exceeds your team's default.

`team_id` (String) The team ID the project exists beneath. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`auto_assign_custom_domains` (Boolean) Automatically assign custom production domains after each Production deployment via merge to the production branch or Vercel CLI deploy with --prod. Defaults to `true`

`automatically_expose_system_environment_variables` (Boolean) Vercel provides a set of Environment Variables that are automatically populated by the System, such as the URL of the Deployment or the name of the Git branch deployed. To expose them to your Deployments, enable this field

`build_command` (String) The build command for this project. If omitted, this value will be automatically detected.

`customer_success_code_visibility` (Boolean) Allows Vercel Customer Support to inspect all Deployments' source code in this project to assist with debugging.

`dev_command` (String) The dev command for this project. If omitted, this value will be automatically detected.

`directory_listing` (Boolean) If no index file is present within a directory, the directory contents will be displayed.

`enable_affected_projects_deployments` (Boolean) When enabled, Vercel will automatically deploy all projects that are affected by a change to this project.

`enable_preview_feedback` (Boolean) Whether the Vercel Toolbar is enabled on your preview deployments. If unspecified, defaults to team setting.

`enable_production_feedback` (Boolean) Whether the Vercel Toolbar is enabled on your production deployments. If unspecified, defaults to team setting.

`framework` (String) The framework that is being used for this project. If omitted, no framework is selected.

`function_failover` (Boolean) Automatically failover Serverless Functions to the nearest region. You can customize regions through vercel.json. A new Deployment is required for your changes to take effect.

`git_fork_protection` (Boolean) Ensures that pull requests targeting your Git repository must be authorized by a member of your Team before deploying if your Project has Environment Variables or if the pull request includes a change to vercel.json.

`git_lfs` (Boolean) Enables Git LFS support. Git LFS replaces large files such as audio samples, videos, datasets, and graphics with text pointers inside Git, while storing the file contents on a remote server like GitHub.com or GitHub Enterprise.

## Project deployment retention lookup / Project rolling release lookup

### Project deployment retention lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_deployment_retention.md)

#### vercel_project_deployment_retention (Data Source)

Provides a Project Deployment Retention datasource.

A Project Deployment Retention datasource details information about Deployment Retention on a Vercel Project.

#### Required

`project_id` (String) The ID of the Project for the retention policy

#### Optional

`team_id` (String) The ID of the Vercel team.

#### Read-Only

`expiration_canceled` (String) The retention period for canceled deployments.

`expiration_errored` (String) The retention period for errored deployments.

`expiration_preview` (String) The retention period for preview deployments.

`expiration_production` (String) The retention period for production deployments.

### Project directory lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_directory.md)

#### vercel_project_directory (Data Source)

Provides information about files within a directory on disk.

This will recursively read files, providing metadata for use with a `vercel_deployment`.

If you want to prevent files from being included, this can be done with a vercelignore file.

#### Required

`path` (String) The path to the directory on your filesystem. Note that the path is relative to the root of the terraform files.

#### Read-Only

`files` (Map of String) A map of filename to metadata about the file. The metadata contains the file size and hash, and allows a deployment to be created if the file changes.

### Project members lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_members.md)

#### vercel_project_members (Data Source)

Retrieves members and their roles for a Vercel Project.

#### Required

`project_id` (String) The ID of the Vercel Project.

#### Optional

`team_id` (String) The team ID to which the project belongs. Required when accessing a team project if a default team has not been set in the provider.

#### Nested Schema for members

`email` (String) The email of the user.

`role` (String) The role of the user in the project. One of 'ADMIN', 'PROJECT_DEVELOPER', or 'PROJECT_VIEWER'.

`user_id` (String) The ID of the user.

`username` (String) The username of the user.

### Project protection inventory lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_protection_inventory.md)

#### vercel_project_protection_inventory (Data Source)

Reads protection bypasses and access exceptions visible through the public project and alias APIs, without creating, adopting, or revoking them. Includes automation and integration bypasses, URL exceptions, shareable links, individual access, OPTIONS paths, and Trusted Sources, including implicit self-access and Vercel CI access. Bearer secrets and secret-bearing URLs are not stored in state.

This is a snapshot of visible configuration, not a guarantee that a deployment is protected. The public APIs do not establish coverage of deployment-owned access without alias records or guarantee complete visibility for the API token, so complete is currently always false. Missing access maps are reported in incomplete_reasons. Failed requests, invalid JSON, and unsupported Trusted Sources or OPTIONS fields fail the read instead of returning an empty inventory. Expired links, pending requests, invitations, and explicit empty Trusted Sources rules remain in the inventory.

For trusted-project entries, null custom_allow means default matching-environment access (plus development to preview for self-access); an empty set means no access. Vercel CI same-repository access permits same-team CI to preview and production deployments built from the CI repository. This defaults to enabled when not stored. These defaults are access routes even when no explicit exception has been configured.

Approval keys identify the observed access configuration, including credential rotation, target identity, and rule changes. They exclude notes and audit timestamps. They are versioned SHA-256 fingerprints, not API IDs or credentials. Terraform postconditions can reject unapproved entries, but cannot prevent later dashboard changes.

#### Optional plan assertions

To reject visible entries that have not been approved, add a postcondition. Copy approved keys from a reviewed inventory into your configuration; do not build the approval list automatically from the same live inventory.

```terraform
# Optional: reject visible entries that have not been approved.
# This does not establish full coverage: complete is currently always false.
variable "approved_protection_entries" {
  type    = set(string)
  default = []
}

data "vercel_project_protection_inventory" "approved" {
  project_id = "prj_example"
  team_id    = "team_example"

  lifecycle {
    postcondition {
      condition = alltrue([
        for entry in self.entries :
        contains(var.approved_protection_entries, entry.approval_key)
      ])
      error_message = "Unapproved protection access exists."
    }
  }
}
```

This checks all reported entries, including expired links, pending requests, explicit denies and implicit defaults. It does not prove that no other access exists. To require full coverage too, add a separate postcondition with `condition = self.complete`; that condition currently always fails because public API coverage is incomplete.

These assertions fail during planning when the data source is read during planning. Keep project and team inputs known and avoid dependencies on pending changes, which can defer the read to apply. Use a normal plan with refresh enabled; this is an observation of current access, not continuous enforcement.

#### Required

`project_id` (String) The project ID. Names are not accepted so inventory identity survives project renames.

#### Optional

`team_id` (String) The team ID. Defaults to the provider's team.

#### Read-Only

`complete` (Boolean) Whether all project access routes are covered. Currently always false because public API coverage and token visibility are not guaranteed.

### Project rolling release lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_rolling_release.md)

#### vercel_project_rolling_release (Data Source)

Data source for a Vercel project rolling release configuration.

This provider supports two to ten stages, including a non-final stage whose native rules identify the advancement type. This is a provider support restriction, not a claim that the REST API rejects every single-stage policy.

Earlier provider versions accepted one stage. Policies containing only the final 100% stage now fail validation, refresh and import. Keep the prior provider pin until you have reviewed their conversion to supported stages. This provider does not infer missing advancement rules from old state.

#### Required

`project_id` (String) The ID of the project.

#### Read-Only

`advancement_type` (String) The type of advancement for the rolling release. Either 'automatic' or 'manual-approval'.

#### Nested Schema for stages

`duration` (Number) The duration in minutes to wait before advancing to the next stage. Present for automatic advancement type.

`target_percentage` (Number) The percentage of traffic to route to this stage.

## Project routes lookup / Team config lookup

### Project routes lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_routes.md)

#### vercel_project_routes (Data Source)

Provides information about the live project routing rules configured for a Vercel project.

This data source intentionally reads the current live version and ignores unpublished staged drafts.

#### Optional

`team_id` (String) The ID of the team the project exists under. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`id` (String) The unique identifier for this data source. Format: team_id/project_id or project_id for personal accounts.

#### Nested Schema for rules

`description` (String) An optional description of the rule.

`enabled` (Boolean) Whether the rule is enabled.

`id` (String) The rule ID managed by Vercel.

`name` (String) A human-readable name for the rule.

`route_type` (String) The computed route type returned by Vercel. One of `rewrite`, `redirect`, `set_status`, or `transform`.

`src_syntax` (String) The source pattern syntax inferred or stored by Vercel.

#### Nested Schema for rules.route

`case_sensitive` (Boolean) Whether the `src` matcher is case-sensitive.

`dest` (String) The destination for rewrites or redirects.

`headers` (Map of String) Headers to set for the matched request.

`respect_origin_cache_control` (Boolean) Whether the rule should respect cache control headers from the origin.

`src` (String) The source pattern to match.

`status` (Number) The HTTP status code to set for redirects or status-only rules.

### Project static ips lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/project_static_ips.md)

#### vercel_project_static_ips (Data Source)

Reads a project's Static IPs settings and egress IP addresses. Use this data source to allowlist IPs for a project whose Static IPs are managed through the dashboard or another Terraform workspace.

The enabled attribute reports whether the project has opted in to Static IPs. Projects with Static IPs disabled are returned with enabled set to false. All linked networks must be readable to return their egress IP addresses.

#### Optional

`team_id` (String) The ID of the team the Project exists under. Required when reading a team project if a default team has not been set in the provider.

#### Read-Only

`builds` (Boolean) Whether builds use Static IPs.

`enabled` (Boolean) Whether the project has opted in to Static IPs.

`id` (String) The unique identifier of the project.

`ip_addresses` (Map of List of String) The egress IP addresses of the project, keyed by region.

`regions` (Set of String) The regions with active Static IPs connections.

### Projects lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/projects.md)

#### vercel_projects (Data Source)

Lists all projects visible to the authenticated user in the selected team or personal account. Uses the provider's default team unless team_id is set. All supplied filters must match. Protection filters describe configured settings, not effective access after bypasses or exceptions. Use protection filters for discovery and audits; using them as resource for_each keys can remove resources from configuration after protection changes.

#### Optional

`framework` (String) Filter by the exact framework slug, for example nextjs. Omit to include all frameworks and projects without a configured framework.

`passport_enabled` (Boolean) Filter by whether Passport is configured. Omit to include both enabled and disabled projects.

`password_protection_enabled` (Boolean) Filter by whether Password Protection is configured. Omit to include both enabled and disabled projects.

`repository_url` (String) Filter by the connected Git repository URL, for example Uses the API's repository URL matching.

`team_id` (String) The team ID to query. Defaults to the team configured on the provider, or the personal account when no team is configured.

`trusted_ips_enabled` (Boolean) Filter by whether Trusted IPs is configured. Omit to include both enabled and disabled projects.

`vercel_authentication_enabled` (Boolean) Filter by whether Vercel Authentication is configured. Omit to include both enabled and disabled projects.

#### Nested Schema for projects

`framework` (String) The configured framework. Null when no framework is configured.

`name` (String) The current project name.

`team_id` (String) The owning team ID. Null for a personal project.

#### Nested Schema for projects.git_repository

`repo` (String) The repository path, including its owner or namespace.

`type` (String) The Git provider: github, gitlab or bitbucket.

#### Nested Schema for projects.passport

`deployment_type` (String) The API deployment scope. Null when disabled.

`enabled` (Boolean) Whether this protection mechanism is configured.

### Shared environment variable lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/shared_environment_variable.md)

#### vercel_shared_environment_variable (Data Source)

Provides information about an existing Shared Environment Variable within Vercel.

A Shared Environment Variable resource defines an Environment Variable that can be shared between multiple Vercel Projects.

#### Optional

`team_id` (String) The ID of the Vercel team. Shared environment variables require a team.

#### Read-Only

`apply_to_all_custom_environments` (Boolean) Whether the Environment Variable should be applied to all custom environments.

`project_ids` (Set of String) The ID of the Vercel project.

`sensitive` (Boolean) Whether the Environment Variable is sensitive or not.

### Team config lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/team_config.md)

#### vercel_team_config (Data Source)

Retrieves the configuration of an existing Vercel Team.

#### Required

`id` (String) The ID of the existing Vercel Team.

#### Read-Only

`default_build_machine_type` (String) The default build machine type for new projects.

`description` (String) A description of the team.

`disjunctive_production_secret_policy` (String) When enabled, secrets cannot be scoped to both Production and non-Production targets on the same environment variable.

`email_domain` (String) Hostname that'll be matched with emails on sign-up to automatically join the Team.

`enable_preview_feedback` (String) Preview feedback configuration.

`enable_production_feedback` (String) Production feedback configuration.

`hide_ip_addresses` (Boolean) Indicates if ip addresses should be accessible in o11y tooling.

`hide_ip_addresses_in_log_drains` (Boolean) Indicates if ip addresses should be accessible in log drains.

`invite_code` (String, Sensitive) A code that can be used to join this team. Only visible to Team owners.

`name` (String) The name of the team.

`preview_deployment_suffix` (String) The hostname that is used as the preview deployment suffix.

`sensitive_environment_variable_policy` (String, Deprecated) The legacy policy for sensitive environment variables.

`slug` (String) The slug of the team. Used in the URL of the team's dashboard.

#### Nested Schema for default_deployment_protection.vercel_authentication

`deployment_type` (String) The default protection level, or none when disabled.

#### Nested Schema for remote_caching

`enabled` (Boolean) Indicates if Remote Caching is enabled.

#### Nested Schema for saml

`enforced` (Boolean) Indicates if SAML is enforced for the team.

#### Nested Schema for saml.roles

`role` (String) The team level role the user is assigned. One of 'MEMBER', 'OWNER', 'VIEWER', 'DEVELOPER', 'BILLING' or 'CONTRIBUTOR'.

## Team member lookup / Blob store

### Team member lookup

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/data-sources/team_member.md)

#### vercel_team_member (Data Source)

Provider a datasource for managing a team member.

#### Required

`team_id` (String) The ID of the existing Vercel Team.

`user_id` (String) The ID of the existing Vercel Team Member.

#### Read-Only

`email` (String) The email address of the existing Vercel Team Member.

`role` (String) The role that the user should have in the project. One of 'MEMBER', 'OWNER', 'VIEWER', 'DEVELOPER', 'BILLING' or 'CONTRIBUTOR'. Depending on your Team's plan, some of these roles may be unavailable.

#### Nested Schema for projects

`role` (String) The role that the user should have in the project.

### Alias

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/alias.md)

#### vercel_alias (Resource)

Provides an Alias resource.

#### Required

`alias` (String) The Alias we want to assign to the deployment defined in the URL.

`deployment_id` (String) The id of the Deployment the Alias should be associated with.

### Blob object

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/blob_object.md)

#### vercel_blob_object (Resource)

Provides a Vercel Blob object.

This resource uploads a local file into a Blob store using a deterministic pathname so the object can be managed in place by Terraform.

#### Required

`pathname` (String) The pathname to upload within the Blob store.

`source` (String) The local filesystem path to the file that should be uploaded.

`store_id` (String) The ID of the Blob store that should contain the object.

#### Optional

`cache_control_max_age` (Number) The cache max-age, in seconds, to apply to the uploaded object.

`content_type` (String) The content type to store on the object. When omitted, Vercel infers it from the pathname.

#### Read-Only

`source_sha256` (String) The SHA-256 of the local source file content used for drift detection.

`uploaded_at` (String) The timestamp at which the Blob object was last uploaded.

### Blob project connection

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/blob_project_connection.md)

#### vercel_blob_project_connection (Resource)

Provides a project connection for a Vercel Blob store.

This resource links an existing Blob store to a project and manages the credentials, prefix, and target environments of the generated environment variables.

We recommend OpenID Connect (OIDC) for projects that run on Vercel. Vercel issues and rotates short-lived OIDC tokens, so the project doesn't need the long-lived `BLOB_READ_WRITE_TOKEN`. To move an existing connection without downtime, set `auth_mode` to `both` and redeploy the project. Once nothing uses the read-write token, set it to `oidc`.

#### Required

`blob_store_id` (String) The ID of the Blob store to connect.

`project_id` (String) The ID of the Vercel project to connect to the Blob store.

#### Optional

`auth_mode` (String) How the project authenticates to the Blob store. Must be one of `read_write_token` (a long-lived read-write token), `oidc` (short-lived OIDC tokens), or `both`. New connections use `read_write_token` by default. When omitted, existing connections keep their current mode. Changing to `read_write_token` from `oidc`, `both`, or an unknown mode replaces the connection.

`environments` (Set of String) The environments in which the generated Blob environment variables should be created.

`team_id` (String) The ID of the team that owns the Blob store and project. Required when configuring a team resource if a default team has not been set in the provider.

#### Read-Only

`store_id_env_var_name` (String) The generated environment variable name that contains the Blob store ID. Null when the connection doesn't use OIDC or its environment variables can't be read.

`webhook_public_key_env_var_name` (String) The generated environment variable name that contains the public key for verifying Blob webhooks. Null when the connection doesn't use OIDC or its environment variables can't be read.

#### Import

The `terraform import` command can be used, for example:

```shell
# If importing into a personal account, or with a team configured on
# the provider, use the Blob store id and connection id.
terraform import vercel_blob_project_connection.example store_xxxxxxxxxxxxxxxxxx/spc_xxxxxxxxxxxxxxxxxx

# Alternatively, you can import via the team_id, Blob store id, and connection id.
terraform import vercel_blob_project_connection.example team_xxxxxxxxxxxxxxxxxxxxxxxx/store_xxxxxxxxxxxxxxxxxx/spc_xxxxxxxxxxxxxxxxxx
```

### Blob store

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/blob_store.md)

#### vercel_blob_store (Resource)

Provides a Vercel Blob store.

Blob stores are team-scoped storage resources that back Vercel Blob uploads and can be connected to one or more projects.

#### Optional

`access` (String) Whether blobs should be created with `public` or `private` access.

`region` (String) The region in which the Blob store should be created.

`team_id` (String) The ID of the team the Blob store should exist under. Required when configuring a team resource if a default team has not been set in the provider.

```shell
# If importing into a personal account, or with a team configured on
# the provider, simply use the Blob store id.
terraform import vercel_blob_store.example store_xxxxxxxxxxxxxxxxxx

# Alternatively, you can import via the team_id and Blob store id.
terraform import vercel_blob_store.example team_xxxxxxxxxxxxxxxxxxxxxxxx/store_xxxxxxxxxxxxxxxxxx
```

## Deployment / Edge config item

### Deployment

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/deployment.md)

#### vercel_deployment (Resource)

Provides a Deployment resource.

When making deployments, the Project will be uploaded and transformed into a production-ready output through the use of a Build Step.

Once the build step has completed successfully, a new, immutable deployment will be made available at the preview URL. Deployments are retained indefinitely unless deleted manually.

In order to provide files to a deployment, you'll need to use the `vercel_file` or `vercel_project_directory` data sources.

If you are creating Deployments through terraform and intend to use both preview and production deployments, you may wish to 'layer' your terraform, creating the Project with a different set of terraform to your Deployment.

#### Optional

`custom_environment_id` (String) The ID of the Custom Environment to deploy to. If not specified, the deployment will use the standard environments (production/preview).

`delete_on_destroy` (Boolean) Set to true to hard delete the Vercel deployment when destroying the Terraform resource. If unspecified, deployments are retained indefinitely. Note that deleted deployments are not recoverable.

`environment` (Map of String, Sensitive) A map of environment variable names to values. These are specific to a Deployment, and can also be configured on the `vercel_project` resource.

`files` (Map of String) A map of files to be uploaded for the deployment. This should be provided by a `vercel_project_directory` or `vercel_file` data source. Required if `git_source` is not set.

`meta` (Map of String) Arbitrary key/value metadata to attach to the deployment (equivalent to the Vercel CLI --meta flags).

`ref` (String) The branch or commit hash that should be deployed. Note this will only work if the project is configured to use a Git repository. Required if `files` is not set.

`team_id` (String) The team ID to add the deployment to. Required when configuring a team resource if a default team has not been set in the provider.

#### Nested Schema for project_settings

`build_command` (String) The build command for this deployment. If omitted, this value will be taken from the project or automatically detected.

`framework` (String) The framework that is being used for this deployment. If omitted, no framework is selected.

`install_command` (String) The install command for this deployment. If omitted, this value will be taken from the project or automatically detected.

`output_directory` (String) The output directory of the deployment. If omitted, this value will be taken from the project or automatically detected.

### Deployment protection exception

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/deployment_protection_exception.md)

#### vercel_deployment_protection_exception (Resource)

Provides a Deployment Protection Exception resource.

A Deployment Protection Exception makes a preview alias or deployment URL publicly accessible by bypassing Deployment Protection for that URL.

#### Required

`alias` (String) The preview alias or deployment URL to add to Deployment Protection Exceptions.

#### Read-Only

`created_at` (Number) The unix timestamp in milliseconds at which the exception was created.

`created_by` (String) The ID of the user who created the exception.

`id` (String) The unique identifier for this resource.

`scope` (String) The scope of the exception. Always `alias-protection-override` for Deployment Protection Exceptions.

```shell
# Import using the project ID and alias.
terraform import vercel_deployment_protection_exception.example prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/preview-branch-name.vercel.app

# Alternatively, import using team ID, project ID, and alias.
terraform import vercel_deployment_protection_exception.example team_xxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/preview-branch-name.vercel.app
```

### DNS record

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/dns_record.md)

#### vercel_dns_record (Resource)

Provides a DNS Record resource.

DNS records are instructions that live in authoritative DNS servers and provide information about a domain.

The `value` field must be specified on all DNS record types except `SRV` and `HTTPS`. When using `SRV` DNS records, the `srv` field must be specified. When using `HTTPS` DNS records, the `https` field must be specified.

#### Required

`domain` (String) The domain name, or zone, that the DNS record should be created beneath.

`name` (String) The subdomain name of the record. This should be an empty string if the rercord is for the root domain.

`type` (String) The type of DNS record. Available types: `A`, `AAAA`, `ALIAS`, `CAA`, `CNAME`, `HTTPS`, `MX`, `NS`, `SRV`, `TXT`.

#### Optional

`mx_priority` (Number) The priority of the MX record. The priority specifies the sequence that an email server receives emails. A smaller value indicates a higher priority.

`team_id` (String) The team ID that the domain and DNS records belong to. Required when configuring a team resource if a default team has not been set in the provider.

`ttl` (Number) The TTL value in seconds. Must be a number between 60 and 2147483647. If unspecified, it will default to 60 seconds.

`value` (String) The value of the DNS record. The format depends on the 'type' property. For an 'A' record, this should be a valid IPv4 address. For an 'AAAA' record, this should be an IPv6 address. For 'ALIAS' records, this should be a hostname. For 'CAA' records, this should specify specify which Certificate Authorities (CAs) are allowed to issue certificates for the domain. For 'CNAME' records, this should be a different domain name. For 'MX' records, this should specify the mail server responsible for accepting messages on behalf of the domain name. For 'TXT' records, this can contain arbitrary text.

#### Nested Schema for https

`priority` (Number) The priority of the record. A value of 0 indicates AliasMode, while a value greater than 0 indicates ServiceMode where lower values are preferred.

`target` (String) The target hostname of the record. Use `.` to indicate the owner name of the record itself.

`params` (String) The SvcParams of the record, as a space-separated list of `key=value` pairs, for example `alpn=h2,h3`.

#### Nested Schema for srv

`port` (Number) The TCP or UDP port on which the service is to be found.

`priority` (Number) The priority of the target host, lower value means more preferred.

`target` (String) The canonical hostname of the machine providing the service, ending in a dot.

`weight` (Number) A relative weight for records with the same priority, higher value means higher chance of getting picked.

```shell
# If importing into a personal account, or with a team configured on
# the provider, simply use the record id.
# - record_id can be taken from the network tab inside developer tools, while you are on the domains page,
# or can be queried from the Vercel API directly (https://vercel.com/docs/rest-api/endpoints/dns#list-existing-dns-records).
terraform import vercel_dns_record.example rec_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Alternatively, you can import via the team_id and record_id.
# - team_id can be found in the team `settings` tab in the Vercel UI.
# - record_id can be taken from the network tab inside developer tools, while you are on the domains page,
# or can be queried from the Vercel API directly (https://vercel.com/docs/rest-api/endpoints/dns#list-existing-dns-records).
terraform import vercel_dns_record.example team_xxxxxxxxxxxxxxxxxxxxxxxx/rec_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Domain

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/domain.md)

#### vercel_domain (Resource)

Adds an apex domain you already own to a Vercel account or team. This does not buy, renew, transfer or cancel a registration. To route traffic to a project, use `vercel_project_domain`.

If the domain is already on the team, import it or use the `vercel_domain` data source.

Deleting or replacing this resource removes the domain from the account and can disrupt DNS and aliases. Remove project domains first and move DNS away from Vercel before disabling a live zone. Vercel blocks removal of unexpired domains purchased through Vercel.

#### Optional

`team_id` (String) The ID of the team the domain should exist under. Required when configuring a team resource if a default team has not been set in the provider.

`zone` (Boolean) Whether to enable a Vercel DNS zone. Omit to use the API default on creation and preserve the existing setting on import. When enabled, Terraform waits for Vercel to assign nameservers. You must still configure them at your registrar.

```shell
# If importing into a personal account, or with a team configured on
# the provider, simply use the domain name.
terraform import vercel_domain.example example.com

# Alternatively, you can import via the team_id and domain name.
# - team_id can be found in the team `settings` tab in the Vercel UI.
terraform import vercel_domain.example team_xxxxxxxxxxxxxxxxxxxxxxxx/example.com
```

### Edge config item

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/edge_config_item.md)

#### vercel_edge_config_item (Resource)

Provides an Edge Config Item.

#### Required

`edge_config_id` (String) The ID of the Edge Config store.

`key` (String) The name of the key you want to add to or update within your Edge Config.

#### Optional

`value` (String) The value you want to assign to the key when using a string. Changing this updates the item in place.

`value_json` (Dynamic) Structured JSON value to assign to the key (object/array/number/bool/null). Changing this updates the item in place.

#### Read-Only

`id` (String) The unique identifier for this resource. Format: edge_config_id/key.

```shell
# If importing into a personal account, or with a team configured on
# the provider, simply use the edge config id and the key of the item to import.
# - edge_config_id can be found by navigating to the Edge Config in the Vercel UI. It should begin with `ecfg_`.
# - key is the key of the item to import.
terraform import vercel_edge_config.example ecfg_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/example_key

# Alternatively, you can import via the team_id, edge_config_id and the key of the item to import.
# - team_id can be found in the team `settings` tab in the Vercel UI.
# - edge_config_id can be found by navigating to the Edge Config in the Vercel UI. It should begin with `ecfg_`.
# - key is the key of the item to import.
terraform import vercel_edge_config.example team_xxxxxxxxxxxxxxxxxxxxxxxx/ecfg_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/example_key
```

## Firewall config / Project deployment check

### Firewall config

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/firewall_config.md)

#### vercel_firewall_config (Resource)

Define Custom Rules to shape the way your traffic is handled by the Vercel Edge Network.

#### Optional

`bot_id_enabled` (Boolean) Enable BotID Deep Analysis for this project. Requires a Pro or Enterprise plan and the BotID SDK integration. When `false`, BotID uses Basic checks. Per-route SDK configuration can override this setting. When omitted, preserves the current setting on updates; new configurations default to Basic.

`enabled` (Boolean) Whether firewall is enabled or not.

#### Read-Only

`id` (String) The unique identifier for this resource. Format: team_id/project_id.

#### Nested Schema for ip_rules.rule

`ip` (String) IP or CIDR to block

#### Nested Schema for managed_rulesets.ai_bots

`action` (String, Deprecated) Legacy action for the entire AI Bots ruleset. You should use ai_assistants and ai_crawlers rule groups below.

#### Nested Schema for managed_rulesets.ai_bots.ai_assistants

`action` (String) Action for this category. Either log or deny.

`active` (Boolean) Whether this category is active. Set to false to allow this category. Defaults to true.

#### Nested Schema for rules.rule

`name` (String) Name to identify the rule

`active` (Boolean) Rule is active or disabled

#### Nested Schema for rules.rule.action

`action_duration` (String) Forward persistence of a rule action

#### Nested Schema for rules.rule.action.rate_limit

`action` (String) Action to take when rate limit is exceeded

`algo` (String) Rate limiting algorithm

`keys` (List of String) Keys used to bucket an individual client

`limit` (Number) number of requests allowed in the window

`window` (Number) Time window in seconds

#### Nested Schema for rules.rule.condition_group.conditions

`op` (String) Operator to use for comparison. Options: `re` (regex), `eq` (equals), `neq` (not equals), `ex` (exists), `nex` (not exists), `inc` (includes), `ninc` (not includes), `pre` (prefix), `suf` (suffix), `sub` (substring), `gt` (greater than), `gte` (greater than or equal), `lt` (less than), `lte` (less than or equal). Note: `ex` and `nex` don't require a `value` field, only `key`.

`type` (String) Request key type to match against

`key` (String) Key within type to match against

`neg` (Boolean) Negate the condition. Defaults to false.

`value` (String) Value to match against. Not required for existence operators (`ex`, `nex`). Use `values` instead for `inc` and `ninc` operators.

`values` (List of String) Values to match against if op is inc, ninc

```shell
terraform import vercel_firewall_config.example team_xxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Log drain

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/log_drain.md)

#### vercel_log_drain (Resource)

Provides a Configurable Log Drain resource.

For Log Drain integrations, please see the Integration Log Drain docs.

Write-Only argument `secret_wo` is available in place of `secret` to keep the signing secret out of Terraform state. Use an ephemeral input to also keep the value out of saved plan configuration. Write-Only arguments require HashiCorp Terraform 1.11.0 or later.

Only Pro and Enterprise teams can create Configurable Log Drains.

#### Required

`name` (String) A human-readable name for the log drain.

#### Optional

Write-only arguments are supported in Terraform 1.11 and later.

`sampling_rate` (Number) A ratio of logs matching the sampling rate will be sent to your log drain. Should be a value between 0 and 1. If unspecified, all logs are sent. Conflicts with sampling_rules.

`secret` (String, Sensitive) A custom secret to be used for signing log events. This value is persisted in Terraform state. Use `secret_wo` to omit the signing secret from state. See for full info.

`secret_wo` (String, Sensitive, Write-only) A write-only custom secret used to sign log events. The value is sent to Vercel during creation and is not persisted in state. Use an ephemeral input to also keep it out of saved plan configuration.

`secret_wo_version` (Number) An optional persisted, non-secret version used to rotate `secret_wo`. Incrementing this value replaces the Log Drain.

#### Nested Schema for sampling_rules

`environment` (String) Environment to apply this sampling rule to. Can be `production` or `preview`.

`request_path` (String) Request path prefix to apply this sampling rule to. Omit to match any path.

### Project

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project.md)

#### vercel_project (Resource)

Provides a Project resource.

A Project groups deployments and custom domains. To deploy on Vercel, you need to create a Project.

To bring an existing project or its protection settings under Terraform management, see Adopt existing Vercel projects.

The inline `environment` field is deprecated and retained for backwards compatibility. Use vercel_project_environment_variables to manage multiple Environment Variables or vercel_project_environment_variable to manage a single Environment Variable instead. At this time you cannot use a Vercel Project resource with in-line `environment` in conjunction with any `vercel_project_environment_variables` or `vercel_project_environment_variable` resources. Doing so will cause a conflict of settings and will overwrite Environment Variables.

Starting in provider version `4.8.0`, environment variables require an explicit `sensitive` value. Secrets (`sensitive = true`) are supported in all target environments, including Development. Team environment variable policies are enforced by the Vercel API at apply time.

#### Required

`name` (String) The desired name for the project.

#### Optional

`build_machine_type` (String) The build machine type to use for this project. Must be one of "basic", "standard", "enhanced", "turbo", or "elastic". When set to "elastic", Vercel automatically adjusts the underlying machine type based on build duration.

`enable_preview_feedback` (Boolean) Enables the Vercel Toolbar on your preview deployments.

`enable_production_feedback` (Boolean) Enables the Vercel Toolbar on your production deployments: one of on, off or default.

`git_fork_protection` (Boolean) Ensures that pull requests targeting your Git repository must be authorized by a member of your Team before deploying if your Project has Environment Variables or if the pull request includes a change to vercel.json. Defaults to `true`.

`manage_deployment_protection` (Boolean) Whether this resource manages Vercel Authentication, password protection, and Trusted IPs. Defaults to true. Set false and omit those inline attributes when using the standalone vercel_project_deployment_protection resource. All three fields are then omitted from project requests. Passport, bypasses, and the project lifecycle are unaffected.

`manage_passport` (Boolean) Whether this resource manages Passport. Defaults to true. Set false and omit passport when using the standalone vercel_project_passport resource; project updates then never write Passport. This does not disable Passport. vercel_project still owns the project lifecycle.

`manage_trusted_sources` (Boolean) Whether this resource manages Trusted Sources. Defaults to true. Set false and omit trusted_sources when using the standalone vercel_project_trusted_sources resource; project requests then never write Trusted Sources. This does not clear existing Trusted Sources. vercel_project still owns the project lifecycle.

`node_version` (String) The version of Node.js that is used in the Build Step and for Serverless Functions. A new Deployment is required for your changes to take effect.

`output_directory` (String) The output directory of the project. If omitted, this value will be automatically detected.

`preview_comments` (Boolean, Deprecated) Enables the Vercel Toolbar on your preview deployments.

### Project crons

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_crons.md)

#### vercel_project_crons (Resource)

Provides a Project Crons resource.

The resource toggles whether crons are enabled for a Vercel project.

#### Required

`enabled` (Boolean) Whether crons are enabled for the project.

### Project deployment check

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_deployment_check.md)

#### vercel_project_deployment_check (Resource)

Creates and manages a Deployment Check for a Vercel project.

This resource manages a project-level check definition. It does not execute tests, create a GitHub workflow or webhook endpoint, or report check-run results. Configure the corresponding GitHub workflow, external runner, or integration separately.

#### GitHub and webhook checks

Use a Vercel access token authorized for the project. GitHub checks currently support only `github`; `external_check_name` must match the check reported by the workflow. GitHub checks cannot be rerequestable through Vercel.

#### Integration checks

Integration checks require an integration installation token. The API identifies the integration and installation from that token. Use this token only with an `integration` source because it determines the returned source kind. The optional `external_resource_id` must belong to that installation.

#### Vercel CI checks

Vercel CI checks select a deployment or filtered Turborepo task from a Vercel CI invocation. They require `requires = "none"` and cannot be rerequestable. Blocking checks use `blocks = "deployment-alias"`; `blocks = "none"` additionally requires the team's Vercel CI non-blocking checks feature flag. Creating these checks requires the corresponding Vercel CI feature flags for the team. The provider sets the API source origin and the `Turborepo` job automatically.

```terraform
resource "vercel_project_deployment_check" "vercel_ci" {
  project_id = vercel_project.example.id
  name       = "E2E tests"
  requires   = "none"
  blocks     = "deployment-alias"
  targets    = ["production"]

  source = {
    kind     = "vercel"
    sub_kind = "vercel-ci-check"

    selection = {
      kind             = "turborepo"
      task             = "e2e:ci"
      filters          = ["vercel-docs"]
      fail_if_no_match = true
    }
  }
}
```

#### Native Vercel checks

Native Vercel checks run first-party Vercel validations. The `flag-definitions-present` and `mfe-config-present` native checks require `requires = "build-ready"` and cannot be rerequestable. The provider supplies the API source origin by default.

```terraform
resource "vercel_project_deployment_check" "native_flag_definitions" {
  project_id = vercel_project.example.id
  name       = "Flag Definitions Present"
  requires   = "build-ready"
  blocks     = "deployment-alias"
  targets    = ["preview", "production"]

  source = {
    kind     = "vercel"
    sub_kind = "vercel-native-check"
    job_name = "flag-definitions-present"
  }
}
```

#### Choosing check behavior

`requires` selects when the check can run: `build-ready`, `deployment-url`, or `none`.

`blocks = "deployment-alias"` gates domain assignment; `blocks = "none"` makes the check non-blocking. Omission uses the API default, `deployment-alias`.

`targets` accepts `production`, `preview`, or custom environment IDs (not slugs). For a custom environment managed by Terraform, use `targets = [vercel_custom_environment.staging.id]`. Omission defaults to production. Use `["all"]` to select every environment; do not combine `all` with other targets or supply an empty set.

`is_rerequestable` defaults to false. Enable it only when your webhook runner or integration handles rerun requests.

Optional computed settings are populated from the API. Omitting a previously configured setting keeps its current value; it does not reset the setting to its creation default.

Changing `project_id`, an explicitly configured `team_id`, or a configured source field replaces the check. Changing `requires` to `none` also replaces it because the API does not support that PATCH operation. Other supported settings update in place. Replacement deletes the old check and creates a new check with a new ID.

#### Required

`name` (String) The human-readable name of the Deployment Check.

`project_id` (String) The ID or name of the Vercel project.

`requires` (String) The deployment stage required before the check runs: `build-ready`, `deployment-url`, or `none`. Changing this to `none` replaces the check because the API does not support that update.

#### Optional

`blocks` (String) The deployment stage blocked by the check. New checks currently support `deployment-alias` and `none`.

`is_rerequestable` (Boolean) Whether users can rerun the check. Defaults to false; must be false for a `git-provider` source.

## Project deployment protection / Project environment variables

### Project deployment protection

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_deployment_protection.md)

#### vercel_project_deployment_protection (Resource)

Manages deployment protection as standalone settings on an existing Vercel project. It never creates or deletes the project, and does not manage builds, Git settings, Passport, bypasses, shareable links, or URL exceptions.

Each configured object enables and owns that protection method. Objects never configured are left untouched. Removing a previously managed object disables that method. Destroying this resource disables only the methods recorded in its state, leaving the project intact. Use a removed block with lifecycle { destroy = false } to relinquish ownership without disabling protection.

If vercel_project manages the same project, set manage_deployment_protection = false there and remove its inline vercel_authentication, password_protection, and trusted_ips attributes. Only one standalone resource may own these settings per project. Passwords are write-only, require Terraform 1.11 or later, and cannot be read or checked for drift. Import reads all enabled protection methods; omitted methods in the subsequent configuration will be disabled on apply.

#### Password protection without storing the password

Supply `password_wo` and `password_wo_version` together when first enabling password protection. To rotate the password, change the input and increment the version. The version is stored in state; the password is not. Changing only the write-only input does not trigger an update. Terraform 1.11 or later is required for write-only arguments; an ephemeral variable also keeps the credential out of saved plans.

The API never returns the password, so password drift cannot be detected. If password protection is already enabled, you may omit both password arguments to adopt the existing password and manage only its deployment scope. Import never rotates it. Updates to other methods do not resend the password.

#### Standalone ownership and coexistence

This resource works with a project created outside Terraform: no `vercel_project` resource or project import is required. Presence of each nested object enables that method; there is no `enabled` flag. Other protection methods remain untouched until they are configured or imported into this resource.

Set `manage_deployment_protection = false` before delegating ownership. It omits all three methods from project requests, including follow-up requests during project creation. It leaves their live configuration unchanged. `ignore_changes` alone does not stop broad project updates from writing observed settings. The project resource still owns the project's lifecycle and can delete it. Passport has its own independent `manage_passport` flag and standalone resource.

Do not manage the same settings through multiple standalone resources, multiple Terraform states, or inline attributes. Bypasses, shareable links, and public URL exceptions remain separate resources and can allow access even while these methods are enabled. This resource does not assert effective access policy or continuous team-wide enforcement.

#### Adoption and removal

For partial adoption, add this standalone resource without an import block, configuring only the methods you want to manage. Applying it patches those methods on the existing project and leaves the rest alone. If you configure password protection without password arguments, an existing password is retained.

### Project deployment retention

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_deployment_retention.md)

#### vercel_project_deployment_retention (Resource)

Provides a Project Deployment Retention resource.

A Project Deployment Retention resource defines an Deployment Retention on a Vercel Project.

Note that deleting a Deployment Retention will not update the settings in the project, it will only prevent it from being managed via Terraform.

#### Optional

`expiration_canceled` (String) The retention period for canceled deployments. Should be one of '1d', '1w', '2w', '1m', '2m', '3m', '6m', '1y'.

`expiration_errored` (String) The retention period for errored deployments. Should be one of '1d', '1w', '2w', '1m', '2m', '3m', '6m', '1y'.

`expiration_preview` (String) The retention period for preview deployments. Should be one of '1d', '1w', '2w', '1m', '2m', '3m', '6m', '1y', '2y', '3y'.

`expiration_production` (String) The retention period for production deployments. Should be one of '1d', '1w', '2w', '1m', '2m', '3m', '6m', '1y', '2y', '3y', 'unlimited'.

```shell
# You can import via the team_id and project_id.
# - team_id can be found in the team `settings` tab in the Vercel UI.
# - project_id can be found in the project `settings` tab in the Vercel UI.
terraform import vercel_project_deployment_retention.example team_xxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Project domain

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_domain.md)

#### vercel_project_domain (Resource)

Provides a Project Domain resource.

A Project Domain is used to associate a domain name with a `vercel_project`.

By default, Project Domains will be automatically applied to any `production` deployments.

#### Required

`domain` (String) The domain name to associate with the project.

#### Optional

`custom_environment_id` (String) The name of the Custom Environment to link to the Project Domain. Deployments from this custom environment will be assigned the domain name.

`git_branch` (String) Git branch to link to the project domain. Deployments from this git branch will be assigned the domain name.

`redirect` (String) The domain name that serves as a target destination for redirects.

`redirect_status_code` (Number) The HTTP status code to use when serving as a redirect.

`wait_for_ready` (Boolean) Wait until the project domain is verified and has a valid DNS configuration before considering it created. DNS records must be configured independently before enabling this option because dependent resources are not created until the wait completes.

#### Read-Only

`verified` (Boolean) Whether ownership of the domain is verified for use with the project. This does not indicate whether the domain's DNS records point to Vercel; use `misconfigured` for that status.

#### Nested Schema for verification

`domain` (String) The domain name on which the DNS record must be created.

`reason` (String) A human-readable explanation of why this challenge was issued.

`type` (String) The type of DNS record that must be created to satisfy the challenge (e.g. `TXT`).

`value` (String) The value that the DNS record must contain.

```shell
# If importing into a personal account, or with a team configured on
# the provider, simply use the project ID and domain.
# - project_id can be found in the project `settings` tab in the Vercel UI.
terraform import vercel_project_domain.example prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/example.com

# Alternatively, you can import via the team_id, project_id and domain name.
# - team_id can be found in the team `settings` tab in the Vercel UI.
# - project_id can be found in the project `settings` tab in the Vercel UI.
terraform import vercel_project_domain.example team_xxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/example.com
```

### Project environment variable

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_environment_variable.md)

#### vercel_project_environment_variable (Resource)

Provides a Project Environment Variable resource.

A Project Environment Variable resource defines an Environment Variable on a Vercel Project.

Terraform currently provides this Project Environment Variable resource (a single Environment Variable), a Project Environment Variables resource (multiple Environment Variables), and a Project resource with Environment Variables defined in-line via the `environment` field. At this time you cannot use a Vercel Project resource with in-line `environment` in conjunction with any `vercel_project_environment_variables` or `vercel_project_environment_variable` resources. Doing so will cause a conflict of settings and will overwrite Environment Variables.

Write-Only argument `value_wo` is available to use in place of `value`. Write-Only arguments are supported in HashiCorp Terraform 1.11.0 and later. Learn more.

#### Optional

`team_id` (String) The ID of the Vercel team.Required when configuring a team resource if a default team has not been set in the provider.

`value` (String, Sensitive) (Optional, exactly one of `value` or `value_wo` is required) The value of the Environment Variable.

`value_wo` (String, Sensitive, Write-only) (Optional, Write-Only, exactly one of `value` or `value_wo` is required) The value of the Environment Variable, from an `ephemeral` resource.

`value_wo_version` (Number) An integer used to trigger an update to `value_wo`. Increment this value when an update to the write-only value is required.

### Project environment variables

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_environment_variables.md)

#### vercel_project_environment_variables (Resource)

Provides a resource for managing a number of Project Environment Variables.

Removing entries from the `variables` attribute deletes the corresponding Environment Variables from the Vercel Project. Destroying this resource deletes all Environment Variables it manages. Environment Variables not managed by this resource are left unchanged.

This resource defines multiple Environment Variables on a Vercel Project.

Terraform currently provides this Project Environment Variables resource (multiple Environment Variables), a single Project Environment Variable Resource, and a Project resource with Environment Variables defined in-line via the `environment` field. At this time you cannot use a Vercel Project resource with in-line `environment` in conjunction with any `vercel_project_environment_variables` or `vercel_project_environment_variable` resources. Doing so will cause a conflict of settings and will overwrite Environment Variables.

## Project members / Project speed insights

### Project members

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_members.md)

#### vercel_project_members (Resource)

Manages members and their roles for a Vercel Project.

Note that this resource does not manage the complete set of members for a project, only the members that are explicitly configured here. This is deliberately done to allow granular additions. This, however, means config drift will not be detected for members that are added or removed outside of terraform.

#### Required

`project_id` (String) The ID of the existing Vercel Project.

#### Nested Schema for members

`role` (String) The role that the user should have in the project. One of 'ADMIN', 'PROJECT_DEVELOPER', or 'PROJECT_VIEWER'.

`email` (String) The email of the user to add to the project. Exactly one of `user_id`, `email`, or `username` must be specified.

`user_id` (String) The ID of the user to add to the project. Exactly one of `user_id`, `email`, or `username` must be specified.

`username` (String) The username of the user to add to the project. Exactly one of `user_id`, `email`, or `username` must be specified.

### Project passport

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_passport.md)

#### vercel_project_passport (Resource)

Manages Passport as a standalone setting on an existing Vercel project. It does not create, import, or delete the project itself, and does not manage builds, Git settings, other protection methods, bypasses, or exceptions. Requires an eligible Enterprise team and Owner permissions.

Creating this resource enables Passport. Destroying it disables Passport, leaving the project, Connect application, and application connections intact. To stop managing Passport while keeping it enabled, use a Terraform removed block with lifecycle { destroy = false }.

If the project is also managed by vercel_project, set manage_passport = false on that resource and remove its inline passport attribute before using this resource. Do not give multiple resources ownership of Passport for the same project. Import adopts the existing Passport configuration without changing it; Passport must already be enabled.

#### Using it alongside vercel_project

The standalone resource can protect a project that Terraform does not otherwise manage. You only need its project ID and a pre-existing Connect application.

If Terraform also manages the project itself, explicitly give up inline Passport ownership first:

```terraform
resource "vercel_project" "app" {
  name            = "existing-app"
  manage_passport = false
  # Omit passport here. Keep your other existing project configuration.
}

resource "vercel_project_passport" "app" {
  project_id      = vercel_project.app.id
  connector_id    = "scl_existing"
  deployment_type = "all"
}
```

`manage_passport = false` makes project create/update follow-up requests omit Passport entirely. `ignore_changes` alone does not prevent the project resource from sending its observed settings. Do not configure inline Passport and this resource for the same project. The project resource still owns the project and can delete it.

For migration, set `manage_passport = false`, remove inline `passport`, and import the existing settings into this standalone resource. Review the plan before applying; import itself is read-only, but differences in your resource configuration can still plan an update.

#### Removal and handoff

The `removed` block requires Terraform 1.7 or later. Changing the project ID or an explicitly configured team ID replaces the attachment: Passport is disabled on the old project and enabled on the new one. Do not use `create_before_destroy` for replacements on the same project.

#### Required

`connector_id` (String) The stable ID of an existing Vercel Connect OAuth application, available from the vercel_connect_application data source.

`project_id` (String) The ID of the existing project. This resource never creates a project.

#### Optional

`deployment_type` (String) Deployments to protect: all, preview, prod_deployment_urls_and_all_previews, or all_except_custom_domains. Defaults to all.

#### Import

Passport must already be enabled. Import adopts only Passport settings, not the project or its lifecycle.

```shell
# Adopt Passport settings on an existing project without importing the project itself.
terraform import vercel_project_passport.existing team_example/prj_existing

# With a provider team configured, the project ID alone is sufficient.
terraform import vercel_project_passport.existing prj_existing
```

### Project rolling release

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_rolling_release.md)

#### vercel_project_rolling_release (Resource)

Resource for a Vercel project rolling release configuration.

#### Required

`advancement_type` (String) The type of advancement for the rolling release. Must be either 'automatic' or 'manual-approval'.

#### Nested Schema for stages

`duration` (Number) The duration in minutes to wait before advancing to the next stage. Required for automatic advancement type.

### Project route

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_route.md)

#### vercel_project_route (Resource)

Provides a Project Route resource.

This resource manages one live project-level routing rule for a Vercel project. Each mutation stages a new routing-rules version and promotes it immediately so Terraform state reflects production traffic behavior.

Reads and imports intentionally target the live version and ignore unpublished staged drafts created outside Terraform.

Position is applied when the rule is created or replaced. Use before and after with reference_route_id when you need deterministic ordering across multiple Terraform-managed rules.

The Vercel API does not return placement metadata for an individual rule. Terraform preserves the configured position on normal reads, but imported routes start with no position in state.

This resource refuses to mutate a project while it has an unpublished staged routing-rules version. Publish, restore, or discard the draft first.

#### Optional

`src_syntax` (String) The source pattern syntax. You can usually omit this and let Vercel infer it from `route.src`.

#### Read-Only

`id` (String) The Vercel route ID.

#### Nested Schema for route.has

`type` (String) The condition type. One of `host`, `header`, `cookie`, or `query`.

`key` (String) The key to match for `header`, `cookie`, or `query` conditions.

`value` (String) The value to match.

#### Nested Schema for route.transforms

`op` (String) The transform operation. One of `append`, `set`, or `delete`.

`type` (String) The transform target. One of `request.headers`, `request.query`, or `response.headers`.

`args` (String) A JSON document containing transform arguments. Prefer `jsonencode(...)` when setting this.

`env` (List of String) Environment names that gate this transform.

`target` (String) A JSON document describing the transform target. Prefer `jsonencode(...)` when setting this.

#### Nested Schema for position

`placement` (String) Where to place the rule. One of `start`, `end`, `before`, or `after`.

`reference_route_id` (String) The existing route ID to place this rule before or after.

```shell
# If importing with a team configured on the provider, use the project ID and route ID.
# - project_id can be found in the project `settings` tab in the Vercel UI.
# - route_id can be read from `data.vercel_project_routes` or the Vercel routing-rules API.
terraform import vercel_project_route.example prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/rt_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Alternatively, you can import via the team_id, project_id, and route_id.
# - team_id can be found in the team `settings` tab in the Vercel UI.
# - project_id can be found in the project `settings` tab in the Vercel UI.
# - route_id can be read from `data.vercel_project_routes` or the Vercel routing-rules API.
terraform import vercel_project_route.example team_xxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/rt_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Project speed insights

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_speed_insights.md)

#### vercel_project_speed_insights (Resource)

Provides a Project Speed Insights resource.

Speed Insights collects Core Web Vitals and other performance metrics from a project's deployments. For more detail, see the Speed Insights documentation.

Enabling Speed Insights is available on Pro and Enterprise plans and may incur charges on your account.

Deleting this resource disables Speed Insights for the project.

## Project static ips / Shared environment variable

### Project static ips

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_static_ips.md)

#### vercel_project_static_ips (Resource)

Provides a Project Static IPs resource.

Static IPs route a project's outbound traffic through a fixed set of egress IP addresses in each selected region, so the services it calls can allowlist them. For more detail, see the Static IPs documentation.

Static IPs are available on Pro and Enterprise plans and incur charges on your account. Enabling them requires a token that can manage the team's billing.

To read an existing project's Static IPs, use the vercel_project_static_ips data source.

Deleting this resource disconnects every region and turns Static IPs off for the project.

#### Required

`regions` (Set of String) The regions to route outbound traffic through Static IPs in, for example `iad1`. Between 1 and 3 regions.

#### Optional

`builds` (Boolean) Whether builds also use Static IPs. Only supported with a single region.

```shell
# Project Static IPs can be imported by specifying the project ID.
terraform import vercel_project_static_ips.example prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Alternatively, specify the team ID and project ID.
terraform import vercel_project_static_ips.example team_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Project tracing

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_tracing.md)

#### vercel_project_tracing (Resource)

Provides a Project Tracing resource.

Project Tracing sends OpenTelemetry traces from a project's deployments to Vercel. Ordered sampling rules can limit which traces are retained.

Deleting this resource disables tracing for the project.

### Project trusted sources

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_trusted_sources.md)

#### vercel_project_trusted_sources (Resource)

Manages Deployment Protection Trusted Sources as a standalone setting on an existing Vercel project. It never creates or deletes the project, and writes only the project's trustedSources setting.

This resource owns the project's complete list of trusted projects and external sources: applying it replaces any entries that are not in the configuration. Destroying it clears Trusted Sources, leaving the project intact. To stop managing Trusted Sources while keeping them, use a removed block with lifecycle { destroy = false }.

If vercel_project manages the same project, set manage_trusted_sources = false there and remove its inline trusted_sources attribute. Only one resource may own Trusted Sources per project. Import adopts the existing configuration without changing it.

#### Standalone ownership and coexistence

This resource works with a project created outside Terraform: no `vercel_project` resource or project import is required. It writes only the project's `trustedSources` setting with `PATCH /v9/projects/{id}`, and never creates or deletes the project.

```terraform
resource "vercel_project" "app" {
  name                   = "existing-app"
  manage_trusted_sources = false
  # Omit trusted_sources here. Keep your other existing project configuration.
}

resource "vercel_project_trusted_sources" "app" {
  project_id = vercel_project.app.id
  projects = [
    { project_id = "prj_frontend" },
  ]
}
```

Set `manage_trusted_sources = false` before delegating ownership. It omits Trusted Sources from every project request, including follow-up requests during project creation, and stops `vercel_project` from reporting them as drift. It leaves the live configuration unchanged. Deployment protection (`manage_deployment_protection`) and Passport (`manage_passport`) have their own independent flags and standalone resources.

Do not manage Trusted Sources through multiple resources, multiple Terraform states, or inline attributes for the same project.

#### Adoption and removal

This resource owns the project's complete lists of trusted projects and external sources. Each apply sends both lists, so entries that are not in the configuration are removed. To keep existing entries, import them first: import is read-only and adopts the full live configuration. Review the plan before applying.

The `removed` block requires Terraform 1.7 or later. Changing the project ID or an explicitly configured team ID replaces the resource, clearing Trusted Sources on the old project and writing them to the new one.

#### Same-repository Vercel CI access

`enable_vercel_ci_same_repository` controls whether same-team Vercel CI runs can access preview and production deployments built from the CI run's repository. The API treats a missing value as enabled. This resource writes the value only when it is configured; omitting it leaves the stored value unchanged and reports the live value.

#### Optional

`enable_vercel_ci_same_repository` (Boolean) Allow same-team Vercel CI runs to access preview and production deployments built from the same repository as the CI run. The API enables this when no value is stored. When omitted, the stored value is left unchanged, including on destroy.

### Project web analytics

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/project_web_analytics.md)

#### vercel_project_web_analytics (Resource)

Enables Vercel Web Analytics for an existing project. To collect events, also install the analytics package in your application and deploy it.

Web Analytics is available on Hobby, Pro, and Enterprise. Event charges and limits depend on your plan. Pro teams outside a trial may need a payment method before enabling it. See Web Analytics pricing.

Deleting this resource disables Web Analytics without deleting the project.

#### Optional

`team_id` (String) The ID of the team that owns the project. Defaults to the provider team.

```shell
# Project Web Analytics can be imported by specifying the project ID.
terraform import vercel_project_web_analytics.example prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Alternatively, specify the team ID and project ID.
terraform import vercel_project_web_analytics.example team_xxxxxxxxxxxxxxxxxxxxxxxxxxxx/prj_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Shared environment variable

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/shared_environment_variable.md)

#### vercel_shared_environment_variable (Resource)

Provides a Shared Environment Variable resource.

Starting in provider version `4.8.0`, environment variables require an explicit `sensitive` value. Variables targeting `development` must set `sensitive = false`. Team sensitive-environment-variable policy is enforced by the Vercel API at apply time.

#### Required

`sensitive` (Boolean) Whether the Environment Variable is sensitive (meaning it cannot be read via the API or Vercel Dashboard once set). This must be explicitly set. Variables targeting `development` must set this to `false`.

#### Optional

`apply_to_all_custom_environments` (Boolean) Whether the shared environment variable should be applied to all custom environments in the linked projects.

```shell
# You can import via the team_id and environment variable id.
# - team_id can be found in the team `settings` tab in the Vercel UI.
# - environment variable id can be taken from the network tab inside developer tools, while you are on the project page.
#
# Note also, that the value field for sensitive environment variables will be imported as `null`.
terraform import vercel_shared_environment_variable.example team_xxxxxxxxxxxxxxxxxxxxxxxx/env_yyyyyyyyyyyyy
```

## Shared environment variable project link / Team member

### Shared environment variable project link

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/shared_environment_variable_project_link.md)

#### vercel_shared_environment_variable_project_link (Resource)

Links a project to a Shared Environment Variable.

This resource is intended to be used alongside a vercel_shared_environment_variable Data Source, not the Resource. The Resource also defines which projects to link to the shared environment variable, and using both vercel_shared_environment_variable and vercel_shared_environment_variable_project_link together results in undefined behavior.

#### Required

`shared_environment_variable_id` (String) The ID of the shared environment variable.

#### Read-Only

`id` (String) The unique identifier for this resource. Format: team_id/shared_environment_variable_id.

### Team config

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/team_config.md)

#### vercel_team_config (Resource)

Manages the configuration of an existing Vercel Team.

#### Optional

`avatar` (Map of String) The `avatar` should be a the 'file' attribute from a vercel_file data source.

`default_build_machine_type` (String) The default build machine type for new projects. Must be one of "basic", "standard", "enhanced", "turbo", or "elastic".

`description` (String) A description of the team, up to 140 characters. Set to an empty string to clear it.

`disjunctive_production_secret_policy` (String) When enabled, secrets cannot be scoped to both Production and non-Production targets on the same environment variable. One of `on`, `off`, or `default`.

`enable_preview_feedback` (String) Enables the Vercel Toolbar on your preview deployments: one of on, off or default.

`enable_production_feedback` (String) Enables the Vercel Toolbar on your production deployments: one of on, off or default.

`sensitive_environment_variable_policy` (String, Deprecated) Ensures that all environment variables created by members of this team will be created as Sensitive Environment Variables which can only be decrypted by Vercel's deployment system. One of `on`, `off`, or `default`.

`slug` (String) The slug of the team. Will be used in the URL of the team's dashboard.

#### Nested Schema for default_deployment_protection.vercel_authentication

`deployment_type` (String) One of standard_protection_new, standard_protection, all_deployments, only_preview_deployments, or none. none disables authentication for new projects.

#### Nested Schema for saml.roles

`access_group_id` (String) The access group id to assign to the user.

`role` (String) The team level role to assign to the user. One of 'MEMBER', 'OWNER', 'VIEWER', 'DEVELOPER', 'BILLING' or 'CONTRIBUTOR'.

```shell
# Team config can be imported via the team ID.
# - team_id can be found in the team `settings` tab in the Vercel UI.
terraform import vercel_team_config.example team_xxxxxxxxxxxxxxxxxxxxxxxx
```

### Team member

[Source · vercel/terraform-provider-vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/docs/resources/team_member.md)

#### vercel_team_member (Resource)

Provider a resource for managing a team member.

Users can no longer be added to a team by their user_id. This field is maintained purely for backwards compatibility.

#### Required

`role` (String) The role that the user should have in the team. One of 'MEMBER', 'OWNER', 'VIEWER', 'VIEWER_FOR_PLUS', 'DEVELOPER', 'BILLING', 'SECURITY', or 'CONTRIBUTOR'. Depending on your Team's plan, some of these roles may be unavailable.

#### Optional

`email` (String) The email of the user to add to the team. Must specify one of user_id or email.

`user_id` (String, Deprecated) The ID of the user to add to the team. Must specify one of user_id or email.

#### Read-Only

`confirmed` (Boolean) Whether the user has confirmed their invitation.

`id` (String) The unique identifier for this resource. Format: team_id/email.

```shell
# To import, use the team_id and user_id.
terraform import vercel_team_member.example team_xxxxxxxxxxxxxxxxxxxxxxxx/uuuuuuuuuuuuuuuuuuuuuuuuuu
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- vercel/terraform-provider-vercel contributors — MPL 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
