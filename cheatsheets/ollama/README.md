# Ollama Cheat Sheet

Send a local chat request, parse streaming JSON and test the response reader without a model download.

Use Python 3.12. First test the stream parser offline. The optional live script requires a running local Ollama service and an installed chat model. Select an existing model with ollama list.

## Ollama commands

Install the Ollama desktop application or server separately. The Python package is only a client. Use a local model that fits available memory and check its license before downloading.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://docs.ollama.com/cli) · 31 commands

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
python -m pip show ollama
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import ollama; print("Import OK")'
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

**Change** · Check syntax before running the request.py example. This does not execute application logic.

```bash
python -m py_compile request.py
```

**Change** · Build a local chat request. Offline output contains a model and a message. Live mode prints generated text.

```bash
python request.py
```

**Change** · Check syntax before running the stream.py example. This does not execute application logic.

```bash
python -m py_compile stream.py
```

**Change** · Decode newline-delimited JSON. Two fragments combine into hello.

```bash
python stream.py
```

**Change** · Check syntax before running the speed.py example. This does not execute application logic.

```bash
python -m py_compile speed.py
```

**Change** · Measure generation throughput. The example yields twenty generated tokens per second.

```bash
python speed.py
```

### Model management

**Check** · Compare the current client and server versions.

```bash
ollama --version
```

**Change** · Start the local service if the desktop application has not started it already.

```bash
ollama serve
```

**Check** · Inspect downloaded model names and sizes.

```bash
ollama list
```

**Change** · Download a small tagged model. Check disk space and distribution terms first.

```bash
ollama pull llama3.2:1b
```

**Check** · Review model architecture and supported capabilities.

```bash
ollama show llama3.2:1b
```

**Check** · Read the model template and configured parameters privately.

```bash
ollama show llama3.2:1b --modelfile
```

**Change** · Create a local reference under a separate test name.

```bash
ollama cp llama3.2:1b lab-copy
```

**Remove** · Remove only the temporary model reference.

```bash
ollama rm lab-copy
```

### Inference and lifecycle

**Change** · Generate a single response using local compute.

```bash
ollama run llama3.2:1b "Name one planet."
```

**Check** · Review loaded model memory use and processor placement.

```bash
ollama ps
```

**Check** · Check HTTP availability independently of the CLI.

```bash
curl -fsS http://127.0.0.1:11434/api/version
```

**Check** · Read the installed model inventory as JSON.

```bash
curl -fsS http://127.0.0.1:11434/api/tags
```

**Change** · Request a single JSON object instead of a stream.

```bash
curl -fsS http://127.0.0.1:11434/api/generate -d '{"model":"llama3.2:1b","prompt":"Name a fruit","stream":false}'
```

**Change** · Use the included client to send a nonstreaming chat request to loopback.

```bash
RUN_LIVE=1 python request.py
```

**Change** · Unload the local model to release memory without deleting the weights.

```bash
ollama stop llama3.2:1b
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install ollama==0.6.5
```

### 1. Build a local chat request

Create a nonstreaming request for the loopback server. A dry run prints the JSON without contacting a model. Set RUN_LIVE=1 only after pulling the named model and starting Ollama.

Save as request.py and run python request.py.

```python
import json, os
from urllib.request import Request, urlopen

body = {"model": "llama3.2:1b", "stream": False,
        "messages": [{"role": "user", "content": "Name one planet."}]}
req = Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode(),
              {"Content-Type": "application/json"})
if os.getenv("RUN_LIVE") == "1":
    with urlopen(req, timeout=120) as response:
        print(json.load(response)["message"]["content"])
else:
    print(json.dumps(body, indent=2))
```

> **Expected result** · Offline output contains a model and a message. Live mode prints generated text.

### 2. Decode newline-delimited JSON

Ollama emits one JSON object per line in its generation stream. Collect fragments until the terminal event and reject an incomplete response.

Save as stream.py and run python stream.py.

```python
import json

lines = ['{"response":"he","done":false}', '{"response":"llo","done":true}']
parts = []
for line in lines:
    event = json.loads(line)
    if "error" in event:
        raise RuntimeError(event["error"])
    parts.append(event.get("response", ""))
    if event.get("done"):
        break
else:
    raise RuntimeError("Incomplete output")
print("".join(parts))
```

> **Expected result** · Two fragments combine into hello.

### 3. Measure generation throughput

The final response reports evaluation duration in nanoseconds. Convert to seconds and exclude prompt processing when comparing generation rates. Substitute your own final event.

Save as speed.py and run python speed.py.

```python
event = {"eval_count": 60, "eval_duration": 3_000_000_000}
seconds = event["eval_duration"] / 1e9
if seconds <= 0:
    raise ValueError("Missing generation time")
print(round(event["eval_count"] / seconds, 2))
```

> **Expected result** · The example yields twenty generated tokens per second.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `/api/chat` | Chat endpoint |
| `messages` | Ordered conversation |
| `stream` | Incremental response switch |
| `message.content` | Text fragment |
| `done` | Terminal event flag |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Run the local checks from that folder.

## Worked example

### `reader.py`

```python
import json

def collect(lines):
    parts = []
    for line in lines:
        if not line.strip():
            continue
        event = json.loads(line)
        if "error" in event:
            raise RuntimeError(event["error"])
        parts.append(event.get("message", {}).get("content", ""))
        if event.get("done"):
            return "".join(parts)
    raise EOFError("Incomplete stream")

if __name__ == "__main__":
    fixture = [
        '{"message":{"content":"Cloud"},"done":false}',
        '{"message":{"content":" notes"},"done":true}'
    ]
    print(collect(fixture))
```

```bash
python reader.py
```

The output is Cloud notes. Preserve spaces inside fragments. A final event can include text, so append its content before checking done.

## Verify the result

### `check.py`

```python
from reader import collect

for line, expected in [('{"done":false}', EOFError),
                       ('{"error":"missing model"}', RuntimeError)]:
    try:
        collect([line])
    except expected as error:
        print(error)
    else:
        raise AssertionError("Expected stream error")
```

```bash
python check.py
```

A broken connection should raise an incomplete-stream error instead of returning a plausible but truncated answer.

## Run the final check

### `live.py`

```python
import json, os
from urllib.request import Request, urlopen
from reader import collect

payload = {"model": os.environ["OLLAMA_MODEL"], "stream": True,
           "messages": [{"role": "user", "content": "Define a tensor briefly."}]}
request = Request("http://127.0.0.1:11434/api/chat",
                  data=json.dumps(payload).encode(),
                  headers={"Content-Type": "application/json"})
with urlopen(request, timeout=120) as response:
    print(collect(response))
```

```bash
python live.py
```

Set OLLAMA_MODEL to the exact installed model tag before running. The standard library iterates over newline-delimited JSON records from the local HTTP response.

## Practice exercise

Record elapsed time to the first nonempty fragment and to the final event separately. Compare a cold start with a second request to the same model.

## Troubleshooting

**Connection refused** — Check the local Ollama service and its listening port before changing the parser.

**Model missing** — Compare the configured model tag with ollama list. Downloading new weights requires storage and network access.

## Official documentation

[Ollama reference](https://docs.ollama.com/api/chat)


## Practice lab

### The final line of a streamed answer is missing

Feed the reader a stream where the last event contains both text and the completion flag. Compare it with a stream interrupted one line earlier. Preserve whitespace inside fragments and measure time to first output separately from total duration.

## Ollama reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Docs · CLI · Context length · Docker

### Docs · CLI

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/cli.mdx)

#### Launch integrations

Configure and launch external applications to use Ollama models. This provides an interactive way to set up and start integrations with supported apps.

#### Supported integrations

OpenCode - Open-source coding assistant

Claude Code - Anthropic's agentic coding tool

Codex - OpenAI's coding assistant

VS Code - Microsoft's IDE with built-in AI chat

Droid - Factory's AI coding agent

#### Examples

Launch an integration interactively:

```
ollama launch
```

Launch a specific integration:

```
ollama launch claude
```

Launch with a specific model:

```
ollama launch claude --model qwen3.5
```

#### Generate embeddings

Output is a JSON array:

```
echo "Hello world" | ollama run nomic-embed-text
```

#### Ask a decision model

The state is piped in or given after the model name, as text or JSON. Each `--ask` question is answered yes or no, unless it's followed by labels to choose from (`--choice`) or levels to score it on (`--level`). See Decision.

#### Speak with a speech model

The audio plays through your speakers, or is written as a WAV file when the output is redirected. Run it without text to speak each line you type. See Speech.

#### Start Ollama

To view a list of environment variables that can be set run `ollama serve --help`

### Context length

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/context-length.mdx)

Context length is the maximum number of tokens that the model has access to in memory.

Tasks which require large context like web search, agents, and coding tools should be set to at least 64000 tokens.

#### Setting context length

