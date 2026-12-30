# Railway Cheat Sheet

Configure a Python service with Railway config as code and verify startup health.

## Railway commands

Use a recent Railway CLI from a trusted checkout. Verify the selected project, environment and service before uploading. Some newer configuration, metrics and networking commands require a corresponding CLI release or service plan. Use a staging environment for these exercises.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://docs.railway.com/reference/cli-api) · 33 commands

### Link and inspect

**Check** · Confirm which binary is on PATH before using newer commands.

```bash
railway --version
```

**Change** · Authenticate through your workstation browser.

```bash
railway login
```

**Change** · Use the terminal pairing flow on a remote development host.

```bash
railway login --browserless
```

**Check** · Confirm the user or token identity.

```bash
railway whoami
```

**Check** · Locate accessible projects without changing the working directory association.

```bash
railway list
```

**Change** · Select an existing project, environment and service interactively.

```bash
railway link
```

**Check** · Check the link and active deployment scope before making changes.

```bash
railway status
```

**Check** · Open the linked project dashboard to compare settings.

```bash
railway open
```

**Change** · Choose the service for subsequent deployments and logs.

```bash
railway service
```

**Check** · Review usage before increasing resource allocations.

```bash
railway usage
```

### Configuration and releases

**Change** · Scaffold configuration locally. Inspect generated values before committing.

```bash
railway config init
```

**Check** · Compare desired configuration with the linked environment before an update.

```bash
railway config plan
```

**Change** · Apply reviewed changes to the linked service. A redeploy may follow.

```bash
railway config apply
```

**Change** · Set a nonsecret service variable and check whether a new deployment starts.

```bash
railway variable set APP_MODE=staging
```

**Remove** · Remove the temporary override after checking the application's default behavior.

```bash
railway variable delete APP_MODE
```

**Change** · Upload the trusted working tree and follow the build. Check ignored files and project selection first.

```bash
railway up
```

**Change** · Submit a deployment and return immediately. Inspect its state separately.

```bash
railway up --detach
```

**Check** · Find failed releases and their deployment identifiers.

```bash
railway deployment list
```

**Change** · Rebuild the current deployment when a dependency or platform issue has been resolved.

```bash
railway redeploy
```

**Change** · Restart running service processes without uploading a new checkout.

```bash
railway restart
```

**Remove** · Take the current deployment offline only after confirming the selected environment is disposable.

```bash
railway down
```

### Logs and traffic

**Check** · Read a bounded runtime sample for the active service.

```bash
railway logs -n 100
```

**Check** · Review dependency resolution and compile failures before investigating the runtime.

```bash
railway logs --build
```

**Check** · Follow new log entries until interrupted with Ctrl+C.

```bash
railway logs
```

**Check** · Identify public hostnames mapped to this service.

```bash
railway domain list
```

**Check** · Check DNS configuration for a custom domain you control.

```bash
railway domain status example.com
```

**Change** · Generate a public domain only for a service reviewed for public exposure.

```bash
railway domain
```

**Check** · Check scheduled work before restarting a background service.

```bash
railway cron list
```

**Check** · List recent failed traces where application tracing is enabled.

```bash
railway trace list --errors
```

**Check** · Inspect the span hierarchy for a single failed request.

```bash
railway trace get "$TRACE_ID"
```

**Check** · Check internal connectivity settings before changing a database hostname.

```bash
railway private-network status
```

**Change** · Detach this directory from the Railway project without deleting hosted resources.

```bash
railway unlink
```

**Change** · Clear local login credentials when the review ends.

```bash
railway logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `railway.toml` | Repository configuration |
| `startCommand` | Process entry point |
| `healthcheckPath` | Readiness endpoint |
| `healthcheckTimeout` | Startup budget in seconds |

## Before you start

Use Python 3.11 or later. The server is a small local demonstration. Use a production application server for public traffic.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `railway.toml`

```toml
[deploy]
startCommand = "python app.py"
healthcheckPath = "/ready"
healthcheckTimeout = 60
```

### `app.py`

```python
import os
from http.server import BaseHTTPRequestHandler, HTTPServer

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        ready = self.path == "/ready"
        self.send_response(200 if ready else 404)
        self.end_headers()
        self.wfile.write(b"ready" if ready else b"missing")

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    HTTPServer((host, int(os.getenv("PORT", "8080"))), Handler).serve_forever()
```

## Read the deployment settings

```bash
python3 -c 'import tomllib; print(tomllib.load(open("railway.toml","rb"))["deploy"])'
HOST=127.0.0.1 PORT=8101 python3 app.py
```

Confirm the start command references app.py. Leave the demo running for the second terminal.

## Check the readiness contract

```bash
curl -fsS http://127.0.0.1:8101/ready
curl -i http://127.0.0.1:8101/ready/
```

Only the exact path returns ready. Keep the configured path aligned with the route and avoid a trailing slash here.

## Troubleshooting

**Process exits immediately** — Confirm Python is in the runtime image and the service root contains app.py.

**Probe times out** — Check bind address and port before increasing the timeout.

## Further reading

[Railway documentation](https://docs.railway.com/reference/config-as-code)


## Practice lab

### Development and production select different services

Inspect the linked project, target environment and service before reading logs. Compare the effective config file and start command. Record the deployment ID beside the failing URL and verify the mapped port against the listener inside the application.

## Railway CLI options

The CLI reference below combines project documentation with the descriptions attached to command options in the Rust source. Run the command with --help to see the exact spelling supported by your installation.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## CLI overview · Add · Bucket

### CLI overview

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/README.md)

**`Railway CLI`**

The Railway CLI lets you interact with your Railway projects from the command line. Read the CLI documentation.

**`Installation`**

Install the Railway CLI with agent support configured in one step (macOS, Linux, Windows via WSL):

```bash
bash <(curl -fsSL railway.com/install.sh) --agents -y
```

This installs the CLI to `/.railway/bin` and runs `railway setup agent` to configure detected agent tools.

To install the CLI without agent configuration:

```bash
bash <(curl -fsSL railway.com/install.sh) -y
```

Other installation methods are available in the CLI documentation: Homebrew, npm, Scoop, pre-built binaries, and source builds.

**`IaC partial ownership`**

Use `railway config partials list` to discover named partials and their owned resource addresses. `railway config partials release NAME` clears a partial's ownership, and `railway config partials transfer FROM TO` moves it to another partial. Add repeated `--resource ADDRESS` options to select resources or omit them for the entire source partial. Use `--dry-run` to preview the exact addresses.

These commands work without the original authoring file and only change ownership metadata. See the IaC guide for confirmation, JSON/CI usage, and moving back to whole-project management.

**`Authentication`**

Before using the CLI, authenticate with your Railway account:

```bash
railway login
```

For environments without a browser, such as SSH sessions, use browserless login:

```bash
railway login --browserless
```

**`Tokens`**

Project token: Set `RAILWAY_TOKEN` for project-level actions.

Account or workspace token: Set `RAILWAY_API_TOKEN` for account-level or workspace-level actions.

```bash
RAILWAY_TOKEN=xxx railway up
```

**`Agent Setup`**

Configure Railway agent support for AI coding tools:

```bash
railway setup agent -y
```

This installs Railway skills and configures the remote Railway MCP server (`mcp.railway.com` via `railway mcp proxy`, authenticated with your CLI login) for detected tools such as Claude Code, Cursor, Codex, OpenCode, GitHub Copilot, Factory Droid, Pi, and Antigravity.

Use the focused commands when you only need one part of the setup:

```bash
railway mcp install --agent cursor
railway skills --agent claude-code
```

With automatic updates enabled, CLI-managed skills update silently in the background, including on the first normal command after a CLI version change (whether upgraded with `railway upgrade` or a package manager). Locally modified or deleted skills are skipped, and user-added files are preserved. Restart your coding tool to load updated skills. Use `railway skills update` to review skipped updates, or add `--force` to overwrite local changes explicitly.

`railway autoupdate disable` (or `RAILWAY_NO_AUTO_UPDATE=1`) disables automatic CLI and skill updates and their update notices. Explicit `railway upgrade`, `railway check-updates`, and `railway skills update` commands remain available.

Opt into the local GraphQL-backed MCP server instead:

```bash
railway setup agent -y --local
# or
railway mcp install --local --agent cursor
```

For VM launch, reconnection, Desktop setup, and authentication details, see the cloud-agent command guide.

**`Update progress and status`**

`railway upgrade` presents CLI installation and managed skill synchronization as one flow. Stages advance as work completes, and the final summary says whether the new version is active or will be used on the next command. This explicit command also synchronizes managed skills when automatic updates are disabled.

Automatic discovery and downloads run quietly. After the new CLI is active and its skill sync has finished, an interactive command shows one completion receipt per CLI version. Preserved local edits are reported neutrally; a skill-sync failure is reported separately from a successful CLI install. Commands using JSON, piped output, help, and version output do not show or consume receipts. Install methods that require manual upgrades get one availability notice per release instead.

Run `railway autoupdate status` to inspect the running and recorded installed versions, staged/in-progress CLI updates, skill-sync results, and unmanaged skills. Use `railway skills update` for detailed skill results or to retry a sync.

**`Cloud agent launch defaults`**

Each `railway code` invocation with `--codex`, `--opencode`, `--claude`, `--grok`, or `--railway` creates a fresh VM. This also applies to `remote`, Codex `desktop-only`, and harness arguments after `--`; `--new` is accepted but optional. Use `connect [agent]` for an existing backend, `--agent ` for explicit server setup, or `railway ca ssh ` for a shell. Bare launches and shared CA/Desktop provisioning retain their existing targeting behavior.

**`Local Railway TUI prototype`**

`railway code --railway` creates a new VM and opens the client in the Railway CA session pane, using the same setup progress and terminal frame as Codex and OpenCode. `connect` is only for reusing an existing VM; it is not required for the normal launch. Use `--agent my-box` to target a specific existing VM during setup. The conversation sidebar lists and resumes the daemon's native sessions.

The local `railway-agent-tui` connects over WebSocket to the existing `CloudAgent.agentWsUrl` (`wss:///agent`). It shares the platform-supervised `railway-agent serve` daemon and persistent sessions with dashboard chat and the VM's TUI. Creating or waking the VM starts that daemon; the launcher verifies the public control protocol with `get_state` before opening the TUI. It does not start a second daemon or require a `code-*` domain. `--dir` selects the remote project, defaulting to `/app`; reconnect uses the locally saved directory when available. Without a name, normal cloud-agent selection applies. Older VMs without an agent endpoint report that limitation.

