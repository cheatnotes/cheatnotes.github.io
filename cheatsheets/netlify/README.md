# Netlify Cheat Sheet

Serve a static site, configure a redirect and verify a custom header with Netlify Dev.

## Netlify commands

Use the netlify-cli package installed in your checkout. Its executable is netlify. Replace SITE_ID with the project UUID and confirm the linked site before publishing. Ignore .netlify and any secret files in version control.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://cli.netlify.com/commands/env/) · 31 commands

### Login and linking

**Check** · Check the project-local CLI release.

```bash
npx netlify --version
```

**Change** · Authorize CLI access in your browser.

```bash
npx netlify login
```

**Check** · Check account identity, team and linked site.

```bash
npx netlify status
```

**Check** · Locate site names and IDs for the active account.

```bash
npx netlify sites:list
```

**Change** · Connect the current directory to one existing project without creating a new site.

```bash
npx netlify link --id "$SITE_ID"
```

**Change** · Configure continuous deployment for a trusted repository. Review repository permissions and build settings.

```bash
npx netlify init
```

**Check** · Discover supported API operation names before scripting.

```bash
npx netlify api --list
```

**Check** · Read project configuration as JSON in a secure terminal.

```bash
npx netlify api getSite --data "{\"site_id\":\"$SITE_ID\"}"
```

### Build and functions

**Change** · Run the development proxy with project redirects, functions and environment settings.

```bash
npx netlify dev
```

**Change** · Choose an alternate proxy port to avoid a local conflict.

```bash
npx netlify dev --port 8889
```

**Check** · Inspect status and redirect headers on the alternate port.

```bash
curl -i http://127.0.0.1:8889/
```

**Change** · Inspect the proposed local build stages before running project commands.

```bash
npx netlify build --dry
```

**Change** · Reproduce preview-specific build settings with local dependencies.

```bash
npx netlify build --context deploy-preview
```

**Change** · Build using production context locally. Treat available variables as sensitive.

```bash
npx netlify build --context production
```

**Check** · Inspect functions detected locally in the project directory.

```bash
npx netlify functions:list
```

**Change** · Scaffold a new function interactively and review generated dependencies.

```bash
npx netlify functions:create
```

**Change** · Start a standalone local functions server for testing.

```bash
npx netlify functions:serve
```

**Change** · Invoke a trusted local function with test JSON. Its downstream services may still be real.

```bash
npx netlify functions:invoke hello --payload '{"name":"lab"}'
```

### Deployments and settings

**Change** · Upload a draft deployment and record its review URL.

```bash
npx netlify deploy --dir=dist
```

**Change** · Create or update a predictable preview alias for team checks.

```bash
npx netlify deploy --dir=dist --alias=lab-review
```

**Change** · Run the configured build before uploading a draft.

```bash
npx netlify deploy --build
```

**Change** · Publish a reviewed output directory to the live site.

```bash
npx netlify deploy --prod --dir=dist
```

**Check** · Compare deploy IDs and states when investigating a regression.

```bash
npx netlify api listSiteDeploys --data "{\"site_id\":\"$SITE_ID\"}"
```

**Check** · Review preview variables privately. Avoid recording the terminal.

```bash
npx netlify env:list --context deploy-preview
```

**Change** · Set a nonsecret preview value without editing the production context.

```bash
npx netlify env:set APP_MODE demo --context deploy-preview
```

**Check** · Verify only the intended nonsecret value.

```bash
npx netlify env:get APP_MODE --context deploy-preview
```

**Remove** · Remove the test override and check fallback behavior on the next build.

```bash
npx netlify env:unset APP_MODE --context deploy-preview
```

**Check** · Open the linked project's dashboard for release history and rollback controls.

```bash
npx netlify open:admin
```

**Check** · Open the published site for a manual smoke test.

```bash
npx netlify open:site
```

**Change** · Remove the local project association while leaving hosted resources intact.

```bash
npx netlify unlink
```

**Change** · End local CLI access after the session.

```bash
npx netlify logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `publish` | Directory exposed to visitors |
| `from` | Incoming path |
| `to` | Destination |
| `status` | Redirect or rewrite behavior |

## Before you start

Use Node.js and Netlify CLI. Start from the directory containing netlify.toml. The examples stay local.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `netlify.toml`

```toml
[build]
  publish = "public"

[[redirects]]
  from = "/start"
  to = "/guide.html"
  status = 302

[[headers]]
  for = "/guide.html"
  [headers.values]
    X-Guide = "cloud"
