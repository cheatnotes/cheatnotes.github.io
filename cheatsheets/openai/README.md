# OpenAI Responses API Cheat Sheet

Classify tickets with the Responses API, validate a structured result and inspect token usage.

Use a local Pydantic schema for support routing. Only the final file needs OPENAI_API_KEY and OPENAI_MODEL set in the environment. Choose a model supporting structured outputs. Live usage can incur charges.

## OpenAI Responses API commands

These terminal recipes use the Python SDK and Responses API. Supply OPENAI_API_KEY and OPENAI_MODEL through a private environment. Only opt in to live requests with a project and budget you control. Keep request inputs free of sensitive data.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://developers.openai.com/api/docs/guides/text) · 30 commands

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
python -m pip show openai
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'from openai import OpenAI; print("Import OK")'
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

**Change** · Check syntax before running the respond.py example. This does not execute application logic.

```bash
python -m py_compile respond.py
```

**Change** · Use the Responses API. Offline mode prints the input. Live mode prints generated text or reports an empty result.

```bash
python respond.py
```

**Change** · Check syntax before running the mock.py example. This does not execute application logic.

```bash
python -m py_compile mock.py
```

**Change** · Check response parsing offline. The test prints ready and makes no network request.

```bash
python mock.py
```

**Change** · Check syntax before running the deltas.py example. This does not execute application logic.

```bash
python -m py_compile deltas.py
```

**Change** · Assemble streaming text. The two fixture fragments join into one answer. Failed and incomplete responses raise an error.

```bash
python deltas.py
```

### Offline SDK inspection

**Check** · Review available response fields before changing a parser.

```bash
python -c 'from openai import OpenAI; from openai.types.responses import Response; print(sorted(Response.model_fields))'
```

**Check** · Read a typed output text fixture.

```bash
python -c 'from openai import OpenAI; from openai.types.responses import ResponseOutputText; print(ResponseOutputText(type="output_text",text="Hello",annotations=[]).text)'
```

**Check** · Locate token counters and their detail objects.

```bash
python -c 'from openai import OpenAI; from openai.types.responses import ResponseUsage; print(sorted(ResponseUsage.model_fields))'
```

**Check** · Inspect the event fields needed to aggregate a stream.

```bash
python -c 'from openai import OpenAI; from openai.types.responses import ResponseTextDeltaEvent; print(sorted(ResponseTextDeltaEvent.model_fields))'
```

**Check** · Inspect the client timeout parameter without connecting.

```bash
python -c 'from openai import OpenAI; import inspect; print(inspect.signature(OpenAI.__init__).parameters["timeout"])'
```

**Check** · Confirm the exception class used for throttling responses.

```bash
python -c 'from openai import OpenAI; from openai import RateLimitError; print(RateLimitError.__name__)'
```

**Check** · Distinguish transport errors from rejected requests.

```bash
python -c 'from openai import OpenAI; from openai import APIConnectionError; print(APIConnectionError.__name__)'
```

### Project and live requests

**Check** · Check credential presence without displaying the value.

```bash
test -n "$OPENAI_API_KEY" && echo "Key is set"
```

**Check** · Confirm the model variable is nonempty before sending a request.

```bash
test -n "$OPENAI_MODEL" && echo "Model is set"
```

**Change** · List model IDs available to the project. Confirm Responses compatibility separately.

```bash
python -c 'from openai import OpenAI; print([m.id for m in OpenAI().models.list().data][:10])'
```

**Change** · Verify visibility of the configured model without generating text.

```bash
python -c 'import os; from openai import OpenAI; print(OpenAI().models.retrieve(os.environ["OPENAI_MODEL"]).id)'
```

**Change** · Send the included sample input with an explicit output cap.

```bash
RUN_LIVE=1 python respond.py
```

**Change** · Stream a short live response and check its terminal event.

```bash
RUN_LIVE=1 python deltas.py
```

**Change** · Clear session settings without revoking the underlying project key.

```bash
unset OPENAI_API_KEY OPENAI_MODEL
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install openai==3.76.1 httpx==0.29.0
```

### 1. Use the Responses API

Build the input separately from the connection. Set OPENAI_API_KEY and OPENAI_MODEL privately before opting in with RUN_LIVE=1. Use a model available to your project. A live call may incur costs.

Save as respond.py and run python respond.py.

```python
import os
from openai import OpenAI

args = dict(input="Explain a queue using one sentence.",
            max_output_tokens=512, store=False)
if os.getenv("RUN_LIVE") == "1":
    with OpenAI(timeout=30, max_retries=0) as client:
        result = client.responses.create(model=os.environ["OPENAI_MODEL"], **args)
        if not result.output_text:
            raise RuntimeError(f"No text returned. Status {result.status}")
        print(result.output_text)
else:
    print(args["input"])
```

> **Expected result** · Offline mode prints the input. Live mode prints generated text or reports an empty result.

### 2. Check response parsing offline

Inject an HTTP transport that returns a small synthetic Responses payload. Verify the input field and aggregated output_text property through the real SDK while keeping all traffic inside the process.

Save as mock.py and run python mock.py.

```python
import json, httpx
from openai import OpenAI

def reply(request):
    assert json.loads(request.content)["input"] == "Status?"
    text = {"type": "output_text", "text": "ready", "annotations": []}
    msg = {"type": "message", "id": "msg_1", "role": "assistant",
           "status": "completed", "content": [text]}
    return httpx.Response(200, json={
        "id": "resp_1", "object": "response", "created_at": 1,
        "model": "fixture", "status": "completed", "output": [msg]})

http = httpx.Client(transport=httpx.MockTransport(reply))
with OpenAI(api_key="fixture", http_client=http) as client:
    r = client.responses.create(model="fixture", input="Status?")
    assert r.output_text == "ready"
    print(r.output_text)
```

> **Expected result** · The test prints ready and makes no network request.

### 3. Assemble streaming text

Process only text delta events and require a completion event. The offline fixture has the same event names consumed by this loop. Set RUN_LIVE=1 with a configured model and API key to stream a real request.

Save as deltas.py and run python deltas.py.

```python
import os
from types import SimpleNamespace as Event
from openai import OpenAI

def collect(events):
    pieces = []
    for event in events:
        if event.type == "response.output_text.delta":
            pieces.append(event.delta)
        elif event.type == "response.completed":
            return "".join(pieces)
        elif event.type in {"response.failed", "response.incomplete", "error"}:
            raise RuntimeError(event.type)
    raise RuntimeError("Stream ended early")

if os.getenv("RUN_LIVE") == "1":
    with OpenAI(timeout=30, max_retries=0) as client:
        print(collect(client.responses.create(model=os.environ["OPENAI_MODEL"],
              input="Name one tree.", stream=True, store=False, max_output_tokens=512)))
else:
    print(collect([Event(type="response.output_text.delta", delta="O"),
                   Event(type="response.output_text.delta", delta="ak"),
                   Event(type="response.completed")]))
```

> **Expected result** · The two fixture fragments join into one answer. Failed and incomplete responses raise an error.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `OpenAI` | SDK client |
| `responses.parse` | Parse output into a typed object |
| `instructions` | Task constraints |
| `text_format` | Requested response type |
| `output_parsed` | Validated result |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
openai>=2,<3
pydantic>=2,<3
```

## Worked example

### `ticket.py`

```python
from typing import Literal
from pydantic import BaseModel, ConfigDict