The gateway takes a five-minute JWT from `cloudAgentHarnessToken` on each WebSocket upgrade. A small local WebSocket bridge mints a fresh token on every TUI connection, including reconnects and session switches. This is a public WSS data path, with no SSH tunnel. The local bridge requires its own random capability, and both the bridge and its connections close when the TUI exits. An open conversation is not interrupted when the upgrade token expires. Expiring gate tokens are neither saved in `get-config` nor passed to the TUI. Model credentials and tool execution stay on the VM.

Every local launch, reconnect, and `--connection-json` invocation checks the latest stable release in the public agent-releases repository. Missing or outdated clients install automatically into `/.railway/runtimes/railway-tui//`, with the bundled daemon alongside the TUI. An installed client is reused when it matches the latest version. Downloads are checked against the release asset's SHA-256 digest before replacing any files; a failed download leaves previously installed versions intact. The client requires an attach-capable release (`v0.1.15` or newer); the VM image owns the server version. A release must include an asset for your platform; Windows users need WSL or `remote`.

The TUI opens inside the CA frame, with the conversation sidebar a key away. `--connection-json` returns the public URL, remote directory, client version, and token-minting metadata, without credentials. Use the reconnect command from `get-config` to open it again. Explicit `remote` and passthrough harness arguments retain their VM-hosted behavior.

**`Coding backend and app endpoints`**

Cloud agents with a `code-*` domain expose the configured port for a managed Codex or OpenCode server. Both launchers use this endpoint, leaving the `app-*` domain and port 8080 available for your application. One managed backend can occupy the code port at a time; setup reports a conflict if another process uses it. OpenCode's server URL also serves its web UI with the printed credentials.

Agents without a code endpoint continue using port 8080 for managed backends. This is creation-time configuration: setting an environment variable inside an existing VM or reconnecting does not attach a domain. Sleep/wake preserves the chosen routes. Running managed servers keep their current endpoint. On restart, a server uses the VM's explicit code-port configuration; older VMs without it retain their saved port. A configured code endpoint never falls back to the app domain if its domain is unavailable.

**`Add or change the endpoint using a checkpoint`**

The disk is restored into a new VM with its own identity and domains. Processes do not carry over. Saved Codex/OpenCode credentials and project directories are reused, while the launchers adopt the new VM's configured endpoint. Source VM variables are not copied automatically; pass needed variables. Checkpoint creates opt in explicitly. The separate fork operation preserves the source VM's code endpoint and port.

**`OpenCode clients and remote servers`**

OpenCode means OpenCode V2: the cloud-agent image ships the official V2 `opencode`, and the CLI launches it directly. OpenCode 1 is no longer supported, and the earlier `--opencode2` edition flag is gone. An agent created from an older image whose `opencode` is still 1.x cannot run OpenCode sessions; launching or resuming one prints

Preferences, saved connections, and VM history recorded as `opencode2` by earlier CLI releases are read as OpenCode.

When a compatible OpenCode Desktop installation has an existing settings file or desktop database, Railway automatically saves the server URL, credentials, default server, and project in it. The final output confirms that configuration was updated; open `Railway: ` in Desktop's server picker. Both JSON settings and SQLite renderer state are supported, with backups of previous settings. You may need to restart OpenCode Desktop to load the updated configuration. Configuration failures are non-fatal and reported alongside the connection details; rerun the command to retry.

The CLI also prints the server URL, username, password, and project directory for manual setup, plus a Railway reconnect command: `railway code --opencode connect `. The matching local terminal client launches automatically inside the Railway CA frame. Interactive starts show provisioning and client setup in its loading pane, installing a missing client quietly. Reconnecting with `connect` offers to install a missing client first; declining leaves the server running and prints the connection details. Use `railway code get-config` to view saved connection and Desktop settings. Failed setup keeps its diagnostic output visible. Local clients are verified against the remote server's protocol and release.

