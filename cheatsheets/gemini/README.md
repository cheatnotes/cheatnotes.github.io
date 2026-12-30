# Google Gemini API Cheat Sheet

Generate a JSON task list, validate fields and handle empty Gemini responses with the Google Gen AI SDK.

Extract action items from meeting notes. Test the response contract with local examples first. Only live.py contacts Google. Set GEMINI_API_KEY and GEMINI_MODEL in your environment for that optional step. Use a model that supports JSON responses. API usage may incur charges.

## Google Gemini API commands

Use the Google Gen AI SDK from Bash. Set GEMINI_API_KEY and GEMINI_MODEL using a private environment. Keep RUN_LIVE unset for offline testing. Live requests can transmit prompts and consume quota.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://ai.google.dev/gemini-api/docs/quickstart) · 30 commands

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
python -m pip show google-genai
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'from google.genai import types as T; print("Import OK")'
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

**Change** · Check syntax before running the generate.py example. This does not execute application logic.

```bash
python -m py_compile generate.py
```

**Change** · Generate text with an explicit opt-in. Offline mode prints the configured token limit. Live output depends on the selected model.

```bash
python generate.py
```

**Change** · Check syntax before running the schema.py example. This does not execute application logic.

```bash
python -m py_compile schema.py
```

**Change** · Define a structured response. The sample validates as a city with a two-letter country code.

```bash
python schema.py
```

**Change** · Check syntax before running the parts.py example. This does not execute application logic.

```bash
python -m py_compile parts.py
```

**Change** · Read a multipart response. Both fragments become one sentence.

```bash
python parts.py
```

### Request configuration

**Check** · Inspect only supplied generation fields before issuing a request.

```bash
python -c 'from google.genai import types as T; print(T.GenerateContentConfig(temperature=0.2).model_dump(exclude_none=True))'
```

**Check** · Check an explicit output budget. Model-specific restrictions still apply.

```bash
python -c 'from google.genai import types as T; print(T.GenerateContentConfig(max_output_tokens=512).max_output_tokens)'
```

**Check** · Build a typed text fragment instead of concatenating raw JSON.

```bash
python -c 'from google.genai import types as T; print(T.Part.from_text(text="Review this").model_dump(exclude_none=True))'
```

**Check** · Verify the user role on a constructed message.

```bash
python -c 'from google.genai import types as T; print(T.Content(role="user",parts=[T.Part.from_text(text="Hi")]).role)'
```

**Check** · Check JSON mode before adding a schema.

```bash
python -c 'from google.genai import types as T; print(T.GenerateContentConfig(response_mime_type="application/json").response_mime_type)'
```

**Check** · Review the SDK timeout value in milliseconds.

```bash
python -c 'from google.genai import types as T; print(T.HttpOptions(timeout=30000).timeout)'
```

**Check** · Confirm that only one candidate is being requested.

```bash
python -c 'from google.genai import types as T; print(T.GenerateContentConfig(candidate_count=1).candidate_count)'
```

**Check** · Identify the normal completion enum used by response handlers.

```bash
python -c 'from google.genai import types as T; print(T.FinishReason.STOP.value)'
```

### Authentication and live calls

**Check** · Check presence without displaying the credential. This does not verify access.

```bash
test -n "$GEMINI_API_KEY" && echo "Key is set"
```

**Check** · Avoid submitting a request with an empty model name.

```bash
test -n "$GEMINI_MODEL" && echo "Model is set"
```

**Change** · List accessible model names to help select a supported model.

```bash
python -c 'from google import genai; import os; c=genai.Client(api_key=os.environ["GEMINI_API_KEY"]); print([m.name for m in c.models.list()][:10])'
```

**Change** · Send a short test input for token counting before estimating a larger request.

```bash
python -c 'from google import genai; import os; c=genai.Client(api_key=os.environ["GEMINI_API_KEY"]); print(c.models.count_tokens(model=os.environ["GEMINI_MODEL"],contents="Test").total_tokens)'
```

**Change** · Opt in to a real generation using the bounded example and your selected model.

```bash
RUN_LIVE=1 python generate.py
```

**Change** · Remove session variables from the current shell. This does not revoke credentials.

```bash
unset GEMINI_API_KEY GEMINI_MODEL
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install google-genai==3.12.0 pydantic==2.14.4
```

### 1. Generate text with an explicit opt-in

Construct the SDK configuration locally. For a real call, supply GEMINI_API_KEY and GEMINI_MODEL privately and set RUN_LIVE=1. Live inference can incur costs. Check for an empty response before processing text.

Save as generate.py and run python generate.py.

```python
import os
from google import genai
from google.genai import types

config = types.GenerateContentConfig(max_output_tokens=512)
if os.getenv("RUN_LIVE") == "1":
    with genai.Client(api_key=os.environ["GEMINI_API_KEY"]) as client:
        response = client.models.generate_content(
            model=os.environ["GEMINI_MODEL"],
            contents="Give one example of renewable energy.",
            config=config)
        if not response.text:
            raise RuntimeError("Inspect the finish reason and safety metadata")
        print(response.text)
else:
    print(config.max_output_tokens)
```

> **Expected result** · Offline mode prints the configured token limit. Live output depends on the selected model.

### 2. Define a structured response

Use a Pydantic model for both the response schema and local validation. Pass the resulting config to a compatible model. Keep fixtures in your test suite to verify constraints without an API call.

Save as schema.py and run python schema.py.

```python
from google.genai import types
from pydantic import BaseModel, Field

class City(BaseModel):
    name: str
    country: str = Field(pattern="^[A-Z]{2}$")

cfg = types.GenerateContentConfig(
    response_mime_type="application/json", response_schema=City)
item = City.model_validate_json('{"name":"Lahore","country":"PK"}')
print(cfg.response_mime_type, item.model_dump())
```

> **Expected result** · The sample validates as a city with a two-letter country code.

### 3. Read a multipart response

Create an SDK response fixture containing two text parts. Filter empty parts so a nontext payload does not cause a concatenation failure.

Save as parts.py and run python parts.py.

```python
from google.genai import types

parts = [types.Part.from_text(text=t) for t in ["Solar ", "power."]]
content = types.Content(role="model", parts=parts)
reply = types.GenerateContentResponse(candidates=[types.Candidate(content=content)])
text = "".join(p.text for p in reply.candidates[0].content.parts if p.text)
assert text == "Solar power."
print(text)
```

> **Expected result** · Both fragments become one sentence.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `genai.Client` | Create a Gemini client |
| `generate_content` | Submit a prompt |
| `response_mime_type` | Request a JSON response |
| `response.text` | Read generated text |
| `usage_metadata` | Inspect token counts |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
google-genai>=1.30,<2
```

## Worked example

### `tasks.py`

```python
import json

def parse(text):
    if not text:
        raise ValueError("No output text")
    data = json.loads(text)
    if not isinstance(data, list):
        raise ValueError("Expected a list")
    for item in data:
        if not isinstance(item, dict) or set(item) != {"owner", "task"}:
            raise ValueError("Unexpected task fields")
        for value in item.values():
            if not isinstance(value, str) or not value.strip():
                raise ValueError("Expected nonempty text")
    return data

if __name__ == "__main__":
    print(parse('[{"owner":"Ada","task":"Check release"}]'))
```

```bash
python tasks.py
```

The parser accepts a list of objects with exactly two nonempty string fields. An empty list is valid when the notes contain no tasks. An empty response is a distinct error.

## Verify the result

### `check.py`

```python
from tasks import parse
assert parse("[]") == []
for bad in [None, "{}", "[null]", '[{"task":"Ship","owner":""}]']:
    try:
        parse(bad)
    except ValueError as e:
        print(e)
    else:
        raise AssertionError(bad)
```

```bash
python check.py
```

The four cases cover missing output, a wrong container, a malformed item and an empty owner. Keep these checks in place when changing models.

## Run the final check

### `live.py`

```python
import os
from google import genai
from google.genai import types
from tasks import parse

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
response = client.models.generate_content(
    model=os.environ["GEMINI_MODEL"],
    contents=("Return a JSON array. Each item has only owner and task "
              "as strings. Notes: Ada will check the release. Lee will test it."),
    config=types.GenerateContentConfig(response_mime_type="application/json")
)
print(parse(response.text))
print(response.usage_metadata)
```

```bash
python live.py
```

Expect two owners and two tasks. Compare names against the source before accepting the result. JSON syntax alone does not establish that the extracted facts are correct.

## Practice exercise

Add a deadline field that may be null. Update the local examples and validator first, then change the prompt and compare outputs.

## Troubleshooting

**No text** — Inspect candidate finish reasons before repeating the request. A filtered or incomplete response needs separate handling.

**Model ID rejected** — Choose an available model for the configured account and verify it supports the selected response format.

## Official documentation

[Google Gemini API reference](https://ai.google.dev/gemini-api/docs/text-generation)


## Practice lab

### A valid JSON response contains the wrong task

Preserve the source sentence for each action item in the evaluation fixture. Check that owner and task appear together in the note. Measure unsupported assignments separately from malformed JSON and record empty responses as a distinct failure class.

## Google Gemini API reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## python-genai overview · Asynchronous requests · Audio

### python-genai overview

[Source · googleapis/python-genai](https://github.com/googleapis/python-genai/blob/main/README.md)

#### Documentation

Google Gen AI Python SDK provides an interface for developers to integrate Google's generative models into their Python applications. It supports the Gemini Developer API and Gemini platform APIs.

Use the Interactions API for new code. `client.interactions.create()` is &gt; the standard interface for Gemini models and agents. It covers text, &gt; streaming, multi-turn state, tools, structured output, thinking, and &gt; multimodal input and output. `client.models.generate_content()` is the legacy &gt; API and remains fully supported for existing code. Start with the &gt; Quickstart below.

#### Agent Skills

Large Language Models (LLMs) and generative AI coding assistants are often trained on static datasets. As a result, they may be unaware of recent updates and suggest outdated or legacy libraries.

To ensure your AI coding helper (such as Antigravity, Claude Code, Cursor, or other IDE extensions) generates up-to-date code using the correct SDK syntax and best practices, we recommend equipping your assistant with Gemini API Skills. Loading these skills injects the correct patterns and guidelines directly into your AI assistant's context.

Gemini Developer API: Use the google-gemini/gemini-skills repository.

Gemini platform (formerly Vertex AI): Use the google/skills repository.

#### Create a client

Please run one of the following code blocks to create a client for different services (Gemini Developer API or Gemini platform).

```python
from google import genai

# Only run this block for Gemini platform
client = genai.Client(
    enterprise=True, project='your-project-id', location='global'
)
```

#### Quickstart (Interactions API)

The examples in this section use the Gemini Developer API (AI Studio). `genai.Client()` reads your API key from `GEMINI_API_KEY`.

For Gemini platform (formerly Vertex AI), set the environment variables described in "(Optional) Using environment variables" under Using types instead, or pass a client from Create a client.

#### Multi-turn conversation

You can keep the conversation history yourself (client-side) or let the server keep it (server-side).

Client-side history. Keep a list of steps, append the model's response steps after each turn, add the next `user_input` step, and send the whole list as `input`. With `store=False`, nothing is stored on the server. If the model thinks or calls tools, resend all returned steps unchanged.

Server-side history. Pass `previous_interaction_id` to continue from an earlier turn without resending the history. Re-send `tools`, `system_instruction`, and `generation_config` on each turn if you need them.

```python
from google import genai

