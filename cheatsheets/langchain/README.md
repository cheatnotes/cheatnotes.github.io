# LangChain Cheat Sheet

Compose a prompt, a local test model and a parser with the Runnable API, then validate batch responses.

Route support tickets to billing or technical. Use an in-memory test double that reads the rendered messages. This lets you test prompt variables, parsing and error behavior without a provider key.

## LangChain commands

These commands use langchain-core directly. Keep remote tracing disabled for local examples. No provider token is required.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://docs.langchain.com/oss/python/langchain/overview) · 30 commands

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
python -m pip show langchain
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print("Import OK")'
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

**Change** · Check syntax before running the prompt.py example. This does not execute application logic.

```bash
python -m py_compile prompt.py
```

**Change** · Inspect a prompt before calling a model. The second message contains the supplied ticket.

```bash
python prompt.py
```

**Change** · Check syntax before running the chain.py example. This does not execute application logic.

```bash
python -m py_compile chain.py
```

**Change** · Batch a deterministic chain. The labels are billing and support.

```bash
python chain.py
```

**Change** · Check syntax before running the parse.py example. This does not execute application logic.

```bash
python -m py_compile parse.py
```

**Change** · Validate structured output. A validated object with confidence 0.9 is printed.

```bash
python parse.py
```

### Runnable composition

**Check** · Turn a Python callable into a runnable and invoke it on one string.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print(R(str.upper).invoke("lab"))'
```

**Check** · Measure two inputs and preserve their original order.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print(R(len).batch(["a","abcd"]))'
```

**Check** · Normalize whitespace before changing case.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print((R(str.strip) | R(str.lower)).invoke("  DEMO "))'
```

**Check** · Cap concurrent calls when a downstream resource is limited.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print(R(lambda x:x*2).batch([1,2,3],config={"max_concurrency":2}))'
```

**Check** · Run an asynchronous invocation from a terminal event loop.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; import asyncio; print(asyncio.run(R(str.upper).ainvoke("hello")))'
```

**Check** · Observe that an ordinary callable emits a single result.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print(list(R(str.upper).stream("data")))'
```

**Check** · Demonstrate fallback selection after conversion fails. Avoid silently masking production errors.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print(R(int).with_fallbacks([R(lambda x:0)]).invoke("bad"))'
```

**Check** · Give an operation a stable diagnostic label.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; print(R(str.strip).with_config(run_name="clean").invoke(" a "))'
```

### Prompts and parsing

**Check** · Render a named template locally to catch variable mismatches.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; from langchain_core.prompts import PromptTemplate as P; print(P.from_template("Hello {name}").format(name="Ada"))'
```

**Check** · Check required fields before building an input form.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; from langchain_core.prompts import PromptTemplate as P; print(P.from_template("{a} versus {b}").input_variables)'
```

**Check** · Parse a simple list without a model call.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; from langchain_core.output_parsers import CommaSeparatedListOutputParser as P; print(P().invoke("red, blue"))'
```

**Check** · Decode a JSON fixture before adding strict schema validation.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; from langchain_core.output_parsers import JsonOutputParser as P; print(P().invoke("[1,2]"))'
```

**Check** · Check the role attached to a human turn.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; from langchain_core.messages import HumanMessage; print(HumanMessage(content="Hi").type)'
```

**Check** · Fan one value into two independent transforms and return named results.

```bash
python -c 'from langchain_core.runnables import RunnableLambda as R; from langchain_core.runnables import RunnableParallel; print(RunnableParallel(size=R(len),caps=R(str.upper)).invoke("abc"))'
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install langchain==1.7.1 langchain-core==1.9.8 pydantic==2.14.4
```

### 1. Inspect a prompt before calling a model

Render a system message and user message separately. Inspect their roles and formatted content locally before paying for an inference call.

Save as prompt.py and run python prompt.py.

```python
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_messages([
    ("system", "Classify the ticket as billing or support."),
    ("human", "{ticket}"),
])
messages = prompt.invoke({"ticket": "Invoice missing"}).to_messages()
assert messages[1].content == "Invoice missing"
for msg in messages:
    print(msg.type, msg.content)
```

> **Expected result** · The second message contains the supplied ticket.

### 2. Batch a deterministic chain

Compose two local runnables using the pipe operator. A batch returns results in input order even if tasks finish at different times. This isolates orchestration from model variability.

Save as chain.py and run python chain.py.

```python
from langchain_core.runnables import RunnableLambda

normalize = RunnableLambda(lambda x: x.strip().lower())
route = RunnableLambda(lambda x: "billing" if "invoice" in x else "support")
chain = normalize | route
labels = chain.batch(["  Invoice missing", "Cannot sign in"])
assert labels == ["billing", "support"]
print(labels)
```

> **Expected result** · The labels are billing and support.

### 3. Validate structured output

Parse a sample model response against a literal set of labels and a bounded score. Keep parsing separate from side effects so invalid input can be rejected before routing a ticket.

Save as parse.py and run python parse.py.

```python
from typing import Literal
from pydantic import BaseModel, Field
from langchain_core.output_parsers import PydanticOutputParser

class Ticket(BaseModel):
    queue: Literal["support", "billing"]
    confidence: float = Field(ge=0, le=1)

parser = PydanticOutputParser(pydantic_object=Ticket)
item = parser.invoke('{"queue":"support","confidence":0.9}')
assert item.queue == "support"
print(item.model_dump())
```

> **Expected result** · A validated object with confidence 0.9 is printed.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `ChatPromptTemplate` | Render role-based messages |
| `RunnableLambda` | Turn a function into a chain step |
| `invoke` | Process one input |
| `batch` | Process a list of inputs |
| `StrOutputParser` | Extract message text |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
langchain-core>=1,<2
```

## Worked example

### `route.py`

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import AIMessage
from langchain_core.runnables import RunnableLambda
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_messages([
    ("system", "Return one label only: billing or technical."),
    ("human", "{ticket}")
])

def fake_model(value):
    text = value.to_messages()[-1].content.lower()
    label = "billing" if "invoice" in text else "technical"
    return AIMessage(content=label)

def validate(text):
    result = text.strip().lower()
    if result not in {"billing", "technical"}:
        raise ValueError("Unexpected category")
    return result

chain = prompt | RunnableLambda(fake_model) | StrOutputParser() | RunnableLambda(validate)
if __name__ == "__main__":
    print(chain.invoke({"ticket": "Please resend my invoice"}))
```

```bash
python route.py
```

The prompt produces a chat prompt value. The test double returns an AIMessage and the parser extracts its content. The final step accepts only a known label. Expect billing.

## Verify the result

### `check.py`

```python
from route import chain, validate

rows = [{"ticket": "Page fails"}, {"ticket": "Invoice missing"}]
labels = chain.batch(rows, config={"max_concurrency": 2})
assert labels == ["technical", "billing"]
print(list(zip(rows, labels)))
try:
    validate("unknown")
except ValueError:
    print("Rejected unsupported output")
else:
    raise AssertionError("Expected rejection")
```

```bash
python check.py
```

Results retain the input order. The negative test feeds the parser an unsupported label to exercise the failure path separately from the test model.

## Practice exercise

Replace RunnableLambda(fake_model) with a configured LangChain chat model. Keep the validator and add ambiguous tickets to the evaluation set. Measure routing quality separately from schema compliance.

## Troubleshooting

**Missing ticket** — Supply a dictionary with the exact template variable. Inspect prompt.input_variables before invoking the chain.

**Explanatory prose in output** — Use structured output if the provider supports it. Route an invalid answer to review.

## Official documentation

[LangChain reference](https://docs.langchain.com/oss/python/langchain/models)


## Practice lab

### A chain passes mocks but fails on live data

Capture a sanitized response with an extra explanation and feed it directly into the parser. Compare schema compliance with routing accuracy. Add a separate outcome for an unsupported label and limit retries to failures that may change on another attempt.

## LangChain reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Chat

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/prompts/chat.py`

**`MessagesPlaceholder`**

Prompt template that assumes variable is already list of messages.

A placeholder which can be used to pass in a list of messages.

``python from langchain_core.prompts import MessagesPlaceholder

prompt.format_messages( history=[ ("system", "You are an AI assistant."), ("human", "Hello!"), ] ) # -&gt; [ # SystemMessage(content="You are an AI assistant."), # HumanMessage(content="Hello!"), # ] ``

``python from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

prompt.format_messages( history=[ ("system", "You are an AI assistant."), ("human", "Hello!"), ] ) # -&gt; [ # HumanMessage(content="Hello!"), # ] ``