New OpenCode agents are named `oc-railg-3ed`; Codex uses `codex-railg-3ed`, Claude Code uses `cc-railg-3ed`, Grok uses `grok-railg-3ed`, and Railway uses `rlwy-railg-3ed`: the first five letters/digits of the project name, lowercase, plus a random three-character suffix. When using your default cloud agents project, the label comes from the local repository or directory instead. Existing names are checked before creation; `--name` overrides the generated name. The same naming applies to `remote` and `railway ca desktop`.

`connect` discovers running OpenCode servers on agents you own. A server that an earlier CLI started as OpenCode 1 is not discovered or reconnected; create a new agent with `railway code --opencode --new`. One match connects directly; multiple matches show a `workspace/project/agent` picker. A name or ID targets an agent directly and can wake a saved server. Connecting also refreshes a compatible Desktop installation's configuration. Connecting never creates a new agent or installs a server on an unrelated box. In noninteractive terminals, the CLI still attempts Desktop configuration and prints connection details instead of prompting, installing software, or launching a terminal client; multiple matches require a name or ID.

Harness launches create a fresh VM; `--agent ` targets an existing one. For the local-client setup, `--dir` selects the remote project directory (default `/app`). OpenCode V2 uses its server's startup directory, so switching it requires a fresh agent. Setup uses the same generated credentials, HTTPS checks, provider sign-in behavior, skills, and MCP sync as Desktop. It saves settings in detected Desktop installations and prints them for manual entry. A running server and its password are reused. Use `railway ca sleep ` when finished.

Put harness-specific arguments after `--`, for example: `railway code --opencode -- run --standalone "explain this project"`.

**`Cloud agent bootstraps`**

Railway chooses a bootstrap for each new VM; the CLI does not list, save or select them. `railway code` and `railway ca create` never name one, and connecting to an existing VM preserves its disk.

The snapshot includes files and installed tools. Use an idempotent, non-blocking `/etc/railway/bootstrap/startup.sh` to restart local services on boot/wake, and `/etc/railway/bootstrap/AGENTS.md` for setup notes.

**`Cloud agents TUI`**

Press n in the tree to choose an agent for a new VM. The picker lists the agents, including ChatGPT Codex, and a Select Project field (p). Press Option+N on a VM, its session, or inside its focused terminal to open the same picker. It starts with the current VM's project and environment; launching creates a fresh machine.

Press Enter on an existing VM to reopen its primary coding agent terminal. The CLI uses that VM's configuration and session history to identify the agent; when it cannot, it asks you to choose without using or changing your default. Clicking the terminal pane only changes focus; connecting to an unopened thread still requires Enter or a double-click on that thread.

Drag the edge between the sidebar and terminal to resize the sidebar. Thread text and horizontal separators use the full available width. The sidebar has a solid dark grey background and a right border that defines its raised edge. The width is saved when you release the mouse and restored next time you open the CLI. A narrower terminal temporarily limits the displayed width without changing that preference. Press Escape during a drag to cancel it.

Launching a VM shows only its current preparation stage, in a fixed-width panel.

**`Codex with local terminal or Desktop clients`**

New Codex agents use the same naming rules as OpenCode, with a `codex-` prefix (for example, `codex-railg-3ed`). The generated name works with `connect`, `get-config`, and cloud-agent lifecycle commands; `--name` sets a custom name.

This prepares the VM, starts or reuses the authenticated backend App Server, verifies its public endpoint, registers SSH, and saves the remote project for Codex Desktop to import at its next startup. It then exits, leaving the backend running. It never prompts to install or launch a local terminal client. The results panel shows backend credentials, the SSH configuration file location, the Desktop project name, and commands to reconnect or retrieve the configuration.

Terminal setup carries your available local Codex sign-in and configured skills/MCP sync, starts App Server on the configured code port (default 4096, or 8080 for legacy connections), verifies its public WebSocket handshake, and automatically launches the local client inside the Railway CA frame. Tools, files, and threads live on the VM. Use `/resume` in Codex or select a conversation in the CA sidebar to reopen a remote thread. `connect` discovers running Codex servers; an explicit agent also wakes and restarts a previously configured server as needed. Click web links in the pane to open them in your browser, including shortened URLs and labeled links.

The remote terminal client uses a separate, persistent `CODEX_HOME` under `/.railway/codex-client//`. The VM owns its tools and sessions; local-only MCP servers, plugins, and hooks must not participate in remote startup. This also keeps the terminal's busy indicator and cancellation state consistent with the backend. Ctrl+C interrupts active work and exits when idle; Ctrl+D on an empty prompt detaches even during startup.

The terminal connection uses `wss://` through the agent's public domain. Its bearer token is passed to the local client through an environment variable. The remote server's token, PID, version, directory, and logs live under `/.railway/codex/`. Setup on an explicitly selected agent reuses its token and healthy server when the version is unchanged. An occupied port or a different running project directory requires another agent.

Setup and `connect` also register and verify the agent's SSH host in `/.ssh/config` as `railway-`, using the same registration as `railway ca desktop --codex`. Reconnecting upgrades the previous `railway-agent-` default in both SSH and Codex Desktop's saved config. They merge the connection and remote project into `/.codex/codex-app/config.json` (`$CODEX_HOME/codex-app/config.json` when set) in the background. Setup never launches or activates Codex Desktop; the app imports the saved configuration when you next start it. Find `Railway: ` in Codex Desktop's project sidebar. An existing custom SSH alias and project label are preserved. `connect` imports the server's actual working directory. You can use the same VM from the terminal and Desktop.

Server setup silently checks npm for the latest official Codex release and validates its authenticated App Server before replacing a running process. Versions are cached under `/.railway/runtimes/codex-server//`, with update diagnostics in `/.railway/codex/update.log`. A failed update preserves the existing server. `connect` keeps a running server's version; restarting a stopped server checks for updates. Terminal mode automatically finds or installs the exact matching local `@openai/codex` version using npm under `/.railway/runtimes/codex-client//`.

For scripts, `--connection-json` returns a single JSON object containing `schemaVersion`, agent identity, and connection `url`, `token`, `directory`, `version`, and `reused`. Progress goes to stderr.

Closing the local client leaves the server running. Use `railway ca sleep my-box` to stop compute, then `railway code --codex connect my-box` to wake and reconnect. Codex currently marks its remote App Server transport experimental.

Local connections enable automatic command permissions. Codex starts, resumes, and forks conversations with full VM access and approvals disabled, and OpenCode clients run with `--auto`. These settings also apply on reconnect. Codex records trust for the remote project directory, including a different repository selected when resuming a thread.

Fresh OpenCode launches open the native home/splash screen. A conversation is created when you submit a prompt; a launch with an initial prompt starts directly in that conversation. Connection details are shown before launch and again after the local client exits.

**`Cloud agent conversation history`**

In `railway ca` and the `railway code` frame, expand a cloud agent in the left list to browse its Claude, Grok, Codex, and OpenCode conversations. Select a title and press Enter to reopen that exact thread. Saved conversations remain available after their terminal exits; opening the list does not launch clients for them. A fresh harness pane starts as New Thread, then adopts the harness's generated title. [S] is reserved for direct VM shells; harness consoles, server processes, and provisioning commands do not get session rows. Conversation metadata is cached locally across restarts, including for sleeping VMs. Discovery runs at startup, when selecting or expanding a running machine, when Option+F / Alt+F reveals the sidebar, and on explicit refresh. Loaded rows, their order, expansion choices, and the selected conversation stay in place. The machine's status icon always represents its machine state.