client = genai.Client()

first = client.interactions.create(
    model='gemini-4-hydrogen',
    input='Hi, my name is Amir.',
)
second = client.interactions.create(
    model='gemini-4-hydrogen',
    input='What is my name?',
    previous_interaction_id=first.id,
)
print(second.output_text)
```

#### PDF, audio, and video input

Upload the file with the Files API (Gemini Developer API only), then pass its URI. Use `'document'` for PDFs, `'audio'` for audio, and `'video'` for video.

```python
from google import genai

client = genai.Client()

pdf = client.files.upload(file='document.pdf')
audio = client.files.upload(file='audio.mp3')

interaction = client.interactions.create(
    model='gemini-4-hydrogen',
    input=[
        {'type': 'text', 'text': 'Summarize the PDF, then list action items from the audio.'},
        {'type': 'document', 'uri': pdf.uri, 'mime_type': pdf.mime_type},
        {'type': 'audio', 'uri': audio.uri, 'mime_type': audio.mime_type},
    ],
)
print(interaction.output_text)
```

#### Context caching

Requests that repeat the same long prefix (system instruction, tools, and the start of `input`) reuse it through implicit caching. Keep the shared part first and identical across calls, then check `usage.total_cached_tokens`. Implicit caching is best effort, so the first call (and sometimes later ones) reports 0.

```python
from google import genai

client = genai.Client()

manual = '\n'.join(
    f'Policy {i}: Standard response time is 4 hours for tier {i % 3 + 1}.'
    for i in range(1, 801)
)
system_instruction = 'Answer questions using only the policy manual.'

for question in ['What is policy 7?', 'What is policy 42?']:
    interaction = client.interactions.create(
        model='gemini-4-hydrogen',
        system_instruction=system_instruction,
        input=f'{manual}\n\nQuestion: {question}',
    )
    print(interaction.output_text)
    print('Cached tokens:', interaction.usage.total_cached_tokens or 0)
```

#### Using types

All API methods support Pydantic types and dictionaries, which you can access from `google.genai.types`. You can import the types module with the following:

```python
from google.genai import types
```

Below is an example `generate_content()` call using `Part` from the `types` module:

```python
response = client.models.generate_content(
    model='gemini-4-hydrogen',
    contents=types.Part.from_text(text='Why is the sky blue?')
)
```

Alternatively, you can accomplish the same request using dictionaries instead of types:

```python
response = client.models.generate_content(
    model='gemini-4-hydrogen',
    contents={'text': 'Why is the sky blue?'}
)
```

You can create a client by configuring the necessary environment variables. Configuration setup instructions depends on whether you're using the Gemini Developer API or the Gemini API in Gemini platform.

Gemini Developer API: Set the `GEMINI_API_KEY` or `GOOGLE_API_KEY`. It will automatically be picked up by the client. It's recommended that you set only one of those variables, but if both are set, `GOOGLE_API_KEY` takes precedence.

#### Close a client

Explicitly close the sync client to ensure that resources, such as the underlying HTTP connections, are properly cleaned up and closed.

```python
from google.genai import Client

client = Client()
response_1 = client.models.generate_content(
    model=MODEL_ID,
    contents='Hello',
)
response_2 = client.models.generate_content(
    model=MODEL_ID,
    contents='Ask a question',
)
# Close the sync client to release resources.
client.close()
```

#### Client context managers

By using the sync client context manager, it will close the underlying sync client when exiting the with block and avoid httpx "client has been closed" error like issues#1763.

By using the async client context manager, it will close the underlying async client when exiting the with block.

#### API Selection

the stable `v1` API endpoints for the Gemini Developer API.

and the beta `v1beta1` API endpoints for Gemini platform.

A different API version (for example `v1beta` or `v1alpha`) can be selected with `http_options` or with the `GOOGLE_GENAI_API_VERSION` environment variable. An explicitly configured version in `http_options` takes precedence over the environment variable. Setting `GOOGLE_GENAI_API_VERSION=beta` selects the beta version of whichever backend is in use: `v1beta` for the Gemini Developer API and `v1beta1` for Gemini platform.

### Asynchronous requests

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Asynchronous_requests.ipynb)

This notebook will show you how to make asynchronous and parallel requests using the Gemini API's Python SDK and Python 3's `asyncio` standard library.

The examples here run in Google Colab and use the implicit event loop supplied in Colab. You can also run these commands interactively using the `asyncio` REPL (invoked with `python -m asyncio`), or you can manage the event loop yourself.

This notebook uses the Interactions API, the latest way to interact with Gemini models. Looking for the `generateContent` version? Check the archive branch.

```python
%pip install -U -q "google-genai>=2.9.0" aiohttp  # 2.0 for Interactions API
```

#### Set up your API key

To run the following cell, your API key must be stored in a Colab Secret named `GEMINI_API_KEY`. If you don't already have an API key, or you're not sure how to create a Colab Secret, see Authentication for a walkthrough.

Select the model you want to use in this guide:

```python
MODEL_ID = "gemini-helium" # @param ["gemini-4-carbon", "gemini-4-argon", "gemini-4-neon", "gemini-helium", "gemini-4-hydrogen", "gemini-3.1-pro-preview", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"] {"allow-input": true, "isTemplate": true}
```

#### Using local files

This simple example shows how can you use local files (presumed to load quickly) with the SDK's `async` API.

```python
prompt = "Describe this image in just 3 words."

img_filenames = ["firefighter.jpg", "elephants.jpeg", "jetpack.jpg"]
img_dir = "https://storage.googleapis.com/generativeai-downloads/images/"
```

Start by downloading the files locally.

```python
import PIL.Image
from IPython.display import display

for img_filename in img_filenames:
    print(img_filename)
    display(PIL.Image.open(img_filename).resize((300, 200)))
```

The async code uses the `aio.interactions.create` method to invoke the API. Most async API methods can be found in the `aio` namespace.

Note that this code is not run in parallel. The async call indicates that the event loop *can* yield to other tasks, but there are no other tasks scheduled in this code. This may be sufficient, e.g. if you are running this in a web server request handler as it will allow the handler to yield to other tasks while waiting for the API response.

#### Downloading images asynchronously and in parallel

This example shows a more real-world case where an image is downloaded from an external source using the async HTTP library `aiohttp`, and each image is processed in parallel.

```python
import io, aiohttp, asyncio

async def download_image(session: aiohttp.ClientSession, img_url: str) -> bytes:
  """Returns base64-encoded image data from the provided URL."""
  async with session.get(img_url) as img_resp:
    data = await img_resp.read()
    return base64.b64encode(data).decode("utf-8")


async def process_image(img_future: asyncio.Future) -> str:
  """Summarise the image using the Interactions API."""
  img_b64 = await img_future
  interaction = await client.aio.interactions.create(
      model=MODEL_ID,
      input=[
          {"type": "image", "data": img_b64, "mime_type": "image/jpeg"},
          {"type": "text", "text": prompt},
      ],
  )
  return interaction.steps[-1].content[0].text
```

Check out the `AsyncClient` class in the Python SDK reference.

### Audio

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Audio.ipynb)

This notebook provides an example of how to prompt Gemini Flash using an audio file. In this case, you'll use a sound recording of President John F. Kennedy’s 1961 State of the Union address.

#### Upload an audio file with the File API

To use an audio file in your prompt, you must first upload it using the File API.

```python
URL = "https://storage.googleapis.com/generativeai-downloads/data/State_of_the_Union_Address_30_January_1961.mp3"
```

#### Inline Audio

For small requests you can inline the audio data into the request, like you can with images. The audio data needs to be encoded in base64 to be sent with the prompt. Use for example PyDub to trim the first 10s of the audio:

```python
%pip install -Uq pydub audioop-lts
```

Add it to the list of parts in the prompt:

```python
import base64

audio_data = base64.b64encode(sound[:10000].export().read()).decode('utf-8')

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "text", "text": "Describe this audio clip"},
        {"type": "audio", "data": audio_data, "mime_type": "audio/mp3"},
    ],
)

print(interaction.steps[-1].content[0].text)
```

The maximum request size is 100 MB, which includes text prompts, system instructions, and files provided inline. If your file's size will make the total request size exceed 100 MB, then use the File API to upload files.

If you're using an audio sample multiple times, it is more efficient to use the File API.

#### Get a transcript of the audio file

To get a transcript, just ask for it in the prompt. For example:

```python
prompt = "Generate a transcript of the speech."

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "text", "text": prompt},
        {"type": "audio", "uri": your_audio_file.uri},
    ],
)

from IPython.display import Markdown
display(Markdown(interaction.steps[-1].content[0].text))
```

#### Refer to timestamps in the audio file

A prompt can specify timestamps of the form `MM:SS` to refer to particular sections in an audio file. For example:

```python
# Create a prompt containing timestamps.
prompt = "Provide a transcript of the speech between the timestamps 02:30 and 03:29."

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "text", "text": prompt},
        {"type": "audio", "uri": your_audio_file.uri},
    ],
)

display(Markdown(interaction.steps[-1].content[0].text))
```

#### Count audio tokens

You can count the number of tokens in your audio file using the count_tokens method.

Audio files have a fixed per second token rate (more details in the dedicated count token quickstart).

```python
count_tokens_response = client.models.count_tokens(
    model=MODEL_ID,
    contents=[your_audio_file],
)

print("Audio file tokens:",count_tokens_response.total_tokens)
```

#### Useful API references

More details about Gemini API's vision capabilities in the documentation.

If you want to know about the File API, check its API reference or the File API quickstart.

#### Related examples

Share Voice memos with Gemini API and brainstorm ideas

#### Continue your discovery of the Gemini API

Have a look at the Audio quickstart to learn about another type of media file, then learn more about prompting with media files in the docs, including the supported formats and maximum length for audio files..

## Batch mode · Caching · Counting tokens

### Batch mode

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Batch_mode.ipynb)

#### Gemini Batch API

The Gemini Batch API is designed for processing large volumes of non-latency-critical requests asynchronously. It's ideal for workloads that require high throughput, such as pre-processing datasets, running large-scale evaluations, or generating content in bulk.

High throughput: Process millions of requests in a single job.

Cost savings: Batches are priced at a 50% discount compared to the standard API.

Asynchronous: Submit your job and retrieve the results later, within a 24-hour SLO.

Set up your environment for Batch Mode.

Create a batch job by uploading a JSONL file (recommended for large jobs).

Create a batch job using inline requests (convenient for smaller jobs).

Monitor the status of your job.

Retrieve and parse the results for both job types.

Manage your jobs (list and cancel).

Generate with multimodal inputs.

The Batch API is a separate endpoint that works independently from both `generateContent` and the Interactions API. This notebook works as-is.

#### Install SDK

Install the SDK from PyPI.

```python
%pip install -U -q "google-genai>=2.9.0" # 2.0 is needed to use the interactions API
```

#### Setup your API key

To run the following cell, your API key must be stored in a Colab Secret named `GEMINI_API_KEY`. If you don't already have an API key, or you're not sure how to create a Colab Secret, see Authentication !image for a walkthrough.

```python
from google.colab import userdata

