# Claude Code Cheat Sheet

Use CLAUDE.md to define repository conventions and guide a test-first Python refactor.

Use a fresh workspace and Python 3.12. The local tests need no assistant account. For the optional interactive exercise use a configured Claude Code installation and review what files are in the workspace before starting.

## Claude Code commands

Use the official Claude Code CLI in a disposable trusted project. The Python companions need no third-party dependencies. Agent calls may transmit context and consume usage. Inspect local instructions and integrations before signing in.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://code.claude.com/docs/en/cli-reference) · 30 commands

### Prepare the workspace

**Check** · Use Python 3.12 for the included fixtures. Confirm the interpreter before installing dependencies.

```bash
python --version
```

**Change** · Create a clean environment in the extracted examples folder to avoid dependency conflicts.

```bash
python -m venv .venv
```

**Change** · Select the environment in Bash. Run the remaining Python commands in this shell.

```bash
source .venv/bin/activate
```

**Check** · Verify that the shell resolves Python to the intended virtual environment.

```bash
python -c 'import sys; print(sys.executable)'
```

**Check** · Check the working tree before introducing generated files.

```bash
git status --short --branch
```

**Check** · Review the scope of any unstaged edits before another agent turn.

```bash
git diff --stat
```

**Check** · Detect whitespace problems in the proposed patch.

```bash
git diff --check
```

**Check** · Review staged source privately before committing a change.

```bash
git diff --cached
```

**Check** · Record the starting revision for later comparison.

```bash
git log -1 --oneline
```

**Check** · Inspect tracked paths before sharing any repository context.

```bash
git ls-files
```

### Run the three included examples

**Change** · Check syntax before running the instructions.py example. This does not execute application logic.

```bash
python -m py_compile instructions.py
```

**Change** · Create a project brief. The script creates one file and refuses to overwrite an existing brief.

```bash
python instructions.py
```

**Change** · Check syntax before running the contract.py example. This does not execute application logic.

```bash
python -m py_compile contract.py
```

**Change** · Specify a regression test. All six inputs meet the contract.

```bash
python contract.py
```

**Change** · Check syntax before running the report.py example. This does not execute application logic.

```bash
python -m py_compile report.py
```

**Change** · Read a JSON review result. The fixture prints a review message. Live mode needs an authenticated Claude Code session.

```bash
python report.py
```

### CLI and sessions

**Check** · Record the agent build alongside a test report.

```bash
claude --version
```

**Check** · Review available session, model and permission controls.

```bash
claude --help
```

**Change** · Authenticate through the official interactive flow.

```bash
claude auth login
```

**Check** · Verify account status without pasting credentials into a prompt.

```bash
claude auth status
```

**Check** · Inspect configured integrations privately before providing project context.

```bash
claude mcp list
```

**Change** · Start an interactive planning session for the current trusted directory.

```bash
claude --permission-mode plan
```

**Change** · Select an existing conversation whose context you intend to reuse.

```bash
claude --resume
```

### Bounded requests

**Change** · Issue a single explanatory request with built-in tools disabled.

```bash
claude -p "What is a Python assertion?" --tools ""
```

**Change** · Request a JSON result envelope for automation.

```bash
claude -p "Give one test case for a count parser" --tools "" --output-format json
```

**Change** · Inspect incremental event records. Keep verbose output private.

```bash
claude -p "Explain integer bounds" --tools "" --output-format stream-json --verbose
```

**Change** · Limit the available built-in tools to file reading during a planning review.

```bash
claude -p "Suggest tests for contract.py" --tools Read --permission-mode plan
```

**Change** · Cap the number of agent turns in a short review.

```bash
claude -p "Explain the test fixture" --tools Read --max-turns 2
```

**Change** · Pass a synthetic question to the authenticated CLI and parse its JSON result.

```bash
RUN_LIVE=1 python report.py
```

**Change** · End the current CLI login session.

```bash
claude auth logout
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

### 1. Create a project brief

Write a minimal CLAUDE.md in a clean project. Define a reproducible test command and the intended change boundary. The instructions guide the agent but do not enforce access controls.

Save as instructions.py and run python instructions.py.

```python
from pathlib import Path

p = Path("CLAUDE.md")
with p.open("x", encoding="utf-8") as f:
    f.write("# Project checks\nRun python contract.py after edits.\n"
            "Keep the parse_count signature and reject negative counts.\n")
print(p.resolve())
```

> **Expected result** · The script creates one file and refuses to overwrite an existing brief.

### 2. Specify a regression test

This executable contract accepts positive integers and zero, rejects booleans and negative values, and fails on unexpected behavior. Ask Claude Code to explain why bool needs explicit handling.

Save as contract.py and run python contract.py.

```python
def parse_count(x):
    if type(x) is not int or x < 0:
        raise ValueError("Expected a nonnegative integer")
    return x

for x in (0, 3):
    assert parse_count(x) == x
for x in (True, -1, "3", None):
    try:
        parse_count(x)
    except ValueError:
        continue
    raise AssertionError(x)
print("6 checks passed")
```

> **Expected result** · All six inputs meet the contract.

### 3. Read a JSON review result

The fixture exercises JSON parsing offline. Live mode sends only an explicit synthetic question from a trusted directory with tools disabled. Check both the process exit status and the result envelope.

Save as report.py and run python report.py.

```python
import json, os, subprocess

cmd = ["claude", "-p", "Why reject bool when validating an integer in Python?",
       "--output-format", "json", "--tools", ""]
raw = '{"is_error":false,"result":"Check bool before accepting an integer."}'
if os.getenv("RUN_LIVE") == "1":
    raw = subprocess.run(cmd, text=True, timeout=120, capture_output=True,
                         check=True).stdout
result = json.loads(raw)
if result.get("is_error"):
    raise RuntimeError("Review failed")
print(result["result"])
```

> **Expected result** · The fixture prints a review message. Live mode needs an authenticated Claude Code session.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `CLAUDE.md` | Project-level guidance |
| `/memory` | Inspect loaded instructions |
| `git diff` | Review working tree changes |
| `unittest` | Verify observable behavior |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Run the local checks from that folder.

## Worked example

### `CLAUDE.md`

```markdown
# Working agreement

Use only the Python standard library.
Preserve the order of the first occurrence of each tag.
Treat tags as case-insensitive and skip blank entries.
Run python check.py after changes.
Ask before changing the public function signature.
```

Start Claude Code in the project directory with `claude`. Check the active guidance with `/memory`. Ask for a plan to normalize tags in a single pass while preserving display capitalization.

## Verify the result

### `tags.py`

```python
def clean(tags):
    result = []
    seen = set()
    for raw in tags:
        label = raw.strip()
        key = label.casefold()
        if key and key not in seen:
            seen.add(key)
            result.append(label)
    return result
```

```bash
python -c "from tags import clean; print(clean([' AI ', 'ai', 'Cloud']))"
```

The result is ['AI', 'Cloud']. A set supports membership checks and a separate list preserves first-seen order. The key is normalized without replacing the original display text.

## Run the final check

### `check.py`

```python
import unittest
from tags import clean

