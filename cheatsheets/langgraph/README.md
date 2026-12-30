# LangGraph Cheat Sheet

Build a state graph with conditional branches, use partial updates and trace both routing outcomes.

Route a support request to a draft or a human queue. Use a deterministic score to isolate routing behavior. A real model can supply a score later, after calibration on labeled tickets.

## LangGraph commands

The Python examples run in process. Development server commands also require a compatible graph project containing langgraph.json, a declared graph object and dependencies. Keep test traces private.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://docs.langchain.com/langsmith/cli) · 30 commands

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
python -m pip show langgraph
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; print("Import OK")'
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

**Change** · Check syntax before running the state.py example. This does not execute application logic.

```bash
python -m py_compile state.py
```

**Change** · Apply a typed state update. The graph returns a count of five.

```bash
python state.py
```

**Change** · Check syntax before running the route.py example. This does not execute application logic.

```bash
python -m py_compile route.py
```

**Change** · Route a request with a condition. The two fixtures take different branches.

```bash
python route.py
```

**Change** · Check syntax before running the memory.py example. This does not execute application logic.

```bash
python -m py_compile memory.py
```

**Change** · Continue a thread in memory. The second invocation contains both entries.

```bash
python memory.py
```

### State and execution

**Check** · Identify the reserved entry and exit sentinels when reading graph edges.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; print(START, END)'
```

**Check** · Register a node and verify its name without compiling the graph.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; g=StateGraph(dict); g.add_node("echo",lambda s:s); print(list(g.nodes))'
```

**Check** · Inspect static edges before adding routing logic.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; g=StateGraph(dict); g.add_node("echo",lambda s:s); g.add_edge(START,"echo"); print(g.edges)'
```

**Check** · Inspect a combined navigation and state update object.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; from langgraph.types import Command; print(Command(goto="review",update={"status":"pending"}))'
```

**Check** · Build an individual work item for a fan-out operation.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; from langgraph.types import Send; print(Send("worker",{"id":7}))'
```

**Check** · Confirm a new in-memory saver has no previous checkpoint.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; from langgraph.checkpoint.memory import InMemorySaver; print(InMemorySaver().get({"configurable":{"thread_id":"lab"}}))'
```

**Check** · Inspect a bounded retry policy before attaching it to an idempotent node.

```bash
python -c 'from langgraph.graph import StateGraph, START, END; from langgraph.types import RetryPolicy; print(RetryPolicy(max_attempts=2))'
```

### Local graph server

**Change** · Install the optional in-memory development runtime in this environment.

```bash
python -m pip install "langgraph-cli[inmem]"
```

**Check** · Check the separately versioned graph CLI.

```bash
langgraph --version
```

**Check** · Check the project file syntax privately before starting a server.

```bash
python -m json.tool langgraph.json
```

**Check** · Find host, port and browser options supported by your installed runtime.

```bash
langgraph dev --help
```

**Change** · Start a trusted graph on loopback without automatically opening Studio.

```bash
langgraph dev --no-browser --host 127.0.0.1 --port 2024
```

**Check** · Check server liveness from a second terminal.

```bash
curl -fsS http://127.0.0.1:2024/ok
```

**Change** · Build an image from reviewed project dependencies with Docker. Exclude secret files.

```bash
langgraph build -t lab-graph:local
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install langgraph==1.3.6 langchain-core==1.9.8
```

### 1. Apply a typed state update

A node returns the keys it changes. StateGraph merges the update into the typed state before END. No model or API key is required.

Save as state.py and run python state.py.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    count: int

g = StateGraph(State)
g.add_node("increment", lambda s: {"count": s["count"] + 1})
g.add_edge(START, "increment")
g.add_edge("increment", END)
out = g.compile().invoke({"count": 4})
assert out["count"] == 5
print(out)
```

> **Expected result** · The graph returns a count of five.

### 2. Route a request with a condition

Use a deterministic threshold to send uncertain requests to review. Both branches terminate explicitly so the graph cannot cycle indefinitely.

Save as route.py and run python route.py.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    score: float
    decision: str

g = StateGraph(State)
for name in ["review", "accept"]:
    g.add_node(name, lambda s, label=name: {"decision": label})
    g.add_edge(name, END)
g.add_conditional_edges(START, lambda s: "review" if s["score"] < .8 else "accept")
app = g.compile()
for value in [.4, .95]:
    print(app.invoke({"score": value, "decision": ""})["decision"])
```

> **Expected result** · The two fixtures take different branches.

### 3. Continue a thread in memory

A reducer appends new values instead of replacing the list. The thread ID identifies the checkpoint sequence. InMemorySaver loses state when this process exits.

Save as memory.py and run python memory.py.

```python
from typing import Annotated, TypedDict
from operator import add
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver

class State(TypedDict):
    items: Annotated[list[str], add]

g = StateGraph(State)
g.add_node("keep", lambda s: {"items": []})
g.add_edge(START, "keep")
g.add_edge("keep", END)
app = g.compile(checkpointer=InMemorySaver())
cfg = {"configurable": {"thread_id": "lab"}}
app.invoke({"items": ["A"]}, cfg)
result = app.invoke({"items": ["B"]}, cfg)
assert result["items"] == ["A", "B"]
print(result)
```

> **Expected result** · The second invocation contains both entries.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `StateGraph` | Graph builder with a state schema |
| `START` | Entry marker |
| `END` | Termination marker |
| `add_node` | Register a state update |
| `add_conditional_edges` | Select the next node from state |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
langgraph>=1,<2
```

## Worked example

### `flow.py`

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict, total=False):
    text: str
    score: float
    result: str

def assess(state):
    known = state["text"].strip().lower() == "opening hours"
    return {"score": 0.95 if known else 0.25}

def route(state):
    return "draft" if state["score"] >= 0.9 else "review"

builder = StateGraph(State)
builder.add_node("assess", assess)
builder.add_node("draft", lambda s: {"result": "Open 9 to 5"})
builder.add_node("review", lambda s: {"result": "Human review"})
builder.add_edge(START, "assess")
builder.add_conditional_edges("assess", route, ["draft", "review"])
for node in ["draft", "review"]:
    builder.add_edge(node, END)
graph = builder.compile()

if __name__ == "__main__":
    print(graph.invoke({"text": "Opening hours"}))
```

```bash
python flow.py
```

The final state keeps the original text and adds score and result. Nodes return only the keys they change. The routing function chooses a node name without mutating state.

## Verify the result

### `check.py`

```python
from flow import graph, route

events = list(graph.stream({"text": "Refund"}, stream_mode="updates"))
print(events)
assert [next(iter(e)) for e in events] == ["assess", "review"]
assert route({"score": 0.90}) == "draft"
assert route({"score": 0.899}) == "review"
```

```bash
python check.py
```

Expect two updates. The routing function itself emits no state update. The boundary tests document that equality is accepted.

## Practice exercise

Introduce a third path for empty input. Give it an explicit edge to END and test whitespace-only text. Keep routing decisions separate from side effects.

## Troubleshooting

**Both branches run** — Check for an extra unconditional edge from assess alongside the conditional edges.

**Missing state key** — Validate the initial text before invoking the graph. A TypedDict describes structure without enforcing it at runtime.

## Official documentation