GEMINI_API_KEY = userdata.get('GEMINI_API_KEY')
```

#### Choose a model

Most Gemini models are compatible with Batch mode, but the size of the queue is not the same for each of them. Refer to the documentation for more details.

```python
MODEL_ID = "gemini-helium"  # @param ["gemini-4-carbon", "gemini-4-argon", "gemini-4-neon", "gemini-helium", "gemini-4-hydrogen", "gemini-3.1-pro-preview", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-nano-banana-2.1", "gemini-3-pro-image", "gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"] {"allow-input": true, "isTemplate": true}
```

File-based (`src`): Upload a JSONL file containing all your requests. This is the recommended method for large datasets.

Inline (`inlined_requests`): Pass a list of request objects directly in your code. This is convenient for smaller, dynamically generated jobs.

#### Create a job from a file

This is the most common workflow. You will prepare an input file, upload it, create the job, monitor it, and retrieve the results.

The input file must be a JSON file, where each line is a JSON object. Each object must contain a unique `key` to help you correlate inputs with outputs, and a `request` object matching the `GenerateContentRequest` schema.

Now, pass the uploaded file's name (`uploaded_batch_requests.name`) to the `client.batches.create` function to create the batch job.

Jobs can take time to complete (up to 24 hours). You can poll the API to check the status.

Gemini supports Webhooks for processing completions asynchronously. Instead of continuously calling GET / operations, subscribe to `batch.succeeded` directly to allow the Gemini API to push real-time notifications to your server when asynchronous or long-running operations complete.

Webhooks ('client.webhooks') are only available on the 'v1beta' version of the Gemini API, while the SDK calls the stable 'v1' version by default. Create a separate client that targets 'v1beta' with 'http_options' to register the webhook.

Once a file-based job succeeds, the results are written to an output file in the Files API.

```python
if batch_job.state.name == 'JOB_STATE_SUCCEEDED':
    # The output is in another file.
    result_file_name = batch_job.dest.file_name
    print(f"Results are in file: {result_file_name}")

    print("\nDownloading and parsing result file content...")
    file_content_bytes = client.files.download(file=result_file_name)
    file_content = file_content_bytes.decode('utf-8')

    # The result file is also a JSONL file. Parse and print each line.
    for line in file_content.splitlines():
      if line:
        parsed_response = json.loads(line)
        # Pretty-print the JSON for readability
        print(json.dumps(parsed_response, indent=2))
        print("-" * 20)
else:
    print(f"Job did not succeed. Final state: {batch_job.state.name}")
```

For smaller tasks, you can pass requests directly without creating a file. The results will be returned directly in the job object itself.

Once the job has succeeded, the results are available in the inlined_responses field of the job object. You can iterate through this list to get each response.

#### Managing jobs

Here are some common operations for managing your batch jobs.

#### Cancel a Batch Job (Optional)

If you need to stop a job that is still pending or running, you can cancel it.

#### Cancel a Job

The next cell is commented out to prevent accidental cancellation.

Get the name of the job you want to cancel (e.g., from the list above).

Uncomment the code and replace the placeholder name.

```python
# try:
#   job_to_cancel_name = "batches/your-job-name-here" # <-- REPLACE THIS
#   print(f"Attempting to cancel job: {job_to_cancel_name}")
#   client.batches.cancel(name=job_to_cancel_name)
#   print("Job cancellation request sent.")
# except Exception as e:
#   print(f"Error cancelling job: {e}")
```

#### Batch embeddings

You can use the Batch API to interact with the Embeddings model for higher throughput. When creating a batch job, specify the embeddings model, and set the source to either `inlined_requests` for inline requests or `file_name` for input files.

Submit batch embeddings job

Check batch state and wait up to 24h:

```python
while True:
    batch_job = client.batches.get(name=batch_job.name)
    if batch_job.state.name in (
        'JOB_STATE_SUCCEEDED', 'JOB_STATE_FAILED',
        'JOB_STATE_CANCELLED', 'JOB_STATE_EXPIRED'
    ):
        break
    print(f"Job not finished. Current state: {batch_job.state.name}. Waiting 30 seconds...")
    time.sleep(30)
```

Download and print the embeddings results:

```python
if batch_job.state.name == 'JOB_STATE_SUCCEEDED':
    file_content_bytes = client.files.download(file=batch_job.dest.file_name)
    file_content = file_content_bytes.decode('utf-8')

    for line in file_content.splitlines():
        print(line)
```

#### Using multimodal input

Here's an example using multimodal input. Once again it will use the Files API to store the image you want to send along with your prompts.

#### Multimodal output

This time you're going to batch generate images using the Nano-Banana model. More details on the dedicated notebook.

The output could not be saved in the notebook but here's what it could look like: !Letter A

#### Process your collected log datasets using the Batch API

Check out this advanced use-case using the batch API to process log datasets.

#### Use Webhooks

You can use Webhooks to receive notifications about batch job updates. Check out the Webhooks cookbook to learn more.

### Caching

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Caching.ipynb)

This notebook introduces context caching with the Gemini API and provides examples of interacting with the Apollo 11 transcript using the Python SDK. For a more comprehensive look, check out the caching guide.

#### Setup your API key

Context caching (`client.caches`) is only available on the `v1beta` version of the Gemini API, while the SDK calls the stable `v1` version by default. That is why the client below is created with `http_options={'api_version': 'v1beta'}`.

#### Upload a file

A common pattern with the Gemini API is to ask a number of questions of the same document. Context caching is designed to assist with this case, and can be more efficient by avoiding the need to pass the same tokens through the model for each new request.

This example will be based on the transcript from the Apollo 11 mission.

Start by downloading that transcript.

Now upload the transcript using the File API.

```python
document = client.files.upload(file="a11.txt")
```

#### Cache the prompt

Next create a `CachedContent` object specifying the prompt you want to use, including the file and other fields you wish to cache. In this example the `system_instruction` has been set, and the document was provided in the prompt.

Note that caches are model specific. You cannot use a cache made with a different model as their tokenization might be slightly different.

Explicit caching (`client.caches.create`) is supported on Gemini 3 models (and `gemini-2.5-flash-lite`). Gemini Helium (`gemini-helium`) and Gemini 4 models (`gemini-4-hydrogen`, `gemini-4-neon`, `gemini-4-carbon`, and `gemini-4-argon`) use automatic implicit caching (delivering a 95% discount on repeated input prefixes of 4,096 tokens or more) and do not support explicit cache creation.

```python
MODEL_ID = "gemini-3.8-flash" # @param ["gemini-3.1-pro-preview", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"] {"allow-input": true, "isTemplate": true}

apollo_cache = client.caches.create(
    model=MODEL_ID,
    config={
        'contents': [document],
        'system_instruction': 'You are an expert at analyzing transcripts.',
    },
)

apollo_cache
```

#### Manage the cache expiry

Once you have a `CachedContent` object, you can update the expiry time to keep it alive while you need it.

```python
from google.genai import types

client.caches.update(
    name=apollo_cache.name,
    config=types.UpdateCachedContentConfig(ttl="7200s")  # 2 hours in seconds
)

apollo_cache = client.caches.get(name=apollo_cache.name) # Get the updated cache
apollo_cache
```

#### Use the cache for generation

To use the cache for generation, pass the cache name in `GenerateContentConfig(cached_content=apollo_cache.name)` when calling `client.models.generate_content()`.

```python
response = client.models.generate_content(
    model=MODEL_ID,
    contents='Find a lighthearted moment from this transcript',
    config=types.GenerateContentConfig(
        cached_content=apollo_cache.name,
    )
)

display(Markdown(response.text))
```

You can inspect token usage through `usage_metadata`. Note that the cached prompt tokens are included in `prompt_token_count`, but excluded from the `total_token_count`.

```python
response.usage_metadata
```

You can ask new questions of the model, and the cache is reused.

```python
chat = client.chats.create(
  model=MODEL_ID,
  config={"cached_content": apollo_cache.name}
)

response = chat.send_message(message="Give me a quote from the most important part of the transcript.")
display(Markdown(response.text))
```

Since the cached tokens are cheaper than the normal ones, it means this prompt was much cheaper that if you had not used caching. Check the pricing here for the up-to-date discount on cached tokens.

#### Delete the cache

The cache has a small recurring storage cost (cf. pricing) so by default it is only saved for an hour. In this case you even set it up for a shorter amont of time (using `"ttl"`) of 2h.

Still, if you don't need you cache anymore, it is good practice to delete it proactively.

```python
print(apollo_cache.name)
client.caches.delete(name=apollo_cache.name)
```

#### Useful API references

If you want to know more about the caching API, you can check the full API specifications and the caching documentation.

#### Continue your discovery of the Gemini API

Check the File API notebook to know more about that API. The vision capabilities of the Gemini API are a good reason to use the File API and the caching. The Gemini API also has configurable safety settings that you might have to customize when dealing with big files.

### Counting tokens

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Counting_Tokens.ipynb)

An understanding of tokens is central to using the Gemini API. This guide will provide an interactive introduction to what tokens are and how they are used in the Gemini API.

#### About tokens

LLMs break up their input and produce their output at a granularity that is smaller than a word, but larger than a single character or code-point.

These tokens can be single characters, like `z`, or whole words, like `the`. Long words may be broken up into several tokens. The set of all tokens used by the model is called the vocabulary, and the process of breaking down text into tokens is called tokenization.

For Gemini models, a token is equivalent to about 4 characters. 100 tokens are about 60-80 English words.

When billing is enabled, the price of a paid request is controlled by the number of input and output tokens, so knowing how to count your tokens is important.

```python
%pip install -U -q "google-genai>=2.9.0"  # 2.0 for Interactions API
```

#### Initialize SDK client

With the new SDK you now only need to initialize a client with your API key (or OAuth if using Vertex AI). The model is now set in each call.

#### Context windows

The models available through the Gemini API have context windows that are measured in tokens. These define how much input you can provide, and how much output the model can generate, and combined are referred to as the "context window". This information is available directly through the API and in the models documentation.

In this example, you can inspect the token limits of `gemini-helium`, which uses a unified 1M-token (`1,048,576`) context window shared across input, thinking, and output tokens with a `65,536`-token default synchronous output limit (and up to `1,048,576` output tokens via long decode).

```python
MODEL_ID = "gemini-helium"

model_info = client.models.get(model=MODEL_ID)

print("Context window:",model_info.input_token_limit, "tokens")
print("Max output window:",model_info.output_token_limit, "tokens")
```

#### Counting tokens

The API provides an endpoint for counting the number of tokens in a request: `client.models.count_tokens`. You pass the same arguments as you would to `client.models.interactions.create` and the service will return the number of tokens in that request.

#### Text tokens

When you call `client.interactions.create` the response object has a `usage` field that includes the token count information.

```python
interaction = client.interactions.create(
    model=MODEL_ID,
    input="The quick brown fox jumps over the lazy dog."
)
print(interaction.steps[-1].content[0].text)
```

In case you are using context caching, the number of cached token will be indicated in `response.usage_metadata.cached_content_token_count`.

#### Multi-modal tokens

All input to the API is tokenized, including images or other non-text modalities.

Images are considered to be a fixed size, so they consume a fixed number of tokens, regardless of their display or file size.

Video and audio files are converted to tokens at a fixed per second rate.

The current rates and token sizes can be found on the documentation

#### Inline content

You can pass media directly by URL:

```python
from google.genai import types