class Tags(unittest.TestCase):
    def test_order_and_case(self):
        self.assertEqual(clean(["Z", " a ", "A", "z"]), ["Z", "a"])

    def test_unicode(self):
        self.assertEqual(clean(["Straße", "STRASSE"]), ["Straße"])

    def test_empty(self):
        self.assertEqual(clean([" ", ""]), [])

if __name__ == "__main__":
    unittest.main()
```

```bash
python check.py
```

The Unicode case checks a distinction between lower and casefold. Run these tests before and after any assistant edit. Compare the proposed diff against the requested behavior.

## Practice exercise

Ask for an iterator variant that yields each new tag immediately. Preserve clean as a wrapper returning a list and add a generator-input test.

## Troubleshooting

**Guidance missing** — Confirm the session opened in the project directory containing CLAUDE.md.

**Unstable order** — Look for a conversion that returns list(set(tags)). Use the set only for membership checks.

## Official documentation

[Claude Code reference](https://code.claude.com/docs/en/memory)


## Practice lab

### A refactor changes behavior outside the requested function

Save a baseline test result and list the permitted files. Ask for a plan before editing. Review the diff, run a focused regression and check the full suite. When automating the same review with the Agent SDK, capture tool results and explicit stop conditions.

## Claude Agent SDK for Python

The command-line exercise above uses Claude Code directly. The Agent SDK below exposes programmable sessions and tools for a Python application.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Query

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/query.py`

Query Claude Code for one-shot or unidirectional streaming interactions.

This function is ideal for simple, stateless queries where you don't need bidirectional communication or conversation management. For interactive, stateful conversations, use ClaudeSDKClient instead.

Key differences from ClaudeSDKClient: - Unidirectional: Send all messages upfront, receive all responses - Stateless: Each query is independent, no conversation state - Simple: Fire-and-forget style, no connection management - No interrupts: Cannot interrupt or send follow-up messages

When to use query(): - Simple one-off questions ("What is 2+2?") - Batch processing of independent prompts - Code generation or analysis tasks - Automated scripts and CI/CD pipelines - When you know all inputs upfront

When to use ClaudeSDKClient: - Interactive conversations with follow-ups - Chat applications or REPL-like interfaces - When you need to send messages based on responses - When you need interrupt capabilities - Long-running sessions with state

`options` — Optional configuration (defaults to ClaudeAgentOptions() if None). Set options.permission_mode to control tool execution: - 'default': CLI prompts for dangerous tools - 'acceptEdits': Auto-accept file edits - 'plan': Plan-only mode (no tool execution) - 'bypassPermissions': Allow all tools (use with caution) - 'dontAsk': Deny anything not pre-approved by allow rules - 'auto': A model classifier approves or denies each tool call Set options.cwd for working directory.

`transport` — Optional transport implementation. If provided, it is used instead of the default subprocess transport: the SDK calls its `connect()`, delivers the prompt over `write()`, and sends hooks, agents, and the other initialize-request settings through the control protocol. Command-line options in `options` (model, cwd, permission mode, tools, and the other fields the subprocess transport turns into CLI flags) are not applied to a custom transport, and store-backed session resume is skipped.

Yields: Messages from the conversation

## Claude agent SDK · Client

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/client.py`

**`ClaudeSDKClient`**

Client for bidirectional, interactive conversations with Claude Code.

This client provides full control over the conversation flow with support for streaming, interrupts, and dynamic message sending. For simple one-shot queries, consider using the query() function instead.

Key features: - Bidirectional: Send and receive messages at any time - Stateful: Maintains conversation context across messages - Interactive: Send follow-ups based on responses - Control flow: Support for interrupts and session management

When to use ClaudeSDKClient: - Building chat interfaces or conversational UIs - Interactive debugging or exploration sessions - Multi-turn conversations with context - When you need to react to Claude's responses - Real-time applications with user input - When you need interrupt capabilities

When to use query() instead: - Simple one-off questions - Batch processing of prompts - Fire-and-forget automation scripts - When all inputs are known upfront - Stateless operations

`Caveat` — As of v0.0.20, you cannot use a ClaudeSDKClient instance across different async runtime contexts (e.g., different trio nurseries or asyncio task groups). The client internally maintains a persistent anyio task group for reading messages that remains active from connect() until disconnect(). This means you must complete all operations with the client within the same async context where it was connected. Ideally, this limitation should not exist.

Initialize Claude SDK client.

`transport` — Optional custom `Transport`. When provided it is used instead of the default subprocess transport, and the CLI-flag options in `options` are not applied to it; see `query()` for what the SDK does and does not configure on a custom transport.

**`ClaudeSDKClient.connect`**

Connect to Claude with a prompt or message stream.

**`ClaudeSDKClient.receive_messages`**

Receive all messages from Claude.

**`ClaudeSDKClient.query`**

Send a new request in streaming mode.

`prompt` — Either a string message or an async iterable of message dictionaries

`session_id` — Session identifier for the conversation

**`ClaudeSDKClient.interrupt`**

Send interrupt signal (only works with streaming mode).

**`ClaudeSDKClient.set_permission_mode`**

Change permission mode during conversation (only works with streaming mode).

`Args` — - 'default': CLI prompts for dangerous tools - 'acceptEdits': Auto-accept file edits - 'plan': Plan-only mode (no tool execution) - 'bypassPermissions': Allow all tools (use with caution) - 'dontAsk': Deny anything not pre-approved by allow rules - 'auto': A model classifier approves or denies each tool call

`Returns` — did not report a `PermissionMode`, in which case the mode in effect is unknown. From Claude Code 2.1.319 on, the mode can differ from the one

`requested` — if `auto` is requested while a model change is still being applied, and another mode is set before it finishes, the `auto` request succeeds with that other mode. So keep the returned mode, not the argument.

**`ClaudeSDKClient.set_model`**

Change the AI model during conversation (only works with streaming mode).

**`ClaudeSDKClient.rewind_files`**

Rewind tracked files to their state at a specific user message.

Requires `enable_file_checkpointing=True` to track file changes, and `extra_args={"replay-user-messages": None}` to receive UserMessage objects with `uuid` in the response stream.

`Args` — the `uuid` field from a `UserMessage` received during the conversation.

**`ClaudeSDKClient.reconnect_mcp_server`**

Reconnect a disconnected or failed MCP server (only works with streaming mode).

Use this to retry connecting to an MCP server that failed to connect or was disconnected. Raises an exception if the reconnection fails.

`server_name` — The name of the MCP server to reconnect

**`ClaudeSDKClient.toggle_mcp_server`**

Enable or disable an MCP server (only works with streaming mode).

Disabling a server disconnects it and removes its tools from the available tool set. Enabling a server reconnects it and makes its tools available again. Raises an exception on failure.

`server_name` — The name of the MCP server to toggle

`enabled` — True to enable the server, False to disable it

**`ClaudeSDKClient.stop_task`**

Stop a running task (only works with streaming mode).

After this resolves, the CLI reports the task's end in the message stream as a `TaskUpdatedMessage` whose `status` is terminal (`"killed"` for a stopped task). A `TaskNotificationMessage` with status `"stopped"` may follow, but is sometimes suppressed, so clear the task id on a terminal status from either message (see `TERMINAL_TASK_STATUSES`).

**`ClaudeSDKClient.get_mcp_status`**

Get current MCP server connection status (only works with streaming mode).

Queries the Claude Code CLI for the live connection status of all configured MCP servers.

`Returns` — a list of McpServerStatus entries. Each entry includes: - 'name': Server name (str) - 'status': Connection status ('connected', 'pending', 'failed', 'needs-auth', 'disabled') - 'serverInfo': MCP server name/version (when connected) - 'error': Error message (when status is 'failed') - 'config': Server configuration (stdio/sse/http/sdk/claudeai-proxy) - 'scope': Configuration scope (e.g., project, user, local) - 'tools': List of tools provided by the server (when connected)

**`ClaudeSDKClient.get_context_usage`**

Get a breakdown of current context window usage by category.

Returns the same data shown by the `/context` command in the CLI, including token counts per category, total usage, and detailed breakdowns of MCP tools, memory files, and agents.

`Returns` — - 'categories': List of categories with name, tokens, color - 'totalTokens': Total tokens in context - 'maxTokens': Effective context limit - 'percentage': Percent of context used (0-100) - 'model': Model the usage is calculated for - 'mcpTools': Per-tool token breakdown for MCP servers - 'memoryFiles': Per-file token breakdown for CLAUDE.md files - 'agents': Per-agent token breakdown

**`ClaudeSDKClient.get_server_info`**

Get server initialization info including available commands and output styles.

Returns initialization information from the Claude Code server including: - Available commands (slash commands, system commands, etc.) - Current and available output styles - Server capabilities

`Returns` — while `connect()` is still in progress

**`ClaudeSDKClient.receive_response`**

Receive messages from Claude until and including a ResultMessage.

This async iterator yields all messages in sequence and automatically terminates after yielding a ResultMessage (which indicates the response is complete). It's a convenience method over receive_messages() for single-response workflows.

Stopping Behavior: - Yields each message as it's received - Terminates immediately after yielding a ResultMessage - The ResultMessage IS included in the yielded messages - If no ResultMessage is received, the iterator continues indefinitely

With `ClaudeAgentOptions.wait_for_background_agents` set, the response goes on past a ResultMessage while Claude Code reports it is still busy (for example, a background sub-agent is running): the turns Claude runs when such work finishes, and their ResultMessages, are yielded too, until Claude reports that it is idle. See that option for when the wait ends.

`Message` — Each message received (UserMessage, AssistantMessage, SystemMessage, ResultMessage)

**`ClaudeSDKClient.disconnect`**

Any SDK MCP tool call still running is cancelled first; a tool that does not react to cancellation (one blocked in a worker thread, say) is given up on after a grace period of a few seconds per server.

With the built-in transport, Claude Code is then given 5 seconds to exit once its input is closed. If it is still running after that (still writing a reply, or waiting on background work), it is stopped, that work is lost, and a warning is logged. To let background sub-agents finish first, see `ClaudeAgentOptions.wait_for_background_agents`.

Claude Code is stopped even if this call is cancelled. The cancellation can then take about 10 seconds; cancelling again stops it at once.

A loop still reading messages ends without an error. Messages that it has not read yet are dropped.

## Claude agent SDK · Types

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/types.py`