Create a messages placeholder.

`variable_name` — Name of variable to use as messages.

`optional` — Whether `format_messages` must be provided.

If `True` format_messages can be called with no arguments and will return an empty list.

If `False` then a named argument with name `variable_name` must be passed in, even if the value is an empty list.

**`MessagesPlaceholder.format_messages`**

Format messages from kwargs.

Args: kwargs: Keyword arguments to use for formatting.

**`MessagesPlaceholder.input_variables`**

Input variables for this prompt template.

**`MessagesPlaceholder.pretty_repr`**

`html` — Whether to format as HTML.

**`BaseStringMessagePromptTemplate`**

Base class for message prompt templates that use a string prompt template.

**`BaseStringMessagePromptTemplate.from_template`**

Create a class from a string template.

`template_format` — format of the template.

`partial_variables` — A dictionary of variables that can be used to partially fill in the template.

kwargs: Keyword arguments to pass to the constructor.

**`BaseStringMessagePromptTemplate.from_template_file`**

Create a class from a template file.

`Args` — kwargs: Keyword arguments to pass to the constructor.

**`BaseStringMessagePromptTemplate.format`**

Format the prompt template.

**`BaseStringMessagePromptTemplate.aformat`**

Async format the prompt template.

**`BaseStringMessagePromptTemplate.aformat_messages`**

Async format messages from kwargs.

**`ChatMessagePromptTemplate`**

Chat message prompt template.

**`HumanMessagePromptTemplate`**

Human message prompt template.

This is a message sent from the user.

**`AIMessagePromptTemplate`**

AI message prompt template.

This is a message sent from the AI.

**`SystemMessagePromptTemplate`**

System message prompt template.

This is a message that is not sent to the user.

**`BaseChatPromptTemplate`**

Base class for chat prompt templates.

**`BaseChatPromptTemplate.format`**

Format the chat template into a string.

`Args` — the template messages in this chat template.

**`BaseChatPromptTemplate.aformat`**

Async format the chat template into a string.

**`BaseChatPromptTemplate.format_messages`**

Format kwargs into a list of messages.

**`BaseChatPromptTemplate.aformat_messages`**

Async format kwargs into a list of messages.

**`BaseChatPromptTemplate.pretty_print`**

Print a human-readable representation.

**`ChatPromptTemplate`**

Prompt template for chat models.

Use to create flexible templated prompts for chat models.

``python from langchain_core.prompts import ChatPromptTemplate

Create a chat prompt template from a variety of message formats.

These variables are auto inferred from the prompt and user need not provide them.

Partial variables populate the template so that you don't need to pass them in every time you call the prompt.

If not provided, all variables are assumed to be strings.

**`ChatPromptTemplate.get_lc_namespace`**

Get the namespace of the LangChain object.

**`ChatPromptTemplate.validate_input_variables`**

If `input_variables` is not set, it will be set to the union of all input variables in the messages.

**`ChatPromptTemplate.from_template`**

Create a chat prompt template from a template string.

Creates a chat template consisting of a single message assumed to be from the human.

**`ChatPromptTemplate.format_messages`**

Format the chat template into a list of finalized messages.

`Args` — in all the template messages in this chat template.

**`ChatPromptTemplate.aformat_messages`**

Async format the chat template into a list of finalized messages.

**`ChatPromptTemplate.partial`**

`Args` — Ought to be a subset of the input variables.

**`ChatPromptTemplate.append`**

Append a message to the end of the chat template.

`message` — representation of a message to append.

**`ChatPromptTemplate.extend`**

Extend the chat template with a sequence of messages.

`messages` — Sequence of message representations to append.

**`ChatPromptTemplate.save`**

Save prompt to file.

## Prompt

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/prompts/prompt.py`

**`PromptTemplate`**

Prompt template for a language model.

A prompt template consists of a string template. It accepts a set of parameters from the user that can be used to generate a prompt for a language model.

The template can be formatted using either f-strings (default), jinja2, or mustache syntax.

Prefer using `template_format='f-string'` instead of `template_format='jinja2'`, or make sure to NEVER accept jinja2 templates from untrusted sources as they may lead to arbitrary Python code execution.

As of LangChain 0.0.329, Jinja2 templates will be rendered using Jinja2's SandboxedEnvironment by default. This sand-boxing should be treated as a best-effort approach rather than a guarantee of security, as it is an opt-out rather than opt-in approach.

Despite the sandboxing, we recommend to never use jinja2 templates from untrusted sources.

**`PromptTemplate.pre_init_validation`**

Check that template and input variables are consistent.

**`PromptTemplate.get_input_schema`**

Get the input schema for the prompt.

**`PromptTemplate.format`**

Format the prompt with the inputs.

Args: kwargs: Any arguments to be passed to the prompt template.

**`PromptTemplate.from_examples`**

Take examples in list format with prefix and suffix to create a prompt.

Intended to be used as a way to dynamically create a prompt from examples.

`examples` — List of examples to use in the prompt.

`suffix` — String to go after the list of examples.

Should generally set up the user's input.

`input_variables` — A list of variable names the final prompt template will expect.

`example_separator` — The separator to use in between examples.

`prefix` — String that should go before any examples.

**`PromptTemplate.from_file`**

Load a prompt from a file.

`template_file` — The path to the file containing the prompt template.

`encoding` — The encoding system for opening the template file.

If not provided, will use the OS default.

**`PromptTemplate.from_template`**

Load a prompt template from a template.

`template` — The template to load.

`template_format` — The format of the template.

Use `jinja2` for jinja2, `mustache` for mustache, and `f-string` for f-strings.

## Runnables · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/runnables/base.py`

**`Runnable`**

A unit of work that can be invoked, batched, streamed, transformed and composed.

All methods accept an optional config argument, which can be used to configure execution, add tags and metadata for tracing and debugging etc.

Runnables expose schematic information about their input, output and config via the `input_schema` property, the `output_schema` property and `config_schema` method.

Runnable objects can be composed together to create chains in a declarative way.

Any chain constructed this way will automatically have sync, async, batch, and streaming support.

The main composition primitives are `RunnableSequence` and `RunnableParallel`.

`RunnableSequence` invokes a series of runnables sequentially, with one Runnable's output serving as the next's input. Construct using the `|` operator or by passing a list of runnables to `RunnableSequence`.

`RunnableParallel` invokes runnables concurrently, providing the same input to each. Construct it using a dict literal within a sequence or by passing a dict to `RunnableParallel`.

All `Runnable`s expose additional methods that can be used to modify their behavior (e.g., add a retry policy, add lifecycle listeners, make them configurable, etc.).

These methods will work on any `Runnable`, including `Runnable` chains constructed by composing other `Runnable`s. See the individual methods for details.

As the chains get longer, it can be useful to be able to see intermediate results to debug and trace the chain.

For a UI (and much more) checkout LangSmith.

**`Runnable.get_name`**

Get the name of the `Runnable`.

`suffix` — An optional suffix to append to the name.

`name` — An optional name to use instead of the `Runnable`'s name.

**`Runnable.InputType`**

The type of input this `Runnable` accepts specified as a type annotation.

**`Runnable.OutputType`**

The type of output this `Runnable` produces specified as a type annotation.

**`Runnable.input_schema`**

The type of input this `Runnable` accepts specified as a Pydantic model.

**`Runnable.get_input_schema`**

Get a Pydantic model that can be used to validate input to the `Runnable`.

`Runnable` objects that leverage the `configurable_fields` and `configurable_alternatives` methods will have a dynamic input schema that depends on which configuration the `Runnable` is invoked with.

This method allows to get an input schema for a specific configuration.

`config` — A config to use when generating the schema.

**`Runnable.get_input_jsonschema`**

Get a JSON schema that represents the input to the `Runnable`.

**`Runnable.output_schema`**

The type of output this `Runnable` produces specified as a Pydantic model.

**`Runnable.get_output_schema`**

Get a Pydantic model that can be used to validate output to the `Runnable`.

`Runnable` objects that leverage the `configurable_fields` and `configurable_alternatives` methods will have a dynamic output schema that depends on which configuration the `Runnable` is invoked with.

This method allows to get an output schema for a specific configuration.

**`Runnable.get_output_jsonschema`**

Get a JSON schema that represents the output of the `Runnable`.

**`Runnable.config_specs`**

List configurable fields for this `Runnable`.

**`Runnable.config_schema`**

The type of config this `Runnable` accepts specified as a Pydantic model.

To mark a field as configurable, see the `configurable_fields` and `configurable_alternatives` methods.