response = client.models.count_tokens(
    model=MODEL_ID,
    contents=[
        types.Part(
            file_data=types.FileData(
                file_uri="https://storage.googleapis.com/generativeai-downloads/images/jetpack.jpg",
                mime_type="image/jpeg",
            )
        )
    ],
)

print("Prompt with image tokens:", response.total_tokens)
```

You can try with different images and should always get the same number of tokens, that is independent of their display or file size. Note that an extra token seems to be added, representing the empty prompt.

#### Files API

The model sees identical tokens if you upload parts of the prompt through the files API instead:

```python
from google.genai import types

response = client.models.count_tokens(
    model=MODEL_ID,
    contents=types.Part.from_uri(
        file_uri="https://storage.googleapis.com/generativeai-downloads/images/jetpack.jpg",
        mime_type="image/jpeg",
    ),
)

print("Prompt with image tokens:", response.total_tokens)
```

To use an audio file, you must first upload it using the Files API. This example uses a sound recording of President John F. Kennedy's 1961 State of the Union address, which is in the public domain.

Audio and video are each converted to tokens at a fixed rate of tokens per minute.

As you can see this corresponds to about 26 tokens per second of audio.

#### Chat, tools and caching

Chat, tools and caching are currently not supported by the unified SDK `count_tokens` method. This notebook will be updated when that will be the case.

In the meantime you can still check the token used after the call using the `usage_metadata` from the response. Check the context caching documentation for an example.

## Embeddings · Error handling · Function calling

### Embeddings

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Embeddings.ipynb)

Embeddings are numerical representations that capture the relationships between different inputs. Text embeddings achieve this by converting text into arrays of floating-point numbers known as vectors. The primary purpose of these vectors is to encapsulate the semantic meaning of the text. The dimensionality of the vector, which is the length of the embedding array, can be quite large, with a passage of text sometimes being represented by a vector with hundreds of dimensions.

The Gemini API generates state-of-the-art text embeddings. An embedding is a list of floating point numbers that represent the meaning of a word, sentence, or paragraph. You can use embeddings in many downstream applications like document search.

This notebook provides quick code examples that show you how to get started generating embeddings.

#### Table of Contents

Setup: Install the SDK and set up your API key.

Embed content: Generate text embeddings for single or multiple inputs.

Multimodal embeddings: Generate embeddings for images, audio, video, and PDFs.

Setting embeddings dimensionality: Explore how to reduce the dimensionality of embeddings.

Embeddings in practice: Sentences similarity analysis using cosine similarity and heatmap visualization.

Using `task_type`: Learn how to use `task_type` for various applications like Retrieval Augmented Generation (RAG).

```python
%pip install -q -U "google-genai>=2.9.0"  # Minimum version 1.73 for latest embedding behavior # 2.0 is needed to use the interactions API
```

#### Setup your API key

To run the following cell, your API key must be stored in a Colab Secret named `GEMINI_API_KEY`. If you don't already have an API key or you aren't sure how to create a Colab Secret, see Authentication !image for a walkthrough.

#### Initialize SDK client

With the new SDK, now you only need to initialize a client with your API key (or OAuth if using Vertex AI). The model is now set in each call.

#### Choose a model

The latest model, `gemini-embedding-2`, is the first multimodal embedding model in the Gemini API. It maps text, images, video, audio, and PDFs into a unified embedding space, enabling cross-modal search, classification, and clustering across over 100 languages. See the multimodal embeddings section to learn more. For text-only use cases, `gemini-embedding-001` remains available.

For a full overview of all Gemini models, check the documentation.

```python
MODEL_ID = "gemini-embedding-2" # @param ["gemini-embedding-2", "gemini-embedding-001"] {"allow-input": true, "isTemplate": true}
```

#### Embed content

Call the `embed_content` method with the model to generate text embeddings.

```python
text = ["Hello world"]
result = client.models.embed_content(model=MODEL_ID, contents=text)
[embedding] = result.embeddings

# Print just a part of the embedding to keep the output manageable
print(str(embedding.values)[:50], '... TRIMMED]')
```

#### Multimodal embeddings

Text Supports up to 8,192 tokens.

Image Maximum of 6 images per request. Supported formats: PNG, JPEG.

PDF Maximum of 6 pages.

Audio Maximum duration of 80 seconds. Supported formats: MP3, WAV.

Video Maximum duration of 128 seconds. Supported formats: MP4, MOV.

The overall maximum input tokens limit is 8192 tokens.

#### Embedding aggregation

Multiple parts (aggregated): Adding multiple inputs directly to the `contents` parameter produces one aggregated embedding for all inputs.

Multiple `Content` objects (separate): Wrapping each input in a `Content` object and passing them in the `contents` parameter returns separate embeddings for each entry.

Post-level representation: For complex objects like social media posts with multiple media items, consider aggregating separate embeddings (for example, by averaging) to create a coherent post-level representation.

On the other hand, if you use `Content` objects inside the `contents` parameter, it returns separate embeddings.

This example creates multiple embeddings in one embedding call:

```python
result = client.models.embed_content(
    model="gemini-embedding-2",
    contents=[
        types.Content(parts=[types.Part.from_text(text="The jetpack is cool")]),
        types.Content(
            parts=[
                types.Part.from_bytes(
                    data=image_bytes,
                    mime_type="image/jpeg",
                ),
            ]
        ),
    ],
)

# This produces two embeddings
for embedding in result.embeddings:
    print(embedding.values)
```

#### Embed audio

Embed an audio file. You can provide audio files as inline data or upload them through the Files API.

```python
import urllib.request

URL = "https://www.gstatic.com/aistudio/starter-apps/multimodal-search/audio/trees.wav"
urllib.request.urlretrieve(URL, "trees.wav")
print("Downloaded: trees.wav")
```

#### Embed video

Embed a video file. You can provide video files as inline data or upload them through the Files API.

#### Embed PDFs

PDF documents can be embedded directly. The model processes the visual and text content of each page.

PDFs can be provided as inline data or as uploaded files through the Files API.

#### Batch embed content

You can embed a list of multiple prompts with one API call for efficiency.

```python
result = client.models.embed_content(
    model=MODEL_ID,
    contents=[
      'What is the meaning of life?',
      'How much wood would a woodchuck chuck?',
      'How does the brain work?'])

for embedding in result.embeddings:
    # Print just a part of the embedding to keep the output manageable
  print(str(embedding)[:50], '... TRIMMED]')
```

#### Setting embeddings dimensionality

The embedding models also supports lower embedding dimensions. Specify `output_dimensionality` to truncate the output.

#### Embeddings in practice - Sentences similarity analysis

Sentence similarity analysis leverages embedding models to transform sentences into numerical vectors that encapsulate their semantic meaning. This allows for the comparison of sentences by measuring the distance or angle between their respective vectors in a high-dimensional space - This way, texts with similar meanings will have vectors that are closer together.

For this example, you will use a Pandas dataframe to store sentences and calculate the similarity of an external sentence against them.

Now you will create a new dataframe column called `embeddings` to generate the embeddings for each text using the embedding model.

#### Analyzing the similarity of text examples with cosine similarity

By converting text into embeddings, you can calculate similarity scores. There are many ways to calculate similarity scores, and a common technique is to use cosine similarity.

### Error handling

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Error_handling.ipynb)

Transient Errors: Temporary failures due to network issues, server overload, etc.

Rate Limits: Restrictions on the number of requests you can make within a certain timeframe.

Timeouts: When an API call takes too long to complete.

Automatic retries: A simple way to retry requests when they fail due to transient errors.

Manual backoff and retry: A more customizable approach that provides finer control over retry behavior.

The default rate limits for different Gemini models are outlined in the Gemini API model documentation. If your application requires a higher quota, consider requesting a rate limit increase.

```python
%pip install -q -U "google-genai>=2.9.0"
```

#### Setup your API key

To run the following cells, store your API key in a Colab Secret named `GEMINI_API_KEY`. If you don't have an API key or need help creating a Colab Secret, see the Authentication guide.

#### Automatic retries

When using `google-genai`, you can configure retries through `HttpRetryOptions` in `google.genai.types`. This keeps the retry behavior aligned with the exceptions the SDK actually raises.

Simplicity: Requires minimal code changes for significant reliability gains.

Robust: Effectively addresses most transient errors without additional logic.

Use `HttpRetryOptions` to control retry attempts, delays, and which HTTP status codes should be retried.

`attempts`: Total number of attempts before giving up.

`initial_delay`: Initial delay in seconds before the first retry.

`max_delay`: Maximum delay in seconds between retries.

`http_status_codes`: HTTP status codes that should trigger a retry.

#### Manually increase timeout when responses take time

If you encounter `ReadTimeout` or `DeadlineExceeded` errors, meaning an API call exceeds the default timeout (600 seconds), you can manually adjust it by defining `timeout` in the `http_options` argument.

Caution: While increasing timeouts can be helpful, be mindful of setting them too high, as this can delay error detection and potentially waste resources.

#### Manually implement backoff and retry with error handling

For finer control over retry behavior and error handling, you can use the `retry` library (or similar libraries like `backoff` and `tenacity`). This gives you precise control over retry strategies and allows you to handle specific types of errors differently.

#### Test the error handling with retry mechanism

To validate that your retry mechanism works as intended, define a `generate_content` function that deliberately raises a `google.genai.errors.ServerError` on the first call. This mirrors the exception family used by `google-genai` for transient server-side failures.

Check out the Gemini API documentation to learn more.

### Function calling

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Function_calling.ipynb)

Function calling lets developers create a description of a function in their code, then pass that description to a language model in a request. The response from the model includes the name of a function that matches the description and the arguments to call it with. Function calling lets you use functions as tools in generative AI applications, and you can define more than one function within a single request.

This notebook provides code examples to help you get started. The documentation's quickstart is also a good place to start understanding function calling.

#### Choose a model

Function calling works on all Gemini models.

#### Setting up Functions as Tools

To use function calling, pass a list of functions to the `tools` parameter when creating an interaction. With the Interactions API, tools are declared as dictionaries. The SDK can also auto-generate tool schemas from Python functions.

#### Basic Function Calling with Multi-turn

Function calls naturally fit into multi-turn conversations. With the Interactions API, the model returns `function_call` outputs that you handle and respond to using `function_result` inputs.

Automatic function calling (where the SDK calls your functions automatically) is a feature of `client.chats.create`. With `interactions.create`, you handle function calls manually, which gives you more control. &gt; The response from `interactions.create` exposes convenience properties. For text responses, use `interaction.output_text`. Inspect `steps` when you need function calls.

```python
# First turn: ask the model, providing tool declarations
interaction = client.interactions.create(
    model=MODEL_ID,
    input="It's awful dark in here...",
    system_instruction=instruction,
    tools=light_controls,
)