[LangGraph reference](https://docs.langchain.com/oss/python/langgraph/graph-api)


## Practice lab

### A workflow repeats a completed step

Log the state returned by each node and the routing decision separately. Resume after a simulated interruption. Give an external action a stable operation ID so replay cannot duplicate it. Test the boundary case that should route directly to END.

## LangGraph reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## State · Message · Langgraph · Types

### State

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/graph/state.py`

**`StateGraph`**

A graph whose nodes communicate by reading and writing to a shared state.

The signature of each node is `State -&gt; Partial`.

Each state key can optionally be annotated with a reducer function that will be used to aggregate the values of that key received from multiple nodes. The signature of a reducer function is `(Value, Value) -&gt; Value`.

`StateGraph` is a builder class and cannot be used directly for execution. You must first call `.compile()` to create an executable graph that supports methods like `invoke()`, `stream()`, `astream()`, and `ainvoke()`. See the `CompiledStateGraph` documentation for more details.

`state_schema` — The schema class that defines the state.

`context_schema` — The schema class that defines the runtime context.

Use this to expose immutable context data to your nodes, like `user_id`, `db_conn`, etc.

`input_schema` — The schema class that defines the input to the graph.

`output_schema` — The schema class that defines the output from the graph.

The `config_schema` parameter is deprecated in v0.6.0 and support will be removed in v2.0.0. Please use `context_schema` instead to specify the schema for run-scoped context.

**`StateGraph.set_node_defaults`**

Set default node policies that apply to every node in this graph.

Per-node values passed to `add_node` always take precedence over these defaults. Defaults are applied at `compile()` time. Policies set here are not inherited by subgraphs.

`retry_policy` and `timeout` defaults apply to all nodes, including error-handler nodes. `cache_policy` and `error_handler` defaults only apply to regular nodes -- caching error-handler results is unsafe, and handlers must never catch themselves.

`Args` — their own via `add_node(..., retry_policy=...)`. Also applies to error-handler nodes.

`cache_policy` — Default cache policy for nodes that don't specify their own via `add_node(..., cache_policy=...)`. Does not apply to error-handler nodes.

`error_handler` — Default error handler invoked when any regular node raises and does not have its own `error_handler` set via `add_node`. The handler is not invoked when an error-handler node itself raises -- handler failures fail the run.

`timeout` — Default timeout policy for nodes that don't specify their own via `add_node(..., timeout=...)`. Also applies to error-handler nodes. Accepts a `TimeoutPolicy`, a number of seconds (`float`), or a `timedelta`.

`Self` — The builder instance, for chaining.

**`StateGraph.add_node`**

Add a new node to the `StateGraph`, input schema is inferred as the state schema.

Will take the name of the function/runnable as the node name.

`node` — The function or runnable this node will run.

`defer` — Whether to defer the execution of the node until the run is about to end.

`metadata` — The metadata associated with the node.

`input_schema` — The input schema for the node. (Default: the graph's state schema)

`retry_policy` — The retry policy for the node.

If a sequence is provided, the first matching policy will be applied.

`cache_policy` — The cache policy for the node.

Useful for edgeless graphs with nodes that return `Command` objects.

If a `dict` is provided, the keys will be used as the target node names and the values will be used as the labels for the edges.

If a `tuple` is provided, the values will be used as the target node names.

This is only used for graph rendering and doesn't have any effect on the graph execution.

Add a new node to the `StateGraph` where input schema is specified.

`input_schema` — The input schema for the node.

`node` — The name of the node.

`action` — The function or runnable this node will run.

Add a new node to the `StateGraph`, input schema is specified.

`Args` — If a string is provided, it will be used as the node name, and action will be used as the function or runnable.

`action` — The action associated with the node.

Will be used as the node function or runnable if `node` is a string (node name).

Add a new node to the `StateGraph`.

`error_handler` — Optional node-level error handler callable for this node.

`trace_policy` — Optional policy controlling how this node's run is traced. Its `process_inputs` callable transforms the node's input before it is recorded (e.g. to omit or summarize large message history) without changing the value passed to the node. Does not affect execution.

`timeout` — Timeout for each node attempt. A number or `timedelta` is a hard wall-clock cap and is not refreshed. Use `TimeoutPolicy` to configure both a wall-clock `run_timeout` and an `idle_timeout` refreshed by progress signals. When exceeded, a `NodeTimeoutError` is raised and the retry policy (if any) decides whether to retry. Timeouts are supported only for async nodes; sync nodes cannot be safely cancelled in-process.

**`StateGraph.add_edge`**

Add a directed edge from the start node (or list of start nodes) to the end node.

When a single start node is provided, the graph will wait for that node to complete before executing the end node. When multiple start nodes are provided, the graph will wait for ALL of the start nodes to complete before executing the end node.

`start_key` — The key(s) of the start node(s) of the edge.

`end_key` — The key of the end node of the edge.

**`StateGraph.add_conditional_edges`**

Add a conditional edge from the starting node to any number of destination nodes.

`path` — The callable that determines the next node or nodes.

If not specifying `path_map` it should return one or more nodes.

If it returns `'END'`, the graph will stop execution.

`path_map` — Optional mapping of paths to node names.

If omitted the paths returned by `path` should be node names.

`Self` — The instance of the graph, allowing for method chaining.

Without type hints on the `path` function's return value (e.g., `-&gt; Literal["foo", "end"]:`) or a path_map, the graph visualization assumes the edge could transition to any node in the graph.

**`StateGraph.add_sequence`**

Add a sequence of nodes that will be executed in the provided order.

`Args` — If no names are provided, the name will be inferred from the node object (e.g. a `Runnable` or a `Callable` name).

Each node will be executed in the order provided.

**`StateGraph.set_entry_point`**

Specifies the first node to be called in the graph.

`key` — The key of the node to set as the entry point.

**`StateGraph.set_conditional_entry_point`**

Sets a conditional entry point in the graph.

`Args` — If not specifying `path_map` it should return one or more nodes.

**`StateGraph.set_finish_point`**

Marks a node as a finish point of the graph.

If the graph reaches this node, it will cease execution.

`key` — The key of the node to set as the finish point.

**`StateGraph.compile`**

Compiles the `StateGraph` into a `CompiledStateGraph` object.

The compiled graph implements the `Runnable` interface and can be invoked, streamed, batched, and run asynchronously.

`Args` — If provided, this `Checkpointer` serves as a fully versioned "short-term memory" for the graph, allowing it to be paused, resumed, and replayed from any point.

If `None`, it may inherit the parent graph's checkpointer when used as a subgraph.

If `False`, it will not use or inherit any checkpointer.

The `thread_id` is the key used to store and retrieve checkpoints. Use a unique ID for independent runs, or reuse the same ID to accumulate state across invocations (e.g., for conversation memory).

`interrupt_before` — An optional list of node names to interrupt before.

`interrupt_after` — An optional list of node names to interrupt after.

`debug` — A flag indicating whether to enable debug mode.

`name` — The name to use for the compiled graph.

`transformers` — Optional sequence of `StreamTransformer` classes or configured factories. Classes and factories are instantiated per run whenever `stream_events(version="v3")` / `astream_events(version="v3")` is called and are propagated to subgraph scopes. Custom factories should follow the standard `StreamTransformer` constructor shape by accepting `scope` as their first argument. Appended after the built-in stream transformers.

`transformers` is deprecated along with `stream_events(version="v3")` and `astream_events(version="v3")`, and will be removed in LangGraph 1.4.0. Use `stream()` or `astream()` with `stream_mode` and `version="v2"` instead. See the migration guide.

### Message

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/graph/message.py`

**`add_messages`**

Merges two lists of messages, updating existing messages by ID.

By default, this ensures the state is "append-only", unless the new message has the same ID as an existing message.

`left` — The base list of `Messages`.

`right` — The list of `Messages` (or single `Message`) to merge into the base list.

`format` — The format to return messages in. If `None` then `Messages` will be returned as is. If `langchain-openai` then `Messages` will be returned as `BaseMessage` objects with their contents formatted to match OpenAI message format, meaning contents can be string, `'text'` blocks, or `'image_url'` blocks and tool responses are returned as their own `ToolMessage` objects.

Must have `langchain-core&gt;=0.3.11` installed to use this feature.

`Returns` — If a message in `right` has the same ID as a message in `left`, the message from `right` will replace the message from `left`.

`Example` — Basic usage ``python from langchain_core.messages import AIMessage, HumanMessage

`messages` — Annotated[list, add_messages(format="langchain-openai")]

**`MessageGraph`**

A StateGraph where every node receives a list of messages as input and returns one or more messages as output.

MessageGraph is a subclass of StateGraph whose entire state is a single, append-only* list of messages. Each node in a MessageGraph takes a list of messages as input and returns zero or more messages as output. The `add_messages` function is used to merge the output messages from each node into the existing list of messages in the graph's state.

**`push_message`**

Write a message manually to the `messages` / `messages-tuple` stream mode.

Will automatically write to the channel specified in the `state_key` unless `state_key` is `None`.

### Langgraph · Types

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/types.py`

**`TaskPayload`**

Payload for a task start event.

**`TaskResultPayload`**

Payload for a task result event.

**`CheckpointTask`**

A task entry within a `CheckpointPayload`.

**`CheckpointPayload`**

Payload for a checkpoint event.

**`ValuesStreamPart`**

Stream part emitted for `stream_mode="values"`.

`data` contains the full state after each step, as returned by `read_channels()`.

**`UpdatesStreamPart`**

Stream part emitted for `stream_mode="updates"`.

`data` maps node names to their outputs. May also contain `interrupt` (tuple of `Interrupt` dicts) and `metadata` keys.

**`MessagesStreamPart`**

Stream part emitted for `stream_mode="messages"`.

`data` is a 2-tuple of `(message, metadata)` where `message` is a `BaseMessage` (e.g. `AIMessageChunk`) and `metadata` is a dict containing keys like `langgraph_step`, `langgraph_node`, `langgraph_triggers`, etc.

**`CustomStreamPart`**

Stream part emitted for `stream_mode="custom"`.

`data` is whatever value was passed to `StreamWriter` inside a node.

**`CheckpointStreamPart`**

Stream part emitted for `stream_mode="checkpoints"`.

**`TasksStreamPart`**

Stream part emitted for `stream_mode="tasks"`.

For task start events, `data` is a `TaskPayload` with `id`, `name`, `input`, and `triggers` keys.

For task result events, `data` is a `TaskResultPayload` with `id`, `name`, `error`, `interrupts`, and `result` keys.

**`DebugStreamPart`**

Stream part emitted for `stream_mode="debug"`.

**`ToolsStreamPart`**

Stream part emitted for `stream_mode="tools"`.

`data` is a `ToolsPayload`: one of the `tool-started`, `tool-output-delta`, `tool-finished` and `tool-error` events, told apart by its `event` key.

**`GraphOutput`**

Typed container returned by `invoke()` / `ainvoke()` with `version="v2"`.

`value` — The final output of the graph (dict, Pydantic model, dataclass, etc.).

`interrupts` — Any interrupts that occurred during execution.

**`RetryPolicy`**

Configuration for retrying nodes.

**`TimeoutPolicy`**

Configuration for timing out node attempts.

Timeouts rely on asyncio cancellation. If your node uses synchronous time.sleep() or other CPU-bound work that blocks the GIL, the timeout will not be fired until after the event loop has been released.

Under `refresh_on="auto"`, an internal handler refreshes the timeout on any callback event that occurs in the execution of the node or its nested descendants.

**`TimeoutPolicy.coerce`**

Normalize a timeout value to positive-second policy fields.

**`CachePolicy`**

Configuration for caching nodes.

**`TracePolicy`**

Configuration for how a node's run is traced.

`Scope` — this only transforms what the node's *own* run records. Child runs created by a traced `bound` runnable and the root graph run are not affected. Plain function nodes are traced with `trace=False`, so they have no such child runs.

Not intended to redact secrets. To redact inputs/outputs across all runs (children included), use the LangSmith client's `hide_inputs`/`hide_outputs`/`anonymizer` instead.

Each processor receives the node's raw input/output value (not a normalized kwargs dict) and returns the value to record.

**`omit_payload`**

`TracePolicy` helper that records an empty payload, dropping the value entirely.

Use as `process_inputs` and/or `process_outputs` on a `TracePolicy` to keep a node's span and its timing while omitting its inputs/outputs from the trace.

**`Interrupt`**

Information about an interrupt that occurred in a node.

**`CacheKey`**

Cache key for a task.

**`StateSnapshot`**

Snapshot of the state of the graph at the beginning of a step.

**`Send`**

A message or packet to send to a specific node in the graph.

The `Send` class is used within a `StateGraph`'s conditional edges to dynamically invoke a node with a custom state at the next step.

Importantly, the sent state can differ from the core graph's state, allowing for flexible and dynamic workflow management.

One such example is a "map-reduce" workflow where your graph invokes the same node multiple times in parallel with different states, before aggregating the results back into the main graph's state.

`arg` — The state or message to send to the target node.

`timeout` — Optional timeout policy for this specific pushed task. If omitted, the target node's timeout policy is used.

`jokes` — Annotated[list[str], operator.add]

Initialize a new instance of the `Send` class.

`timeout` — Optional timeout policy for this specific pushed task. A number or `timedelta` is treated as a hard `run_timeout`.

**`Command`**

One or more commands to update the graph's state and send messages to nodes.

`Args` — - `None`: the current graph - `Command.PARENT`: closest parent graph

`update` — Update to apply to the graph's state.

**`interrupt`**

Interrupt the graph with a resumable exception from within a node.

The `interrupt` function enables human-in-the-loop workflows by pausing graph execution and surfacing a value to the client. This value can communicate context or request input required to resume execution.

In a given node, the first invocation of this function raises a `GraphInterrupt` exception, halting execution. The provided `value` is included with the exception and sent to the client executing the graph.

A client resuming the graph must use the `Command` primitive to specify a value for the interrupt and continue execution. The graph resumes from the start of the node, re-executing all logic.

If a node contains multiple `interrupt` calls, LangGraph matches resume values to interrupts based on their order in the node. This list of resume values is scoped to the specific task executing the node and is not shared across tasks.

To use an `interrupt`, you must enable a checkpointer, as the feature relies on persisting the graph state.

`human_value` — Optional[str] """Human value will be updated using an interrupt."""

for chunk in graph.stream({"foo": "abc"}, config): print(chunk)

for chunk in graph.stream(Command(resume="some input from a human!!!"), config): print(chunk)

`value` — The value to surface to the client when the graph is interrupted.

`response_schema` — Optional schema for the value expected on resume, surfaced to clients so they can render a typed input form. Accepts a JSON Schema `dict` (used as-is, resume values are not validated), or a Pydantic model class, `TypedDict`, or dataclass, which are converted to JSON Schema for clients and used to validate the resume value; the validated object is what `interrupt` returns.

`Returns` — validated against `response_schema` when one that supports validation was given.

**`Overwrite`**

Receiving multiple `Overwrite` values for the same channel in a single super-step will raise an `InvalidUpdateError`.

`messages` — Annotated[list, operator.add]

## Pregel · Main · Last value · Runtime

### Pregel · Main

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/pregel/main.py`

**`NodeBuilder.subscribe_only`**

Subscribe to a single channel.

**`NodeBuilder.subscribe_to`**

Node will be invoked when any of these channels are updated, with a dict of the channel values as input.

`read` — If `True`, the channels will be included in the input to the node. Otherwise, they will trigger the node without being sent in input.

**`NodeBuilder.read_from`**

Adds the specified channels to read from, without subscribing to them.

**`NodeBuilder.do`**

Adds the specified node.

**`NodeBuilder.write_to`**

`Args` — kwargs: Channel name and value mappings.

**`NodeBuilder.meta`**

Add tags or metadata to the node.

**`NodeBuilder.add_retry_policies`**

Adds retry policies to the node.

**`NodeBuilder.add_cache_policy`**

Adds cache policies to the node.

**`NodeBuilder.set_timeout`**

Set the per-attempt timeout policy for this node.

**`Pregel`**

Pregel manages the runtime behavior for LangGraph applications.

Pregel combines actors and channels into a single application. Actors read data from channels and write data to channels. Pregel organizes the execution of the application into multiple steps, following the Pregel Algorithm/Bulk Synchronous Parallel model.

Repeat until no actors are selected for execution, or a maximum number of steps is reached.

An actor is a `PregelNode`. It subscribes to channels, reads data from them, and writes data to them. It can be thought of as an actor in the Pregel algorithm. `PregelNodes` implement LangChain's Runnable interface.

**`Pregel.get_graph`**

Return a drawable representation of the computation graph.

**`Pregel.with_config`**

Create a copy of the Pregel object with an updated config.

**`Pregel.get_subgraphs`**

Get the subgraphs of the graph.

`Args` — as `parent|child` (without task IDs). A nested namespace needs `recurse=True`.

`recurse` — Whether to recurse into the subgraphs. If `False`, only the immediate subgraphs will be returned.

**`Pregel.get_state`**

Get the current state of the graph.

**`Pregel.get_state_history`**

Get the history of the state of the graph.

**`Pregel.aget_state_history`**

Asynchronously get the history of the state of the graph.

**`Pregel.bulk_update_state`**

Apply updates to the graph state in bulk. Requires a checkpointer to be set.

`supersteps` — A list of supersteps, each including a list of updates to apply sequentially to a graph state.

Each update is a tuple of the form `(values, as_node, task_id)` where `task_id` is optional.

**`Pregel.abulk_update_state`**

Asynchronously apply updates to the graph state in bulk. Requires a checkpointer to be set.

**`Pregel.update_state`**

Update the state of the graph with the given values, as if they came from node `as_node`. If `as_node` is not provided, it will be set to the last node that updated the state, if not ambiguous.

**`Pregel.aupdate_state`**

Asynchronously update the state of the graph with the given values, as if they came from node `as_node`. If `as_node` is not provided, it will be set to the last node that updated the state, if not ambiguous.

**`Pregel.stream`**

Stream graph steps for a single input.

`input` — The input to the graph.

`config` — The configuration to use for the run.

`context` — The static context to use for the run. !!! version-added "Added in version 0.6.0"

You can pass a list as the `stream_mode` parameter to stream multiple modes at once. The streamed outputs will be tuples of `(mode, data)`.

`print_mode` — Accepts the same values as `stream_mode`, but only prints the output to the console, for debugging purposes.

Does not affect the output of the graph in any way.

`output_keys` — The keys to stream, defaults to all non-context channels.

`interrupt_before` — Nodes to interrupt before, defaults to all nodes in the graph.

`interrupt_after` — Nodes to interrupt after, defaults to all nodes in the graph.

`durability` — The durability mode for the graph execution, defaults to `"async"`.

`control` — Optional run control used to request cooperative drain.

`subgraphs` — Whether to stream events from inside subgraphs, defaults to `False`.

If `True`, the events will be emitted as tuples `(namespace, data)`, or `(namespace, mode, data)` if `stream_mode` is a list, where `namespace` is a tuple with the path to the node where a subgraph is invoked, e.g. `("parent_node:", "child_node:")`.

Yields: The output of each step in the graph. The output shape depends on the `stream_mode`.

**`Pregel.astream`**

Asynchronously stream graph steps for a single input.

**`Pregel.stream_events`**

Stream events from this graph.

For `version="v1"` / `"v2"`, delegates to `Runnable.(a)stream_events`; synchronous v1/v2 event streaming is not implemented in langchain-core, so use `astream_events` for those versions. For `version="v3"`, returns a `GraphRunStream` whose typed projections the caller drives by iterating — no background thread.

`version="v3"` is deprecated and will be removed in LangGraph 1.4.0. Use `stream()` with `stream_mode` and `version="v2"` instead. See the migration guide.

Builds a `StreamMux` from the built-in transformers, this graph's compile-time `stream_transformers`, and any additional `transformers=` supplied at the call site. `run.output`, `run.interrupted`, and `run.interrupts` work regardless of which transformers are registered.

`Note` — of a `stream_events(version="v3")` run is not fully supported. The outer v3 messages handler reroutes `BaseChatModel.invoke` through the v2 event protocol, so the inner v1 handler does not see `on_llm_new_token` chunks. The inner stream still yields a finalized message via `on_llm_end`. Call `chat_model.stream(...)` explicitly to get token-level streaming.

`version` — Streaming-event schema version. `"v3"` selects the content-block-centric streaming protocol.

`interrupt_before` — Nodes to interrupt before, if any. Honored on every version that can run; type-checked only on the `version="v3"` overloads.

`interrupt_after` — Nodes to interrupt after, if any. Honored on every version that can run; type-checked only on the `version="v3"` overloads.

`control` — Optional run control used to request cooperative drain. Honored on every version that can run; type-checked only on the `version="v3"` overloads.

`Returns` — to drive the run. For `version="v1"`/`"v2"`, `astream_events` yields `StreamEvent` dicts; the synchronous v1/v2 path is not implemented in langchain-core.

**`Pregel.astream_events`**

For `version="v3"`, returns an `AsyncGraphRunStream` whose projections can be awaited concurrently; each subscribed cursor drives the pump when its buffer is empty. The same nesting limitation as the sync path applies — see `stream_events` for details.

`version="v3"` is deprecated and will be removed in LangGraph 1.4.0. Use `astream()` with `stream_mode` and `version="v2"` instead. See the migration guide.

**`Pregel.invoke`**

Run the graph with a single input and config.

`input` — The input data for the graph. It can be a dictionary or any other type.

`config` — The configuration for the graph run.

`stream_mode` — The stream mode for the graph run.

`output_keys` — The output keys to retrieve from the graph run.

`interrupt_before` — The nodes to interrupt the graph run before.

`interrupt_after` — The nodes to interrupt the graph run after.

`version` — The streaming format version. `"v1"` (default) returns the traditional format, `"v2"` returns `StreamPart` typed dicts when `stream_mode` is not `"values"`. kwargs: Additional keyword arguments to pass to the graph run.

`Returns` — If `stream_mode` is not `"values"`, it returns a list of output chunks.

**`Pregel.ainvoke`**

Asynchronously run the graph with a single input and config.

**`Pregel.clear_cache`**

Clear the cache for the given nodes.

**`Pregel.aclear_cache`**

Asynchronously clear the cache for the given nodes.

### Last value

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/channels/last_value.py`

**`LastValue`**

Stores the last value received, can receive at most one value per step.

**`LastValue.ValueType`**

The type of the value stored in the channel.

**`LastValue.UpdateType`**

The type of the update received by the channel.

**`LastValue.copy`**

Return a copy of the channel.

**`LastValueAfterFinish`**

Stores the last value received, but only made available after finish(). Once made available, clears the value.

### Runtime

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/runtime.py`

**`ExecutionInfo`**

Read-only execution info/metadata for the execution of current thread/run/node.

**`ExecutionInfo.patch`**

Return a new execution info object with selected fields replaced.

**`ServerInfo`**

Metadata injected by LangGraph Server. None when running open-source LangGraph without LangSmith deployments.

**`RunControl`**

Run-scoped control surface for cooperative draining.

Intended for a single graph run. Create a fresh `RunControl` per run; reusing a control after `request_drain()` leaves it drained.

Safe to call from any thread: the drain request is represented by a single attribute write, so no lock is needed for this signal. If more mutable state is added here, add synchronization.

**`Runtime`**

Convenience class that bundles run-scoped context and other runtime utilities.

`Runtime` does not include `config`. To access `RunnableConfig`, you can inject it directly by adding a `config: RunnableConfig` parameter to your node function (recommended), or use `get_config()` from `langgraph.config`.

`ToolRuntime` (from `langgraph.prebuilt`) is a subclass that provides similar functionality but is designed specifically for tools. It shares `context`, `store`, and `stream_writer` with `Runtime`, and adds tool-specific attributes like `config`, `state`, and `tool_call_id`.

**`Runtime.merge`**

Merge two runtimes together.

If a value is not provided in the other runtime, the value from the current runtime is used.

**`Runtime.override`**

Replace the runtime with a new runtime with the given overrides.

**`Runtime.patch_execution_info`**

Return a new runtime with selected execution_info fields replaced.

**`get_runtime`**

Get the runtime for the current graph run.

`context_schema` — Optional schema used for type hinting the return type of the runtime.

## Config · Write · UI

### Config

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/config.py`

**`get_store`**

Access LangGraph store from inside a graph node or entrypoint task at runtime.

**`get_stream_writer`**

Access LangGraph `StreamWriter` from inside a graph node or entrypoint task at runtime.

Can be called from inside any `StateGraph` node or functional API `task`.

for chunk in graph.stream({"foo": 1}, stream_mode="custom"): print(chunk) ``

for chunk in workflow.stream(1, stream_mode="custom"): print(chunk) ``

### Write

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/pregel/_write.py`

**`ChannelWrite`**

Implements the logic for sending writes to CONFIG_KEY_SEND. Can be used as a runnable or as a static method to call imperatively.

**`ChannelWrite.is_writer`**

Used by PregelNode to distinguish between writers and other runnables.

**`ChannelWrite.get_static_writes`**

Used to get conditional writes a writer declares for static analysis.

**`ChannelWrite.register_writer`**

Used to mark a runnable as a writer, so that it can be detected by is_writer. Instances of ChannelWrite are automatically marked as writers. Optionally, a list of declared writes can be passed for static analysis.

### UI

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/graph/ui.py`

**`UIMessage`**

A message type for UI updates in LangGraph.

This TypedDict represents a UI message that can be sent to update the UI state. It contains information about the UI component to render and its properties.

`type` — Literal type indicating this is a UI message.

`id` — Unique identifier for the UI message.

`name` — Name of the UI component to render.

`props` — Properties to pass to the UI component.

`metadata` — Additional metadata about the UI message.

**`RemoveUIMessage`**

A message type for removing UI components in LangGraph.

This TypedDict represents a message that can be sent to remove a UI component from the current state.

`type` — Literal type indicating this is a remove-ui message.

`id` — Unique identifier of the UI message to remove.

**`push_ui_message`**

Push a new UI message to update the UI state.

This function creates and sends a UI message that will be rendered in the UI. It also updates the graph state with the new UI message.

`id` — Optional unique identifier for the UI message. If not provided, a random UUID will be generated.

`metadata` — Optional additional metadata about the UI message.

`message` — Optional message object to associate with the UI message.

`state_key` — Key in the graph state where the UI messages are stored.

`merge` — Whether to merge props with existing UI message (True) or replace them (False).

**`ui_message_reducer`**

Merge two lists of UI messages, supporting removing UI messages.

This function combines two lists of UI messages, handling both regular UI messages and `remove-ui` messages. When a `remove-ui` message is encountered, it removes any UI message with the matching ID from the current state.

`left` — First list of UI messages or single UI message.

`right` — Second list of UI messages or single UI message.

## Func · Init · Topic · Langgraph · Errors

### Func · Init

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/func/__init__.py`

**`task`**

Define a LangGraph task using the `task` decorator.

The `task` decorator supports both sync and async functions. To use async functions, ensure that you are using Python 3.11 or higher.

`name` — An optional name for the task. If not provided, the function name will be used.

`retry_policy` — An optional retry policy (or list of policies) to use for the task in case of a failure.

`cache_policy` — An optional cache policy to use for the task. This allows caching of the task results.

`timeout` — Timeout for each task attempt. A number or `timedelta` is a hard wall-clock cap and is not refreshed. Use `TimeoutPolicy` to configure both a wall-clock `run_timeout` and an `idle_timeout` refreshed by progress signals. For long-running work that doesn't naturally emit progress, call `runtime.heartbeat()` from inside the task. When the timeout fires, `NodeTimeoutError` is raised and the retry policy (if any) decides whether to retry. Supported only for async tasks; sync tasks cannot be safely cancelled in-process.

**`entrypoint`**

Define a LangGraph workflow using the `entrypoint` decorator.

The decorated function must accept a single parameter, which serves as the input to the function. This input parameter can be of any type. Use a dictionary to pass multiple parameters to the function.

The entrypoint decorator can be applied to sync functions or async functions.

The `previous` parameter can be used to access the return value of the previous invocation of the entrypoint on the same thread id. This value is only available when a checkpointer is provided.

If you want `previous` to be different from the return value, you can use the `entrypoint.final` object to return a value while saving a different value to the checkpoint.

`Args` — its state across runs.

`store` — A generalized key-value store. Some implementations may support semantic search capabilities through an optional `index` configuration.

`cache` — A cache to use for caching the results of the workflow.

`context_schema` — Specifies the schema for the context object that will be passed to the workflow.

`cache_policy` — A cache policy to use for caching the results of the workflow.

`retry_policy` — A retry policy (or list of policies) to use for the workflow in case of a failure.

`timeout` — Timeout for each workflow attempt. A number or `timedelta` is a hard wall-clock cap and is not refreshed. Use `TimeoutPolicy` to configure both a wall-clock `run_timeout` and an `idle_timeout` refreshed by progress signals. For long-running work that doesn't naturally emit progress, call `runtime.heartbeat()` from inside the workflow. When the timeout fires, `NodeTimeoutError` is raised and the retry policy (if any) decides whether to retry. Supported only for async workflows; sync workflows cannot be safely cancelled in-process.

`Example` — Using entrypoint and tasks ``python import time

The workflow includes: 1. Generating an essay about the given topic. 2. Interrupting the workflow for human review of the generated essay.

Upon resuming the workflow, compose_essay task will not be re-executed as its result is cached by the checkpointer.

`Example` — Accessing the previous return value When a checkpointer is enabled the function can access the previous return value of the previous invocation on the same thread id.

``python from typing import Optional

from langgraph.checkpoint.memory import MemorySaver

`Example` — Using `entrypoint.final` to save a value The `entrypoint.final` object allows you to return a value while saving a different value to the checkpoint. This value will be accessible in the next invocation of the entrypoint via the `previous` parameter, as long as the same thread id is used.

``python from typing import Any

my_workflow.invoke(3, config) # 0 (previous was None) my_workflow.invoke(1, config) # 6 (previous was 3 * 2 from the previous invocation) ``

Initialize the entrypoint decorator.

### Topic

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/channels/topic.py`

A configurable PubSub Topic.

`typ` — The type of the value stored in the channel.

`accumulate` — Whether to accumulate values across steps. If `False`, the channel will be emptied after each step.

### Langgraph · Errors

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/errors.py`

**`GraphDrained`**

Raised when a graph run exits early due to a drain request.

This indicates the graph stopped cooperatively at a superstep boundary because `RunControl.request_drain()` was called (e.g., in response to SIGTERM). The checkpoint is saved and the run can be resumed later.

**`GraphRecursionError`**

Raised when the graph has exhausted the maximum number of steps.

This prevents infinite loops. To increase the maximum number of steps, run your graph with a config specifying a higher `recursion_limit`.

**`InvalidUpdateError`**

Raised when attempting to update a channel with an invalid set of updates.

**`GraphInterrupt`**

Raised when a subgraph is interrupted, suppressed by the root graph. Never raised directly, or surfaced to the user.

**`NodeInterrupt`**

Raised by a node to interrupt execution.

**`EmptyInputError`**

Raised when graph receives an empty input.

**`TaskNotFound`**

Raised when the executor is unable to find a task (for distributed mode).

**`UnknownInterruptError`**

Raised in strict resume mode when a resume doesn't match the pending interrupts.

`pending_ids` lists the interrupts still waiting for an answer. The error is raised before anything is written, so they can still be answered.

A single value with no interrupt pending is accepted, because it resumes a graph paused at a static breakpoint (`interrupt_before` or `interrupt_after`).

Each `interrupt()` call in a task has its own id, so an answer retried after the task asked its next question is refused instead of answering that question.

**`NodeError`**

Failure context passed to a node-level error handler.

**`NodeCancelledError`**

Raised when a node body raises `asyncio.CancelledError` itself.

`asyncio.CancelledError` is a `BaseException` and the pregel runner treats cancelled task futures as silent tear-down (e.g. when it stops sibling tasks after a peer fails). That is the correct behaviour for *framework-initiated* cancellation, but a user node that raises `asyncio.CancelledError` from its own body should surface as a node failure, the same way any other exception would.

The retry layer converts user-raised `asyncio.CancelledError` into this type so it flows through the normal error path and the run reports as `error` instead of silently succeeding.

**`NodeTimeoutError`**

Raised when a node invocation exceeds one of its configured timeouts.

Does not inherit from the built-in `TimeoutError` (a subclass of `OSError`) so that the default `RetryPolicy` treats it as retryable.

Both `idle_timeout` and `run_timeout` reflect the configured policy at the time of the failure (each is `None` if not configured). `kind` and `timeout` identify which one fired.

**`is_invalid_resume`**

Whether `error` was raised because a resume value didn't match `response_schema`.

`interrupt()` raises a `pydantic.ValidationError` in that case. `ToolNode` uses this to tell it apart from invalid tool arguments when a tool calls `interrupt()` or runs a graph that does, so the resume fails and the interrupt can be answered again.

## Loop · Remote · Algo

### Loop

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/pregel/_loop.py`

**`PregelLoop.put_writes`**

Put writes for a task, to be read by the next tick.

**`PregelLoop.accept_push`**

Accept a PUSH from a task, potentially returning a new task to start.

**`PregelLoop.tick`**

Execute a single iteration of the Pregel loop.

### Remote

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/pregel/remote.py`

**`RemoteException`**

Exception raised when an error occurs in the remote graph.

**`RemoteGraph`**

The `RemoteGraph` class is a client implementation for calling remote APIs that implement the LangGraph Server API specification.

`RemoteGraph` behaves the same way as a `Graph` and can be used directly as a node in another `Graph`.

Specify `url`, `api_key`, and/or `headers` to create default sync and async clients.

If `client` or `sync_client` are provided, they will be used instead of the default clients. See `LangGraphClient` and `SyncLangGraphClient` for details on the default clients. At least one of `url`, `client`, or `sync_client` must be provided.

`assistant_id` — The assistant ID or graph name of the remote graph to use.

`url` — The URL of the remote API.

`api_key` — The API key to use for authentication. If not provided, it will be read from the environment (`LANGGRAPH_API_KEY`, `LANGSMITH_API_KEY`, or `LANGCHAIN_API_KEY`).

`headers` — Additional headers to include in the requests.

`client` — A `LangGraphClient` instance to use instead of creating a default client.

`sync_client` — A `SyncLangGraphClient` instance to use instead of creating a default client.

`config` — An optional `RunnableConfig` instance with additional configuration.

`name` — Human-readable name to attach to the RemoteGraph instance. This is useful for adding `RemoteGraph` as a subgraph via `graph.add_node(remote_graph)`. If not provided, defaults to the assistant ID.

`distributed_tracing` — Whether to enable sending LangSmith distributed tracing headers.

**`RemoteGraph.get_graph`**

Get graph by graph name.

`config` — This parameter is not used.

`xray` — Include graph representation of subgraphs. If an integer value is provided, only subgraphs with a depth less than or equal to the value will be included.

**`RemoteGraph.get_state`**

Get the state of a thread.

`subgraphs` — Include subgraphs in the state.

`headers` — Optional custom headers to include with the request.

`params` — Optional query parameters to include with the request.

**`RemoteGraph.get_state_history`**

Get the state history of a thread.

`filter` — Metadata to filter on.

`before` — A `RunnableConfig` that includes checkpoint metadata.

`limit` — Max number of states to return.

**`RemoteGraph.update_state`**

Update the state of a thread.

`values` — Values to update to the state.

`as_node` — Update the state as if this node had just executed.

**`RemoteGraph.stream`**

Create a run and stream the results.

`input` — Input to the graph.

`config` — A `RunnableConfig` for graph invocation.

`stream_mode` — Stream mode(s) to use.

`interrupt_before` — Interrupt the graph before these nodes.

`interrupt_after` — Interrupt the graph after these nodes.

`headers` — Additional headers to pass to the request. kwargs: Additional params to pass to client.runs.stream.

Yields: The output of the graph.

**`RemoteGraph.stream_events`**

Stream events from this remote graph.

For `version="v3"`, returns a `_RemoteGraphRunStream` whose surface matches the local `GraphRunStream`. For other versions, delegates to `Runnable.stream_events`.

**`RemoteGraph.astream_events`**

Async-stream events from this remote graph.

**`RemoteGraph.invoke`**

Create a run, wait until it finishes and return the final state.

`headers` — Additional headers to pass to the request.

`version` — The streaming format version. `"v1"` (default) returns the traditional format, `"v2"` returns `StreamPart` typed dicts. kwargs: Additional params to pass to RemoteGraph.stream.

**`RemoteGraph.ainvoke`**

`version` — The streaming format version. `"v1"` (default) returns the traditional format, `"v2"` returns `StreamPart` typed dicts. kwargs: Additional params to pass to RemoteGraph.astream.

### Algo

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/pregel/_algo.py`

**`WritesProtocol`**

Protocol for objects containing writes to be applied to checkpoint. Implemented by PregelTaskWrites and PregelExecutableTask.

**`PregelTaskWrites`**

Simplest implementation of WritesProtocol, for usage with writes that don't originate from a runnable task, eg. graph input, update_state, etc.

**`should_interrupt`**

Check if the graph should be interrupted based on current state.

**`local_read`**

Function injected under CONFIG_KEY_READ in task config, to read current state. Used by conditional edges to read a copy of the state with reflecting the writes from that node only.

**`increment`**

Default channel versioning function, increments the current int version.

**`apply_writes`**

Apply writes from a set of tasks (usually the tasks from a Pregel step) to the checkpoint and channels, and return managed values writes to be applied externally.

`checkpoint` — The checkpoint to update.

`channels` — The channels to update.

`tasks` — The tasks to apply writes from.

`get_next_version` — Optional function to determine the next version of a channel.

`trigger_to_nodes` — Mapping of channel names to the set of nodes that can be triggered by updates to that channel.

**`prepare_next_tasks`**

Prepare the set of tasks that will make up the next Pregel step.

`pending_writes` — The list of pending writes.

`processes` — The mapping of process names to PregelNode instances.

`channels` — The mapping of channel names to BaseChannel instances.

`managed` — The mapping of managed value names to functions.

`for_execution` — Whether the tasks are being prepared for execution.

`store` — An instance of BaseStore to make it available for usage within tasks.

`checkpointer` — `Checkpointer` instance used for saving checkpoints.

`manager` — The parent run manager to use for the tasks.

`trigger_to_nodes` — Optional: Mapping of channel names to the set of nodes that are can be triggered by that channel.

`updated_channels` — Optional. Set of channel names that have been updated during the previous step. Using in conjunction with trigger_to_nodes to speed up the process of determining which nodes should be triggered in the next step.

`Returns` — are the tasks themselves. This is the union of all PUSH tasks (Sends) and PULL tasks (nodes triggered by edges).

**`prepare_single_task`**

Prepares a single task for the next Pregel step, given a task path, which uniquely identifies a PUSH or PULL task within the graph.

**`prepare_push_task_functional`**

Prepare a push task with an attached caller. Used for the functional API.

**`prepare_node_error_handler_task`**

Prepare an immediate node-level error handler task for a failed task.

**`checkpoint_null_version`**

Get the null version for the checkpoint, if available.

**`task_path_str`**

Generate a string representation of the task path.

**`sanitize_untracked_values_in_send`**

Pop any values belonging to UntrackedValue channels in Send.arg for safe checkpointing.

Send is often called with state to be passed to the dest node, which may contain UntrackedValues at the top level. Send is not typed and arg may be a nested dict.

## Channels · Base · Base · Init · Memory · Init

### Channels · Base

[Source · langgraph 1.3.6](https://pypi.org/project/langgraph/1.3.6/)

Module file · `langgraph/channels/base.py`

**`BaseChannel`**

Base class for all channels.

**`BaseChannel.copy`**

By default, delegates to `checkpoint()` and `from_checkpoint()`.

Subclasses can override this method with a more efficient implementation.

**`BaseChannel.checkpoint`**

Return a serializable representation of the channel's current state.

Raises `EmptyChannelError` if the channel is empty (never updated yet), or doesn't support checkpoints.

**`BaseChannel.from_checkpoint`**

Return a new identical channel, optionally initialized from a checkpoint.

If the checkpoint contains complex data structures, they should be copied.

**`BaseChannel.get`**

Return the current value of the channel.

Raises `EmptyChannelError` if the channel is empty (never updated yet).

**`BaseChannel.is_available`**

Return `True` if the channel is available (not empty), `False` otherwise.

Subclasses should override this method to provide a more efficient implementation than calling `get()` and catching `EmptyChannelError`.

**`BaseChannel.update`**

Update the channel's value with the given sequence of updates. The order of the updates in the sequence is arbitrary. This method is called by Pregel for all channels at the end of each step.

If there are no updates, it is called with an empty sequence.

Raises `InvalidUpdateError` if the sequence of updates is invalid.

Returns `True` if the channel was updated, `False` otherwise.

**`BaseChannel.consume`**

Notify the channel that a subscribed task ran.

A channel can use this method to modify its state, preventing the value from being consumed again.

**`BaseChannel.finish`**

Notify the channel that the Pregel run is finishing.

A channel can use this method to modify its state, preventing finish.

### Base · Init

[Source · langgraph-checkpoint 4.4.2](https://pypi.org/project/langgraph-checkpoint/4.4.2/)

Module file · `langgraph/checkpoint/base/__init__.py`

**`TranscriptConflictError`**

A transcript entry already exists at this seq with different content.

**`CheckpointMetadata`**

Metadata associated with a checkpoint.

**`Checkpoint`**

State snapshot at a given point in time.

**`CheckpointTuple`**

A tuple containing a checkpoint and its associated data.

**`DeltaChannelHistory`**

Per-channel result entry from `BaseCheckpointSaver.get_delta_channel_history`.

Part of the `DeltaChannel` support surface; in beta. Field names and semantics may change.

Within a single checkpoint, writes are ordered by `writes_sort_key`, `(task_path, task_id, idx)`, which is the order live execution applies a super-step's task writes in. `task_id` is a hash of the path, so ordering by it permutes parallel tasks writing one channel, and reducers need not be order-invariant. Writes stored without a `task_path` (graph input, `update_state` and `Command` updates, rows predating the column) sort first, by `task_id`. * `seed` — the stored value at the nearest ancestor whose `channel_values[ch]` is populated. Omitted if the walk reached the root without finding any stored value (consumer treats absence as "start empty"). Typically a `_DeltaSnapshot` for delta channels with finite snapshot frequency, or a plain value for threads migrated from a pre-delta channel type.

**`writes_sort_key`**

Sort key for the writes of one super-step.

Live execution applies a super-step's tasks in this order, so a saver that replays stored writes, as `get_delta_channel_history` does, must sort them by it too, or an order-sensitive reducer rebuilds a different value than the run produced. `task_path` is the string passed to `put_writes`.

**`BaseCheckpointSaver`**

Base class for creating a graph checkpointer.

Checkpointers allow LangGraph agents to persist their state within and across multiple interactions.

The `thread_id` is the primary key used to store and retrieve checkpoints. Without it, the checkpointer cannot save state, resume from interrupts, or enable time-travel debugging.

`serde` — Serializer for encoding/decoding checkpoints.

`Note` — versions to avoid blocking the main thread.

**`BaseCheckpointSaver.config_specs`**

Define the configuration options for the checkpoint saver.

`list` — List of configuration field specs.

**`BaseCheckpointSaver.get`**

Fetch a checkpoint using the given configuration.

`config` — Configuration specifying which checkpoint to retrieve.

**`BaseCheckpointSaver.get_tuple`**

Fetch a checkpoint tuple using the given configuration.

`Returns` — `pending_writes` must be in `writes_sort_key` order.

**`BaseCheckpointSaver.list`**

List checkpoints that match the given criteria.

`config` — Base configuration for filtering checkpoints.

`before` — List checkpoints created before this configuration.

`limit` — Maximum number of checkpoints to return.

**`BaseCheckpointSaver.put`**

Store a checkpoint with its configuration and metadata.

`config` — Configuration for the checkpoint.

`checkpoint` — The checkpoint to store.

`metadata` — Additional metadata for the checkpoint.

`new_versions` — New channel versions as of this write.

`RunnableConfig` — Updated configuration after storing the checkpoint.

**`BaseCheckpointSaver.put_writes`**

Store intermediate writes linked to a checkpoint.

`config` — Configuration of the related checkpoint.

`writes` — List of writes to store.

`task_id` — Identifier for the task creating the writes.

`task_path` — Path of the task creating the writes.

**`BaseCheckpointSaver.copy_thread`**

Copy all checkpoints and writes from one thread to another.

`source_thread_id` — The thread ID to copy from.

Implementations must copy the complete parent chain (all ancestor checkpoints and their `checkpoint_writes`) — copying only the head checkpoint will leave the target thread with `DeltaChannel` state that cannot be reconstructed (no path back to a `_DeltaSnapshot` ancestor). Equivalently, the copy must include enough ancestors that every `DeltaChannel`-backed key has either a `_DeltaSnapshot` in `channel_values` somewhere in the chain, or a complete write history back to the chain root.

**`BaseCheckpointSaver.prune`**

Prune checkpoints for the given threads.

`thread_ids` — The thread IDs to prune.

`strategy` — The pruning strategy. `"keep_latest"` retains only the most recent checkpoint per namespace. `"delete"` removes all checkpoints.

Custom implementations must be `DeltaChannel`-aware. `DeltaChannel` stores only a sentinel in `channel_values` for non-snapshot steps; reconstruction walks the parent chain via `get_delta_channel_history`, accumulating rows from `checkpoint_writes` until it reaches an ancestor whose `channel_values` contains a `_DeltaSnapshot` blob (written every `snapshot_frequency` updates).

**`BaseCheckpointSaver.aget`**

Asynchronously fetch a checkpoint using the given configuration.

**`BaseCheckpointSaver.aget_tuple`**

Asynchronously fetch a checkpoint tuple using the given configuration.

**`BaseCheckpointSaver.alist`**

Asynchronously list checkpoints that match the given criteria.

`filter` — Additional filtering criteria for metadata.

**`BaseCheckpointSaver.aput`**

Asynchronously store a checkpoint with its configuration and metadata.

**`BaseCheckpointSaver.aput_writes`**

Asynchronously store intermediate writes linked to a checkpoint.

**`BaseCheckpointSaver.adelete_thread`**

Delete all checkpoints and writes associated with a specific thread ID.

`thread_id` — The thread ID whose checkpoints should be deleted.

**`BaseCheckpointSaver.adelete_for_runs`**

Asynchronously delete all checkpoints and writes for the given run IDs.

`run_ids` — The run IDs whose checkpoints should be deleted.

**`BaseCheckpointSaver.acopy_thread`**

Asynchronously copy all checkpoints and writes from one thread to another.

**`BaseCheckpointSaver.aprune`**

Asynchronously prune checkpoints for the given threads.

**`BaseCheckpointSaver.get_transcript`**

Read a transcript up to `ref.head` in the thread and namespace of `config`.

Part of transcript support; in beta. A saver that overrides this also stores each `_TranscriptWrite` in `put` by the rules on that type.

**`BaseCheckpointSaver.get_delta_channel_history`**

Walk the parent chain returning per-channel writes + seed.

This method is part of the `DeltaChannel` support surface and is in beta. The signature, return shape (`DeltaChannelHistory`), and interaction with `_DeltaSnapshot` blobs may change. Override at your own risk; the default implementation will continue to work against the public `BaseCheckpointSaver` contract.

For each requested channel, walks ancestors of the checkpoint identified by `config` (following `parent_config`) and accumulates `pending_writes` for that channel. The walk terminates per-channel at the nearest ancestor whose `channel_values[ch]` is populated; that value is returned as `seed`. If the walk reaches the root without finding a stored value, `seed` is omitted from that channel's entry — the consumer treats the absence as "start empty."

Walks the parent chain (not `list(before=...)`): for forked threads, only on-path ancestors contribute.

The default implementation walks `get_tuple` + `parent_config` once for all channels — each ancestor visited once, not once per channel. Savers with direct storage access (`InMemorySaver`, `PostgresSaver`) override for performance; the return contract is fixed here.

`PendingWrite` carries no `task_path`, so this default replays each checkpoint's writes in `get_tuple`'s `pending_writes` order, which `get_tuple` must return in `writes_sort_key` order.

`config` — Configuration identifying the target checkpoint.

`channels` — Channel names to walk for. Empty → empty mapping.

**`BaseCheckpointSaver.aget_delta_channel_history`**

This method is part of the `DeltaChannel` support surface and is in beta. See `get_delta_channel_history` for caveats.

**`BaseCheckpointSaver.get_next_version`**

Generate the next version ID for a channel.

Default is to use integer versions, incrementing by `1`.

If you override, you can use `str`/`int`/`float` versions, as long as they are monotonically increasing.

`current` — The current version identifier (`int`, `float`, or `str`).

`channel` — Deprecated argument, kept for backwards compatibility.

`V` — The next version identifier, which must be increasing.

**`BaseCheckpointSaver.with_allowlist`**

Return a shallow clone with a derived msgpack allowlist.

**`EmptyChannelError`**

Raised when attempting to get the value of a channel that hasn't been updated for the first time yet.

**`get_checkpoint_metadata`**

Get checkpoint metadata in a backwards-compatible manner.

**`create_checkpoint`**

Create a checkpoint for the given channels.

### Memory · Init

[Source · langgraph-checkpoint 4.4.2](https://pypi.org/project/langgraph-checkpoint/4.4.2/)

Module file · `langgraph/checkpoint/memory/__init__.py`

**`InMemorySaver`**

An in-memory checkpoint saver.

This checkpoint saver stores checkpoints in memory using a `defaultdict`.

`Note` — For production use cases we recommend installing langgraph-checkpoint-postgres and using `PostgresSaver` / `AsyncPostgresSaver`.

If you are using LangSmith Deployment, no checkpointer needs to be specified. The correct managed checkpointer will be used automatically.

`serde` — The serializer to use for serializing and deserializing checkpoints.

**`InMemorySaver.get_delta_channel_history`**

`Override` — walk the parent chain ONCE for all requested channels.

Each channel terminates independently at the nearest ancestor whose stored blob is non-empty. Other channels keep walking until they find their own terminator or hit the root.

A blob is the value AT its ancestor, prior to the writes stored under that same ancestor (those writes produce its child, which is on the path to the target). This holds for `_DeltaSnapshot` blobs and for pre-delta plain values alike, so the seed ancestor's own writes are always collected. Writes at ancestors older than the seed are subsumed by the seed value and are never reached — the walk terminates there.

**`InMemorySaver.get_tuple`**

Get a checkpoint tuple from the in-memory storage.

This method retrieves a checkpoint tuple from the in-memory storage based on the provided config. If the config contains a `checkpoint_id` key, the checkpoint with the matching thread ID and timestamp is retrieved. Otherwise, the latest checkpoint for the given thread ID is retrieved.

`config` — The config to use for retrieving the checkpoint.

**`InMemorySaver.list`**

List checkpoints from the in-memory storage.

This method retrieves a list of checkpoint tuples from the in-memory storage based on the provided criteria.

Yields: An iterator of matching checkpoint tuples.

**`InMemorySaver.put`**

Save a checkpoint to the in-memory storage.

This method saves a checkpoint to the in-memory storage. The checkpoint is associated with the provided config.

`config` — The config to associate with the checkpoint.

`checkpoint` — The checkpoint to save.

`metadata` — Additional metadata to save with the checkpoint.

`new_versions` — New versions as of this write

`RunnableConfig` — The updated config containing the saved checkpoint's timestamp.

**`InMemorySaver.put_writes`**

Save a list of writes to the in-memory storage.

This method saves a list of writes to the in-memory storage. The writes are associated with the provided config.

`config` — The config to associate with the writes.

`writes` — The writes to save.

`RunnableConfig` — The updated config containing the saved writes' timestamp.

**`InMemorySaver.aget_tuple`**

This method is an asynchronous wrapper around `get_tuple` that runs the synchronous method in a separate thread using asyncio.

**`InMemorySaver.alist`**

This method is an asynchronous wrapper around `list` that runs the synchronous method in a separate thread using asyncio.

`config` — The config to use for listing the checkpoints.

Yields: An asynchronous iterator of checkpoint tuples.

**`InMemorySaver.aput_writes`**

This method is an asynchronous wrapper around `put_writes` that runs the synchronous method in a separate thread using asyncio.

`writes` — The writes to save, each as a (channel, value) pair.

**`InMemorySaver.adelete_thread`**

Delete all checkpoints and writes associated with a thread ID.

`thread_id` — The thread ID to delete.

**`PersistentDict`**

Persistent dictionary with an API compatible with shelve and anydbm.

The dict is kept in memory, so the dictionary operations run as fast as a regular dictionary.

Write to disk is delayed until close or sync (similar to gdbm's fast mode).

Input file format is automatically discovered. Output file format is selectable between pickle, json, and csv. All three serialization formats are backed by fast C implementations.

**`PersistentDict.sync`**

Write dict to disk

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- langgraph 1.3.6 contributors — MIT
- langgraph-checkpoint 4.4.2 contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