`include` — A list of fields to include in the config schema.

**`Runnable.get_config_jsonschema`**

Get a JSON schema that represents the config of the `Runnable`.

**`Runnable.get_graph`**

Return a graph representation of this `Runnable`.

**`Runnable.get_prompts`**

Return a list of prompts used by this `Runnable`.

**`Runnable.pipe`**

Compose this `Runnable` with `Runnable`-like objects to make a `RunnableSequence`.

**`Runnable.pick`**

Pick keys from the output `dict` of this `Runnable`.

from langchain_core.runnables import RunnableLambda, RunnableMap

chain.invoke("[1, 2, 3]") # -&gt; {"str": "[1, 2, 3]", "json": [1, 2, 3]}

``python from typing import Any

`keys` — A key or list of keys to pick from the output dict.

**`Runnable.assign`**

Assigns new fields to the `dict` output of this `Runnable`.

`Args` — that will be invoked with the entire output dict of this `Runnable`.

**`Runnable.invoke`**

Transform a single input into an output.

`input` — The input to the `Runnable`.

`config` — A config to use when invoking the `Runnable`.

The config supports standard keys like `'tags'`, `'metadata'` for tracing purposes, `'max_concurrency'` for controlling how much work to do in parallel, and other keys.

Please refer to `RunnableConfig` for more details.

**`Runnable.batch`**

Default implementation runs invoke in parallel using a thread pool executor.

The default implementation of batch works well for IO bound runnables.

Subclasses must override this method if they can batch more efficiently; e.g., if the underlying `Runnable` uses an API which supports a batch mode.

`inputs` — A list of inputs to the `Runnable`.

`config` — A config to use when invoking the `Runnable`. The config supports standard keys like `'tags'`, `'metadata'` for tracing purposes, `'max_concurrency'` for controlling how much work to do in parallel, and other keys.

`return_exceptions` — Whether to return exceptions instead of raising them. kwargs: Additional keyword arguments to pass to the `Runnable`.

**`Runnable.batch_as_completed`**

Run `invoke` in parallel on a list of inputs.

Yields results as they complete.

Yields: Tuples of the index of the input and the output from the `Runnable`.

**`Runnable.abatch`**

Default implementation runs `ainvoke` in parallel using `asyncio.gather`.

**`Runnable.abatch_as_completed`**

Run `ainvoke` in parallel on a list of inputs.

Yields: A tuple of the index of the input and the output from the `Runnable`.

**`Runnable.stream`**

Default implementation of `stream`, which calls `invoke`.

Subclasses must override this method if they support streaming output.

`config` — The config to use for the `Runnable`. kwargs: Additional keyword arguments to pass to the `Runnable`.

Yields: The output of the `Runnable`.

**`Runnable.astream`**

Default implementation of `astream`, which calls `ainvoke`.

**`Runnable.astream_log`**

Stream all output from a `Runnable`, as reported to the callback system.

This includes all inner runs of LLMs, Retrievers, Tools, etc.

Output is streamed as Log objects, which include a list of Jsonpatch ops that describe how the state of the run has changed in each step, and the final state of the run.

The Jsonpatch ops can be applied in order to construct state.

`config` — The config to use for the `Runnable`.

`diff` — Whether to yield diffs between each step or the current state.

`with_streamed_output_list` — Whether to yield the `streamed_output` list.

`include_names` — Only include logs with these names.

`include_types` — Only include logs with these types.

`include_tags` — Only include logs with these tags.

`exclude_names` — Exclude logs with these names.

`exclude_types` — Exclude logs with these types.

`exclude_tags` — Exclude logs with these tags. kwargs: Additional keyword arguments to pass to the `Runnable`.

Yields: A `RunLogPatch` or `RunLog` object.

**`Runnable.astream_events`**

Generate a stream of events.

Use to create an iterator over `StreamEvent` that provide real-time information about the progress of the `Runnable`, including `StreamEvent` from intermediate results.

Below is a table that illustrates some events that might be emitted by various chains. Metadata fields have been omitted from the table for brevity. Chain definitions have been included after the table.

This reference table is for the v2 version of the schema.

Custom events will be only be surfaced with in the v2 version of the API!

``python from langchain_core.runnables import RunnableLambda

`version` — The version of the schema to use. One of `'v1'`, `'v2'`, or `'v3'`.

Most callers should use `'v2'` (the default), which yields `StreamEvent` dicts and supports custom events.

`'v3'` selects the typed, content-block-centric streaming protocol and is only supported on `Runnable` subclasses that implement it (currently `BaseChatModel` and `langgraph.CompiledGraph`); on a generic `Runnable` it raises `NotImplementedError`. The `'v3'` API is in beta and may change. See the subclass override (e.g. `BaseChatModel.astream_events`) for the v3 return shape.

`'v1'` is retained for backwards compatibility and will be deprecated in `0.4.0`. Custom events are only surfaced in `'v2'` / `'v3'`.

`include_names` — Only include events from `Runnable` objects with matching names.

`include_types` — Only include events from `Runnable` objects with matching types.

`include_tags` — Only include events from `Runnable` objects with matching tags.

`exclude_names` — Exclude events from `Runnable` objects with matching names.

`exclude_types` — Exclude events from `Runnable` objects with matching types.

`exclude_tags` — Exclude events from `Runnable` objects with matching tags. kwargs: Additional keyword arguments to pass to the `Runnable`.

Yields: An async stream of `StreamEvent`.

**`Runnable.stream_events`**

Generate a stream of events synchronously.

Synchronous counterpart to `astream_events`. For `version='v3'`, subclasses that implement the v3 streaming protocol (`BaseChatModel`, `CompiledGraph`) override this method. All other versions and base-class calls raise `NotImplementedError`.

`version` — The version of the schema to use. `'v3'` requires a subclass that implements the v3 streaming protocol. `'v1'` and `'v2'` are not supported on the sync path.

**`Runnable.transform`**

Transform inputs to outputs.

Default implementation of transform, which buffers input and calls `astream`.

Subclasses must override this method if they can start producing output while input is still being generated.

`input` — An iterator of inputs to the `Runnable`.

**`Runnable.atransform`**

Default implementation of atransform, which buffers input and calls `astream`.

`input` — An async iterator of inputs to the `Runnable`.

**`Runnable.bind`**

Bind arguments to a `Runnable`, returning a new `Runnable`.

Useful when a `Runnable` in a chain requires an argument that is not in the output of the previous `Runnable` or included in the user input.

Args: kwargs: The arguments to bind to the `Runnable`.

**`Runnable.with_config`**

Bind config to a `Runnable`, returning a new `Runnable`.

`Args` — kwargs: Additional keyword arguments to pass to the `Runnable`.

**`Runnable.with_listeners`**

Bind lifecycle listeners to a `Runnable`, returning a new `Runnable`.

The Run object contains information about the run, including its `id`, `type`, `input`, `output`, `error`, `start_time`, `end_time`, and any tags or metadata added to the run.

`on_end` — Called after the `Runnable` finishes running, with the `Run` object.

`on_error` — Called if the `Runnable` throws an error, with the `Run` object.

**`Runnable.with_alisteners`**

Bind async lifecycle listeners to a `Runnable`.

`on_end` — Called asynchronously after the `Runnable` finishes running, with the `Run` object.

`on_error` — Called asynchronously if the `Runnable` throws an error, with the `Run` object.

**`Runnable.with_types`**

Bind input and output types to a `Runnable`, returning a new `Runnable`.

`input_type` — The input type to bind to the `Runnable`.

`output_type` — The output type to bind to the `Runnable`.

**`Runnable.with_retry`**

Create a new `Runnable` that retries the original `Runnable` on exceptions.

`Args` — callable that receives the raised exception and returns whether to retry it.

`wait_exponential_jitter` — Whether to add jitter to the wait time between retries.

`stop_after_attempt` — The maximum number of attempts to make before giving up.

`exponential_jitter_params` — Parameters for `tenacity.wait_exponential_jitter`. Namely: `initial`, `max`, `exp_base`, and `jitter` (all `float` values).

**`Runnable.map`**

Return a new `Runnable` that maps a list of inputs to a list of outputs.

Calls `invoke` with each input.

**`Runnable.with_fallbacks`**

Add fallbacks to a `Runnable`, returning a new `Runnable`.

The new `Runnable` will try the original `Runnable`, and then each fallback in order, upon failures.

`exceptions_to_handle` — A tuple of exception types to handle.

`exception_key` — If `string` is specified then handled exceptions will be passed to fallbacks as part of the input under the specified key.