# Check if the model wants to call a function
for step in interaction.steps:
    if step.type == "function_call":
        print(f"Model wants to call: {step.name}({step.arguments})")
        fn = light_functions[step.name]
        result = fn(**step.arguments) if step.arguments else fn() if step.arguments else fn()
```

#### Examining Function Calls and Execution History

With the Interactions API, the conversation state is managed server-side via `previous_interaction_id`. Each interaction object contains the outputs from that turn, which may include function calls, function results, or text responses.

```python
from IPython.display import Markdown, display

# Show the outputs of the last interaction
for step in interaction.steps:
    print(f"Type: {step.type}")
if interaction.output_text:
    print(f"Text: {interaction.output_text}")
```

User: Sends the message.

Model: Responds not with text, but with a `FunctionCall` requesting `enable_lights`.

User (SDK): The `ChatSession` automatically executes `enable_lights()` because `automatic_function_calling` is enabled. It sends the result back as a `FunctionResponse`.

Model: Uses the function's result ("Lights enabled.") to formulate the final text response.

#### Automatic Function Execution (client.chats only)

Find the corresponding Python function in the provided `tools`.

Execute the function with the arguments provided by the model.

Send the function's return value back to the model in a `FunctionResponse`.

Return only the model's final response (usually text) to your code.

This significantly simplifies the workflow for common use cases.

Automatic function execution is only available with `client.chats.create` (which uses `generateContent` under the hood). With the Interactions API (`client.interactions.create`), you handle function calls manually — see Manual function calling below.

```python
# Print interaction outputs summary
for step in interaction.steps:
    print(f"Type: {step.type}", end="")
    if step.type == "function_call":
        print(f" | {step.name}({step.arguments})")
    else:
        print()
if interaction.output_text:
    print(f"Text: {interaction.output_text[:100]}")
```

Automatic execution handled the `multiply` call seamlessly.

#### Automatic Function Schema Declaration

Docstring: Used for the function's description.

Parameters: Names and type annotations (`int`, `str`, `float`, `bool`, `list`, `dict`). Docstrings for parameters (if using specific formats like Google style) can also enhance the description.

Return Type Annotation: Although not strictly used by the model for deciding which function to call, it's good practice.

You generally don't need to create `FunctionDeclaration` objects manually when using Python functions directly as tools.

However, you can generate the schema explicitly using `genai.types.FunctionDeclaration.from_callable` if you need to inspect it, modify it, or use it in scenarios where you don't have the Python function object readily available.

Use `.to_json_dict()` to get the JSON representation — this is the format you pass as tools when using `client.interactions.create`:

```python
import json

set_color_declaration = types.FunctionDeclaration.from_callable(
    callable = set_light_color,
    client = client
)

print(json.dumps(set_color_declaration.to_json_dict(), indent=4))
```

#### Manual function calling

With the Interactions API (`client.interactions.create`), function calling is always manual — you receive function call requests from the model and handle them yourself. This gives you full control over execution, error handling, and validation.

Instead of chat sessions, the Interactions API uses `previous_interaction_id` to chain requests together, maintaining conversation context across turns.

Send a prompt with tool declarations to `client.interactions.create`.

Check the response `steps` for `function_call` entries.

Execute the corresponding functions locally.

Send the results back using `previous_interaction_id` to continue the conversation.

This would also be the case if you use a `Chat` with `"automatic_function_calling": {"disable": True}`.

After using `interactions.create()` to ask a question, the model requests a `function_call`:

```python
interaction = client.interactions.create(
    model=MODEL_ID,
    input="Which theaters in Mountain View, CA show the Barbie movie?",
    tools=theater_functions,
)

# Find the function call in the outputs
for step in interaction.steps:
    if step.type == "function_call":
        print(f"Function call: {step.name}")
        print(f"Arguments: {step.arguments}")
        function_call_step = step
        break
```

Since this is not using a `ChatSession` with automatic function calling, you have to call the function yourself.

However, since you already made the `theater_functions` list, this can be simplified to:

```python
def call_function(function_call_output, functions):
    function_name = function_call_output.name
    function_args = function_call_output.arguments
    return functions[function_name](**function_args)

result = call_function(function_call_step, available_functions)
print(result)
```

Finally, pass the function result back using `previous_interaction_id` to continue the conversation and get a final text response from the model.

```python
# Send the function result back to the model
interaction_2 = client.interactions.create(
    model=MODEL_ID,
    previous_interaction_id=interaction.id,
    input=[
        {
        "type": "function_result",
        "name": function_call_step.name,
        "call_id": function_call_step.id,
        "result": str(result),
        }
    ],
    tools=theater_functions,
)

# Get the final text response
if interaction_2.output_text:
    print(interaction_2.output_text)
```

This demonstrates the manual workflow: call, check, execute, respond, call again.

#### Parallel function calls

The Gemini API can call multiple functions in a single turn. This caters for scenarios where there are multiple function calls that can take place independently to complete a task.

## Grounding · JSON mode · Quickstarts · Models

### Grounding

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Grounding.ipynb)

In this notebook you will learn how to use information grounding with Gemini models.

Information grounding is the process of connecting these models to specific, verifiable information sources to enhance the accuracy, relevance, and factual correctness of their responses. While LLMs are trained on vast amounts of data, this knowledge can be general, outdated, or lack specific context for particular tasks or domains. Grounding helps to bridge this gap by providing the LLM with access to curated, up-to-date information.

Grounding information using Google Search grounding

Grounding real-world information using Google Maps grounding

Adding YouTube videos using direct URI

Using URL context to include website, pdf or image URLs as context to your prompt

#### Install SDK

This guide uses the `google-genai` Python SDK to connect to the Gemini models.

#### Use Google Search grounding

Google Search grounding is particularly useful for queries that require current information or external knowledge. Using Google Search, Gemini can access nearly real-time information and better responses.

To enable Google Search, simply add the `google_search` tool in `interactions.create` like this:

```
    config={
      "tools": [
        {
          "google_search": {}
        }
      ]
    },
```

The response from `interactions.create` exposes convenience properties. For text responses, use `interaction.output_text`.

```python
from IPython.display import display, HTML, Markdown

interaction = client.interactions.create(
    model=MODEL_ID,
    input="What was the latest Indian Premier League match and who won?",
    tools=[{"type": "google_search"}],
)

# Print the text response
if interaction.output_text:
    display(Markdown(f"**Response**:\n {interaction.output_text}"))
```

You can see that running the same prompt without search grounding gives you outdated information:

```python
from IPython.display import display, Markdown

interaction = client.interactions.create(
    model=MODEL_ID,
    input="What was the latest Indian Premier League match and who won?",
)

if interaction.output_text:
    display(Markdown(interaction.output_text))
```

For more examples, please refer to the dedicated notebook !image.

#### Use Google Maps grounding

Google Maps grounding allows you to easily incorporate location-aware functionality into your applications. When a prompt has context related to Maps data, the Gemini model uses Google Maps to provide factually accurate and fresh answers that are relevant to the specified location or general area.

To enable grounding with Google Maps, add the `google_maps` tool in the `tools` argument of `interactions.create`, and optionally provide a structured location in the `tool_config`.

```python
client.models.interactions.create(
    ...,
    config=types.GenerateContentConfig(
      # Enable the tool.
      tools=[types.Tool(google_maps=types.GoogleMaps())],
      # Provide structured location.
      tool_config=types.ToolConfig(retrieval_config=types.RetrievalConfig(
            lat_lng=types.LatLng(
                latitude=34.050481, longitude=-118.248526))),
    )
)
```

All grounded outputs require sources to be displayed after the response text. This code snippet will display the sources.

The response also includes data you can use to assemble in-line links. See the Grounding with Google Search docs for an example of this.

#### Render the contextual Google Maps widget

If you are building a web-based application, you can add an interactive widget that includes a map view, the contextual location, the places Gemini considered in the query, and review snippets.

To load the widget, perform all of the following steps.

Render the  element, setting context-token to the value of the google_maps_widget_context_token returned in the Gemini API response.

Note that generating a widget can add additional latency to the response, so it is recommended that you do not enable the widget if you are not displaying it.

Assuming you have a Google Maps API key with both APIs enabled, the following code shows one way to render the widget.

```python
from IPython.display import display, HTML

# Load or set your Maps API key here.
MAPS_API_KEY = userdata.get("MAPS_API_KEY")

# Google Maps widget rendering requires the Content-based API
# as the Interactions API does not yet return Maps widget data.
# This is for display purposes only.
interaction = client.interactions.create(
    model=MODEL_ID,
    input="Do any cafes around here do a good flat white? I will walk up to 20 minutes away",
    tools=[{"type": "google_maps"}],
)

if interaction.output_text:
    display(Markdown(interaction.output_text))
```

#### Grounding with YouTube links

You can directly include a public YouTube URL in your prompt. The Gemini models will process the video content to perform tasks like summarization and answering questions about the content.

This capability leverages Gemini's multimodal understanding, allowing it to analyze and interpret video data alongside any text prompts provided.

Pass the YouTube URL as a `video` input type:

```python
yt_link = "https://www.youtube.com/watch?v=XV1kOFo1C8M"

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {
            "type": "video",
            "uri": yt_link,
        },
        {"type": "text", "text": "Summarize this video"},
    ],
)

Markdown(interaction.output_text)
```

#### Custom frame rate

By default, the model samples one frame per second (FPS) from the video. You can override this sampling rate by providing a custom `fps` (frames per second) value in the `video_metadata` parameter.

Setting a higher FPS can be beneficial for videos with rapid motion or when very fine-grained temporal analysis is required. Conversely, a lower FPS can be used for long, relatively static videos (like lectures or security footage) to reduce token consumption.

```python
yt_link = "https://www.youtube.com/watch?v=XV1kOFo1C8M"

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {
            "type": "video",
            "uri": yt_link,
            "fps": 2, # Set custom FPS to 2
        },
        {"type": "text", "text": "Describe the action in this video with high detail."},
    ],
)

Markdown(interaction.output_text)
```

But you can also use the link as the source of truth for your request. In this example, you will first ask how Gemma models can help on chess games:

```python
yt_link = "https://www.youtube.com/watch?v=XV1kOFo1C8M"

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {
            "type": "video",
            "uri": yt_link,
        },
        {"type": "text", "text": "In 2 paragraphs, how can Gemma models help with chess games?"},
    ],
)