class Ticket(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    category: Literal["billing", "account", "other"]
    needs_review: bool
    summary: str

def destination(ticket):
    if ticket.needs_review or not ticket.summary.strip():
        return "review"
    return ticket.category

if __name__ == "__main__":
    item = Ticket(category="billing", needs_review=False, summary="Duplicate invoice")
    print(destination(item))
```

```bash
python ticket.py
```

The schema limits category values and rejects extra fields. The local routing rule still sends blank summaries to review. Keep business decisions outside the model response.

## Verify the result

### `check.py`

```python
from ticket import Ticket, destination
from pydantic import ValidationError

assert destination(Ticket(category="other", needs_review=True,
                          summary="Unclear")) == "review"
try:
    Ticket(category="unknown", needs_review=False, summary="Test")
except ValidationError as error:
    print(error.errors()[0]["type"])
else:
    raise AssertionError("Unknown category accepted")
```

```bash
python check.py
```

The unknown category triggers a literal validation error. This test runs without credentials or an external request.

## Run the final check

### `live.py`

```python
import os
from openai import OpenAI
from ticket import Ticket, destination

reply = OpenAI().responses.parse(
    model=os.environ["OPENAI_MODEL"],
    instructions="Classify the ticket. Flag ambiguous cases for review.",
    input="There are two charges for one invoice.",
    text_format=Ticket,
    store=False
)
if reply.status != "completed" or reply.output_parsed is None:
    print("Review required", reply.status)
else:
    print(reply.output_parsed.model_dump())
    print(destination(reply.output_parsed))
if reply.usage:
    print(reply.usage.input_tokens, reply.usage.output_tokens)
```

```bash
python live.py
```

A typical result is billing. A completed request may still lack a parsed result, so the fallback handles refusals and other cases without dereferencing None.

## Practice exercise

Build a labeled set with two tickets per category. Score routing accuracy and the proportion sent to review separately.

## Troubleshooting

**Unexpected schema error** — Check support for structured outputs on the selected model and verify that all fields are required.

**Client initialization fails** — Confirm the API key is available in the process environment. Keep keys outside browser scripts and the starter folder.

## Official documentation

[OpenAI Responses API reference](https://developers.openai.com/api/docs/guides/text/)


## Practice lab

### Schema validation succeeds but routing fails

Add a ticket containing both a billing question and an account problem. Define the expected review outcome first. Compare parsed values, the application decision and the intended destination. Track false automatic decisions separately from requests held for review.

## OpenAI Responses API reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## openai-python overview

[Source · openai/openai-python](https://github.com/openai/openai-python/blob/main/README.md)

### OpenAI Python API library

The OpenAI Python library provides convenient access to the OpenAI REST API from any Python 3.10+ application. The library includes type definitions for all request params and response fields, and offers both synchronous and asynchronous clients powered by HTTPX2.

It is generated from our OpenAPI specification.

### Documentation

The REST API documentation can be found on platform.openai.com. The full API of this library can be found in api.md.

### Usage

The full API of this library can be found in api.md.

The primary API for interacting with OpenAI models is the Responses API. You can generate text from the model with the code below.

While you can provide an `api_key` keyword argument, we recommend using python-dotenv to add `OPENAI_API_KEY="My API Key"` to your `.env` file so that your API key is not stored in source control. Get an API key here.

### Workload Identity Authentication

For secure, automated environments like cloud-managed Kubernetes, Azure, and Google Cloud Platform, you can use workload identity authentication with short-lived tokens from cloud identity providers instead of long-lived API keys.

### Custom subject token provider

You can also customize the token refresh buffer (default is 1200 seconds (20 minutes) before expiration):

```python
from openai import OpenAI
from openai.auth import k8s_service_account_token_provider

client = OpenAI(
    workload_identity={
        "identity_provider_id": "idp-123",
        "service_account_id": "sa-456",
        "provider": k8s_service_account_token_provider("/var/token"),
        "refresh_buffer_seconds": 120.0,
    }
)
```

### X.509 workload identity (mutual TLS)

X.509 mode defaults to  when neither base_url nor OPENAI_BASE_URL is set. The same configured HTTP client presents its certificate to the fixed mTLS token-exchange endpoint and to the API. Tokens are exchanged lazily, cached, and refreshed automatically. Certificate files, private keys, passwords, server trust, proxies, and rotation remain application and transport concerns.

X.509 API requests require HTTPS and must stay on the configured API origin. The effective HTTP Host authority must match that origin. Provider API-key and proxy-only headers cannot be sent to the API alongside X.509 authentication. Token exchanges do not inherit API request hooks, authentication, or cookies. Identity settings are captured when the client is constructed; create a new client to change the identity. Azure clients do not support X.509 workload identity.

For asynchronous requests, use `AsyncOpenAI` with `DefaultAsyncHttpx2Client`. See the complete sync rollout-toggle example and async rollout-toggle example, which select API-key or X.509 authentication with the application-owned `OPENAI_AUTH_MODE` environment variable. X.509 workload identity currently supports HTTP APIs; Realtime and WebSockets are not included.

### Vision

With an image URL:

```python
prompt = "What is in this image?"
img_url = "https://api.nga.gov/iiif/a2e6da57-3cd1-4235-b20e-95dcaefed6c8/full/!800,800/0/default.jpg"

response = client.responses.create(
    model="gpt-6.2-sol",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": prompt},
                {"type": "input_image", "image_url": f"{img_url}"},
            ],
        }
    ],
)
```

With the image as a base64 encoded string:

To ask questions about a trusted local clip, see Client-side video understanding. It shows how to return frames and audio when the Responses API requests them.

### Async usage

Functionality between the synchronous and asynchronous clients is otherwise identical.

### With aiohttp

By default, the async client uses HTTPX2. For improved concurrency performance, you may also use `aiohttp` as the HTTPX2 transport.

You can enable this by installing `aiohttp`:

```sh
# install from PyPI
pip install openai[aiohttp]
```

### HTTPX2 migration

HTTPX2 is the default HTTP client. If you configure a custom HTTP client, transport, timeout, authentication handler, event hook, or request mock, see the HTTPX2 migration guide.

### Streaming responses

We provide support for streaming responses using Server-Sent Events (SSE).

```python
from openai import OpenAI

client = OpenAI()

stream = client.responses.create(
    model="gpt-6.2-sol",
    input="Write a one-sentence bedtime story about a unicorn.",
    stream=True,
)

for event in stream:
    print(event)
```

The async client uses the exact same interface.

```python
import asyncio
from openai import AsyncOpenAI

client = AsyncOpenAI()


async def main():
    stream = await client.responses.create(
        model="gpt-6.2-sol",
        input="Write a one-sentence bedtime story about a unicorn.",
        stream=True,
    )

    async for event in stream:
        print(event)


asyncio.run(main())
```

### Realtime API

The Realtime API enables you to build low-latency, multi-modal conversational experiences. It currently supports text and audio as both input and output, as well as function calling through a WebSocket connection.

Under the hood the SDK uses the `websockets` library to manage connections.

The retained `client.beta.realtime` interface does not exchange workload-identity tokens or sign Bedrock requests. A client using either method must supply its own `Authorization` settings through `default_headers` or `connect(extra_headers=...)`. Otherwise, the SDK rejects the WebSocket connection locally.

Connection headers override default headers case-insensitively, and `omit` removes a header. These settings preserve the caller's header choices without enabling provider authentication. X.509 workload identity supports HTTP only. Beta WebSockets always reject X.509 clients, even with explicit headers.

The Realtime API works through a combination of client-sent events and server-sent events. Clients can send events to do things like update session configuration or send text and audio inputs. Server events confirm when audio responses have completed, or when a text response from the model has been received. A full event reference can be found here and a guide can be found here.

However the real magic of the Realtime API is handling audio inputs / outputs, see this example TUI script for a fully fledged example.

### Realtime error handling

For failures on connect, see WebSocket connection errors. Once connected, the SDK delivers `error` events to your event loop without raising an exception.

Use the Translation session helper to send audio, finish input, and receive final events.

### Using types

Serializing back into JSON, `model.to_json()`

Converting to a dictionary, `model.to_dict()`

Typed requests and responses provide autocomplete and documentation within your editor. If you would like to see type errors in VS Code to help catch bugs earlier, set `python.analysis.typeCheckingMode` to `basic`.

### Replay compacted history

Convert the entire compacted output to input dictionaries in order. `to_dict()` keeps API field names, omitted fields and explicit nulls, including those in tool definitions. The cast tells the type checker that this history came from `compact()`. It does not validate arbitrary input.

```python
from typing import cast
from openai.types.responses import ResponseInputParam

compacted = client.responses.compact(model="gpt-6.2-sol", previous_response_id=response.id)
history = cast(ResponseInputParam, [item.to_dict() for item in compacted.output])
history.append({"role": "user", "content": "Continue."})
client.responses.create(model="gpt-6.2-sol", input=history)
```

For `client.beta.responses`, use `BetaResponseInputParam` from `openai.types.beta` in the same conversion.

### Pagination

List methods return one page at a time. To iterate over all files in your project, use the iterator returned by `client.files.list()`. The SDK fetches more pages as needed. The `limit` parameter sets the page size.

```python
from openai import OpenAI

client = OpenAI()

for file in client.files.list(limit=20):
    print(file.id)