```

### `public/guide.html`

```html
<!doctype html>
<title>Cloud notes</title>
<h1>Local guide</h1>
```

## Start the preview

```bash
npx netlify-cli dev --offline --port 8888
```

The public directory holds the content. The configuration stays one level above it.

## Inspect both HTTP responses

```bash
curl -I http://localhost:8888/start
curl -iL http://localhost:8888/start
```

The first call shows a temporary redirect. The second follows it to the guide. Check the destination response for the X-Guide header.

## Troubleshooting

**Redirect ignored** — Check for an existing file at the source path and review rule order.

**Header missing** — Inspect the destination URL directly. A redirect and its final response have separate headers.

## Further reading

[Netlify documentation](https://docs.netlify.com/cli/get-started/)


## Practice lab

### A deep link works only after client navigation

Request the exact nested URL in a fresh session. Compare the first HTTP response with the final rendered page. Check publish directory and fallback ordering, then request a missing JSON asset to ensure the fallback does not silently serve HTML.

## Netlify reference

The CLI entries cover project operations. The build reference describes the configuration and packaging stages that run before deployment.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Agents · Blobs · Clone

### Agents

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/agents.md)

Manage Netlify AI agent tasks The `agents` command will help you run AI agents on your Netlify sites to automate development tasks

Agent tasks execute remotely on Netlify infrastructure, not locally. Use agents:logs, agents:answer, agents:follow-up and agents:diff to work with a run from here.

```bash
netlify agents
```

`debug` (*boolean*) - Print debugging information

Answer the questions an agent is waiting on Without answers, prompts for them interactively; in a non-interactive shell it prints the questions and exits 4. For a multi-select question, pass a JSON array such as '["A","B"]'.

```bash
netlify agents:answer
```

answers - one answer per question, in order ("-" skips a question)

`instruction` (*string*) - guidance for the agent when skipping

`json` (*boolean*) - output result as JSON

`project` (*string*) - project ID or name (if not in a linked directory)

`session` (*string*) - session ID (defaults to the latest session)

`skip` (*boolean*) - skip the questions and let the agent decide

`wait` (*boolean*) - follow the agent until it stops again

Create and run a new agent task on your site

```bash
netlify agents:create
```

prompt - the prompt for the agent to execute

`model` (*string*) - model to use for the agent

```bash
netlify agents:create
netlify agents:create "Fix the login bug"
netlify agents:create --prompt "Add dark mode" --agent claude
netlify agents:create -p "Update README" -a codex -b feature-branch
netlify agents:create "Add tests" --project my-site-name
```

Print the changes an agent run made as a patch Prints the whole run's changes, or one session's with --session. Output is a plain patch when piped, so it can go straight to git apply. Run git apply from the repository root: in a subdirectory it skips files outside that directory.

```bash
netlify agents:diff
```

`session` (*string*) - only the changes made in this session

```bash
netlify agents:diff 60c7c3b3e7b4a0001f5e4b3a
netlify agents:diff 60c7c3b3e7b4a0001f5e4b3a --session 60c7c3b3e7b4a0001f5e4b3b
netlify agents:diff 60c7c3b3e7b4a0001f5e4b3a | git apply --3way --allow-empty
```

Send an agent run more work Starts a new session on the run with the same agent and model as the last one, unless overridden.

```bash
netlify agents:follow-up
```

prompt - what the agent should do next

`ask` (*boolean*) - ask a question without letting the agent change files

`full` (*boolean*) - with --wait, show complete command output

`wait` (*boolean*) - follow the agent until it stops

List agent tasks for the current site

`status` (*string*) - filter by status (new, running, done, error, cancelled)

Show what the agent did, command by command Prints the activity log of the run's latest session (or --session). With --follow, streams new steps until the agent stops. Exits 0 when the agent finished, 4 when it is waiting for an answer, and 1 when it failed or was stopped.

`follow` (*boolean*) - keep streaming until the agent stops

`full` (*boolean*) - show complete command output instead of the first lines

`json` (*boolean*) - output as JSON (newline-delimited when following)

Continue an agent run’s conversation with your local agent Saves the run’s conversation where its agent’s CLI (Claude Code, Codex, Antigravity, OpenCode or Muse Code) looks for sessions, then opens it. With --json or in a non-interactive shell, prints the command that resumes it instead. Use agents:diff for the code.

`force` (*boolean*) - replace a local copy of this conversation that differs from the run

`output` (*string*) - save the agent’s raw session files to this directory instead

`session` (*string*) - the conversation as it was after this session

`stdout` (*boolean*) - print the agent’s own transcript (JSON lines) instead of saving it

Show details of a specific agent task

id - agent task ID to show

Stop a running agent task

id - agent task ID to stop

### Blobs

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/blobs.md)

Manage objects in Netlify Blobs

```bash
netlify blobs
```

Deletes an object with a given key, if it exists, from a Netlify Blobs store

```bash
netlify blobs:delete
```

store - Name of the store

`force` (*boolean*) - Bypasses prompts & Force the command to run.

`region` (*string*) - The region where the store data is held, such as 'eu-central-1'; when omitted, the default region is used

Reads an object with a given key from a Netlify Blobs store and, if it exists, prints the content to the terminal or saves it to a file

```bash
netlify blobs:get
```

`output` (*string*) - Defines the filesystem path where the blob data should be persisted

Lists objects in a Netlify Blobs store

```bash
netlify blobs:list
```

`directories` (*boolean*) - Indicates that keys with the '/' character should be treated as directories, returning a list of sub-directories at a given level rather than all the keys inside them

`json` (*boolean*) - Output list contents as JSON

`prefix` (*string*) - A string for filtering down the entries; when specified, only the entries whose key starts with that prefix are returned

Writes to a Netlify Blobs store an object with the data provided in the command or the contents of a file defined by the 'input' parameter

```bash
netlify blobs:set
```

`input` (*string*) - Defines the filesystem path where the blob data should be read from

### Clone

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/clone.md)

Clone a repository and link it to a Netlify project

A GitHub/GitLab repository URL or shorthand (e.g., owner/repo)

A Netlify site name (e.g., my-site)

When cloning a Netlify site that has a connected repository, the repository will be cloned from the connected source (GitHub, GitLab, etc.).

If you specify a target directory, the repo will be cloned into that directory. By default, a directory will be created with the name of the repo or site.

```bash
netlify clone
```

repository - Repository URL, GitHub shorthand (owner/repo), Netlify site name, or Netlify site URL

targetDir - directory in which to clone the repository - will be created if it does not exist

`id` (*string*) - ID of existing Netlify project to link to (only for GitHub/GitLab repos)

`name` (*string*) - Name of existing Netlify project to link to (only for GitHub/GitLab repos)

## Database · Deploy · Dev

### Database

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/database.md)

Provision a production ready Postgres database with a single command

```bash
netlify database
```

#### database status

Check the status of the database, including applied and pending migrations

```bash
netlify database status
```

`branch` (*string*) - Netlify branch name to query; defaults to the local development database

`show-credentials` (*boolean*) - Include the full connection string (including username and password) in the output

```bash
netlify database status
netlify database status --show-credentials
netlify database status --json
netlify database status --branch my-feature-branch
```

#### database init

Interactive setup: install the package, scaffold a starter migration, and verify the database

```bash
netlify database init
```

`yes` (*boolean*) - Non-interactive mode. Accepts the defaults for every prompt.

```bash
netlify database init
netlify database init --yes
```

#### database connect

Connect to the database

```bash
netlify database connect
```

`json` (*boolean*) - Output query results as JSON. When used without --query, prints the connection details as JSON instead.

`query` (*string*) - Execute a single query and exit

```bash
netlify database connect
netlify database connect --query "SELECT * FROM users"
netlify database connect --json --query "SELECT * FROM users"
netlify database connect --json
```

#### database reset

Reset the local development database, removing all data and tables

```bash
netlify database reset
```

`force` (*boolean*) - Skip the confirmation prompt shown when the local database has to be deleted

#### database migrations apply

Apply database migrations to the local development database

`to` (*string*) - Target migration name or prefix to apply up to (applies all if omitted)

#### database migrations new

Create a new migration

`description` (*string*) - Purpose of the migration (used to generate the file name)

`scheme` (*timestamp | sequential*) - Numbering scheme for migration prefixes

#### database migrations pull

Pull migrations and overwrite local migration files

`branch` (*string*) - Pull migrations for a specific branch (defaults to 'production'; pass --branch with no value to use local git branch)

`force` (*boolean*) - Skip confirmation prompt

#### database migrations reset

Delete local migration files that have not been applied yet

`branch` (*string*) - Target a remote preview branch instead of the local development database

### Deploy

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/deploy.md)

Deploy your project to Netlify

Builds your project locally, or on Netlify with --remote, and deploys it to Netlify. Creates a draft deploy by default. Use --prod to deploy directly to your live site.

Build your project locally (unless --no-build or --remote is specified)

Upload static files, functions, and edge functions

Process redirects and headers from netlify.toml or _redirects/_headers files

Provide deploy and function logs URLs

For detailed configuration options, see the Netlify documentation.

```bash
netlify deploy
```

`alias` (*string*) - Specifies the alias for deployment, the string at the beginning of the deploy subdomain. Useful for creating predictable deployment URLs. Avoid setting an alias string to the same value as a deployed branch. `alias` doesn’t create a branch deploy and can’t be used in conjunction with the branch subdomain feature. Maximum 37 characters.

`allow-anonymous` (*boolean*) - If not logged in, deploy anonymously and create a claimable site instead of requiring authentication

`context` (*string*) - Specify a deploy context for environment variables read during the build ("production", "deploy-preview", "branch-deploy", "dev") or `branch:your-branch` where `your-branch` is the name of a branch (default: dev)

`created-via` (*string*) - Specify the source of the deploy (e.g., "cli", "drop")

`dir` (*string*) - Specify a folder to deploy

`env` (*string*) - Set an environment variable for this deploy only. Available to deployed Functions, Edge Functions and Server, not to builds. Can be specified multiple times.

`functions` (*string*) - Specify a functions folder to deploy

`json` (*boolean*) - Output deployment data as JSON

`message` (*string*) - A short message to include in the deploy log

`no-build` (*boolean*) - Do not run build command before deploying. Only use this if you have no need for a build or your project has already been built.

`open` (*boolean*) - Open project after deploy

`prod-if-unlocked` (*boolean*) - Deploy to production if unlocked, create a draft otherwise

`team` (*string*) - Specify team slug when creating a site. Only works with --create-site or --site-name flag.

`prod` (*boolean*) - Deploy to production

`remote` (*boolean*) - Build your project on Netlify instead of locally. Useful when building with native packages, on devices with limited resources or missing toolchains. Build logs stream in real time and are available on Netlify.

`secret-env` (*string*) - Set a secret environment variable for this deploy only. Available to deployed Functions, Edge Functions and Server, not to builds. The value is masked in the Netlify UI and API. Can be specified multiple times.

`site-name` (*string*) - Name for a new site. Implies --create-site if the site does not already exist.

`skip-functions-cache` (*boolean*) - Ignore any functions created as part of a previous `build` or `deploy` commands, forcing them to be bundled again as part of the deployment

`timeout` (*string*) - Timeout to wait for deployment to finish

`trigger` (*boolean*) - Trigger a new build of your project on Netlify without uploading local files

`yes` (*boolean*) - With --remote, confirm pushing your changes to a public repository, so non-interactive runs can deploy them

### Dev

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/dev.md)

Local dev server The dev command will run a local dev server with Netlify's proxy and redirect rules

```bash
netlify dev
```

`command` (*string*) - command to run

`context` (*string*) - Specify a deploy context for environment variables (”production”, ”deploy-preview”, ”branch-deploy”, ”dev”) or `branch:your-branch` where `your-branch` is the name of a branch (default: dev)

`dir` (*string*) - dir with static files

`edge-inspect` (*string*) - enable the V8 Inspector Protocol for Edge Functions, with an optional address in the host:port format

`edge-inspect-brk` (*string*) - enable the V8 Inspector Protocol for Edge Functions and pause execution on the first line of code, with an optional address in the host:port format

`framework` (*string*) - framework to use. Defaults to #auto which automatically detects a framework

`functions` (*string*) - specify a functions folder to serve

`functions-port` (*string*) - port of functions server

`geo` (*cache | mock | update*) - force geolocation data to be updated, use cached data from the last 24h if found, or use a mock location

`live` (*string*) - start a public live session; optionally, supply a subdomain to generate a custom URL

`no-open` (*boolean*) - disables the automatic opening of a browser window

`port` (*string*) - port of netlify dev

`skip-gitignore` (*boolean*) - skip adding.netlify to.gitignore file

`target-port` (*string*) - port of target app server

Runs a command within the netlify dev environment. For example, with environment variables from any installed add-ons

```bash
netlify dev:exec
```

## Env · Functions · Build · Changelog

### Env

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/env.md)

Control environment variables for the current project

```bash
netlify env
```

Clone environment variables from one project to another

```bash
netlify env:clone
```

`from` (*string*) - Project ID (From)

`to` (*string*) - Project ID (To)

```bash
netlify env:clone --to <to-project-id>
netlify env:clone --to <to-project-id> --from <from-project-id>
```

Get resolved value of specified environment variable (includes netlify.toml)

```bash
netlify env:get
```

name - Environment variable name

`context` (*string*) - Specify a deploy context for environment variables (”production”, ”deploy-preview”, ”branch-deploy”, ”dev”) or `branch:your-branch` where `your-branch` is the name of a branch

`json` (*boolean*) - Output environment variables as JSON

`site` (*string*) - A project name or ID to target

```bash
netlify env:get MY_VAR # get value for MY_VAR in dev context
netlify env:get MY_VAR --context production
netlify env:get MY_VAR --context branch:feat/make-it-pop # get value in the feat/make-it-pop branch context or branch-deploy context
netlify env:get MY_VAR --scope functions
```

fileName -.env file to import

`replace-existing` (*boolean*) - Replace all existing variables instead of merging them with the current ones

Lists resolved environment variables for project (includes netlify.toml)

```bash
netlify env:list
```

`context` (*string*) - Specify a deploy context for environment variables (”production”, ”deploy-preview”, ”branch-deploy”, ”dev”) or `branch:your-branch` where `your-branch` is the name of a branch (default: all contexts)

`plain` (*boolean*) - Output environment variables as plaintext

```bash
netlify env:list # list variables with values in the dev context and with any scope
netlify env:list --context production
netlify env:list --context branch:feat/make-it-pop # list variables with values in the feat/make-it-pop branch context or branch-deploy context
netlify env:list --scope functions
netlify env:list --plain
```

Set value of environment variable

```bash
netlify env:set
```

key - Environment variable key

`secret` (*boolean*) - Indicate whether the environment variable value can be read again.

Unset an environment variable which removes it from the UI

### Functions

[Source · netlify/cli](https://github.com/netlify/cli/blob/main/docs/commands/functions.md)

Manage netlify functions The `functions` command will help you manage the functions in this project

```bash
netlify functions
```

`src` (*string*) - Specify the source directory for the functions

Create a new function locally

```bash
netlify functions:create
```

name - name of your new function file inside your functions directory

`template` (*string*) - bundled template to use (skips the interactive template picker)

`url` (*string*) - pull template from URL

```bash
netlify functions:create
netlify functions:create hello-world
netlify functions:create --name hello-world
netlify functions:create --language typescript --template hello-world
```

Trigger a function while in netlify dev with simulated data, good for testing function calls including Netlify's Event Triggered Functions

```bash
netlify functions:invoke
```

name - function name to invoke

`functions` (*string*) - Specify a functions folder to parse, overriding netlify.toml

`identity` (*boolean*) - simulate Netlify Identity authentication JWT. pass --identity to affirm unauthenticated request

`name` (*string*) - function name to invoke

`no-identity` (*boolean*) - simulate Netlify Identity authentication JWT. pass --no-identity to affirm unauthenticated request

`payload` (*string*) - Supply POST payload in stringified json, or a path to a json file

`port` (*string*) - Port where netlify dev is accessible. e.g. 8888

`querystring` (*string*) - Querystring to add to your function invocation

```bash
netlify functions:invoke
netlify functions:invoke myfunction
netlify functions:invoke --name myfunction
netlify functions:invoke --name myfunction --identity
netlify functions:invoke --name myfunction --no-identity
netlify functions:invoke myfunction --payload '{"foo": 1}'
netlify functions:invoke myfunction --querystring "foo=1
netlify functions:invoke myfunction --payload "./pathTo.json"
```

List functions that exist locally Helpful for making sure that you have formatted your functions correctly

NOT the same as listing the functions that have been deployed. For that info you need to go to your Netlify deploy log.

```bash
netlify functions:list
```

`functions` (*string*) - Specify a functions directory to list

`json` (*boolean*) - Output function data as JSON

`functions` (*string*) - Specify a functions directory to serve

`port` (*string*) - Specify a port for the functions server

### Build · Changelog

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/config/CHANGELOG.md)

#### Dependencies

The following workspace dependencies were updated

netlify bumped from ^12.0.1 to ^12.0.2

netlify-headers-parser bumped from ^6.0.2 to ^6.0.3

netlify-redirect-parser bumped from 13.0.5 to ^13.0.6

netlify bumped from ^12.0.2 to ^12.0.3

netlify-redirect-parser bumped from ^14.0.0 to ^14.0.1

netlify-headers-parser bumped from ^7.0.0 to ^7.0.1

netlify-headers-parser bumped from ^7.0.2 to ^7.0.3

netlify bumped from ^13.1.0 to ^13.1.1

netlify-headers-parser bumped from ^7.1.0 to ^7.1.1

netlify-redirect-parser bumped from ^14.1.0 to ^14.1.1

netlify bumped from ^13.1.1 to ^13.1.2

netlify bumped from ^13.1.2 to ^13.1.3

netlify bumped from ^13.1.3 to ^13.1.4

netlify bumped from ^13.1.4 to ^13.1.5

netlify bumped from ^13.1.6 to ^13.1.7

netlify bumped from ^13.1.8 to ^13.1.9

#### Bug Fixes

deps: remove micro-utilities in zisi (#7314) (ec00cef)

#### Features

generator support for frameworks in Netlify Server and Functions (#7329) (b8117e0)

support Netlify Server in the Frameworks API (#7321) (abc0a97)

#### Bug Fixes

deps: remove micro-utilities from config (#7251) (aedc169)

rename schema file name (#7310) (1260118)

#### Features

add JSON schema for `netlify.toml` (#7309) (4a24a47)

support `includedFiles` for Server in `netlify.toml` (#7285) (62ff57b)

add TOML and in-source config to server (#7277) (b8b35b9)

#### Bug Fixes

preserve netlify.toml compute settings (#7254) (3017c4a)

don't swallow Frameworks API config validation errors (#7218) (36ce357)

deps: update dependency chalk to v6 (#7216) (8042e6d)

deps: update dependency cron-parser to v5 (#7217) (23ccb69)

deps: remove omit.js (#7168) (f94b522)

#### Features

allow name to be set on edge functions in netlify.toml, and reserve generator for Frameworks API-provided configuration (#7125) (bca93db)

trigger no-op releases with NPM Trusted Publishing (#7131) (ec0cd90)

#### Bug Fixes

deps: switch from `@iarna/toml` to `smol-toml` (#6837) (5577d4a)

end of support for Node.js v18 and v20 (#7054)

#### Features

end of support for Node.js v18 and v20 (#7054) (4358aa0)

add additional function config properties (#7064) (41bf8da)

#### Bug Fixes

deps: update @netlify/serverless-functions-api to v2.10.0 for identity support (#6952) (15d00dd)

#### Features

add and validate db migrations (#6921) (85aae73)

add wildcard branch matching for context configuration (#6886) (aa65667)

build,config: rework extension development workflow (#6571)

build,config: rework extension development workflow (#6571) (b31aa6a)

add support for EF `header` property in `netlify.toml` (#6558) (55857bb)

add header to installing extension with the build mode so we know where the installation is coming from (#6478) (ca66176)

#### Bug Fixes

put exports back to normal for config (#6528) (db1435c)

replace js-yaml with yaml package (#6469) (1628170)

only log auto install extension errors with debug flag (#6436) (0add4c5)

auto-install extension filtering logic and add comprehensive tests (#6434) (0296018)

deps: update dependency validate-npm-package-name to v5 (#6389) (6871865)

upgrade @types/node to v18 (#6400) (efcc052)

config: auto install required extensions in buildbot (#6386) (d4b2046)

drop node-fetch from config package (#6380) (c88f8d3)

config: add more logging for `auto_install_required_extensions` feature flag (#6372) (7974d26)

deps: update dependency path-type to v6 (#6358) (77557fe)

deps: update dependency figures to v6 (#6339) (8936cee)

deps: update dependency filter-obj to v6 (#6340) (cad4c01)

deps: update dependency dot-prop to v9 (#6338) (b6622a8)

deps: update dependency find-up to v7 (#6341) (49aca1a)

deps: upgrade execa to v8 (#6301) (1f93c17)

end of support for v14 and v16 (#6223)

#### Features

end of support for v14 and v16 (#6223) (9917ef4)

config: handle auto installable extensions (#6284) (dfab3a3)

rename API package to `@netlify/api` (#6247) (27ddc1b)

#### Dependencies

netlify bumped from ^13.3.4 to ^13.3.5

#### Bug Fixes

remove getAvailableIntegrations and start using the other call we already do (#6144) (50b7492)

#### Performance Improvements

config: use minimal accounts query when resolving configuration (#6184) (3887115)

#### Bug Fixes

ensure extension api is always called with the right host (#6168) (6b34ebf)

#### Dependencies

netlify bumped from ^13.3.3 to ^13.3.4

#### Bug Fixes

add logging for get site info usage (#6156) (61dc49b)

account envs not showing up in site build (#6122) (f91761a)

reduce the usage of getSiteInfo if we already have a cachedConfig (#6154) (0ce31e2)

use staging url for extensions on staging (#6140) (978b3c3)

#### Features

allow jigsaw to be called with the build bot token (#6096) (7a2525f)

#### Dependencies

netlify bumped from ^13.3.2 to ^13.3.3

netlify bumped from ^13.3.1 to ^13.3.2

netlify bumped from ^13.3.0 to ^13.3.1

#### Bug Fixes

config: fail builds if failed to fetch extensions (#6008) (95c4716)

#### Dependencies

netlify bumped from ^13.2.1 to ^13.3.0

netlify bumped from ^13.2.0 to ^13.2.1

#### Bug Fixes

Revert 5915 yj/fail builds if extension fail to load (#5955) (d3965d5)

#### Features

build: Add trace attribute to track builds failing from Netlify maintained extensions (#5914) (7e99c26)

rename unscoped NPM packages (#5943) (131a644)

#### Bug Fixes

fail build when extension failed to be retrieved (#5915) (20c7359)

#### Features

add node 22 to supported versions list (#5917) (5455393)

#### Dependencies

netlify bumped from ^13.1.21 to ^13.2.0

netlify-headers-parser bumped from ^7.1.4 to ^7.2.0

netlify-redirect-parser bumped from ^14.3.0 to ^14.4.0

#### Bug Fixes

environment variable build context filtering fix (#5887) (c0ab547)

#### Features

config: return account id from config in offline mode (#5810) (e82859d)

#### Bug Fixes

don't overwrite plugin origin if it exists (#5793) (d5ef407)

#### Dependencies

netlify bumped from ^13.1.20 to ^13.1.21

#### Features

use v2 endpoint that has siteid for extensions (#5792) (73c44fe)

#### Bug Fixes

leverage the internal config inside the getEnv as well (#5769) (5e6ec8a)

#### Features

pass default config for resolveUpdatedConfig instead of cached config (#5761) (011ce3a)

exclude integration site id from meta request (#5744) (1129823)

#### Dependencies

netlify bumped from ^13.1.19 to ^13.1.20

netlify bumped from ^13.1.18 to ^13.1.19

netlify bumped from ^13.1.17 to ^13.1.18

#### Features

add new endpoint that uses flags and accountId (#5700) (07def29)

added dev.processing.html.injections to mutable props [CRE-1203] (#5692) (2ee98a5)

#### Dependencies

netlify bumped from ^13.1.16 to ^13.1.17

#### Features

retrieve integration meta data from new endpoint (#5647) (b8899e0)

#### Dependencies

netlify-redirect-parser bumped from ^14.2.2 to ^14.3.0

netlify bumped from ^13.1.15 to ^13.1.16

netlify bumped from ^13.1.14 to ^13.1.15

#### Bug Fixes

when fetching env from envelope, pass context (#5426) (8301161)

#### Features

initial support for Deploy Configuration API (#5509) (70ef75f)

#### Bug Fixes

switch to @iarna/toml (#5508) (ba81c85)

#### Dependencies

netlify-headers-parser bumped from ^7.1.3 to ^7.1.4

netlify-redirect-parser bumped from ^14.2.1 to ^14.2.2

#### Features

allow mutating images field in NetlifyConfig (#5464) (8d33d21)

#### Dependencies

netlify bumped from ^13.1.13 to ^13.1.14

netlify bumped from ^13.1.12 to ^13.1.13

netlify bumped from ^13.1.11 to ^13.1.12

netlify-headers-parser bumped from ^7.1.2 to ^7.1.3

netlify-redirect-parser bumped from ^14.2.0 to ^14.2.1

#### Features

fetch integrations only when online (#5380) (916a54c)

#### Dependencies

netlify bumped from ^13.1.10 to ^13.1.11

#### Features

parse integrations from the config, including local dev support (#5251) (08dbe97)

add packagePath property for config (#5223) (4a62bac)

#### Dependencies

netlify-redirect-parser bumped from ^14.1.3 to ^14.2.0

#### Features

remove tokens related to integrations, improve typings (#5211) (3b13192)

#### Bug Fixes

correctly reference env from testOpts to install integrations (#5193) (bda6ff5)

pull integrations in buildy botty mode (#5168) (0650bda)

do not allow excluded path and pattern together (#5142) (4c9aefe)

references to token in fetch integrations and include some tests (#5164) (9fe7880)

#### Features

install integrations alongside plugins (#5116) (8982903)

#### Dependencies

netlify bumped from ^13.1.9 to ^13.1.10

#### Features

pass through siteFeatureFlagPrefix to API (#5076) (c68b54f)

#### Bug Fixes

deps: update dependency filter-obj to v5 (#4482) (24ec285)

#### Dependencies

netlify bumped from ^13.1.7 to ^13.1.8

netlify-redirect-parser bumped from ^14.1.2 to ^14.1.3

#### Bug Fixes

config: ignores an empty config file path (#5037) (4ac2c5b)

#### Dependencies

netlify bumped from ^13.1.5 to ^13.1.6

#### Bug Fixes

improve grammar and typos in comments (#4922) (2e9d9c0)

#### Dependencies

netlify-headers-parser bumped from ^7.1.1 to ^7.1.2

netlify-redirect-parser bumped from ^14.1.1 to ^14.1.2

#### Bug Fixes

expose apply mutation to API surface (#4932) (35c76f7)

migrate framework-info to TS and vitest and enable more strictness (#4819) (5acb25b)

#### Features

add build system detection (#4763) (73bdb7b)

#### Dependencies

netlify bumped from ^13.0.2 to ^13.1.0

netlify-headers-parser bumped from ^7.0.3 to ^7.1.0

netlify-redirect-parser bumped from ^14.0.2 to ^14.1.0

#### Bug Fixes

deps: update dependency @netlify/edge-bundler to v4.1.0 (#4696) (f7044e0)

#### Dependencies

netlify bumped from ^13.0.1 to ^13.0.2

netlify-headers-parser bumped from ^7.0.1 to ^7.0.2

netlify-redirect-parser bumped from ^14.0.1 to ^14.0.2

add `cache` config property to edge functions (#4686)

#### Features

add `cache` config property to edge functions (#4686) (fecf2a1)

add `mode` property to edge functions config (#4655) (c8078af)

#### Bug Fixes

build,build-info,config: enforce yargs version 17.6.0 as prior version do not support ESM (#4641) (80c8558)

run tsc -w if user runs ava -w (#4601) (ebcc8a8)

#### Dependencies

netlify bumped from ^13.0.0 to ^13.0.1

drop node 12 support as it already reached EOL (#4599)

## Build · Config · Build · Spec · Build · Zip it and ship it

### Build · Config

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/config/README.md)

#### Netlify Config

This library loads, validates, and normalizes the Netlify configuration.

In the build settings.

In a `netlify.toml` file in the repository root directory or site `base` directory.

#### Options

The `options` are an optional `object` with the following properties.

Those `options` are automatically set when using `@netlify/config` in the Netlify production CI or with Netlify CLI.

#### debug

_Type_: `boolean`\ _Default value_: `false` unless the `NETLIFY_BUILD_DEBUG` environment variable is set.

Prints debugging information showing the configuration being resolved.

#### offline

Do not send requests to the Netlify API to retrieve site settings.

#### buffer

When using `debug`, returns the `logs` instead of printing them on the console.

#### config

Path to the `netlify.toml`. It is either an absolute path or a path relative to the `cwd`.

Otherwise, no `netlify.toml` is used.

#### repositoryRoot

Searching for the `netlify.toml` (see `config`)

When a `base` directory was specified, its path is relative to the repository root directory

The `functions`, `edge_handlers` and `publish` directories are relative to the repository root directory or (if specified) the `base` directory

Determining the build directory

If not specified, it is automatically guessed by looking for any `.git` directory from the `cwd`, and up. If none is found, the `cwd` is used instead.

#### cwd

In a monorepo, when stepping inside a specific package in the console, that package is automatically used as `base` directory

#### branch

_Type_: `string`\ _Default value_: environment variable `BRANCH`, current `git` branch, `"main"` or `"master"`.

Same as `context` but using a `git` branch name.

#### token

This is used to retrieve `siteInfo`.

#### host

Host of the Netlify API.

#### scheme

Scheme/protocol of the Netlify API.

#### pathPrefix

Base path prefix of the Netlify API.

#### siteId

This is used to retrieve `siteInfo` and `accounts`.

#### env

Environment variable to use, in addition to the current `process.env`. This is used as the default values of other options.

#### mode

if `mode` is `buildbot`, `siteInfo` and `accounts` are not retrieved because they are also passed using another internal option.

#### defaultConfig

Configuration object used as default. This is an object serialized with JSON.

#### inlineConfig

Configuration object overriding any properties. This is a JavaScript object.

#### configMutations

`keys`: array of keys targetting the property to change

`value`: new value of that property

`event`: build event when this change was applied, e.g. `onPreBuild`

#### Return value

The return value is a `Promise` resolving to an `object` with the following properties.

#### configPath

Absolute path to the `netlify.toml`, if this file exists.

#### headersPath

Absolute path to the `_headers`, even if this file does not exist.

#### redirectsPath

Absolute path to the `_redirects`, even if this file does not exist.

#### buildDir

Absolute path to the build directory.

The build directory is the current directory in which most build operations, including the build command, execute. It is usually either the `repositoryRoot` or (if specified) the `base` directory.

#### repositoryRoot

The computed value of `repositoryRoot`.

#### context

Resolved context. See the `context` option.

#### branch

Resolved git branch. See the `branch` option.

#### siteInfo

Netlify Site information retrieved using the `getSite` Netlify API endpoint. This is used to retrieve Build settings set in the Netlify App: plugins, Build command, Publish directory, Functions directory, Base directory, Environment variables.

This might be empty depending on the options passed.

#### accounts

Netlify accounts retrieved using the `listAccountsForUser` Netlify API endpoint. This is used to retrieve account-level environment variables.

#### token

Netlify API token. This takes into account the `token` option but also some Netlify-specific environment variables.

#### api

Netlify JavaScript client instance used to retrieve `siteInfo` and `accounts`.

#### logs

When the `buffer` option is used, this contains two arrays `stdout` and `stderr` with the logs.

#### env

`general`: general environment variables set for all sites

`account`: environment variables set in the Netlify UI for a specific account

`ui`: environment variables set in the Netlify UI for a specific site

`configFile`: environment variables set in `netlify.toml`

#### Usage (CLI)

Like `resolveConfig()`, but in the CLI. The return value is printed as JSON on `stdout`.

The CLI flags use the same options.

### Build · Spec

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/config/SPEC.md)

This document specifies the observable behaviour of `@netlify/config`: what it reads, what it returns, what it writes, what it prints, and the exact texts of its errors and warnings. It describes the package as it is, not as it should be. Items marked (quirk) are observable, plausibly relied on, and must be kept unless a breaking change is intended. Cite items as `SPEC §n.m`.

#### 0. Conventions

blank: `''` or a whitespace-only string.

present: not empty. Used for option and config values where `false` and `0` count.

R: the resolved repository root (absolute). cwd: the resolved `cwd` option (absolute).

baseRel: the directory config paths resolve against: the build directory when `baseRelDir` is true, else R.

combinedEnv: `process.env` overlaid key by key by the `env` option.

user error: a thrown `Error` carrying the marker of §1.4.1. Any other thrown value is a bug error.

a message logged through the logger (§18) in the warning colour. Warnings never throw.

CTA: the literal text `Double-check your login status with 'netlify status' or contact support with details of your error.`

#### 1.1 Exports

The package has one entry point (its root), plus `./schema.json`, the JSON schema of the configuration file. Nothing else is importable.

Type declarations ship with the package. Type names are not part of this behavioural contract; the value shapes below are.

The package also ships the `netlify-config` binary (§19).

#### 1.2 resolveConfig options

There is no `logs` option; a `logs` property is ignored (§18.1).

#### 1.3 Result (Config)

After a full resolution the result object has exactly these 15 own keys, in this insertion order. Keys whose value is `undefined` are still present in memory.

`context` can be `undefined` through the whitespace quirk of §2.3; `branch` only if git prints blank output (§3.2).

The result is a plain mutable object; consumers assign into it and into `config`.

A cached short-circuit (§5.6) returns a different object: `{ token,...cached, api }`.

#### 1.3.1 result.config

`build.environment` (object), `build.processing` with `css`, `html`, `images`, `js` objects, `build.services` (object).

`functions` (object) with a `'*'` key.

`headers` (array of `{ for, values }`) and `redirects` (array of minimal redirect objects).

`plugins` (array); every item has `package`, `inputs` (an object, absent when set to `null`, §9.5) and normally `origin` (§9.3).

`build.command` with `build.commandOrigin`; `build.base` (absolute; see §11.5); `build.ignore`; `build.edge_functions` (absolute).

`functionsDirectory` (absolute) with `functionsDirectoryOrigin`. Whenever `functionsDirectory` is non-empty, `build.functions` is set to the same value.

`headersOrigin`, `redirectsOrigin`, `edge_functions`, `images`, `dev`, `integrations`, `database`, `server`, `spa_fallback`, and any unknown property from any source, passed through unchanged.

`context`: absent, except that `inlineConfig.context` is kept verbatim (§7.3) (quirk).

Key order: properties in merge order, then `headers`, then `redirects` last.

#### 1.4.2 Composition

When a message wraps an underlying `Error`, the underlying object is thrown with its `message` rewritten to `\n` and the marker added. Its class and properties such as `code` are kept (a TOML parse error keeps its class). When the underlying value is not an `Error`, a new `Error()` is thrown with the value as its `cause`.

#### 1.4.3 Stage prefix

The prefix applies to user errors and bug errors alike; the marker is unchanged. Non-`Error` values pass through.

With `configMutationsOrigin`, every load error is blamed on that origin, even one caused by the file (quirk).

The path named is that of the pass that failed (§6.3).

No prefix: option errors (§3.3), mutation errors (§15), API errors (§4), extension errors (§14), cached-config read errors (§5.6), and `updateConfig` errors (§16.1).

#### 1.4.4 Error catalogue

All are user errors unless marked bug.  means §1.4.3 applies.

#### 2.1 Emptiness

`false`, `0` and other non-empty values count as given and are not type-checked (`context: 0` stays `0`). `debug: false` beats `NETLIFY_BUILD_DEBUG`; `baseRelDir: false` and `offline: false` are kept.

Nested values are not cleaned: `env: { NETLIFY_AUTH_TOKEN: '' }` keeps its empty value.

#### 2.2 env

`env` only feeds option defaults and the debug log. It is not `result.env` and does not reach child processes.

#### 2.3 context, deployId, buildId

Each is the option, else the env var (`CONTEXT`, `DEPLOY_ID`, `BUILD_ID`) when it is not `''`, else the default (`'production'`, `'0'`, `'0'`).

(quirk) A whitespace-only env value passes the `''` test, then the second emptiness pass removes it: the resolved value is `undefined`, not the default.

#### 2.4 debug

A given `debug` (including `false`) wins.

#### 2.5 featureFlags

A non-object is spread (`'ab'` becomes `{ '0': 'a', '1': 'b' }`), with no warning.

Flags read by this package: `use_cached_site_info` (§5.6), `use_cached_site_info_logging` (§5.6), `auto_install_required_extensions_v2` (§14.4).

#### 2.6 Source options that are not objects

`configMutations` is not checked and is used as is.

Properties inside these objects are validated later (§10).

#### 2.7 mode, offline, buffer, testOpts, pass-through

`buffer` truthy creates a fresh `{ stdout: [], stderr: [] }` returned as `result.logs` (§18.1).

`testOpts` is not validated; extra keys are ignored. Read fields: `env` (truthy: short site-data path even with an API client, §4.2), `host` and `scheme` (override the API client's, §4.1, and select the extension API URL, §4.5), and `setBaseUrl`, a function called with the `host`-derived extension API base URL whenever extensions are fetched with `testOpts.host` set.

`config`, `packagePath`, `accountId`, `scheme`, `pathPrefix`, `siteFeatureFlagPrefix`, `configMutationsOrigin`, `cachedConfig` and `cachedConfigPath` are forwarded unchanged.

#### 2.8 Phase order

Defaults, emptiness, logs object, debug options log.

Cached config read; short-circuit return if applicable (§5.6). In that case §3 never runs: no git, no directory validation, and an invalid `cwd` does not error.

Repository root, branch, directory validation, base override (§3).

Default layer and inline layer built; "UI build settings" and "Configuration override" debug logs (§18.3).

Extension auto-install, then extension merge (§14).

Legacy `build.functions` mirror (§1.3.1), result assembly, result debug logs.

#### 3.1 repositoryRoot

A present option is used as given at this step, even if relative.

Otherwise, starting from cwd (resolved against `process.cwd()`), the first directory upwards that contains a directory named `.git` is the root; if none, cwd. A `.git` file (worktree, submodule) is not detected and the search continues upwards (quirk). The search is on path strings, so a missing cwd can still find an ancestor.

The root is then made absolute against `process.cwd()` (not against the `cwd` option). It is not realpath'd.

#### 3.2 branch

git runs with its working directory at the step-3.1 root. Any failure falls through to the next step. stdout is used with the trailing newline stripped.

A detached HEAD gives `'HEAD'` (quirk). The `main` step only succeeds when HEAD cannot be resolved but a `main` ref exists.

A whitespace-only `BRANCH` counts as absent and git is used. A blank git output is removed, leaving `branch` `undefined`.

Branch detection runs before directory validation, so git is spawned even when directories are invalid.

#### 3.3 Directory validation

`cwd` and `repositoryRoot` are resolved against `process.cwd()` and must be existing directories. Otherwise the user error `Option '' points to a non-existing directory: ` (also for a file). No prefix.

A stat error other than "not found" (for example `ENOTDIR`, `EACCES`) is rethrown as is (bug). A non-string path gives a `TypeError` (bug).

Both are checked concurrently; when both are invalid, `cwd` is reported in practice.

### Build · Zip it and ship it

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/zip-it-and-ship-it/README.md)

#### Zip it and ship it

Creates Zip archives from Netlify Functions written in Node.js, Go, or Rust. Those archives are ready to be uploaded to AWS Lambda.

This library is used under the hood by several Netlify features, including production CI builds, Netlify CLI and the JavaScript client.

Bundling Functions in the CLI

Creates Zip `archives` from Node.js, Go, and Rust programs. Those `archives` are ready to be uploaded to AWS Lambda.

#### srcFolders

A directory or a list of directories containing the source files. If a string is provided, the corresponding directory must exist. If an array of strings is provided, at least one directory must exist.

In Netlify, this directory is the "Functions folder".

`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts` or `.cts` files (Node.js)

`.zip` archives with Node.js already ready to upload to AWS Lambda.

Go programs already compiled. Those are copied as is.

Rust programs already compiled. Those are zipped.

#### destFolder

The directory where each `.zip` archive should be output. It is created if it does not exist. In Netlify CI, this is an unspecified temporary directory inside the CI machine. In Netlify CLI, this is a `.netlify/functions` directory in your build directory.

#### options

An optional object for customizing the behavior of the archive creation process.

#### archiveFormat

Format of the archive created for each function. Defaults to ZIP archives.

If set to `none`, the output of each function will be a directory containing all the bundled files.

#### basePath

The directory which all relative paths will be resolved from. These include paths in the `includedFiles` config property, as well as imports using dynamic expressions such as `require(\`./files/${name}\`)`.

#### config

An object matching glob-like expressions to objects containing configuration properties. Whenever a function name matches one of the expressions, it inherits the configuration properties.

List of Node modules to include separately inside a node_modules directory.

List of Node modules to keep out of the bundle.

The bundler to use when processing JavaScript functions. Possible values: `zisi`, `esbuild`, `esbuild_zisi` or `nft`.

When the value is `esbuild_zisi`, `esbuild` will be used with a fallback to `zisi` in case of an error.

Whether to include a sourcemap file in the generated archive.

Available only when `nodeBundler` is set to `esbuild` or `esbuild_zisi`.

_Default value_: Path to a temporary directory

The path to use as the Cargo target directory when bundling Rust functions from source. When a value is not specified, a random temporary directory will be used.

The `[name]` placeholder will be replaced by the name of the function, allowing you to use it to construct the path to the target directory.

A name to use when displaying the function in the Netlify UI. Populates the `displayName` property in the functions manifest for the specified function.

A field to use if the function has been autogenerated by a plugin or integration. A recommended format is `@netlify/fake-plugin@1.0.0`, where adding the version is highly appreciated.

#### manifest

`functions`: An array with the functions created, in the same format as returned by `zipFunctions`

`system.arch`: The operating system CPU architecture, as returned by `process.arch`

`system.platform`: The operating system, as returned by `process.platform`

`timestamp`: The timestamp (in milliseconds) at the time of the functions bundling process

`version`: The version of the manifest file (current version is `1`)

#### parallelLimit

Maximum number of functions to bundle at the same time.

#### internalSrcFolder

Defines the path to the folder with internal functions. Used to populate a function's `generator` property if `generator` is not configured in the function's config itself, if its path is within this specified internal functions folder.

#### Return value

This returns a `Promise` resolving to an array of objects describing each archive. Every object has the following properties.

The path to the function's entry file.

The name of the function.

Absolute file path to the archive file.

The size of the generated archive, in bytes.

If there was a user-defined configuration object applied to the function, and it had a `name` defined. This will be returned here.

If there was a user-defined configuration object applied to the function, and it had `generator` defined. This will be returned here. If there was nothing defined, but an `internalSrcFolder` was passed and the function was defined in there, it will return a string to specify it was an internal function.

Contains the name of the bundler that was used to prepare the function.

Contains any errors that were generated by the bundler when preparing the function.

Contains any warnings that were generated by the bundler when preparing the function.

The user-defined configuration object that was applied to a particular function.

A list of file paths that were visited as part of the dependency traversal. For example, if `my-function.js` contains `require('./my-supporting-file.js')`, the `inputs` array will contain both `my-function.js` and `my-supporting-file.js`.

A list of Node modules with native dependencies that were found during the module traversal. This is a two-level object, mapping module names to an object that maps the module path to its version. For example:

```json
  {
    "nativeNodeModules": {
      "module-one": {
        "/full/path/to/the/module": "1.0.0",
        "/another/instance/of/this/module": "2.0.0"
      }
    }
  }
```

When a function with the new API will be detected this is set to `2`. Otherwise it is set to `1`. `undefined` is only returned in case of an error.

Which exact runtime this function should be using. (e.g. `nodejs18.x`). This value is detected based on the input `nodeVersion`.

This is like `zipFunctions()` except it bundles a single Function.

## Build · Docs · Errors · Build · Flow · Build · Plugins

### Build · Docs · Errors

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/build/docs/errors.md)