Markdown(interaction.output_text)
```

Now your answer is more insightful for the topic you want, using the knowledge shared on the video and not necessarily available on the model knowledge.

#### Grounding information using URL context

The URL Context tool empowers Gemini models to directly access and process content from specific web page URLs you provide within your API requests. This is incredibly interesting because it allows your applications to dynamically interact with live web information without needing you to manually pre-process and feed that content to the model.

URL Context is effective because it allows the models to base their responses and analysis directly on the content of the designated web pages. Instead of relying solely on its general training data or broad web searches (which are also valuable grounding tools), URL Context anchors the model's understanding to the specific information present at those URLs.

### JSON mode

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/JSON_mode.ipynb)

The Gemini API can be used to generate a JSON output if you set the schema that you would like to use.

Two methods are available. You can either set the desired output in the prompt or supply a schema to the model separately.

#### Set your constrained output in the prompt

For this first example just describe the schema you want in the prompt itself, and ask the model to return JSON using `response_format`.

The `response_format` parameter with `{"type": "text", "mime_type": "application/json"}` tells the model to output only valid JSON — without it, the model might wrap the JSON in markdown code blocks or add explanatory text around it.

```python
prompt = """
    List a few popular cookie recipes using this JSON schema:

    Recipe = {'recipe_name': str}
    Return: list[Recipe]
"""
```

Parse the string to JSON: &gt; The response from `interactions.create` provides convenient properties. For text responses, access the output directly via `interaction.output_text`.

```python
import json

response = json.loads(raw_interaction.output_text)
print(response)
```

For readability serialize and print it:

```python
print(json.dumps(response, indent=4))
```

#### Supply the schema to the model directly

Another option is to pass a schema directly via the `response_format` parameter. The model output will then follow that schema exactly.

You can define your schema as a Python class using Pydantic (or `typing_extensions.TypedDict`) and use `.model_json_schema()` to generate the JSON Schema automatically. This is much cleaner than writing raw JSON Schema by hand:

```python
from pydantic import BaseModel, Field
from typing import List, Optional

class Ingredient(BaseModel):
    """A single ingredient in a recipe."""
    name: str = Field(description="Name of the ingredient.")
    quantity: str = Field(description="Quantity of the ingredient, including units.")

class Recipe(BaseModel):
    """A recipe with name, description, ingredients, and instructions."""
    recipe_name: str = Field(description="The name of the recipe.")
    recipe_description: str = Field(description="A one-sentence description of the recipe.")
    ingredients: List[Ingredient]
```

Use `.model_json_schema()` to automatically generate the JSON Schema from your Pydantic model. This is the recommended approach — it avoids writing long JSON Schema dictionaries by hand:

```python
# Preview the generated schema
import json
print(json.dumps(Recipe.model_json_schema(), indent=2))
```

You can also validate the response directly into your Pydantic model using `model_validate_json()` for type safety:

```python
# Validate into Pydantic model
recipe = Recipe.model_validate_json(result.output_text)
print(f"🍪 {recipe.recipe_name}: {recipe.recipe_description}")
for ing in recipe.ingredients:
    print(f"   - {ing.quantity} {ing.name}")
```

The Pydantic approach with `model_json_schema()` is the recommended method — it keeps your schema in sync with your code, provides built-in validation, and avoids manual JSON Schema errors.

#### Useful API references

Check the structured output documentation

Structured outputs with tools (Google Search, Code Execution, etc.) — available with Gemini 3 models

JSON Schema support — supported types and properties

Structured outputs vs function calling — when to use which

#### Related examples

The Spatial understanding example shows how to detect the position of specific objects in an image

Check all the JSON examples.

### Quickstarts · Models

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Models.ipynb)

This notebook demonstrates how to list the models that are available for you to use in the Gemini API, and how to find details about a model.

#### List models

These models support `embedContent`, used for embeddings:

```python
for model in client.models.list():
    if "embedContent" in model.supported_actions:
        print(model.name)
```

#### Find details about a model

Use `client.models.get()` to see more details about a specific model, including its `input_token_limit` and `output_token_limit`:

```python
model = client.models.get(model="gemini-3.8-flash")

print(f"Display name: {model.display_name}")
print(f"Description: {model.description}")
print(f"Input token limit: {model.input_token_limit}")
print(f"Output token limit: {model.output_token_limit}")
```

To learn how to use a model for prompting, see the Prompting quickstart.

To learn how to use a model for embedding, see the Embedding quickstart.

## Prompting · Quickstarts · Safety

### Prompting

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Prompting.ipynb)

This notebook contains examples of how to write and run your first prompts with the Gemini API.

#### Run your first prompt

Use `interactions.create` to generate responses to your prompts. You provide an `input` string, and access the response via `interaction.output_text`.

```python
from IPython.display import Markdown, display

interaction = client.interactions.create(
    model=MODEL_ID,
    input="Give me python code to sort a list"
)

display(Markdown(interaction.output_text))
```

#### Use images in your prompt

You can pass images to the model in multiple ways. One of the most reliable ways is to upload the image using the File API:

You can also pass local images directly as base64-encoded data. This is useful for small files or when you need to preprocess the image:

```python
import base64
from IPython.display import Image

# Load and display the image
display(Image(filename="jetpack.jpg"))

# Prepare base64 encoding for the API
with open("jetpack.jpg", "rb") as f:
    image_data = base64.b64encode(f.read()).decode("utf-8")
```

Then you can include the image in your prompt by passing a list of input items to `interactions.create`.

```python
interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "text", "text": prompt},
        {"type": "image", "data": image_data, "mime_type": "image/jpeg"},
    ],
)

print(interaction.output_text)
```

#### Multi-turn conversations

The Interactions API enables you to have freeform conversations across multiple turns.

Instead of managing a chat session, you simply chain interactions using `previous_interaction_id`. Each new interaction automatically gets the context from the previous ones.

```python
turn_1 = client.interactions.create(
    model=MODEL_ID,
    input="In one sentence, explain how a computer works to a young child."
)

print(turn_1.output_text)
```

With the Interactions API, conversation state is managed server-side. You can retrieve previous interactions if needed, but for basic multi-turn, you just pass the `previous_interaction_id`.

```python
# Each interaction stores its own history via previous_interaction_id
print(f"Turn 1 text: {turn_1.output_text}")
```

You can keep sending messages to continue the conversation by referencing the previous turn's ID:

```python
turn_2 = client.interactions.create(
    model=MODEL_ID,
    input="Okay, how about a more detailed explanation to a high schooler?",
    previous_interaction_id=turn_1.id,
)

print(turn_2.output_text)
```

#### Configure generation parameters

Every prompt you send to the model includes parameters that control how the model generates responses. Use a `generation_config` dictionary to set these, or omit it to use the defaults.

Although you can set the `candidate_count` in the generation_config, 2.0 and later models will only return 1 result.

```python
interaction = client.interactions.create(
    model=MODEL_ID,
    input='Give me a numbered list of cat facts.',
    generation_config={
        "max_output_tokens": 8192,
        "stop_sequences": ['\n6'],  # Limit to 5 facts.
    },
)

display(Markdown(interaction.output_text))
```

#### Learn more

There's lots more to learn!

For more fun prompts, check out Market a Jetpack.

Check out the safety quickstart next to learn about the Gemini API's configurable safety settings, and what to do if your prompt is blocked.

For lots more details on using the Python SDK, check out the get started notebook or the documentation's quickstart.

### Quickstarts

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/README.md)

#### Gemini API Tutorials

This folder contains guides to help you explore all Gemini API features using complete end-to-end code examples.

When you're confident in your Gemini capabilities, the examples folder will be an endless source of inspiration on how to mix those capabilities together.

### Safety

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Safety.ipynb)

#### Safety settings in the Interactions API

With the Interactions API, safety is handled by the model internally using built-in protections. You do not need to configure safety settings per-request — the model automatically applies appropriate safety filtering.

The Gemini API has built-in protections against core harms, such as content that endangers child safety. These types of harm are always blocked and cannot be adjusted.

For the `generateContent` API, you can still configure per-request safety thresholds using `safety_settings` in `GenerateContentConfig`. See the archived version for code examples.

#### Safety filtering categories

In addition to these adjustable categories (available via `generateContent`), the API has built-in protections against core harms that are always blocked.

#### Adjusting safety with generateContent

Due to the model's inherent safety, additional filters are Off by default. You should only adjust these settings if consistently needed for your application.

Safety settings documentation — full reference for safety filters and thresholds

Safety guidance — general considerations when developing with LLMs

generateContent archive — runnable code examples using `generateContent` safety settings

## Search grounding · Streaming · System instructions

### Search grounding

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Search_Grounding.ipynb)

#### Grounding using Search as a tool

In this notebook you will learn how to use the new Google Search tool available in the Gemini models, using both the unary API and the Multimodal Live API. Check out the docs to learn more about using Search as a tool.

Note that the previous version of this guide using Gemini models priori to 2.0 and the legacy SDK can still be found here.

#### Install SDK

You'll find more details about the SDK on the documentation or in the Getting started notebook.

```python
import os
from google.colab import userdata

os.environ['GEMINI_API_KEY'] = userdata.get('GEMINI_API_KEY')
```

#### Use Google Search

Search grounding is particularly useful for queries that require current information or external knowledge. Using Google Search, Gemini can access nearly real-time information and better responses. &gt; The response from `interactions.create` contains a list of `steps`. For text responses, access the output via `interaction.steps[-1].content[0].text`.

```python
from IPython.display import display, HTML, Markdown

interaction = client.interactions.create(
    model=MODEL_ID,
    input='What was the latest Indian Premier League match and who won?',
    tools=[{"type": "google_search"}],
)

# Print the text response
model_step = next((s for s in interaction.steps if s.type == "model_output"), None)
if model_step:
    display(Markdown(model_step.content[0].text))
```

The information provided may be outdated, as it is based on a knowledge cutoff. For the most current and authoritative details, please refer to the official Model documentation, which includes the latest knowledge cutoff date.

```python
from IPython.display import display, Markdown

interaction = client.interactions.create(
    model=MODEL_ID,
    input='What was the latest Indian Premier League match and who won?',
)

# Print the response
text_output = next((o for o in interaction.steps if o.type == "model_output"), None)
if text_output:
    display(Markdown(text_output.content[0].text))
```

#### Use search in chat

Start by defining a helper function that you will use to display each part of the returned response.

First try a query that needs realtime information, so you can see how the model performs _without_ Google Search.

```python
turn_1 = client.interactions.create(
    model=MODEL_ID,
    input='Who won the most recent Australian Open?',
)

text_output = next((o for o in turn_1.steps if o.type == "model_output"), None)
if text_output:
    display(Markdown(text_output.content[0].text))
```

Now set up a new chat session that uses the `google_search` tool. The `show_parts` helper will display the text output as well as any Google Search queries used in the results.

```python
search_turn_1 = client.interactions.create(
    model=MODEL_ID,
    input='Who won the most recent Australian Open?',
    tools=[{"type": "google_search"}],
)

for step in search_turn_1.steps:
    if step.type == "model_output":
        display(Markdown(step.content[0].text))
```

As you are using a `chat` session, you can ask the model follow-up questions too.

```python
search_turn_2 = client.interactions.create(
    model=MODEL_ID,
    input='Who scored the goals?',
    previous_interaction_id=search_turn_1.id,
    tools=[{"type": "google_search"}],
)

for step in search_turn_2.steps:
    if step.type == "model_output":
        display(Markdown(step.content[0].text))
```

#### Plot search results

In this example you can see how to use the Google Search tool with code generation in order to plot results.

```python
movie_turn_1 = client.interactions.create(
    model=MODEL_ID,
    input='Search the web and list the top 5 grossing movies in 2024 and their worldwide revenue in USD? Also provide the code to plot this as a bar chart using matplotlib.',
    tools=[{"type": "google_search"}],
)