Use Option+R / Alt+R to refresh agents and visible conversations from anywhere, including inside a session. It also finds agents in unopened projects; there is no separate discovery shortcut. Plain r refreshes the selected environment when the sidebar is focused.

Press x / X on a saved conversation to delete it from its harness. The row disappears immediately while native deletion runs in the background; failures restore the row and show an error. This deletes the saved conversation, rather than just disconnecting its terminal. Draft New Thread panes simply close, and [S] shell rows retain their end-session action.

There is no periodic account or VM-history polling. Codex and OpenCode title and activity changes come from their existing native-client connections. Output from an active SSH harness pane triggers a coalesced read of Railway's stored session reports, without opening another VM connection. An idle sidebar does not refresh history on its own; changes made elsewhere appear on the next explicit refresh.

Claude and Grok history is discovered directly on the VM over SSH, including conversations started outside Railway's launcher. Claude uses a pinned official Agent SDK, cached automatically on the VM when history is first discovered; Grok uses its saved `summary.json` metadata. Discovery respects `CLAUDE_CONFIG_DIR` and `GROK_HOME`, and filters hidden subagents and empty startup records. A temporary discovery failure retains previously loaded rows. Codex and OpenCode also expose their VM-local metadata indexes, so their history is available without a locally saved backend connection. OpenCode history saved as `opencode2` by earlier CLI releases is listed as OpenCode.

Selecting a Claude or Grok thread reconnects to its verified live terminal when available, or resumes its native UI from the recorded project and configuration directory. Claude background jobs use `claude attach`. Live metadata and hooks update thread status and associate native panes with their conversation IDs. Grok launches and resumed conversations use `--trust --always-approve` on the cloud VM, skipping folder-trust and tool-approval prompts. SSH autostart uses the same flags after the next `railway code` provision; local settings are unchanged. Native Codex and OpenCode client actions update the pane's exact conversation identity through a per-pane authenticated bridge. History belongs to the VM where it was saved; wake a sleeping agent before opening one of its threads.

### Add

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/add.rs)

Add a service to your project

**`Args`**

The name of the database to add

The name of the service to create (leave blank for randomly generated)

The repo to link to the service

Branch to deploy from when creating a service from a GitHub repo

The docker image to link to the service

Output in JSON format

### Bucket

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/bucket.rs)

**`Args`**

Environment name or ID

Bucket region: sjc (US West), iad (US East), ams (EU West), sin (Asia Pacific)

2FA code for verification (required if 2FA is enabled in non-interactive mode)

Reset S3 credentials and redeploy the services that reference the bucket

Use the read-only credentials, which cannot write or delete. With --reset, create or regenerate them.

Skip confirmation dialog when resetting credentials

2FA code for verification when resetting credentials

Output in JSON format. This includes access keys and secret keys.

Create a new bucket

Show or reset S3-compatible credentials

`access_suspended` — None when the API cannot tell.

What `bucket credentials --reset` is about to do. The read-only credentials are optional: a reset on a bucket without them creates them, and then no key stops working and nothing redeploys.

The lines printed once the reset is done.

The lines `bucket info` prints. A suspended bucket still reports its size and object count, so without the last lines it looks like a working one.

`async` — Whether the API says access to the bucket is suspended. A failed read or an answer of "cannot tell" is false: it only decides whether to warn.

`async` — The bucket's credentials, or its read-only ones with `read_only`. None when the API returns no set, as it does for a bucket without read-only credentials.

## Connect · Deploy · Deployment

### Connect

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/connect.rs)

Connect to a database's shell (psql for Postgres, mongosh for MongoDB, etc.)

**`Args`**

Environment to pull variables from (defaults to linked environment)

Project ID to use (defaults to linked project)

Tunnel to the database over SSH instead of a public TCP proxy. Works without a public domain; auto-enabled when the service has no public proxy URL.

Force the public TCP proxy path and never fall back to SSH.

Open the local tunnel without launching a database client. Prints connection details for external tools (TablePlus, DBeaver, pgAdmin,...) and holds the tunnel open until Ctrl+C. Implies --ssh.

Local port to bind for the SSH tunnel (defaults to an ephemeral port).

Connect with the database's read-only credential, which can read every table and change nothing. PostgreSQL and MySQL only for now. A database without the credential is offered one, and the connection opens once the credential works.

Add the read-only credential without asking when the database has none. Restarts a PostgreSQL database once; a MySQL one keeps running.

2FA code for verification when adding the read-only credential

Whether the URL's actual host is a Railway TCP proxy. This gates handing the URL to a database client, so it has to be a decision about the parsed host. A substring test over the whole URL is satisfied by userinfo, path, query, or fragment, which are all attacker-controlled by anyone who can write the service variable — the real host is then free.

Whether the service exposes a public TCP-proxy URL for this engine — the variable `connect`'s public path needs. Drives auto-fallback: when there's no public proxy, `connect` tunnels over SSH instead of erroring.

The `(public, private)` connection-URL variable names and the engine's in-container default port.

Whether `--read-only` meets a database that could have the credential and has none: the case it offers to add it in. Another engine is refused instead.

The arguments that make a client log in, run one statement and exit, on the engine that restarts to set the read-only credential up.

`async` — Waits, for a short while, until the client can log in: a database that was just given the read-only credential sets the user up a moment after it starts. Gives up quietly, so the client itself reports what is wrong.

How the database's engine gives it a read-only credential. None for the engines that have none: Redis and MongoDB so far.

The variables `connect` reads when asked for the read-only credential: its URLs take the place of the database's own, so the public proxy, the SSH tunnel and `--tunnel-only` all log in with it, in the same order of preference. No URL of the database's own is left in place: a database without a read-only public URL is reached over SSH, never as the read and write user.

Connect to the database through an SSH tunnel into the service's container, forwarding a local port to the engine's loopback listener. Needs no public domain or TCP proxy.

`async` — Open a local SSH tunnel to the database without launching a client, for pointing external GUI tools (TablePlus, DBeaver, pgAdmin,...) at a private-only database. Prints the connection details and holds the tunnel open until Ctrl+C.

Print the local tunnel's connection details in the shape GUI clients (TablePlus, DBeaver, pgAdmin,...) expect: host/port/user/password/db broken out, plus the full URL for tools that just want one string.

Reserve an ephemeral local port by binding then immediately releasing it so ssh can claim it for the `-L` forward. (Small TOCTOU window, same as any pick-a-free-port approach.)

Build the client invocation for the SSH path: rewrite the engine's private connection URL to point at the local tunnel (`127.0.0.1:`) while keeping credentials and database name intact. Returns the client binary, its args, and the remote (in-container) port the tunnel must reach.

Build the client binary, its arguments, and any environment it needs. The password never goes in the arguments. `/proc//cmdline` is readable by every local user, while `/proc//environ` is readable only by the process owner, so a credential in argv hands the database password to anyone sharing the host. Each client's documented credential environment variable is used instead and the password is stripped from the URL.

Parse the engine's private connection URL (falling back to the public one only for credentials) and rewrite host/port to the local tunnel endpoint. Returns the rewritten URL plus the in-container port the tunnel must reach.

### Deploy

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/deploy.rs)

Provisions a template into your project

**`Args`**

The code of the template to deploy

**`FetchAndCreateOptions`**

fetch database details via `TemplateDetail` create database via `TemplateDeploy` optionally wait for completion and link the new service