#### Strictness

Netlify Build error handling is strict and errs towards failing builds. Deploying a site even when it has build issues leads to bigger problems for users than failing a build.

#### Throwing errors

Errors are reported by throwing error instances. Netlify Build does not use different error classes. Instead, error types and information are using an `error.customErrorInfo` object property. That property is get and set using helper functions.

Throwing a new error

Wrapping an error with a specific type

Wrapping an error with additional information

#### Catching errors

Every function which might throw should be wrapped in a `try`/`catch` block to add the proper type and information.

The Bitballoon API client is automatically wrapped.

It is critical to handle any potential exception inside the error handling logic itself. Otherwise, it would never be reported.

#### Top-level handler

Calls the main error handling logic.

Fails the build, setting the exit code based on the error's severity (user/plugin/system)

Reports the failed build for telemetry purpose (which is distinct from error monitoring with Busgnag)

#### Non-critical errors

There are a few cases where build errors do not cause the build to fail. In those instances, the same main error handling logic as above is called so the error is printed in logs, reporting for monitoring, etc. However, the error is not propagated to prevent the build from failing.

A plugin uses `utils.build.failPlugin()` (as opposed to `utils.build.failBuild()`)

Updating the pinned version of a plugin

Reporting that a plugin has completed

#### Child process errors