for step in movie_turn_1.steps:
    if step.type == "model_output":
        display(Markdown(step.content[0].text))
```

First review the supplied code to make sure it does what you expect, then copy it here to try out the chart.

One feature of using a chat conversation to do this is that you can now ask the model to make changes.

```python
movie_turn_2 = client.interactions.create(
    model=MODEL_ID,
    input='Looks great! Can you give the chart a dark theme instead?',
    previous_interaction_id=movie_turn_1.id,
    tools=[{"type": "google_search"}],
)

for step in movie_turn_2.steps:
    if step.type == "model_output":
        display(Markdown(step.content[0].text))
```

Again, always be sure to review code generated by the model before running it.

#### Use search in the Multimodal Live API

The Search tool can be used in a live streaming context to have the model formulate grounded responses during the conversation. The Live API requires the `v1beta` version of the Gemini API while `google-genai` 3.0+ defaults to `v1`, so this section creates a dedicated `live_client` initialized with `http_options={"api_version": "v1beta"}`.

#### Define some helpers

To use the bi-directional streaming API in Colab, you will buffer the audio stream. Define a `play_response` helper function to do the buffering, and once the audio for the current turn has completed, display an IPython audio widget.

As each of the following examples only use a single prompt, also define a `run` helper to wrap the setup and prompt execution steps into a single function call. This helper takes a `config` argument that will be added to the `generation_config`, so that you can toggle the Search tool between examples.

#### Stream with the Search tool

First, execute a query _without_ the Search tool to observe the model's response to a time-sensitive query.

Note that the Multimodal Live API is a 2-way streaming API, but to simplify running in a notebook, each audio response is buffered and played once it has been fully streamed, so you will need to wait a few seconds before the response starts to play.

Now re-run with the Search tool enabled.

If you wish to see the full output that was returned, you can enable `show_output` here and run this cell. It includes the complete audio binary data, so it is off by default.

#### Search with custom tools

In the Multimodal Live API, the Search tool can be used in conjunction with other tools, including function calls that you provide to the model.

In this example, you define a function `set_climate` that takes 2 parameters, `mode` (`hot`, `cold`, etc) and `strength` (0-10), and ask the model to set the climate control based on the live weather in the location you specify.

Now inspect the `tool_call` response(s) you received during the conversation.

Search grounding is not the only way to ground your requests, you can also use YouTube links and URL context. Check the Grounding guide for more info on those capabilities.

For more demos showcasing multi-tool use in the Multimodal Live API, check out the Plotting and Mapping cookbook.

To get started with the Live API with the Python SDK, check out the starter guide.

Also check the other Gemini advanced capabilities (like spatial understanding) that you can find in the Gemini Cookbook.

### Streaming

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Streaming.ipynb)

This notebook demonstrates streaming in the Python SDK. By default, the Python SDK returns a response after the model completes the entire generation process. You can also stream the response as it is being generated, and the model will return chunks of the response as soon as they are generated.

You'll need an API key stored in an environment variable to run this notebook. See the Authentication quickstart for a walkthrough.

#### Handle streaming responses

To stream responses, use `stream=True` when calling `interactions.create`. The response will be an iterator that yields chunks as they are generated.

```python
response = client.interactions.create(
    model=MODEL_ID,
    input='Tell me a story in 300 words about a lonely robot who finds friendship in a most unexpected place.',
    stream=True,
)

for event in response:
    # ContentDelta events contain the streamed text
    if hasattr(event, 'delta') and hasattr(event.delta, 'text') and event.delta.text:
        print(event.delta.text, end="")
```

#### Handle streaming responses asynchronously

To stream responses asynchronously, use `stream=True` with the asynchronous client `client.aio`.

The `client.aio` object provides the exact same API structure as the standard synchronous `client` (e.g., `client.aio.interactions.create` instead of `client.interactions.create`), but uses `async`/`await` to perform non-blocking network requests. This is especially useful in web servers or concurrent applications where you want to process chunks as they arrive without blocking the main execution thread.

```python
response = await client.aio.interactions.create(
    model=MODEL_ID,
    input="Write a cute story about cats and dogs in 200 words",
    stream=True,
)

async for event in response:
    if hasattr(event, 'delta') and hasattr(event.delta, 'text') and event.delta.text:
        print(event.delta.text, end="")
```

Here's a simple example of using the async streaming API:

```python
import asyncio


async def get_response():
    response = await client.aio.interactions.create(
        model=MODEL_ID,
        input="Tell me about the history of the internet in 200 words.",
        stream=True,
    )
    async for event in response:
        if hasattr(event, 'delta') and hasattr(event.delta, 'text') and event.delta.text:
            print(event.delta.text, end="")

await get_response()
```

Asynchronous requests — learn how to make multiple requests concurrently using `client.aio`.

Counting tokens — see how to check token usage for your prompts and files.

Interactions API documentation — explore the full capabilities of multi-turn interactions.

### System instructions

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/System_instructions.ipynb)

System instructions allow you to steer the behavior of the model. By setting the system instruction, you are giving the model additional context to understand the task, provide more customized responses, and adhere to guidelines over the user interaction. Product-level behavior can be specified here, separate from prompts provided by end users.

This notebook shows you how to provide a system instruction when generating content.

#### Multi-turn conversations

Multi-turn conversations work naturally with the Interactions API. You chain interactions using `previous_interaction_id`, and the system instruction is carried through automatically.

```python
turn_1 = client.interactions.create(
    model=MODEL_ID,
    input="Good day fine chatbot",
    system_instruction=system_prompt,
)

print(turn_1.steps[-1].content[0].text)
```

#### Code generation

Below is an example of setting the system instruction when generating code.

```python
system_prompt = """
    You are a coding expert that specializes in front end interfaces. When I describe a component
    of a website I want to build, please return the HTML with any CSS inline. Do not give an
    explanation for this code."
"""
```

Please note that system instructions can help guide the model to follow instructions, but they do not fully prevent jailbreaks or leaks. At this time, it is recommended exercising caution around putting any sensitive information in system instructions.

## Video understanding · File API · Rest

### Video understanding

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Video_understanding.ipynb)

#### Video understanding with Gemini

Gemini has from the beginning been a multimodal model, capable of analyzing all sorts of medias using its long context window.

Gemini models bring video analysis to a whole new level as illustrated in this video.

This notebook will show you how to easily use Gemini to perform the same kind of video analysis. Each of them has different prompts that you can select using the dropdown, also feel free to experiment with your own.

You can also check the live demo and try it on your own videos on AI Studio.

#### Setup

Expand the section if you are curious, but you can also just run it (it should take a couple of minutes since there are large files) and go straight to the examples.

#### Select the Gemini model

Select the Gemini model you want to use for video understanding.

```python
MODEL_ID = "gemini-helium"  # @param ["gemini-4-carbon", "gemini-4-argon", "gemini-4-neon", "gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"] {"allow-input": true, "isTemplate": true}
```

#### Get sample videos

You will start with uploaded videos, as it's a more common use-case, but you will also see later that you can also use YouTube videos.

#### Upload the videos

Upload all the videos using the File API. You can find more details about how to use it in the Get Started notebook.

This can take a couple of minutes as the videos will need to be processed and tokenized.

```python
import time

def upload_video(video_file_name):
  video_file = client.files.upload(file=video_file_name)

  while video_file.state == "PROCESSING":
      print('Waiting for video to be processed.')
      time.sleep(10)
      video_file = client.files.get(name=video_file.name)

  if video_file.state == "FAILED":
    raise ValueError(video_file.state)
  print(f'Video processing complete: ' + video_file.uri)

  return video_file

pottery_video = upload_video('Pottery.mp4')
trailcam_video = upload_video('Trailcam.mp4')
post_its_video = upload_video('Post_its.mp4')
user_study_video = upload_video('User_study.mp4')
```

#### Search within videos

Enable agentic video understanding which allows the model to dynamically navigate the video timeline. This capability can improve accuracy while dramatically reducing token usage and costs for video analysis. Find the details in the section below.

First, try using the model to search within your videos and describe all the animal sightings in the trailcam video.

```python
prompt = "For each scene in this video, generate captions that describe the scene along with any spoken text placed in quotation marks. Place each caption into an object with the timecode of the caption in the video."  # @param ["For each scene in this video, generate captions that describe the scene along with any spoken text placed in quotation marks. Place each caption into an object with the timecode of the caption in the video.", "Organize all scenes from this video in a table, along with timecode, a short description, a list of objects visible in the scene (with representative emojis) and an estimation of the level of excitement on a scale of 1 to 10"] {"allow-input":true}

video = trailcam_video # @param ["trailcam_video", "pottery_video", "post_its_video", "user_study_video"] {"type":"raw","allow-input":true}

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "video", "uri": video.uri, "mime_type": video.mime_type},
        {"type": "text", "text": prompt},
    ],
)

Markdown(interaction.output_text)
```

The prompt used is quite a generic one, but you can get even better results if you customize it to your needs (like asking specifically for foxes).

The live demo on AI Studio shows how you can postprocess this output to jump directly to the specific part of the video by clicking on the timecodes. If you are interested, you can check the code of that demo on Github.

#### Extract and organize text

Gemini models can also read what's in the video and extract it in an organized way. You can even use Gemini reasoning capabilities to generate new ideas for you.

```python
prompt = "Transcribe the sticky notes, organize them and put it in a table. Can you come up with a few additional user stories of your own?"

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "video", "uri": post_its_video.uri, "mime_type": post_its_video.mime_type},
        {"type": "text", "text": prompt},
    ],
)

Markdown(interaction.output_text)
```

#### Structure information

Gemini is not only able to read text but also to reason and structure about real world objects. Like in this video about a display of ceramics with handwritten prices and notes.

```python
prompt = "Give me a table of my items and notes" # @param ["Give me a table of my items and notes", "Is this a house or an office?", "Give me a list of all the items you can see there, with their descriptions"] {"allow-input":true}

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "video", "uri": user_study_video.uri, "mime_type": user_study_video.mime_type},
        {"type": "text", "text": prompt},
    ],
)

Markdown(interaction.output_text)
```

As you can see, Gemini is able to grasp to with item corresponds each note, including the last one.

#### Analyze screen recordings for key moments

You can also use the model to analyze screen recordings. Let's say you're doing user studies on how people use your product, so you end up with lots of screen recordings, like this one, that you have to manually comb through. With just one prompt, the model can describe all the actions in your video.

```python
prompt = "Generate a paragraph that summarizes this video. Keep it to 3 to 5 sentences with corresponding timestamps"

interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "video", "uri": pottery_video.uri, "mime_type": pottery_video.mime_type},
        {"type": "text", "text": prompt},
    ],
)

Markdown(interaction.output_text)
```

#### Analyze youtube videos

On top of using your own videos you can also ask Gemini to get a video from YouTube and analyze it. He's an example using the keynote from Google IO 2023. Guess what the main theme was?

```python
interaction = client.interactions.create(
    model=MODEL_ID,
    input=[
        {"type": "text", "text": "Find all the instances where Sundar says \"AI\". Provide timestamps and broader context for each instance."},
        {"type": "video", "uri": "https://www.youtube.com/watch?v=ixRanV-rdAQ"},
    ],
)