If `None`, exceptions will not be passed to fallbacks.

If used, the base `Runnable` and its fallbacks must accept a dictionary as input.

`Returns` — Fallback in order, upon failures.

**`Runnable.as_tool`**

Create a `BaseTool` from a `Runnable`.

`as_tool` will instantiate a `BaseTool` with a name, description, and `args_schema` from a `Runnable`. Where possible, schemas are inferred from `runnable.get_input_schema`.

Alternatively (e.g., if the `Runnable` takes a dict as input and the specific `dict` keys are not typed), the schema can be specified directly with `args_schema`.

You can also pass `arg_types` to just specify the required arguments and their types.

`args_schema` — The schema for the tool.

`name` — The name of the tool.

`description` — The description of the tool.

`arg_types` — A dictionary of argument names to types.

`a` — int = Field(..., description="Integer")

`b` — list[int] = Field(..., description="List of ints")

**`RunnableSerializable`**

Runnable that can be serialized to JSON.

**`RunnableSerializable.to_json`**

Serialize the `Runnable` to JSON.

**`RunnableSerializable.configurable_fields`**

Configure particular `Runnable` fields at runtime.

Args: kwargs: A dictionary of `ConfigurableField` instances to configure.

**`RunnableSerializable.configurable_alternatives`**

Configure alternatives for `Runnable` objects that can be set at runtime.

`default_key` — The default key to use if no alternative is selected.

`prefix_keys` — Whether to prefix the keys with the `ConfigurableField` id. kwargs: A dictionary of keys to `Runnable` instances or callables that return `Runnable` instances.

**`RunnableSequence`**

Sequence of `Runnable` objects, where the output of one is the input of the next.

`RunnableSequence` is the most important composition operator in LangChain as it is used in virtually every chain.

A `RunnableSequence` can be instantiated directly or more commonly by using the `|` operator where either the left or right operands (or both) must be a `Runnable`.

Any `RunnableSequence` automatically supports sync, async, batch.

The default implementations of `batch` and `abatch` utilize threadpools and asyncio gather and will be faster than naive invocation of `invoke` or `ainvoke` for IO bound `Runnable`s.

Batching is implemented by invoking the batch method on each component of the `RunnableSequence` in order.

A `RunnableSequence` preserves the streaming properties of its components, so if all components of the sequence implement a `transform` method -- which is the method that implements the logic to map a streaming input to a streaming output -- then the sequence will be able to stream input to output!

If any component of the sequence does not implement transform then the streaming will only begin after this component is run. If there are multiple blocking components, streaming begins after the last one.

`RunnableLambdas` do not support `transform` by default! So if you need to use a `RunnableLambdas` be careful about where you place them in a `RunnableSequence` (if you need to use the `stream`/`astream` methods).

If you need arbitrary logic and need streaming, you can subclass Runnable, and implement `transform` for whatever logic you need.

sequence.batch([1, 2, 3]) await sequence.abatch([1, 2, 3]) ``

async for chunk in chain.astream({"topic": "colors"}): print("-") # noqa: T201 print(chunk, sep="", flush=True) # noqa: T201 ``

`steps` — The steps to include in the sequence.

`name` — The name of the `Runnable`.

`first` — The first `Runnable` in the sequence.

`middle` — The middle `Runnable` objects in the sequence.

`last` — The last `Runnable` in the sequence.

**`RunnableSequence.steps`**

All the `Runnable`s that make up the sequence in order.

**`RunnableSequence.is_lc_serializable`**

Return `True` as this class is serializable.

**`RunnableSequence.InputType`**

The type of the input to the `Runnable`.

**`RunnableSequence.OutputType`**

The type of the output of the `Runnable`.

**`RunnableSequence.get_input_schema`**

Get the input schema of the `Runnable`.

`config` — The config to use.

**`RunnableSequence.get_output_schema`**

Get the output schema of the `Runnable`.

**`RunnableSequence.config_specs`**

Get the config specs of the `Runnable`.

**`RunnableSequence.get_graph`**

Get the graph representation of the `Runnable`.

**`RunnableParallel`**

Runnable that runs a mapping of `Runnable`s in parallel.

Returns a mapping of their outputs.

`RunnableParallel` is one of the two main composition primitives, alongside `RunnableSequence`. It invokes `Runnable`s concurrently, providing the same input to each.

A `RunnableParallel` can be instantiated directly or by using a dict literal within a sequence.

sequence.invoke(1) await sequence.ainvoke(1)

`Args` — kwargs: Additional steps to include.

**`RunnableParallel.get_name`**

`suffix` — The suffix to use.

`name` — The name to use.

**`RunnableGenerator`**

`Runnable` that runs a generator function.

`RunnableGenerator`s can be instantiated directly or by using a generator within a sequence.

`RunnableGenerator`s can be used to implement custom behavior, such as custom output parsers, while preserving streaming capabilities. Given a generator function with a signature `Iterator[A] -&gt; Iterator[B]`, wrapping it in a `RunnableGenerator` allows it to emit output chunks as soon as they are streamed in from the previous step.

If a generator function has a `signature A -&gt; Iterator[B]`, such that it requires its input from the previous step to be completed before emitting chunks (e.g., most LLMs need the entire prompt available to start generating), it can instead be wrapped in a `RunnableLambda`.

``python from typing import Any, AsyncIterator, Iterator

from langchain_core.runnables import RunnableGenerator

`else` — runnable = chant_chain | character_generator assert type(runnable.last) is RunnableGenerator "".join(runnable.stream({"topic": "waste"})) # Reduce👏, Reuse👏, Recycle👏.

`atransform` — The async transform function.

**`RunnableLambda`**

`RunnableLambda` converts a python callable into a `Runnable`.

Wrapping a callable in a `RunnableLambda` makes the callable usable within either a sync or async context.

`RunnableLambda` can be composed as any other `Runnable` and provides seamless integration with LangChain tracing.

`RunnableLambda` is best suited for code that does not need to support streaming. If you need to support streaming (i.e., be able to operate on chunks of inputs and yield chunks of outputs), use `RunnableGenerator` instead.

Note that if a `RunnableLambda` returns an instance of `Runnable`, that instance is invoked (or streamed) during execution.

Create a `RunnableLambda` from a callable, and async callable or both.

Accepts both sync and async variants to allow providing efficient implementations for sync and async execution.

`func` — Either sync or async callable

`afunc` — An async callable that takes an input and returns an output.

**`RunnableLambda.InputType`**

The type of the input to this `Runnable`.

**`RunnableLambda.get_input_schema`**

The Pydantic schema for the input to this `Runnable`.

**`RunnableLambda.OutputType`**

The type of the output of this `Runnable` as a type annotation.

**`RunnableLambda.deps`**

The dependencies of this `Runnable`.

`Returns` — variables that are `Runnable`s, they are considered dependencies.

**`RunnableLambda.invoke`**

`input` — The input to this `Runnable`.

`config` — The config to use. kwargs: Additional keyword arguments.

**`RunnableEachBase`**

`Runnable` that calls another `Runnable` for each element of the input sequence.

Use only if creating a new `RunnableEach` subclass with different `init` args.

**`RunnableEach`**

It allows you to call multiple inputs with the bounded `Runnable`.

**`RunnableBindingBase`**

`Runnable` that delegates calls to another `Runnable` with a set of `kwargs`.

Use only if creating a new `RunnableBinding` subclass with different `init` args.

Create a `RunnableBinding` from a `Runnable` and kwargs.

`kwargs` — optional kwargs to pass to the underlying `Runnable`, when running the underlying `Runnable` (e.g., via `invoke`, `batch`, `transform`, or `stream` or async variants)

`config` — optional config to bind to the underlying `Runnable`.

`config_factories` — optional list of config factories to apply to the config before binding to the underlying `Runnable`.

`custom_input_type` — Specify to override the input type of the underlying `Runnable` with a custom type.

`custom_output_type` — Specify to override the output type of the underlying `Runnable` with a custom type. other_kwargs: Unpacked into the base class.

**`RunnableBindingBase.stream_events`**

Forward `stream_events` to the bound runnable with bound kwargs merged.

For `version="v3"`, the bound runnable's typed stream object (e.g. `ChatModelStream`) is returned. For `version="v1"` / `"v2"`, dispatches to the base `Runnable.stream_events`.

**`RunnableBindingBase.astream_events`**

Forward `astream_events` to the bound runnable with bound kwargs merged.

For `version="v3"`, returns an awaitable that resolves to the bound runnable's typed stream object (e.g. `AsyncChatModelStream`). For `version="v1"` / `"v2"`, returns an async iterator over `StreamEvent` items.