Plugins are run in child processes, but the error handling logic is running in the main parent process. Therefore, child processes have top-level error handling logic which sends the error to the parent process using Node.js builtin `ipc` mechanism. The error is serialized from/to JSON, including its stack trace and static properties.

#### Irregular error instances

While most libraries throw error instances, some throw weird types: strings, arrays, or error instances without any `message` or `stack` properties. When handling errors, the current logic normalizes them first to take this into account.

#### Error types

Every error should be assigned a type. New error types can be added.

Each error type declares a set of properties indicating how it should be printed, reported to Bugsnag, etc.

Errors without any assigned types are assigned a default type reserved for system bugs.

#### Severity

Whether the build should fail, and with which exit code

How to print the error in the build logs

The severity reported in Bugsnag (for error monitoring). For example, errors with lower severity might not page nor create alerts.

#### Titles

Each error type has a main title that is printed in the build logs and reported to Bugsnag.

Some of those titles are static. Others take the error's location information as input.

#### Static properties

If the error instance has static properties, we make sure to keep those, print them to the build logs.

#### Netlify configuration

The Netlify configuration is printed in the build logs on build failures.

#### Location

The error location describes where an error happened.

Depending on the error type, this might include or not the stack trace. For example, user configuration errors do not include the stack trace, since those are not system bugs.