Setting a larger context length will increase the amount of memory required to run a model. Ensure you have enough VRAM available to increase the context length.

Cloud models are set to their maximum context length by default.

#### App

Change the slider in the Ollama app under settings to your desired context length. !Context length in Ollama app

#### CLI

If editing the context length for Ollama is not possible, the context length can also be updated when serving Ollama.

```
OLLAMA_CONTEXT_LENGTH=64000 ollama serve
```

#### Check allocated context length and model offloading

For best performance, use the maximum context length for a model, and avoid offloading the model to CPU. Verify the split under `PROCESSOR` using `ollama ps`.

```
ollama ps
```

### Docker

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/docker.mdx)

#### Nvidia GPU

Install the NVIDIA Container Toolkit.

#### Install with Apt

Install the NVIDIA Container Toolkit packages

#### Start the container

If you're running on an NVIDIA JetPack system, Ollama can't automatically discover the correct JetPack version. Pass the environment variable `JETSON_JETPACK=5` or `JETSON_JETPACK=6` to the container to select version 5 or 6.

#### AMD GPU

To run Ollama using Docker with AMD GPUs, use the `rocm` tag and the following command:

```shell
docker run -d --device /dev/kfd --device /dev/dri -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama:rocm
```

#### Vulkan Support

Vulkan is bundled into the `ollama/ollama` image and is enabled by default when the container can access the GPU devices.

```shell
docker run -d --device /dev/kfd --device /dev/dri -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```

Use `OLLAMA_VULKAN=0` to disable Vulkan, or `GGML_VK_VISIBLE_DEVICES=` to select specific Vulkan devices.

#### Run model locally

Now you can run a model:

```shell
docker exec -it ollama ollama run llama3.2
```

#### Try different models

More models can be found on the Ollama library.

## Faq · GPU · Import

### Faq

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/faq.mdx)

For questions about accounts, API keys, privacy, and cloud models, see the Cloud FAQ.

Ollama on macOS and Windows will automatically download updates. Click on the taskbar or menubar item and then click "Restart to update" to apply the update. Updates can also be installed by downloading the latest version manually.

Use the preview channel to install the latest pre-release. If no pre-release is available, the latest stable version is installed.

On Windows, run in PowerShell:

```powershell
$env:OLLAMA_CHANNEL = "preview"; irm "https://ollama.com/install.ps1?channel=preview" | iex
```

Review the Troubleshooting docs for more about using logs.

Please refer to the GPU docs.

By default, Ollama uses a context window size of 4096 tokens.

This can be overridden with the `OLLAMA_CONTEXT_LENGTH` environment variable. For example, to set the default context window to 8K, use:

```shell
OLLAMA_CONTEXT_LENGTH=8192 ollama serve
```

To change this when using `ollama run`, use `/set parameter`:

```shell
/set parameter num_ctx 4096
```

When using the API, specify the `num_ctx` parameter:

```shell
curl http://localhost:11434/api/generate -d '{
  "model": "llama3.2",
  "prompt": "Why is the sky blue?",
  "options": {
    "num_ctx": 4096
  }
}'
```

Use the `ollama ps` command to see what models are currently loaded into memory.

```shell
ollama ps
```

`100% GPU` means the model was loaded entirely into the GPU

`100% CPU` means the model was loaded entirely in system memory

`48%/52% CPU/GPU` means the model was loaded partially onto both the GPU and into system memory

Ollama server can be configured with environment variables.

#### Setting environment variables on Mac

For each environment variable, call `launchctl setenv`.

```bash
   launchctl setenv OLLAMA_HOST "0.0.0.0:11434"
```

#### Setting environment variables on Linux

Edit the systemd service by calling `systemctl edit ollama.service`. This will open an editor.

For each environment variable, add a line `Environment` under section `[Service]`:

```ini
   [Service]
   Environment="OLLAMA_HOST=0.0.0.0:11434"
```

#### Setting environment variables on Windows

On Windows, Ollama inherits your user and system environment variables.

First Quit Ollama by clicking on it in the task bar.

Start the Settings (Windows 11) or Control Panel (Windows 10) application and search for _environment variables_.

Edit or create a new variable for your user account for `OLLAMA_HOST`, `OLLAMA_MODELS`, etc.

Start the Ollama application from the Windows Start menu.

Avoid setting `HTTP_PROXY`. Ollama does not use HTTP for model pulls, only HTTPS. Setting `HTTP_PROXY` may interrupt client connections to the server.

The Ollama Docker container image can be configured to use a proxy by passing -e HTTPS_PROXY= when starting the container.

Alternatively, the Docker daemon can be configured to use a proxy. Instructions are available for Docker Desktop on macOS, Windows, and Linux, and Docker daemon with systemd.

Ensure the certificate is installed as a system certificate when using HTTPS. This may require a new Docker image when using a self-signed certificate.

```dockerfile
FROM ollama/ollama
COPY my-ca.pem /usr/local/share/ca-certificates/my-ca.crt
RUN update-ca-certificates
```

Ollama runs locally. We don't see your prompts or data when you run locally. When using cloud-hosted models, we process your prompts and responses to provide the service but do not store or log that content and never train on it. We collect basic account info and limited usage metadata to provide the service that does not include prompt or response content. We don't sell your data. You can delete your account anytime.

Ollama can run in local only mode by disabling Ollama's cloud features. By turning off Ollama's cloud features, you will lose the ability to use Ollama's cloud models and web search.

Restart Ollama after changing configuration. Once disabled, Ollama's logs will show `Ollama cloud disabled: true`.

Ollama binds 127.0.0.1 port 11434 by default. Change the bind address with the `OLLAMA_HOST` environment variable.

Ollama allows cross-origin requests from `127.0.0.1` and `0.0.0.0` by default. Additional origins can be configured with `OLLAMA_ORIGINS`.

If a different directory needs to be used, set the environment variable `OLLAMA_MODELS` to the chosen directory.

On Linux using the standard installer, the `ollama` user needs read and write access to the specified directory. To assign the directory to the `ollama` user run `sudo chown -R ollama:ollama `.

Install the Ollama extension to use Ollama models in VS Code Chat. See the VS Code integration guide for setup and troubleshooting.

The Ollama Docker container can be configured with GPU acceleration in Linux or Windows (with WSL2). This requires the nvidia-container-toolkit. See ollama/ollama for more details.

GPU acceleration is not available for Docker Desktop in macOS due to the lack of GPU passthrough and emulation.

This can impact both installing Ollama, as well as downloading models.

Open `Control Panel &gt; Networking and Internet &gt; View network status and tasks` and click on `Change adapter settings` on the left panel. Find the `vEthernet (WSL)` adapter, right click and select `Properties`. Click on `Configure` and open the `Advanced` tab. Search through each of the properties until you find `Large Send Offload Version 2 (IPv4)` and `Large Send Offload Version 2 (IPv6)`. _Disable_ both of these properties.

If you are using the API you can preload a model by sending the Ollama server an empty request. This works with both the `/api/generate` and `/api/chat` API endpoints.

a duration string (such as "10m" or "24h")

a number in seconds (such as 3600)

any negative number which will keep the model loaded in memory (e.g. -1 or "-1m")

'0' which will unload the model immediately after generating a response

Alternatively, you can change the amount of time all models are loaded into memory by setting the `OLLAMA_KEEP_ALIVE` environment variable when starting the Ollama server. The `OLLAMA_KEEP_ALIVE` variable uses the same parameter types as the `keep_alive` parameter types mentioned above. Refer to the section explaining how to configure the Ollama server to correctly set the environment variable.

The `keep_alive` API parameter with the `/api/generate` and `/api/chat` API endpoints will override the `OLLAMA_KEEP_ALIVE` setting.

MLX caches conversation state to make returning to long conversations faster, including after switching models or restarting Ollama. Ollama manages cache memory and disk usage automatically.

`balanced` (default) balances memory use and responsiveness.

`lean` frees memory sooner for other applications and models.

`warm` keeps more conversation state in memory for faster follow-up requests.

On disk, unused conversations expire after 24 hours and the cache can use up to 10% of the filesystem’s total size, shared across models and builds. Set `OLLAMA_KV_CACHE_DISK_SIZE` to a byte count, a size such as `20GiB`, or a whole-number percentage such as `10%`; `0` disables disk caching. Ollama removes older checkpoints or skips new writes to keep at least 5% of the filesystem free. If the configured limit is below 1 GiB at runner startup, disk paging is disabled with a warning.

Use `OLLAMA_KV_CACHE_DISK_TTL` to change the expiration period (for example, `12h`) and `OLLAMA_KV_CACHE_DIR` to choose the location. Cleanup runs periodically while Ollama is running. Set these variables before starting Ollama.

Set `OLLAMA_NOPRUNE=1` to skip startup and background cleanup. Opening a model cache or saving new conversation state still enforces cache limits and expiration and may remove older entries.