```

With `AsyncOpenAI`, use `page = await client.files.list(limit=20)` and `page = await page.get_next_page()`. You can also inspect the next request with `page.next_page_info()` before fetching it.

For `client.models.list()`, use `page.next_page_info(include_cursor=True)` to inspect the next request with either client. It returns `None` on the last page. For compatibility, calling `page.next_page_info()` without arguments on a models page always returns `None`.

### File uploads

Request parameters that correspond to file uploads can be passed as `bytes`, a file-like object, a `PathLike` instance, or a tuple of `(filename, contents, media type)`.

You can also set a `.name` attribute such as `audio.name = "audio.wav"` on a mutable file-like object before passing it directly. Without a filename, multipart transports may use a generic name such as `upload`, which does not provide an audio extension for format detection.

The async client uses the exact same interface. If you pass a `PathLike` instance, the file contents will be read asynchronously automatically.

### Webhook Verification

Verifying webhook signatures is _optional but encouraged_.

After verifying the signature, use the `webhook-id` header as an idempotency key to avoid processing the same event twice.

### Parsing webhook payloads

For most use cases, you will likely want to verify the webhook and parse the payload at the same time. To achieve this, we provide the method `client.webhooks.unwrap()`, which parses a webhook request and verifies that it was sent by OpenAI. This method will raise an error if the signature is invalid.

Note that the `body` parameter must be the raw JSON string sent from the server (do not parse it first). The `.unwrap()` method will parse this JSON for you into an event object after verifying the webhook was sent from OpenAI.

### Verifying webhook payloads directly

In some cases, you may want to verify the webhook separately from parsing the payload. If you prefer to handle these steps separately, we provide the method `client.webhooks.verify_signature()` to _only verify_ the signature of a webhook request. Like `.unwrap()`, this method will raise an error if the signature is invalid.

Note that the `body` parameter must be the raw JSON string sent from the server (do not parse it first). You will then need to parse the body after verifying the signature.

### Handling errors

HTTP connection failures and timeouts raise `openai.APIConnectionError` or a subclass.

When the API returns a non-success status code (that is, 4xx or 5xx response), a subclass of `openai.APIStatusError` is raised, containing `status_code` and `response` properties.

These exceptions inherit from `openai.APIError`.

When consuming a `Stream` or `AsyncStream`, read timeouts raise `APITimeoutError` and other HTTPX request failures raise `APIConnectionError`. Catch these SDK exceptions instead of raw HTTPX exceptions; the original exception is available as `cause`. Stream consumption is not automatically retried, because replaying a request could duplicate output already delivered to your application. The Assistants event-handler helpers and raw `with_streaming_response` iterators retain their existing exception behavior.

### WebSocket connection errors

When a WebSocket fails to open, v3 raises native exceptions by default. For the same `openai.APIError` subclasses as HTTP (the v4 default), pass `websocket_connection_options={"use_sdk_errors": True}` to `.connect()`.

### Request IDs

All object responses in the SDK provide a `_request_id` property which is added from the `x-request-id` response header so that you can quickly log failing requests and report them back to OpenAI.

Note that unlike other properties that use an `_` prefix, the `_request_id` property _is_ public. Unless documented otherwise, _all_ other `_` prefix properties, methods and modules are _private_.

If you need to access request IDs for failed requests you must catch the `APIStatusError` exception

### Retries

By default, the SDK retries HTTP requests up to twice for connection errors and HTTP 408, 409, 429, and 5xx responses. It retries only if it can safely resend the request body.

On a 429 response, `x-should-retry: false` stops retries even if the server also specifies a delay. The SDK checks `retry-after-ms` before `Retry-After` in seconds or as an HTTP date. Without a positive delay, it uses exponential backoff with jitter. Since version 2.52.0, the default is to honor delays up to 120 seconds and raise the original error for longer waits. If you manage retries yourself, wait for the full delay before retrying a temporary failure.

`max_retries` must be a non-negative integer. `0` disables retries. Use a large integer, such as `1000`, for a larger retry budget. Other values raise an error before a request is sent.

Application exceptions raised by custom transports or hooks propagate unchanged, including task-executor cancellation signals.

### Set a deadline for rate limit retries

Use `rate_limit_retry_budget` to limit how long the SDK can wait to retry a 429. If the server sends no usable delay, the SDK checks its usual backoff against the same deadline. If the wait would reach or pass the deadline, the SDK raises the original `RateLimitError` without waiting. It reports `retry_delay_exceeded` to `on_call_finished` and skips `on_retry`. If time runs out after `on_retry`, the SDK skips the next send and reports only the time spent waiting.

The budget is in seconds and starts when you enter the block. All SDK calls in that context share the deadline, including calls in child tasks. A nested budget can only shorten it. An explicit budget can allow waits longer than 120 seconds. For example, a 300-second wait needs more than 300 seconds left.

`AsyncOpenAI` also honors an earlier AnyIO deadline, such as one set by `anyio.fail_after`. The SDK can't see an `asyncio.timeout` deadline, so include an explicit budget if you use that timeout.

## Helpers

[Source · openai/openai-python](https://github.com/openai/openai-python/blob/main/helpers.md)

### Structured Outputs Parsing Helpers

The SDK provides a `client.chat.completions.parse()` method which is a wrapper over the `client.chat.completions.create()` that provides richer integrations with Python specific types & returns a `ParsedChatCompletion` object, which is a subclass of the standard `ChatCompletion` class.

### Auto-parsing response content with Pydantic models

You can pass a pydantic model to the `.parse()` method and the SDK will automatically convert the model into a JSON schema, send it to the API and parse the response content back into the given model.

### Parsing Responses API output

Use `client.responses.parse(..., text_format=YourModel)` to parse Responses API output into a Pydantic model. The same parsing rules apply to `client.responses.stream(..., text_format=YourModel)` and their async equivalents.

Messages with `phase="final_answer"` are parsed. Messages with no phase or a null phase retain the legacy behavior and are also parsed.

Commentary and other explicit phases keep their original text and metadata, with `parsed=None`, even when the text happens to match the schema.

`output_parsed` returns the first parsed result, or `None` when there is none. A refusal does not cause commentary to be used as a fallback answer.

Invalid JSON or schema-invalid text in an eligible message still raises a validation error. Missing phases are not inferred from the text or model name.

`output_text` continues to concatenate all output text, including commentary. Use `output_parsed` for the structured result and retain `output` when replaying messages so their phases are preserved.

When the output schema changes during a conversation, pass `parse_as` to `client.responses.parse()` to select the local output type. For example, if a previous turn switched to `DetailedAnswer`, continue with this call.

```py
response = client.responses.parse(
    model=model,
    previous_response_id=previous.id,
    input="Explain the evidence.",
    parse_as=DetailedAnswer,
)
```

The SDK parses the answer as `DetailedAnswer`. The request inherits its output format from the previous turn. If you also pass `text_format=ShortAnswer`, the request sends that class's schema as the top-level format. Pass `parse_as=None` to read unparsed text when the previous turn reset the format. You can also pass a format update directly in `input`. For example, given a JSON schema format named `detailed_format`:

```py
response = client.responses.parse(
    model=model,
    input=[
        {"type": "configuration_update", "text": {"format": detailed_format}},
        {"role": "user", "content": "Explain the evidence."},
    ],
    parse_as=DetailedAnswer,
)
```

To switch back to plain text, send `{"type": "text"}` as the update's format. A reasoning-only update keeps the active format. Retrieved configuration items include `item.text.format` when the input supplied it.

### Auto-parsing function tool calls

You use the `openai.pydantic_function_tool()` helper method

You mark your tool schema with `"strict": True`

### Differences from.create()

The `chat.completions.parse()` method imposes some additional restrictions on it's usage that `chat.completions.create()` does not.

If the completion completes with `finish_reason` set to `length` or `content_filter`, the `LengthFinishReasonError` / `ContentFilterFinishReasonError` errors will be raised.

### Streaming Helpers

For the Responses API, see the streaming example. For Chat Completions, see the streaming helper below.

### Chat Completions API

The SDK provides a `.chat.completions.stream()` method that wraps the `.chat.completions.create(stream=True)` stream providing a more granular event API & automatic accumulation of each delta.

It also supports all aforementioned parsing helpers.

Unlike `.create(stream=True)`, the `.stream()` method requires usage within a context manager to prevent accidental leakage of the response:

```py
from openai import AsyncOpenAI

client = AsyncOpenAI()

async with client.chat.completions.stream(
    model="gpt-6.2-sol",
    messages=[...],
) as stream:
    async for event in stream:
        if event.type == "content.delta":
            print(event.delta, flush=True, end="")
```

When the context manager is entered, a `ChatCompletionStream` / `AsyncChatCompletionStream` instance is returned which, like `.create(stream=True)` is an iterator in the sync client and an async iterator in the async client. The full list of events that are yielded by the iterator are outlined below.

When the context manager exits, the response will be closed, however the `stream` instance is still available outside the context manager.

### Chat Completions Events

These events allow you to track the progress of the chat completion generation, access partial results, and handle different aspects of the stream separately.

### ChunkEvent

Emitted for every chunk received from the API.

`chunk`: The raw `ChatCompletionChunk` object received from the API

`snapshot`: The current accumulated state of the chat completion

### ContentDeltaEvent

Emitted for every chunk containing new content.

`delta`: The new content string received in this chunk

`snapshot`: The accumulated content so far

`parsed`: The partially parsed content (if applicable)

### ContentDoneEvent

Emitted when the content generation is complete. May be fired multiple times if there are multiple choices.

`content`: The full generated content

`parsed`: The fully parsed content (if applicable)

### RefusalDeltaEvent

Emitted when a chunk contains part of a content refusal.

`delta`: The new refusal content string received in this chunk

`snapshot`: The accumulated refusal content string so far

### RefusalDoneEvent

Emitted when the refusal content is complete.

`refusal`: The full refusal content

### FunctionToolCallArgumentsDeltaEvent

Emitted when a chunk contains part of a function tool call's arguments.

`name`: The name of the function being called

`index`: The index of the tool call

`arguments`: The accumulated raw JSON string of arguments

`parsed_arguments`: The partially parsed arguments object

`arguments_delta`: The new JSON string fragment received in this chunk

### FunctionToolCallArgumentsDoneEvent

Emitted when a function tool call's arguments are complete.

`arguments`: The full raw JSON string of arguments

`parsed_arguments`: The fully parsed arguments object. If you used `openai.pydantic_function_tool()` this will be an instance of the given model.

### LogprobsContentDeltaEvent

Emitted when a chunk contains new content log probabilities.

`content`: A list of the new log probabilities received in this chunk

`snapshot`: A list of the accumulated log probabilities so far

### LogprobsContentDoneEvent

Emitted when all content log probabilities have been received.

`content`: The full list of token log probabilities for the content

### LogprobsRefusalDeltaEvent

Emitted when a chunk contains new refusal log probabilities.

`refusal`: A list of the new log probabilities received in this chunk

### LogprobsRefusalDoneEvent

Emitted when all refusal log probabilities have been received.

`refusal`: The full list of token log probabilities for the refusal

### Chat Completions stream methods

Returns the accumulated `ParsedChatCompletion` object

If you want to wait for the stream to complete, you can use the `.until_done()` method.

```py
async with client.chat.completions.stream(...) as stream:
    await stream.until_done()
    # stream is now finished