**`RunnableBinding`**

Wrap a `Runnable` with additional functionality.

A `RunnableBinding` can be thought of as a "runnable decorator" that preserves the essential features of `Runnable`; i.e., batching, streaming, and async support, while adding additional functionality.

Any class that inherits from `Runnable` can be bound to a `RunnableBinding`. Runnables expose a standard set of methods for creating `RunnableBindings` or sub-classes of `RunnableBindings` (e.g., `RunnableRetry`, `RunnableWithFallbacks`) that add additional functionality.

**`RunnableBinding.bind`**

Bind additional kwargs to a `Runnable`, returning a new `Runnable`.

Args: kwargs: The kwargs to bind to the `Runnable`.

`Returns` — but with the additional kwargs bound.

**`coerce_to_runnable`**

Coerce a `Runnable`-like object into a `Runnable`.

**`chain`**

Decorate a function to make it a `Runnable`.

Sets the name of the `Runnable` to the name of the function. Any runnables called by the function will be traced as dependencies.

## Passthrough

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/runnables/passthrough.py`

**`RunnablePassthrough`**

Runnable to passthrough inputs unchanged or with additional keys.

This `Runnable` behaves almost like the identity function, except that it can be configured to add additional keys to the output, if the input is a dict.

The examples below demonstrate this `Runnable` works using a few simple chains. The chains rely on simple lambdas to make the examples easy to execute and experiment with.

`func` — Function to be called with the input.

`afunc` — Async function to be called with the input.

`input_type` — Type of the input.

**`RunnablePassthrough.assign`**

Merge the Dict input with the output produced by the mapping argument.

**`RunnableAssign`**

Runnable that assigns key-value pairs to `dict[str, Any]` inputs.

The `RunnableAssign` class takes input dictionaries and, through a `RunnableParallel` instance, applies transformations, then combines these with the original data, introducing new key-value pairs based on the mapper's logic.

**`RunnablePick`**

`Runnable` that picks keys from `dict[str, Any]` inputs.

`RunnablePick` class represents a `Runnable` that selectively picks keys from a dictionary input. It allows you to specify one or more keys to extract from the input dictionary.

`keys` — A single key or a list of keys to pick from the input dictionary.

## Chat models

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/language_models/chat_models.py`

**`generate_from_stream`**

Generate from a stream.

**`agenerate_from_stream`**

Async generate from a stream.

**`BaseChatModel`**

Base class for chat models.

Key imperative methods: Methods that actually call the underlying model.

This table provides a brief overview of the main imperative methods. Please see the base `Runnable` reference for full documentation.

Key declarative methods: Methods for creating another `Runnable` using the chat model.

This table provides a brief overview of the main declarative methods. Please see the reference for each method for full documentation.

Creating custom chat model: Custom chat model implementations should inherit from this class. Please reference the table below for information about which methods and properties are required or optional for implementations.

**`BaseChatModel.OutputType`**

Get the output type for this `Runnable`.

**`BaseChatModel.stream_events`**

Stream events from this chat model.

For `version="v1"` / `"v2"`, yields `StreamEvent` dicts (see `Runnable.stream_events`). For `version="v3"`, returns a `ChatModelStream` exposing typed projections (`.text`, `.reasoning`, `.tool_calls`, `.output`).

`version="v3"` is in beta. The protocol shape, return type, and surface area may change in future releases. Calling it emits a `LangChainBetaWarning` at runtime.

`ChatModelStream.output.content` is always a list of v1 content blocks (text / reasoning / tool_call / image / …), regardless of the model's `output_version` attribute. The setting only affects the `stream()` / `astream()` / `invoke()` paths. If you're mixing `stream_events(version="v3")` with those paths in the same pipeline and need a consistent output shape across them, set `output_version="v1"` on the model.

`version` — Streaming-event schema version. `"v3"` selects the content-block-centric streaming protocol.

`stop` — Optional stop sequences. Only used for `version="v3"`; ignored otherwise. kwargs: Additional keyword arguments. For `version="v3"`, forwarded to the model.

**`BaseChatModel.astream_events`**

Async variant of `stream_events`. See `stream_events` for full docs.

**`BaseChatModel.generate`**

Pass a sequence of prompts to the model and return model generations.

This method should make use of batched calls for models that expose a batched API.

Take advantage of batched calls, 2. Need more output from the model than just the top generated value, 3. Are building chains that are agnostic to the underlying language model type (e.g., pure text completion models vs chat models).

`messages` — List of list of messages.

`stop` — Stop words to use when generating.

Model output is cut off at the first occurrence of any of these substrings.

Used for executing additional functionality, such as logging or streaming, throughout generation.

`tags` — The tags to apply.

`metadata` — The metadata to apply.

`run_name` — The name of the run.

`run_id` — The ID of the run. kwargs: Arbitrary additional keyword arguments.

These are usually passed to the model provider API call.

`Returns` — input prompt and additional model provider-specific output.

**`BaseChatModel.agenerate`**

Asynchronously pass a sequence of prompts to a model and return generations.

**`BaseChatModel.dict`**

Return a dictionary representation of the chat model.

**`BaseChatModel.bind`**

Bind kwargs to this chat model, returning a typed `_ChatModelBinding`.

Overrides `Runnable.bind` so the result preserves chat-model-specific `stream_events` / `astream_events` overloads. Without this override, `model.bind(...).stream_events(version="v3")` would type as `Iterator[Any]` and `await model.bind(...).astream_events(version="v3")` as `Any`, forcing callers to `cast`.

**`BaseChatModel.bind_tools`**

Bind tools to the model.

`tools` — Sequence of tools to bind to the model.

`tool_choice` — The tool to use. If "any" then any tool can be used.

**`BaseChatModel.with_structured_output`**

Model wrapper that returns outputs formatted to match the given schema.

`Args` — - An OpenAI function/tool schema, - A JSON Schema, - A `TypedDict` class, - Or a Pydantic class.

If `schema` is a Pydantic class then the model output will be a Pydantic instance of that class, and the model-generated fields will be validated by the Pydantic class. Otherwise the model output will be a dict and will not be validated.

`include_raw` — If an error occurs during model output parsing it will be raised.

If `True` then both the raw model response (a `BaseMessage`) and the parsed model response will be returned.

If an error occurs during output parsing it will be caught and returned as well.

The final output is always a `dict` with keys `'raw'`, `'parsed'`, and `'parsing_error'`.

If the model refuses, `ModelRefusalError` is raised, or returned as `'parsing_error'` when `include_raw` is `True`.

**`SimpleChatModel`**

Simplified implementation for a chat model to inherit from.

This implementation is primarily here for backwards compatibility. For new implementations, please use `BaseChatModel` directly.

## JSON

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/output_parsers/json.py`

**`JsonOutputParser`**

Parse the output of an LLM call to a JSON object.

Probably the most reliable output parser for getting structured data that does *not* use function calling.

When used in streaming mode, it will yield partial JSON objects containing all the keys that have been returned so far.

In streaming, if `diff` is set to `True`, yields `JSONPatch` operations describing the difference between the previous and the current object.

**`JsonOutputParser.parse_result`**

Parse the result of an LLM call to a JSON object.

`result` — The result of the LLM call.

`partial` — Whether to parse partial JSON objects.

If `True`, the output will be a JSON object containing all the keys that have been returned so far.

If `False`, the output will be the full JSON object.

**`JsonOutputParser.parse`**

`text` — The output of the LLM call.

**`JsonOutputParser.get_format_instructions`**

Return the format instructions for the JSON output.

## Pydantic

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/output_parsers/pydantic.py`

**`PydanticOutputParser`**

Parse an output using a Pydantic model.

**`PydanticOutputParser.parse_result`**

Parse the result of an LLM call to a Pydantic object.

**`PydanticOutputParser.parse`**

Parse the output of an LLM call to a Pydantic object.

**`PydanticOutputParser.OutputType`**

Return the Pydantic model.

## Messages · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/messages/base.py`

**`TextAccessor`**

String-like object that supports both property and method access patterns.

Exists to maintain backward compatibility while transitioning from method-based to property-based text access in message objects. In LangChain &lt;v1.0, message text was accessed via `.text()` method calls. In v1.0=&lt;, the preferred pattern is property access via `.text`.

Rather than breaking existing code immediately, `TextAccessor` allows both patterns: - Modern property access: `message.text` (returns string directly) - Legacy method access: `message.text()` (callable, emits deprecation warning)