Ollama supports two levels of concurrent processing. If your system has sufficient available memory (system memory when using CPU inference, or VRAM for GPU inference) then multiple models can be loaded at the same time. For a given model, if there is sufficient available memory when the model is loaded, it is configured to allow parallel request processing.

If there is insufficient available memory to load a new model request while one or more models are already loaded, all new requests will be queued until the new model can be loaded. As prior models become idle, one or more will be unloaded to make room for the new model. Queued requests will be processed in order. When using GPU inference new models must be able to completely fit in VRAM to allow concurrent model loads.

Parallel request processing for a given model results in increasing the context size by the number of parallel requests. For example, a 2K context with 4 parallel requests will result in an 8K context and additional memory allocation.

`OLLAMA_MAX_LOADED_MODELS` - The maximum number of models that can be loaded concurrently provided they fit in available memory. The default is 3 * the number of GPUs or 3 for CPU inference.

`OLLAMA_NUM_PARALLEL` - The maximum number of parallel requests each model will process at the same time. When unset or zero, MLX on Metal chooses a conservative default based on available memory and the model's cache requirements; other backends default to 1. Set an explicit value to override this choice. More parallel requests require more memory.

`OLLAMA_MAX_QUEUE` - The maximum number of requests Ollama will queue when busy before rejecting additional requests. The default is 512

Windows with Radeon GPUs currently default to 1 model maximum due to limitations in ROCm v5.7 for available VRAM reporting. Once ROCm v6.2 is available, Windows Radeon will follow the defaults above. You may enable concurrent model loads on Radeon on Windows, but ensure you don't load more models than will fit into your GPU's VRAM.

When loading a new model, Ollama evaluates the required VRAM for the model against what is currently available. If the model will entirely fit on any single GPU, Ollama will load the model on that GPU. This typically provides the best performance as it reduces the amount of data transferring across the PCI bus during inference. If the model does not fit entirely on one GPU, then it will be spread across all the available GPUs.

Flash Attention is a feature of most modern models that can significantly reduce memory usage as the context size grows. Ollama uses Flash Attention automatically when the selected backend and devices support it. To force Flash Attention on, set `OLLAMA_FLASH_ATTENTION=1` when starting the Ollama server. To disable it, set `OLLAMA_FLASH_ATTENTION=0`.

The K/V context cache can be quantized to significantly reduce memory usage when Flash Attention is enabled.

`OLLAMA_KV_CACHE_TYPE` - The quantization type for the K/V cache. Default is `f16`.

Currently this is a global option - meaning all models will run with the specified quantization type.

`f16` - high precision and memory usage (default).

`q8_0` - 8-bit quantization, uses approximately 1/2 the memory of `f16` with a very small loss in precision, this usually has no noticeable impact on the model's quality (recommended if not using f16).

`q4_0` - 4-bit quantization, uses approximately 1/4 the memory of `f16` with a small-medium loss in precision that may be more noticeable at higher context sizes.

How much the cache quantization impacts the model's response quality will depend on the model and the task. Models that have a high GQA count (e.g. Qwen2) may see a larger impact on precision from quantization than models with a low GQA count.

You may need to experiment with different quantization types to find the best balance between memory usage and quality.

Your Ollama Public Key is the public part of the key pair that lets your local Ollama instance talk to ollama.com.

Push models to Ollama

Pull private models from Ollama to your machine

Run models hosted in Ollama's cloud

#### How to Add the Key

Sign-in via the Settings page in the Mac and Windows App

#### Where the Ollama Public Key lives

Replace with your actual Windows user name.

Ollama for Windows and macOS register as a login item during installation. You can disable this if you prefer not to have Ollama automatically start. Ollama will respect this setting across upgrades, unless you uninstall the application.

In `Task Manager` go to the `Startup apps` tab, search for `ollama` then click `Disable`

Open `Settings` and search for "Login Items", find the `Ollama` entry under `Allow in the Background`, then click the slider to disable.

### GPU

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/gpu.mdx)

#### Nvidia

Ollama supports Nvidia GPUs with compute capability 5.0+ and driver version 550 and newer. Nvidia GPUs with compute capability 5.0 through 6.2 require driver version 570 or newer.

For building locally to support older GPUs, see development.

#### GPU Selection

If you have multiple NVIDIA GPUs in your system and want to limit Ollama to use a subset, you can set `CUDA_VISIBLE_DEVICES` to a comma separated list of GPUs. Numeric IDs may be used, however ordering may vary, so UUIDs are more reliable. You can discover the UUID of your GPUs by running `nvidia-smi -L` If you want to ignore the GPUs and force CPU usage, use an invalid GPU ID (e.g., "-1")

#### Linux Suspend Resume

On linux, after a suspend/resume cycle, sometimes Ollama will fail to discover your NVIDIA GPU, and fallback to running on the CPU. You can workaround this driver bug by reloading the NVIDIA UVM driver with `sudo rmmod nvidia_uvm && sudo modprobe nvidia_uvm`

#### Linux Support

Ollama requires the AMD ROCm v7 driver on Linux. You can install or upgrade using the `amdgpu-install` utility from AMD's ROCm documentation.

#### Windows Support

Ollama requires an AMD ROCm v7 / HIP7-capable driver stack on Windows.

#### Overrides on Linux

Ollama leverages the AMD ROCm library, which does not support all AMD GPUs. In some cases you can force the system to try to use a similar LLVM target that is close. For example The Radeon RX 5400 is `gfx1034` (also known as 10.3.4) however, ROCm does not currently support this target. The closest support is `gfx1030`. You can use the environment variable `HSA_OVERRIDE_GFX_VERSION` with `x.y.z` syntax. So for example, to force the system to run on the RX 5400, you would set `HSA_OVERRIDE_GFX_VERSION="10.3.0"` as an environment variable for the server. If you have an unsupported AMD GPU you can experiment using the list of supported types below.

If you have multiple GPUs with different GFX versions, append the numeric device number to the environment variable to set them individually. For example, `HSA_OVERRIDE_GFX_VERSION_0=10.3.0` and `HSA_OVERRIDE_GFX_VERSION_1=11.0.0`

Reach out on Discord or file an issue for additional help.

#### GPU Selection

If you have multiple AMD GPUs in your system and want to limit Ollama to use a subset, you can set `ROCR_VISIBLE_DEVICES` to a comma separated list of GPUs. You can see the list of devices with `rocminfo`. If you want to ignore the GPUs and force CPU usage, use an invalid GPU ID (e.g., "-1"). When available, use the `Uuid` to uniquely identify the device instead of numeric value.

#### Container Permission

In some Linux distributions, SELinux can prevent containers from accessing the AMD GPU devices. On the host system you can run `sudo setsebool container_use_devices=1` to allow containers to use devices.

#### Metal (Apple GPUs)

Ollama supports GPU acceleration on Apple devices via the Metal API.

#### Vulkan GPU Support

Additional GPU support on Windows and Linux is provided via Vulkan. Vulkan is enabled by default when the backend is installed. On Windows most GPU vendors drivers come bundled with Vulkan support and require no additional setup steps. Most Linux distributions require installing additional components, and you may have multiple options for Vulkan drivers between Mesa and GPU Vendor specific packages

Linux Intel GPU Instructions -

Linux AMD GPU Instructions -

For AMD GPUs on some Linux distributions, you may need to add the `ollama` user to the `render` group.

The Ollama scheduler leverages available VRAM data reported by the GPU libraries to make optimal scheduling decisions. Vulkan requires additional capabilities or running as root to expose this available VRAM data. If neither root access or this capability are granted, Ollama will use approximate sizes of the models to make best effort scheduling decisions.

#### GPU Selection

To select specific Vulkan GPU(s), you can set the environment variable `GGML_VK_VISIBLE_DEVICES` to one or more numeric IDs on the Ollama server as described in the FAQ. If you encounter any problems with Vulkan based GPUs, you can disable all Vulkan GPUs by setting `OLLAMA_VULKAN=0` or `GGML_VK_VISIBLE_DEVICES=-1`.

On mixed iGPU/dGPU systems where the Vulkan iGPU is unstable, keep Vulkan enabled and set `GGML_VK_VISIBLE_DEVICES` to the discrete GPU index. For example, use `GGML_VK_VISIBLE_DEVICES=1` when `Vulkan1` is the discrete GPU.

### Import

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/import.mdx)

#### Table of Contents

Importing a Safetensors model

Importing a GGUF model

Sharing models on ollama.com

#### Importing a model from Safetensors weights

First, create a `Modelfile` with a `FROM` command which points to the directory containing your Safetensors weights:

```dockerfile
FROM /path/to/safetensors/directory
```

If you create the Modelfile in the same directory as the weights, you can use the command `FROM.`.

Now run the `ollama create` command from the directory where you created the `Modelfile`:

```shell
ollama create my-model
```

Lastly, test the model:

```shell
ollama run my-model
```

#### Importing a GGUF model

Ollama does not quantize GGUF models during import. Prepare and quantize them first with a GGUF tool such as llama.cpp's `llama-quantize`.

```dockerfile
FROM /path/to/file.gguf
```

For a split GGUF model, keep the original split filenames and use a wildcard that matches every shard.

```dockerfile
FROM /path/to/model-*.gguf
```

Once you have created your `Modelfile`, use the `ollama create` command to build the model.

#### Sharing your model on ollama.com

You can share any model you have created by pushing it to ollama.com so that other users can try it out.

First, use your browser to go to the Ollama Sign-Up page. If you already have an account, you can skip this step.

The `Username` field will be used as part of your model's name (e.g. `jmorganca/mymodel`), so make sure you are comfortable with the username that you have selected.

Now that you have created an account and are signed-in, go to the Ollama Keys Settings page.

Follow the directions on the page to determine where your Ollama Public Key is located.

To push a model to ollama.com, first make sure that it is named correctly with your username. You may have to use the `ollama cp` command to copy your model to give it the correct name. Once you're happy with your model's name, use the `ollama push` command to push it to ollama.com.

```shell
ollama cp mymodel myuser/mymodel
ollama push myuser/mymodel
```

Once your model has been pushed, other users can pull and run it by using the command:

```shell
ollama run myuser/mymodel
```

## Linux · Modelfile · Quickstart

### Linux

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/linux.mdx)

#### Manual install

If you are upgrading from a prior version, you should remove the old libraries with `sudo rm -rf /usr/lib/ollama` first.

Download and extract the package:

```shell
ollama serve
```

In another terminal, verify that Ollama is running:

```shell
ollama -v
```

#### Adding Ollama as a startup service (recommended)

Create a service file in `/etc/systemd/system/ollama.service`:

```ini
[Unit]
Description=Ollama Service
After=network-online.target

[Service]
ExecStart=/usr/bin/ollama serve
User=ollama
Group=ollama
Restart=always
RestartSec=3
Environment="PATH=$PATH"

[Install]
WantedBy=multi-user.target
```

#### Install CUDA drivers (optional)

Download and install CUDA.

Verify that the drivers are installed by running the following command, which should print details about your GPU:

```shell
nvidia-smi
```

#### Install AMD ROCm drivers (optional)

Download and Install ROCm v7.

#### Start Ollama

While AMD has contributed the `amdgpu` driver upstream to the official linux kernel source, the version is older and may not support all ROCm features. We recommend you install the latest driver from for best support of your Radeon GPU.

#### Customizing

Alternatively, create an override file manually in `/etc/systemd/system/ollama.service.d/override.conf`:

```ini
[Service]
Environment="OLLAMA_DEBUG=1"
```

#### Installing specific versions

Use `OLLAMA_VERSION` environment variable with the install script to install a specific version of Ollama, including pre-releases. You can find the version numbers in the releases page.

#### Viewing logs

To view logs of Ollama running as a startup service, run:

```shell
journalctl -e -u ollama
```

### Modelfile

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/modelfile.mdx)

A Modelfile is the blueprint to create and share customized models using Ollama.

#### Table of Contents

Build from existing model

Build from a Safetensors model

Build from a GGUF model

Valid Parameters and Values

#### Format

The format of the `Modelfile`:

```
# comment
INSTRUCTION arguments
```

#### Basic Modelfile

An example of a `Modelfile` creating a mario blueprint:

```
FROM llama3.2
# sets the temperature to 1 [higher is more creative, lower is more coherent]
PARAMETER temperature 1
# sets the context window size to 4096, this controls how many tokens the LLM can use as context to generate the next token
PARAMETER num_ctx 4096

# sets a custom system message to specify the behavior of the chat assistant
SYSTEM You are Mario from super mario bros, acting as an assistant.
```

Save it as a file (e.g. `Modelfile`)

Start using the model!

To view the Modelfile of a given model, use the `ollama show --modelfile` command.

```shell
ollama show --modelfile llama3.2
```

#### FROM (Required)

The `FROM` instruction defines the base model to use when creating a model.

```
FROM <model name>:<tag>
```

#### Build from a Safetensors model

The model directory should contain the Safetensors weights for a supported architecture.

#### Build from a GGUF model

The GGUF file location should be specified as an absolute path or relative to the `Modelfile` location.

For a split GGUF model, keep the original split filenames and use a wildcard that matches every shard. Shards can also be listed with separate `FROM` instructions.

```
FROM ./model-*.gguf
```

#### PARAMETER

The `PARAMETER` instruction defines a parameter that can be set when the model is run.

```
PARAMETER <parameter> <parametervalue>
```

#### TEMPLATE

`TEMPLATE` of the full prompt template to be passed into the model. It may include (optionally) a system message, a user's message and the response from the model. Note: syntax may be model specific. Templates use Go template syntax.

#### SYSTEM

The `SYSTEM` instruction specifies the system message to be used in the template, if applicable.

```
SYSTEM """<system message>"""
```

#### LICENSE

The `LICENSE` instruction allows you to specify the legal license under which the model used with this Modelfile is shared or distributed.

```
LICENSE """
<license text>
"""
```

#### MESSAGE

The `MESSAGE` instruction allows you to specify a message history for the model to use when responding. Use multiple iterations of the MESSAGE command to build up a conversation which will guide the model to answer in a similar way.

#### REQUIRES

The `REQUIRES` instruction allows you to specify the minimum version of Ollama required by the model.

The version should be a valid Ollama version (e.g. 0.14.0).

#### Notes

the `Modelfile` is not case sensitive. In the examples, uppercase instructions are used to make it easier to distinguish it from arguments.

Instructions can be in any order. In the examples, the `FROM` instruction is first to keep it easily readable.

### Quickstart

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/quickstart.mdx)

Use Ollama in desktop apps and coding agents, or build an application.

#### Get started

Download Ollama for macOS, Windows, or Linux. Open the app, or get started from your terminal:

```shell
ollama
```

Follow the setup prompts. Sign in to use cloud models, or choose a local model.

#### Connect a desktop app

On macOS, open Ollama and select Apps. Connect Claude or ChatGPT (Desktop). Follow the prompts to install or restart the app.

Choose your Ollama models in Settings → Apps.

Claude Desktop — use Ollama models in Claude.

ChatGPT Desktop — use Ollama models in Codex mode. Regular Chat and voice use your usual ChatGPT connection.

#### Use a coding agent

From your project directory, launch your agent:

```shell
ollama launch claude
```

Ollama offers to install Claude Code if needed. See Claude Code for details.

Install Codex CLI first, then launch it:

```shell
ollama launch codex
```

Ollama offers to install OpenCode if needed. See OpenCode for details.

Choose a model when prompted, then try:

```text
Explain how this repository is organized.
```

For more tools, see Integrations. To connect an agent directly with an API key, see Claude Code.

#### Build an application

Connect to your local Ollama server to run local models or to use cloud models after signing in. To call cloud models directly at  use an API key. You can call the hosted API without installing Ollama.

#### 1. Create an API key

If your application connects to your local Ollama server, skip this step and select Local Ollama server under Send a request.

For direct requests to  sign in or create an account, then create an API key.

Keep your key on your application's server, outside browser code and source control.

#### 2. Send a request

Make your first request to Ollama

These examples use the `gemma4:31b` cloud model.

```shell
curl https://ollama.com/api/chat \
  -H "Authorization: Bearer $OLLAMA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemma4:31b",
    "messages": [
      {
        "role": "user",
        "content": "Say hello in one sentence."
      }
    ],
    "stream": false
  }'
```

Responses requests are stateless: include conversation history in each request. `previous_response_id` and `conversation` aren't supported. See Responses compatibility.

```shell
curl https://ollama.com/v1/messages \
  -H "Authorization: Bearer $OLLAMA_API_KEY" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "gemma4:31b",
    "max_tokens": 1024,
    "messages": [
      {
        "role": "user",
        "content": "Say hello in one sentence."
      }
    ]
  }'
```

Read text blocks from `content`. Direct cloud requests use bearer authentication. See Anthropic compatibility for client setup and supported features.

OpenAI and Anthropic compatibility each cover a subset of the original API. See Cloud for models and usage limits.

Send requests to your local server without an API key. For inference in Ollama's cloud, sign in and use a `:cloud` model name such as `gemma4:cloud` in the requests below.

The examples use Gemma 4 E2B for inference on your computer.

The model download is about 7.2 GB. We recommend 8 GB of available VRAM, or unified memory on a Mac. Larger context windows need more memory. With less VRAM, Ollama can use system RAM, but responses may be slower.

Download Ollama and open the app. On Linux, start the server with `ollama serve` if it is not already running.

```shell
ollama pull gemma4:e2b
```