```

### Assistant Streaming API

The Assistants API shut down on August 26, 2026. Follow the Assistants migration guide to move from threads and runs to Responses and Conversations. The streaming example shows how to handle errors and incomplete responses before using the final result.

### Polling Helpers

Adding files to a vector store is asynchronous. The following methods poll until processing reaches a terminal state. Check the returned status and, for batches, the failed file count before using the vector store.

Use `poll_interval_ms` to set the interval between checks.

### Beta Agents session access programs

Use `session_cyber_access_program` to read the explicit selection. It returns `None` when the session uses the model default. The original response dictionary remains available when the server sends `access_programs`.

```python
from openai.lib.beta.agents import session_cyber_access_program

session = client.beta.agents.sessions.retrieve(SESSION_ID)
program = session_cyber_access_program(session)
```

### Beta Agents turn results

Both streamed session creation and the one-turn session helper can collect the final answer. Call `get_final_result()` directly, or enable `with_result_collection()` before iterating to display progress. Registered tool handlers run while either stream drains.

```python
with client.beta.agents.sessions.create(
    agent={"model": MODEL},
    environment={"type": "none"},
    input="Explain this policy.",
    stream=True,
) as stream:
    result = stream.get_final_result()

print(result.output_text)

with client.beta.agents.sessions.stream(
    result.session_id,
    input="Give me an example.",
    tool_handlers=handlers,
).with_result_collection() as stream:
    for event in stream:
        show_progress(event)
    followup = stream.get_final_result()

print(followup.output_text)
```

With `AsyncOpenAI`, await creation, use `async with` / `async for`, and await `get_final_result()`. The result exposes `output_text`, `turn`, final `messages`, `session_id`, and `turn_id`. Collection raises `AgentTurnResultError` when a complete successful answer cannot be established.

### Deferred typed Responses tools

Use `openai.pydantic_responses_function_tool()` for a flat Responses definition that retains Pydantic argument parsing in both `responses.parse()` and `responses.stream()`. Enable deferred loading alongside hosted tool search:

```python
tool = openai.pydantic_responses_function_tool(LookupItem, defer_loading=True)
response = client.responses.parse(
    model=MODEL,
    input="Find catalog item A123.",
    tools=[{"type": "tool_search"}, tool],
)
for item in response.output:
    if item.type == "function_call":
        arguments = item.parsed_arguments  # LookupItem
```

The existing `pydantic_function_tool()` remains available for Chat Completions and its Responses compatibility path. The API validates tool-search configuration.

### Typed beta Agents tools

Bind an annotated function or bound method once, then reuse its definition and local handler:

```py
from openai.lib.beta.agents import function_tool


@function_tool(name="lookup_item", description="Look up a catalog item.")
def lookup(item_id: str) -> dict[str, str]:
    return {"item_id": item_id, "name": "Notebook"}


with client.beta.agents.sessions.create(
    agent={"model": MODEL, "tools": [lookup.definition]},
    environment={"type": "none"},
    input="Find catalog item A123.",
    stream=True,
    tool_handlers={lookup.name: lookup},
) as stream:
    print(stream.get_final_result().output_text)
```

Callbacks run after their call event is yielded. They can be async with `AsyncOpenAI`. The same `tool_handlers` mapping works with `sessions.stream()` for follow-up turns; creation requires `stream=True`. Existing dictionary handlers still work.

### Observing local tool failures

Use `on_tool_error` to log or monitor failures in argument validation, handler execution, or output serialization. The callback receives an `AgentToolError` from `openai.lib.beta.agents`; its original exception stays local. The model still receives the generic tool failure, and the SDK does not log automatically. Exception messages and tracebacks may contain sensitive data; apply your application’s redaction policy before logging them.

`AsyncOpenAI` also accepts an async observer. Ordinary observer exceptions are ignored so the original tool failure can still be submitted; cancellation is not suppressed. Submission errors propagate normally without invoking this callback.

### Typed Agents output (beta)

Pass a Pydantic model (or a Pydantic v2 dataclass) to generate the Agents output schema and parse the completed answer. Schemas use the same normalization as Responses; the API validates which schema features it supports.

For a session already configured with that schema, use `sessions.stream(session_id, input="Update the report.", output_type=Report)`. This only selects the local parser; it does not change the session's schema. `output_parsed` exposes the first parsed final text part; every final text part is validated. `result.parse(Report)` parses an existing raw result. `AgentOutputParseError.result` retains the completed raw answer if validation fails. With `AsyncOpenAI`, await creation and the result getter, and use `async with`.

### Stage files and download a turn artifact

Local path/directory uploads are intended for static application-owned files and stable directories. They do not sandbox untrusted path selection or hostile local filesystem writers. With `AsyncOpenAI`, await preparation, staging, and artifact downloads.

## Responses

[Source · openai/openai-python](https://github.com/openai/openai-python/blob/main/examples/responses/README.md)

### Work with model responses

These examples show how to build beyond a single text prompt: receive an answer as it streams, turn it into a typed Python object, ask the model to call a function, or reconnect to work that continues in the background.

Start with `structured_outputs.py`. It asks the model to solve a simple equation and parses the explanation and answer into a Pydantic model. Then try `streaming.py` to see the same kind of answer arrive incrementally.

### Try it

Use Python 3.10 or later. From the SDK checkout root:

```sh
python -m pip install -e '.[realtime]' rich
cd examples/responses
python structured_outputs.py
python streaming.py
python websocket.py --show-tool-io
```

Set `OPENAI_API_KEY` in your shell first. The examples use GPT-6.2 Sol directly; there is no model environment variable to configure. Each run uses API credits.

If you copied this folder outside the SDK checkout, install `openai[realtime]&gt;=3.61.0` in place of the editable SDK (`-e.` or `-e '.[realtime]'`). Keep the other dependencies shown above and run the same scripts from the copied folder.

### Explore the examples

The query examples produce arguments for a sample function; they don't connect to a database. The multi-agent examples require beta access. Background mode requires response storage and is not compatible with Zero Data Retention.

### Check the results

`--live` chooses which groups to run against the real API. `core` checks text, math, structured output and background examples; `websocket` checks conversation continuation and tool results; `multi_agent` checks delegated output. These tests need your API key and use API credits. Omit `--live` to run only offline checks.

## Client side video understanding

[Source · openai/openai-python](https://github.com/openai/openai-python/blob/main/examples/responses/client_side_video_understanding/README.md)

### Ask questions about a local video

Use the Responses API to ask questions like “What’s on screen when the music starts?” With client-side `video_read`, the file and its path stay on your machine. Your app sends OpenAI the metadata, frames, and audio the model requests. Those requests can cover the entire clip.

For hosted decoding, upload the video with the Files API and use the file ID with `execution="server"`.

Use trusted files only. This example runs PyAV and FFmpeg in the same process as your API client. A malicious file could execute code. For user uploads, isolate all parsing, including metadata extraction, in a sandbox with CPU and memory limits, no network access, and no API credentials.

### Run the example

You'll need Python 3.10 or later and a project with access to `video_read`. Set `OPENAI_API_KEY` in your environment and run these commands from the root of the Python SDK repository.

### 2. Choose a clip

If you have a trusted `clip.mp4`, skip to step 3. Otherwise, use `ffmpeg` to generate a four-second sample.

```sh
ffmpeg -f lavfi -i "color=red:s=320x240:d=2:r=10" \
  -f lavfi -i "color=blue:s=320x240:d=2:r=10" \
  -f lavfi -i "sine=frequency=440:duration=4" \
  -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0" \
  -c:v libx264 -c:a aac clip.mp4
```

### 3. Ask a question

Replace `your-model-id` with a model that supports `video_read`. To override it for one run, pass `--model`.

```sh
export OPENAI_VIDEO_MODEL="your-model-id"
python -m examples.responses.client_side_video_understanding clip.mp4 \
  "What changes on screen? When? Does the sound change too?"
```

The command prints a safety warning to stderr and the answer to stdout.

Example output for the sample clip

The screen switches from red to blue at 0:02. The same tone plays for all four seconds.

One question can trigger multiple billable requests. The example has no request cap. Press Ctrl+C to stop it.

### Ask a question from Python

Use `ask_video` to handle the tool calls and return the answer as a string. This snippet uses the same file and environment variables.

```python
import os

from openai import OpenAI
from examples.responses.client_side_video_understanding import ask_video

with OpenAI() as client:
    answer = ask_video(
        client,
        "clip.mp4",
        "What's on screen at 0:01 and 0:03?",
        model=os.environ["OPENAI_VIDEO_MODEL"],
    )
    print(answer)
```

`ask_video` is part of this example. To reuse it, copy the `client_side_video_understanding` directory next to your code and import it with `from client_side_video_understanding import ask_video`.

### How client-side reads work

`ask_video` sends your question with an `input_video_reference`. It sets `execution="client"` on both the reference and the `video_read` tool. The model refers to the file by `video_id="clip"`. The helper rejects any other video ID.

The model can make two kinds of calls.

`video_metadata_call` asks for the duration, display dimensions, source frame rate, and whether the clip has audio.

`video_read_call` asks the media reader for timestamped JPEG frames, mono WAV audio, or both. The interval includes `start_seconds` and excludes `end_seconds`. The reader crops frames before resizing them.

The helper returns each result with the original `call_id`. If a read fails, it returns a diagnostic with `status="completed"` so the model can adjust its request.

The helper uses `store=False` and keeps the conversation in memory. Each follow-up resends earlier tool calls, media, and encrypted reasoning. To reduce data transfer and cost, ask about a specific time range.

### Troubleshooting

Missing `ResponseVideoReadCall` — Activate the virtual environment and reinstall the SDK from this checkout.

Model or tool unavailable — Check your model ID and project access to `video_read`. The CLI prints the HTTP status and request ID for API status errors.

Video won't open — Try an H.264 MP4 with a known duration and frame rate. You can ask visual questions about silent clips.

Read exceeds the media limit — Start a new question about a shorter interval or ask for fewer frames.

### Run the tests

The default SDK test suite skips this example. Run its tests separately with synthetic media and a mock API client. No API key is required.

```sh
python -m pip install pytest
python -m pytest examples/responses/client_side_video_understanding
```

## Responses · Resources

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/responses/responses.py`

