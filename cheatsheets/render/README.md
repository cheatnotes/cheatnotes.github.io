# Render Cheat Sheet

Prepare a Render Blueprint with a Node web service, a health check and a dynamic port.

## Render commands

Use the Render CLI release matching the linked command reference. Set SERVICE_ID, PROJECT_ID, DEPLOY_ID, BLUEPRINT_ID and POSTGRES_ID from your own dashboard. Prefer IDs because names may be reused across workspaces. An exported RENDER_API_KEY takes precedence over the local login.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://render.com/docs/cli-reference) · 31 commands

### Workspace and discovery

**Check** · Identify whether the installed release supports the commands below.

```bash
render --version
```

**Change** · Authorize the CLI in a browser for interactive use.

```bash
render login
```

**Check** · List available workspaces before selecting a target.

```bash
render workspaces
```

**Change** · Select the intended workspace interactively for subsequent commands.

```bash
render workspace set
```

**Check** · Obtain project IDs for automation without relying on the interactive picker.

```bash
render projects --output json
```

**Check** · Map preview, staging and production environments inside the selected project.

```bash
render environments "$PROJECT_ID" --output json
```

**Check** · Inspect service identifiers and types within the active workspace.

```bash
render services --output json
```

**Check** · Compare running replicas to the configured scaling policy.

```bash
render services instances "$SERVICE_ID" --output json
```

**Check** · Find a previous successful deploy ID and the associated source revision.

```bash
render deploys list "$SERVICE_ID" --output json
```

### Build and deploy

**Check** · Check a trusted Blueprint before pushing changes. Validation alone does not create resources.

```bash
render blueprints validate render.yaml
```

**Check** · Identify the Blueprint associated with your repository.

```bash
render blueprints list --output json
```

**Check** · Review pending resource changes without applying a sync.

```bash
render blueprints plan "$BLUEPRINT_ID"
```

**Change** · Start a new deployment using the service's configured source.

```bash
render deploys create "$SERVICE_ID"
```

**Change** · Wait for completion and return a failing exit code to CI if the deployment fails.

```bash
render deploys create "$SERVICE_ID" --wait
```

**Change** · Deploy a reviewed commit from the connected repository for controlled recovery.

```bash
render deploys create "$SERVICE_ID" --commit "$COMMIT_SHA" --wait
```

**Change** · Rebuild without cached build layers when dependency artifacts are stale.

```bash
render deploys create "$SERVICE_ID" --clear-cache --wait
```

**Change** · Deploy a reviewed registry image to an image-backed service.

```bash
render deploys create "$SERVICE_ID" --image "$IMAGE_URL" --wait
```

**Change** · Stop a specific in-progress deployment. Confirm the previous service remains healthy.

```bash
render deploys cancel "$SERVICE_ID" "$DEPLOY_ID"
```

### Runtime diagnostics

**Check** · Read a bounded sample of recent messages without entering the terminal UI.

```bash
render logs --resources "$SERVICE_ID" --limit 50 --output text
```

**Check** · Isolate application errors for structured analysis.

```bash
render logs --resources "$SERVICE_ID" --level error --limit 30 --output json
```

**Check** · Review health route requests when the plan exposes HTTP request logs.

```bash
render logs --resources "$SERVICE_ID" --path /health --output text
```

**Check** · Compare write requests around a failed deployment without downloading all logs.

```bash
render logs --resources "$SERVICE_ID" --method POST --limit 20 --output text
```

**Check** · Identify issues limited to one replica by selecting a verified instance ID.

```bash
render logs --resources "$SERVICE_ID" --instance "$INSTANCE_ID" --output text
```

**Check** · Pass RFC 3339 timestamps to capture a reproducible incident window.

```bash
render logs --resources "$SERVICE_ID" --start "$START_TIME" --end "$END_TIME" --output json
```

**Check** · Read messages in forward order to locate early startup failures.

```bash
render logs --resources "$SERVICE_ID" --direction forward --limit 25 --output text
```

**Check** · Test a configured HTTPS readiness route separately from platform deployment status.

```bash
curl -fsS --max-time 10 "$SERVICE_URL/health"
```

### Managed PostgreSQL

**Check** · Verify the database identity, region and service state before connecting.

```bash
render pg get "$POSTGRES_ID" --output json
```

**Check** · Confirm database and role through the local psql client before issuing SQL.

```bash
render psql "$POSTGRES_ID" --command 'SELECT current_database(), current_user;'
```

**Check** · Check compatibility before planning a client or extension upgrade.

```bash
render psql "$POSTGRES_ID" --command 'SHOW server_version;'
```

**Check** · Estimate database storage consumption without enumerating user rows.

```bash
render psql "$POSTGRES_ID" --command 'SELECT pg_size_pretty(pg_database_size(current_database()));'
```

**Check** · Compare active and idle connections within the permissions of your database role.

```bash
render psql "$POSTGRES_ID" --command 'SELECT state, count(*) FROM pg_stat_activity GROUP BY state;'
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Blueprint` | Service configuration |
| `runtime` | Execution environment |
| `PORT` | Assigned listener port |
| `healthCheckPath` | Probe route |

## Before you start

Use Node.js 20 or later. Test locally before connecting any repository to Render. A deployed service can incur charges.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `render.yaml`

```yaml
services:
  - type: web
    name: notes-status
    runtime: node
    buildCommand: node --check server.mjs
    startCommand: node server.mjs
    healthCheckPath: /health
```

### `server.mjs`

```javascript
import {createServer} from "node:http";
const port = Number(process.env.PORT || 8080);
createServer((req, res) => {
  const ok = req.url === "/health";
  res.writeHead(ok ? 200 : 404, {"Content-Type":"application/json"});
  res.end(JSON.stringify({ok}));
}).listen(port, process.env.HOST || "0.0.0.0");
```

## Run the build and start commands

```bash
node --check server.mjs
HOST=127.0.0.1 PORT=8100 node server.mjs
```

The local override limits the listener to loopback. The hosting runtime normally needs the service listening on all interfaces.

## Check the probe path

```bash
curl -i http://127.0.0.1:8100/health
curl -i http://127.0.0.1:8100/
```

The health route returns 200. The root returns 404. Point the platform check at the exact route tested here.

## Troubleshooting

**No open port** — Confirm that PORT is read from the environment and remove the local HOST override on Render.

**Build passes but probe fails** — Syntax checking cannot prove that a server starts. Inspect startup logs and the HTTP status.

## Further reading

