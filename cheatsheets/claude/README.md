# Claude API Cheat Sheet

Build a multi-turn Messages API request, read typed content blocks and detect incomplete Claude replies.

Turn a short incident note into an update, then ask for a shorter revision. The first two scripts simulate typed SDK objects. Set ANTHROPIC_API_KEY and CLAUDE_MODEL for the optional paid live example.

## Claude API commands

This guide covers the Python Messages SDK. The separate Claude Code guide covers its terminal agent. Set ANTHROPIC_API_KEY and ANTHROPIC_MODEL privately for live calls only. The offline transport targets the tested SDK using httpx2.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://platform.claude.com/docs/en/api/sdks/python) · 30 commands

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

**Change** · Install the direct dependency versions supplied with the examples. Resolve any platform-specific wheel differences before continuing.

```bash
python -m pip install -r requirements.txt
```

**Check** · Inspect the main distribution version, installation path and dependencies.

```bash
python -m pip show anthropic
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'from anthropic import Anthropic; print("Import OK")'
```

**Change** · Record the full resolved environment in a new file. Review private package URLs before sharing.

```bash
python -m pip freeze > lab-lock.txt
```

**Check** · Compare installed packages with the environment used to reproduce an issue.

```bash
python -m pip list --format=columns
```

### Run the three included examples

**Change** · Check syntax before running the message.py example. This does not execute application logic.

```bash
python -m py_compile message.py
```

**Change** · Send a bounded Messages request. The local check shows the user turn. A live call prints only text blocks.

```bash
python message.py
```

**Change** · Check syntax before running the turns.py example. This does not execute application logic.

```bash
python -m py_compile turns.py
```

**Change** · Maintain conversational order. Three turns end with a user question.

```bash
python turns.py
```

**Change** · Check syntax before running the transport.py example. This does not execute application logic.

```bash
python -m py_compile transport.py
```

**Change** · Test a complete SDK call offline. The client extracts the word ready from the mock response.

```bash
python transport.py
```

### Message validation

**Check** · Extract a text block without assuming every response part is text.

```bash
python -c 'from anthropic import Anthropic; from anthropic.types import TextBlock; print(TextBlock(type="text",text="Hello").text)'
```

**Check** · Inspect the serialized form of a message fragment.

```bash
python -c 'from anthropic import Anthropic; from anthropic.types import TextBlock; print(TextBlock(type="text",text="hello").model_dump_json(exclude_none=True))'
```

**Check** · Read the output count from a synthetic usage record.

```bash
python -c 'from anthropic import Anthropic; from anthropic.types import Usage; print(Usage(input_tokens=12,output_tokens=7).output_tokens)'
```

**Check** · Identify which transport class this SDK release accepts before injecting a test client.

```bash
python -c 'from anthropic import Anthropic; import inspect; print(inspect.signature(Anthropic.__init__).parameters["http_client"])'
```

**Check** · Review response fields before adapting an older parser.

```bash
python -c 'from anthropic import Anthropic; from anthropic.types import Message; print(sorted(Message.model_fields))'
```

**Check** · Inspect a proposed tool name without executing the request.

```bash
python -c 'from anthropic import Anthropic; from anthropic.types import ToolUseBlock; print(ToolUseBlock(type="tool_use",id="fixture",name="lookup",input={"id":1}).name)'
```

**Check** · Verify the rate-limit exception type to handle with bounded backoff.

```bash
python -c 'from anthropic import Anthropic; from anthropic import RateLimitError; print(RateLimitError.__name__)'
```

### Live requests and limits

**Check** · Check that the SDK can find an environment credential without printing it.

```bash
test -n "$ANTHROPIC_API_KEY" && echo "Key is set"
```

**Check** · Confirm the designated model is configured before a live call.

```bash
test -n "$ANTHROPIC_MODEL" && echo "Model is set"
```

**Change** · Query the first page of models visible to your key.

```bash
python -c 'from anthropic import Anthropic; print([m.id for m in Anthropic().models.list(limit=10).data])'
```

**Change** · Estimate input usage for a sample user turn.

```bash
python -c 'from anthropic import Anthropic; import os; print(Anthropic().messages.count_tokens(model=os.environ["ANTHROPIC_MODEL"],messages=[{"role":"user","content":"Hello"}]).input_tokens)'
```

**Change** · Call the provider with an explicit timeout, token cap and automatic retries disabled.

```bash
RUN_LIVE=1 python message.py
```

**Change** · Run a short request and inspect its returned usage metadata.

```bash
python -c 'from anthropic import Anthropic; import os; r=Anthropic(max_retries=0).messages.create(model=os.environ["ANTHROPIC_MODEL"],max_tokens=128,messages=[{"role":"user","content":"Name a planet"}]); print(r.usage)'
```

**Change** · Clear the current shell variables after completing the exercise.

```bash
unset ANTHROPIC_API_KEY ANTHROPIC_MODEL
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install anthropic==2.25.0 httpx2==2.18.4
```

### 1. Send a bounded Messages request

Keep the system instruction outside the user message. Offline mode inspects a request dictionary. Live mode requires ANTHROPIC_API_KEY, ANTHROPIC_MODEL and RUN_LIVE=1 and may incur costs.

Save as message.py and run python message.py.

```python
import os
from anthropic import Anthropic

args = dict(max_tokens=150, system="Answer in one short sentence.",
            messages=[{"role": "user", "content": "What is a cache?"}])
if os.getenv("RUN_LIVE") == "1":
    with Anthropic(timeout=30, max_retries=0) as client:
        msg = client.messages.create(model=os.environ["ANTHROPIC_MODEL"], **args)
        print("".join(b.text for b in msg.content if b.type == "text"))
        print("Stop reason", msg.stop_reason)
else:
    print(args["messages"])
```

> **Expected result** · The local check shows the user turn. A live call prints only text blocks.

### 2. Maintain conversational order

The Messages API accepts the conversation supplied by the caller. Build the next request using a short history of text blocks. Keep tool results paired with tool calls in workflows that use tools.

Save as turns.py and run python turns.py.

```python
from anthropic.types import TextBlock

history = [{"role": "user", "content": "Name a color."}]
block = TextBlock(type="text", text="Green")
history.append({"role": "assistant", "content": block.text})
history.append({"role": "user", "content": "Give its RGB value."})
assert [m["role"] for m in history] == ["user", "assistant", "user"]
print(history)
```

> **Expected result** · Three turns end with a user question.

### 3. Test a complete SDK call offline