### Deployment

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/deployment.rs)

**`Args`**

List deployments for a service with IDs, statuses and other metadata

Upload and deploy project from the current directory

Redeploy the latest deployment of a service

Service name or ID to list deployments for (defaults to linked service)

Environment to list deployments from (defaults to linked environment)

Project ID or name to list deployments from (defaults to linked project)

Maximum number of deployments to show (default: 20, max: 1000)

## Dev · Domain · Link

### Dev

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/dev.rs)

Run Railway services locally

**`Args`**

Show verbose domain replacement info (for default 'up' command)

Start services (default when no subcommand provided)

Stop services and remove volumes/data

Configure local code services

Specific service to configure (by name)

Remove configuration for a service (optionally specify service name)

Environment to use (defaults to linked environment)

Output path for docker-compose.yml (defaults to /.railway/develop//docker-compose.yml)

Only generate docker-compose.yml, don't run docker compose up

Disable HTTPS and pretty URLs (use localhost instead)

Show verbose domain replacement info

Disable TUI, stream logs to stdout instead

Prompts user to select and configure multiple services at once

Returns a list of (port, service_names) for ports that have multiple services

Detects and resolves port conflicts. Returns true if conflicts were resolved, false if none.

Escape every value so Docker Compose treats it as a literal. Compose resolves `$VAR` / `${VAR}` in values against the environment of the process running `docker compose`, and doubling the dollar sign is the documented way to opt out. Applied once to the whole map, so a value that genuinely contains a dollar sign still arrives intact in the container.

### Domain

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/domain.rs)

Add, list, inspect, update, or delete domains for a service. Running without a subcommand preserves the original create behavior: - `railway domain` generates a Railway-provided service domain - `railway domain example.com` creates a custom domain

**`Args`**

The port to connect to the domain when creating a domain

The name of the service to manage domains for

`domain` — Optionally, specify a custom domain to use. If not specified, a domain will be generated. Specifying a custom domain will also return the required DNS records to add to your DNS settings.

List domains for a service

`Status` — Show status and DNS details for a domain

Domain name, URL, or domain ID

Delete a custom or service domain

Rename a Railway-provided service domain. Accepts a full service domain or host label.

`Certificate` — Manage custom domain certificates

`Retry` — Retry certificate issuance for a custom domain

### Link

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/link.rs)

Associate existing project with current directory, may specify projectId as an argument

**`Args`**

The team to link to (deprecated: use --workspace instead).

`restricted_environments` — Project environments the current user cannot access

## Logs · Metrics · Redeploy

### Logs

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/logs.rs)

Build a Railway query filter string from typed HTTP filter components.

**`Args`**

Service to view logs from (defaults to linked service). Can be service name or service ID

Environment to view logs from (defaults to linked environment). Can be environment name or environment ID

Show HTTP request logs

Show network flow logs

Show DNS query logs

`deployment_id` — Deployment ID to view logs from. Defaults to most recent successful deployment, or latest deployment if none succeeded

Output logs in JSON format. Each log line becomes a JSON object with timestamp, message, and any other attributes

Number of log lines to fetch (disables streaming)

Filter logs using Railway's query syntax

Filter HTTP logs by request method (requires --http)

Filter HTTP logs by status code, network flow logs by status (ok, dropped), or DNS logs by resolution status (ok, failed)

Filter HTTP logs by request path (requires --http)

Filter HTTP logs by request ID (requires --http)

Filter network flow logs by layer 4 protocol

Filter network flow logs by traffic direction

Filter network flow logs by peer service name/ID or a well-known peer (internet, dns, edge-proxy)

Filter network flow logs by peer kind

Filter network flow logs by whether packets were dropped

Filter network flow logs by source or destination port

Filter network flow logs by source IP

Filter network flow logs by destination IP

Filter network flow logs by source or destination IP

Filter network flow logs by drop cause

Filter DNS logs by domain, including its subdomains

Filter DNS logs by the exact name looked up

Filter DNS logs by record type (e.g. A, AAAA, CNAME, TXT)

Filter DNS logs by response code (e.g. NOERROR, NXDOMAIN, SERVFAIL)

Filter DNS logs by lookup zone

Always show logs from the latest deployment, even if it failed or is still building

Show logs since a specific time (disables streaming). Accepts relative times (e.g., 30s, 5m, 2h, 1d, 1w) or ISO 8601 timestamps (e.g., 2024-01-15T10:30:00Z)

Show logs until a specific time (disables streaming). Same formats as --since

### Metrics

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/metrics.rs)

View resource and HTTP metrics for a Railway service

**`Args`**

Service to view metrics for (defaults to linked service)

Show metrics for all services in the project

Environment to view metrics for (defaults to linked environment)

Time window start. Accepts relative (1h, 6h, 1d, 7d) or ISO 8601. Default: 1h

Time window end. Same formats as --since. Default: now

Show only CPU metrics

Show only memory metrics

Show only public network traffic (egress/ingress)

Show only volume/disk metrics

Show only HTTP metrics

Output raw time-series data points instead of summaries

Live dashboard mode — continuously refresh metrics in a TUI

Filter HTTP metrics by request method (requires --http)

Filter HTTP metrics by request path (requires --http)

True when user explicitly set filter flags (vs showing everything by default)

Pad a string to `width` using its visible length (ignoring ANSI codes).

Print a resource metric line in columnar format with optional utilization coloring.

Color a string based on utilization percentage: green (&lt;60%), yellow (60-85%), red (&gt;85%)

Detect the database type from the source image string.

### Redeploy

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/redeploy.rs)

Redeploy the latest deployment of a service By default the existing build or image is redeployed as-is. Pass `--from-source` to pull the latest commit or image from the configured source instead, or `--commit ` to deploy one specific commit once, without pinning it in the environment config.

**`Args`**

The service ID/name to redeploy from

Environment to redeploy in (defaults to linked environment)

Pull and deploy the latest commit or image from the configured source, instead of redeploying the existing deployment

Deploy a specific commit from the connected repository once, without pinning it

What `railway redeploy` is being asked to do, fully resolved.

Redeploy the deployment with this id as-is.

Pull the latest commit or image from the configured source.

One-off deploy of a specific commit.

Trims, lowercases and checks that `input` looks like a git commit SHA: 7 to 40 hex characters. Whether the commit exists is up to the server.

Short form of a SHA for messages, matching what git shows by default.

## Run · Service · Stack

### Run

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/run.rs)

Run a local command using variables from the active environment

**`Args`**

Service to pull variables from (defaults to linked service)

Skip local develop overrides even if docker-compose.yml exists

Args to pass to the command

### Service

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/service.rs)

**`Args`**

`service` — The service ID/name to link (deprecated: use 'service link' instead)

List services in the current environment

Delete a service from an environment

Link a service to the current project

Connect or disconnect a service source

Show deployment status for services

View logs from a service

Restart the latest deployment of a service

Scale a service across regions

Manage files in a service filesystem

Service name or ID (defaults to linked service)

`service` — The service ID/name to link

Connect a service to a GitHub repo or Docker image

Disconnect the service from its current source

Environment to use for resolving the service (defaults to linked environment)

GitHub repo to connect, in owner/repo format

Branch to deploy from when connecting a GitHub repo

Docker image to connect, e.g. nginx:latest

Environment to list services from (defaults to linked environment)

Service name or ID to delete (defaults to linked service)