The location adds additional context specific to the error type such as the build command, the core step name, the Function being bundled, the plugin name and event, or the API endpoint.

#### Plugin information

When the error happens while a plugin is executing, we add some information about that plugin: name, version and URLs (repository, issues, npm). This encourages users to report bugs directly to plugin authors.

#### TypeScript

When the error happens while a TypeScript is plugin is executing, we include the TypeScript configuration.

#### CLI version

It is common for CLI builds to fail due to the user's Netlify CLI version being outdated. We detect this situation and print an error message accordingly.

#### Purpose

Printing rich and human-friendly errors in the build logs allows users to debug their own problems without reaching out to support. Most build errors are caused by user logic, not bugs on our side. Clearly separating those two allows us to focus on fixing actual bugs instead of debugging user logic, which is often complicated and time-consuming.

#### Human-friendliness

The errors printed in the build logs aim at being easy to discover and read for users. We use some extensive logic to make it so. We also handle edge cases such as removing ANSI sequences.

Some errors are sent to Bugsnag, but not printed to the build logs, such as telemetry errors.

#### Stack traces

Stack traces are only useful for plugin and system errors, not user errors. Therefore, we do not print them then.

Most errors are caught as JavaScript error instances in the same process, making `error.stack` available. However, some errors (such as in the build command or when requesting Bitballoon API) are triggered in a different process. In those cases, we need to parse the error string to find the stack trace.