**`SystemPromptPreset`**

System prompt preset configuration.

**`SystemPromptCustom`**

A custom system prompt, in the form that can also set `snapshot`.

**`SystemPromptFile`**

System prompt file configuration.

**`TaskBudget`**

API-side task budget in tokens.

When set, the model is made aware of its remaining token budget so it can pace tool use and wrap up before the limit. Sent as `output_config.task_budget` with the `task-budgets-2026-03-13` beta header.

**`PermissionUpdate.to_dict`**

Convert PermissionUpdate to the control protocol dict format.

**`PermissionUpdate.from_dict`**

Construct a PermissionUpdate from the control protocol dict format (inverse of to_dict).

**`ToolPermissionContext`**

Context information for tool permission callbacks.

**`HookEffort`**

Reasoning effort in effect when a hook fires.

**`BaseHookInput`**

Base hook input fields present across many hook events.

**`PreToolUseHookInput`**

Input data for PreToolUse hook events.

**`PostToolUseHookInput`**

Input data for PostToolUse hook events.

**`PostToolUseFailureHookInput`**

Input data for PostToolUseFailure hook events.

**`UserPromptSubmitHookInput`**

Input data for UserPromptSubmit hook events.

**`BackgroundTaskSummary`**

In-flight background task, as listed on Stop and SubagentStop inputs.

`description` and `command` are capped at 1000 characters; a clipped value ends with an in-string `"… [+N chars]"` marker, so it is not always the original text.

**`SessionCronSummary`**

Session-scoped scheduled wakeup, as listed on Stop and SubagentStop inputs.

**`StopHookInput`**

Input data for Stop hook events.

**`SubagentStopHookInput`**

Input data for SubagentStop hook events.

**`PreCompactHookInput`**

Input data for PreCompact hook events.

**`NotificationHookInput`**

Input data for Notification hook events.

**`SubagentStartHookInput`**

Input data for SubagentStart hook events.

**`PermissionRequestHookInput`**

Input data for PermissionRequest hook events.

**`PreToolUseHookSpecificOutput`**

Hook-specific output for PreToolUse events.

**`PostToolUseHookSpecificOutput`**

Hook-specific output for PostToolUse events.

**`PostToolUseFailureHookSpecificOutput`**

Hook-specific output for PostToolUseFailure events.

**`UserPromptSubmitHookSpecificOutput`**

Hook-specific output for UserPromptSubmit events.

**`UserPromptExpansionHookSpecificOutput`**

Hook-specific output for UserPromptExpansion events.

**`SessionStartHookSpecificOutput`**

Hook-specific output for SessionStart events.

**`NotificationHookSpecificOutput`**

Hook-specific output for Notification events.

**`SubagentStartHookSpecificOutput`**

Hook-specific output for SubagentStart events.

**`PermissionRequestHookSpecificOutput`**

Hook-specific output for PermissionRequest events.

**`PostToolBatchHookSpecificOutput`**

Hook-specific output for PostToolBatch events.

**`StopHookSpecificOutput`**

Hook-specific output for Stop events.

`additionalContext` is non-error feedback delivered to the model; the conversation continues so the model can act on it.

**`SubagentStopHookSpecificOutput`**

Hook-specific output for SubagentStop events.

`additionalContext` is non-error feedback delivered to the subagent; the subagent continues so it can act on it.

**`PermissionDeniedHookSpecificOutput`**

Hook-specific output for PermissionDenied events.

**`PreModelSwitchHookSpecificOutput`**

Hook-specific output for PreModelSwitch events.

**`PostModelSwitchHookSpecificOutput`**

Hook-specific output for PostModelSwitch events.

**`ElicitationHookSpecificOutput`**

Hook-specific output for Elicitation events.

Return this to accept or decline an MCP elicitation request programmatically.

**`ElicitationResultHookSpecificOutput`**

Hook-specific output for ElicitationResult events.

Return this to override the action or content before the response is sent to the MCP server.

**`CwdChangedHookSpecificOutput`**

Hook-specific output for CwdChanged events.