**`Responses`**

Create and manage model responses.

**`Responses.with_raw_response`**

This property can be used as a prefix for any HTTP method call to return the raw response object instead of the parsed content.

**`Responses.with_streaming_response`**

An alternative to `.with_raw_response` that doesn't eagerly read the response body.

**`Responses.parse`**

Parse output with `parse_as` when supplied. Only `text_format` sets the request schema.

**`Responses.create`**

Creates a model response.

Provide text or image inputs to generate text or JSON outputs. Have the model call your own custom code or use built-in tools like web search or file search to use your own data as input for the model's response.

`access_programs` — Domain-specific access programs to use for this request.

`background` — Whether to run the model response in the background. Learn more.

`background_options` — Options for background execution on HTTP requests. The `2h` and `8h` completion windows require `background: true`, Standard processing, and `stream: false` or omitted.

`context_management` — Context management configuration for this request.

`conversation` — The conversation that this response belongs to. Items from this conversation are prepended to `input_items` for this response request. Input items and output items from this response are automatically added to this conversation after this response completes.

`image` — Request level image options.

`input` — Text, image, file, audio, or video inputs used to generate a response. You can include audio in user messages and in function and custom tool outputs. For each `input_audio` part, supply exactly one of `audio_url` (a base64 data URL) or `file_id` (an uploaded audio file). Remote audio URLs are not supported. For video, set the same `execution` on `video_read` and each new `input_video_reference`. Use `file_id` for server execution or `video_id` for client execution.

`instructions` — A system (or developer) message inserted into the model's context.

When using along with `previous_response_id`, the instructions from a previous response will not be carried over to the next response. This makes it simple to swap out system (or developer) messages in new responses.

`max_output_tokens` — An upper bound for the number of tokens that can be generated for a response, including visible output tokens and reasoning tokens.

`max_tool_calls` — The maximum number of total calls to built-in tools that can be processed in a response. This maximum number applies across all built-in tool calls, not per individual tool. Any further attempts to call a tool by the model will be ignored.

`metadata` — Set of 16 key-value pairs that can be attached to an object. This can be useful for storing additional information about the object in a structured format.

Keys are strings with a maximum length of 64 characters. Values are strings with a maximum length of 512 characters.

`model` — Model ID used to generate the response, like `gpt-6.3-astra`. OpenAI offers a wide range of models with different capabilities, performance characteristics, and price points. Refer to the model guide to browse and compare available models.

For Daybreak, use an explicit model ID approved for your project. Set `access_programs.cyber` to match your approved access.

`moderation` — Configuration for running moderation on the input and output of this response.

`parallel_tool_calls` — Whether to allow the model to run tool calls in parallel.

`previous_response_id` — The unique ID of the previous response to the model. Use this to create multi-turn conversations. Learn more about conversation state. Cannot be used in conjunction with `conversation`.

`prompt` — Reference to a prompt template and its variables.

This field is deprecated in favor of prompts in application code. OpenAI scheduled the shutdown of saved prompts for November 30, 2026.

`prompt_cache_key` — Used by OpenAI to cache responses for similar requests to optimize your cache hit rates. Replaces the `user` field. Learn more.

`prompt_cache_options` — Options for prompt caching. Supported for `gpt-5.6` and later models. By default, OpenAI automatically chooses one implicit cache breakpoint. You can add explicit breakpoints to content blocks with `prompt_cache_breakpoint`. Each request can write up to four breakpoints. For cache matching, OpenAI considers up to the latest 80 breakpoints in the conversation, without a content-block lookback limit. Set `mode` to `explicit` to disable the implicit breakpoint. The `ttl` defaults to `30m`. Supported lifetimes depend on the API. See the prompt caching guide for current details.

The retention policy for the prompt cache. Set to `24h` to enable extended prompt caching, which keeps cached prefixes active for longer, up to a maximum of 24 hours. Learn more. This field expresses a maximum retention policy, while `prompt_cache_options.ttl` expresses a minimum cache lifetime. The two fields are independent and do not interact. For `gpt-5.5`, `gpt-5.5-pro`, and future models, only `24h` is supported.

`reasoning` — Configuration options for reasoning models.

`safety_identifier` — A stable identifier used to help detect users of your application that may be violating OpenAI's usage policies. The IDs should be a string that uniquely identifies each user, with a maximum length of 128 characters. We recommend hashing their username or email address, in order to avoid sending us any identifying information. Learn more.

`service_tier` — Specifies the processing type used for serving the request.

When the `service_tier` parameter is set, the response body will include the `service_tier` value based on the processing mode actually used to serve the request. This response value may be different from the value set in the parameter.

`storage_routing` — Routing for customer-hosted PSP storage.

`store` — Whether to store the generated model response for later retrieval via API. Defaults to true when omitted. If set to true, response data will be stored for at least 30 days, subject to the data retention exceptions.

`stream` — If set to true, the model response data will be streamed to the client as it is generated using server-sent events. See the Streaming section below for more information.

`stream_options` — Options for streaming responses. Only set this when you set `stream: true`.

`temperature` — What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic. We generally recommend altering this or `top_p` but not both.

`tool_choice` — How the model should select which tool (or tools) to use when generating a response. See the `tools` parameter to see how to specify which tools the model can call.

`tools` — An array of tools the model may call while generating a response. You can specify which tool to use by setting the `tool_choice` parameter.

`top_logprobs` — An integer between 0 and 20 specifying the maximum number of most likely tokens to return at each token position, each with an associated log probability. In some cases, the number of returned tokens may be fewer than requested.

`top_p` — An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

We generally recommend altering this or `temperature` but not both.

`truncation` — The truncation strategy to use for the model response.

`user` — This field is being replaced by `safety_identifier` and `prompt_cache_key`. Use `prompt_cache_key` instead to maintain caching optimizations. A stable identifier for your end-users. Used to boost cache hit rates by better bucketing similar requests and to help OpenAI detect and prevent abuse. Learn more.

`extra_query` — Add additional query parameters to the request

`extra_body` — Add additional JSON properties to the request

`timeout` — Override the client-level default timeout for this request, in seconds

`Args` — generated using server-sent events. See the Streaming section below for more information.

**`Responses.retrieve`**

Retrieves a model response with the given ID.

`Args` — Response creation above for more information.

`include_obfuscation` — When true, stream obfuscation will be enabled. Stream obfuscation adds random characters to an `obfuscation` field on streaming delta events to normalize payload sizes as a mitigation to certain side-channel attacks. These obfuscation fields are included by default, but add a small amount of overhead to the data stream. You can set `include_obfuscation` to false to optimize for bandwidth if you trust the network links between your application and the OpenAI API.

`starting_after` — The sequence number of the event after which to start streaming.

`include` — Additional fields to include in the response. See the `include` parameter for Response creation above for more information.

**`Responses.cancel`**

Cancels a model response with the given ID.

Only responses created with the `background` parameter set to `true` can be cancelled. Learn more.

**`Responses.compact`**

Returns a compacted response object.

Learn when and how to compact long-running conversations in the conversation state guide. For ZDR-compatible compaction details, see Compaction (advanced).

`Args` — wide range of models with different capabilities, performance characteristics, and price points. Refer to the model guide to browse and compare available models.

For Daybreak, use an explicit model ID approved for your project.

`https` — recommended replacements. - "gpt-5.3-chat-latest", "gpt-5.2-chat-latest": Announced shutdown date: 2026-08-10. See for details and recommended replacements. - "gpt-5.1-codex", "gpt-5.1-chat-latest", "gpt-5-chat-latest", "gpt-4o-search-preview", "gpt-4o-mini-search-preview", "gpt-4o-search-preview-2025-03-11", "gpt-4o-mini-search-preview-2025-03-11", "o3-deep-research", "o3-deep-research-2025-06-26", "o4-mini-deep-research", "o4-mini-deep-research-2025-06-26", "computer-use-preview", "computer-use-preview-2025-03-11", "gpt-5-codex", "gpt-5.1-codex-max": Announced shutdown date: 2026-07-23. See

`https` — recommended replacements. - "gpt-5.1-mini": Not a supported model ID. Retained for SDK compatibility. - "gpt-5", "gpt-5-mini", "gpt-5-nano", "gpt-5-2025-08-07", "gpt-5-mini-2025-08-07", "gpt-5-nano-2025-08-07", "o3", "o3-2025-04-16", "o3-pro", "o3-pro-2025-06-10", "gpt-5-pro", "gpt-5-pro-2025-10-06": Announced shutdown date: 2026-12-11. See

`https` — recommended replacements. - "gpt-4.1", "gpt-4.1-mini", "gpt-4.1-2025-04-14", "gpt-4.1-mini-2025-04-14", "gpt-4o", "gpt-4o-2024-11-20", "gpt-4o-2024-08-06", "gpt-4o-mini", "gpt-4o-mini-2024-07-18": Announced shutdown date: 2027-01-14. See