**`BaseMessage`**

Base abstract message class.

Messages are the inputs and outputs of a chat model.

Specify `content` as positional arg or `content_blocks` for typing.

`content` — The contents of the message.

`content_blocks` — Typed standard content. kwargs: Additional arguments to pass to the parent class.

**`BaseMessage.content_blocks`**

Load content blocks from the message content.

**`BaseMessage.text`**

Get the text content of the message as a string.

Can be used as both property (`message.text`) and method (`message.text()`).

Handles both string and list content types (e.g. for content blocks). Only extracts blocks with `type: 'text'`; other block types are ignored.

As of `langchain-core` 1.0.0, calling `.text()` as a method is deprecated. Use `.text` as a property instead. This method will be removed in 2.0.0.

**`BaseMessage.pretty_repr`**

Get a pretty representation of the message.

`Args` — formatted with HTML tags.

**`BaseMessage.pretty_print`**

Print a pretty representation of the message.

**`merge_content`**

Merge multiple message contents.

`first_content` — The first `content`. Can be a string or a list.

`contents` — The other `content`s. Can be a string or a list.

**`BaseMessageChunk`**

Message chunk, which can be concatenated with other Message chunks.

**`message_to_dict`**

Convert a Message to a dictionary.

`Returns` — and a `data` key with the message data as a dict.

**`messages_to_dict`**

Convert a sequence of Messages to a list of dictionaries.

`messages` — Sequence of messages (as `BaseMessage`s) to convert.

**`get_msg_title_repr`**

Get a title representation for a message.

`bold` — Whether to bold the title.

## Tools · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/tools/base.py`

**`SchemaAnnotationError`**

Raised when `args_schema` is missing or has an incorrect type annotation.

**`create_schema_from_function`**

Create a Pydantic schema from a function's signature.

`model_name` — Name to assign to the generated Pydantic schema.

`func` — Function to generate the schema from.

`filter_args` — Optional list of arguments to exclude from the schema.

`parse_docstring` — Whether to parse the function's docstring for descriptions for each argument.

`error_on_invalid_docstring` — If `parse_docstring` is provided, configure whether to raise `ValueError` on invalid Google Style docstrings.

`include_injected` — Whether to include injected arguments in the schema.

Defaults to `True`, since we want to include them in the schema when *validating* tool inputs.

**`ToolException`**

Exception thrown when a tool execution error occurs.

This exception allows tools to signal errors without stopping the agent.

The error is handled according to the tool's `handle_tool_error` setting, and the result is returned as an observation to the agent.

**`BaseTool`**

Base class for all LangChain tools.

This abstract class defines the interface that all LangChain tools must implement.

Tools are components that can be called by agents to perform specific actions.

**`BaseTool.is_single_input`**

Check if the tool accepts only a single input argument.

**`BaseTool.args`**

Get the tool's input arguments schema.

**`BaseTool.model_copy`**

Copy the tool, clearing the schema memo if `update` affects it.

`model_copy` writes `update` directly to the copy's `dict` without going through `setattr`, and private attributes (including the memo) carry over to the copy, so the memo is cleared here when the update touches one of the fields the schema is built from.

**`BaseTool.tool_call_schema`**

Get the schema for tool calls, excluding injected arguments.

`Returns` — The returned model class is memoized per tool instance (invalidated when `name`, `description`, or `args_schema` is reassigned) so repeated access does not regenerate the class. The class's `model_json_schema` method is also patched to cache the generated schema dict, since pydantic does not cache it per class.

**`BaseTool.get_input_schema`**

The tool's input schema.

`config` — The configuration for the tool.

**`BaseTool.run`**

`tool_input` — The input to the tool.

`verbose` — Whether to log the tool's progress.

`start_color` — The color to use when starting the tool.

`color` — The color to use when ending the tool.

`callbacks` — Callbacks to be called during tool execution.

`tags` — Optional list of tags associated with the tool.

`metadata` — Optional metadata associated with the tool.

`run_id` — The id of the run.

`tool_call_id` — The id of the tool call. kwargs: Keyword arguments to be passed to tool callbacks (event handler)

**`BaseTool.arun`**

Run the tool asynchronously.

`tool_call_id` — The id of the tool call. kwargs: Keyword arguments to be passed to tool callbacks

**`InjectedToolArg`**

Annotation for tool arguments that are injected at runtime.

Tool arguments annotated with this class are not included in the tool schema sent to language models and are instead injected during execution.

**`InjectedToolCallId`**

Annotation for injecting the tool call ID.

This annotation is used to mark a tool parameter that should receive the tool call ID at runtime.

**`get_all_basemodel_annotations`**

Get all annotations from a Pydantic `BaseModel` and its parents.

`default_to_bound` — Whether to default to the bound of a `TypeVar` if it exists.

**`BaseToolkit`**

Base class for toolkits containing related tools.

A toolkit is a collection of related tools that can be used together to accomplish a specific task or work with a particular system.

**`BaseToolkit.get_tools`**

Get all tools in the toolkit.

## Documents · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/documents/base.py`

**`BaseMedia`**

Base class for content used in retrieval and data processing workflows.

Provides common fields for content that needs to be stored, indexed, or searched.

For multimodal content in chat messages (images, audio sent to/from LLMs), use `langchain.messages` content blocks instead.

**`Blob`**

Raw data abstraction for document loading and file processing.

Represents raw bytes or text, either in-memory or by file reference. Used primarily by document loaders to decouple data loading from parsing.

``python from langchain_core.documents import Blob

**`Blob.source`**

The source location of the blob as string if known otherwise none.

If a path is associated with the `Blob`, it will default to the path location.

Unless explicitly set via a metadata field called `'source'`, in which case that value will be used instead.

**`Blob.check_blob_is_valid`**

Verify that either data or path is provided.

**`Blob.as_string`**

Read data as a string.

**`Blob.as_bytes`**

Read data as bytes.

**`Blob.as_bytes_io`**

Read data as a byte stream.

**`Blob.from_path`**

Load the blob from a path like object.

`path` — Path-like object to file to be read

`encoding` — Encoding to use if decoding the bytes into a string

`mime_type` — If provided, will be set as the MIME type of the data

`guess_type` — If `True`, the MIME type will be guessed from the file extension, if a MIME type was not provided

`metadata` — Metadata to associate with the `Blob`

**`Blob.from_data`**

Initialize the `Blob` from in-memory data.

`data` — The in-memory data associated with the `Blob`

`path` — If provided, will be set as the source from which the data came

**`Document`**

`Document` is for retrieval workflows, not chat I/O. For sending text to an LLM in a conversation, use message types from `langchain.messages`.

Pass page_content in as positional or named arg.

## Vectorstores · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/vectorstores/base.py`

**`VectorStore`**

Interface for vector store.

**`VectorStore.add_texts`**

Run more texts through the embeddings and add to the `VectorStore`.

`texts` — Iterable of strings to add to the `VectorStore`.

`metadatas` — Optional list of metadatas associated with the texts.

`ids` — Optional list of IDs associated with the texts. kwargs: `VectorStore` specific parameters.

One of the kwargs should be `ids` which is a list of ids associated with the texts.

**`VectorStore.embeddings`**

Access the query embedding object if available.

**`VectorStore.get_by_ids`**

Get documents by their IDs.

The returned documents are expected to have the ID field set to the ID of the document in the vector store.

Fewer documents may be returned than requested if some IDs are not found or if there are duplicated IDs.

Users should not assume that the order of the returned documents matches the order of the input IDs. Instead, users should rely on the ID field of the returned documents.

This method should NOT raise exceptions if no documents are found for some IDs.

`ids` — List of IDs to retrieve.

**`VectorStore.aget_by_ids`**

Async get documents by their IDs.

**`VectorStore.adelete`**

Async delete by vector ID or other criteria.

`Args` — kwargs: Other keyword arguments that subclasses might use.

**`VectorStore.aadd_texts`**

Async run more texts through the embeddings and add to the `VectorStore`.

`ids` — Optional list kwargs: `VectorStore` specific parameters.

**`VectorStore.add_documents`**

Add or update documents in the `VectorStore`.

`Args` — kwargs: Additional keyword arguments.

If kwargs contains IDs and documents contain ids, the IDs in the kwargs will receive precedence.

**`VectorStore.aadd_documents`**

Async run more documents through the embeddings and add to the `VectorStore`.

**`VectorStore.search`**

Return docs most similar to query using a specified search type.

`search_type` — Type of search to perform.

Can be `'similarity'`, `'mmr'`, or `'similarity_score_threshold'`. kwargs: Arguments to pass to the search method.