**`FileChangedHookSpecificOutput`**

Hook-specific output for FileChanged events.

**`WorktreeCreateHookSpecificOutput`**

Hook-specific output for WorktreeCreate events.

**`MessageDisplayHookSpecificOutput`**

Hook-specific output for MessageDisplay events.

Display-only: replaces the text on screen without changing the stored message or what the model sees.

**`AsyncHookJSONOutput`**

Async hook output that defers hook execution.

`Attributes` — "async" when sent to the CLI - use "async_" in your Python code.

`asyncTimeout` — Optional timeout in milliseconds for the async operation.

**`SyncHookJSONOutput`**

Synchronous hook output with control and decision fields.

This defines the structure for hook callbacks to control execution and provide feedback to Claude.

`continue_` — Whether Claude should proceed after hook execution (default: True).

`Note` — This is converted to "continue" when sent to the CLI.

`suppressOutput` — Hide stdout from transcript mode (default: False).

`stopReason` — Message shown when continue is False.

`decision` — Set to "block" to indicate blocking behavior.

`systemMessage` — Warning message displayed to the user.

`reason` — Feedback message for Claude about the decision.

`hookSpecificOutput` — Event-specific controls (e.g., permissionDecision for PreToolUse, additionalContext for PostToolUse).

`Note` — The CLI documentation shows field names without underscores ("async", "continue"), but Python code should use the underscore versions ("async_", "continue_") as they are automatically converted.

**`HookContext`**

Context information for hook callbacks.

`signal` — Reserved for future abort signal support. Currently always None.

**`McpStdioServerConfig`**

MCP stdio server configuration.

**`McpSSEServerConfig`**

MCP SSE server configuration.

**`McpHttpServerConfig`**

MCP HTTP server configuration.

**`McpSdkServerConfig`**

SDK (in-process) MCP server configuration.

Usually produced by `create_sdk_mcp_server()`. `instance` may also be any `mcp.server.Server` you have built yourself; the SDK serves it to Claude Code over an in-memory MCP transport (one `Server.run` per query, so its lifespan runs once), and the requests it handles (tools, resources, prompts,...) all reach it. Requests and notifications the server sends to the client (sampling, elicitation, roots, logging, progress) are not forwarded yet, and on mcp 1.x its tools are not cancelled when Claude Code abandons a call: they run to completion.

**`McpSdkServerConfigStatus`**

SDK MCP server config as returned in status responses.

Unlike McpSdkServerConfig (which includes the in-process `instance`), this output-only type only has serializable fields.

**`McpClaudeAIProxyServerConfig`**

Claude.ai proxy MCP server config.

Output-only type that appears in status responses for servers proxied through Claude.ai.

**`McpToolAnnotations`**

Tool annotations as returned in MCP server status.

Wire format uses camelCase field names (from CLI JSON output).

**`McpToolInfo`**

Information about a tool provided by an MCP server.

**`McpServerInfo`**

Server info from MCP initialize handshake (available when connected).

**`McpServerStatus`**

Status information for an MCP server connection.

Returned by `ClaudeSDKClient.get_mcp_status()` in the `mcpServers` list.

**`McpStatusResponse`**

Wraps the list of server statuses under the `mcpServers` key, matching the wire-format response shape.

**`ContextUsageCategory`**

A single context usage category (system prompt, tools, messages, etc.).

**`ContextUsageResponse`**

Provides a breakdown of current context window usage by category, matching the data shown by the `/context` command in the CLI.

**`SdkPluginConfig`**

Currently only local plugins are supported via the 'local' type.

**`SandboxTlsTerminateConfig`**

TLS termination settings for the sandbox's network proxy.

`Attributes` — sandbox generate a certificate for the session.

`caKeyPath` — Path to the CA private key.

**`SandboxNetworkConfig`**

Network configuration for sandbox.

`allowedDomains` — Domain names that sandboxed processes can access.

`deniedDomains` — Domains that are always blocked, even if matched by allowedDomains.

`strictAllowlist` — When true, hosts not in allowedDomains are denied instead of prompting. Applies to sandboxed commands only.

`allowManagedDomainsOnly` — When true in managed settings, only managed-settings allowedDomains are respected.

`allowUnixSockets` — Unix socket paths accessible in sandbox (e.g., SSH agents).

`allowAllUnixSockets` — Allow all Unix sockets (less secure).

`allowLocalBinding` — Allow binding to localhost ports (macOS only).

`allowMachLookup` — macOS only: XPC/Mach service names to allow (supports trailing wildcard).

`httpProxyPort` — HTTP proxy port if bringing your own proxy.

`socksProxyPort` — SOCKS5 proxy port if bringing your own proxy.

`tlsTerminate` — Experimental. Lets the sandbox's proxy see HTTPS request bodies, using the given CA certificate and key.

**`SandboxFilesystemConfig`**

Filesystem access for sandboxed commands.

`Attributes` — paths from Edit allow rules.

`denyWrite` — Paths sandboxed commands may not write. Combined with paths from Edit deny rules.

`denyRead` — Paths sandboxed commands may not read. Combined with paths from Read deny rules.

`allowRead` — Paths inside denyRead that may be read again.

`allowManagedReadPathsOnly` — When true in managed settings, only managed-settings allowRead paths are used.

`disabled` — macOS and Linux only: turn off filesystem isolation while keeping network isolation, which also drops denyRead, credentials.files deny entries, and mask entries that Claude Code denies because it can't mask them. Default: False

**`SandboxCredentialFileEntry`**

A credential file or directory to protect from sandboxed commands.

`path` — Path to the file or directory.

`mode` — "deny" blocks reads; "mask" shows sandboxed commands a placeholder that the proxy swaps for the real value on the way out. On macOS and Windows, "mask" works like "deny".

`extract` — Regex whose first group marks each value to mask, instead of masking the whole file. "mask" only.

`onExtractNoMatch` — What to do when nothing matches: "warn" (default) leaves the file readable as it is, "deny" blocks reading it, and "error" stops at sandbox setup. "mask" only.

`decode` — Set to "jwt" to mask JSON Web Tokens. "mask" only.

`maskClaims` — Token claims to mask instead of the whole token. Requires decode. "mask" only.

`maskDuplicates` — Also mask copies of each value found elsewhere in the file. "mask" only.

`injectHosts` — Hosts the real value is sent to. "mask" only.

**`SandboxCredentialEnvVarEntry`**

An environment variable to protect from sandboxed commands.

`mode` — "deny" unsets the variable; "mask" shows sandboxed commands a placeholder that the proxy swaps for the real value on the way out.

`extract` — Regex whose first group marks each value to mask, instead of masking the whole value. "mask" only.

`onExtractNoMatch` — What to do when nothing matches: "warn" (default) leaves the variable unmasked, "deny" unsets it, and "error" stops at sandbox setup. With decode, only "warn" is accepted. "mask" only.

`decode` — Set to "jwt" to mask a JSON Web Token. Cannot be combined with extract. "mask" only.

**`SandboxAwsPair`**

Masked environment variables that together hold one AWS credential.

`accessKeyIdVar` — Variable holding the access key ID.

`secretAccessKeyVar` — Variable holding the secret access key.