`https` — recommended replacements. - "gpt-4.1-nano", "gpt-4.1-nano-2025-04-14", "o4-mini", "o4-mini-2025-04-16", "o3-mini", "o3-mini-2025-01-31", "o1", "o1-2024-12-17", "gpt-4o-2024-05-13", "gpt-4-turbo", "gpt-4-turbo-2024-04-09", "gpt-4-1106-preview", "gpt-4", "gpt-4-0613", "gpt-3.5-turbo", "gpt-3.5-turbo-0125", "o1-pro", "o1-pro-2025-03-19": Announced shutdown date: 2026-10-23. See

`https` — recommended replacements. - "o1-preview", "o1-preview-2024-09-12": Announced shutdown date: 2025-07-28. See for details and recommended replacements. - "o1-mini", "o1-mini-2024-09-12": Announced shutdown date: 2025-10-27. See

`https` — recommended replacements. - "gpt-audio-mini", "gpt-audio-mini-2025-12-15": Announced shutdown date: 2027-01-20. See for details and recommended replacements. - "gpt-4o-audio-preview", "gpt-4o-audio-preview-2024-12-17", "gpt-4o-audio-preview-2025-06-03", "gpt-4o-mini-audio-preview", "gpt-4o-mini-audio-preview-2024-12-17": Announced shutdown date: 2026-05-07. See for details and recommended replacements. - "gpt-4o-audio-preview-2024-10-01": Announced shutdown date: 2025-10-10. See

`https` — recommended replacements. - "chatgpt-4o-latest": Announced shutdown date: 2026-02-17. See

`https` — recommended replacements. - "codex-mini-latest": Announced shutdown date: 2026-02-12. See

`https` — recommended replacements. - "gpt-4-0125-preview", "gpt-4-turbo-preview", "gpt-4-0314": Announced shutdown

`date` — 2026-03-26. See for details and recommended replacements. - "gpt-4-vision-preview": Announced shutdown date: 2024-12-06. See

`https` — recommended replacements. - "gpt-4-32k", "gpt-4-32k-0314", "gpt-4-32k-0613": Announced shutdown date: 2025-06-06. See for details and recommended replacements. - "gpt-3.5-turbo-16k", "gpt-3.5-turbo-0301", "gpt-3.5-turbo-0613", "gpt-3.5-turbo-16k-0613": Announced shutdown date: 2024-09-13. See

`https` — recommended replacements. - "gpt-3.5-turbo-1106": Announced shutdown date: 2026-09-28. See

`https` — recommended replacements. - "gpt-daybreak-blue-latest", "gpt-daybreak-red-latest": This alias retired on December 14, 2026 for organizations with an approved exception. Use an explicit model ID approved for your project. For response creation requests, choose an `access_programs.cyber` value compatible with the model and your access. See

`instructions` — A system (or developer) message inserted into the model's context. When used along with `previous_response_id`, the instructions from a previous response will not be carried over to the next response. This makes it simple to swap out system (or developer) messages in new responses.

`prompt_cache_key` — A key to use when reading from or writing to the prompt cache.

`prompt_cache_retention` — How long to retain a prompt cache entry created by this request.

`reasoning` — Configuration options for reasoning behavior.

`safety_identifier` — A stable identifier used for safety monitoring and abuse detection.

`tools` — A list of tools that the model may call while generating the response.

**`Responses.connect`**

Connect to a persistent Responses API WebSocket.

Send `response.create` events to create responses and `response.steer` events to queue user input containing text, images, or files for a continuation. Receive response stream events and steering acceptance, pending, or failure events over the socket.

## Embeddings

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/embeddings.py`

Get a vector representation of a given input that can be easily consumed by machine learning models and algorithms.

**`Embeddings.create`**

Creates an embedding vector representing the input text.

`Args` — inputs in a single request, pass an array of strings or array of token arrays. The input must not exceed the max input tokens for the model (8192 tokens for all embedding models), cannot be an empty string, and any array must be 2048 dimensions or less. Example Python code for counting tokens. In addition to the per-input token limit, all embedding models enforce a maximum of 300,000 tokens summed across all inputs in a single request.

`model` — Use `text-embedding-3-small` for general use or `text-embedding-3-large` for higher-quality retrieval. When changing embedding models, re-embed the corpus and queries with the same model. See the embeddings guide.

`dimensions` — The number of dimensions the resulting output embeddings should have. Only supported in `text-embedding-3` and later models.

`encoding_format` — The format to return the embeddings in. Can be either `float` or `base64`.

`user` — A unique identifier representing your end-user, which can help OpenAI to monitor and detect abuse. Learn more.

## Files

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/files.py`

Files are used to upload documents that can be used with features like Assistants and Fine-tuning.

**`Files.create`**

Upload a file that can be used across various endpoints.

Individual files can be up to 512 MB, and each project can store up to 2.5 TB of files in total. There is no organization-wide storage limit. Uploads to this endpoint are rate-limited to 1,000 requests per minute per authenticated user.

Please contact us if you need to increase these storage limits.

`file` — The File object (not file name) to be uploaded.

`purpose` — - `assistants`: Used in the Assistants API - `batch`: Used in the Batch API - `fine-tune`: Used for fine-tuning - `vision`: Images used for vision fine-tuning - `user_data`: Flexible file type for any purpose - `evals`: Used for eval data sets

`expires_after` — The expiration policy for a file. By default, files with `purpose=batch` expire after 30 days and all other files are persisted until they are manually deleted.

**`Files.retrieve`**

Returns information about a specific file.

**`Files.list`**

Returns a list of files.

`after` — A cursor for use in pagination.

`limit` — A limit on the number of objects to be returned. Limit can range between 1 and 10,000, and the default is 10,000.

`order` — Sort order by the `created_at` timestamp of the objects. `asc` for ascending order and `desc` for descending order.

`purpose` — Only return files with the given purpose.

**`Files.content`**

Returns a response containing the contents of the specified file.

**`Files.wait_for_processing`**

Waits for the given file to be processed, default timeout is 30 mins.

## Batches

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/batches.py`

Create large batches of API requests to run asynchronously.

**`Batches.create`**

Creates and executes a batch from an uploaded file of requests

`endpoint` — The endpoint to be used for all requests in the batch. Currently `/v1/responses`, `/v1/chat/completions`, `/v1/embeddings`, `/v1/completions`, `/v1/moderations`, `/v1/images/generations`, and `/v1/images/edits` are supported. Note that `/v1/embeddings` batches are also restricted to a maximum of 50,000 embedding inputs across all requests in the batch.

`input_file_id` — The ID of an uploaded file that contains requests for the new batch.

Your input file must be formatted as a JSONL file, and must be uploaded with the purpose `batch`. The file can contain up to 50,000 requests, and can be up to 200 MB in size.

`output_expires_after` — The expiration policy for the output and/or error file that are generated for a batch.

**`Batches.list`**

List your organization's batches.

`limit` — A limit on the number of objects to be returned. Limit can range between 1 and 100, and the default is 20.

**`Batches.cancel`**

Cancels an in-progress batch.

The batch will be in status `cancelling` for up to 10 minutes, before changing to `cancelled`, where it will have partial results (if any) available in the output file.

## Completions

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/chat/completions/completions.py`

Given a list of messages comprising a conversation, the model will return a response.

**`Completions.parse`**

Wrapper over the `client.chat.completions.create()` method that provides richer integrations with Python specific types & returns a `ParsedChatCompletion` object, which is a subclass of the standard `ChatCompletion` class.

You can pass a pydantic model to this method and it will automatically convert the model into a JSON schema, send it to the API and parse the response content back into the given model.

This method will also automatically parse `function` tool calls if: - You use the `openai.pydantic_function_tool()` helper method - You mark your tool schema with `"strict": True`

**`Completions.stream`**

Wrapper over the `client.chat.completions.create(stream=True)` method that provides a more granular event API and automatic accumulation of each delta.

This also supports all of the parsing utilities that `.parse()` does.

When the context manager is entered, a `ChatCompletionStream` instance is returned which, like `.create(stream=True)` is an iterator. The full list of events that are yielded by the iterator are outlined in these docs.

**`Completions.create`**

Starting a new project? We recommend trying Responses to take advantage of the latest OpenAI platform features. Compare Chat Completions with Responses.

Creates a model response for the given chat conversation. Learn more in the text generation, vision, and audio guides.

Parameter support can differ depending on the model used to generate the response, particularly for newer reasoning models. Parameters that are only supported for reasoning models are noted below. For the current state of unsupported parameters in reasoning models, refer to the reasoning guide.

Returns a chat completion object, or a streamed sequence of chat completion chunk objects if the request is streamed.

`Args` — model you use, different message types (modalities) are supported, like text, images, and audio.

For audio input or output, use `gpt-audio-1.5` with Chat Completions.

`https` — recommended replacements. - "gpt-5.3-chat-latest", "gpt-5.2-chat-latest": Announced shutdown date: 2026-08-10. See for details and recommended replacements. - "gpt-5.1-codex", "gpt-5.1-chat-latest", "gpt-5-chat-latest", "gpt-4o-search-preview", "gpt-4o-mini-search-preview", "gpt-4o-search-preview-2025-03-11", "gpt-4o-mini-search-preview-2025-03-11": Announced shutdown date: 2026-07-23. See