Environment to delete the service from (defaults to linked environment)

Legacy `status --all` output shape. Preserved so scripts parsing the deprecated command's JSON don't break.

Service name or ID to show status for (defaults to linked service)

Deprecated: use `railway service list` instead. Kept for backwards compatibility.

Environment to check status in (defaults to linked environment)

`async` — Emit a granular telemetry event distinguishing the source *kind* on `service source connect|disconnect`. The `commands!` macro already fires a generic `service` / `source:connect` event, but it only sees the clap subcommand path — not the `--repo` vs `--image` argument. That makes a GitHub integration indistinguishable from a Docker-image source in the funnel (the reason CLI-driven GitHub connects were invisible in agentic-signup analysis). This additive detail event — same pattern as the per-tool MCP and per-stage SSH events that sit alongside the macro's command-level event — records only the source kind. Deliberately carries NO repo name: `owner/repo` can reveal private repo and org names, and the kind is all the funnel needs.

### Stack

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/stack.rs)

Run a project's services on this machine from its Railway file (experimental)

**`Args`**

Build and start the project's services, starting the local engine if it is not running

Stop the project's services and the local engine

Show the local engine and the state of each service

Show the recent output of a service, or of every service

Run a command inside a running service's container

Run a cron service's job once now, and exit with its exit code

Set the command a service runs here, run it as built, or go back to the engine's choice

Run the local engine in the foreground (for Railway's tools)

Relay JSON lines on stdin and stdout to the local engine (for Railway's tools)

The project's directory (default: the current directory)

The project's directory, as `--dir` gives it

Leave the engine running in the background and return once the services are up (exit 1 if they fail)

Start only this service (repeat for more); default: every service in the Railway file

Print the result as JSON on stdout (progress still goes to stderr)

Print the engine's answers as JSON

Keep watching, printing again whenever something changes (Ctrl-C to stop)

`service` — The service (default: every service)

Keep printing new output (Ctrl-C to stop)

How many recent lines of each service (at most 400)

`service` — The service whose container runs the command

The command and its arguments, after `--`

`service` — The cron service whose job runs

The command the service runs, after `--`

Run the service as built, with no dev command

Go back to the command the engine chooses

Print the engine's answer as JSON

The client side of the engine's socket, and the engine's own entry points.

What `railway version --json` says of the engine: what `serve --version-json` prints.

How long a just-started engine has to answer on its socket.

How often a bring-up or a followed log is read again.

An engine answering on its socket.

`async` — The engine serving this project now, if one answers.

`async` — One request on the engine's `/v1` door (`GET` with no body): the status and the reply's JSON.

`async` — A request that must succeed: its reply, or the engine's error in its own words.

`async` — The engine's process id, as it says it (`GET /v1`).

A path segment: anything but letters, digits and `-._` percent-encoded.

The bring-up job as the engine reports it (`GET /v1/up`).

The bring-up was refused before it began (nothing was built or started).

`async` — Reads the job until it ends, saying each service's change of phase on stderr. Returns the job and its JSON.

Starts `railway stack serve` for the project in its own process group (a Ctrl-C in this terminal is not its), its output appended to the engine's log in the project's state directory.

The most the engine's log grows to across starts: at each start a log past it becomes `.1` (replacing an older one) and a new log begins, so about twice this is kept.

The engine's log, opened to append, readable by this user only. A link there (a project could carry one pointing at a file of the person's) is never followed: the open fails.

Asks a process to end (SIGTERM). False when it could not be asked.

`async` — Asks the engine this command started to end, and kills it if it has not within 30 s.

`async` — `{ engine, state, bringUp }`: the engine's identity, status and its bring-up job, each `null` when there is none.

The longest one command may run.

A run's `output` on stdout, ended with a newline.

The body of `PUT /v1/services//dev`: one word is a whole command line; more are quoted for a shell.

What the engine says the service now runs, in plain lines; `Err` when it was not set or did not come up.

`async` — The engine runs the job to its end (or to the call's limit) and answers once, with all its output: there is nothing to stream.

How a job's run ended, from the engine's answer to `POST /v1/runs { job }`.

`exit` — The job's exit code, or why there is none.

Windows: the engine needs Unix sockets and is not compiled. Every `railway stack` command, the hidden `serve` and `relay` included, says so in one sentence and exits 1.

Whatever the engine's commands were given: nothing of it is read.

## Status · Up · Variable

### Status

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/status.rs)

Show information about a Railway project

**`Args`**

Project ID/name to inspect (defaults to linked project)

Environment to inspect for human-readable resource details

### Up

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/up.rs)

Upload and deploy project from the current directory. If you're not signed in, signs you in or creates a Railway account (single unified OAuth flow — new accounts are created on the fly) via a browser, or a device code on SSH/headless sessions, then chains into project + service creation and deploy. Pair with -y to skip the surrounding prompts in scripted or agent-driven contexts.

**`Args`**

`detach` — Don't attach to the log stream — start the deploy and return immediately. Use --no-wait as the alternate name in scripted flows. Combine with -y for fully unattended runs.

`yes` — Accept all defaults — skip the auth confirm prompt for unauthed users and skip the project-name prompt when creating a new project from this directory. OAuth itself still needs a human (browser, or device code on SSH/headless); -y just removes the surrounding prompts.

`ci` — Stream build logs only, then exit (equivalent to setting $CI=true).

`service` — Service to deploy to (defaults to linked service)

`environment` — Environment to deploy to (defaults to linked environment)

`project` — Project ID to deploy to (defaults to linked project)

`workspace` — Workspace to create a new project in (first-run / --new). Auto-selects if you only have one; otherwise prompts.

`new` — Create a NEW project + service from this directory and deploy it, even if one is already linked. Implied on a cold/unauthenticated first run, and for `-y` when nothing is linked.

`name` — Name for a newly created project (defaults to the current directory's name). Only used when creating a new project.

`no_gitignore` — Don't ignore paths from.gitignore

`path_as_root` — Use the path argument as the prefix for the archive instead of the project directory.

`json` — Output logs in JSON format (implies CI mode behavior)

`message` — Message to attach to the deployment

`website` — Deploy this directory as a Website: a static site, or a site with a server, served from Railway's edge. Creates a Website service when the target service doesn't exist.

`async` — HTTP-polling fallback for the deploy verdict, for when the WebSocket subscriptions can't connect at all. Plain POSTs ride the same path the upload just used, so they work whenever the deploy could start in the first place. Exits the process once the deployment reaches a terminal state — mirroring what the status subscription would have done.

Tell the user which symlinks were left out of the upload because they resolve outside the project or into `.git` or `node_modules`. Written to stderr so `--json` output on stdout stays machine-readable.

The name of the directory being deployed, used to name a new service.

`async` — The Website service `railway up --website` deploys to: the service named by `--service`, else the linked one, else the one named after the directory. When none of them exists, a Website with that name is created. Returns the service's ID, and whether it was created.

`async` — Creates a Website service in one environment of a project, and returns its ID.

`async` — Drop into the login flow when the user isn't signed in. Sign-up and sign-in go through the same OAuth surface, so we don't bother prompting the user to declare which they're doing — the backend detects fresh accounts on its own (from durable compliance state — a CLI client that hasn't accepted ToS/Fair-Use yet) and adapts the consent screen + post-auth landing accordingly.