The stack trace is cleaned up to make it human-friendlier using some rather intricate logic. This is not performed for system bugs or in debug mode, in case that cleanup logic would remove important information.

#### Secret information

While we want to provide as much debugging information as possible to users, support and product engineers, we must ensure no secret information is being leaked either in the build logs or in Bugsnag. The current logic is intentionally skipping any information which might potentially be secret.

### Build · Flow

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/build/docs/flow.md)

#### Buildbot

The Bitballoon API sends a build payload to the buildbot.

The buildbot parses that payload then starts the build logic.

Multiple build stages are run serially.

One those stages is calling the `@netlify/config` binary, which resolves the Netlify configuration.

The build information (Netlify configuration, build payload, feature flags, etc.) is passed to a Bash script.

That Bash script executes the logic from the `build-image`, specially the `run-build-functions.sh` file. That file mostly installs site dependencies, including the Node.js binary and modules.

Netlify Build is called. This runs the build command, Build plugins, Functions bundling and site deploy.

The buildbot exits and the backend runs some post-build logic, such as assets optimization.

#### Flow

Load and normalize the CLI flags.

Including the user's Node.js version used for the build command and plugins.

Load the Netlify configuration.

Compute the `constants` passed to Build plugins.

some of those are re-computed when a plugin updates the Netlify configuration.