Markdown(interaction.output_text)
```

#### Agentic video understanding

Gemini models support three video processing modes: auto, static, and agentic. Gemini Helium (`gemini-helium`) defaults to auto processing on supported Google GenAI SDK versions (`google-genai&gt;=2.34.0`), while earlier Gemini models default to static processing (extracting frames at 1 FPS). Gemini Helium, Gemini 4 Carbon, 4 Neon, 4 Argon, 4 Hydrogen, 3.8 Flash, 3.6 Flash, and 3.5 Flash Lite all support agentic video understanding and auto routing, where the model dynamically explores the video timeline, selectively inspecting transcripts and adaptively adjusting frame rates and resolution on the fly based on your prompt.

Think (Plan): The model assesses your prompt and video metadata to plan which modality to explore first (such as searching speech transcripts before inspecting visual frames).

Act (Targeted inspection): The model calls internal tools to jump directly to candidate timestamps, performing sub-second temporal zooming and adjusting frame sampling density on the fly.

Observe (Synthesize): The model evaluates the extracted video frames, verifies whether it has sufficient information, and either answers or conducts a further targeted search.

#### Set the processing mode

To verify that agentic processing was used, inspect `interaction.steps`. The presence of `processing_call` and `processing_result` indicates that the model dynamically navigated the video.

### File API

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/file-api/README.md)

#### Background

The Gemini File API provides a simple way for developers to upload files and use them with the Gemini API in multimodal scenarios. This repository shows how to use the File API to upload an image and include it in a `GenerateContent` call to the Gemini API.

The File API is currently in beta and is only available in certain regions.

#### cURL Bash Script Sample

The following script will upload a file given the file path.

```
bash ./sample.sh -a "<YOUR_KEY>" -i "sample_data/gemini_logo.png" -d "Gemini logo"
```

### Rest

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/rest/README.md)

#### Call the Gemini API with cURL

These examples show you how to call the Gemini API using `curl`. You can run them in Colab, or copy/paste the commands into your terminal.

## Websockets · Genai · Models · Chats

### Websockets

[Source · google-gemini/cookbook](https://github.com/google-gemini/cookbook/blob/main/quickstarts/websockets/README.md)

#### Gemini websockets Cookbook

This is a collection of websocket-specific examples and quickstarts for using the Gemini Live model.

Python users should build using the Google GenAI SDK to access the Multimodal Live API, but as the underlying API is served over secure websockets, the following examples have been provided to help you understand how the protocol works.

To learn about what’s new in the recent Gemini model release and the new Google GenAI SDKs, check out the Gemini model page. To start experimenting with the model now, head to Google AI Studio for prompting or to the Multimodal Live API demo to try the new Live capabilities.

Explore Gemini’s capabilities on your own local machine.

Live API starter script - A locally runnable Python script using websockets that supports streaming audio in and audio + video out from your machine

Bash Websocket example - A bash script using `websocat` to interact with the Live API in a shell context

Explore Gemini’s capabilities through the following notebooks you can run through Google Colab.

Live API starter - Overview of the Multimodal Live API using websockets

Live API tool use - Overview of tool use in the Live API with websockets

Live API streaming in Colab - Interactive streaming with the Live API in Colab

Lyria RealTime websockets - *(Deprecated — `lyria-realtime-exp` retires December 15, 2026; use Lyria 4 for music generation and editing.)* Real-time music generation using websockets

### Genai · Models

[Source · google-genai 3.12.0](https://pypi.org/project/google-genai/3.12.0/)

Module file · `google/genai/models.py`

**`Models.recontext_image`**

`model` — The model to use.

`source` — An object containing the source inputs (prompt, person_image, product_images) for image recontext. prompt is behind an allowlist. person_image is required. product_images is required. Only one product image is supported currently.

**`Models.segment_image`**

Segments an image, creating a mask of a specified area.

`source` — An object containing the source inputs (prompt, image, scribble_image) for image segmentation. The prompt is required for prompt mode and semantic mode, disallowed for other modes. scribble_image is required for the interactive mode, disallowed for other modes.

**`Models.count_tokens`**

Counts the number of tokens in the given content.

Multimodal input is supported for Gemini models.

`model` — The model to use for counting tokens.

`config` — The configuration for counting tokens.

**`Models.compute_tokens`**

list of tokens and list of token ids.

This method is not supported by the Gemini Developer API.

**`Models.embed_content`**

Calculates embeddings for the given contents.

`contents` — The contents to embed.

`config` — Optional configuration for embeddings.

**`Models.generate_content`**

Makes an API request to generate content using a model.

For the `model` parameter, supported formats for Gemini platform API include: - The Gemini model ID, for example: 'gemini-3.8-flash' - The full resource name starts with 'projects/', for example: 'projects/my-project-id/locations/us-central1/publishers/google/models/gemini-3.8-flash' - The partial resource name with 'publishers/', for example: 'publishers/google/models/gemini-3.8-flash' or - `/` separated publisher and model name, for example: 'google/gemini-3.8-flash'

For the `model` parameter, supported formats for Gemini API include: - The Gemini model ID, for example: 'gemini-3.8-flash' - The model name starts with 'models/', for example: 'models/gemini-3.8-flash' - For tuned models, the model name starts with 'tunedModels/', for example: 'tunedModels/1234567890123456789'

Some models support multimodal input and output.

Built-in MCP support is an experimental feature.

**`Models.generate_content_stream`**

Makes an API request to generate content using a model and yields the model's response in chunks.

**`Models.generate_images`**

Generates images based on a text description and configuration.

`prompt` — A text description of the images to generate.

**`Models.edit_image`**

Edits an image based on a text description and configuration.

**`Models.upscale_image`**

Makes an API request to upscale a provided image.

`image` — The input image for upscaling.

`upscale_factor` — The factor to upscale the image (x2 or x4).

**`Models.generate_videos`**

Generates videos based on an input (text, image, or video) and configuration.

The following use cases are supported: 1. Text to video generation. 2a. Image to video generation (additional text prompt is optional). 2b. Image to video generation with frame interpolation (specify last_frame in config). 3. Video extension (additional text prompt is optional)

`prompt` — The text prompt for generating the videos. Optional for image to video and video extension use cases. This argument is deprecated, please use source instead.

`image` — The input image for generating the videos. Optional if prompt is provided. This argument is deprecated, please use source instead.

`video` — The input video for video extension use cases. Optional if prompt or image is provided. This argument is deprecated, please use source instead.

`source` — The input source for generating the videos (prompt, image, and/or video)

**`Models.list`**

Makes an API request to list the available models.

If `query_base` is set to True in the config or not set (default), the API will return all available base models. If set to False, it will return all tuned models.

`config` — Configuration for retrieving models.

### Chats

[Source · google-genai 3.12.0](https://pypi.org/project/google-genai/3.12.0/)

Module file · `google/genai/chats.py`

**`Chat.send_message`**

Sends the conversation history with the additional message and returns the model's response.

`message` — The message to send to the model.

`config` — Optional config to override the default Chat config for this request.

**`Chat.send_message_stream`**

Sends the conversation history with the additional message and yields the model's response in chunks.

Yields: The model's response in chunks.

**`Chats`**

A util class to create chat sessions.

**`Chats.create`**

Creates a new chat session.

`model` — The model to use for the chat.

`config` — The configuration to use for the generate content request.

`history` — The history to use for the chat.

**`AsyncChat.send_message`**

Sends the conversation history with the additional message and returns model's response.

**`AsyncChats`**

A util class to create async chat sessions.

## Files · Batches

### Files

[Source · google-genai 3.12.0](https://pypi.org/project/google-genai/3.12.0/)

Module file · `google/genai/files.py`

**`Files.get`**

Retrieves the file information from the service.

`name` — The name identifier for the file to retrieve.

`config` — Optional, configuration for the get method.

**`Files.upload`**

Calls the API to upload a file using a supported file service.

`Args` — IOBase object, it must be opened in blocking (the default) mode and binary mode. In other words, do not use non-blocking mode or text mode. The given stream must be seekable, that is, it must be able to call `seek()` on 'path'.

`config` — Optional parameters to set `display_name`, `mime_type`, and `name`.

**`Files.download`**

Downloads a file's data from storage.

Files created by `upload` can't be downloaded. You can tell which files are downloadable by checking the `source` or `download_uri` property.

`Note` — When destination is None, this method returns the data as bytes. For `Video` and `GeneratedVideo` objects, if destination is None, it also sets the `video_bytes` property on the `Video` object. When destination is provided, chunks are streamed directly to disk or the writable stream without loading the full file into memory, and None is returned.

`file` — A file name, uri, or file object identifying which file to download.

`destination` — Optional, a local file path or writable binary stream to write the file directly to in chunks, avoiding holding the full file in memory.

`bytes` — The file data as bytes if destination is None; otherwise None.

**`Files.register_files`**

Registers gcs files with the file service.

**`Files.list`**

Lists all files from the service.

`config` — Optional, configuration for the list method.

**`AsyncFiles.upload`**

Calls the API to upload a file asynchronously using a supported file service.

**`AsyncFiles.download`**

Downloads a file's data from the file service asynchronously.

The Gemini platform implementation of the API does not include the file service.

Files created by `upload` can't be downloaded. You can tell which files are downloadable by checking the `download_uri` property.

**`AsyncFiles.list`**

Lists all files from the service asynchronously.

### Batches

[Source · google-genai 3.12.0](https://pypi.org/project/google-genai/3.12.0/)

Module file · `google/genai/batches.py`

**`Batches.get`**

`name` — A fully-qualified BatchJob resource name or ID.

**`Batches.cancel`**

Cancels a batch job.

Only available for batch jobs that are running or pending.

**`Batches.create`**

Creates a batch job.

`model` — The model to use for the batch job.

`src` — The source of the batch job. Currently Gemini platform supports GCS URI(-s) or BigQuery URI. Example: "gs://path/to/input/data" or "bq://projectId.bqDatasetId.bqTableId". Gemini Developer API supports List of inlined_request, or file name. Example: "files/file_name".

`config` — Optional configuration for the batch job.

**`Batches.create_embeddings`**

Experimental Creates an embedding batch job.

`src` — Gemini Developer API supports List of inlined_request, or file name.

**`Batches.list`**

`config` — Optional configuration for the list request.

**`AsyncBatches.create`**

Creates a batch job asynchronously.

`src` — The source of the batch job. Currently Gemini platform supports GCS URI(-s) or BigQuery URI. Example: "gs://path/to/input/data" or "bq://projectId.bqDatasetId.bqTableId". Gemini Develop API supports List of inlined_request, or file name. Example: "files/file_name".

**`AsyncBatches.create_embeddings`**

Experimental Creates an asynchronously embedding batch job.

`src` — Gemini Developer API supports inlined_requests, or file name.

**`AsyncBatches.list`**

Lists batch jobs asynchronously.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- googleapis/python-genai contributors — Apache 2.0
- google-gemini/cookbook contributors — Apache 2.0
- google-genai 3.12.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