A mock HTTP transport checks the serialized JSON and returns a synthetic message. No token is transmitted. This catches request shape and response parsing regressions without contacting a provider.

Save as transport.py and run python transport.py.

```python
import httpx2 as httpx, json
from anthropic import Anthropic

def reply(request):
    assert json.loads(request.content)["max_tokens"] == 32
    return httpx.Response(200, json={
        "id": "msg_test", "type": "message", "role": "assistant",
        "model": "fixture", "content": [{"type": "text", "text": "ready"}],
        "stop_reason": "end_turn", "stop_sequence": None,
        "usage": {"input_tokens": 3, "output_tokens": 1}})

http = httpx.Client(transport=httpx.MockTransport(reply))
with Anthropic(api_key="fixture", http_client=http) as client:
    msg = client.messages.create(model="fixture", max_tokens=32,
        messages=[{"role": "user", "content": "Status?"}])
    assert msg.content[0].text == "ready"
    print(msg.content[0].text)
```

> **Expected result** · The client extracts the word ready from the mock response.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `Anthropic` | SDK client |
| `system` | Instruction outside the message list |
| `max_tokens` | Response token budget |
| `content` | Ordered response blocks |
| `stop_reason` | Why generation ended |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
anthropic>=0.60,<1
```

## Worked example

### `blocks.py`

```python
from types import SimpleNamespace as Obj

def extract(reply):
    if reply.stop_reason != "end_turn":
        raise ValueError(f"Review stop reason: {reply.stop_reason}")
    parts = [b.text for b in reply.content if b.type == "text"]
    result = "\n".join(parts).strip()
    if not result:
        raise ValueError("No text blocks")
    return result

if __name__ == "__main__":
    answer = Obj(stop_reason="end_turn", content=[
        Obj(type="text", text="Queue drained."),
        Obj(type="text", text="Monitoring continues.")
    ])
    print(extract(answer))
```

```bash
python blocks.py
```

Both text blocks appear in order. The helper deliberately accepts only a completed text turn. Tool calls and incomplete replies need different handling.

## Verify the result

### `check.py`

```python
from blocks import extract, Obj
for reason in ["max_tokens", "tool_use", "end_turn"]:
    try:
        extract(Obj(stop_reason=reason, content=[]))
    except ValueError as error:
        print(error)
    else:
        raise AssertionError(reason)
```

```bash
python check.py
```

The last case has an acceptable stop reason but no text. The reader still rejects it.

## Run the final check

### `live.py`

```python
import os
from anthropic import Anthropic
from blocks import extract

client = Anthropic()
history = [{"role": "user", "content": "10:00 queue delayed. 10:07 backlog cleared."}]
def ask():
    return client.messages.create(
        model=os.environ["CLAUDE_MODEL"], max_tokens=180,
        system="Write concise status updates. Keep only stated facts.",
        messages=history)

first = ask()
print(extract(first))
history.append({"role": "assistant", "content": first.content})
history.append({"role": "user", "content": "Now give one sentence."})
second = ask()
print(extract(second))
print(second.usage.input_tokens, second.usage.output_tokens)
```

```bash
python live.py
```

The second call resends the earlier messages. Check that both timestamps survive the revision and that no root cause was invented. Running the file makes two requests.

## Practice exercise

Remove the first assistant turn and compare the second response. Record how the input token count changes and whether the revision still meets the constraints.

## Troubleshooting

**Truncated response** — Inspect stop_reason and increase the output budget only if the response genuinely needs more room.

**History grows quickly** — Retain facts needed for the next turn and bound the number of prior exchanges.

## Official documentation

[Claude API reference](https://platform.claude.com/docs/en/api/messages/create)


## Practice lab

### A revision loses evidence from the first turn

Send two facts with distinct timestamps. Compare the original and revised answers after replaying the full message history. Inspect stop reasons and text blocks before scoring. Count missing facts separately from formatting differences and unsupported additions.

## Claude API reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## anthropic-SDK-python overview

[Source · anthropics/anthropic-sdk-python](https://github.com/anthropics/anthropic-sdk-python/blob/main/README.md)

### Anthropic SDK for Python

The Anthropic SDK for Python provides access to the Claude API from Python applications.

### Installation

Upgrading from a `0.x` release? See the v1 migration guide.

## Helpers

[Source · anthropics/anthropic-sdk-python](https://github.com/anthropics/anthropic-sdk-python/blob/main/helpers.md)

### Streaming Responses

`client.messages.stream()` returns a `MessageStreamManager`, which is a context manager that yields a `MessageStream` which is iterable, emits events and accumulates messages.

Alternatively, you can use `client.messages.create(..., stream=True)` which returns an iterable of the events in the stream and uses less memory (most notably, it does not accumulate a final message object for you).

The stream will be cancelled when the context manager exits but you can also close it prematurely by calling `stream.close()`.

The synchronous client has the same interface just without `async/await`.

### .text_stream

Provides an iterator over just the text deltas in the stream:

```py
async for text in stream.text_stream:
    print(text, end="", flush=True)
print()
```

### Events

The events listed here are just the event types that the SDK extends, for a full list of the events returned by the API, see these docs.

### text

This event is yielded whenever a text `content_block_delta` event is returned by the API & includes the delta and the accumulated snapshot, e.g.

```py
if event.type == "text":
    event.text  # " there"
    event.snapshot  # "Hello, there"
```

### input_json

This event is yielded whenever a JSON `content_block_delta` event is returned by the API & includes the delta and the accumulated snapshot, e.g.

```py
if event.type == "input_json":
    event.partial_json  # ' there"'
    event.snapshot  # '{"message": "Hello, there"'
```

### message_stop

The event is fired when a full Message object has been accumulated.

```py
if event.type == "message_stop":
    event.message  # Message
```

### content_block_stop

The event is fired when a full ContentBlock object has been accumulated.

```py
if event.type == "content_block_stop":
    event.content_block  # ContentBlock
```

`event.incomplete` is `True` for the block that was cut off, and `event.content_block` is an `incomplete_*` block, such as `incomplete_tool_use`. The message has it in `incomplete_content`, not `content`.

When you resume the turn, the response repeats the output of that block. Events for the repeated output have `replayed` set to `True`, and `.text_stream` skips them.

### await.until_done()

Blocks until the stream has been read to completion.

### await.get_final_message()

Blocks until the stream has been read to completion and returns the accumulated `Message` object.

### await.get_final_text()

Currently the API will only ever return 1 content block

Blocks until the stream has been read to completion and returns all `text` content blocks concatenated together.

### Message Threads

A message thread (beta) keeps the conversation on the server, so each request sends only the new messages instead of the whole history. `client.beta.messages.thread(...)` takes what `create()` takes and sends nothing until the first turn.

```py
thread = client.beta.messages.thread(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    system="You are a support agent for Acme.",
)