What an interactive human chooses when `railway up` runs in a directory with no linked project and creation wasn't implicitly authorized (agents / `-y` / just-signed-up are handled before this).

Offer create / link / cancel when there's no linked project. Returning users (wrong dir, fresh clone, moved dir) can pick "Link" instead of being railroaded into a duplicate project.

`async` — Create a brand-new project + service from the current directory and deploy it (the `up --new` path, and the cold-start / `-y`-with-no-link path). Creates the project, bundles + uploads the directory, links the project and service to the cwd, and streams the build to completion.

Spinner for one step of the create-and-deploy flow, or `None` in JSON mode (machine consumers get the structured result instead; indicatif already no-ops when stderr isn't a terminal).

Print the end-of-run summary: the running URL when one exists, a hint to add one when it doesn't, and the project + dashboard link so an agent (or human) has something concrete to hand back. We never auto-generate a domain — exposing a service publicly is the user's call (`railway domain`). `completed` distinguishes a deploy that reached SUCCESS from a --detach run where the build was only queued.

### Variable

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/variable.rs)

Manage environment variables for a service

**`Args`**

The service to show/set variables for

The environment to show/set variables for

Show variables in KV format. This prints raw values.

Set a variable with the value read from stdin (legacy, use 'variable set --stdin' instead)

Output in JSON format. Variable list JSON includes raw values.

Skip triggering deploys when setting variables

List variables for a service

Bulk-edit variables in $EDITOR, then confirm an IaC-style diff

The service to list variables for

The environment to list variables from

Output in JSON format. This includes raw values.

Variable(s) in KEY=VALUE format, or just KEY when using --stdin

The service to set the variable for

Skip triggering deploys when setting the variable

`key` — The variable key to delete

The service to delete the variable from

The environment to delete the variable from

The service to edit variables for

Skip the confirmation prompt and apply the diff

Skip triggering deploys when applying variable changes

Show plaintext values in the diff instead of redacting them

Offline prototype: edit fixture variables and print the would-be apply (no API)

Allow destructive deletes in non-interactive or agent sessions

## Volume · Authoring · Migrate

### Volume

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/volume.rs)

**`Args`**

The mount path of the volume

The ID/name of the volume you wish to delete

The ID/name of the volume you wish to update

The new mount path of the volume (optional)

The new name of the volume (optional)

Detach a volume from a service

The ID/name of the volume you wish to detach

Manage files in a volume

The ID/name of the volume whose files you wish to manage

Browse files in a volume interactively

The ID/name of the volume you wish to browse

The directory path on the remote server to open

Editor command to use when editing files

Attach a volume to a service

The ID/name of the volume you wish to attach

A human-readable label for a volume's state, used in JSON output.

A colored label for a volume's state, used in the human-readable output.

### Authoring

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/config/authoring.rs)

Authoring language for `.railway/railway.{ts,py,go}`. Never inferred from the application repo (`package.json`, `go.mod`, …). Once one of those files exists, every command that writes config must use it.

### Migrate

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/config/migrate.rs)

**`MigrateArgs`**

Write `.railway/railway.ts` (default is dry-run). This only touches the filesystem. Services keep reading Config as Code until you run `railway config migrate cutover`.

Print the full generated authoring file instead of a summary.

Delete discovered `railway.json` / `railway.toml` from disk. Push the deletions only after cutover; the platform reads them until then.

Migrate only the service with this name in the linked environment.

Authoring language to emit: `ts` (default), `py`, or `go`.

Who owns service variables: `managed` or `unmanaged`.

Switch services off Config as Code so IaC can manage them. Saves a snapshot of the current config-file paths so the switch is reversible.

Restore the Config as Code paths saved by the last cutover.

Show migration progress: which services still read Config as Code.

Cut over only this service.

Skip the confirmation prompt.

`async` — Discover Config as Code files and write `.railway/railway.ts`. Filesystem only — the remote cutover is a separate, reversible step so a generate can never leave a service with neither config.

Short, scannable preview of what migration found and generated. The full file is written on apply, or printed with `--show`. Columns are padded on the plain strings before coloring so ANSI codes don't break alignment.

A one-line summary of what a Config as Code file carries into IaC.

The platform stores `configFile` as repo-root-relative, but users commonly write a leading `/` (or `./`). Strip those so `root.join(rel)` doesn't discard `root`. Returns `None` for paths with `..` segments or, on Windows, a `:` (a drive or other prefix).

Returns a bare replica count the pull renderer cannot emit (`replicas: N` with no region). Region placement is written onto the graph instead.

A service in the linked environment that still reads Config as Code.

An empty path means the service reads a root config file it auto-detected.

`async` — Evaluate the authoring file to learn which services (and databases) it declares, so cutover never touches a service that hasn't been migrated yet.

`async` — Switch the declared services that still read Config as Code over to IaC. `assume_yes` skips the final confirmation (the caller already confirmed), but the affected services and the warning are always shown first.

## Mod · Partials · Runner

### Mod

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/config/mod.rs)

Manage Railway configuration and IaC ownership

**`Args`**

Preview the changes Railway would make from the authoring file without applying them

Staged Railway configuration changes are not available yet; use `railway config plan` or `railway config apply`

Apply the changes from the authoring file to the linked Railway project

Create.railway/railway.ts (or.py /.go) for this repo or import from the linked project

Translate railway.json / railway.toml into an authoring file

List, release, or transfer named IaC partial ownership without changing resources

Path to the Railway configuration file. Defaults to nearest.railway/railway.{ts,py,go}.

Environment name or ID. Defaults to the linked environment.

Project name or ID. Defaults to the linked project. A pin in the file still wins.

Output raw runner JSON.

Confirm prompts and proceed non-interactively.

Allow destructive applies in non-interactive or agent sessions.

Ask Railway to decrypt variables while planning, when authorized.

Include generated graph TypeScript types in runner output.

Optional TypeScript runner binary. When set, plan/apply use railway-iac-ts instead of the CLI engine.

Show full change details.

Exit 2 when changes are pending, 0 when none (plan only). For CI gating.

Print variable values in the plan instead of redacting them.

Write a pinned plan artifact. Plan only.

Apply this pinned plan without re-evaluating the authoring file. Apply only.

Tree written into `--out`. Defaults to `git rev-parse HEAD:.railway`.

Overwrite an existing authoring file.

Who owns service variables when importing: `managed` or `unmanaged`.

Project name or ID. Defaults to the linked project.

Write the project UUID into the file so a later plan refuses another link.

Output raw imported graph JSON instead of writing files.

Omit unknown imported variables instead of rendering them as preserve().

Decrypt and inline non-sealed variable values into the authoring file.

Inline variables whose value is only Railway references (`$ `); every other value stays preserve().

Ask an agent to turn imported state into idiomatic authoring code.

True when every component under `root` is a real directory rather than a symlink. The path components here come from the checked-out repository, and this runs before the requested command, so a link anywhere in the chain would redirect the cleanup at a directory outside the project.

Writes each function's decoded source beside the config file, at the `codeFile` path the rendered `fn()` references. The config file is already written, so an existing source file is overwritten rather than refused: the two always travel together.

`stale` — `functions/*.ts` from an earlier pull that no function on Railway matched this time. Never deleted: the user decides.

Which variable values `config pull` writes; anything not written is preserve().

Downgrades every variable whose value is not made only of references to preserve().