**`VectorStore.asearch`**

Async return docs most similar to query using a specified search type.

**`VectorStore.similarity_search`**

Return docs most similar to query.

`k` — Number of `Document` objects to return. kwargs: Arguments to pass to the search method.

**`VectorStore.similarity_search_with_score`**

Run similarity search with distance.

`Args` — kwargs: Arguments to pass to the search method.

**`VectorStore.asimilarity_search_with_score`**

Async run similarity search with distance.

**`VectorStore.similarity_search_with_relevance_scores`**

Return docs and relevance scores in the range `[0, 1]`.

`0` is dissimilar, `1` is most similar.

`k` — Number of `Document` objects to return. kwargs: Kwargs to be passed to similarity search.

Should include `score_threshold`, an optional floating point value between `0` to `1` to filter the resulting set of retrieved docs.

**`VectorStore.asimilarity_search_with_relevance_scores`**

Async return docs and relevance scores in the range `[0, 1]`.

**`VectorStore.asimilarity_search`**

Async return docs most similar to query.

**`VectorStore.similarity_search_by_vector`**

Return docs most similar to embedding vector.

**`VectorStore.asimilarity_search_by_vector`**

Async return docs most similar to embedding vector.

**`VectorStore.max_marginal_relevance_search`**

Return docs selected using the maximal marginal relevance.

Maximal marginal relevance optimizes for similarity to query AND diversity among selected documents.

`k` — Number of `Document` objects to return.

`fetch_k` — Number of `Document` objects to fetch to pass to MMR algorithm.

`lambda_mult` — Number between `0` and `1` that determines the degree of diversity among the results with `0` corresponding to maximum diversity and `1` to minimum diversity. kwargs: Arguments to pass to the search method.

**`VectorStore.amax_marginal_relevance_search`**

Async return docs selected using the maximal marginal relevance.

**`VectorStore.from_documents`**

Return `VectorStore` initialized from documents and embeddings.

`documents` — List of `Document` objects to add to the `VectorStore`.

`embedding` — Embedding function to use. kwargs: Additional keyword arguments.

**`VectorStore.afrom_documents`**

Async return `VectorStore` initialized from documents and embeddings.

**`VectorStore.from_texts`**

Return `VectorStore` initialized from texts and embeddings.

`texts` — Texts to add to the `VectorStore`.

`embedding` — Embedding function to use.

`ids` — Optional list of IDs associated with the texts. kwargs: Additional keyword arguments.

**`VectorStore.afrom_texts`**

Async return `VectorStore` initialized from texts and embeddings.

**`VectorStore.as_retriever`**

Return `VectorStoreRetriever` initialized from this `VectorStore`.

**`VectorStoreRetriever`**

Base Retriever class for VectorStore.

**`VectorStoreRetriever.add_documents`**

Add documents to the `VectorStore`.

**`VectorStoreRetriever.aadd_documents`**

Async add documents to the `VectorStore`.

## Retrievers

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/retrievers.py`

**`LangSmithRetrieverParams`**

LangSmith parameters for tracing.

**`BaseRetriever`**

Abstract base class for a document retrieval system.

A retrieval system is defined as something that can take string queries and return the most 'relevant' documents from some source.

**`BaseRetriever.invoke`**

Invoke the retriever to get relevant documents.

Main entry point for synchronous retriever invocations.

`config` — Configuration for the retriever. kwargs: Additional arguments to pass to the retriever.

**`BaseRetriever.ainvoke`**

Asynchronously invoke the retriever to get relevant documents.

Main entry point for asynchronous retriever invocations.

## Output parsers · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/output_parsers/base.py`

**`BaseLLMOutputParser`**

Abstract base class for parsing the outputs of a model.

**`BaseLLMOutputParser.parse_result`**

Parse a list of candidate model `Generation` objects into a specific format.

`Args` — The `Generation` objects are assumed to be different candidate outputs for a single model input.

`partial` — Whether to parse the output as a partial result.

This is useful for parsers that can parse partial results.

**`BaseLLMOutputParser.aparse_result`**

`Args` — The Generations are assumed to be different candidate outputs for a single model input.

**`BaseGenerationOutputParser`**

Base class to parse the output of an LLM call.

**`BaseGenerationOutputParser.InputType`**

Return the input type for the parser.

**`BaseGenerationOutputParser.OutputType`**

Return the output type for the parser.

**`BaseOutputParser`**

Output parsers help structure language model responses.

**`BaseOutputParser.OutputType`**

This property is inferred from the first type argument of the class.

**`BaseOutputParser.parse_result`**

The return value is parsed from only the first `Generation` in the result, which is assumed to be the highest-likelihood `Generation`.

**`BaseOutputParser.parse`**

Parse a single string model output into some structure.

`text` — String output of a language model.

**`BaseOutputParser.aparse_result`**

This method is used by `ainvoke` and `abatch`. The default implementation runs `parse_result` in an executor; it does not call `aparse`. Override this method to provide native async parsing, for example when using async I/O or clients bound to the caller's event loop. Synchronous parsers can use the default implementation.

**`BaseOutputParser.aparse`**

Async parse a single string model output into some structure.

The default implementation runs `parse` in an executor. To use native async parsing through `ainvoke` or `abatch`, override `aparse_result` instead; those entry points do not call this method by default.

**`BaseOutputParser.parse_with_prompt`**

Parse the output of an LLM call with the input prompt for context.

The prompt is largely provided in the event the `OutputParser` wants to retry or fix the output in some way, and needs information from the prompt to do so.

`completion` — String output of a language model.

**`BaseOutputParser.get_format_instructions`**

Instructions on how the LLM output should be formatted.

**`BaseOutputParser.dict`**

Return a dictionary representation of the output parser.

## Structured

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/tools/structured.py`

**`StructuredTool`**

Tool that can operate on any number of inputs.

**`StructuredTool.from_function`**

Create tool from a given function.

A classmethod that helps to create a tool from a function.

`func` — The function from which to create a tool.

`coroutine` — The async function from which to create a tool.

Defaults to the function name.

Defaults to the function docstring.

`return_direct` — Whether to return the result directly or as a callback.

`args_schema` — The schema of the tool's input arguments.

`infer_schema` — Whether to infer the schema from the function's signature.

`response_format` — The tool response format.

If `'content'` then the output of the tool is interpreted as the contents of a `ToolMessage`. If `'content_and_artifact'` then the output is expected to be a two-tuple corresponding to the `(content, artifact)` of a `ToolMessage`.

`parse_docstring` — If `infer_schema` and `parse_docstring`, will attempt to parse parameter descriptions from Google Style function docstrings.

`error_on_invalid_docstring` — if `parse_docstring` is provided, configure whether to raise `ValueError` on invalid Google Style docstrings. kwargs: Additional arguments to pass to the tool

## Prompts · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/prompts/base.py`

**`BasePromptTemplate`**

Base class for all prompt templates, returning a prompt.

**`BasePromptTemplate.validate_variable_names`**

Validate variable names do not include restricted names.

**`BasePromptTemplate.OutputType`**

Return the output type of the prompt.

**`BasePromptTemplate.get_input_schema`**

`config` — Configuration for the prompt.

**`BasePromptTemplate.invoke`**

`input` — Input to the prompt.

**`BasePromptTemplate.ainvoke`**

Async invoke the prompt.

**`BasePromptTemplate.partial`**

Return a partial of the prompt template.

Args: kwargs: Partial variables to set.

**`BasePromptTemplate.aformat`**

Async format the prompt with the inputs.

**`BasePromptTemplate.dict`**

Return a dictionary representation of the prompt.

**`BasePromptTemplate.asdict`**

Args: kwargs: Any additional arguments to pass to the dictionary.

**`format_document`**

Format a document into a string based on a prompt template.

`page_content`: This takes the information from the `document.page_content` and assigns it to a variable named `page_content`. 2. `metadata`: This takes information from `document.metadata` and assigns it to variables of the same name.

Those variables are then passed into the `prompt` to produce a formatted string.

`prompt` — `BasePromptTemplate`, will be used to format the `page_content` and `metadata` into the final string.

**`aformat_document`**

Async format a document into a string based on a prompt template.