[Render documentation](https://render.com/docs/blueprint-spec)


## Practice lab

### A deployment builds successfully but never becomes ready

Compare the start command with the build command. The build can finish successfully even if the application exits immediately afterward. Check the assigned port, bind address and exact health route. Time startup with an empty cache and compare the first successful response against the platform readiness budget.

Next, isolate a dependency that can delay the web process. In the starter, make one local request return a temporary unavailable status while initialization finishes. Check that the lightweight health route performs bounded work. A check that waits indefinitely for a downstream service makes an otherwise reversible problem hard to diagnose.

Separate synchronous requests from work that can run in a background worker. Give each queued job a stable identifier. Record the point where the job was accepted and the point where the result became durable. If the worker restarts between those events, the same message may arrive again. Verify that repeating it leaves one result.

For a scheduled task, record the intended execution time independently of the time the process started. A delayed run should still identify which interval it processes. Compare two adjacent intervals and check that an item at the boundary belongs to exactly one of them. Use a fixed time zone when defining that test.

## Render service configuration

Service settings are grouped by Terraform resource, Pulumi class and Python SDK module. Match the field to the client in use before translating it into a Blueprint.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Background worker lookup / Keyvalue lookup

### Background worker lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/background_worker.md)

#### render_background_worker (Data Source)

Provides information about a Render Background Worker.

#### Required

`id` (String) Unique identifier for the service

#### Read-Only

`max_shutdown_delay_seconds` (Number) The maximum amount of time (in seconds) that Render waits for your application process to exit gracefully after sending it a SIGTERM signal before sending a SIGKILL signal.

`name` (String) Name of the service

`plan` (String) Plan to use for the service

`pre_deploy_command` (String) This command runs before starting your service. It is typically used for tasks like running a database migration or uploading assets to a CDN.

`region` (String) Region to deploy the service

`root_directory` (String) Defaults to repository root. When you specify a root directory that is different from your repository root, Render runs all your commands in the specified directory and ignores changes outside the directory.

`slug` (String) Unique slug for the service

`start_command` (String) Command to run the service

#### Nested Schema for log_stream_override

`setting` (String) Whether to send or drop logs for this service. Must be one of `send` or `drop`.

`token` (String, Sensitive) The token to use when sending logs.

#### Nested Schema for autoscaling

`max` (Number) The maximum number of instances for the service

`min` (Number) The minimum number of instances for the service

#### Nested Schema for autoscaling.criteria.cpu

`percentage` (Number) Determines when your service will be scaled. If the average resource utilization is significantly above/below the target, we will increase/decrease the number of instances.

#### Nested Schema for disk

`mount_path` (String) Absolute path to mount the disk.

`name` (String) Name of the disk

`size_gb` (Number) Size of the disk in GB

`id` (String) Unique identifier for the disk

#### Nested Schema for notification_override

`notifications_to_send` (String) The types of notifications to send.

`preview_notifications_enabled` (String) Whether notifications for previews of this service are sent.

#### Nested Schema for previews

`generation` (String) Generation mode for pull request previews. One of `off`, `manual`, or `automatic`. Defaults to `off`.

#### Nested Schema for runtime_source.docker

`auto_deploy` (Boolean, Deprecated) Automatic deploy on every push to your repository, or changes to your service settings or environment.

`auto_deploy_trigger` (String) Sets the Automatic deploy behavior for a Git-based service. One of `commit`, `checksPass`, or `off`.

`branch` (String) Branch to build

`context` (String) Docker build context directory. This is relative to your repository root. Defaults to the root.

`dockerfile_path` (String) Path to your Dockerfile relative to the repository root. This is not relative to your Docker build context. Example: `./subdir/Dockerfile.`

`registry_credential_id` (String) ID of the registry credential to use when pulling the image.

`repo_url` (String) URL of the repository to build

#### Nested Schema for runtime_source.docker.build_filter

`ignored_paths` (List of String) Changes that match these paths will not trigger a new build.

`paths` (List of String) Changes that match these paths will trigger a new build.

#### Nested Schema for runtime_source.image

`digest` (String) Digest of the Docker image to deploy. Mutually exclusive with tag.

`tag` (String) Tag of the Docker image to deploy. Mutually exclusive with digest.

`image_url` (String) URL of the Docker image to deploy.

#### Nested Schema for runtime_source.native_runtime

`build_command` (String) Command to build the service

`runtime` (String) Runtime of the service to use.

### Dedicated IP lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/dedicated_ip.md)

#### render_dedicated_ip (Data Source)

Provides information about a Render Dedicated IP.

#### Required

`id` (String) Unique identifier for this dedicated IP.

#### Read-Only

`created_at` (String) Time the dedicated IP was created.

`description` (String) Free-form description for this dedicated IP.

`environment_ids` (Set of String) Environments this dedicated IP applies to. Empty when the IP is workspace-scoped.

`ips` (List of String) The IPv4 addresses assigned to this dedicated IP. Empty until provisioning completes (status is RUNNING).

`name` (String) Descriptive name for this dedicated IP.

`owner_id` (String) The ID of the workspace that owns this dedicated IP.

`status` (String) Provisioning status. One of UNKNOWN, CREATING, PENDING, RUNNING, FAILED, DELETING, DELETED.

`updated_at` (String) Time the dedicated IP was last updated.

### Env group lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/env_group.md)

#### render_env_group (Data Source)

Provides information about a Render Environment Group resource.

#### Required

`id` (String) Unique identifier for this environment group

#### Read-Only

`environment_id` (String) Unique identifier for the environment

`name` (String) Descriptive name for this environment group

### Env group link lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/env_group_link.md)

#### Required

`env_group_id` (String) Unique identifier for the environment group

#### Read-Only

`service_ids` (Set of String) Set of service ids linked to the environment group

### Keyvalue lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/keyvalue.md)

#### render_keyvalue (Data Source)

Provides information about a Render Key Value instance.

#### Read-Only

`max_memory_policy` (String) Policy for evicting keys when the maxmemory limit is reached

`persistence_mode` (String) The type of persistence to use for saving data

`plan` (String) Plan for the Key Value instance

#### Nested Schema for connection_info

`cli_command` (String, Sensitive) Command to connect to the key value using a command line tool (`redis-cli` or `valkey-cli`).

`external_connection_string` (String, Sensitive) Connection string for external access. Use this to connect to the key value from outside of Render.

`internal_connection_string` (String, Sensitive) Connection string for internal access. Use this to connect to the key value from within the same Render region.

#### Nested Schema for ip_allow_list

`cidr_block` (String) CIDR block that is allowed to connect to the Redis instance. (0.0.0.0/0 to allow traffic from all IPs)

`description` (String) Description of the IP address or range. This is used to help identify the IP address or range in the list.

## Log stream lookup / Redis lookup

### Log stream lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/log_stream.md)

#### render_log_stream (Data Source)

Configure the log stream override settings for this owner.

#### Read-Only

`preview` (String) Whether to send or drop logs for preview resources. Must be one of `send` or `drop`.

### Notification setting lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/notification_setting.md)

#### Read-Only

`email_enabled` (Boolean) Whether email notifications are enabled.

`preview_notifications_enabled` (Boolean) Whether notifications for preview environments are sent.

`slack_enabled` (Boolean) Whether Slack notifications are enabled.

### Postgres lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/postgres.md)

#### Required

`id` (String) Unique identifier for this postgres

#### Optional

`datadog_api_key` (String, Sensitive) Datadog API key to use when sending postgres metrics

`disk_size_gb` (Number) Disk size in GB.

`primary_postgres_id` (String) If this is a replica, the ID of the primary postgres instance

#### Read-Only

`database_name` (String) Name of the database in the postgres instance

`database_user` (String) Name of the user in the postgres instance

`high_availability_enabled` (Boolean) Whether high availability is enabled for this postgres

`name` (String) Descriptive name for this postgres

`parameter_overrides` (Map of String) Parameter overrides for the postgres instance.

`plan` (String) Plan to use for this postgres

`role` (String) Whether this postgres is a primary or replica

`version` (String) The Postgres version

#### Nested Schema for connection_info

`external_connection_string` (String, Sensitive) Connection string for external access. Use this to connect to the database from outside of Render.

`internal_connection_string` (String, Sensitive) Connection string for internal access. Use this to connect to the database from within the same Render region.

`password` (String, Sensitive) Password for the postgres user.

`psql_command` (String, Sensitive) Command to connect to the database using the `psql` command line tool.

#### Nested Schema for read_replicas

`id` (String) ID of the read replica.

`name` (String) Name of the read replica.

`parameter_overrides` (Map of String) Parameter overrides for the read replica.

#### Nested Schema for read_replicas.log_stream_override

`setting` (String) Whether to send or drop logs for this replica.

`token` (String, Sensitive) The token used when sending logs.

### Project lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/project.md)

#### Required

`id` (String) Unique identifier for the project

#### Read-Only

`name` (String) Name of the project

#### Nested Schema for environments

`id` (String) Unique identifier for the environment

`name` (String) Name of the environment

`network_isolated` (Boolean) Whether services within this environment are isolated from network requests from other environments

### Redis lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/redis.md)

#### render_redis (Data Source)

Provides information about a Render Redis instance.

#### Read-Only

`plan` (String) Plan for the Redis instance

#### Nested Schema for connection_info

`external_connection_string` (String, Sensitive) Connection string for external access. Use this to connect to the redis from outside of Render.

`internal_connection_string` (String, Sensitive) Connection string for internal access. Use this to connect to the redis from within the same Render region.

`redis_cli_command` (String, Sensitive) Command to connect to the redis using the redis command line tool.

## Registry credential lookup / Background worker

### Registry credential lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/registry_credential.md)

#### render_registry_credential (Data Source)

Provides information about a Render Registry Credential.

#### Required

`id` (String) Unique identifier for this credential

#### Optional

`username` (String) The username associated with the credential

#### Read-Only

`name` (String) Descriptive name for this credential

`registry` (String) The registry to use this credential with. One of `GITHUB`, `GITLAB`, `DOCKER`, `AWS_ECR`, `GOOGLE_ARTIFACT`.

### Static site lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/static_site.md)

#### render_static_site (Data Source)

Provides information about a Render Static Site.

#### Read-Only

`publish_path` (String) Path to the directory to publish

#### Nested Schema for custom_domains

`id` (String) Unique identifier for the custom domain

`domain_type` (String) Type of the custom domain. Either apex or subdomain

`name` (String) DNS record of the custom domain

`public_suffix` (String) Public suffix of the custom domain

#### Nested Schema for headers

`name` (String) Name of the header

`path` (String) Request paths to apply the header

`value` (String) Value of the header

#### Nested Schema for routes

`source` (String) Source path to match.

`type` (String) Type of route. Either redirect or rewrite.

### Web service lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/web_service.md)

#### render_web_service (Data Source)

Provides information about a Render Web Service.

#### Read-Only

`health_check_path` (String) If you're running a server, enter the path where your server will always return a 200 OK response. We use it to monitor your app and for zero downtime deploys.

#### Nested Schema for maintenance_mode

`enabled` (Boolean) Whether maintenance mode is enabled

`uri` (String) URI to redirect to when maintenance mode is enabled

### Webhook lookup

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/data-sources/webhook.md)