The image of a database that runs as part of an HA cluster.

`helper` is `service` or `fn`; both take the same config shape.

Where `config pull` keeps a function's source, relative to the config file.

`relative_path` — `functions/.ts`, the `codeFile` the generated config references.

Functions whose start command decodes to source, keyed by resource address. A function whose command does not decode stays a plain `service()` with the raw `start`, so nothing is silently lost.

Service names are free text; the file name keeps letters, digits, `-`, `_` and `.`, and never starts with a dot.

The `fn()` body: the code file first, then the live runtime image so the next plan does not re-pin the SDK's default tag, then everything `service()` would render except the encoded start command, which the SDK derives from the file. The TypeScript and Go SDKs take `codeFile` and an explicit `source`; the Python SDK takes `code_file` and `runtime="bun:"` (it rejects `source` next to `code_file`).

The Python SDK's `runtime` for a live function image: `bun:1.2.16` for `ghcr.io/railwayapp/function-bun:1.2.16`. Images outside the `function-` family are left to the SDK default.

Only the switches that are on: Railway serialises an untraced service without a `tracing` block, and a plan treats a false switch as absent.

Only while caching is on, and only the knobs that differ from the edge defaults: Railway serialises an uncached service without a `cdn` block, and a plan treats a default knob as absent.

Discover IaC authoring files (`.ts` / `.py` / `.go`). Prefer a single file; when multiple exist, callers should error.

### Partials

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/config/partials.rs)

List partials and their owned resource addresses in the linked environment

Release selected resources, or the entire partial when --resource is omitted

Transfer selected resources, or the entire source when --resource is omitted

Output the complete address-to-owner map as JSON

Named partial to release; use `railway config partials list` to discover names

Named partial that currently owns the resources

New or existing named partial to receive ownership

Exact owned address (for example service.api); repeat to select several. Omit for all.

Preview exact affected addresses without changing ownership

Confirm the ownership change and proceed non-interactively

Output JSON and proceed without prompting, as with `railway config apply --json`

Require the configEtag from `list`, or baseConfigEtag from a previous --dry-run

### Runner

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/config/runner.rs)

Preview or stage Railway IaC changes from.railway/railway.ts

**`Args`**

Path to the Railway IaC file. Defaults to nearest.railway/railway.ts resolved by the runner.

Stage the proposed ChangeSet in Backboard.

Ask Backboard to decrypt variables while planning, when authorized.

Path to the TypeScript IaC runner. When set (or RAILWAY_IAC_TS_BIN / RAILWAY_IAC_ENGINE=ts), plan/apply use railway-iac-ts. Default is the CLI-native engine.

Exit 2 when a plan has pending changes, 0 when none (plan only). For CI gating.

Apply a pinned plan artifact without re-evaluating the authoring file.

Tree hash written into `--out`. Defaults to `git rev-parse HEAD:.railway`.

Terraform-style `-detailed-exitcode`: on a successful `plan`, exit 2 if changes are pending (0 if none). Opt-in via --detailed-exit-code, so default behavior is unchanged and existing CI keeps working. Errors still surface as a non-zero failure through the normal path; this only distinguishes no-changes from changes.

`project` is `--project`: with it, an unlinked directory is not an error.

`async` — `--project` replaces the linked project. A file pin is still checked later. Switching projects requires `--environment`, because the linked environment belongs to the old project. A project token cannot leave its project.

`async` — `--environment` replaces the linked environment for eval, fetch, and apply. A project token cannot read other environments, so a different target fails before the list query.

The directory the runner search is allowed to reach: the enclosing git repository, or `start` itself when there isn't one. Without a bound the search reaches `/`, so on a shared host any writable ancestor — a CI workspace root, `/tmp` — can offer the binary we are about to execute.

Whether `path` is writable by anyone other than its owner. A runner sitting in a group- or world-writable directory can be replaced by another local principal between now and exec, so it is not a trustworthy candidate.

Terraform-style one-line summary printed atop the change list.

The error the command exits with. It lists the diagnostics only when nothing has printed them (`--json`), so a reason is never shown twice.

A diagnostic as printed after its "Error" or "Warning" label, which already says the severity.

Source code diffs ride along as `+ `/`- ` prefixed details; everything else is a `path (before → after)` line.

## Mod · New · Build logs

### Mod · Commands

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/environment/mod.rs)

**`Mod`**

Create, delete or link an environment

**`Args`**

Link an environment to the current project

Create a new environment

`name` — The name of the environment to create

The name/ID of the environment to duplicate

`environment` — The environment to delete

Edit an environment's configuration

Project ID/name to edit (defaults to linked project)

The environment to edit (defaults to linked environment)

Commit message for the changes

Stage changes without committing

Environment to show config for (defaults to linked)

List all environments in the project

Show only ephemeral (PR) environments

Hide ephemeral (PR) environments

**`EnvironmentConfigOptions`**

Configure a service using dot-path notation Format: --service-config Examples: --service-config backend variables.API_KEY.value "secret" --service-config api deploy.startCommand "npm start" --service-config web source.image "nginx:latest"

Get all service configs, including those converted from --service-variable

### New

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/environment/new.rs)

`async` — Collects service configuration changes either interactively or from CLI flags. Returns an EnvironmentConfig with only the changed fields set.

Parse --service-config flags into EnvironmentConfig

Get a display-friendly field name from a config path - "variables.X" or "variables.X.value" -&gt; "variables" - "deploy.startCommand" -&gt; "startCommand" - "source.image" -&gt; "image"

`async` — Interactive flow for collecting service configurations If `existing_config` is None, fetches the current environment config

Get service instances for an environment

`async` — Apply environment configuration changes via the API

Merge two EnvironmentConfigs, with override_config taking precedence

Deep merge two JSON values, with right taking precedence

### Build logs

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/up/build_logs.rs)

Keep live output open after FAILED, then replay the subscription's tail on the same socket until error logs settle or finalization times out. Repeated replays catch late entries behind the server's timestamp cursor without an HTTP build-log query.

Return whether the event is new, independently of display deduplication.

## Deployment events · Files · Sftp

### Deployment events

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/up/deployment_events.rs)

Live event details supplement the verdict; they never determine the exit code. Keep them available during build-log recovery and HTTP status polling.

### Files

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/volume/files.rs)

Download a file or directory

Upload a file or directory

List files in a directory

The path on the remote server to download from

The path to save the download

Replace LOCAL_PATH if it already exists

Concurrent file downloads when REMOTE_PATH is a directory

The local file or directory to upload

Replace REMOTE_PATH if it already exists

Concurrent file uploads when LOCAL_PATH is a directory

The directory path on the remote server to list

The path on the remote server to delete

The current path on the remote server

The new path on the remote server

### Sftp

[Source · railwayapp/cli](https://github.com/railwayapp/cli/blob/master/src/commands/volume/sftp.rs)

`async` — Creates (or reuses) the local folder a directory download writes into.

Accepts a server-supplied directory entry name only if it is a single ordinary path component, so joining it onto a local directory cannot escape that directory. Rejects `.` / `..`, anything containing a separator (`/` on every platform, and `\` because Windows treats it as one), absolute and drive-qualified forms, and Windows alternate data streams.

SSH relay endpoint for the current environment (host, port). Tracks the same env switching as `Configs::get_backboard()`; the develop relay listens on 2222.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- railwayapp/cli contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