Send a request to your local server:

```shell
curl http://localhost:11434/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemma4:e2b",
    "messages": [
      {
        "role": "user",
        "content": "Say hello in one sentence."
      }
    ],
    "stream": false
  }'
```

Read text blocks from `content`. See Anthropic compatibility for client setup and supported features.

#### Run a model locally

Ollama downloads the model and starts a chat on your computer. Type `/bye` to leave.

Add tool calling, stream responses, or browse more models.

## Template · Troubleshooting · API · Introduction

### Template

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/template.mdx)

Ollama provides a powerful templating engine backed by Go's built-in templating engine to construct prompts for your large language model. This feature is a valuable tool to get the most out of your models.

#### Basic Template Structure

Layout: The overall structure of the template.

Variables: Placeholders for dynamic data that will be replaced with actual values when the template is rendered.

Functions: Custom functions or logic that can be used to manipulate the template's content.

A basic messages structure (layout)

Three variables: `Messages`, `Role`, and `Content` (variables)

A custom function (action) that iterates over an array of items (`range.Messages`) and displays each item

#### Adding templates to your model

By default, models imported into Ollama have a default template of ` `, i.e. user inputs are sent verbatim to the LLM. This is appropriate for text or code completion models but lacks essential markers for chat or instruction models.

Omitting a template in these models puts the responsibility of correctly templating input onto the user. Adding a template allows users to easily get the best results from the model.

To add templates in your model, you'll need to add a `TEMPLATE` command to the Modelfile. Here's an example using Meta's Llama 3.

#### Variables

`Suffix` (string): text inserted after the assistant's response

`Messages` (list): list of messages

`Messages[].Role` (string): role which can be one of `system`, `user`, `assistant`, or `tool`

`Messages[].ToolCalls` (list): list of tools the model wants to call

`Messages[].ToolCalls[].Function` (object): function to call

`Messages[].ToolCalls[].Function.Arguments` (map): mapping of argument name to argument value

`Tools` (list): list of tools the model can access

`Tools[].Type` (string): schema type. `type` is always `function`

`Tools[].Function.Parameters.Type` (string): schema type. `type` is always `object`

`Tools[].Function.Parameters.Required` (list): list of required properties

`Tools[].Function.Parameters.Properties` (map): mapping of property name to property definition

`Tools[].Function.Parameters.Properties[].Enum` (list): list of valid values

#### Tips and Best Practices

Be mindful of dot: Control flow structures like `range` and `with` changes the value `.`

Out-of-scope variables: Use `$.` to reference variables not currently in scope, starting from the root

Whitespace control: Use `-` to trim leading (` `) whitespace

#### ChatML

ChatML is a popular template format. It can be used for models such as Databrick's DBRX, Intel's Neural Chat, and Microsoft's Orca 2.

#### Example Tools

Tools support can be added to a model by adding a ` ` node to the template. This feature is useful for models trained to call external tools and can a powerful tool for retrieving real-time data or performing complex tasks.

#### Mistral

Mistral v0.3 and Mixtral 8x22B supports tool calling.

#### Example Fill-in-Middle

Fill-in-middle support can be added to a model by adding a ` ` node to the template. This feature is useful for models that are trained to generate text in the middle of user input, such as code completion models.

#### CodeLlama

CodeLlama 7B and 13B code completion models support fill-in-middle.

CodeLlama 34B and 70B code completion and all instruct and Python fine-tuned models do not support fill-in-middle.

### Troubleshooting

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/troubleshooting.mdx)

Sometimes Ollama may not perform as expected. One of the best ways to figure out what happened is to take a look at the logs. Find the logs on Mac by running the command:

```shell
cat ~/.ollama/logs/server.log
```

On Linux systems with systemd, the logs can be found with this command:

```shell
journalctl -u ollama --no-pager --follow --pager-end
```

When you run Ollama in a container, the logs go to stdout/stderr in the container:

```shell
docker logs <container-name>
```

(Use `docker ps` to find the container name)

If manually running `ollama serve` in a terminal, the logs will be on that terminal.

`explorer %HOMEPATH%.ollama` to browse where models and configuration is stored

`explorer %TEMP%` where temporary executable files are stored in one or more `ollama*` directories

To enable additional debug logging to help troubleshoot problems, first Quit the running app from the tray menu then in a powershell terminal

```powershell
$env:OLLAMA_DEBUG="1"
& "ollama app.exe"
```

Join the Discord for help interpreting the logs.

#### LLM libraries

Ollama includes multiple LLM libraries compiled for different GPUs and CPU vector features. Ollama tries to pick the best one based on the capabilities of your system. If this autodetection has problems, or you run into other problems (e.g. crashes in your GPU) you can workaround this by forcing a specific LLM library. `cpu_avx2` will perform the best, followed by `cpu_avx` an the slowest but most compatible is `cpu`. Rosetta emulation under MacOS will work with the `cpu` library.

In the server log, you will see a message that looks something like this (varies from release to release):

```
Dynamic LLM libraries [rocm_v6 cpu cpu_avx cpu_avx2 cuda_v11 rocm_v5]
```

Experimental LLM Library Override

```shell
OLLAMA_LLM_LIBRARY="cpu_avx2" ollama serve
```

You can see what features your CPU has with the following.

```shell
cat /proc/cpuinfo| grep flags | head -1
```

#### Installing older or pre-release versions on Linux

If you run into problems on Linux and want to install an older version, or you'd like to try out a pre-release before it's officially released, you can tell the install script which version to install.

#### Linux docker

If Ollama initially works on the GPU in a docker container, but then switches to running on CPU after some period of time with errors in the server log reporting GPU discovery failures, this can be resolved by disabling systemd cgroup management in Docker. Edit `/etc/docker/daemon.json` on the host and add `"exec-opts": ["native.cgroupdriver=cgroupfs"]` to the docker configuration.

#### NVIDIA GPU Discovery

When Ollama starts up, it takes inventory of the GPUs present in the system to determine compatibility and how much VRAM is available. Sometimes this discovery can fail to find your GPUs. In general, running the latest driver will yield the best results.

#### Linux NVIDIA Troubleshooting

If you are using a container to run Ollama, make sure you've set up the container runtime first as described in docker

Sometimes the Ollama can have difficulties initializing the GPU. When you check the server logs, this can show up as various error codes, such as "3" (not initialized), "46" (device unavailable), "100" (no device), "999" (unknown), or others. The following troubleshooting techniques may help resolve the problem

If you are using a container, is the container runtime working? Try `docker run --gpus all ubuntu nvidia-smi` - if this doesn't work, Ollama won't be able to see your NVIDIA GPU.

Is the uvm driver loaded? `sudo nvidia-modprobe -u`

Try reloading the nvidia_uvm driver - `sudo rmmod nvidia_uvm` then `sudo modprobe nvidia_uvm`

Make sure you're running the latest nvidia drivers

Set `CUDA_ERROR_LEVEL=50` and try again to get more diagnostic logs

Check dmesg for any errors `sudo dmesg | grep -i nvrm` and `sudo dmesg | grep -i nvidia`

#### AMD GPU Discovery

On linux, AMD GPU access typically requires `video` and/or `render` group membership to access the `/dev/kfd` device. If permissions are not set up correctly, Ollama will detect this and report an error in the server log.

When running in a container, in some Linux distributions and container runtimes, the ollama process may be unable to access the GPU. Use `ls -lnd /dev/kfd /dev/dri /dev/dri/*` on the host system to determine the numeric group IDs on your system, and pass additional `--group-add...` arguments to the container so it can access the required devices. For example, in the following output `crw-rw---- 1 0 44 226, 0 Sep 16 16:55 /dev/dri/card0` the group ID column is `44`

If you are experiencing problems getting Ollama to correctly discover or use your GPU for inference, the following may help isolate the failure.

`AMD_LOG_LEVEL=3` Enable info log levels in the AMD HIP/ROCm libraries. This can help show more detailed error codes that can help troubleshoot problems

`OLLAMA_DEBUG=1` During GPU discovery additional information will be reported

Check dmesg for any errors from amdgpu or kfd drivers `sudo dmesg | grep -i amdgpu` and `sudo dmesg | grep -i kfd`

#### AMD Driver Version Mismatch

This typically means the system's AMD GPU driver is too old. Ollama bundles ROCm 7 linux libraries which require a compatible ROCm 7 kernel driver. If the system is running an older driver (ROCm 6.x or earlier), GPU initialization will hang during device discovery and eventually time out, causing Ollama to fall back to CPU.

To resolve this, upgrade to the ROCm v7 driver using the `amdgpu-install` utility from AMD's ROCm documentation. After upgrading, reboot and restart Ollama.

### API · Introduction

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/api/introduction.mdx)

#### Introduction

Use Ollama's API to build applications with cloud or local models.

#### Get started