Compute the list of plugins expected to run and their configuration. The plugins processes are all spawned in parallel, for performance reason. They are then loaded but not run yet.

Each build step is run one by one: build command, Build plugins, Functions bundling, site deploy.

Some post-build warnings are potentially logged, such as lingering processes.

Some build results are reported to the API, such as plugin statuses and major versions.

Monitoring timers are sent to Datadog.

A telemetry request is sent as well.

#### Build steps

Build steps are either core steps or build plugins.

#### Core steps

Each "core step" declares a set of properties, such as its event, name, main function, an optional condition, etc.

Functions bundling, which uses `zip-it-and-ship-it`.

Secrets Scanning only runs when the account passes non-empty explicitSecretKeys, or when the account has enhancedSecretScan enabled (only applies to certain plan types).

This sends a network request to the buildbot to initiate site deploy.

When the buildbot receives that event, it forwards it to the Bitballoon API.

This flow allows Netlify Build to run some logic after the site has been deployed, specifically Build plugins logic in the `onSuccess` event.

#### Build plugins

System logic ("core plugin")

We want to remove that concept and replace it with "core steps" only.

The Edge handlers core plugin is currently being replaced by some new logic which will not be a plugin.

The Functions install core plugin is deprecated.

#### Order

Build steps are run serially. Event names are used to order build steps with each other.

`onPreBuild`: before the build command.

`onBuild`: after the build command, but before Functions bundling.

`onPostBuild`: after Functions bundling, but before site deploy.

`onSuccess`: when the build succeeds, i.e. after site deploy.

`onError`: when the build fails.

`onEnd`: when the build either succeeds or fails.

When a plugin calls `utils.build.failPlugin()`, the plugin stops running but not the build.

This also happens when an error happens during after site deploy, e.g. in `onSuccess`, `onError` or `onEnd`.

### Build · Plugins

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/build/docs/plugins.md)

#### Installation

Plugins can be installed in four ways.

#### package.json

Plugins can be added to `package.json`. Those are installed alongside other site dependencies by the `build-image` to `node_modules/` in the build directory.

Plugins can be added from the Netlify UI.

Unlike other methods, this only works for plugins listed in `plugins.json`.

#### netlify.toml-only plugins

Plugins can be added to `netlify.toml` but without being specified in either the UI or `package.json`.

This method is deprecated and undocumented. It behaves the same way as if the plugin had been added from the UI.

#### Local plugins

Plugins can also be local files. The file path is specified directly in `netlify.toml`.

#### Core plugins

Core plugins are added by Netlify Build itself, i.e. are inside Netlify Build's codebase.

This method is deprecated and is expected to be removed.

#### Purpose

Plugins available in the UI must be registered in a JSON file named `plugins.json`.

Plugin authors must submit new plugins and releases to that repository for quality control.

#### Deployment

That repository is deployed to a Netlify site, which is fetched by Netlify Build. The HTTP request almost never fails, but when it does, we fallback to a Node module.

#### Fields

The most important fields are the package `name` and last `version`.

A `compatibility` field is available for previous major releases (not minor/patch), allowing plugin authors to make breaking changes without impacting existing users. When absent, it defaults to the top `version` field.

Specific `compatibility` versions can be toggled with LaunchDarkly using a `featureFlag` field.

The site's Node.js version (`nodeVersion` field)

The site's dependencies and their version (`siteDependencies` field)

#### Logging

Each build logs the list of plugins being run and their versions.

List of available plugins and their versions

Latest, expected, compatible and pinned versions

#### Pinned version

This only applies to UI plugins, since the other types of plugins do not need it.

In production, those are passed by the Bitballon API to the buildbot, which forwards those to Netlify Build.

If the plugin was installed only in `netlify.toml`, Netlify Build makes an API call to retrieve that information instead. It uses the version used by the latest successful plugin run.

In CLI builds, an API call is made instead.

#### Expected version

The "expected version" is the version that should be used by Netlify Build for a given UI plugin. It is used to install that plugin when it is either not installed, or outdated.

Its value is computed from `plugins.json` using the most recent `compatibility[*].version` matching the pinned version. If no version is pinned, the most recent `compatibility[*].version` matching the version "conditions" is used instead.

#### Latest version

The "latest version" is the most recent version specified in `plugins.json` for a given plugin, regardless of version pinning or "conditions".

It is only used to log a warning message when we detect that the plugin version is older, i.e. is outdated. If the `plugins.json` specifies a `migrationGuide` URL for the "latest version", that is logged as well.

#### Compatible version

The "compatible version" is the most recent version that satisfies the site "conditions", regardless of site pinning.

It is only used to log a warning message (internally called `compatWarning`) when the plugin version is too recent based on those "conditions".

#### Node.js version

The following file and documentation describe which Node.js version is used by Build plugins.

Furthermore, plugins can specify minimal Node.js versions in their `package.json` `engines` field. Netlify Build fails builds when a site uses a Node.js version incompatible with one of its plugins. Plugins doing so should also add a `nodeVersion` "condition" to the `plugins.json`.

#### Initialization

The absolute path to their main file

The Node.js version to use

Whether the plugin should first be installed

Validate against missing or unknown inputs. Plugin inputs allow users to configure plugins in their `netlify.toml`.

#### Child processes

Build plugins are run in separate child processes for security, reliability and logging purposes. The plugin's process's current directory is the build directory.

We control which environment variables are passed to that process. We also modify the `PATH` environment variable to allow plugins to call any binary added to the `package.json` of either the site or the plugin itself.

The path to Node.js binary is passed as an option, which is how we allow plugins to use different Node.js versions.

#### IPC

Plugin processes communicate with Netlify Build's main process using the `ipc` mechanism built in Node.js.

We wrap the plugin with some logic to handle that inter-process communication. That logic also handles exceptions and unexpected process exits.

#### ready

Once the plugin process has been spawned, the parent process waits for a `ready` event from it.

#### load

This instructs the child process to `import()` the plugin's main file.

If the plugin uses TypeScript and does not run `tsc` before `npm publish`, `ts-node` is registered first to transpile it on-the-fly. This is useful for TypeScript plugin authors to test their plugins in production.

The plugin's shape is also validated.

#### run

Each event handler exported by the plugin is executed by a series of `run` events.

The event handler function is passed many useful arguments: `utils`, `constants`, `inputs`, `netlifyConfig` and the site's `packageJson`.

## Build · Tracing · Build · File paths · Build · Docs · Main

### Build · Tracing

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/build/docs/tracing.md)