`sessionTokenVar` — Variable holding the session token, if any.

**`SandboxSigv4Config`**

How to handle AWS requests the proxy cannot re-sign.

"deny" refuses the request; "passthrough" forwards it without re-signing.

`streaming` — Streaming uploads with per-chunk signatures. Default: "deny"

`presigned` — Presigned URLs. Default: "deny"

`sigv4a` — SigV4A asymmetric signatures. Default: "deny"

**`SandboxCredentialsConfig`**

Credentials to hide from sandboxed commands.

`Attributes` — credential stores, such as /.ssh and /.aws; "none" turns that off. Needs Claude Code 2.1.341 or later. Default: "standard"

`files` — Credential files or directories to protect.

`envVars` — Environment variables to protect.

`allowPlaintextInject` — Allow the real value to be sent over plain HTTP.

`awsPairs` — Masked variables that form one AWS credential, for variable names other than the standard AWS ones.

`sigv4` — How to handle AWS requests the proxy cannot re-sign.

**`SandboxRipgrepConfig`**

A custom ripgrep command.

`command` — The ripgrep executable to run.

`args` — Arguments to pass to it.

**`SandboxSettings`**

This controls the sandbox Claude Code runs Bash commands in: whether it is on, and what sandboxed commands may read, write and reach. These settings apply to sandboxed commands only. Claude Code's own tools, such as Read, Edit and WebFetch, follow permission rules, and Read and Edit rules also add to the sandbox's filesystem lists.

When `ClaudeAgentOptions.settings` also has a `sandbox` block, the two are combined; see `ClaudeAgentOptions.sandbox`.

`enabled` — Enable bash sandboxing (macOS/Linux only). Default: False

`failIfUnavailable` — Exit with an error at startup when enabled is true but the sandbox cannot start. When False, commands run unsandboxed with a warning instead. Default: False

`autoAllowBashIfSandboxed` — Auto-approve bash commands when sandboxed. Default: True

`excludedCommands` — Commands that should run outside the sandbox (e.g., ["git", "docker"])

`network` — Network configuration for sandbox.

`filesystem` — Filesystem access for sandboxed commands.

`credentials` — Credential files and environment variables to hide from sandboxed commands.

`ignoreViolations` — Violations to leave unreported, as a map of command pattern (`"*"` for every command) to substrings of the violation text. See `SandboxIgnoreViolations`.

`enableWeakerNestedSandbox` — Enable weaker sandbox for unprivileged Docker environments (Linux only). Reduces security. Default: False

`enableWeakerNetworkIsolation` — macOS only: allow access to the trustd service, which some tools need to check TLS certificates through a custom proxy. Reduces security. Default: False

`allowAppleEvents` — macOS only: allow sandboxed commands to send Apple Events, which lets them launch other applications outside the sandbox. Default: False

`ripgrep` — A custom ripgrep command.

**`ToolUseBlock`**

Tool use content block.

**`ToolResultBlock`**

Tool result content block.

**`ServerToolUseBlock`**

Server-side tool use block (e.g. advisor, web_search, web_fetch).

These are tools the API executes server-side on the model's behalf, so they appear in the message stream alongside regular `tool_use` blocks but the caller never needs to return a result. `name` is a discriminator — branch on it to know which server tool was invoked.

**`ServerToolResultBlock`**

Result block returned for a server-side tool call.

Mirrors `ToolResultBlock`'s shape. `content` is the raw dict from the API, opaque to this layer — callers that care about a specific server tool's result schema can inspect `content["type"]`.

**`AssistantMessage`**

Assistant message with content blocks.

**`SystemMessage`**

System message with metadata.

For `subtype == "init"`, `data` is the session metadata frame described by SystemInitData.

**`SystemInitMcpServer`**

An MCP server listed in SystemInitData.

**`SystemInitPlugin`**

A loaded plugin listed in SystemInitData.

**`SystemInitPluginError`**

A plugin load failure listed in SystemInitData.

**`SystemInitData`**

Shape of SystemMessage.data for a `system`/`init` message.

The CLI emits this session metadata at the start of each turn: model, working directory, tools, MCP servers, slash commands, permission mode, and the capabilities list for feature detection. Mirrors the fields the TypeScript SDK reference documents for `SDKSystemMessage`, with the same key names as on the wire.

if isinstance(msg, SystemMessage) and msg.subtype == "init": init = cast(SystemInitData, msg.data) print(init["model"], init.get("capabilities", []))

**`TaskUsage`**

Usage statistics reported in task_progress and task_notification messages.

**`TaskStartedMessage`**

System message emitted when a task starts.

Subclass of SystemMessage: existing `isinstance(msg, SystemMessage)` and `case SystemMessage()` checks continue to match. The base `subtype` and `data` fields remain populated with the raw payload.

**`TaskProgressMessage`**

System message emitted while a task is in progress.

**`TaskNotificationMessage`**

System message emitted when a task completes, fails, or is stopped.

`Note` — not every terminal task emits this message. Background tasks may instead report completion only via a TaskUpdatedMessage whose `patch.status` is terminal (see `TERMINAL_TASK_STATUSES`). Consumers tracking active task IDs should clear them on a terminal status from *either* message — see TaskUpdatedMessage.

**`TaskUpdatedMessage`**

System message emitted when a background task's state changes.

The CLI emits `system`/`task_updated` events as a task moves through its lifecycle. `patch` carries the changed fields (e.g. `status`, `end_time`); when `patch.status` is terminal (see `TERMINAL_TASK_STATUSES`) the task has finished.

Lifecycle note: a background task's terminal state can arrive *only* as a `TaskUpdatedMessage` with no accompanying `TaskNotificationMessage` — for example a task stopped via `TaskStop` reports `status="killed"` here, and the matching notification is sometimes suppressed. Consumers that track active task IDs should therefore clear them on a terminal status (see `TERMINAL_TASK_STATUSES`) from *either* a `TaskNotificationMessage` or a `TaskUpdatedMessage`.

**`MirrorErrorMessage`**

System message emitted when a SessionStore.append call fails.

Non-fatal — the local-disk transcript is already durable, so the session continues unaffected. The failed batch has been dropped (retries exhausted, or a single attempt timed out; see SessionStore.append), so the external store may be missing it. A timed-out `append()` may still land.

Subclass of SystemMessage: existing `isinstance(msg, SystemMessage)` and `case SystemMessage()` checks continue to match. The base `subtype` field is `"mirror_error"` and `data` carries the raw payload.

**`DeferredToolUse`**

Tool use that was deferred by a PreToolUse hook returning `"defer"`.

When a PreToolUse hook returns `permissionDecision: "defer"`, the run stops and the result message carries the deferred tool call here so the caller can inspect it and decide whether to resume.

**`ModelUsage`**

Per-model token usage and cost breakdown.

Keys match the TypeScript SDK's `ModelUsage` shape (camelCase), since the value is passed through verbatim from the CLI's `modelUsage` field.

**`ResultMessage`**

Result message with cost and usage information.

**`StreamEvent`**

Stream event for partial message updates during streaming.

**`RateLimitInfo`**

Rate limit status emitted by the CLI when rate limit state changes.