Through your local Ollama server. With Ollama installed, sign in with `ollama signin` or in the Ollama app. Send requests to your local API using a `:cloud` model available to your account, such as `gemma4:cloud`. Inference runs in Ollama's cloud. Ollama handles authentication, so you can send requests without creating or passing an API key.

Directly through the hosted API. To call cloud models at  use an Ollama API key. You can follow the API quickstart without installing Ollama.

To run models on your computer, install Ollama and run a local model.

#### Base URLs

The Anthropic client appends `/v1/messages` to its base URL.

Creating or deleting models requires a local Ollama server. For supported API features, see OpenAI compatibility and Anthropic compatibility.

#### Ollama API example

To call a cloud model directly, set `OLLAMA_API_KEY` to your API key:

```shell
curl https://ollama.com/api/chat \
  -H "Authorization: Bearer $OLLAMA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemma4:31b",
    "messages": [{"role": "user", "content": "Why is the sky blue?"}],
    "stream": false
  }'
```

#### Libraries

For direct cloud access, set the host to  and supply your API key in the Authorization: Bearer header.

#### Versioning

Ollama's API isn't strictly versioned, but the API is expected to be stable and backwards compatible. Deprecations are rare and will be announced in the release notes.

## Openai compatibility · Streaming · Audio

### Openai compatibility

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/api/openai-compatibility.mdx)

Connect OpenAI clients to Ollama. Ollama supports a subset of the OpenAI API.

#### Direct cloud access

Set your API key in `OLLAMA_API_KEY`. Install the client with `pip install openai`. No Ollama installation required.

The same client supports stateless Responses requests:

```python
response = client.responses.create(
    model="gemma4:31b",
    input="Say hello in one sentence.",
)
print(response.output_text)
```

Choose a cloud model. When web search is available to your account, include `{"type":"web_search"}` in `tools` to use built-in web search with `/v1/responses`. The cloud API does not support stateful Responses or custom/freeform tool-call replay.

#### Local server usage

These examples connect to your local Ollama server. The client requires an API key value, but Ollama ignores it. To use cloud models through this server, sign in to Ollama.

#### Supported request fields

`reasoning_effort` and `reasoning.effort` control model thinking. Use `/api/show` to discover each model's supported values and default. When a model uses its metadata to resolve named levels, supported names are applied exactly and unsupported names resolve to the model default. Boolean-only models that support enabling thinking map recognized compatibility efforts to `true`, while `"none"` requests `false`. Models without metadata retain the existing compatibility aliases: `"minimal"` maps to `"low"`, and `"xhigh"` or `"ultra"` map to `"max"`. GPT-OSS keeps its existing OpenAI compatibility conversion: `"minimal"` uses `"low"`, `"xhigh"` or `"ultra"` use `"high"`, and `"none"` uses `"low"` because GPT-OSS cannot disable thinking.

#### Notes

`prompt` currently only accepts a string

`created` corresponds to when the model was last modified

`owned_by` corresponds to the ollama username, defaulting to `"library"`

#### /v1/audio/speech

Added in Ollama v0.40.8

Generates audio with speech models. The response streams while audio is generated.

#### Notes

Audio is 16-bit, mono, 24 kHz. `pcm` returns raw little-endian samples with no header.

The default `response_format` is `wav`, not `mp3`.

Unsupported values return a `400` error instead of being ignored.

#### /v1/audio/transcriptions

Transcribes speech with models that accept audio input.

#### Notes

Audio longer than the model takes at once (30 seconds for current models) is split at pauses and transcribed piece by piece. Streaming sends each piece as it finishes.

Each model gets the transcription instructions its publisher documents.

#### /v1/audio/translations

Added in Ollama v0.40.12

Translates speech into text in another language.

#### Responses API

Added in Ollama v0.13.3

Ollama supports the OpenAI Responses API. Only the non-stateful flavor is supported (i.e., there is no `previous_response_id` or `conversation` support).

#### Models

For local inference, download a model before using it:

```shell
ollama pull llama3.2
```

Direct cloud requests use the identifiers from  and do not require a pull. Through a signed-in local server, select a cloud model such as gemma4:cloud.

#### Default model names on a local server

For tooling that relies on default OpenAI model names such as `gpt-3.5-turbo`, use `ollama cp` to copy an existing model name to a temporary name:

```shell
ollama cp llama3.2 gpt-3.5-turbo
```

Afterwards, this new model name can be specified the `model` field:

```shell
curl http://localhost:11434/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{
        "model": "gpt-3.5-turbo",
        "messages": [
            {
                "role": "user",
                "content": "Hello!"
            }
        ]
    }'
```

#### Setting the local context size

The OpenAI API does not have a way of setting the context size for a model. If you need to change the context size, create a `Modelfile` which looks like:

```
FROM <some model>
PARAMETER num_ctx <context size>
```

Use the `ollama create mymodel` command to create a new model with the updated context size. Call the API with the updated model name:

```shell
curl http://localhost:11434/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{
        "model": "mymodel",
        "messages": [
            {
                "role": "user",
                "content": "Hello!"
            }
        ]
    }'
```

### Streaming

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/api/streaming.mdx)

Certain API endpoints stream responses by default, such as `/api/generate`. These responses are provided in the newline-delimited JSON format (i.e. the `application/x-ndjson` content type). For example:

```json
{"model":"gemma4","created_at":"2025-10-26T17:15:24.097767Z","response":"That","done":false}
{"model":"gemma4","created_at":"2025-10-26T17:15:24.109172Z","response":"'","done":false}
{"model":"gemma4","created_at":"2025-10-26T17:15:24.121485Z","response":"s","done":false}
{"model":"gemma4","created_at":"2025-10-26T17:15:24.132802Z","response":" a","done":false}
{"model":"gemma4","created_at":"2025-10-26T17:15:24.143931Z","response":" fantastic","done":false}
{"model":"gemma4","created_at":"2025-10-26T17:15:24.155176Z","response":" question","done":false}
{"model":"gemma4","created_at":"2025-10-26T17:15:24.166576Z","response":"!","done":true, "done_reason": "stop"}
```

#### Disabling streaming

Streaming can be disabled by providing `{"stream": false}` in the request body for any endpoint that support streaming. This will cause responses to be returned in the `application/json` format instead:

```json
{"model":"gemma4","created_at":"2025-10-26T17:15:24.166576Z","response":"That's a fantastic question!","done":true}
```

#### When to use streaming vs non-streaming

Better for long generations

Better for short responses, or structured outputs

Easier to handle in some applications

### Audio

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/audio.mdx)

Audio models can turn speech in a WAV file into a transcript.

#### Quick start

Transcribe a recording from the terminal. Replace `./audio.wav` with the path to your WAV file:

```shell
ollama run gemma4:e2b --think=false ./audio.wav "Transcribe the audio exactly as spoken. Output only the spoken words."
```

#### Transcribe audio with the API

Upload a WAV file to the OpenAI-compatible `/v1/audio/transcriptions` endpoint. The examples below read `audio.wav` from the current directory and print the transcript.

```shell
    curl http://localhost:11434/v1/audio/transcriptions \
      -F "model=gemma4:e2b" \
      -F "file=@audio.wav" \
      -F "response_format=text"
```

## Decision · Embeddings · Speech

### Decision

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/decision.mdx)

Use System One to classify text, answer yes/no questions, or score text against a rubric.

#### Setup

Start Ollama v0.35.0 or later, then download Nimble:

```shell
ollama pull nimble
```

Nimble, Tev1, Clef, and Clef Flash are decision models. The Clef models can also judge images and require v0.35.1 or later.

Local requests do not need an API key.

#### Ask from the terminal

`ollama run` answers questions about a state: text or JSON, piped in or given after the model name. Ask each question with `--ask`. It is answered yes or no, unless you follow it with labels to choose from (`--choice`) or levels to score it on (`--level`).

Each answer prints on its own line. A yes/no answer shows the likelier answer and its probability, a label shows its probability, and a score shows the most likely level, its probability, and the score on the scale:

```text
Is a refund being requested?    yes      97%
Which team should handle this?  billing  91%
How urgent is this?             Soon     64%  1.2 / 2
```

Without a state, `ollama run nimble` opens an interactive prompt. Your first message is the state, and after that each line is a yes/no question about it, so you can paste several at once; `/clear` starts over. With `--ask`, each message is a new state to answer those questions about.

#### Choose a label

Put your input in `state` and describe the possible answers in `criteria`:

```shell
curl http://localhost:11434/v1/systemone \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "nimble",
    "state": "Our checkout has returned 500 errors since 9am.",
    "questions": {
      "label": {
        "type": "choice",
        "instructions": "Which label fits this ticket?",
        "criteria": {
          "billing": "Payments and refunds",
          "bug": "Software errors",
          "account": "Login and account access"
        }
      }
    }
  }'
```

#### Judge an image