first = thread.send({"role": "user", "content": "My order #4821 hasn't arrived."})
second = thread.send({"role": "user", "content": "It's been two weeks."})
```

`thread.tool_runner()` runs the tool loop over this thread.

With `resumption` enabled and the `resumption-2026-10-08` beta, a reply can stop before it is complete. To resume it, call `send()` with no messages. If `thread.tool_runner()` stopped there, call it again instead. A runner from `client.beta.messages.tool_runner()` doesn't expose its thread, so it can't be resumed this way.

Objects you pass aren't copied and edits to them can reach later requests, including automatic resumes, so give each user their own thread and objects.

If you use a tool runner or might resume by hand, set credentials and MCP servers on the thread or runner, not per call. With `thread.tool_runner()`, set MCP servers on the thread, and pass its request options again each time you call it. A tool runner sends tool results without an earlier call's arguments. Pass per-call values again after any failed call or a stream that ended early, or when you pass a resumption token or disable `resumption`.

With `resumption` enabled, the arguments of a call whose reply stopped early, credentials included, carry over to the resume unless you pass new ones or replace them with `thread.update()`. Use `thread.update()` with a tool runner too, because `set_messages_params()` doesn't replace them if you edit a value in place or give the thread's own value. The stopped call's `fallback_credit_token` doesn't carry over. New `extra_headers` replace all the earlier ones, `Authorization` included. The API rejects a resume that changes most request fields.

A tool runner that resumes a turn also runs the turn's earlier tool calls, which are not in the message it yields, even after a `break` (unless they were in the `deferred_tool_calls` of an earlier runner on the same thread when you left its loop early). To choose which calls run, finish the turn with `send()` instead, then answer its calls in `thread.messages` yourself.

If `send()` or `stream()` fails and `thread.messages` is longer than before the call, the thread kept your message. Call `send()` with no messages to try again, because sending the message again would repeat it. Otherwise, make the same call again. A retry can resend the whole history, so pass strings and lists, not open files, generators or paths that change.

### Resuming a turn automatically

`BetaAutoResumeMiddleware` finishes turns that stop early, so that one call returns the whole turn. When a response stops at `max_tokens`, the server timeout or `pause_turn`, the middleware sends another request that continues where the response stopped.

```py
from anthropic import Anthropic, BetaAutoResumeMiddleware

client = Anthropic(middleware=[BetaAutoResumeMiddleware(max_resumes=3)])
```

`max_resumes` is the most times to resume one turn. `should_resume` is a function that decides each time, and can be async with an async client. Pass one or both. A turn that reaches the limit is returned as it is.

To use other limits for one call, add another `BetaAutoResumeMiddleware` with `client.with_middleware()`. The last one added applies.

To turn it off for one call, pass `resumption={"type": "disabled"}`.

The API cannot resume most requests that have a small `max_tokens`, `stop_sequences`, an output format or a strict tool.

`max_tokens` and `timeout` apply to each request, not to the whole turn.

`usage` is the total of the turn. If more than one model served the turn, `usage` covers only the last one, and `usage.iterations` covers them all.

If a request that resumes the turn fails, the call raises its error.

If a block was cut off and the turn was not resumed, the block is in `incomplete_content`, not `content`.

With `parse()` or `stream()`, `parsed_output` is `None` for an answer that is still cut off, unless a complete text block came before it.

A thread resumes its turns within the same limits.

Add it to `middleware` or `with_middleware()` directly. If you wrap it in another middleware, threads do not resume and tool runners ignore its limits.

It does not apply to requests that set `thread` themselves, to `count_tokens()` or to batches. If one of these needs the `resumption-2026-10-08` beta, pass it in `betas`.

It cannot be combined with `BetaRefusalFallbackMiddleware`. To handle refusals, use the `fallbacks` request param, where it is available. Fallbacks are not tried once a turn resumes. With auto-resume on, a fallback model starts the text again instead of continuing it, so text before a `fallback` block can be repeated after it. To avoid showing it twice, clear the reply's displayed text since the last tool result when that block arrives, and send the history back unchanged. `text_stream` does not include the block, so read the stream's events instead.

### MCP Helpers

This SDK provides helpers for integrating with Model Context Protocol (MCP) servers. These helpers convert MCP types to Anthropic API types, reducing boilerplate when working with MCP tools, prompts, and resources.

The Claude API also supports an `mcp_servers` parameter that lets Claude connect directly to remote MCP servers. &gt; &gt; - Use `mcp_servers` when you have remote servers accessible via URL and only need tool support. &gt; - Use the MCP helpers when you need local MCP servers, prompts, resources, or more control over the MCP connection.

### Using MCP tools with tool_runner

If you're using the sync client, replace `async_mcp_tool` with `mcp_tool`.

### Error handling

The conversion functions raise `UnsupportedMCPValueError` if an MCP value cannot be converted to a format supported by the Claude API (e.g., unsupported content type like audio, unsupported MIME type).

### Self-Hosted Environment Runner

`client.beta.environments.work.worker(...)` — the full worker (an `EnvironmentWorker`): polls the environment for work and, for each session, sets up the workdir and skills, runs your tools, and keeps the work item alive until the session is done. `worker.handle_item(...)` does the same for one item you've already claimed. Async only.

`client.beta.sessions.events.tool_runner(...)` — runs the matching tool for each call the session is waiting on, posts the result, and yields a `DispatchedToolCall`. Use it directly to observe each call. Async only. It sends no heartbeats for the work item; the worker does.

`client.beta.environments.work.poller(...)` — polling only: claims work items and yields each one. Async only.

The standard `agent_toolset_20260401` implementations (`bash`, `read`, `write`, `edit`, `glob`, `grep`) plus the workdir/skills `AgentToolContext` live in `anthropic.lib.tools.agent_toolset`.

If you already hold a claimed work item — e.g. an `ant beta:worker poll --on-work` script handed one to a fresh process — call `handle_item`. With no arguments it reads `ANTHROPIC_WORK_ID`, `ANTHROPIC_ENVIRONMENT_ID`, `ANTHROPIC_SESSION_ID` and `ANTHROPIC_ENVIRONMENT_KEY`, which that command sets:

```python
await client.beta.environments.work.worker(workdir="/workspace", tools=tools).handle_item()
```

Don't pass `bash` to the Messages tool runner. `client.beta.messages.tool_runner(...)` does not &gt; call a tool's `close`, so it leaks a shell per run. Use the session tool runner or the worker, or drop &gt; `bash` as above.

Calls run one at a time by default. Pass a higher `max_concurrent_calls` (`None` for no limit) to &gt; run the calls of different session threads concurrently. Your tools must then be safe to call &gt; concurrently.

Writing tools. Keep async tools non-blocking: run blocking work with `anyio.to_thread.run_sync`, &gt; or write a sync tool (`@beta_tool`), which calls async code with `anyio.from_thread.run`. An interrupt &gt; or the 325 s limit can cancel a call, so shield what an async tool awaits to clean up.

The `bash` tool runs unrestricted commands on the host, so run the worker inside a container or other isolation boundary you control. The file tools are confined to the workdir. `bash` does not inherit the runner's `ANTHROPIC_*` variables; pass `AgentToolContext(env=...)` to set its environment.

## Tools

[Source · anthropics/anthropic-sdk-python](https://github.com/anthropics/anthropic-sdk-python/blob/main/tools.md)

### Tools helpers

To define a tool, you can use the `@beta_tool` decorator on any python function like so:

```python
from anthropic import beta_tool