`https` — recommended replacements. - "gpt-5.1-mini": Not a supported model ID. Retained for SDK compatibility. - "gpt-5", "gpt-5-mini", "gpt-5-nano", "gpt-5-2025-08-07", "gpt-5-mini-2025-08-07", "gpt-5-nano-2025-08-07", "o3", "o3-2025-04-16": Announced shutdown date: 2026-12-11. See

`https` — recommended replacements. - "gpt-4.1-nano", "gpt-4.1-nano-2025-04-14", "o4-mini", "o4-mini-2025-04-16", "o3-mini", "o3-mini-2025-01-31", "o1", "o1-2024-12-17", "gpt-4o-2024-05-13", "gpt-4-turbo", "gpt-4-turbo-2024-04-09", "gpt-4-1106-preview", "gpt-4", "gpt-4-0613", "gpt-3.5-turbo", "gpt-3.5-turbo-0125": Announced shutdown date: 2026-10-23. See for details and recommended replacements. - "o1-preview", "o1-preview-2024-09-12": Announced shutdown date: 2025-07-28. See for details and recommended replacements. - "o1-mini", "o1-mini-2024-09-12": Announced shutdown date: 2025-10-27. See

`audio` — Parameters for audio output. Required when audio output is requested with `modalities: ["audio"]`. Learn more.

`frequency_penalty` — Number between -2.0 and 2.0. Positive values penalize new tokens based on their existing frequency in the text so far, decreasing the model's likelihood to repeat the same line verbatim.

`function_call` — Deprecated in favor of `tool_choice`.

Controls which (if any) function is called by the model.

`none` means the model will not call a function and instead generates a message.

`auto` means the model can pick between generating a message or calling a function.

Specifying a particular function via `{"name": "my_function"}` forces the model to call that function.

`none` is the default when no functions are present. `auto` is the default if functions are present.

`functions` — Deprecated in favor of `tools`.

`logit_bias` — Modify the likelihood of specified tokens appearing in the completion.

Accepts a JSON object that maps tokens (specified by their token ID in the tokenizer) to an associated bias value from -100 to 100. Mathematically, the bias is added to the logits generated by the model prior to sampling. The exact effect will vary per model, but values between -1 and 1 should decrease or increase likelihood of selection; values like -100 or 100 should result in a ban or exclusive selection of the relevant token.

`logprobs` — Whether to return log probabilities of the output tokens or not. If true, returns the log probabilities of each output token returned in the `content` of `message`.

`max_completion_tokens` — An upper bound for the number of tokens that can be generated for a completion, including visible output tokens and reasoning tokens.

`max_tokens` — The maximum number of tokens that can be generated in the chat completion. This value can be used to control costs for text generated via API.

This value is now deprecated in favor of `max_completion_tokens`, and is not compatible with o-series models.

`moderation` — Configuration for running moderation on the request input and generated output.

`n` — How many chat completion choices to generate for each input message. Omit `n` to generate one choice. Newer models reject an explicit `n`, even `n=1`. When requesting multiple choices, you are billed for generated tokens across all choices.

`parallel_tool_calls` — Whether to enable parallel function calling during tool use.

`prediction` — Configuration for a Predicted Output, which can greatly improve response times when large parts of the model response are known ahead of time. This is most common when you are regenerating a file with only minor changes to most of the content.

`presence_penalty` — Number between -2.0 and 2.0. Positive values penalize new tokens based on whether they appear in the text so far, increasing the model's likelihood to talk about new topics.

`reasoning_effort` — Constrains effort on reasoning for reasoning models. Currently supported values are `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, and `max`. Reducing reasoning effort can result in faster responses and fewer tokens used on reasoning in a response. Not all reasoning models support every value. See the reasoning guide for model-specific support.

`response_format` — An object specifying the format that the model must output.

Setting to `{ "type": "json_object" }` enables the older JSON mode, which ensures the message the model generates is valid JSON. Using `json_schema` is preferred for models that support it.

`seed` — This feature is in Beta. If specified, our system will make a best effort to sample deterministically, such that repeated requests with the same `seed` and parameters should return the same result. Determinism is not guaranteed, and you should refer to the `system_fingerprint` response parameter to monitor changes in the backend.

`stop` — Omit `stop` for models that do not support stop sequences, including `gpt-6.3-astra` and `gpt-6-luna`.

Up to 4 sequences where the API will stop generating further tokens. The returned text will not contain the stop sequence.

`store` — Whether to store this chat completion for later retrieval, model distillation, or evals.

If you omit `store`, the API uses your project's API call logging setting. New organizations start with Enabled per call, so omitting `store` has the same effect as setting it to `false`. If logging is enabled by default for your project, omitting `store` has the same effect as setting it to `true`. Set `store` to `false` to opt out for this request.

Supports text and image inputs. Note: image inputs over 8MB will be dropped.

`stream` — If set to true, the model response data will be streamed to the client as it is generated using server-sent events. See the Streaming section below for more information, along with the streaming responses guide

`stream_options` — Options for streaming response. Only set this when you set `stream: true`.

`none` is the default when no tools are present. `auto` is the default if tools are present.

`tools` — A list of tools the model may call. You can provide either custom tools or function tools.

`top_logprobs` — An integer between 0 and 20 specifying the maximum number of most likely tokens to return at each token position, each with an associated log probability. In some cases, the number of returned tokens may be fewer than requested. `logprobs` must be set to `true` if this parameter is used.

`verbosity` — Constrains the verbosity of the model's response. Lower values will result in more concise responses, while higher values will result in more verbose responses. Currently supported values are `low`, `medium`, and `high`. The default is `medium`.

`web_search_options` — This tool searches the web for relevant results to use in a response. Learn more about the web search tool.

**`Completions.retrieve`**

Get a chat completion stored with `store: true` or by default through your project's API call logging setting.

**`Completions.update`**

Update the `metadata` field of a stored chat completion.

This is the only field you can modify.

`Args` — for storing additional information about the object in a structured format.

**`Completions.list`**

List chat completions stored with `store: true` or by default through your project's API call logging setting.

`after` — Identifier for the last chat completion from the previous pagination request.

`limit` — Number of Chat Completions to retrieve.

`model` — The model used to generate the Chat Completions.

`order` — Sort order for Chat Completions by timestamp. Use `asc` for ascending order or `desc` for descending order. Defaults to `asc`.

## Vector stores

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/vector_stores/vector_stores.py`

**`VectorStores.create`**

Create a vector store.

`Args` — strategy. Only applicable if `file_ids` is non-empty.

`description` — A description for the vector store. Can be used to describe the vector store's purpose.

`expires_after` — The expiration policy for a vector store.

`file_ids` — A list of File IDs that the vector store should use. Useful for tools like `file_search` that can access files.

`name` — The name of the vector store.

**`VectorStores.retrieve`**

Retrieves a vector store.

**`VectorStores.update`**

Modifies a vector store.

**`VectorStores.list`**

Returns a list of vector stores.

**`VectorStores.search`**

Search a vector store for relevant chunks based on a query and file attributes filter.

`query` — A query string for a search

`filters` — A filter to apply based on file attributes.

`max_num_results` — The maximum number of results to return. This number should be between 1 and 50 inclusive.

`ranking_options` — Ranking options for search.

`rewrite_query` — Whether to rewrite the natural language query for vector search.