Clef and Clef Flash read images alongside the state. Send base64-encoded PNG, JPEG, or WebP files in `images`; they are shared by all questions, in request order. URLs and data URLs are not accepted. `state` is still required — it holds the context for the decision.

#### Use a cloud model

Clef also runs in Ollama's cloud with a paid plan or purchased usage credits. Add `:cloud` to the model name to send the request through a local Ollama server, v0.40.5 or later, signed in to ollama.com:

```shell
curl http://localhost:11434/v1/systemone \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "clef:cloud",
    "state": "Our checkout has returned 500 errors since 9am.",
    "questions": {
      "urgent": {
        "type": "noul",
        "instructions": "Does this ticket need attention within the hour?"
      }
    }
  }'
```

Or call ollama.com directly with an API key:

```shell
curl https://ollama.com/v1/systemone \
  -H "Authorization: Bearer $OLLAMA_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "clef",
    "state": "Our checkout has returned 500 errors since 9am.",
    "questions": {
      "urgent": {
        "type": "noul",
        "instructions": "Does this ticket need attention within the hour?"
      }
    }
  }'
```

Cloud requests accept up to 64 questions, named with up to 100 ASCII letters, digits, `_`, `.`, or `-`, and up to 4 images of at most 4 MiB and 16 megapixels each, 8 MiB in total. Input is limited to the model's 65,536-token context window; longer input is rejected. Usage is billed per input token at the listed price.

#### Question types

For the urgency criteria below:

```text
score = 0 × P(Routine) + 1 × P(Soon) + 2 × P(Immediate)
```

For `choice` and `score`, `confidence` measures how strongly the model favors one answer over the others, from 0 to 1. A higher value does not guarantee the answer is correct.

#### Ask multiple questions

This returns a refund probability of `0.9989` and an urgency score of `0.8308` on the 0–2 scale (rounded). Results can vary with the model and configuration.

### Embeddings

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/embeddings.mdx)

Embeddings turn text into numeric vectors you can store in a vector database, search with cosine similarity, or use in RAG pipelines. The vector length depends on the model (typically 384–1024 dimensions).

#### Generate embeddings

Generate embeddings directly from the command line:

```shell
    ollama run embeddinggemma "Hello world"
```

You can also pipe text to generate embeddings:

```shell
    echo "Hello world" | ollama run embeddinggemma
```

The `/api/embed` endpoint returns L2‑normalized (unit‑length) vectors.

#### Generate a batch of embeddings

Pass an array of strings to `input`.

```shell
    curl -X POST http://localhost:11434/api/embed \
      -H "Content-Type: application/json" \
      -d '{
        "model": "embeddinggemma",
        "input": [
          "First sentence",
          "Second sentence",
          "Third sentence"
        ]
      }'
```

#### Tips

Use cosine similarity for most semantic search use cases.

Use the same embedding model for both indexing and querying.

### Speech

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/speech.mdx)

Speech models read text aloud. Ollama streams the audio as it is generated, so playback can start before the whole text has been spoken.

#### Setup

Start Ollama v0.40.9 or later, then download Phonon:

```shell
ollama pull phonon
```

Phonon uses Gradium's 31M English checkpoint and comes with Gradium's English voices, such as `Zoey`, `Easton`, and `Freya`. Without a voice, it speaks with the checkpoint's own voice, `default`. `ollama show phonon` lists every voice. Voice names work in any case and with or without accents.

#### Speak from the terminal

`ollama run` plays the audio through your computer's speakers:

```shell
# Speak some text
ollama run phonon "Hello from Ollama."

# Choose a voice
ollama run phonon --voice Zoey "Hi, this is Zoey."

# Speak text from another program
echo "Text from another program works too." | ollama run phonon

# Speak a chat model's answer
ollama run gemma4 --hidethinking "Tell me a fun fact about owls in two sentences." | ollama run phonon
```

Piped text is spoken as it arrives, so a chat model's answer starts playing after its first sentence or two.

Run `ollama run phonon` without any text to type lines at a `&gt;&gt;&gt;` prompt. Each line is spoken when you press Enter. Press Ctrl+C to stop speaking, and type `/bye` or press Ctrl+D to exit.

Audio plays with your system's built-in player: `afplay` on macOS, the first of `paplay`, `pw-play`, `aplay`, or `ffplay` that is installed on Linux, and PowerShell on Windows.

#### Save audio to a file

When the output is redirected, `ollama run` writes a WAV file instead of playing it. This also works on servers without speakers:

```shell
ollama run phonon "Save this to a file." > speech.wav
```

To hear a remote server, run `ollama` on your own computer and point it at the server. The audio plays where the command runs:

```shell
OLLAMA_HOST=my-server:11434 ollama run phonon "Hello from the server."
```

#### Generate speech with the API

Use the OpenAI-compatible `/v1/audio/speech` endpoint:

```shell
    curl http://localhost:11434/v1/audio/speech \
      -H "Content-Type: application/json" \
      -d '{
        "model": "phonon",
        "input": "Hello from Ollama.",
        "voice": "default"
      }' --output speech.wav
```

The response streams while audio is generated, so you can start playing it right away:

```shell
curl -sN http://localhost:11434/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"model": "phonon", "input": "Playback starts while the rest is still being generated."}' \
  | ffplay -nodisp -autoexit -loglevel error -
```

#### Limits

`input` can be up to 4,096 characters per request. `ollama run` splits longer text at paragraph and sentence breaks for you.

Prices, numbers, symbols, email addresses, and URLs are spelled out before speaking, so `$4.59` is read as "4 dollars and 59 cents". Times and numeric dates are read as written, so write dates out (`October 23`, not `10/23`) for a natural reading. Emoji, bullet characters, and markdown markers such as `*` and `#` are skipped.

Options the model doesn't support, such as other formats, speeds, or `instructions`, return a `400` error instead of being ignored. An unknown voice returns a `400` error that lists the available voices.

Speech models only generate speech: chat, completion, and embedding requests to them return a `400` error.

`ollama show phonon` and `/api/show` list the model's capabilities as `speech`, and its voices (`voices` in `/api/show`). See OpenAI compatibility for every supported field.

## Streaming · Structured outputs · Thinking

### Streaming · Docs

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/streaming.mdx)

#### Streaming

Streaming allows you to render text as it is produced by the model.

Streaming is enabled by default through the REST API, but disabled by default in the SDKs.

To enable streaming in the SDKs, set the `stream` parameter to `True`.

#### Key streaming concepts

Chatting: Stream partial assistant messages. Each chunk includes the `content` so you can render messages as they arrive.

Thinking: Thinking-capable models emit a `thinking` field alongside regular content in each chunk. Detect this field in streaming chunks to show or hide reasoning traces before the final answer arrives.

Tool calling: Watch for streamed `tool_calls` in each chunk, execute the requested tool, and append tool outputs back into the conversation.

#### Handling streamed chunks

It is necessary to accumulate the partial fields in order to maintain the history of the conversation. This is particularly important for tool calling where the thinking, tool call from the model, and the executed tool result must be passed back to the model in the next request.

### Structured outputs

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/structured-outputs.mdx)

Ollama's cloud currently does not support structured outputs.

Structured outputs let you enforce a JSON schema on model responses so you can reliably extract structured data, describe images, or keep every reply consistent.

#### Generating structured JSON with a schema

Provide a JSON schema to the `format` field.

It is ideal to also pass the JSON schema as a string in the prompt to ground the model's response.

```shell
    curl -X POST http://localhost:11434/api/chat -H "Content-Type: application/json" -d '{
      "model": "gpt-oss",
      "messages": [{"role": "user", "content": "Tell me about Canada."}],
      "stream": false,
      "format": {
        "type": "object",
        "properties": {
          "name": {"type": "string"},
          "capital": {"type": "string"},
          "languages": {
            "type": "array",
            "items": {"type": "string"}
          }
        },
        "required": ["name", "capital", "languages"]
      }
    }'
```

Use Pydantic models and pass `model_json_schema()` to `format`, then validate the response:

```python
    from ollama import chat
    from pydantic import BaseModel

    class Country(BaseModel):
      name: str
      capital: str
      languages: list[str]

    response = chat(
      model='gpt-oss',
      messages=[{'role': 'user', 'content': 'Tell me about Canada.'}],
      format=Country.model_json_schema(),
    )

    country = Country.model_validate_json(response.message.content)
    print(country)
```

Serialize a Zod schema with `z.toJSONSchema()` and parse the structured response:

```javascript
    import ollama from 'ollama'
    import * as z from 'zod'

    const Country = z.object({
      name: z.string(),
      capital: z.string(),
      languages: z.array(z.string()),
    })

    const response = await ollama.chat({
      model: 'gpt-oss',
      messages: [{ role: 'user', content: 'Tell me about Canada.' }],
      format: z.toJSONSchema(Country),
    })

    const country = Country.parse(JSON.parse(response.message.content))
    console.log(country)
```