#### render_webhook (Data Source)

Provides a Render Webhook datasource

#### Required

`id` (String) Unique identifier of the webhook

#### Read-Only

`enabled` (Boolean) whether or not the webhook is enabled

`event_filter` (List of String) Filter webhooks to only these events. If empty, all webhooks will be sent.

`name` (String) Name of the webhook

`secret` (String, Sensitive) The secret to verify webhook signatures.

### Background worker

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/background_worker.md)

#### render_background_worker (Resource)

Provides a Render Background Worker resource.

#### Required

`plan` (String) Plan to use for the service. Must be one of `starter`, `standard`, `pro`, `pro_plus`, `pro_max`, `pro_ultra`, or a custom plan.

`region` (String) Region to deploy the service. One of `frankfurt`, `ohio`, `oregon`, `singapore`, `virginia`.

#### Optional

`num_instances` (Number) Number of replicas of the service to run. Defaults to 1 on service creation and current instance count on update. If you want to manage the service's instance count outside Terraform, leave num_instances unset.

`pull_request_previews_enabled` (Boolean, Deprecated) Enable pull request previews for the service.

`root_directory` (String) When you specify a root directory, Render runs all your commands in the specified directory and ignores changes outside the directory. Defaults to the repository root.

`start_command` (String) Command to run the service. When using native runtimes, this will be used as the start command and is required. For Docker and image-backed services, this will override the default Docker command for the image.

#### Nested Schema for runtime_source.docker

`branch` (String) Branch of the git repository to build.

`repo_url` (String) URL of the git repository to build.

`auto_deploy_trigger` (String) Sets the Automatic deploy behavior for a Git-based service. Must be one of `commit`, `checksPass`, or `off`. Defaults to `commit`.

#### Nested Schema for runtime_source.native_runtime

`runtime` (String) Runtime of the service to use. Must be one of `elixir`, `go`, `node`, `python`, `ruby`, `rust`.

#### Nested Schema for autoscaling

`enabled` (Boolean) Whether autoscaling is enabled for the service

#### Nested Schema for autoscaling.criteria.cpu

`enabled` (Boolean) Whether CPU-based autoscaling is enabled for the service

#### Nested Schema for autoscaling.criteria.memory

`enabled` (Boolean) Whether memory-based autoscaling is enabled for the service

#### Nested Schema for env_vars

`generate_value` (Boolean) If true, Render will generate the variable value.

#### Nested Schema for notification_override

`notifications_to_send` (String) The types of notifications to send. Must be one of `default`, `all`, `failure`, or `none`.

`preview_notifications_enabled` (String) Whether notifications for previews of this service are sent. Must be one of `all`, `failure`, or `none`.

#### Nested Schema for secret_files

`content` (String, Sensitive) The content of the secret file.

## Cron job / Project

### Cron job

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/cron_job.md)

#### render_cron_job (Resource)

Provides a Render Cron Job resource.

#### Required

`plan` (String) Plan to use for the cron job. Must be one of `0.5c-512mb`, `1c-2g`, `2c-4g`, `2c-8g`, `2c-16g`, `4c-8g`, `4c-16g`, `4c-32g`, `8c-16g`, `8c-32g`, `8c-64g`, or a custom plan.

### Dedicated IP

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/dedicated_ip.md)

#### render_dedicated_ip (Resource)

Provides a Render Dedicated IP resource. Use this to allocate a workspace-scoped or environment-scoped egress IP that services in the same region will route outbound traffic through.

#### Optional

`environment_ids` (Set of String) Environments to scope this dedicated IP to. Leave unset (or pass an empty set) to apply the IP to every service in the workspace within its region. Mutually exclusive with another workspace-scoped IP in the same region.

#### Read-Only

`ips` (List of String) The IPv4 addresses assigned to this dedicated IP. Empty until provisioning completes (when status is RUNNING).

### Keyvalue

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/keyvalue.md)

#### render_keyvalue (Resource)

Provides a Render Key Value resource.

#### Required

`max_memory_policy` (String) Policy for evicting keys when the maxmemory limit is reached. Valid values are `allkeys_lfu`, `allkeys_lru`, `allkeys_random`, `noeviction`, `volatile_lfu`, `volatile_lru`, `volatile_random`, `volatile_ttl.`

#### Optional

`persistence_mode` (String) The type of persistence to use for saving data. Value values are `journal_snapshot`, `snapshot`, `off`.

`plan` (String) Plan for the Key Value instance. Must be one of `free`, `starter`, `standard`, `pro`, `pro_plus`, or a custom plan.

### Postgres

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/postgres.md)

#### Required

`plan` (String) Plan to use for this postgres. Must be `free`, a basic plan (like `basic_256mb`), a pro plan (like `pro_4gb`), an accelerated plan (like `accelerated_16gb`), `starter`, `standard`, `pro`, `pro_plus`, or a custom plan

`version` (String) The Postgres version. Currently supported: `11`, `12`, `13`, `14`, `15`, `16`, `17`, and `18`

#### Nested Schema for read_replicas.log_stream_override

`setting` (String) Whether to send or drop logs for this replica. Must be one of `send` or `drop`.

### Project

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/project.md)

#### render_project (Resource)

Project to organize collections of environments and resources.

#### Nested Schema for environments

`protected_status` (String) Protected environment status. One of `protected`, `unprotected`

`id` (String) Unique identifier of the environment

## Redis / Pulumi · Route

### Redis

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/redis.md)

#### render_redis (Resource)

Provides a Render Redis resource.

#### Optional

`plan` (String) Plan for the Redis instance. Must be one of `free`, `starter`, `standard`, `pro`, `pro_plus`, or a custom plan.

### Registry credential

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/registry_credential.md)

#### render_registry_credential (Resource)

Provides a Render Registry Credential resource. Used to create credentials for accessing private Docker registries.

#### Required

`auth_token` (String, Sensitive) The auth token to use when pulling the image

### Static site