`Attributes` — `allowed_warning` means approaching the limit; `rejected` means the limit has been hit.

`resets_at` — Unix timestamp when the rate limit window resets.

`rate_limit_type` — Which rate limit window applies.

`utilization` — Fraction of the rate limit consumed (0.0 - 1.0).

`overage_status` — Status of overage/pay-as-you-go usage if applicable.

`overage_resets_at` — Unix timestamp when overage window resets.

`overage_disabled_reason` — Why overage is unavailable if status is rejected.

`raw` — Full raw dict from the CLI, including any fields not modeled above.

**`RateLimitEvent`**

Rate limit event emitted when rate limit info changes.

The CLI emits this whenever the rate limit status transitions (e.g. from `allowed` to `allowed_warning`). Use this to warn users before they hit a hard limit, or to gracefully back off when `status == "rejected"`.

**`ConversationResetMessage`**

Emitted when the session's conversation is replaced without ending the connection — e.g. after `/clear` or any other flow that discards the transcript mid-session.

In streaming input mode a single connection can carry many user turns, and a reset clears the conversation history *and* zeroes the running totals reported on subsequent ResultMessage objects (e.g. `total_cost_usd`). If you accumulate those totals across a long-lived session, snapshot them when this message arrives.

`Attributes` — UIs to key an empty transcript on (and discard any cached session title). This is *not* the new `session_id`: read that from the next ResultMessage.

`uuid` — Unique ID of this message.

`session_id` — ID of the session that was reset. Messages that arrive right after this one can still carry it.

**`HookEventMessage`**

Hook event emitted by the CLI when `include_hook_events` is enabled.

When `ClaudeAgentOptions.include_hook_events` is `True`, the CLI emits hook lifecycle events (PreToolUse, PostToolUse, Stop, etc.) into the message stream. Each event is identified by `hook_event_name` and the full raw payload is available in `data`.

These arrive on the wire as `{"type": "system", "subtype": "hook_started" | "hook_response", "hook_event": "PreToolUse",...}`.

`Attributes` — executing, `"hook_response"` when it completes (the latter carries `output`, `exit_code`, and `outcome` keys in `data`).

`hook_event_name` — Name of the hook event (e.g. `"PreToolUse"`, `"PostToolUse"`, `"Stop"`).

`data` — Full raw event dict from the CLI, including any event-specific fields not modeled here.

`session_id` — Session ID the event belongs to, if present.

`uuid` — Unique ID of the event, if present.

**`SessionKey`**

Identifies a session transcript or subagent transcript in a store.

**`SessionStoreEntry`**

One JSONL transcript line as observed by a SessionStore adapter.

The concrete shape is the CLI's on-disk transcript format (a large discriminated union). That union is internal, so this is a minimal structural supertype — adapters should treat entries as pass-through blobs; round-tripping `json.dumps`/`json.loads` is the only required invariant.

**`SessionStoreListEntry`**

Entry returned by SessionStore.list_sessions.

**`SessionSummaryEntry`**

Stores obtain this from fold_session_summary inside SessionStore.append and persist it verbatim; they return the full set from SessionStore.list_session_summaries. The `data` field is opaque SDK-owned state — stores MUST NOT interpret it.

**`SessionListSubkeysKey`**

Key argument to SessionStore.list_subkeys (no `subpath`).

**`SessionStore`**

Adapter for mirroring session transcripts to external storage.

The subprocess still writes to local disk under `CLAUDE_CONFIG_DIR`; the adapter receives a secondary copy.

The SDK never deletes from your store unless you call `delete_session_via_store()` with delete implemented. Retention is the adapter's responsibility — implement TTL, object-storage lifecycle policies, or scheduled cleanup according to your compliance requirements (e.g. ZDR/HIPAA retention windows). Local-disk transcripts under `CLAUDE_CONFIG_DIR` are swept by the existing `cleanupPeriodDays` setting independently of this adapter.

Only append and load are required. The remaining methods are optional: implementers may omit them, and call sites probe for their presence at runtime before invoking (the SDK never uses `isinstance` for this — a duck-typed adapter need not subclass `SessionStore`). The default implementations on this Protocol raise NotImplementedError so subclasses can inherit them as "absent" markers.

**`SessionStore.append`**

Mirror a batch of transcript entries.

Called AFTER the subprocess's local write succeeds — durability is already guaranteed locally.

Batches arrive at 100ms cadence during active turns. Entries are JSON-safe plain objects — one per line in the local JSONL file.

Within a single process, persist entries in append-call order; across concurrent processes, order is by storage commit time, not call time.

Most entries carry a stable `uuid` that adapters should treat as an idempotency key (upsert / ignore-duplicate). Entries without a `uuid` (e.g. titles, tags, mode markers) should be appended without dedup. Exceptions are logged and the subprocess continues unaffected — failed batches are retried (3 attempts total) with short backoff before being dropped and surfaced as a `MirrorErrorMessage`; timeouts are not retried since the in-flight call may still land.

**`SessionStore.load`**

Load a full session for resume.

During a store-backed resume, called in the SDK parent before subprocess

`spawn` — once for an explicit `resume` session id; for `continue_conversation`, once per candidate walked newest-first until a non-sidechain session loads; and once per subpath when list_subkeys is implemented. The result is materialized to a temporary JSONL file; the subprocess resumes from that file using its existing resume code. The store-reading helpers (`get_session_messages_from_store()`, `get_subagent_messages_from_store()`, `fork_session_via_store()`, and `list_sessions_from_store()` when list_session_summaries is unimplemented) call it as well.

Return `None` for a key that was never written; adapters that cannot distinguish "never written" from "emptied" (e.g. Redis `LRANGE`) may return `None` for both. Returned entries must be deep-equal to what was appended — byte-equal serialization is NOT required (e.g. Postgres `JSONB` may reorder object keys); the SDK never hashes or byte-compares entries.

**`SessionStore.list_sessions`**

List sessions for a `project_key`. Returns IDs + modification times.

`mtime` is Unix epoch milliseconds; adapters without native modification time (e.g. Redis) must maintain their own index. Result order is unspecified — the SDK sorts by `mtime` descending.

Optional — if unimplemented, `list_sessions()` with a session store raises.

**`SessionStore.list_session_summaries`**

Return incrementally-maintained summaries for all sessions in one call.

Stores should maintain these via fold_session_summary inside append. Skip the fold for keys with a `subpath` — subagent transcripts must not contribute to the main session's summary.

Like list_sessions, results are scoped to a single `project_key` and exclude `subpath` entries.

Optional — if unimplemented, `list_sessions_from_store()` falls back to `list_sessions()` + per-session `load()`.

`Note` — sidecar writes if `append()` calls can race for the same session — e.g., wrap the read-fold-write in a transaction/CAS, or hold a per-session lock. The SDK's fold_session_summary is pure; concurrency control is the store's responsibility.

**`SessionStore.list_subkeys`**

List all subpath keys under a session (e.g. subagent transcripts).

Used during resume to discover and materialize all subagent data.

Optional — if unimplemented, resume only materializes the main transcript.

**`SDKSessionInfo`**

Session metadata returned by `list_sessions()`.