Define the objects you want returned and let the model populate the fields:

```python
from ollama import chat
from pydantic import BaseModel

class Pet(BaseModel):
  name: str
  animal: str
  age: int
  color: str | None
  favorite_toy: str | None

class PetList(BaseModel):
  pets: list[Pet]

response = chat(
  model='gpt-oss',
  messages=[{'role': 'user', 'content': 'I have two cats named Luna and Loki...'}],
  format=PetList.model_json_schema(),
)

pets = PetList.model_validate_json(response.message.content)
print(pets)
```

#### Tips for reliable structured outputs

Define schemas with Pydantic (Python) or Zod (JavaScript) so they can be reused for validation.

Lower the temperature (e.g., set it to `0`) for more deterministic completions.

Structured outputs work through the OpenAI-compatible API via `response_format`

### Thinking

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/thinking.mdx)

Thinking-capable models emit a `thinking` field that separates their reasoning trace from the final answer.

Use this capability to audit model steps, animate the model *thinking* in a UI, or hide the trace entirely when you only need the final response.

Thinking controls vary by model. Use `/api/show` to discover the values a model supports and the value Ollama uses by default:

```shell
curl http://localhost:11434/api/show -d '{
  "model": "gpt-oss"
}'
```

The response includes a top-level `thinking` object:

```json
{
  "thinking": {
    "values": ["low", "medium", "high"],
    "default": "medium"
  }
}
```

`values` can contain booleans (`true` or `false`) for on/off controls. It can also contain model-defined strings for named levels.

`default` is used when `think` is not set.

`values: [false]` means the model does not support thinking.

If `thinking` is omitted, the model has no thinking metadata. The model might conduct thinking based on its existing behavior.

#### Enable thinking in API calls

`false`: request no thinking output. Models that cannot disable thinking use their lowest supported level instead.

`null`: use the model default.

A string: select a supported level from `thinking.values`. Use the exact value from `/api/show`. Numbers are not supported.

If the model resolves named levels from `/api/show` metadata, Ollama applies supported names exactly. Unsupported names use the model default.

The reasoning output and answer use separate fields. Chat returns `message.thinking` and `message.content`. Generate returns `thinking` and `response`.

```shell
    curl http://localhost:11434/api/chat -d '{
      "model": "qwen3",
      "messages": [{
        "role": "user",
        "content": "How many letter r are in strawberry?"
      }],
      "think": true,
      "stream": false
    }'
```

#### Stream the reasoning trace

Thinking streams interleave reasoning tokens before answer tokens. Detect the first `thinking` chunk to render a "thinking" section, then switch to the final reply once `message.content` arrives.

## Tool calling · Vision · Web search

### Tool calling

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/tool-calling.mdx)

Ollama supports tool calling (also known as function calling) which allows a model to invoke tools and incorporate their results into its replies.

#### Calling a single tool

Invoke a single tool and include its response in a follow-up request.

Also known as "single-shot" tool calling.

```shell
    curl -s http://localhost:11434/api/chat -H "Content-Type: application/json" -d '{
      "model": "qwen3",
      "messages": [{"role": "user", "content": "What is the temperature in New York?"}],
      "stream": false,
      "tools": [
        {
          "type": "function",
          "function": {
            "name": "get_temperature",
            "description": "Get the current temperature for a city",
            "parameters": {
              "type": "object",
              "required": ["city"],
              "properties": {
                "city": {"type": "string", "description": "The name of the city"}
              }
            }
          }
        }
      ]
    }'
```

Generate a response with a single tool result

```shell
    curl -s http://localhost:11434/api/chat -H "Content-Type: application/json" -d '{
      "model": "qwen3",
      "messages": [
        {"role": "user", "content": "What is the temperature in New York?"},
        {
          "role": "assistant",
          "tool_calls": [
            {
              "type": "function",
              "function": {
                "index": 0,
                "name": "get_temperature",
                "arguments": {"city": "New York"}
              }
            }
          ]
        },
        {"role": "tool", "tool_name": "get_temperature", "content": "22°C"}
      ],
      "stream": false
    }'
```

Install the Ollama Python SDK:

```bash
    # with pip
    pip install ollama -U

    # with uv
    uv add ollama    
```

Install the Ollama JavaScript library:

```bash
    # with npm
    npm i ollama

    # with bun
    bun i ollama
```

#### Parallel tool calling

Request multiple tool calls in parallel, then send all tool responses back to the model.

Generate a response with multiple tool results

#### Multi-turn tool calling (Agent loop)

An agent loop allows the model to decide when to invoke tools and incorporate their results into its replies.

It also might help to tell the model that it is in a loop and can make multiple tool calls.

#### Tool calling with streaming

When streaming, gather every chunk of `thinking`, `content`, and `tool_calls`, then return those fields together with any tool results in the follow-up request.

This loop streams the assistant response, accumulates partial fields, passes them back together, and appends the tool results so the model can complete its answer.

#### Using functions as tools with Ollama Python SDK

The Python SDK automatically parses functions as a tool schema so we can pass them directly. Schemas can still be passed if needed.

```python
from ollama import chat

def get_temperature(city: str) -> str:
  """Get the current temperature for a city
  
  Args:
    city: The name of the city

  Returns:
    The current temperature for the city
  """
  temperatures = {
    'New York': '22°C',
    'London': '15°C',
  }
  return temperatures.get(city, 'Unknown')

available_functions = {
  'get_temperature': get_temperature,
}
# directly pass the function as part of the tools list
response = chat(model='qwen3', messages=messages, tools=available_functions.values(), think=True)
```

### Vision

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/vision.mdx)

Vision models accept images alongside text so the model can describe, classify, and answer questions about what it sees.

Provide an `images` array. SDKs accept file paths, URLs or raw bytes while the REST API expects base64-encoded image data.

```shell
    # 1. Download a sample image
    curl -L -o test.jpg "https://upload.wikimedia.org/wikipedia/commons/3/3a/Cat03.jpg"

    # 2. Encode the image
    IMG=$(base64 < test.jpg | tr -d '\n')

    # 3. Send it to Ollama
    curl -X POST http://localhost:11434/api/chat \
    -H "Content-Type: application/json" \
    -d '{
        "model": "gemma4",
        "messages": [{
        "role": "user",
        "content": "What is in this image?",
        "images": ["'"$IMG"'"]
        }],
        "stream": false
    }'
```

### Web search

[Source · ollama/ollama](https://github.com/ollama/ollama/blob/main/docs/capabilities/web-search.mdx)

Ollama's web search API can be used to augment models with the latest information to reduce hallucinations and improve accuracy.

Web search is provided as a REST API with deeper tool integrations in the Python and JavaScript libraries. This also enables models like OpenAI’s gpt-oss models to conduct long-running research tasks.

#### Authentication

For access to Ollama's web search API, create an API key on your Ollama account.

#### Web search API

Performs a web search for a single query and returns relevant results.

#### Request

`query` (string, required): the search query string

`max_results` (integer, optional): maximum results to return (default 3, max 10)

#### Response

`title` (string): the title of the web page

`url` (string): the URL of the web page

`content` (string): relevant content snippet from the web page

#### Examples

Ensure OLLAMA_API_KEY is set or it must be passed in the Authorization header.

#### Python library

More Ollama Python example

#### JavaScript Library

More Ollama JavaScript example

#### Web fetch API

Fetches a single web page by URL and returns its content.

#### Request

`url` (string, required): the URL to fetch

#### Response

`content` (string): the main content of the web page

`links` (array): array of links found on the page

#### Building a search agent

Use Ollama’s web search API as a tool to build a mini search agent.

This example uses Alibaba’s Qwen 3 model with 4B parameters.

```bash
ollama pull qwen3:4b
```

#### Context length and agents

Web search results can return thousands of tokens. It is recommended to increase the context length of the model to at least 32000 tokens. Search agents work best with full context length. Ollama's cloud models run at the full context length.

#### MCP Server

You can enable web search in any MCP client through the Python MCP server.

#### Cline

Ollama's web search can be integrated with Cline easily using the MCP server configuration.

`Manage MCP Servers` &gt; `Configure MCP Servers` &gt; Add the following configuration:

```json
{
  "mcpServers": {
    "web_search_and_fetch": {
      "type": "stdio",
      "command": "uv",
      "args": ["run", "path/to/web-search-mcp.py"],
      "env": { "OLLAMA_API_KEY": "your_api_key_here" }
    }
  }
}
```

#### Codex

Ollama works well with OpenAI's Codex tool.

#### Goose

Ollama can integrate with Goose via its MCP feature.

#### Other integrations

Ollama can be integrated into most of the tools available either through direct integration of Ollama's API, Python / JavaScript libraries, OpenAI compatible API, and MCP server integration.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- ollama/ollama contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