@beta_tool
def sum(left: int, right: int) -> str:
    """Adds two integers together.
    Args:
        left (int): The first integer to add.
        right (int): The second integer to add.
    Returns:
        int: The sum of left and right integers.
    """

    return str(left + right)
```

If you're using the async client, replace `@beta_tool` with `@beta_async_tool` and define the function with `async def`.

The `@beta_tool` decorator will inspect the function arguments and the docstring to extract a json schema representation of the given function, in this case it'll be turned into:

```json
{
  "name": "sum",
  "description": "Adds two integers together.",
  "input_schema": {
    "additionalProperties": false,
    "properties": {
      "left": {
        "description": "The first integer to add.",
        "title": "Left",
        "type": "integer"
      },
      "right": {
        "description": "The second integer to add.",
        "title": "Right",
        "type": "integer"
      }
    },
    "required": ["left", "right"],
    "type": "object"
  }
}
```

or you can use our tool runner!

### Tool runner

We provide a `client.beta.messages.tool_runner()` method that can automatically call tools defined with `@beta_tool()`. This method returns a `BetaToolRunner` class that is an iterator where each iteration yields a new `BetaMessage` instance from an API call. Iteration is driven by each message's `stop_reason`: on `tool_use` the runner executes the requested tools and sends the results back, on `pause_turn` or `compaction` it sends the turn back unchanged so the server can resume it, and on any other stop reason it stops after yielding that final message without running tools. With `resumption` enabled (beta), it sends the token of a `pause_turn`, or disables `resumption` if there is none. With the `resumption-2026-10-08` beta, it does not run the calls before a `fallback` block. With `BetaAutoResumeMiddleware` on the client, it also stops at a `pause_turn` that reached the middleware's limits.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    tools=[sum],
    messages=[{"role": "user", "content": "What is 9 + 10?"}],
)
for message in runner:
    rich.print(message)
```

Leaving the loop early does not end the runner: `runner.until_done()` resumes it and returns the final message. To stop a runner you will not resume, call `runner.close()` (`await runner.close()` for the async runner), which also ends its OpenTelemetry span.

The tool runner keeps its conversation in a message thread by default; pass `thread=False` to send the whole history with every request. `system` and `tools` cannot change during a run unless the runner was created with `thread=False`.

### Running tools while the reply streams

By default, the runner runs a reply's tools after your loop body for that reply ends. With `run_tools_eagerly=True` and `stream=True`, each tool runs as soon as the model finishes writing its call. To hold a call until your loop body ends, pass it to `runner.defer_tool_call()` when you see it. It won't have run yet. `runner.deferred_tool_calls` lists the held calls, so read it after the stream ends.

Here, `break` means the held call never runs. A call that ran while the reply streamed can't be taken back: if the reply is then cut short, or you replace the history, the model never gets its result and may ask for the same call again. So defer calls that aren't safe to run twice. See `examples/tools_runner_deferred_streaming.py`.

The calls run one at a time, in the order the model has moved on from them, and reading the stream waits while one runs. When a `resumption` token continues a turn that has calls waiting, those calls are held, and no call of the reply runs until your loop body ends. They then run, even if an earlier runner already ran them. A call that was held when you left the loop early gets an error result instead only from a new runner on the same thread. `until_done()` or a runner you give the token runs it. If the reply stopped at `max_tokens` or `server_timeout`, `until_done()` only stops holding the call, and the next runner on the thread runs it.

A toolset call, such as a browser or computer action, runs while the reply streams too, and its toolset's `confirm` is still asked before it runs. Once a toolset's call is held, that toolset's later calls in the reply wait with it until your loop body ends. Once one fails, they are not run at all.

### Compacting the conversation

With the `compact-2026-09-04` beta you decide when a conversation is compacted: a request with the `compaction` param returns a single `compaction` block, which then replaces the messages it summarizes. In a tool runner, call `runner.compact_before_next_turn()` and the runner does this for you.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    betas=["compact-2026-09-04"],
    tools=[search_docs],
    messages=[{"role": "user", "content": "Find every page that mentions rate limits."}],
)
for message in runner:
    if message.usage.input_tokens > 100_000:
        runner.compact_before_next_turn()