[Source · render-oss/terraform-provider-render](https://github.com/render-oss/terraform-provider-render/blob/main/docs/resources/static_site.md)

#### render_static_site (Resource)

Provides a Render Static Site.

#### Optional

`publish_path` (String) Path to the directory that contains the build artifacts to publish for a static site. Defaults to public/.

### Pulumi · Web service

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/services/web_service.py`

**`WebServiceArgs`**

`branch` — If left empty, this will fall back to the default branch of the repository

`environment_id` — The ID of the environment the service is associated with

`query_params` — Query params to send with the API requests for this resource.

`repo` — Do not include the branch in the repo string. You can instead supply a 'branch' parameter.

**`WebService`**

Create a WebService resource with the given unique name, props, and options.

`resource_name` — The name of the resource.

`opts` — Options for the resource.

`args` — The arguments to use to populate this resource's properties.

### Pulumi · Route

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/services/route.py`

**`RouteArgs`**

`priority` — Redirect and Rewrite Rules are applied in priority order starting at 0. Defaults to last in the priority list.

**`Route`**

Create a Route resource with the given unique name, props, and options.

## Pulumi · Header / Pulumi · Postgres

### Pulumi · Header

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/services/header.py`

**`HeaderArgs`**

`path` — The request path to add the header to. Wildcards will cause headers to be applied to all matching paths.

**`Header`**

Create a Header resource with the given unique name, props, and options.

### Pulumi · List deploys

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/services/list_deploys.py`

**`list_deploys`**

Use this data source to access information about an existing resource.

`query_params` — Query params to send with the API request.

### Pulumi · Preview service

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/services/preview_service.py`

**`PreviewServiceArgs`**

`image_path` — Must be either a full URL or the relative path to an image. If a relative path, Render uses the base service's image URL as its root. For example, if the base service's image URL is `docker.io/library/nginx:latest`, then valid values are: `docker.io/library/nginx:`, `library/nginx:`, or `nginx:`. Note that the path must match (only the tag or SHA can vary).

`name` — A name for the service preview instance. If not specified, Render generates the name using the base service's name and the specified tag or SHA.

`plan` — The instance type to use for the preview instance. Note that base services with any paid instance type can't create preview instances with the `free` instance type.

**`PreviewService`**

Create a PreviewService resource with the given unique name, props, and options.

### Pulumi · Services · Inputs

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/services/_inputs.py`

**`AutoscaleServiceCreateQueryParamsArgsDict`**

Query params for the API request.

**`AutoscaleServiceCreateQueryParamsArgs`**

`additional_params` — Additional query params to send with the request that are not defined in the API spec.

**`AutoscaleServiceQueryParamsArgsDict`**

Query params for each of the operations of the resource.

**`AutoscaleServiceQueryParamsArgs`**

`create` — Query params for the create operation.

`put` — Query params for the put operation.

**`BackgroundWorkerDetailsCreateArgs`**

`env` — This field has been deprecated, runtime should be used in its place.

`max_shutdown_delay_seconds` — The maximum amount of time (in seconds) that Render waits for your application process to exit gracefully after sending it a SIGTERM signal.

`pull_request_previews_enabled` — This field has been deprecated. previews.generation should be used in its place.

**`BackgroundWorkerQueryParamsArgs`**

`delete` — Query params for the delete operation.

`read` — Query params for the read operation.

`update` — Query params for the update operation.

**`CriteriaPropertiesCpuPropertiesArgs`**

`percentage` — Determines when your service will be scaled. If the average resource utilization is significantly above/below the target, we will increase/decrease the number of instances.

**`ImageArgs`**

`image_path` — Path to the image used for this server (e.g docker.io/library/nginx:latest).

`owner_id` — The ID of the owner for this image. This should match the owner of the service as well as the owner of any specified registry credential.

`registry_credential_id` — Optional reference to the registry credential passed to the image repository to retrieve this image.

**`ListCustomDomainsQueryParams`**

`created_after` — Filter for custom domains created after a certain time (specified as an ISO 8601 timestamp)

`created_before` — Filter for custom domains created before a certain time (specified as an ISO 8601 timestamp)

`cursor` — The position in the result list to start from when fetching paginated results. For details, see Pagination.

`domain_type` — Filter for domain type

`limit` — The maximum number of items to return. For details, see Pagination.

`name` — Filter for the names of custom domain

`verification_status` — Filter for domain verification status (`verified` or `unverified`)

**`ListDeploysQueryParams`**

`created_after` — Filter for deploys created after a certain time (specified as an ISO 8601 timestamp)

`created_before` — Filter for deploys created before a certain time (specified as an ISO 8601 timestamp)

`finished_after` — Filter for deploys finished after a certain time (specified as an ISO 8601 timestamp)

`finished_before` — Filter for deploys finished before a certain time (specified as an ISO 8601 timestamp)

`status` — Filter for deploys with the specified statuses

`updated_after` — Filter for deploys updated after a certain time (specified as an ISO 8601 timestamp)

`updated_before` — Filter for deploys updated before a certain time (specified as an ISO 8601 timestamp)

**`ListHeadersQueryParams`**

`name` — Filter for header names

`value` — Filter for header values

**`ListJobQueryParams`**

`created_after` — Filter for jobs created after a certain time (specified as an ISO 8601 timestamp)

`created_before` — Filter for jobs created before a certain time (specified as an ISO 8601 timestamp)

`finished_after` — Filter for jobs finished after a certain time (specified as an ISO 8601 timestamp)

`finished_before` — Filter for jobs finished before a certain time (specified as an ISO 8601 timestamp)

`started_after` — Filter for jobs started after a certain time (specified as an ISO 8601 timestamp)

`started_before` — Filter for jobs started before a certain time (specified as an ISO 8601 timestamp)

`status` — Filter for the status of the job (`pending`, `running`, `succeeded`, `failed`, or `canceled`)

**`ListRoutesQueryParams`**

`destination` — Filter for the destination path of the route

`source` — Filter for the source path of the route

`type` — Filter for the type of route rule

**`ListServicesQueryParams`**

`created_after` — Filter for resources created after a certain time (specified as an ISO 8601 timestamp)

`created_before` — Filter for resources created before a certain time (specified as an ISO 8601 timestamp)

`env` — Filter for environments (runtimes) of services (deprecated; use `runtime` instead)

`environment_id` — Filter for resources that belong to an environment

`include_previews` — Include previews in the response

`owner_id` — The ID of the workspaces to return resources for

`region` — Filter by resource region

`suspended` — Filter resources based on whether they're suspended or not suspended

`type` — Filter for types of services

`updated_after` — Filter for resources updated after a certain time (specified as an ISO 8601 timestamp)

`updated_before` — Filter for resources updated before a certain time (specified as an ISO 8601 timestamp)

**`MaintenanceModeArgs`**

`uri` — The page to be served when maintenance mode is enabled. When empty, the default maintenance mode page is served.

**`RegistryCredentialArgs`**

`id` — Unique identifier for this credential

`name` — Descriptive name for this credential

`registry` — The registry to use this credential with

`updated_at` — Last updated time for the credential

`username` — The username associated with the credential

**`StaticSiteDetailsCreateArgs`**

`render_subdomain_policy` — Controls whether render.com subdomains are available for the service

**`WebServiceDetailspropertiesautoscalingArgs`**

`max` — The maximum number of instances for the service

`min` — The minimum number of instances for the service

### Pulumi · Postgres

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/postgres/postgres.py`

**`PostgresArgs`**

`owner_id` — The ID of the workspace to create the database for

`datadog_api_key` — The Datadog API key for the Datadog agent to monitor the new database.

`datadog_site` — Datadog region to use for monitoring the new database. Defaults to 'US1'.

`disk_size_gb` — The number of gigabytes of disk space to allocate for the database

`name` — The name of the database as it will appear in the Render Dashboard

**`Postgres`**

Input for creating a database

## Pulumi · Key value / Python · Context

### Pulumi · Key value

[Source · pulumi-render 0.6.0](https://pypi.org/project/pulumi-render/0.6.0/)

Module file · `pulumi_render/key_value/key_value.py`

**`KeyValueArgs`**

`owner_id` — The ID of the owner of the Key Value instance

`maxmemory_policy` — The eviction policy for the Key Value instance

`name` — The name of the Key Value instance

`region` — The region where the Key Value instance is located

**`KeyValue`**

Input type for creating a Key Value instance

### Python · App

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/app.py`

**`Workflows`**

Task definition app for Render Durable Workflows.

This is the primary entry point for defining tasks that run on Render. For calling tasks via REST API, use the Render class instead.

Every task takes a TaskContext as its first parameter, followed by its inputs. The context is how a task reaches other tasks: `ctx.run` runs one on its own compute and waits for its result.

Initialize a Workflows application.

`default_retry` — Default retry configuration for all tasks.

`default_timeout` — Default timeout in seconds for all tasks.

`default_plan` — Default resource plan for all tasks.

**`Workflows.task`**

Decorator to register a function as a task.

The decorated function takes a TaskContext as its first parameter, followed by its inputs.

`func` — The function to decorate (when used without parentheses).

`name` — Optional custom name for the task (defaults to function name).

`timeout_seconds` — Timeout in seconds (overrides default_timeout).

**`Workflows.flow`**

Decorator to register an async function as a durable flow.

The decorated function takes a FlowContext as its first parameter, followed by its inputs. Each `ctx` call is a durable step; await it for the step's result. When a flow attempt crashes, a later attempt replays it from the top and finished steps return their recorded results, so flow code must be deterministic.

Flows don't take a retry policy, and `default_retry` doesn't apply to them: they recover and replay instead. Set retries on the steps a flow runs.

`name` — Optional custom name for the flow (defaults to function name).

`retry` — Not allowed on a flow.

**`Workflows.start`**

Start the workflow worker.

Reads RENDER_SDK_MODE and RENDER_SDK_SOCKET_PATH environment variables to determine whether to run tasks or register them.

Typically invoked via the render-workflows CLI: render-workflows myapp:app

**`Workflows.from_workflows`**

Combine multiple Workflows apps into one.

This is useful for organizing tasks across multiple modules.

Args: *apps: Workflows instances to combine.

`default_retry` — Default retry for new tasks on combined app.

`default_timeout` — Default timeout for new tasks on combined app.

`default_plan` — Default plan for new tasks on combined app.

### Python · Task

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/task.py`

**`Retry`**

Retry configuration for a task.

**`Options`**

Configuration options for a task.

`retry` — Retry configuration for automatic task retries.

`timeout_seconds` — Task execution timeout in seconds (30-86400).

`plan` — Resource plan for task execution. Options: "starter" (0.5CPU/512MB), "standard" (1CPU/2GB), "pro" (2CPU/4GB). Defaults to "standard".

**`ParameterInfo`**

Information about a task parameter extracted from the task's function signature.

**`TaskResult`**

Represents the result of a task execution.

**`TaskInfo`**

Information about a registered task.

**`TaskRegistry`**

Registry for managing tasks.

**`TaskRegistry.register`**

Register a task function, or a flow when `workflow` is set.

**`TaskRegistry.get_task`**

Get a task by name.

**`TaskRegistry.get_task_names`**

Get all task names.

**`TaskRegistry.get_function`**

Execute a task by name.

**`BoundTaskDecorator`**

The decorator produced by calling `task(...)` with options.

**`TaskDecorator`**

The decorator returned by create_task_decorator.

A Protocol rather than a Callable so that the `@task` and `@task(...)` forms keep their distinct return types.

**`create_task_decorator`**

Create a task decorator bound to a specific registry.

`registry` — The TaskRegistry to register tasks with

**`get_task_registry`**

Get the global task registry.

### Python · Workflows · Client

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/client.py`

**`StepOperation`**

Names a step route in error messages.

**`TaskResultResponse`**

Response when requesting task results.

**`UDSClient`**

Client for communicating with the SDK server over Unix Domain Socket.

**`UDSClient.get_input`**

Get the task name and input for a task run.

**`UDSClient.post_callback`**

Send a callback to the server.

**`UDSClient.run_subtask`**

Run a subtask and wait for its completion.

`task_name` — Name of the task to run

`input_data` — Input data to pass to the task. Can be either: - A list for positional arguments: [arg1, arg2, arg3] - A dict for named parameters: {"param1": value1, "param2": value2}

**`UDSClient.run_flow_subtask`**

Start a flow's invoked task, returning its run without waiting.

**`UDSClient.step_start`**

Record an inline step's start, before its first attempt runs.

**`UDSClient.step_attempt`**

Record a failed attempt of an inline step that will be retried.

**`UDSClient.step_complete`**

Record an inline step's output or final error.

**`UDSClient.step_sleep`**

The answer is ignored: /wait reports when the sleep finishes.

**`UDSClient.step_signal`**

The answer is ignored: /wait reports when the signal arrives.

**`UDSClient.register_tasks`**

Register tasks with the server.

**`UDSClient.get_task_result`**

Get the result of a task run.

### Python · Context

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/context.py`

**`TaskRunMetadata`**

Run IDs for one task execution.

IDs are None when unavailable. The root ID is also None when the server sends an empty string. Root runs have no parent ID.

**`TaskContext`**

The first argument of every task.

The context is how a task reaches the rest of the workflow system.

**`TaskContext.metadata`**

Read-only metadata for this execution, available without a request.

**`TaskContext.run`**

Run another task on its own compute and wait for its result.

`Args` — *args: Positional inputs for the task. kwargs: Named inputs for the task. Cannot be combined with *args.

**`FlowRunMetadata`**

Run IDs for one flow run.

A top-level flow is its own root and has no parent. A child flow, started with `ctx.invoke`, has the ID of the flow that invoked it as its parent and shares that flow's root.

**`FlowContext`**

The first argument of every flow.

Every call on it is a durable step, and every call must be awaited. Flow code must make the same `ctx` calls in the same order with the same inputs on every replay, so put anything non-deterministic, such as I/O, clocks or random values, inside a step. Awaiting anything other than a `ctx` call in flow code isn't supported.

A flow runs one `ctx` call at a time: await each call before making the next. A call made while another is open, such as from `asyncio.gather`, `asyncio.TaskGroup` or `create_task`, fails the run.

The flow runs on an event loop of its own in a worker thread.

**`FlowContext.invoke`**

Run a registered task or flow as its own run, as a step, and return its result.

A flow runs as a child flow run, with this flow as its parent. The run starts when `invoke` is called. Await the result before the next `ctx` call: a `ctx` call made first, or a flow that returns first, fails the run.

If the run is still going, the attempt may suspend here, and the flow replays from the start once the run finishes. A replay returns or raises what the first run did, and doesn't start the run again.

`Args` — *args: Positional inputs for the task or flow. Keyword inputs aren't supported.

**`FlowContext.step`**

Run a plain function as an inline step, inside this process, and return its result once it finishes.

Pass the function's arguments positionally, then any options as keywords. The function can be sync or async. It gets no context and can't make `ctx` calls. It runs on a thread of the attempt's own, not on the flow's event loop. An async function runs there on an event loop shared by the attempt's async steps, so a loop-bound client can be reused across them. Any task it starts but doesn't await is cancelled when it returns.

`fn` — The function to run. *args: Positional inputs for the function.

`retry` — Retries in-process. Defaults to a single attempt.

**`FlowContext.sleep`**

Sleep for the duration, as a step, and return once the sleep is over.

If the sleep is still running, the attempt may suspend here, and the flow replays from the start once the sleep is over. The wake time is fixed when the sleep starts, so a replay doesn't restart it.

`Args` — rounded up to whole milliseconds, or a whole number and one unit (ms, s, m, h or d), such as `"30s"`, `"90m"` or `"2d"`.

**`FlowContext.wait_for_signal`**

Waits for a signal sent to this workflow run, and returns its payload.

**`WorkflowTaskContext`**

The TaskContext handed to tasks by the workflow runtime.

## Python · Durable context / Python · Sandbox · API

### Python · Durable context

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/durable_context.py`

**`StepContext`**

One step of a flow attempt, keyed by the order it started.

**`DurableFlowContext`**

The FlowContext handed to flows by the workflow runtime.

**`DurableFlowContext.run_failure`**

What stopped the attempt, or None if nothing did.

**`DurableFlowContext.start_step`**

Number a step as it starts and hold the one-call-at-a-time slot until it finishes. ctx calls run one at a time, so the numbering follows the order the flow calls them. Yields the step, at the attempt a replay picks up from, with its record if it has one. Fails the run first if the call can't start a step: see _guard_step. With release False, a step that starts without error keeps the slot, and the caller releases it once the step settles.

### Python · Step future

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/step_future.py`

**`StepFutureOutcome`**

A finished step's value, or the error step history recorded for it.

**`StepFuture`**

A step a flow started, which may still be running.

Internal to ctx. Flows never see it.

**`StepFuture.done`**

Whether the step has finished, without waiting.

### Python · Render

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/render.py`

**`Render`**

Unified REST API client for all Render services.

This is the primary entry point for interacting with Render's APIs from synchronous code (Flask, Django, scripts, etc.).

For async/await support, use the `RenderAsync` class instead.

Initialize the Render SDK.

`token` — API token. If not provided, uses RENDER_API_KEY env var.

`base_url` — API base URL (rarely needed).

`owner_id` — Default owner ID for object storage. If not provided, uses RENDER_WORKSPACE_ID env var.

`region` — Default region for object storage. If not provided, uses RENDER_REGION env var.

**`Render.client`**

Access to the underlying API client.

Use this for fine-grained control or advanced use cases.

**`Render.workflows`**

REST API for workflow operations (run tasks, get status).

**`Render.sandboxes`**

API for creating and managing sandboxes.

**`Render.shared_filesystems`**

API for managing the workspace's shared filesystems.

Shared filesystems are currently in alpha and the API is subject to change.

**`Render.experimental`**

Experimental APIs including object storage.

### Python · Retry

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/retry.py`

**`retry_with_backoff`**

Retry a function until it returns a non-None value, up to max_retries times after its first attempt. Returns the last attempt's result, which is None only if every attempt returned None.

### Python · Sandbox · API

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/sandbox/api.py`

**`SandboxApi`**

Typed wrapper over the generated sandbox endpoints.

**`SandboxApi.download_file`**

Copy remote_path out of the sandbox and return the local path written.

A directory arrives as an x-tar archive and is extracted under local_path; anything else is written as a single file.

## Python · Files / Python · Executor

### Python · Files

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/sandbox/files.py`

**`arun_blocking`**

Run a blocking filesystem call off the event loop.

**`run_blocking`**

Run a blocking filesystem call. The sync client owns its own thread.

**`normalize_remote_path`**

Clean a remote path the way the sandbox API requires.

**`media_type`**

The media type of a Content-Type header, lowercased, parameters dropped.

**`disposition_filename`**

The filename a Content-Disposition header suggests, or "" if it has none.

**`base_name`**

Reduce an untrusted name to a single path component, or "" if nothing usable is left.

**`check_content_encoding`**

Refuse a body that arrives under a coding httpx2 has not already undone.

httpx2 sets its own Accept-Encoding, transparently decodes a gzip response, and leaves the header in place, so gzip here means the body is already plain. Content-Type: application/gzip is a payload type, not an encoding, and is deliberately not handled here.

**`resolve_file_dest`**

Where a single downloaded file lands.

Writing into local_path when it is an existing directory mirrors cp and scp; the name comes from the sandbox, so it is reduced to one path component.

**`parent_dir`**

The directory holding path, as somewhere to put a temp sibling.

**`prepare_extract_dir`**

Create the extraction destination and return where its spool file goes.

**`PartialDownload`**

A temp file holding a download in flight.

Everything the sandbox sends lands here first: a single file is renamed over its destination once complete, and an archive is extracted from here. An interrupted transfer leaves only the temp file, never a truncated file looking complete at the destination. The name is unique, so an unrelated file that happens to share the prefix survives, as does a second download running against the same destination.

**`PartialDownload.commit`**

Move the completed download to dest, replacing what is there.

**`PartialDownload.extract`**

Extract the completed download as a tar archive under dest.

**`extract_tar`**

Extract a downloaded archive under dest.

The archive comes from the (untrusted) sandbox, so every path is resolved against dest before anything is created: an entry naming its way out is refused, and so is one routed through a symlink that leaves dest. A symlink pointing outside dest still gets created, matching what tar does and what the trees people download contain, but nothing can be written through it.

### Python · Process

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/sandbox/process.py`

**`SandboxProcess`**

A command running in a sandbox, started with `sandboxes.spawn`.

Write to its stdin with send_stdin and close_stdin, signal it with kill, and get how it ended with wait. close, or leaving the `async with` block, kills the process if it is still running, then closes the connection.

If the connection drops instead, the process keeps running: its later output is lost and its stdin closes after one minute. There is no way to reattach to it. To stop it, call the sandbox's stop execution endpoint with its id.

The output callbacks must be synchronous. They run on the task that reads the connection, so a slow one holds up the rest of the output. An awaitable callback result raises TypeError from wait.

**`SandboxProcess.id`**

The execution ID, like `exe-...`.

Empty when the command ended before it started, such as when the sandbox was stopping.

**`SandboxProcess.send_stdin`**

Write data to the process's stdin. A str is encoded as UTF-8.

Returns once the data is handed to the connection, so a process that isn't reading stdin slows the caller down instead of growing a buffer. Raises SandboxExecError if stdin is closed or the session has ended.

**`SandboxProcess.close_stdin`**

Close the process's stdin, so it reads end of file.

Safe to call more than once, and after the process has ended.

**`SandboxProcess.kill`**

Send signal to the process's group, as a terminal sends Ctrl-C.

signal is one of SIGHUP, SIGINT, SIGQUIT, SIGKILL, SIGTERM, SIGUSR1 or SIGUSR2; anything else raises ValueError. The signal doesn't wait behind a stdin write that is still in progress. Does nothing once the process has ended. Call wait to see how it ended.

**`SandboxProcess.wait`**

Wait for the process to end and return how it ended.

A non-zero exit code is a result, not an exception. Raises SandboxExecStreamError if the sandbox reports an error instead of an exit, SandboxExecError if the connection ends without either, and the exception an output callback raised, if one did. Cancelling wait leaves the process running.

**`SandboxProcess.close`**

Kill the process if it is still running, then close the connection.

Once the process has ended, this only closes the connection, and wait still returns its result. If the connection has already dropped, the process can't be reached and keeps running; see the class docstring.

### Python · Sandbox · Types

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/sandbox/types.py`

**`SandboxFileStat`**

Metadata for a sandbox path, without following its final symlink.

mode contains Unix permission and file-type bits. size is in bytes and modified_at has whole-second precision. type is file, directory, symlink, or other.

**`EgressRule`**

A destination a sandbox under an `allow-list` network policy may reach.

Matching on domain is exact: `foo.local` does not cover `api.foo.local`, which needs its own rule or `*.foo.local`. A wildcard is only allowed as the leftmost label.

**`NetworkPolicy`**

How a sandbox's outbound traffic is handled.

type is `allow-all`, `deny-all`, or `allow-list`. rules lists the destinations an `allow-list` policy admits and is empty otherwise.

**`ExposedPort`**

A sandbox port that is reachable from the internet, and its public URL.

**`SharedFilesystemMount`**

A workspace shared filesystem mounted in a sandbox.

The first sandbox to use a name creates the filesystem. Later sandboxes in the workspace can use the same name to share it. Set mount_path to an absolute path in the sandbox, such as `/data`. Set `read_only=True` to prevent this sandbox from writing to the filesystem.

**`Sandbox`**

A sandbox as returned by create, from_id, and list.

**`SandboxWaitOptions`**

How create(wait=...) and snapshots.create(wait=...) wait for the result.

timeout_seconds bounds the whole wait, including status checks. None uses the default: 60 seconds for a sandbox, 5 minutes for a snapshot. interval_seconds is the first delay between checks. It doubles after each check, up to 2 seconds or interval_seconds, whichever is longer. A sandbox wait keeps it fixed for the first 2 seconds before doubling.

**`SandboxList`**

A page of sandboxes with an optional pagination cursor.

**`SandboxGroup`**

A sandbox group as returned by list_groups.

**`SandboxGroupList`**

A page of sandbox groups with an optional pagination cursor.

**`Snapshot`**

A snapshot of a sandbox, as returned by snapshots.create, from_id, and list.

expires_at is when the snapshot can no longer be restored. Each restore moves it forward. ttl_seconds is how long the snapshot lives after its last use. 0 means the snapshot never expires. It is None when the API sends none, for a snapshot that was created before snapshots had a TTL.

**`SnapshotList`**

A page of snapshots with an optional pagination cursor.

**`ImageSource`**

repository is the registry host and namespace, like `docker.io/library`, image the name within it, like `python`, and reference the tag or digest the image was imported at, like `3.13`.

**`Image`**

A sandbox image, as returned by images.import_, from_id and wait_until_ready.

status is `pending`, `running`, `succeeded` or `failed`. Sandboxes can start from the image once it has `succeeded`.

**`ImageList`**

A page of images with an optional pagination cursor.

**`RegistryCredentials`**

Credentials for pulling an image from a private registry.

The API uses them for that import only and does not store them.

**`CredentialInjection`**

How a credential is added to a sandbox request that matches it.

**`CredentialVersion`**

One saved configuration of a credential.

fingerprint covers the routing, injection and secret value, so two versions in the same sandbox group with the same fingerprint are equivalent. restored_from_version_id is set when restore created this version.

**`Credential`**

A credential that Render adds to matching requests from a group's sandboxes.

Sandboxes never see the secret value, and the API never returns it. domain is the exact hostname the credential applies to. methods and paths narrow which requests match; an empty list matches any. In paths, `*` matches one path segment and `` one or more.

**`SandboxExecOutput`**

A chunk of stdout or stderr from an exec stream.

**`SandboxExecExit`**

The terminal exit event of an exec stream.

**`SandboxProcessResult`**

How a process started with spawn ended, and everything it wrote.

exit_code is -1 when a signal ended the process, and signal then names it, such as `SIGTERM`. It is also -1, with no signal, when the sandbox stopped the command before it started. stdout and stderr hold all of the process's output, decoded as UTF-8 with invalid bytes replaced.

### Python · Sandbox · Client

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/sandbox/client.py`

**`SandboxClient`**

High-level client for creating and operating Render sandboxes.

**`SandboxClient.create`**

Creates a sandbox and returns its initial state.

All parameters are optional. Unspecified fields fall back to the workspace defaults enforced by the API (plan 1c-2g, 24-hour lifetime, 15-minute idle timeout, workspace default region and network policy). Set timeout_seconds to 0 to disable the lifetime limit. Set idle_timeout_seconds to 0 to disable automatic idle suspension. sandbox_group_id defaults to the workspace's default group. The group determines placement; region is accepted for compatibility and ignored.

name is a label for the sandbox, like `my-agent`. Names aren't unique, so use the sandbox ID to address it. At most 64 characters, and it can't start with `sbx-`.

network_policy is a NetworkPolicy, or a policy type string as a shorthand for one without rules. To restrict outbound traffic to specific destinations, pass NetworkPolicy(type="allow-list", rules=[EgressRule(domain=...)]).

snapshot_id starts the sandbox from that snapshot; snapshot_name starts it from the available snapshot that name currently resolves to in the sandbox group. The two parameters are mutually exclusive. For a runtime snapshot, plan must match the snapshot's plan.

image starts the sandbox from an image imported with images.import_ instead of the base image. An image ID (`sbb-` and 20 characters, like `sbb-cph1rs3idesc73a2b2mg`) pins that version; any other value is a name and uses the newest succeeded version with that name in the sandbox group. image is mutually exclusive with the snapshot parameters. build_id and build_name are deprecated aliases for image.

expose_ports lists the ports to make reachable from the internet when the sandbox starts, at most 10. Each port gets a public URL, which the returned sandbox lists in exposed_ports. Use ports to change them later.

shared_filesystems mounts workspace shared filesystems by name, like `[SharedFilesystemMount(name="data", mount_path="/data")]`. The first sandbox to use a name creates the filesystem, and later sandboxes in the workspace that use the same name share it. Set `read_only=True` on a mount to prevent writes from this sandbox. Shared filesystems are currently in alpha and the API is subject to change.

wait returns the sandbox only once it is running, as wait_until_running does. True uses the default wait; a SandboxWaitOptions sets its timeout and interval. The wait starts after the create request returns.

To bound the wait, set SandboxWaitOptions(timeout_seconds=...). Don't wrap create(wait=...) in asyncio.wait_for: its timeout cancels the task, and a cancelled create loses the new sandbox's ID.

**`SandboxClient.wait_until_running`**

Waits until the sandbox is running, so it can run commands, and returns it.

Checks the status every interval_seconds for the first 2 seconds, then doubles the delay after each check, up to 2 seconds or interval_seconds, whichever is longer. timeout_seconds bounds the whole wait, including status checks. Neither SandboxNotRunningError nor SandboxWaitTimeoutError terminates the sandbox.

**`SandboxClient.from_id`**

Reconnects to an existing sandbox by ID.

**`SandboxClient.list`**

Lists the sandboxes in a workspace.

status filters by sandbox status, one or a sequence of them (each one of creating, running, suspended, resuming, errored, terminated). limit is capped at 100 by the API. name returns only sandboxes with exactly that name; names aren't unique, so it can match several.

**`SandboxClient.list_groups`**

Lists the sandbox groups a workspace owns.

Omit cursor and limit to return all groups. When paging, continue until the page is empty. next_cursor carries the last entry's cursor, or None when the page is empty.

**`SandboxClient.create_group`**

Creates a sandbox group within the workspace's group count limit.

Creating a group in a protected environment requires an admin.

`owner_id` — The workspace. Defaults to the client's workspace.

`region` — The region. Defaults to Oregon.

`environment_id` — The environment, or None for no environment.

**`SandboxClient.get_group`**

Retrieves a sandbox group by ID.

**`SandboxClient.update_group`**

Sets the group's concurrency limit and returns the group.

The returned limit is the effective one, after Render's cap.

**`SandboxClient.set_default_group`**

Makes a group the workspace's default.

Setting the current default returns it unchanged.

**`SandboxClient.set_group_environment`**

A group belongs to at most one environment, so setting a new one replaces the old one. Changing the environment of a group in a protected environment, or setting a protected environment, requires an admin.

`environment_id` — The environment, or None to clear it.

**`SandboxClient.terminate`**

Terminates a sandbox. Succeeds if the sandbox is already terminated.

**`SandboxClient.suspend`**

Starts suspending a running sandbox.

Returns once the suspension starts, and also if the sandbox is already suspending or suspended. Retrieve the sandbox with from_id() until its status is suspended. Open commands and connections end. The next connection resumes the sandbox.

**`SandboxClient.copy_to`**

Copies a local file or directory into the sandbox at remote_path.

A relative remote_path resolves under the sandbox's home directory and an absolute one addresses the filesystem, as scp does. The path is normalized before it is sent, so a trailing slash or a redundant separator is accepted rather than rejected by the sandbox.

A file is uploaded as raw bytes. A directory is streamed as an archive that the sandbox extracts at remote_path: names are relative to local_path, symlinks are stored rather than followed, and sockets, fifos and other special files are skipped.

**`SandboxClient.stat`**

Returns metadata without following the final symlink, including broken links.

Runs GNU stat through exec. Relative paths resolve in exec's initial working directory. Trailing slashes are ignored so they do not cause the final symlink to be followed.

**`SandboxClient.listdir`**

Lists immediate entry names, including hidden entries, in unspecified order.

Runs GNU find through exec. The path must name a directory; a symlink to a directory is followed. Relative paths resolve in exec's initial working directory. Names containing newlines are preserved.

**`SandboxClient.rename`**

Moves a path to the exact destination, replacing a compatible existing path.

Runs GNU mv -T through exec. An existing destination directory is not treated as a container. Parent directories must exist. Relative paths resolve in exec's initial working directory. Cross-filesystem moves may copy then remove the source and are not atomic.

**`SandboxClient.rm`**

Removes a file, or a directory and its contents when recursive is True.

Runs rm through exec and waits for it to finish. Paths are literal, with relative paths resolved in exec's initial working directory. Missing paths fail. Directories require recursive=True. Removal is not atomic: an error can leave a directory partially removed.

**`SandboxClient.exec`**

Runs a command in a sandbox and streams its output.

command is passed to `bash -c` in the sandbox. Yields SandboxExecOutput chunks as they arrive and a final SandboxExecExit. A non-zero exit code is reported via SandboxExecExit, not an exception.

**`SandboxClient.spawn`**

Start a command in a sandbox and return a handle to write its stdin.

async with await client.sandboxes.spawn(sandbox_id, "cat") as proc: await proc.send_stdin("hello\n") await proc.close_stdin() result = await proc.wait()

on_stdout and on_stderr must be synchronous callbacks. They receive the raw bytes of each chunk as it arrives. The callbacks run on the task that reads the connection, so a slow callback holds up the rest of the output. Async callbacks raise TypeError before the command starts. If a callback returns an awaitable, wait raises TypeError.

Closing the handle, or leaving its `async with` block, kills the process if it is still running. If the connection drops instead, the process keeps running and its stdin closes after one minute; stop it with the sandbox's stop execution endpoint and the handle's id. Raises SandboxSessionUnsupportedError if the sandbox booted before sandboxes supported spawn; create a new sandbox to use it.

**`SandboxClient.copy_from`**

Copies a file or directory out of a sandbox and returns the path written.

A directory is extracted under local_path. A file is written to local_path, or into it under the name the sandbox suggests when local_path is an existing directory. remote_path is cleaned before it is sent, since the API rejects a path carrying ".", ".." or redundant separators. Directory extraction is not atomic and may leave partial contents after a failure.

**`SnapshotClient`**

Snapshots of sandboxes, accessed via `SandboxClient.snapshots`.

**`SnapshotClient.create`**

Captures a snapshot of a running sandbox.

kind is filesystem (the writable filesystem) or runtime (also memory and CPU state). name is case sensitive and can be reused within a sandbox group. ttl_seconds is the number of seconds the snapshot lives after its last use; each sandbox you create from it starts the time again. Set ttl_seconds to 0 to keep the snapshot until you delete it. Omit it for Render's default snapshot lifetime. The snapshot is returned in status creating; call wait_until_available to wait for it.

wait returns the snapshot only once it is available, as wait_until_available does. True uses the default wait; a SandboxWaitOptions sets its timeout and interval.

To bound the wait, set SandboxWaitOptions(timeout_seconds=...). Don't wrap create(wait=...) in asyncio.wait_for: its timeout cancels the task, and a cancelled create loses the new snapshot's IDs.

**`SnapshotClient.from_id`**

Retrieves a snapshot by ID.

**`SnapshotClient.wait_until_available`**

Waits until the snapshot is available, so sandboxes can start from it.

Checks the status every interval_seconds, doubling the delay after each check up to 2 seconds. timeout_seconds bounds the whole wait, including status checks.

**`SnapshotClient.list`**

Lists the snapshots in a sandbox group, newest first.

Deleted and expired snapshots are omitted. status filters by snapshot status, one or a sequence of them (each one of creating, available, failed). limit is capped at 100 by the API.

**`ImageClient`**

Images that sandboxes start from, accessed via `SandboxClient.images`.

**`ImageClient.import_`**

Starts importing an OCI image so sandboxes can start from it.

source is an image by tag or digest, like `ghcr.io/acme/agent-runtime:v1`. It must be linux/amd64. name identifies the image and is reused across its versions, so a sandbox created with image=name starts from the newest one that succeeded. registry_credentials pulls source from a private registry, as a RegistryCredentials or a mapping with username and password keys.

The image is returned before the import finishes; call wait_until_ready to wait for it. Importing a name and digest the group already has, or is importing, returns that image instead of starting another.

**`ImageClient.from_id`**

Retrieves an image by ID.

**`ImageClient.list`**

Lists the images in a sandbox group, newest first.

Each version of a name is its own image. name returns only versions of that image. status filters by import status, one or a sequence of them (each one of pending, running, succeeded, failed). limit is capped at 100 by the API. sandboxes.create(image=name) uses the newest succeeded image with that name.

**`ImageClient.wait_until_ready`**

Waits until the image has succeeded, so sandboxes can start from it.

**`PortClient`**

Ports of a sandbox that are reachable from the internet, accessed via `SandboxClient.ports`.

**`PortClient.expose`**

Makes a port of the sandbox reachable from the internet and returns its public URL. The URL serves HTTP and WebSocket traffic to whatever listens on the port. Exposing a port that is already exposed returns it without a change.

**`PortClient.hide`**

Removes the public URL of a port and closes its open connections. The process that listens on the port continues to run. Hiding a port that is not exposed succeeds.

**`PortClient.get`**

Returns an exposed port and its public URL.

**`PortClient.list`**

Lists the exposed ports of a sandbox and their public URLs. Returns an empty list if the sandbox exposes none.

**`CredentialClient`**

Credentials that Render adds to requests from a sandbox group's sandboxes, accessed via `SandboxClient.credentials`.

When a request from a sandbox matches a credential's domain, methods and paths, Render adds the secret value to it, so code in the sandbox never sees the secret. The API never returns secret values.

Creating, deleting and restoring a credential, and changing its domain or value, need an admin of the workspace.

**`CredentialClient.create`**

Creates a credential in a sandbox group.

credential_id is a URL-safe name, case sensitive and unique within the group. domain is the exact public hostname it applies to, like `api.openai.com`. value is the secret, at most 5 KiB. injection says how the secret is added to a matching request. methods, like `["POST"]`, and paths, like `["/v1/"]`, narrow which requests match; omit them to match any. enabled defaults to True.

A group holds at most 25 credentials.

**`CredentialClient.from_id`**

Retrieves a credential by ID.

**`CredentialClient.list`**

Lists every credential in a sandbox group, sorted by ID.

**`CredentialClient.update`**

Arguments left as None keep their current value. An empty methods or paths list clears that filter, so the credential matches any method or path. Changing domain or value needs an admin. Passing value always creates a new version, even when the value is unchanged.

**`CredentialClient.list_versions`**

Lists the versions of a credential, newest first.

The API keeps the current configuration and the three most recently active earlier ones, with every version that used them.

**`CredentialClient.restore`**

Makes an earlier version's configuration and value current again.

Creates a new version whose restored_from_version_id is version_id.

### Python · Executor

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/executor.py`

**`TaskExecutor`**

Executes tasks received from the SDK server.

**`TaskExecutor.execute`**

Execute a task by name with the given input.

Raises FlowSuspended, without sending a callback, when renderd suspends a flow attempt.

## Python · Runner / Python · Public API · Client

### Python · Runner

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/runner.py`

**`run_async`**

Run a single task execution asynchronously.

It gets the input from the server, executes the task, and sends the result back.

**`run`**

Run a single task execution (sync wrapper).

**`register_async`**

Register all tasks with the server asynchronously.

**`register`**

Register all tasks with the server (sync wrapper).

**`start`**

Start the task runner based on environment configuration.

It reads the RENDER_SDK_MODE and RENDER_SDK_SOCKET_PATH environment variables to determine whether to run tasks or register them.

### Python · Task · Workflows

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/workflows/_models/task.py`

**`DeterminismKind`**

How a replayed step differs from the step recorded in history.

**`DeterminismKind.description`**

What changed, as a DeterminismError message puts it.

**`DeterminismDetails`**

Where and how a flow replay diverged from its recorded history.

**`TaskErrorReason`**

Why a task failed, when it's more than an ordinary task error.

### Python · Shared filesystem · Client

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/shared_filesystem/client.py`

**`SharedFilesystemClient`**

High-level client for managing Render shared filesystems.

Shared filesystems can be created explicitly through this client, or they are created automatically by name the first time a sandbox mounts one (see the shared_filesystems parameter of SandboxClient.create).

**`SharedFilesystemClient.list`**

Lists the shared filesystems in the workspace.

owner_id defaults to the client's workspace.

**`SharedFilesystemClient.create`**

Creates a shared filesystem with the given name in the workspace.

This call is idempotent, so subsequent creates with the same name will return the existing filesystem with that name.

### Python · Public API · Client

[Source · render 1.17.0](https://pypi.org/project/render/1.17.0/)

Module file · `render/public_api/client.py`

**`Client`**

A class for keeping track of data related to the API

`base_url`: The base URL for the API, all requests are made to a relative path to this URL

`cookies`: A dictionary of cookies to be sent with every request

`headers`: A dictionary of headers to be sent with every request

`timeout`: The maximum amount of a time a request can take. API functions will raise httpx2.TimeoutException if this is exceeded.

`verify_ssl`: Whether or not to verify the SSL certificate of the API server. This should be True in production, but can be set to False for testing purposes.

`follow_redirects`: Whether or not to follow redirects. Default value is False.

`httpx_args`: A dictionary of additional arguments to be passed to the `httpx2.Client` and `httpx2.AsyncClient` constructor.

`Attributes` — status code that was not documented in the source OpenAPI document. Can also be provided as a keyword argument to the constructor.

**`Client.with_headers`**

Get a new client matching this one with additional headers

**`Client.with_cookies`**

Get a new client matching this one with additional cookies

**`Client.with_timeout`**

Get a new client matching this one with a new timeout configuration

**`Client.set_httpx_client`**

Manually set the underlying httpx2.Client

This will override any other settings on the client, including cookies, headers, and timeout.

**`Client.get_httpx_client`**

Get the underlying httpx2.Client, constructing a new one if not previously set

**`Client.set_async_httpx_client`**

Manually set the underlying httpx2.AsyncClient

**`Client.get_async_httpx_client`**

Get the underlying httpx2.AsyncClient, constructing a new one if not previously set

**`AuthenticatedClient`**

A Client which has been authenticated for use on secured endpoints

`token` — The token to use for authentication

`prefix` — The prefix to use for the Authorization header

`auth_header_name` — The name of the Authorization header

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- render-oss/terraform-provider-render contributors — Apache 2.0
- pulumi-render 0.6.0 contributors — Apache 2.0
- render 1.17.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