#### Tracing in Netlify Build

In production, trace data is exported over OTLP/gRPC to an Open Telemetry collector. Buildbot is responsible for passing over trace information which allows build executions to be stitched together into a single trace across Buildbot and `@netlify/build`.

`@netlify/build` itself only depends on `@opentelemetry/api`. The SDK is initialised in a separate package, `@netlify/opentelemetry-sdk-setup`, which is preloaded into a process via node's `--import` flag. See that package's README for the available `--tracing.*` options.

#### Adding more instrumentation

`@netlify/opentelemetry-utils` — helpers to add attributes, errors and events to the active span, and to set baggage attributes that propagate to child spans.

`packages/build/src/tracing/main.ts` — maps build errors and step metadata onto span attributes.

#### Exporting data locally

Tracing is off unless it is explicitly preloaded, so exporting locally means running the build through the preloader and pointing it at a collector. For example, against a collector listening for OTLP/gRPC on `localhost:4317`:

```
node --import=./packages/opentelemetry-sdk-setup/lib/bin.js packages/build/bin.js --debug --tracing.preloadingEnabled=true --tracing.httpProtocol=http --tracing.host=localhost --tracing.port=4317 ../my-site
```

Add `--tracing.debug=true` to log Open Telemetry diagnostics to stdout.

### Build · File paths

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/config/docs/file_paths.md)

#### File paths in the Netlify configuration

This document explains some of the main file paths used in a Netlify site. This is mostly intended for code contributors.

#### Current directory

Process's current directory, as specified by `process.cwd()`.

This is mostly relevant for the Netlify CLI, where users can change it in their terminal.

#### Repository root

Project root repository. In monorepos, this is the monorepo root.

This is the closest parent with a `.git` directory. If none is found, this defaults to the current directory.

#### Build directory

This is used as the current directory when running the build command and Build plugins.

This is also used to resolve any file paths inside `netlify.toml` or the UI build settings, except for the `base` configuration property (which is relative to the repository root instead).

We sometimes refer to this as the "base directory" or the "site root" instead.

The `base` property specified in `netlify.toml` or UI build settings. This is useful when targetting specific directories inside a monorepo.

In the Netlify CLI: if a project has multiple Netlify sites, the user can change directories to this build directory inside the terminal (using `cd` for example). The closest parent with a `netlify.toml` or `.netlify` will be used.

#### Configuration path

This is `undefined` if no `netlify.toml` exists.

This is relative to the current directory.

In the Netlify CLI: `--config` flag

Any parent directory to the current directory

If the `netlify.toml` specifies a `base` directory, the configuration file is searched for a second time using the `base` directory instead.

#### Absolute paths

The Netlify configuration never allows absolute paths. Any leading `/` in a path is omitted, resulting in a relative path.

Prepending `./` is not required and does not do anything.

#### baseRelDir

Boolean flag intended for backward compatibility. This is set for any sites created since the end of 2019.

The second pass when searching `netlify.toml` described above does not apply

Paths in `netlify.toml` are relative to the repository root instead of the build directory

#### Publish directory

Directory where the site's built assets are output.

Set using the `build.publish` property in `netlify.toml` or the UI build settings.

This defaults to the build directory.

#### Functions source directory

Location of the Netlify Functions source files.

"Functions directory" UI build settings

`netlify/functions`, providing this directory exists

#### Functions destination directory

Where Netlify Functions are bundled.

The production builds: this is a temporary directory inside `/tmp`

The CLI: this is `.netlify/functions/`, relative to the build directory

#### Edge handlers source directory

Location of the Edge handlers source files.

`netlify/edge-handlers`, providing this directory exists

#### Edge handlers destination directory

Where Edge handlers are bundled.

It is always `.netlify/edge-handlers`, relative to the build directory.

### Build · Docs · Main

[Source · netlify/build](https://github.com/netlify/build/blob/main/packages/config/docs/main.md)

#### Purpose

The goal of `@netlify/config` is to abstract the logic that loads, normalizes and validates the Netlify configuration (`netlify.toml`, UI build settings, `_headers`, `_redirects`, etc.). It returns a single normalized object to consumers.

while `@netlify/build` share the same monorepo, it has a very distinct purpose.

#### Consumers

At the moment, `@netlify/config` is used by four parts of Netlify's architecture. It might also be used by additional consumers in the future, including outside of Netlify.

Instead, we want those different modes to behave as similarly to each other as possible, especially Netlify CLI and buildbot.

There are some cases where those different environments do require different logic. When this happens, we try to add new flags to toggle each specific behavior, as opposed to rely on the `mode` flag which would be less composable and re-usable.

#### Programmatic vs CLI

There is both a CLI and programmatic entry point.

To ensure both entry points re-use as much logic as possible, we try to minimize the amount of CLI-specific logic. At the moment, the CLI code only includes some logic that makes sense exclusively within that context: exit code, CLI flags parsing, terminal output.

By default, the CLI entry point prints to `stdout`. However, an `--output` flag is used by the buildbot to print to a file instead, which avoids crashing the process when the configuration object is very big.

#### Buildbot

The buildbot logic uses multiple configuration properties: build directory, Functions directory, etc.Therefore, `@netlify/config` is called via the CLI (since the buildbot is written in a different language) at the beginning of each build.

`@netlify/config` is installed at Docker build time by the buildbot. It is run with a hardcoded Node.js version.

#### Netlify Build

`@netlify/build` also loads the configuration object with `@netlify/config`, but programmatically.

Since the buildbot already loads that same object, we cache it as a `cachedConfig` object so `@netlify/build` does not need to re-compute it. This also ensures `@netlify/build` and the buildbot use the exact same configuration properties.

#### Build plugins

Build plugins can both access and modify the Netlify configuration normalized object returned by `@netlify/config` using a `netlifyConfig` property passed to them.

When modified, `@netlify/config` is called again. It is also called again when a build command or plugin adds a `_headers` or `_redirects` file.

The new configuration properties are printed, with some additional information when in debug mode.

The configuration mutations are stored in an `inlineConfig` object, which is passed as a flag to `@netlify/config` and has the highest merging priority.

The logic in `@netlify/build` takes into account that the Netlify configuration can be mutated at any point. While most configuration properties can be mutated, some are still read-only due to that additional complexity.

In production, any configuration mutation is temporarily persisted to `netlify.toml` before deploying the site, and restored afterwards.

#### Netlify CLI

Most Netlify CLI commands rely on configuration properties. The base command loads it using `@netlify/config` programmatically.

We try to emulate the same environment variables as on the buildbot, as much as possible.

#### Automated tests

The `buffer` flag which allows returning the output programmatically instead of printing it on the terminal

#### File paths

The Netlify configuration relies on many file paths. Those are documented here.

#### UI build settings

Users can specify the configuration either in files (`netlify.toml`, `_headers`, `_redirects`) or in the Netlify UI ("build settings"). The latter has lower merging priority.

UI build settings are passed to `@netlify/config` using the `defaultConfig` flag.

In the buildbot, this is populated with some values coming from the backend API.

The `host`, `scheme` and `pathPrefix` flags allow overriding the API endpoint URL.

The `offline` flag can disable this.

#### Headers and redirects

It has multiple properties

It can be specified either in `netlify.toml` or in a separate `_redirects` file located in the publish directory and with its own Netlify-specific file format

Therefore, that logic is abstracted to its own module `@netlify/redirect-parser`.

Headers are handled very similarly to redirects, for consistency. They use a separate `_headers` file and `@netlify/headers-parser` module.

#### Context-specific configuration

Users can make some configuration specific to a given context or branch. Those are specified by embedding a configuration object inside the main one, but namespaced with `context.{context|branch}.*`. `@netlify/config` merges those with higher priority, but only if the current context or branch matches.

The `context` flag, which defaults to `"production"`

The `branch` flag, which defaults to the `BRANCH` environment variable, `HEAD` branch, `main` branch or `"master"` (this name was kept for backward compatibility).

#### Normalization and validation

The UI build settings (`defaultConfig`)

As a result, normalization and validation happens in multiple stages. For example, we need to validate that `context` is a plain object before merging context properties. However, since the build command might be specified either in `context` properties or not, we can only validate it after those have been merged.

Additionally, we keep track of where the property was originally set with sibling properties named `origin`. At the moment, this is mostly used for logging and debugging purposes. For example, the build logs show whether the build command was set in `netlify.toml` or in the UI.

Almost all `@netlify/config` errors are user configuration errors. To help both users debug those problems and support focus on actual system bugs, we enforce some strict configuration validation. Error messages are printed in the build logs with a nice format and examples on how to fix them. This logic relies on declaring each configuration property's shape and example values in the following file. This requires some (sometimes tedious) maintenance, but improves the developer experience.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- netlify/cli contributors — MIT
- netlify/build contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