```

The call only schedules the compaction. Once the current turn has finished, including any tool calls, the runner requests a summary, replaces its message history with the compaction response the API returns, and carries on. If the current turn is the last one, the runner compacts and then stops. If you call it before iterating, the compaction is the first request. A turn that was paused (`pause_turn`) is resumed and finished first.

The compaction response is yielded like any other message and doesn't count towards `max_iterations`. It has `stop_reason == "compaction"`, the summary is in `message.content[0].content`, and its top-level `usage.input_tokens` and `usage.output_tokens` are 0: what the compaction cost is in `usage.iterations`. Calling `compact_before_next_turn()` while handling that message does nothing, so a threshold like the one above doesn't compact twice.

`compact_before_next_turn()` takes the same config as the `compaction` param of `messages.create()`, for example to give your own summarization instructions:

```py
runner.compact_before_next_turn({"type": "summarize", "instructions": "Keep the page URLs found so far."})
```

Calling it again before the compaction runs replaces the pending one.

The runner doesn't add the beta for you, so pass `betas=["compact-2026-09-04"]`.

`context_management`, `stop_sequences`, a `tool_choice` that forces a tool (`any` or `tool`) and the output format (`output_format` or `output_config["format"]`, including the one in each of the `fallbacks`) are left out of the compaction request, because the API doesn't accept them together with `compaction`, and are sent again afterwards. `compact_before_next_turn()` raises if `context_management` has a `compact_*` edit.

While you're handling the compaction response, `append_messages()` and replacing `messages` with `set_messages_params()` raise, because the compaction response is about to replace the messages. Other params can still be changed.

If the API returns no summary, the runner logs a warning and keeps the history as it is.

If the run ends on a turn that was cut short with tool calls whose results were never sent (`stop_reason == "max_tokens"`, for example), the pending compaction is skipped with a warning. With the resumption beta, the same goes for a turn whose last complete block is thinking or a server tool's call or result. It is also skipped if the run stops at `max_iterations` or you `break` out of the loop.

The `compaction` param itself can't be set on a tool runner, because every request in the loop would compact again.

### Adding and removing tools during a run

Changing the `tools` param in the middle of a conversation misses the prompt cache for everything sent so far. With the `inline-tools-2026-09-15` beta a tool change is sent as a message instead, and `runner.add_tools()` and `runner.remove_tools()` do that for you. `tools` is sent exactly as you first passed it on every request.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    betas=["inline-tools-2026-09-15"],
    tools=[get_time],
    messages=[{"role": "user", "content": "Find a slot for a 30 minute call with Sam next week."}],
)
for message in runner:
    if calendar.just_connected():
        runner.add_tools(find_free_slots)
    if calendar.just_disconnected():
        runner.remove_tools(find_free_slots)  # or by name: "find_free_slots"
```

`add_tools()` takes function tools and raw tool definitions, as `tool_runner(tools=...)` does, but not a runnable toolset, a raw definition of a toolset the runner has, or a tool named like one of its toolsets. The whole definition is sent to the model either way.

A function tool can be called from the request that carries its definition. If a tool of the same name is already there, the new function replaces it straight away: a call the model has already made in the message you're handling runs the new one.

Raw definitions are for server tools, such as `{"type": "web_search_20250305", "name": "web_search"}`, which the API runs. The tool runner never runs one: a call to it gets a "not found" error result and a warning, and it stops running a function tool of the same name straight away.

An `mcp_toolset` definition also needs its server in `mcp_servers`, which `add_tools()` doesn't change.

`remove_tools()` takes the tools themselves or their names.

The tool stops being run straight away: a call the model already made in the message you're handling gets the same "not found" error result as a call to an unknown tool. To bring it back, pass it to `add_tools()` again.

Removing a server tool only tells the model.

Changes made while you're handling a message are sent together as one `role: "system"` message, in the order you made them, right after that turn's tool results. Changes made before iterating follow the initial messages.

After a paused turn (`pause_turn`) the turn is sent back as it came, and the changes go out with the request after that.

Changes still waiting when the run ends are never sent.

The runner doesn't add the beta for you, so pass `betas=["inline-tools-2026-09-15"]`.

Changing `tools` with `set_messages_params()` misses the prompt cache and gives the runner no new function tool to run: a call to a tool added this way, or taken out of `tools` this way, is answered "not found", and a tool given back as its definition still runs. Unless the runner was created with `thread=False`, the definitions sent cannot change during a run and the runner raises `AnthropicError`, so use `add_tools()` and `remove_tools()`.

Use either these methods or `tool_addition` / `tool_removal` blocks you append yourself for a given tool, not both.

In the rare case where a compaction response comes back without `tool_changes` even though the messages it summarized added or removed tools, the model goes back to the tools in `tools`, and the tool runner doesn't detect it. Call `add_tools()` / `remove_tools()` again after that compaction if you need the change restored.

Runnable toolsets, such as a browser or computer toolset, can't be added or removed this way: a runner keeps the ones it was created with.

### Browser toolset

The browser toolset has its own guide, browser-toolset.md: subclassing `BetaAbstractBrowserToolset20260801` (or its async twin) to drive a real browser, its options, policies and result types, and how to run one safely.

### Computer toolset

The computer toolset has its own guide, computer-toolset.md: subclassing `BetaAbstractComputerToolset20260801` (or its async twin) to drive a desktop, its options and result types, coordinate scaling, the image-size limit, and how to run one safely.

### ToolError

To report an error from a tool back to the model, raise a `ToolError`. Unlike a plain exception, `ToolError` accepts content blocks, allowing you to include images or other structured content in the error response:

If a plain exception is raised, its `repr()` will be sent to the model as a text error and logged. `ToolError` is not logged since it represents an intentional error response. From a browser or computer toolset, only a `ToolError`'s text blocks are sent.