Contains only data extractable from stat + head/tail reads — no full JSONL parsing required.

`session_id` — Unique session identifier (UUID).

`summary` — Display title for the session — custom title, auto-generated summary, or first prompt.

`last_modified` — Last modified time in milliseconds since epoch.

`file_size` — Session file size in bytes. Only populated for local JSONL storage; may be `None` for remote storage backends.

`custom_title` — Session title — user-set custom title or AI-generated title.

`first_prompt` — First meaningful user prompt in the session.

`git_branch` — Git branch at the end of the session.

`cwd` — Working directory for the session.

`created_at` — Creation time in milliseconds since epoch, extracted from the first entry's ISO timestamp field. More reliable than stat().birthtime which is unsupported on some filesystems.

**`SessionMessage`**

A user or assistant message from a session transcript.

Returned by `get_session_messages()` for reading historical session data. Fields match the SDK wire protocol types (SDKUserMessage / SDKAssistantMessage).

`message` — Raw Anthropic API message dict (role, content, etc.).

`parent_tool_use_id` — For messages returned by `get_subagent_messages()` / `get_subagent_messages_from_store()`, the id of the Agent `tool_use` block in the parent session that spawned the subagent (recovered from the subagent's metadata; `None` if that metadata is unavailable). Always `None` for top-level `get_session_messages()` / `get_session_messages_from_store()` results.

`parent_agent_id` — For subagent messages, the agent id of the subagent that spawned this subagent, or `None` if it was spawned by the main session (or the metadata is unavailable). Always `None` for top-level session messages.

**`CanUseToolShadowedWarning`**

can_use_tool is set but some tool calls are auto-approved before it runs.

The TypeScript SDK reports the same condition as a process warning with code `CLAUDE_SDK_CAN_USE_TOOL_SHADOWED`; suppress this one with `warnings.filterwarnings("ignore", category=CanUseToolShadowedWarning)`.

**`ClaudeAgentOptions`**

Query options for Claude SDK.

**`SDKControlMcpReconnectRequest`**

Reconnects a disconnected or failed MCP server.

**`SDKControlMcpToggleRequest`**

Enables or disables an MCP server.

## Claude agent SDK · Errors

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/_errors.py`

**`ClaudeSDKError`**

Base exception for all Claude SDK errors.

**`CLIConnectionError`**

Raised when unable to connect to Claude Code.

**`CLINotFoundError`**

Raised when Claude Code is not found or not installed.

**`ProcessError`**

Raised when the CLI process fails.

**`ResultError`**

Raised when the CLI exits after reporting a terminal error result.

It subclasses ProcessError, so existing `except ProcessError` handlers keep working.

`errors` — Error strings reported by the CLI (may be empty).

`result` — The result text, if any. For API failures this holds the `"API Error:..."` prose.

`api_error_status` — HTTP status of the failing API call, if any.

`terminal_reason` — Why the run ended (e.g. `"api_error"`, `"max_turns"`), if reported by the CLI.

`session_id` — Session the result belongs to, if reported.

`data` — The raw `result` message payload as emitted by the CLI.

**`CLIJSONDecodeError`**

Raised when unable to decode JSON from CLI output.

**`MessageParseError`**

Raised when unable to parse a message from CLI output.

## Claude agent SDK · Init

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/__init__.py`

**`ToolAnnotations`**

Hints about a tool's behavior, plus `maxResultSizeChars`.

A `mcp.types.ToolAnnotations` that takes every hint in either spelling on every supported mcp version: `ToolAnnotations(readOnlyHint=True)` and `ToolAnnotations(read_only_hint=True)` are the same thing, and both type-check. (mcp's own class differs between majors here: 1.x only knows the camelCase names and 2.x prefers snake_case.) Attribute access follows the installed mcp: `.readOnlyHint` on 1.x, `.read_only_hint` on 2.x.

`maxResultSizeChars` (`max_result_size_chars`) is not an MCP hint but a Claude Code one: the size, in characters, up to which Claude Code keeps this tool's result inline instead of persisting it to a file and showing a preview. It travels to the CLI in the tool's `_meta`.

Either this class or a plain `mcp.types.ToolAnnotations` is accepted wherever the SDK takes annotations.

**`SdkMcpTool`**

Definition for an SDK MCP tool.

**`tool`**

Decorator for defining MCP tools with type safety.

Creates a tool that can be used with SDK MCP servers. The tool runs in-process within your Python application, providing better performance than external MCP servers.

`Args` — to reference the tool in function calls.

`description` — Human-readable description of what the tool does. This helps Claude understand when to use the tool.

`input_schema` — Schema defining the tool's input parameters. Can be either: - A dictionary mapping parameter names to types (e.g., {"text": str}) - A TypedDict class for more complex schemas - A JSON Schema dictionary for full validation Use `Annotated[type, "description"]` to add a description to a parameter in either dict-style or TypedDict schemas.

`annotations` — Optional MCP tool annotations (hints such as `readOnlyHint` or `destructiveHint`) advertised to Claude. `ToolAnnotations(maxResultSizeChars=N)` additionally raises the size up to which Claude Code keeps this tool's result inline instead of persisting it to a file and showing a preview.

`Returns` — an SdkMcpTool instance ready for use with create_sdk_mcp_server().

**`create_sdk_mcp_server`**

Create an in-process MCP server that runs within your Python application.

Unlike external MCP servers that run as separate processes, SDK MCP servers run directly in your application's process. This provides: - Better performance (no IPC overhead) - Simpler deployment (single process) - Easier debugging (same process) - Direct access to your application's state

`Args` — the server in the mcp_servers configuration.

`version` — Server version string. Defaults to "1.0.0". This is for informational purposes and doesn't affect functionality.

`tools` — List of SdkMcpTool instances created with the @tool decorator. These are the functions that Claude can call through this server. If None or empty, the server will have no tools (rarely useful).

`Returns` — ClaudeAgentOptions.mcp_servers. Its `instance` is a regular `mcp.server.Server` that the SDK connects to Claude Code over an in-memory MCP transport.

## Sessions

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/_internal/sessions.py`

**`list_sessions`**

Lists sessions with metadata extracted from stat + head/tail reads.

When `directory` is provided, returns sessions for that project directory and its git worktrees. When omitted, returns sessions across all projects.

Use `limit` and `offset` for pagination.

`Args` — sessions for this project directory (and optionally its git worktrees). When omitted, returns sessions across all projects.

`limit` — Maximum number of sessions to return.

`offset` — Number of sessions to skip from the start of the sorted result set. Use with `limit` for pagination. Defaults to 0.

`include_worktrees` — When `directory` is provided and the directory is inside a git repository, include sessions from all git worktree paths. Defaults to `True`.

**`get_session_info`**

Reads metadata for a single session by ID.

Wraps `_read_session_lite` for one file — no O(n) directory scan. Directory resolution matches `get_session_messages`: `directory` is the project path; when omitted, all project directories are searched for the session file.

`session_id` — UUID of the session to look up.

`directory` — Project directory path (same semantics as `list_sessions(directory=...)`). When omitted, all project directories are searched for the session file.

`Returns` — is not found, is a sidechain session, or has no extractable summary.

**`get_session_messages`**

Reads a session's conversation messages from its JSONL transcript file.

Parses the full JSONL, builds the conversation chain via `parentUuid` links, and returns user/assistant messages in chronological order. A turn that ran tools in parallel is returned whole: every `tool_use` and every `tool_result`, not only the ones on the branch the conversation continued from.

`session_id` — UUID of the session to read.

`directory` — Project directory to find the session in. If omitted, searches all project directories under `/.claude/projects/`.

`limit` — Maximum number of messages to return.

`offset` — Number of messages to skip from the start.

`Returns` — an empty list if the session is not found, the session_id is not a valid UUID, or the transcript contains no visible messages.

**`list_subagents`**

Lists subagent IDs for a given session by scanning the subagents directory.

Subagent transcripts are stored at `/.claude/projects///subagents/agent-.jsonl` (and may be nested in subdirectories such as `workflows//`).

`session_id` — UUID of the parent session.

`Returns` — is not found, the session_id is not a valid UUID, or the session has no subagents.

**`get_subagent_messages`**

Reads a subagent's conversation messages from its JSONL transcript file.

Parses the subagent transcript, builds the conversation chain via `parentUuid` links, and returns user/assistant messages in chronological order. Each message's `parent_tool_use_id` is the id of the Agent `tool_use` in the parent session that spawned this subagent (and `parent_agent_id` the spawning subagent, for nested subagents), read from the `agent-.meta.json` sidecar next to the transcript; both are `None` if the sidecar is missing or unusable.

`agent_id` — ID of the subagent (as returned by `list_subagents`).

`Returns` — an empty list if the session or subagent is not found, the session_id is not a valid UUID, or the transcript contains no user/assistant messages.

**`project_key_for_directory`**

Derive the SessionStore `project_key` for a directory.

Defaults to the current working directory. Uses the same realpath + NFC normalization + djb2-hashed sanitization the CLI uses for project directory names, so keys match between local-disk transcripts and store-mirrored transcripts even on filesystems that decompose Unicode (macOS HFS+).

**`list_sessions_from_store`**

List sessions from a SessionStore.

Async, store-backed counterpart to list_sessions. Loads each session's entries to derive a real summary via the same lite-parse used by the filesystem path, so disk and store paths produce identical results for the same transcript content.

`Args` — SessionStore.list_session_summaries or SessionStore.list_sessions (or both).

`directory` — Project directory used to compute the `project_key`. Defaults to the current working directory.

`offset` — Number of sessions to skip from the start of the sorted result set.

**`get_session_info_from_store`**

Read metadata for a single session from a SessionStore.

Async, store-backed counterpart to get_session_info.

`session_store` — The store to read from.

`Returns` — not found, the `session_id` is not a valid UUID, the session is a sidechain session, or it has no extractable summary.

**`get_session_messages_from_store`**

Read a session's conversation messages from a SessionStore.

Async, store-backed counterpart to get_session_messages. Feeds `session_store.load()` results directly into the chain builder — no JSONL round-trip.

`Returns` — list if the session is not found or `session_id` is invalid.

**`list_subagents_from_store`**

List subagent IDs for a session from a SessionStore.

Async, store-backed counterpart to list_subagents.

`Returns` — invalid or the session has no subagents.

**`get_subagent_messages_from_store`**

Read a subagent's conversation messages from a SessionStore.

Async, store-backed counterpart to get_subagent_messages. Subagents may live at `subagents/agent-` or nested under `subagents/workflows//agent-`. Scans subkeys when the store implements SessionStore.list_subkeys; otherwise tries the direct path. `parent_tool_use_id` / `parent_agent_id` are taken from the subagent's `agent_metadata` entry in the store (`None` if absent).

`agent_id` — ID of the subagent.

`Returns` — list if the session/subagent is not found.

## Session store

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/_internal/session_store.py`

**`InMemorySessionStore`**

In-memory SessionStore implementation for testing and development.

Stores entries in a `dict` keyed by a composite `project_key/session_id` string (with an optional `/subpath` suffix). Not suitable for production — data is lost when the process exits.

**`InMemorySessionStore.get_entries`**

Test helper — get all entries for a key (empty list if absent).

**`InMemorySessionStore.size`**

Test helper — number of stored sessions (main transcripts only).

**`InMemorySessionStore.clear`**

Test helper — clear all stored data.

**`file_path_to_session_key`**

Derive a SessionKey from an absolute transcript file path.

Main transcripts: `//.jsonl` Subagent transcripts: `///subagents/agent-.jsonl`

Returns `None` if `file_path` is not under `projects_dir` or has an unrecognized shape.

## Session mutations

[Source · claude-agent-sdk 0.2.205](https://pypi.org/project/claude-agent-sdk/0.2.205/)

Module file · `claude_agent_sdk/_internal/session_mutations.py`

**`rename_session`**

Rename a session by appending a custom-title entry.

`list_sessions` reads the LAST custom-title from the file tail, so repeated calls are safe — the most recent wins.

`session_id` — UUID of the session to rename.

`title` — New session title. Leading/trailing whitespace is stripped. Must be non-empty after stripping.

**`tag_session`**

Tag a session. Pass `None` to clear the tag.

Appends a `{type:'tag',tag:,sessionId:}` JSONL entry. `list_sessions` reads the LAST tag from the file tail — most recent wins. Passing `None` appends an empty-string tag entry which `list_sessions` treats as `None` (cleared).

Tags are Unicode-sanitized before storing (removes zero-width chars, directional marks, private-use characters, etc.) for CLI filter compatibility.

`session_id` — UUID of the session to tag.

`tag` — Tag string, or `None` to clear. Leading/trailing whitespace is stripped. Must be non-empty after sanitization and stripping (unless `None`).

**`ForkSessionResult`**

Result of a fork operation.

**`fork_session`**

Fork a session into a new branch with fresh UUIDs.

Copies transcript messages from the source session into a new session file, remapping every message UUID and preserving the `parentUuid` chain. Supports `up_to_message_id` for branching from a specific point in the conversation.

Forked sessions start without undo history (file-history snapshots are not copied).

`session_id` — UUID of the source session to fork.

`up_to_message_id` — Slice transcript up to this message UUID (inclusive). If omitted, copies the full transcript.

`title` — Custom title for the fork. If omitted, derives from the original title + " (fork)".

**`rename_session_via_store`**

Rename a session by appending a custom-title entry to a SessionStore.

Async, store-backed counterpart to rename_session.

**`tag_session_via_store`**

Tag a session by appending a tag entry to a SessionStore.

Async, store-backed counterpart to tag_session. Pass `None` to clear the tag. Tags are Unicode-sanitized before storing.

`tag` — Tag string, or `None` to clear.

**`fork_session_via_store`**

Fork a session into a new branch with fresh UUIDs via a SessionStore.

Async, store-backed counterpart to fork_session. Runs the fork transform directly over the objects returned by `session_store.load()` — no JSONL round-trip. A storage-layer copy (e.g. S3 CopyObject) is NOT

`sufficient` — the transform remaps every UUID, rewrites `sessionId` on each entry, and stamps `forkedFrom`, so the data must pass through this process once.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- claude-agent-sdk 0.2.205 contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