## Config

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/runnables/config.py`

**`set_config_context`**

Set the child Runnable config + tracing context.

`config` — The config to set.

Yields: The config context.

**`ensure_config`**

Ensure that a config is a dict with all keys present.

`config` — The config to ensure.

**`get_config_list`**

Get a list of configs from a single config or a list of configs.

It is useful for subclasses overriding batch() or abatch().

`config` — The config or list of configs.

`length` — The length of the list.

**`patch_config`**

Patch a config with new values.

`config` — The config to patch.

`callbacks` — The callbacks to set.

`recursion_limit` — The recursion limit to set.

`max_concurrency` — The max concurrency to set.

`run_name` — The run name to set.

`configurable` — The configurable to set.

**`merge_configs`**

Merge multiple configs into one.

Args: *configs: The configs to merge.

**`call_func_with_variable_args`**

Call function that may optionally accept a run_manager and/or config.

`func` — The function to call.

`input` — The input to the function.

`config` — The config to pass to the function.

`run_manager` — The run manager to pass to the function. kwargs: The keyword arguments to pass to the function.

**`acall_func_with_variable_args`**

Async call function that may optionally accept a run_manager and/or config.

**`get_callback_manager_for_config`**

Get a callback manager for a config.

**`get_async_callback_manager_for_config`**

Get an async callback manager for a config.

**`ContextThreadPoolExecutor`**

ThreadPoolExecutor that copies the context to the child thread.

**`ContextThreadPoolExecutor.submit`**

Submit a function to the executor.

`Args` — *args: The positional arguments to the function. kwargs: The keyword arguments to the function.

**`ContextThreadPoolExecutor.map`**

Map a function to multiple iterables.

`Args` — *iterables: The iterables to map over.

`timeout` — The timeout for the map.

`chunksize` — The chunksize for the map.

**`get_executor_for_config`**

Get an executor for a config.

**`run_in_executor`**

Run a function in an executor.

`func` — The function. *args: The positional arguments to the function. kwargs: The keyword arguments to the function.

## Callbacks · Base

[Source · langchain-core 1.9.8](https://pypi.org/project/langchain-core/1.9.8/)

Module file · `langchain_core/callbacks/base.py`

**`RetrieverManagerMixin.on_retriever_error`**

`error` — The error that occurred.

`run_id` — The ID of the current run.

`parent_run_id` — The ID of the parent run. kwargs: Additional keyword arguments.

**`RetrieverManagerMixin.on_retriever_end`**

Run when `Retriever` ends running.

**`LLMManagerMixin`**

Mixin for LLM callbacks.

**`LLMManagerMixin.on_llm_new_token`**

Run on new output token.

Only available when streaming is enabled.

For both chat models and non-chat models (legacy text completion LLMs).

`token` — The new token, or a list of content blocks.

`chunk` — The new generated chunk, containing content and other information.

`parent_run_id` — The ID of the parent run.

`tags` — The tags. kwargs: Additional keyword arguments.

**`LLMManagerMixin.on_llm_end`**

Run when LLM ends running.

`response` — The response which was generated.

**`LLMManagerMixin.on_llm_error`**

Run when LLM errors.

**`LLMManagerMixin.on_stream_event`**

Run on each protocol event from `stream_events(version="v3")`.

Also fires for the async equivalent (`astream_events(version="v3")`).

Fires once per `MessagesData` event — `message-start`, per-block `content-block-start` / `content-block-delta` / `content-block-finish`, and `message-finish`. Analogous to `on_llm_new_token` in v1 streaming, but at event granularity rather than chunk: a single chunk can map to multiple events (e.g. a `content-block-start` plus its first `content-block-delta`), and lifecycle boundaries are explicit.

Fires uniformly whether the provider emits events natively via `_stream_chat_model_events` or goes through the chunk-to-event compat bridge. Observers see the same event stream regardless of how the underlying model produces output.

Not fired from v1 `stream()` / `astream()`; for those, keep using `on_llm_new_token`. Purely additive — `on_chat_model_start`, `on_llm_end`, and `on_llm_error` still fire around a v2 call as they do around a v1 call.

**`ChainManagerMixin`**

Mixin for chain callbacks.

**`ChainManagerMixin.on_chain_end`**

Run when chain ends running.

`outputs` — The outputs of the chain.

**`ChainManagerMixin.on_chain_error`**

Run when chain errors.

**`ChainManagerMixin.on_agent_action`**

Run on agent action.

**`ChainManagerMixin.on_agent_finish`**

Run on the agent end.

**`ToolManagerMixin`**

Mixin for tool callbacks.

**`ToolManagerMixin.on_tool_end`**

Run when the tool ends running.

`output` — The output of the tool.

**`ToolManagerMixin.on_tool_error`**

Run when tool errors.

**`CallbackManagerMixin`**

Mixin for callback manager.

**`CallbackManagerMixin.on_llm_start`**

Run when LLM starts running.

This method is called for non-chat models (regular text completion LLMs). If you're implementing a handler for a chat model, you should use `on_chat_model_start` instead.

`metadata` — The metadata. kwargs: Additional keyword arguments.

**`CallbackManagerMixin.on_chat_model_start`**

Run when a chat model starts running.

This method is called for chat models. If you're implementing a handler for a non-chat model, you should use `on_llm_start` instead.

`serialized` — The serialized chat model.

`messages` — The messages. Must be a list of message lists — this is a required positional argument and must be present in any override.

**`CallbackManagerMixin.on_retriever_start`**

Run when the `Retriever` starts running.

**`CallbackManagerMixin.on_chain_start`**

Run when a chain starts running.

**`CallbackManagerMixin.on_tool_start`**

Run when the tool starts running.

`inputs` — The inputs. kwargs: Additional keyword arguments.

**`RunManagerMixin`**

Mixin for run manager.

**`RunManagerMixin.on_text`**

Run on an arbitrary text.

**`RunManagerMixin.on_retry`**

Run on a retry event.

**`RunManagerMixin.on_custom_event`**

Override to define a handler for a custom event.

`name` — The name of the custom event.

`data` — The data for the custom event.

Format will match the format specified by the user.

`tags` — The tags associated with the custom event (includes inherited tags).

`metadata` — The metadata associated with the custom event (includes inherited metadata).

**`BaseCallbackHandler.ignore_llm`**

Whether to ignore LLM callbacks.

**`BaseCallbackHandler.ignore_retry`**

Whether to ignore retry callbacks.

**`BaseCallbackHandler.ignore_chain`**

Whether to ignore chain callbacks.

**`BaseCallbackHandler.ignore_agent`**

Whether to ignore agent callbacks.

**`BaseCallbackHandler.ignore_retriever`**

Whether to ignore retriever callbacks.

**`BaseCallbackHandler.ignore_chat_model`**

Whether to ignore chat model callbacks.

**`AsyncCallbackHandler`**

Base async callback handler.

**`AsyncCallbackHandler.on_llm_start`**

Run when the model starts running.

**`AsyncCallbackHandler.on_llm_new_token`**

Run on new output token. Only available when streaming is enabled.

**`AsyncCallbackHandler.on_llm_end`**

Run when the model ends running.

**`AsyncCallbackHandler.on_stream_event`**

Run on each protocol event produced by `astream_events(version="v3")`.

**`AsyncCallbackHandler.on_chain_end`**

Run when a chain ends running.

**`AsyncCallbackHandler.on_retriever_start`**

Run on the retriever start.

**`AsyncCallbackHandler.on_retriever_end`**

Run on the retriever end.

**`AsyncCallbackHandler.on_retriever_error`**

Run on retriever error.

**`AsyncCallbackHandler.on_custom_event`**

Override to define a handler for custom events.

**`BaseCallbackManager`**

`parent_run_id` — The parent run ID.

**`BaseCallbackManager.copy`**

Return a copy of the callback manager.

**`BaseCallbackManager.merge`**

Merge the callback manager with another callback manager.

May be overwritten in subclasses.

Primarily used internally within `merge_configs`.

**`BaseCallbackManager.is_async`**

Whether the callback manager is async.

**`BaseCallbackManager.add_handler`**

Add a handler to the callback manager.

`handler` — The handler to add.

`inherit` — Whether to inherit the handler.

**`BaseCallbackManager.set_handlers`**

Set handlers as the only handlers on the callback manager.

`handlers` — The handlers to set.

`inherit` — Whether to inherit the handlers.

**`BaseCallbackManager.set_handler`**

Set handler as the only handler on the callback manager.

`handler` — The handler to set.

**`BaseCallbackManager.add_tags`**

Add tags to the callback manager.

`tags` — The tags to add.

`inherit` — Whether to inherit the tags.

**`BaseCallbackManager.add_metadata`**

Add metadata to the callback manager.

`metadata` — The metadata to add.

`inherit` — Whether to inherit the metadata.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- langchain-core 1.9.8 contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