## Messages

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/resources/messages/messages.py`

**`Messages.with_raw_response`**

This property can be used as a prefix for any HTTP method call to return the raw response object instead of the parsed content.

**`Messages.with_streaming_response`**

An alternative to `.with_raw_response` that doesn't eagerly read the response body.

**`Messages.create`**

Send a structured list of input messages with text and/or image content, and the model will generate the next message in the conversation.

The Messages API can be used for either single queries or stateless multi-turn conversations.

`Args` — Note that our models may stop _before_ reaching this maximum. The limit applies to each call to the requested model. A request that uses server tools can call the model more than once, so `usage.output_tokens` can exceed `max_tokens`.

Set to `0` to populate the prompt cache without generating a response.

Different models have different maximum values for this parameter. See models for details.

Our models are trained to operate on alternating `user` and `assistant` conversational turns. When creating a new `Message`, you specify the prior conversational turns with the `messages` parameter, and the model then generates the next `Message` in the conversation. Consecutive `user` or `assistant` turns in your request will be combined into a single turn.

Each input message must be an object with a `role` and `content`. You can specify a single `user`-role message, or you can include multiple `user` and `assistant` messages.

If the final message uses the `assistant` role, the response content will continue immediately from the content in that message. This can be used to constrain part of the model's response. This is called prefill. On models that don't support prefill, creating a message that ends with a partial `assistant` response returns a 400 error. See Prefill not supported.

``json [{ "role": "user", "content": "Hello, Claude" }] ``

Note that if you want to include a system prompt, you can use the top-level `system` parameter.

There is a limit of 100,000 messages in a single request.

`model` — The model that will complete your prompt.

`cache_control` — Top-level cache control automatically applies a cache_control marker to the last cacheable block in the request.

`container` — Container identifier for reuse across requests.

`diagnostics` — Request-level diagnostics. Supply `previous_message_id` to have the response include `diagnostics.cache_miss_reason` explaining any prompt-cache divergence from that prior request.

`inference_geo` — Specifies the geographic region for inference processing. If not specified, the workspace's `default_inference_geo` is used.

`metadata` — An object describing metadata about the request.

`output_config` — Configuration options for the model's output, such as the output format.

`service_tier` — Determines whether to use priority capacity (if available) or standard capacity for this request.

Anthropic offers different levels of service for your API requests. See service-tiers for details.

`speed` — The inference speed mode for this request. `"fast"` enables high output-tokens-per-second inference.

Some models require the `fast-mode-2026-02-01` beta header when `speed` is `"fast"`. See fast mode for which models.

`stop_sequences` — Custom text sequences that will cause the model to stop generating.

Our models will normally stop when they have naturally completed their turn, which will result in a response `stop_reason` of `"end_turn"`.

If you want the model to stop generating when it encounters custom strings of text, you can use the `stop_sequences` parameter. If the model encounters one of the custom sequences, the response `stop_reason` value will be `"stop_sequence"` and the response `stop_sequence` value will contain the matched stop sequence.

`stream` — Whether to incrementally stream the response using server-sent events. When `true`, SDKs return a raw event stream.

In the TypeScript, Python and Ruby SDKs, the recommended way to stream is `messages.stream()`. It sets `stream` for you and accumulates the events into the final message. See Streaming with SDKs

A system prompt is a way of providing context and instructions to Claude, such as specifying a particular goal or role. See our guide to system prompts.

`thinking` — Configuration for Claude's thinking.

Which `type` values are accepted, and what happens when you omit `thinking`, depend on the model. See thinking for each model's behavior.

`tool_choice` — How the model should use the provided tools. The model can use a specific tool, any available tool, decide by itself, or not use tools at all.

`tools` — Definitions of tools that the model may use.

If you include `tools` in your API request, the model may return `tool_use` content blocks that represent the model's use of those tools. You can then run those tools using the tool input generated by the model and then optionally return results back to the model using `tool_result` content blocks.

There are two types of tools: client tools and server tools. The behavior described below applies to client tools. For server tools, see their individual documentation as each has its own behavior (e.g., the web search tool).

You might then run your `get_stock_price` tool with `{"ticker": "^GSPC"}` as an input, and return the following back to the model in a subsequent `user`

Tools can be used for workflows that include running client-side tools and functions, or more generally whenever you want the model to produce a particular JSON structure of output.

`user_profile_id` — The user profile ID to attribute this request to. Use when acting on behalf of a party other than your organization.

`workspace_id` — Optional header to select the Workspace for this request. The value is a Workspace ID (for example, `wrkspc_011CZkZaBF1tNoB5wlCeusgy`).

Only needed for credentials that can act on more than one Workspace. A credential that belongs to a specific Workspace may omit it; if sent, it must match that Workspace.

`extra_query` — Add additional query parameters to the request

`extra_body` — Add additional JSON properties to the request

`timeout` — Override the client-level default timeout for this request, in seconds

**`Messages.count_tokens`**

Count the number of tokens in a Message.

The Token Count API can be used to count the number of tokens in a Message, including tools, images, and documents, without creating it.

`Args` — Our models are trained to operate on alternating `user` and `assistant` conversational turns. When creating a new `Message`, you specify the prior conversational turns with the `messages` parameter, and the model then generates the next `Message` in the conversation. Consecutive `user` or `assistant` turns in your request will be combined into a single turn.

**`Messages.parse`**

Creates a message the same way `create` does, and parses the response text into the `output_format` type.

Pass a type, such as a Pydantic model, as `output_format` to send its JSON schema as `output_config.format` and get the result as `parsed_output`.

**`Messages.stream`**

Streams a message through a MessageStream, which accumulates the streamed events and parses tool inputs and structured output.

## Batches

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/resources/messages/batches.py`

**`Batches.create`**

Send a batch of Message creation requests.

The Message Batches API can be used to process multiple Messages API requests at once. Once a Message Batch is created, it begins processing immediately. Batches can take up to 24 hours to complete.

`user_profile_id` — The user profile ID to attribute the requests in this batch to. Use when acting on behalf of a party other than your organization. Applies to every request in the batch; an individual request whose `user_profile_id` body field conflicts with this header is errored.

**`Batches.retrieve`**

This endpoint is idempotent and can be used to poll for Message Batch completion.

To access the results of a Message Batch, make a request to the `results_url` field in the response.

`message_batch_id` — ID of the Message Batch.

**`Batches.list`**

List all Message Batches within a Workspace.

Most recently created batches are returned first.

`Args` — page of results immediately after this object.

`before_id` — ID of the object to use as a cursor for pagination. When provided, returns the page of results immediately before this object.

`limit` — Number of items to return per page.

Defaults to `20`. Ranges from `1` to `1000`.

**`Batches.cancel`**

Batches may be canceled any time before processing ends.

Once cancellation is initiated, the batch enters a `canceling` state, at which time the system may complete any in-progress, non-interruptible requests before finalizing cancellation.

The number of canceled requests is specified in `request_counts`. To determine which requests were canceled, check the individual results within the batch. Note that cancellation may not result in any canceled requests if they were non-interruptible.

**`Batches.results`**

Streams the results of a Message Batch as a `.jsonl` file.

Each line in the file is a JSON object containing the result of a single request in the Message Batch. Results are not guaranteed to be in the same order as requests. Use the `custom_id` field to match results to requests.

## Resources · Models

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/resources/models.py`

**`Models.retrieve`**

Get a specific model.

The Models API response can be used to determine information about a specific model or resolve a model alias to a model ID.

`model_id` — Model identifier or alias.

**`Models.list`**

The Models API response can be used to determine which models are available for use in the API. More recently released models are listed first.

`lifecycle` — Filter the list to models in any of the given lifecycle stages (`active`, `deprecated`, or `retired`). Up to 3 values. When omitted, the list contains the `active` and `deprecated` models; `retired` models appear only when `retired` is requested explicitly.

## Files

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/resources/beta/files.py`

**`Files.list`**

`Args` — (after de-duplication). Mutually exclusive with `page` and `limit`. When supplied, the response is always a single page (`next_page` is null). IDs that do not resolve to a visible File — including deleted Files — are silently omitted.