## Transcriptions

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/audio/transcriptions.py`

Turn audio into text or text into audio.

**`Transcriptions.create`**

Transcribes audio into the input language.

Use `gpt-transcribe` for files. The legacy models used for diarization and timestamp examples are scheduled to shut down on February 26, 2027. These formats require the indicated legacy models.

Returns a transcription object in `json`, `diarized_json`, or `verbose_json` format, plain text in `text`, `srt`, or `vtt` format, or a stream of transcript events. Supported formats depend on the model.

`Args` — flac, mp3, mp4, mpeg, mpga, m4a, ogg, wav, or webm. The request must include enough format metadata for the file to be identified. We recommend an extension-bearing filename and an appropriate content type.

`model` — Use `gpt-transcribe` for file transcription. For speaker labels, `gpt-4o-transcribe-diarize` requires `diarized_json`. For word or segment timestamps, `whisper-1` requires `verbose_json`. Both legacy models are scheduled to shut down on February 26, 2027.

`chunking_strategy` — Controls how the audio is cut into chunks. When set to `"auto"`, the server first normalizes loudness and then uses voice activity detection (VAD) to choose boundaries. `server_vad` object can be provided to tweak VAD detection parameters manually. If unset, the audio is transcribed as a single block. Required when using `gpt-4o-transcribe-diarize` for inputs longer than 30 seconds.

`include` — Include `logprobs` to return token log probabilities with `response_format=json`. Supported by `gpt-transcribe` and the legacy `gpt-4o-transcribe` and `gpt-4o-mini-transcribe` models, including `gpt-4o-mini-transcribe-2025-12-15`. Diarization does not support this option.

`keywords` — Words or phrases to guide transcription of the input audio. Supported by `gpt-transcribe`.

`known_speaker_names` — Optional list of speaker names that correspond to the audio samples provided in `known_speaker_references[]`. Each entry should be a short identifier (for example `customer` or `agent`). Up to 4 speakers are supported.

`known_speaker_references` — Optional list of audio samples (as data URLs) that contain known speaker references matching `known_speaker_names[]`. Each sample must be between 2 and 10 seconds, and can use any of the same input audio formats supported by `file`.

`language` — The language of the input audio in ISO-639-1 format for models that accept a single language hint. For `gpt-transcribe`, use `languages` instead. Do not send both fields.

`languages` — Possible languages of the input audio, in ISO-639-1 format. Supported by `gpt-transcribe`.

`prompt` — An optional text to guide the model's style or continue a previous audio segment. The prompt should match the audio language. This field is not supported when using `gpt-4o-transcribe-diarize`.

`response_format` — Use `json` with `gpt-transcribe`. This model does not support `verbose_json` or `diarized_json`. Legacy `whisper-1` also supports `text`, `srt`, `verbose_json` and `vtt`. The legacy `gpt-4o-transcribe` and `gpt-4o-mini-transcribe` models support `json`. For `gpt-4o-transcribe-diarize`, use `json`, `text`, or `diarized_json`. Only `diarized_json` returns speaker annotations.

`stream` — If set to true, the model response data will be streamed to the client as it is generated using server-sent events. See the Streaming section of the Speech-to-Text guide for more information.

`Note` — Streaming is not supported for the `whisper-1` model and will be ignored.

`temperature` — The sampling temperature, between 0 and 1. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic. If set to 0, the model will use log probability to automatically increase the temperature until certain thresholds are hit.

`timestamp_granularities` — The timestamp granularities to populate for this transcription. `response_format` must be set `verbose_json` to use timestamp granularities. Either or both of these options are supported: `word`, or `segment`. Note: There is no additional latency for segment timestamps, but generating word timestamps incurs additional latency. This option is not available for `gpt-4o-transcribe-diarize`.

## Images

[Source · openai 3.76.1](https://pypi.org/project/openai/3.76.1/)

Module file · `openai/resources/images.py`

Given a prompt and/or an input image, the model will generate a new image.

**`Images.create_variation`**

Image variations retired on May 12, 2026.

Requests return HTTP 410. Use image edits with `gpt-image-2.6-flare`, a source image and a prompt describing the variation. Decode `data[0].b64_json` to save the image. The schemas below describe the historical contract.

`Args` — less than 4MB, and square.

`model` — The legacy model used by the retired image variations endpoint. This endpoint no longer accepts requests.

`https` — recommended replacements. - "gpt-image-2", "gpt-image-2-2026-04-21": Announced shutdown date: 2027-02-10. See for details and recommended replacements. - "gpt-image-1": GPT Image 1 was shut down on October 23, 2026. Use gpt-image-2.6-sunburst or gpt-image-2.6-flare instead. - "dall-e-2", "dall-e-3": This model was retired on May 12, 2026. Use a GPT image model instead.

`n` — The number of images to generate. Must be between 1 and 10.

`response_format` — The format in which the generated images are returned. Must be one of `url` or `b64_json`. URLs are only valid for 60 minutes after the image has been generated.

`size` — The size of the generated images. Must be one of `256x256`, `512x512`, or `1024x1024`.

**`Images.edit`**

Creates an edited or extended image given one or more source images and a prompt.

This endpoint supports GPT Image models.

`Args` — characters for the GPT image models.

`background` — Allows to set transparency for the background of the generated image(s). Must be one of `transparent`, `opaque`, or `auto` (default value). When `auto` is used, the model will automatically determine the best background for the image.

`gpt-image-2.5-sunburst` and `gpt-image-2.5-flare`, including their `2026-09-08` snapshots, support `opaque` and `transparent` backgrounds. Transparent backgrounds are available for supported GPT Image models. For `gpt-image-2` and `gpt-image-2-2026-04-21`, this support is in preview. When using `transparent`, set the output format to `png` or `webp`.

`complexity` — Computation spent planning the image, independently of rendering quality. Uses the image model's configured default when omitted. For SVG output, controls the reference image, independently of the SVG author's reasoning.

`encrypted_edit_state` — To help preserve details, send the latest image and its edit state unchanged. Put that image first.

`frame_count` — Number of frames for GIF output. Accepts integers from 2 through 16. Defaults to 9 when omitted. Only supported with output_format=gif. The requested size must satisfy the selected model's GIF size limits. GIF output does not support streaming, partial images, masks, or custom output compression. Requires access to the GIF preview for the selected model.

`frame_duration_ms` — Requested delay per GIF frame, in milliseconds. Defaults to 200 when omitted. GIF output rounds to the nearest 10 ms and caps the encoded delay at 655,350 ms per frame. Only supported with output_format=gif.

`image` — Supply up to 16 input images. Each must be a PNG, WebP, or JPEG file smaller than 50 MB.

`images` — The images to edit. This field is required unless you continue a stored edit with `previous_request_id`. For a standard edit, you can provide up to 16 images as URLs, base64 data URLs, or file IDs.

`input_fidelity` — Legacy control for matching the style and features of input images. Omit this parameter for GPT Image 2 and later.

`markup` — A transparent PNG overlaid on the first image to guide the edit. Must match that image's dimensions after orientation and contain transparent pixels. Supported by GPT Image 2.5 and 2.6. Cannot be combined with `mask`.

`mask` — An additional image whose fully transparent areas (e.g. where alpha is zero) indicate where `image` should be edited. If there are multiple images provided, the mask will be applied on the first image. Must be a valid PNG file, less than 4MB, and have the same dimensions as `image`.

`model` — Use `gpt-image-2.6-flare` for quick iterations or `gpt-image-2.6-sunburst` for fine detail. Specify the model explicitly.

`moderation` — Controls content filtering for GPT Image edits. Use `auto` for standard filtering or `low` for less restrictive filtering.

`output_compression` — The compression level (0-100%) for the generated images. This parameter is only supported for the GPT image models with the `webp` or `jpeg` output formats, and defaults to 100.

`output_format` — The format in which the generated images are returned. This parameter is only supported for the GPT image models. The default value is `png`. SVG output requires a supported image model and project access.

`partial_images` — The number of partial images to generate. This parameter is used for streaming responses that return partial images. Value must be between 0 and 3. When set to 0, the response will be a single image sent in one streaming event.

Note that the final image may be sent before the full number of partial images are generated if the full image is generated more quickly.

`previous_request_id` — To continue a stored edit in the same project, use the value of its `x-request-id` response header. Send a new `prompt` in a JSON request. Omit `images` to reuse the stored images. Your organization must have access to stored edits. If Zero Data Retention (ZDR) applies to your organization or project, the API ignores `previous_request_id` and requires `images`.

`quality` — Output quality defaults to `auto`. Choose `low`, `medium`, or `high`. GPT Image 2.6 and 2.5 Sunburst and Flare also support `xhigh` and `max`.

`response_format` — Legacy response format parameter for retired image models. Unsupported for GPT image models, which always return base64-encoded images.

`safety_identifier` — A stable identifier for an end user in your organization, used for safety monitoring and abuse detection. Hash a username or email address to avoid sending identifying information. A non-empty value takes precedence over the deprecated `user` parameter. If omitted, null, or empty, the API uses `user` when available. Learn more.

`size` — Use `auto` (default) or a standard size such as `1024x1024`, `1536x1024` or `1024x1536`. Sunburst and Flare also support custom `WIDTHxHEIGHT` sizes such as `1536x864`. The deprecated `gpt-image-2` and `gpt-image-2-2026-04-21` models support custom sizes until their scheduled shutdown on February 10, 2027. Both edges must be multiples of 16 and at most 3840 pixels. The aspect ratio must be between 1:3 and 3:1, with 655,360 to 8,294,400 pixels in total. For GPT Image 2.5, resolutions above `2560x1440` are experimental.

`store` — Set `store` to `true` to save this JSON edit for use with `previous_request_id`.

When stored edits are enabled, the API saves eligible first edits on `gpt-image-2.6-sunburst` and edits with `previous_request_id` by default. Set `store` to `false` to skip saving this edit. Request IDs in a sequence expire 30 days after the first saved edit.

If Zero Data Retention (ZDR) applies to your organization or project, the API ignores `store` and does not save the edit.

`stream` — Edit the image in streaming mode. Defaults to `false`. See the Image generation guide for more information.

`svg` — Selects the author model and reasoning effort for `output_format=svg`. Supply `svg.model` when SVG model selection is enabled. Otherwise, omit this object. SVG output requires `n=1` and cannot use streaming, partial images, or output compression. Use multipart fields such as `svg[model]`.

`user` — Deprecated: use `safety_identifier` instead. This parameter remains accepted for backward compatibility and is used when `safety_identifier` is omitted, null, or empty. Learn more.

**`Images.generate`**

Creates an image given a prompt using a GPT Image model. Learn more.

`moderation` — Control the content-moderation level for images generated by the GPT image models. Must be either `low` for less restrictive filtering or `auto` (default value).

`output_format` — The format in which the generated images are returned. This parameter is only supported for the GPT image models.

`stream` — Generate the image in streaming mode. Defaults to `false`. See the Image generation guide for more information. This parameter is only supported for the GPT image models.

`style` — Legacy style parameter for retired image models. Unsupported for GPT image models; describe the desired style in the prompt instead.

`svg` — Selects the model and reasoning effort used to author SVG output. Requires output_format=svg and access to SVG model selection. When model selection is enabled, supply svg.model. When model selection is disabled, omit this object. The top-level model selects the image model that creates the reference image. SVG generation requires n=1 and does not support streaming, partial images, prompt_rewriter, or output_compression.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- openai/openai-python contributors — Apache 2.0
- openai 3.76.1 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