`page` — Opaque page cursor returned in a prior list response's `next_page`. Prefixed `page_`.

`scope_id` — Filter by scope ID. Only returns files associated with the specified scope (e.g., a session ID).

`betas` — Optional header to specify the beta version(s) you want to use.

**`Files.download`**

`file_id` — ID of the File.

**`Files.upload`**

`file` — The file to upload.

Only the final path component of the part's `filename` is kept; an absent or empty `filename` is replaced with `unnamed` plus the extension for the file's stored `mime_type`, when known.

`expires_in_seconds` — Seconds from upload until the file expires and its bytes become permanently unavailable. Must be between 3600 (one hour) and 7776000 (ninety days).

## Messages · Beta

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/resources/beta/messages/messages.py`

**`Messages.create`**

`billing_policy` — Declares which organization is billed for this request. `{"type": "billing_policy", "bill_to": "user_profile"}` bills the customer behind the user profile named in the `anthropic-user-profile-id` header, instead of your organization. If that customer has not linked an Anthropic organization to the profile, or has not allowed your organization to bill it, the request is rejected rather than billed to you. Omit the field, or send `"bill_to": "self"` (the default), to be billed as usual.

Message Batches does not currently support billing the customer behind a user profile. In a batch, omit the field or send `"bill_to": "self"`. A request in a batch that sets `"bill_to": "user_profile"` gets an `errored` result with an `invalid_request_error`, nobody is billed for it, and the batch's other requests run as usual.

When set on `POST /v1/messages`, the request is a compaction request: the conversation in `messages` is summarized and the response holds only the resulting `compaction` block (`stop_reason` `"compaction"`), which later requests send first in `messages` in place of the messages it summarizes. `POST /v1/messages/count_tokens` accepts this parameter and ignores it: the count it returns is for the conversation in `messages` as sent. Cannot be combined with `context_management`.

This allows you to control how Claude manages context across multiple requests, such as whether to clear function results or not.

`fallback_credit_token` — The `fallback_credit_token` from a prior refusal's `stop_details`.

When a preceding request was refused and returned a `fallback_credit_token`, pass that code here on the retry to have the retry's cache-creation tokens for the prefix that was warm on the refused model billed at the cache-read rate. Must be redeemed by the same organization and workspace, with the same request body (optionally extended by one appended `assistant` message whose content is the partial text — with any trailing whitespace stripped from the final text block — and paired server-tool blocks streamed before the refusal; the appended-assistant form is not available for requests with `output_format` set or forced `tool_choice`), on an eligible fallback model, on the same platform, and within 5 minutes of the refusal; a mismatch is a 400. A token minted mid-server-tool-loop whose partial content was continuable may only be redeemed with the appended-assistant form — if an exact-body retry is rejected with a 400 saying the token must be redeemed by continuing the partial response, retry with the appended-assistant form instead.

When the appended-assistant form is used on a model that otherwise disallows assistant-turn prefill, this token also authorizes that one prefill.

`fallbacks` — Opt-in server-side retry on one or more substitute models when the requested model declines for policy reasons. Tried in order: if the first entry also declines, the second is tried, and so on. Some models don't support fallbacks; on those models, a list of fallback models returns a 400 error. See Server-side fallback. The string "default" requests the requested model's server-defined default fallback configuration. On a model that doesn't support fallbacks, the request runs on the requested model alone, so a declined request stays declined.

`mcp_servers` — MCP servers to be utilized in this request

`server_timeout_minutes` — How many minutes the server works on the request: an integer from 15 to 60. The default is 60. The value is an upper bound and is not precise. A request that is still running at the timeout ends in a `timeout_error`. With `resumption` enabled, it ends with `stop_reason: "server_timeout"` instead, unless it has no new output or the server cannot stop it cleanly. A client that enables `resumption` can set its own timeout to the same value.

**`Messages.tool_runner`**

Run the tools the model calls until it stops asking for them, yielding each assistant message.

The loop runs over a message thread by default, so each turn sends only new messages. Pass `thread=False` to send the full history every turn.

`Args` — once you are done with the reply. This is optimistic: if the reply is interrupted or changes course, the tool may have already run, so use `runner.defer_tool_call()` to hold the calls that aren't safe to run twice. The calls run one at a time, and reading the stream waits while one runs. A toolset call, such as a browser or computer action, runs early too, and its toolset's `confirm` is still asked before it runs. Requires `stream=True`.

This will be the default in a future version.

**`Messages.thread`**

Start a message thread: a conversation the server holds between turns, so each request sends only the new messages. Takes the arguments of `create()` except `thread`, with `messages` optional, and sends nothing.

**`Messages.count_tokens`**

`billing_policy` — Declares which organization is billed when this body is sent to `/v1/messages`. Accepted here so that you can count the tokens of the exact body you will send, and otherwise ignored: counting tokens bills nobody, so no user profile is required.

`resumption` — Accepted here so that you can count the request that continues a paused turn. The request must match the paused request in the fields that this endpoint accepts. The block that the token stands for is counted. Counting does not use the token up.

## Skills

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/resources/beta/skills/skills.py`

**`Skills.create`**

`Args` — All files must be in the same top-level directory and must include a SKILL.md file at the root of that directory.

`display_name` — Human-readable, single-line label for the Skill. Maximum 255 characters. Always

`set` — derived from the SKILL.md frontmatter `name` when omitted at creation. Not unique.

**`Skills.retrieve`**

`Args` — The format and length of IDs may change over time.

**`Skills.list`**

`Args` — Ranges from `1` to `1000`. Defaults to `20`.

`page` — Pagination token for fetching a specific page of results.

`source` — Filter skills by source.

## Messages · Lib

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/lib/streaming/_messages.py`

**`MessageStream.text_stream`**

Iterator over just the text deltas in the stream.

**`MessageStream.close`**

Close the response and release the connection.

Automatically called if the response body is read to completion.

**`MessageStream.get_final_message`**

Waits until the stream has been read to completion and returns the accumulated `Message` object.

**`MessageStream.get_final_text`**

Returns all `text` content blocks concatenated together.

Currently the API will only respond with a single content block.

Will raise an error if no `text` content blocks were returned.

**`MessageStream.until_done`**

Blocks until the stream has been consumed

**`MessageStreamManager`**

Wrapper over MessageStream that is returned by `.stream()`.

**`AsyncMessageStream.text_stream`**

Async iterator over just the text deltas in the stream.

**`AsyncMessageStream.until_done`**

Waits until the stream has been consumed

**`AsyncMessageStreamManager`**

Wrapper over AsyncMessageStream that is returned by `.stream()` so that an async context manager can be used without `await`ing the original client call.

**`build`**

`_models.build()` without its walk over the field annotations: stream event fields are already constructed.

## Beta runner

[Source · anthropic 2.25.0](https://pypi.org/project/anthropic/2.25.0/)

Module file · `anthropic/lib/tools/_beta_runner.py`

**`BaseToolRunner.set_messages_params`**

Update the parameters for the next API call. This invalidates any cached tool responses. With `run_tools_eagerly`, a tool call of the reply that has run doesn't run again.

The new params replace the old ones, so a field they leave out is no longer sent, except `betas`, `user_profile_id` and `workspace_id`, which stay as they are. A `user_profile_id` left out together with the `billing_policy` isn't kept. `system` and the `tools` sent cannot change during a run: use `add_tools()` and `remove_tools()`, or create the runner with `thread=False`. A function tool or toolset taken out of `tools` is no longer run, and a function tool added to them is never run. Params without `tools` send none and leave what is run as it is.

`params` — Either new parameters or a function to mutate existing parameters

**`BaseToolRunner.append_messages`**

Add one or more messages to the conversation history.

This invalidates the cached tool response, i.e. if tools were already called, then they will be called again on the next loop iteration. With `run_tools_eagerly`, a tool call of the reply that has run doesn't run again.

**`BaseToolRunner.compact_before_next_turn`**

Compact the conversation before the model's next turn.

This only schedules the compaction. Once the current turn has finished, including any tool calls, the runner requests a summary and replaces the message history with the compaction response the API returns. That response is yielded like any other message, with `stop_reason == "compaction"`, and the runner then carries on.

Calling this again before the compaction runs replaces the pending one. Requires the `compact-2026-09-04` beta.

`compaction` — The compaction config to send. Defaults to `{"type": "summarize"}`.

**`BaseToolRunner.add_tools`**

Give the model more tools without changing the `tools` param, which would miss the prompt cache.

The definitions are sent in `tool_addition` blocks with the next request. A function tool is run straight away, in place of any tool of the same name, even for a call already in the message being handled. A call that ran while the reply streamed keeps its result. A raw definition is for server tools, such as web

`search` — the tool runner never runs it, and it stops running a function tool of the same name. Requires the `inline-tools-2026-09-15` beta. Passing a runnable toolset, a raw definition of a toolset the runner has, or a tool named like one of its toolsets raises `ToolsetContractError` and adds nothing: a runner's toolsets are fixed when it is created, and the API rejects another tool with a toolset's name.

Args: *tools: Function tools, such as `@beta_tool` functions, or raw tool definitions.

**`BaseSyncToolRunner.close`**

Stop the runner early and end its span. Use it when you won't resume the runner with `until_done()`.

Iterating a closed runner yields nothing. Closing a runner that is done has no effect.

**`BaseSyncToolRunner.until_done`**

Consumes the tool runner stream and returns the last message if it has not been consumed yet. If it has, it simply returns the last message.

**`BaseSyncToolRunner.generate_tool_call_response`**

Generate a MessageParam by calling tool functions with any tool use blocks from the last message.

Note the tool call response is cached, repeated calls to this method will return the same response. With `run_tools_eagerly`, it reuses the results of the reply's calls that have run and runs the rest, including the ones `defer_tool_call()` is holding, so that no call runs twice.

None can be returned if no tool call was applicable.

**`BetaToolRunner`**

Run the tool loop over `thread`, or over the thread that `client.beta.messages.tool_runner()` makes for `params`. Pass either `thread`, or `params`, `tools` and `client`.

`thread` — The message thread to run the loop over. The runner runs the thread's tools.

`params` — The params of the requests. Their `tools` are the tool definitions to send.

`options` — The request options of every request.

`tools` — The tools and toolsets to run.

`client` — The client that sends the requests.

`max_iterations` — How many replies the loop asks for at most. There is no limit by default.

**`BetaStreamingToolRunner`**

`run_tools_eagerly` — Run each tool as soon as its call is complete, before the reply finishes. See `client.beta.messages.tool_runner()`.

**`BetaStreamingToolRunner.defer_tool_call`**

Hold a tool call of the current reply until you are done with the reply, which is when it runs without `run_tools_eagerly`: at the end of the loop body, or when you call `generate_tool_call_response()`.

With `run_tools_eagerly` the runner otherwise runs each call while the reply streams, once the model has moved on from it: when the next block starts, or the reply stops with `tool_use`. The call runs when you ask for the event after that one, so you can hold it while you handle any event up to and including that one. The other calls of the reply still run early, except the later calls of the same toolset, which a toolset runs in order. It does nothing for a call that has run, outside the loop body, and without `run_tools_eagerly`.

`tool_use` — The `tool_use` block of the call, or its id.

**`BetaStreamingToolRunner.deferred_tool_calls`**

The tool calls of the current reply that `defer_tool_call()` is holding, in the model's order, as their `tool_use` blocks.

A call is in the list once its block has finished streaming, so read the list when you are done with the stream. A call that has run is not in it. It is empty without `run_tools_eagerly`. When the reply resumes a turn that already has tool calls, those are in the list too, and no call runs while the reply streams.

Held calls are listed whatever the reply's `stop_reason`, because `generate_tool_call_response()` runs them whatever it is. After `max_tokens` the input of the last call can be cut off.

**`EagerToolCalls`**

The tool calls of one streamed reply, for a tool runner with `run_tools_eagerly`. If the reply resumes a turn that already has tool calls, they are in `waiting`, and no call runs while the reply streams.

**`EagerToolCalls.track`**

Follows the reply, and returns the call that `event` shows the model has moved on from, if any.

A call's own `content_block_stop` isn't enough, because a reply that is cut off closes its last call too. After a `fallback` block no call is returned, so the rest wait for the reply to end.

**`constructor_arguments_error`**

The error for a tool runner constructor call that has neither of the two sets of `arguments`, or both.

**`malformed_toolset_call_result`**

Build the error result for a call that is named after a toolset in the run but has no `toolset_name`.

Its input holds actions for that toolset in a form the runner cannot run. The text says what is wrong and names the actions where it can. Apart from action names, it does not repeat the model's input.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- anthropics/anthropic-sdk-python contributors — Apache 2.0
- anthropic 2.25.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
