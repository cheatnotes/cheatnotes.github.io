# Qdrant Cheat Sheet

Create an in-memory vector collection, rank neighbors by cosine similarity and filter by payload.

Use hand-written two-dimensional vectors so every ranking decision is inspectable. No external server or embedding model is needed. The first coordinate represents code and the second represents operations.

## Qdrant commands

The included Python examples use isolated memory collections. Server commands require Docker or a separate trusted Qdrant service. Bind test ports to loopback and keep real vectors out of the lab.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://python-client.qdrant.tech/) · 32 commands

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
python -m pip show qdrant-client
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print("Import OK")'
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

**Change** · Check syntax before running the nearest.py example. This does not execute application logic.

```bash
python -m py_compile nearest.py
```

**Change** · Find the closest vector. Point one wins with a score close to one.

```bash
python nearest.py
```

**Change** · Check syntax before running the filter.py example. This does not execute application logic.

```bash
python -m py_compile filter.py
```

**Change** · Combine similarity and payload constraints. Only point two belongs to the selected category.

```bash
python filter.py
```

**Change** · Check syntax before running the pages.py example. This does not execute application logic.

```bash
python -m py_compile pages.py
```

**Change** · Consume scroll pages. Five IDs are emitted once each across three pages.

```bash
python pages.py
```

### Vector configuration

**Check** · Inspect an empty in-process store before creating a collection.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print(Q(":memory:").get_collections())'
```

**Check** · List the metrics supported by this client.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print([d.value for d in m.Distance])'
```

**Check** · Validate a three-dimensional collection definition.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print(m.VectorParams(size=3,distance=m.Distance.COSINE))'
```

**Check** · Validate one point with attached metadata.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print(m.PointStruct(id=1,vector=[.1,.2],payload={"tag":"lab"}))'
```

**Check** · Review an exact-match payload filter.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print(m.Filter(must=[m.FieldCondition(key="tag",match=m.MatchValue(value="lab"))]))'
```

**Check** · Request an exhaustive comparison for a small evaluation dataset.

```bash
python -c 'from qdrant_client import QdrantClient as Q, models as m; print(m.SearchParams(exact=True))'
```

### Local REST service

**Change** · Retrieve the server image. Pin a reviewed version for repeatable deployments.

```bash
docker pull qdrant/qdrant
```

**Change** · Launch a disposable REST server with no external listener.

```bash
docker run -d --name vector-lab -p 127.0.0.1:6333:6333 qdrant/qdrant
```

**Check** · Wait for readiness before submitting data.

```bash
curl -fsS http://127.0.0.1:6333/readyz
```

**Check** · List collections on the local server.

```bash
curl -fsS http://127.0.0.1:6333/collections
```

**Change** · Create a fresh two-dimensional collection.

```bash
curl -fsS -X PUT http://127.0.0.1:6333/collections/lab -H 'Content-Type: application/json' -d '{"vectors":{"size":2,"distance":"Cosine"}}'
```

**Change** · Insert or replace one fixture point and wait for completion.

```bash
curl -fsS -X PUT 'http://127.0.0.1:6333/collections/lab/points?wait=true' -H 'Content-Type: application/json' -d '{"points":[{"id":1,"vector":[1,0]}]}'
```

**Check** · Run a similarity search against the stored vector.

```bash
curl -fsS http://127.0.0.1:6333/collections/lab/points/query -H 'Content-Type: application/json' -d '{"query":[1,0],"limit":1}'
```

**Check** · Inspect recent service diagnostics privately.

```bash
docker logs --tail 30 vector-lab
```

**Change** · Stop the test server before cleanup.

```bash
docker stop vector-lab
```

**Remove** · Remove the stopped lab container and its anonymous volumes after confirming all data is disposable.

```bash
docker rm -v vector-lab
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install qdrant-client==1.21.0
```

### 1. Find the closest vector

Use an in-memory collection with two orthogonal unit vectors. A query parallel to the first vector should rank it highest under cosine similarity.

Save as nearest.py and run python nearest.py.

```python
from qdrant_client import QdrantClient, models as m

db = QdrantClient(":memory:")
db.create_collection("lab", vectors_config=m.VectorParams(size=2, distance=m.Distance.COSINE))
db.upsert("lab", points=[m.PointStruct(id=1, vector=[1., 0.]),
                        m.PointStruct(id=2, vector=[0., 1.])])
hit = db.query_points("lab", query=[1., 0.], limit=1).points[0]
assert hit.id == 1
print(hit.id, hit.score)
```

> **Expected result** · Point one wins with a score close to one.

### 2. Combine similarity and payload constraints

Restrict candidates by a categorical payload before ranking. Even an exact vector match is excluded when its label fails the filter. Production authorization must also be enforced by the application.

Save as filter.py and run python filter.py.

```python
from qdrant_client import QdrantClient, models as m

db = QdrantClient(":memory:")
db.create_collection("lab", vectors_config=m.VectorParams(size=2, distance=m.Distance.DOT))
points = [m.PointStruct(id=i, vector=[v, 0.], payload={"tag": tag})
          for i, v, tag in [(1, 1., "a"), (2, .6, "b")]]
db.upsert("lab", points=points)
cond = m.FieldCondition(key="tag", match=m.MatchValue(value="b"))
result = db.query_points("lab", query=[1., 0.], query_filter=m.Filter(must=[cond]))
assert [p.id for p in result.points] == [2]
print(result.points[0].payload)
```

> **Expected result** · Only point two belongs to the selected category.

### 3. Consume scroll pages

A scroll cursor identifies the next page. Stop when the returned offset is None. Omit vectors to reduce the response size when auditing identifiers.

Save as pages.py and run python pages.py.

```python
from qdrant_client import QdrantClient, models as m

db = QdrantClient(":memory:")
db.create_collection("lab", vectors_config=m.VectorParams(size=2, distance=m.Distance.DOT))
db.upsert("lab", points=[m.PointStruct(id=i, vector=[1., 0.]) for i in range(5)])
offset, ids = None, []
while True:
    points, offset = db.scroll("lab", offset=offset, limit=2, with_vectors=False)
    ids.extend(p.id for p in points)
    if offset is None:
        break
assert ids == list(range(5))
print(ids)
```

> **Expected result** · Five IDs are emitted once each across three pages.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `VectorParams` | Dimension and distance metric |
| `PointStruct` | ID plus vector and metadata |
| `upsert` | Insert or replace a point |
| `query_points` | Retrieve nearest matches |
| `Filter` | Restrict eligible payloads |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
qdrant-client>=1.13,<2
```

## Worked example

### `search.py`

```python
from qdrant_client import QdrantClient, models as m

db = QdrantClient(":memory:")
db.create_collection("notes", vectors_config=m.VectorParams(
    size=2, distance=m.Distance.COSINE))
rows = [
    (1, [1.0, 0.0], "Python", "en"),
    (2, [0.8, 0.2], "Code", "fr"),
    (3, [0.0, 1.0], "Deploy", "en")
]
db.upsert("notes", points=[
    m.PointStruct(id=i, vector=v, payload={"title": t, "lang": lang})
    for i, v, t, lang in rows
])

def find(vector, lang=None):
    condition = None
    if lang:
        condition = m.Filter(must=[m.FieldCondition(
            key="lang", match=m.MatchValue(value=lang))])
    return db.query_points("notes", query=vector, query_filter=condition,
                           limit=3, with_payload=True).points

if __name__ == "__main__":
    for hit in find([1.0, 0.0]):
        print(hit.payload["title"], round(hit.score, 3))
```

```bash
python search.py
```

The first vector points exactly along the query. Expect scores near 1, 0.970 and 0. Filtering by language changes eligibility before the final top matches are returned.

## Verify the result

### `check.py`

```python
from search import find

assert [p.id for p in find([1., 0.], "en")] == [1, 3]
assert [p.id for p in find([1., 0.], "fr")] == [2]
assert find([1., 0.], "es") == []
print("Filtered top result", find([0., 1.], "en")[0].payload)
```

```bash
python check.py
```

The last query rotates toward operations and selects Deploy. A language with no eligible points returns an empty list. Do not silently remove the filter when that happens.

## Practice exercise

Add a point with ID 4 and vector [0.5, 0.5]. Predict its rank before querying. Compare the order for each axis and for the diagonal.

## Troubleshooting

**Dimension mismatch** — The query and every stored vector must have exactly two coordinates in this collection.

**Results disappear after restart** — This exercise builds the collection in memory. To persist data use a path and check collection_exists before creating it again.

## Official documentation

[Qdrant reference](https://qdrant.tech/documentation/quickstart/)


## Practice lab

### An apparently close result disappears

Query the same vector with and without the language constraint. Check payload types and whether the point was overwritten under the same ID. Compare the raw scores before applying any cutoff. Repeat with an empty eligible set.

## Qdrant and FastEmbed

FastEmbed supplies vectors for the examples below. Use the same embedding model, vector dimensions and distance assumptions on both sides of a search.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Qdrant · qdrant-client overview / FastEmbed · Getting started

### Qdrant · qdrant-client overview

[Source · qdrant/qdrant-client](https://github.com/qdrant/qdrant-client/blob/master/README.md)

#### Python Qdrant Client

Client library and SDK for the Qdrant vector search engine.

Library contains type definitions for all Qdrant API and allows to make both Sync and Async requests.

Client allows calls for all Qdrant API methods directly. It also provides some additional helper methods for frequently required operations, e.g. initial collection uploading.

#### Features

Type hints for all API methods

Local mode - use same API without running server

REST and gRPC support

#### Local mode

Python client allows you to run same code in local mode without running Qdrant server.

Simply initialize client like this:

```python
from qdrant_client import QdrantClient

client = QdrantClient(":memory:")
# or
client = QdrantClient(path="path/to/db")  # Persists changes to disk
```

Local mode is useful for development, prototyping and testing.

You can use it to run tests in your CI/CD pipeline.

Run it in Colab or Jupyter Notebook, no extra dependencies required. See an example

When you need to scale, simply switch to server mode.

#### Connect to Qdrant server

To connect to Qdrant server, simply specify host and port:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="localhost", port=6333)
# or
client = QdrantClient(url="http://localhost:6333")
```

You can run Qdrant server locally with docker:

```bash
docker run -p 6333:6333 qdrant/qdrant:latest
```

#### Connect to Qdrant cloud

You can register and use Qdrant Cloud to get a free tier account with 1GB RAM.

#### Inference API

Qdrant Client has Inference API that allows to seamlessly create embeddings and use them in Qdrant. Inference API can be used locally with FastEmbed or remotely with models available in Qdrant Cloud.

#### Local Inference with FastEmbed

FastEmbed is a library for creating fast vector embeddings on CPU. It is based on ONNX Runtime and allows to run inference both on CPU and GPU.

Qdrant Client can use FastEmbed to create embeddings and upload them to Qdrant. This allows to simplify API and make it more intuitive.

FastEmbed can also utilise GPU for faster embeddings. To enable GPU support, install

```bash
pip install 'qdrant-client[fastembed-gpu]'
```

In order to set GPU, extend documents from the previous example with `options`.

```python
models.Document(text="To be computed on GPU", model=model_name, options={"cuda": True})
```

`fastembed-gpu` and `fastembed` are mutually exclusive. You can only install one of them. &gt; &gt; If you previously installed `fastembed`, you might need to start from a fresh environment to install `fastembed-gpu`.

#### Remote inference with Qdrant Cloud

Qdrant Cloud provides a set of predefined models that can be used for inference without a need to install any additional libraries or host models locally. (Currently available only on paid plans.)

remote inference requires images to be provided as base64 encoded strings or urls

#### Examples

Create a new collection

```python
from qdrant_client.models import Distance, VectorParams

client.create_collection(
    collection_name="my_collection",
    vectors_config=VectorParams(size=100, distance=Distance.COSINE),
)
```

Insert vectors into a collection

```python
import numpy as np

from qdrant_client.models import PointStruct

vectors = np.random.rand(100, 100)
# NOTE: consider splitting the data into chunks to avoid hitting the server's payload size limit
# or use `upload_collection` or `upload_points` methods which handle this for you
# WARNING: uploading points one-by-one is not recommended due to requests overhead
client.upsert(
    collection_name="my_collection",
    points=[
        PointStruct(
            id=idx,
            vector=vector.tolist(),
            payload={"color": "red", "rand_number": idx % 10}
        )
        for idx, vector in enumerate(vectors)
    ]
)
```

Search for similar vectors

```python
query_vector = np.random.rand(100)
hits = client.query_points(
    collection_name="my_collection",
    query=query_vector,
    limit=5  # Return 5 closest points
)
```

Search for similar vectors with filtering condition

#### Async client

Starting from version 1.6.1, all python client methods are available in async version.

Both, gRPC and REST API are supported in async mode. More examples can be found here.

#### Development

This project uses git hooks to run code formatters.

Set up hooks with `pre-commit install` before making contributions.

### FastEmbed · fastembed overview

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/README.md)

FastEmbed is a lightweight, fast, Python library built for embedding generation. We support popular text models. Please open a GitHub issue if you want us to add a new model.

The default text embedding (`TextEmbedding`) model is Flag Embedding, presented in the MTEB leaderboard. It supports "query" and "passage" prefixes for the input text. Here is an example for Retrieval Embedding Generation and how to use FastEmbed with Qdrant.

Light: FastEmbed is a lightweight library with few external dependencies. We don't require a GPU and don't download GBs of PyTorch dependencies, and instead use the ONNX Runtime. This makes it a great candidate for serverless runtimes like AWS Lambda.

Fast: FastEmbed is designed for speed. We use the ONNX Runtime, which is faster than PyTorch. We also use data parallelism for encoding large datasets.

Accurate: FastEmbed is better than OpenAI Ada-002. We also support an ever-expanding set of models, including a few multilingual models.

To install the FastEmbed library, pip works best. You can install it with or without GPU support:

```bash
pip install fastembed

# or with GPU support

pip install fastembed-gpu
```

Fastembed supports a variety of models for different tasks and modalities. The list of all the available models can be found here

Dense text embedding can also be extended with models which are not in the list of supported models.

```python
from fastembed import TextEmbedding
from fastembed.common.model_description import PoolingType, ModelSource

TextEmbedding.add_custom_model(
    model="intfloat/multilingual-e5-small",
    pooling=PoolingType.MEAN,
    normalization=True,
    sources=ModelSource(hf="intfloat/multilingual-e5-small"),  # can be used with an `url` to load files from a private storage
    dim=384,
    model_file="onnx/model.onnx",  # can be used to load an already supported model with another optimization or quantization, e.g. onnx/model_O4.onnx
)
model = TextEmbedding(model_name="intfloat/multilingual-e5-small")
embeddings = list(model.embed(documents))
```

Text cross encoders can also be extended with models which are not in the list of supported models.

```python
from fastembed.rerank.cross_encoder import TextCrossEncoder 
from fastembed.common.model_description import ModelSource

TextCrossEncoder.add_custom_model(
    model="Xenova/ms-marco-MiniLM-L-4-v2",
    model_file="onnx/model.onnx",
    sources=ModelSource(hf="Xenova/ms-marco-MiniLM-L-4-v2"),
)
model = TextCrossEncoder(model_name="Xenova/ms-marco-MiniLM-L-4-v2")
scores = list(model.rerank_pairs(
    [("What is AI?", "Artificial intelligence is ..."), ("What is ML?", "Machine learning is ..."),]
))
```

FastEmbed downloads model files the first time a model is initialized. By default, the cache directory is named `fastembed_cache` inside the system temporary directory. If that directory is cleaned up between runs, models may need to be downloaded again.

To use a persistent cache directory, pass `cache_dir` when creating a model:

```python
import os

from fastembed import TextEmbedding

embedding_model = TextEmbedding(cache_dir=os.path.expanduser("~/.cache/fastembed"))
```

You can also set the `FASTEMBED_CACHE_PATH` environment variable to choose the default cache directory for model classes that do not receive an explicit `cache_dir`:

```bash
export FASTEMBED_CACHE_PATH=$HOME/.cache/fastembed
```

When running FastEmbed in a container, mount the cache directory as a volume so downloaded model files are kept when the container is recreated. The container user must be able to write to the volume.

#### Offline loading

To prepare a model for a later run without network access, first populate a known cache directory while online:

```python
import os
from fastembed import TextEmbedding

model_name = "BAAI/bge-small-en-v1.5"
cache_dir = os.path.expanduser("~/.cache/fastembed")

# This run may download the model into cache_dir.
model = TextEmbedding(model_name=model_name, cache_dir=cache_dir)
```

A subsequent run can use the same model and cache without downloading files:

```python
import os
from fastembed import TextEmbedding

model_name = "BAAI/bge-small-en-v1.5"
cache_dir = os.path.expanduser("~/.cache/fastembed")

model = TextEmbedding(
    model_name=model_name,
    cache_dir=cache_dir,
    local_files_only=True,
)
```

If the required model files are missing from that cache, initialization with `local_files_only=True` raises a `ValueError` instead of downloading them.

For ONNX-backed models, `threads` sets the number of threads for the ONNX Runtime session in the calling process. With `embed(..., parallel=N)`, each worker process uses one thread. The CPU memory arena is on by default. FastEmbed releases the arena memory after calls with texts longer than 512 tokens, with batches larger than the default token budget, or with images, so most workloads can keep it on. Calls of shorter texts keep what they used, so the next call doesn't allocate it again. Set `enable_cpu_mem_arena=False` to turn the arena off. Benchmark runtime settings with your workload.

```python
from fastembed import TextEmbedding

model = TextEmbedding(
    model_name="BAAI/bge-small-en-v1.5",
    threads=4,
)
```

FastEmbed supports running on GPU devices. It requires installation of the `fastembed-gpu` package.

Check our example for detailed instructions: CUDA 12 and 13, installing CUDA and cuDNN from pip, and troubleshooting of the common issues.

#### On Apple Silicon

The first load compiles the model for each length in `coreml_lengths` and caches it in `cache_dir`. This can take a few minutes for larger models. The default `cache_dir` is in the temporary directory, which macOS clears after a few days without use, so pass your own to keep the compiled models. With `lazy_load=True`, each length compiles on first use or on `warmup()`. Image models compile once, without lengths.

Models without CoreML support run on the CPU, with a warning. So do batches of fewer than 4 texts or images, such as single queries, and texts longer than the largest length. Each length takes memory and disk space, so pick lengths that fit your data.

#### Usage with Qdrant

You might have to use quotes ``pip install 'qdrant-client[fastembed]'`` on zsh.

### FastEmbed · Getting started

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/Getting%20Started.ipynb)

Here you will learn how to use the fastembed package to embed your data into a vector space. The package is designed to be easy to use and fast. It is built on top of the ONNX standard, which allows for fast inference on a variety of hardware (called Runtimes in ONNX).

#### Quick Start

The fastembed package is designed to be easy to use. We'll be using `TextEmbedding` class. It takes a list of strings as input and returns a generator of vectors.

💡 You can learn more about generators from Python Wiki

```python
!pip install -Uqq fastembed
```

💡 Why do we use generators? &gt; &gt; We use them to save memory mostly. Instead of loading all the vectors into memory, we can load them one by one. This is useful when you have a large dataset and you don't want to load all the vectors at once.

```python
embeddings_generator = embedding_model.embed(documents)

for doc, vector in zip(documents, embeddings_generator):
    print("Document:", doc)
    print(f"Vector of type: {type(vector)} with shape: {vector.shape}")
```

We're using BAAI/bge-small-en-v1.5 a state of the art Flag Embedding model. The model does better than OpenAI text-embedding-ada-002. We've made it even faster by converting it to ONNX format and quantizing the model for you.

#### Format of the Document List

List of Strings: Your documents must be in a list, and each document must be a string

Queries: Add "query:" at the beginning of each query string

Passages: Add "passage:" at the beginning of each passage string

#### Beyond the default model

The default model is built for speed and efficiency. If you need a more accurate model, you can use the `TextEmbedding` class to load any model from our list of available models. You can find the list of available models using `TextEmbedding.list_supported_models()`.

```python
multilingual_large_model = TextEmbedding("intfloat/multilingual-e5-large")
```

Next: Checkout how to use FastEmbed with Qdrant for similarity search: FastEmbed with Qdrant

## FastEmbed · Docs · Docs · FastEmbed · Colbert with fastembed · FastEmbed · Fastembed GPU

### FastEmbed · Docs · Docs

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/index.md)

ONNX Runtime for inference

Better than OpenAI Ada-002

Default is Flag Embedding, which has shown good results on the MTEB leaderboard

List of supported models - including multilingual models

Here is an example for Retrieval Embedding Generation and how to use FastEmbed with Qdrant.

To install the FastEmbed library, pip works:

```bash
pip install fastembed
```

#### Usage with Qdrant

Might have to use ``pip install 'qdrant-client[fastembed]'`` on zsh.

### FastEmbed · Colbert with fastembed

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/ColBERT_with_FastEmbed.ipynb)

#### Late Interaction Text Embedding Models

As of version 0.3.0 FastEmbed supports Late Interaction Text Embedding Models and currently available with one of the most popular embedding model of the family - ColBERT.

Late Interaction Text Embedding Model is a kind of information retrieval model which performs query and documents interactions at the scoring stage. In order to better understand it, we can compare it to the models without interaction. For instance, if you take a sentence-transformer model, compute embeddings for your documents, compute embeddings for your queries, and just compare them by cosine similarity, then you're retrieving points without interaction.

there is no interaction between queries and documents at the early stage (embedding generation) nor at the late stage (during scoring).

we are trying to encapsulate all the document information in only one pooled embedding, and obviously, some information might be lost.

Late Interaction Text Embedding models are trying to address it by computing embeddings for each token in queries and documents, and then finding the most similar ones via model specific operation, e.g. ColBERT (Contextual Late Interaction over BERT) uses MaxSim operation. With this approach we can have not only a better representation of the documents, but also make queries and documents more aware one of another.

#### ColBERT in FastEmbed

FastEmbed provides a simple way to use ColBERT model, similar to the ones it has with `TextEmbedding`.

```python
from fastembed import LateInteractionTextEmbedding

LateInteractionTextEmbedding.list_supported_models()
```

NOTE*: ColBERT computes query and documents embeddings differently, make sure to use the corresponding methods.

```python
document_embeddings = list(
    embedding_model.embed(documents)
)  # embed and qury_embed return generators,
# which we need to evaluate by writing them to a list
query_embeddings = list(embedding_model.query_embed(queries))
```

Don't worry about query embeddings having the bigger shape in this case. ColBERT authors recommend to pad queries with [MASK] tokens to 32 tokens. They also recommends to truncate queries to 32 tokens, however we don't do that in FastEmbed, so you can put some straight into the queries.

#### MaxSim operator

Qdrant will support ColBERT as of the next version (v1.10), however, at the moment, you can compute embedding similarities manually.

#### Use-case recommendation

Despite ColBERT allows to compute embeddings independently and spare some workload offline, it still computes more resources than no interaction models. Due to this, it might be more reasonable to use ColBERT not as a first-stage retriever, but as a re-ranker.

The first-stage retriever would then be a no-interaction model, which e.g. retrieves first 100 or 500 examples, and leave the final ranking to the ColBERT model.

```python

```

### FastEmbed · Fastembed GPU

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/FastEmbed_GPU.ipynb)

#### FastEmbed on GPU

As of version 0.2.7 FastEmbed supports GPU acceleration.

This notebook covers the installation process and usage of fastembed on GPU.

#### Installation

Fastembed depends on `onnxruntime` and inherits its scheme of GPU support.

In order to use GPU with onnx models, you would need to have `onnxruntime-gpu` package, which substitutes all the `onnxruntime` functionality. Fastembed mimics this behavior and requires `fastembed-gpu` package to be installed.

```python
!pip install fastembed-gpu
```

`onnxruntime-gpu` and `onnxruntime` can't be installed in the same environment. If you have `onnxruntime` installed, you would need to uninstall it before installing `onnxruntime-gpu`. Same is true for `fastembed` and `fastembed-gpu`.

#### CUDA and cuDNN

With cuDNN from pip, both need a Turing GPU (compute capability 7.5) or newer: cuDNN 9.11 and CUDA 13 dropped older GPUs.

The `cuda` and `cudnn` extras of `onnxruntime-gpu` install both libraries from pip, and FastEmbed loads them before it creates a CUDA session, so you don't need a CUDA toolkit or `LD_LIBRARY_PATH`. With a driver of 580 or newer:

```python
!pip install -U fastembed-gpu "onnxruntime-gpu[cuda,cudnn]" -qqq
```

With an older driver, stay on CUDA 12 by keeping `onnxruntime-gpu` below 1.27. Use 1.24.4 or newer, which runs several models faster on the GPU (embeddinggemma-300m 4 to 7 times).

```python
!pip install fastembed-gpu "onnxruntime-gpu[cuda,cudnn]>=1.24.4,<1.27" -qqq
```

#### CUDA 11.x support

`onnxruntime-gpu` supports CUDA 11 up to 1.20.1, which is available from the CUDA 11 package feed:

```python
!pip install onnxruntime-gpu -i https://aiinfra.pkgs.visualstudio.com/PublicPackages/_packaging/onnxruntime-cuda-11/pypi/simple/ -qq
```

Older FastEmbed versions suggested `pip install onnxruntime-gpu --extra-index-url` with the CUDA 12 package feed. pip installs the newest version from any index, so that command now installs the CUDA 13 build from PyPI.

#### CUDA drivers

FastEmbed does not include NVIDIA drivers. With the pip extras above, the driver is all you need. Without them, install CUDA and cuDNN 9 yourself, as listed in the CUDA Execution Provider requirements, and make sure their libraries are on `LD_LIBRARY_PATH`.

Without the pip extras, the CUDA toolkit for your `onnxruntime-gpu` (CUDA 12.x or 13.x) has to be installed if it hasn't yet been set up.

#### Example of setting up CUDA 12.x on Ubuntu 22.04

Make sure to download an archive which has been created for your particular platform, CPU architecture and OS distribution.

For Ubuntu 22.04 with x86_64 CPU architecture the following archive has to be downloaded.

Specific CUDA libraries can be found in the meta packages section in the CUDA installation guide.

When installing CUDA, the environment variable might not be set by default. Make sure to add the following line to your environment variables:

```bash
LD_LIBRARY_PATH=/usr/local/cuda/lib64:$LD_LIBRARY_PATH
```

This will ensure that the CUDA libraries are properly linked.

#### CuDNN 9.x

CuDNN 9.x library can be installed via the following archive.

#### Example of setting up CuDNN 9.x on Ubuntu 22.04

When installing CuDNN, you can choose a specific version, cudnn-cuda-12 or cudnn-cuda-13

#### Common issues

CUDA library is not installed:

```bash
FAIL : Failed to load library libonnxruntime_providers_cuda.so with error: libcublasLt.so.x: cannot open shared object file: No such file or directory
```

CuDNN library is not installed:

```bash
FAIL : Failed to load library libonnxruntime_providers_cuda.so with error: libcudnn.so.x: cannot open shared object file: No such file or directory
```

CUDA library path is not set:

```bash
FAIL : Failed to load library libonnxruntime_providers_cuda.so with error: libcufft.so.x: failed to map segment from shared object
```

`nvidia-smi` shows the newest CUDA version the driver supports, and FastEmbed's warning names the CUDA version `onnxruntime-gpu` is built for. Install the CUDA 12 build, `pip install "onnxruntime-gpu[cuda,cudnn]&gt;=1.21,&lt;1.27"`, or update the driver. Then restart the kernel and create the model again.

## FastEmbed · Fastembed multi GPU / FastEmbed · Hindi tamil rag with navarasa7b

### FastEmbed · Fastembed multi GPU

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/FastEmbed_Multi_GPU.ipynb)

#### Prerequisites

Refer to this tutorial if you have issues with GPU dependencies

Access to a multi-GPU server

#### Multi-GPU using cuda argument with TextEmbedding Model

`device_ids=[0, 1]` specifies GPUs to use. Replace `[0, 1]` with available GPU IDs.

`parallel`: This parameter enables multi-GPU support by spawning child processes for each GPU specified in device_ids. To ensure proper utilization, the value of `parallel` must match the number of GPUs in device_ids. If using a single GPU, this parameter is not necessary.

`lazy_load`: Enabling `lazy_load` prevents redundant memory usage. Without `lazy_load`, the model is initially loaded into the memory of the first GPU by the main process. When child processes are spawned for each GPU, the model is reloaded on the first GPU, causing redundant memory consumption and inefficiencies.

### FastEmbed · Fastembed vs hf comparison

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/FastEmbed_vs_HF_Comparison.ipynb)

Comparing the performance of Huggingface's 🤗 Transformers and ⚡ FastEmbed️ on a simple task on the following machine: Apple M2 Max, 32 GB RAM.

Importing the necessary libraries for this comparison.

```python
!pip install matplotlib transformers torch -qq
```

data is a list of strings, each string is a document.

```python
documents: list[str] = [
    "Chandrayaan-3 is India's third lunar mission",
    "It aimed to land a rover on the Moon's surface - joining the US, China and Russia",
    "The mission is a follow-up to Chandrayaan-2, which had partial success",
    "Chandrayaan-3 will be launched by the Indian Space Research Organisation (ISRO)",
    "The estimated cost of the mission is around $35 million",
    "It will carry instruments to study the lunar surface and atmosphere",
    "Chandrayaan-3 landed on the Moon's surface on 23rd August 2023",
    "It consists of a lander named Vikram and a rover named Pragyan similar to Chandrayaan-2. Its propulsion module would act like an orbiter.",
    "The propulsion module carries the lander and rover configuration until the spacecraft is in a 100-kilometre (62 mi) lunar orbit",
    "The mission used GSLV Mk III rocket for its launch",
    "Chandrayaan-3 was launched from the Satish Dhawan Space Centre in Sriharikota",
    "Chandrayaan-3 was launched earlier in the year 2023",
]
len(documents)
```

We'll be using the Huggingface Transformers with PyTorch library to generate embeddings. We'll be using the same model across both libraries for a fair(er?) comparison.

```python
class HF:
    """
    HuggingFace Transformer implementation of FlagEmbedding
    """

    def __init__(self, model_id: str) -> None:
        self.model = AutoModel.from_pretrained(model_id)
        self.tokenizer = AutoTokenizer.from_pretrained(model_id)

    def embed(self, texts: list[str]):
        encoded_input = self.tokenizer(
            texts, max_length=512, padding=True, truncation=True, return_tensors="pt"
        )
        model_output = self.model(**encoded_input)
        sentence_embeddings = model_output[0][:, 0]
        sentence_embeddings = F.normalize(sentence_embeddings)
        return sentence_embeddings


model_id = "BAAI/bge-small-en-v1.5"
hf = HF(model_id=model_id)
hf.embed(documents).shape
```

Sorry, don't have a lot to set up here. We'll be using the default model, which is Flag Embedding, same as the Huggingface model.

```python
embedding_model = TextEmbedding(model_name=model_id)
```

Let's run the comparison and see the results.

This is a very important question. Let's see if the embeddings are the same.

```python
def calculate_cosine_similarity(embeddings1: Tensor, embeddings2: Tensor) -> float:
    """
    Calculate cosine similarity between two sets of embeddings
    """
    return F.cosine_similarity(embeddings1, embeddings2).mean().item()


calculate_cosine_similarity(hf.embed(documents), Tensor(list(embedding_model.embed(documents))))
```

This indicates the embeddings are quite close to each with a cosine similarity of 0.99 for BAAI/bge-small-en and 0.92 for BAAI/bge-small-en-v1.5. This gives us confidence that the embeddings are the same and we are not sacrificing accuracy for speed.

### FastEmbed · Hindi tamil rag with navarasa7b

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/Hindi_Tamil_RAG_with_Navarasa7B.ipynb)

#### Hindi and Tamil Question Answer / RAG

In this notebook, we use new Navarasa LLMs from TeluguLLM to create a Hindi and Tamil Question Answering system. Since we're using a 7B model with PEFT, this notebook is run on Google Colab with an A100. If you're working with a smaller machine, I'd encourage to try the 2B model instead.

```python
!pip install -U fastembed datasets qdrant-client peft transformers accelerate bitsandbytes -qq
```

#### Setting Up

We'll download the dataset, our LLM model weights and embedding model weights next

```python
embedding_model = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
model_id = "Telugu-LLM-Labs/Indic-gemma-2b-finetuned-sft-Navarasa"
```

This dataset has questions and contexts which have corresponding answers. The answers must be found by the LLM. This is an extractive Question Answering problem.

In order to do this, we'll setup an embedding model from FastEmbed. And then add it to Qdrant in memory mode, which is powered by Numpy.

```python
embedding_model = TextEmbedding(model_name=embedding_model)
```

We'll use the 7B model here, the 2B model isn't great and was suffering from reading comprehension challenges.

#### Downloading the Navarasa LLM

We'll download the Navarasa LLM from TeluguLLM-Labs. This is a 7B model with PEFT.

```python
model = AutoPeftModelForCausalLM.from_pretrained(
    model_id,
    load_in_4bit=False,
    token=hf_token,
)
tokenizer = AutoTokenizer.from_pretrained(model_id)
```

#### Selecting a Question

I've randomly selected a question here, with a specific and we then find the answer to it. We have the correct answer for it too -- so we can compare the two when you run the code.

```python
idx = 997

question = questions[idx]
print(question)
search_context = search_client.search(
    query_vector=embed_text(question), collection_name="hindi_tamil_contexts", limit=2
)
```

## FastEmbed · Hybrid search / FastEmbed · Splade with fastembed

### FastEmbed · Hybrid search

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/Hybrid_Search.ipynb)

This notebook demonstrates the usage of Hybrid Search with FastEmbed & Qdrant.

Setup: Download and install the required dependencies

Preview data: Load and preview the data

Create Sparse Embeddings: Create SPLADE++ embeddings for the data

Create Dense Embeddings: Create BGE-Large-en-v1.5 embeddings for the data

Indexing: Index the embeddings using Qdrant

Search: Perform Hybrid Search using FastEmbed & Qdrant

Ranking: Rank the search results with Reciprocal Rank Fusion (RRF)

#### Setup

In order to get started, you need a few dependencies, and we'll install them next:

```python
!pip install -qU qdrant-client fastembed datasets transformers
```

#### Create Sparse Embeddings

The previous output is a SparseEmbedding object for the first document in our list.

It contains two arrays: values and indices.

The 'values' array represents the weights of the features (tokens) in the document.

The 'indices' array represents the indices of these features in the model's vocabulary.

Each pair of corresponding values and indices represents a token and its weight in the document.

This is still a little abstract, so let's use the tokenizer vocab to make sense of these indices.

```python
SparseTextEmbedding.list_supported_models()
```

#### Create Dense Embeddings

Notice that FastEmbed uses data parallelism to speed up the embedding generation process.

This improves throughput and reduces the time it takes to generate embeddings for large datasets.

For our small dataset here, on my local machine -- it reduces the time from user's 6 min 15 seconds to a wall time of about 3 min 6 seconds, or about 2x faster. This is a function of the number of CPU cores available on the machine, CPU usage and other factors -- so your mileage may vary.

```python
df["sparse_embedding"]
```

#### About Qdrant

Qdrant is a vector similarity search engine that allows you to index and search high-dimensional vectors. It supports both sparse and dense embeddings, and it's a great tool for building search engines.

Here, we use the memory mode which is Numpy under the hood for demonstration purposes. In production, you can use the Docker or Cloud for full DB support.

```python
collection_name = "esci"
client.create_collection(
    collection_name,
    vectors_config={
        "text-dense": VectorParams(
            size=1024,  # OpenAI Embeddings
            distance=Distance.COSINE,
        )
    },
    sparse_vectors_config={
        "text-sparse": SparseVectorParams(
            index=SparseIndexParams(
                on_disk=False,
            )
        )
    },
)
```

#### Ranking

We'll combine the results from the two models using Reciprocal Rank Fusion (RRF). You can

It is a simple and effective method for combining search results.

It is robust to the differences in the ranking scores of the two or more ranking lists.

It is easy to implement and requires minimal tuning (only one parameter: alpha, which we don't tune here).

Based on this, let's convert our sparse and dense results into rank lists. And then, we'll use the Reciprocal Rank Fusion (RRF) algorithm to combine them.

```python
def rank_list(search_result: list[ScoredPoint]):
    return [(point.id, rank + 1) for rank, point in enumerate(search_result)]


dense_rank_list, sparse_rank_list = rank_list(search_results[0]), rank_list(search_results[1])
```

Next, let's check the ESCI (Exact, Substitute, Compliment, and Irrelvant) label for the results against the source data.

```python
ids = [item[0] for item in rrf_rank_list]
df[df["query"] == query_text]

for idx in ids:
    print(df.iloc[idx]["esci_label"])
```

This was amazing! We pulled only Exact results with k=10. This is a great result for a small dataset like this with out of the box vectors which are not even fine-tuned for e-Commerce.

```python
len(rrf_rank_list)
```

#### Conclusion

In this notebook, we demonstrated the usage of Hybrid Search with FastEmbed & Qdrant. We used FastEmbed to create Sparse and Dense embeddings for the data and indexed them using Qdrant. We then performed Hybrid Search using FastEmbed & Qdrant and ranked the search results using Reciprocal Rank Fusion (RRF).

### FastEmbed · Image embedding

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/Image_Embedding.ipynb)

#### Image Embedding

As of version 0.3.0 fastembed supports computation of image embeddings.

The process is as easy and straightforward as with text embeddings. Let's see how it works.

```python
from fastembed import ImageEmbedding

model = ImageEmbedding("Qdrant/resnet50-onnx")

embeddings_generator = model.embed(
    ["../../tests/misc/image.jpeg", "../../tests/misc/small_image.jpeg"]
)
embeddings_list = list(embeddings_generator)
embeddings_list
```

#### Preprocessing

Preprocessing is encapsulated in the ImageEmbedding class, applied operations are identical to the ones provided by Hugging Face Transformers. You don't need to think about batching, opening/closing files, resizing images, etc., Fastembed will take care of it.

#### Supported models

List of supported image embedding models can either be found here or by calling the `ImageEmbedding.list_supported_models()` method.

```python
ImageEmbedding.list_supported_models()
```

### FastEmbed · Splade with fastembed

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/examples/SPLADE_with_FastEmbed.ipynb)

#### Introduction to SPLADE with FastEmbed

In this notebook, we will explore how to generate Sparse Vectors -- in particular a variant of the SPLADE.

💡 The original naver/SPLADE models were licensed CC BY-NC-SA 4.0 -- Not for Commercial Use. This SPLADE++ model is Apache License and hence, licensed for commercial use.

#### Outline

Setting up the environment

Generating SPLADE vectors with FastEmbed

Observations and Design Choices

SPLADE was a novel method for _learning_ sparse vectors for text representation. This model beats BM25 -- the underlying approach for the Elastic/Lucene family of implementations. Thus making it highly effective for tasks such as information retrieval, document classification, and more.

The key advantage of SPLADE is its ability to generate sparse vectors, which are more efficient and interpretable than dense vectors. This makes SPLADE a powerful tool for handling large-scale text data.

#### Setting up the environment

This notebook uses few dependencies, which are installed below:

```python
# !pip install -q fastembed
```

You can find the list of all supported Sparse Embedding models by calling this API: `SparseTextEmbedding.list_supported_models()`

```python
# Let's print the first 5 features and their weights for better understanding.
for i in range(5):
    print(
        f"Token at index {sparse_embeddings_list[0].indices[i]} has weight {sparse_embeddings_list[0].values[i]}"
    )
```

#### Observations and Model Design Choices

The relative order of importance is quite useful. The most important tokens in the sentence have the highest weights.

Term Expansion: The model can expand the terms in the document. This means that the model can generate weights for tokens that are not present in the document but are related to the tokens in the document. This is a powerful feature that allows the model to capture the context of the document. Here, you'll see that the model has added the tokens '3' from 'third' and 'moon' from 'lunar' to the sparse vector.

#### Design Choices

The weights are not normalized. This means that the sum of the weights is not 1 or 100. This is a common practice in sparse embeddings, as it allows the model to capture the importance of each token in the document.

Tokens are included in the sparse vector only if they are present in the model's vocabulary. This means that the model will not generate a weight for tokens that it has not seen during training.

Tokens do not map to words directly -- allowing you to gracefully handle typo errors and out-of-vocabulary tokens.

## FastEmbed · Binary quantization from scratch / FastEmbed · Retrieval with fastembed

### FastEmbed · Binary quantization from scratch

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/experimental/Binary%20Quantization%20from%20Scratch.ipynb)

Loading Data: OpenAI embeddings are loaded from a parquet files (we can load upto 1M embedding) and concatenated into one array.

Binary Conversion: A new array with the same shape is initialized with zeros, and the positive values in the original vectors are set to 1.

Accuracy Function: The accuracy function compares original vectors with binary vectors for a given index, limit, and oversampling rate. The comparison is done using dot products and logical XOR, sorting the results, and measuring the intersection.

Testing: The accuracy is tested for different oversampling rates (1, 2, 4), revealing a correctness of 0.96 for an oversampling of 4.

We will use the accuracy function to compare the original vectors with the binary vectors for a given index, limit, and oversampling rate. The comparison is done using dot products and logical XOR, sorting the results, and measuring the intersection.

```python
def accuracy(idx, limit: int, oversampling: int):
    scores = np.dot(openai_vectors, openai_vectors[idx])
    dot_results = np.argsort(scores)[-limit:][::-1]

    bin_scores = n_dim - np.logical_xor(openai_bin, openai_bin[idx]).sum(axis=1)
    bin_results = np.argsort(bin_scores)[-(limit * oversampling) :][::-1]

    return len(set(dot_results).intersection(set(bin_results))) / limit
```

#### ㆓ Binary Conversion

Here, we will use 0 as the threshold for the binary conversion. All values greater than 0 will be set to 1, and others will remain 0. This is a simple and effective way to convert continuous values into binary values for OpenAI embeddings.

```python
results = pd.DataFrame(results)
results
```

### FastEmbed · Binary quantization with qdrant

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/qdrant/Binary_Quantization_with_Qdrant.ipynb)

In the world of large-scale data retrieval and processing, efficiency is crucial. With the exponential growth of data, the ability to retrieve information quickly and accurately can significantly affect system performance. This blog post explores a technique known as binary quantization applied to OpenAI embeddings, demonstrating how it can enhance retrieval latency by 20x or more.

OpenAI embeddings are numerical representations of textual information. They transform text into a vector space where semantically similar texts are mapped close together. This mathematical representation enables computers to understand and process human language more effectively.

#### Binary Quantization

Load Embeddings: OpenAI embeddings are loaded from parquet files.

Binary Transformation: The continuous valued vectors are converted into binary form. Here, values greater than 0 are set to 1, and others remain 0.

Comparison & Retrieval: Binary vectors are used for comparison using logical XOR operations and other efficient algorithms.

Binary Quantization is a promising approach to improve retrieval speeds and reduce memory footprint of vector search engines. In this notebook we will show how to use Qdrant to perform binary quantization of vectors and perform fast similarity search on the resulting index.

#### Table of Contents

Download and Slice Dataset

#### 2. Download and Slice Dataset

We will be using the dbpedia-entities dataset from the HuggingFace Datasets library. This contains 100K vectors of 1536 dimensions each

```python
dataset = datasets.load_dataset(
    "Qdrant/dbpedia-entities-openai3-text-embedding-3-small-1536-100K", split="train"
)
len(dataset)
```

#### Preparing a query dataset

For the purpose of this illustration, we'll take a few vectors which we know are already in the index and query them. We should get the same vectors back as results from the Qdrant index.

```python
query_indices = random.sample(range(len(dataset)), 100)
query_dataset = dataset[query_indices]
query_indices
```

It might seem that with oversampling=1.0 and limit=1 Qdrant retrieves only 1 point, and it does not matter whether we rescore it or not, it should stay the same, but with a different score (from original vectors).

HNSW is an approximate algorithm, and it might return different results for the same query.

Qdrant stores points in segments. When we do a query for 1 point, Qdrant looks for this one point in each segment, and then chooses the best match.

In this example we had 8 segments, Qdrant found 8 points with binary scores, replaced their scores with original vectors scores, and selected the best one from them, which led to a better accuracy.

### FastEmbed · Retrieval with fastembed

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/qdrant/Retrieval_with_FastEmbed.ipynb)

Setup: Installing the necessary packages.

Importing Libraries: Importing FastEmbed and other libraries.

Data Preparation: Example data and embedding generation.

Querying: Defining a function to search documents based on a query.

Running Queries: Running example queries.

#### Setup

First, we need to install the dependencies. `fastembed` to create embeddings and perform retrieval.

```python
# !pip install fastembed --quiet --upgrade
```

Importing the necessary libraries:

```python
import numpy as np

from fastembed import TextEmbedding
```

#### Data Preparation

We initialize the embedding model and generate embeddings for the documents.

#### Querying

We'll define a function to print the top k documents based on a query, and prepare a sample query.

```python
query = "Who was Maharana Pratap?"
query_embedding = next(iter(embedding_model.query_embed(query)))
plain_query_embedding = next(iter(embedding_model.embed(query)))


def print_top_k(query_embedding, embeddings, documents, k=5):
    # use numpy to calculate the cosine similarity between the query and the documents
    scores = np.dot(embeddings, query_embedding)
    # sort the scores in descending order
    sorted_scores = np.argsort(scores)[::-1]
    # print the top 5
    for i in range(k):
        print(f"Rank {i + 1}: {documents[sorted_scores[i]]}")
```

The `query_embed` is specifically designed for queries, leading to more relevant and context-aware results. The retrieved documents tend to align closely with the query's intent.

In contrast, `embed` is a more general-purpose representation that might not capture the nuances of the query as effectively. The retrieved documents using plain embeddings might be less relevant or ordered differently compared to the results obtained using query embeddings.

Conclusion: Using query and passage embeddings leads to more relevant and context-aware results.

## FastEmbed · Usage with qdrant / Client · Local collection

### FastEmbed · Usage with qdrant

[Source · qdrant/fastembed](https://github.com/qdrant/fastembed/blob/main/docs/qdrant/Usage_With_Qdrant.ipynb)

#### Usage With Qdrant

This notebook demonstrates how to use FastEmbed and Qdrant to perform vector search and retrieval. Qdrant is an open-source vector similarity search engine that is used to store, organize, and query collections of high-dimensional vectors.

We will use the Qdrant to add a collection of documents to the engine and then query the collection to retrieve the most relevant documents.

Setup: Installing necessary packages, including the Qdrant Client and FastEmbed.

#### Setup

First, we need to install the dependencies. `fastembed` to create embeddings and perform retrieval, and `qdrant-client` to interact with the Qdrant database.

```python
!pip install 'qdrant-client[fastembed]' --quiet --upgrade
```

The `add` creates a collection if it does not already exist. Now, we can add the documents to the collection:

```python
client = QdrantClient(":memory:")
client.add(collection_name="test_collection", documents=documents)
```

These are the ids of the documents we just added. We don't have a use for them in this tutorial, but they can be used to update or delete documents.

```python
# Prepare your documents, metadata, and IDs
docs = ["Qdrant has Langchain integrations", "Qdrant also has Llama Index integrations"]
metadata = [
    {"source": "Langchain-docs"},
    {"source": "Linkedin-docs"},
]
ids = [42, 2]

# Use the new add method
client.add(collection_name="demo_collection", documents=docs, metadata=metadata, ids=ids)
```

Behind the scenes, Qdrant Client uses the FastEmbed library to make a passage embedding and then uses the Qdrant API to upsert the documents with metadata, put together as a Points into the collection.

```python
search_result = client.query(
    collection_name="demo_collection", query_text="This is a query document"
)
print(search_result)
```

Remember to properly handle the closing of the client connection and further customization of the query parameters according to your specific needs.

The official Qdrant Python client documentation can be found here

### Client · Qdrant client

[Source · qdrant-client 1.21.0](https://pypi.org/project/qdrant-client/1.21.0/)

Module file · `qdrant_client/qdrant_client.py`

**`QdrantClient`**

Entry point to communicate with Qdrant service via REST or gRPC API.

It combines interface classes and endpoint implementation. Additionally, it provides custom implementations for frequently used methods like initial collection upload.

All methods in QdrantClient accept both gRPC and REST structures as an input. Conversion will be performed automatically.

`Args` — If `":memory:"` - use in-memory Qdrant instance. If `str` - use it as a `url` parameter. If `None` - use default values for `host` and `port`.

`url` — either host or str of "Optional[scheme], host, Optional[port], Optional[prefix]".

`port` — Port of the REST API interface. Default: 6333 Also used when `url` has no port. Set to `None` to use the scheme's default port (80 for http, 443 for https), for example behind a reverse proxy.

`grpc_port` — Port of the gRPC interface. Default: 6334

`prefer_grpc` — If `true` - use gPRC interface whenever possible in custom methods.

`https` — If `true` - use HTTPS(SSL) protocol. Default: `None`

`api_key` — API key for authentication in Qdrant Cloud. Default: `None` prefix: If not `None` - add `prefix` to the REST URL path.

`Default` — `None` timeout: Timeout for REST and gRPC API requests.

`Default` — 5 seconds for both REST and gRPC (when timeout is None)

`host` — Host name of Qdrant service. If url and host are None, set to 'localhost'.

`path` — Persistence path for QdrantLocal. Default: `None`

`force_disable_check_same_thread` — Only use this if you can guarantee that you can resolve the thread safety outside QdrantClient.

`auth_token_provider` — Callback function to get Bearer access token. If given, the function will be called before each request to get the token.

`check_compatibility` — If `true` - check compatibility with the server version. Default: `true`

`grpc_options` — a mapping of gRPC channel options

`cloud_inference` — If `true` - do inference of `models.Document` and other models in Qdrant Cloud. Default: `False`.

`local_inference_batch_size` — inference batch size used by fastembed when using local inference with `models.Document` and other models.

`pool_size` — connection pool size, Default: None. Default value for gRPC connection pool is 3, rest default is inherited from `httpx` (default: 100)

`headers` — Custom headers to send with every request. kwargs: Additional arguments passed directly into REST client initialization

**`QdrantClient.close`**

Closes the connection to Qdrant

`grpc_grace` — Grace period for gRPC connection close. Default: None

**`QdrantClient.grpc_collections`**

gRPC client for collections methods

**`QdrantClient.grpc_points`**

gRPC client for points methods

**`QdrantClient.query_batch_points`**

Perform any search, recommend, discovery, context search operations in batch, and mitigate network overhead

`collection_name` — Name of the collection

`requests` — List of query requests

`consistency` — - int - number of replicas to query, values should present in all queried replicas - 'majority' - query all replicas, but return values present in the majority of replicas - 'quorum' - query the majority of replicas, return values present in all of them - 'all' - query all replicas, and return values present in all replicas timeout: Overrides global timeout for this search. Unit is seconds.

`on_error` — Use "fail_query" to return query-specific errors in each response's error field. By default ("fail_batch"), one error fails the whole batch.

**`QdrantClient.query_points`**

Universal endpoint to run any available operation, such as search, recommendation, discovery, context search.

`Args` — query: Query for the chosen search type operation. - If `str` - use string as UUID of the existing point as a search query. - If `int` - use integer as ID of the existing point as a search query. - If `list[float]` - use as a dense vector for nearest search. - If `list[list[float]]` - use as a multi-vector for nearest search. - If `SparseVector` - use as a sparse vector for nearest search. - If `Query` - use as a query for specific search type. - If `NumpyArray` - use as a dense vector for nearest search. - If `Document` - infer vector from the document text and use it for nearest search (requires `fastembed` package installed). - If `None` - return first `limit` points from the collection.

`prefetch` — prefetch queries to make a selection of the data to be used with the main query

`query_filter` — - If `None` - search among all vectors

`limit` — How many results return

`offset` — May be used to paginate results.

`Note` — large offset values may cause performance issues.

`with_payload` — - If `True` - attach all payload - If `False` - do not attach any payload - If List of string - include only specified fields - If `PayloadSelector` - use explicit rules

`with_vectors` — - If `False` - Do not attach vector. - If List of string - include only specified fields - Default: `False`

`with_prefetch_scores` — Missing hits are None. Unscored hits have a None score.

`score_threshold` — If defined, less similar results will not be returned. Score of the returned result might be higher or smaller than the threshold depending on the Distance function used. E.g. for cosine similarity only higher scores will be returned.

`using` — If `None` - use default vectors or provided in named vector structures.

`lookup_from` — discovery and context queries. If `None` - current collection will be used.

`consistency` — - int - number of replicas to query, values should present in all queried replicas - 'majority' - query all replicas, but return values present in the majority of replicas - 'quorum' - query the majority of replicas, return values present in all of them - 'all' - query all replicas, and return values present in all replicas

`shard_key_selector` — If `None` - query all shards. Only works for collections with `custom` sharding method. timeout: Overrides global timeout for this search. Unit is seconds.

**`QdrantClient.query_points_groups`**

Universal endpoint to group on any available operation, such as search, recommendation, discovery, context search.

`group_size` — How many results return for each group

`group_by` — Name of the payload field to group by. Field must be of type "keyword" or "integer". Nested fields are specified using dot notation, e.g. "nested_field.subfield".

`with_lookup` — If specified, each group will contain a record from the specified collection with the same id as the group id. In addition, the parameter allows to specify which parts of the record should be returned, like in `with_payload` and `with_vectors` parameters.

`lookup_from` — If `None` - current collection will be used.

**`QdrantClient.search_matrix_pairs`**

Compute distance matrix for sampled points with a pair-based output format.

`limit` — How many neighbors per sample to find.

`sample` — How many points to select and search within.

`using` — Name of the vectors to use for search. If `None`, use default vectors.

`consistency` — Read consistency of the search. Defines how many replicas should be queried before returning the result. Values: - int: Number of replicas to query, values should be present in all queried replicas. - 'majority': Query all replicas, but return values present in the majority of replicas. - 'quorum': Query the majority of replicas, return values present in all of them. - 'all': Query all replicas, and return values present in all replicas.

`timeout` — Overrides global timeout for this search. Unit is seconds.

`shard_key_selector` — This parameter allows specifying which shards should be queried. If `None`, query all shards. Only works for collections with the `custom` sharding method.

**`QdrantClient.search_matrix_offsets`**

Compute distance matrix for sampled points with an offset-based output format.

`consistency` — Read consistency of the search. Defines how many replicas should be queried before returning the result. Values: - int: Number of replicas to query, values should present in all queried replicas. - 'majority': Query all replicas, but return values present in the majority of replicas. - 'quorum': Query the majority of replicas, return values present in all of them. - 'all': Query all replicas and return values present in all replicas.

**`QdrantClient.scroll`**

Scroll over all (matching) points in the collection.

This method provides a way to iterate over all stored points with some optional filtering condition. Scroll does not apply any similarity estimations, it will return points sorted by id in ascending order.

`scroll_filter` — If provided - only returns points matching filtering conditions

`limit` — How many points to return

`order_by` — Order the records by a payload key. If `None` - order by id

`offset` — If provided - skip points with ids less than given `offset`

`with_vectors` — - If `False` (default) - Do not attach vector. - If List of string - include only specified fields

`shard_key_selector` — If `None` - query all shards. Only works for collections with `custom` sharding method.

timeout: Overrides global timeout for this operation. Unit is seconds.

**`QdrantClient.count`**

Count points in the collection.

Count points in the collection matching the given filter.

`exact` — If `False` - provide the approximate count of points matching the filter. Works faster.

**`QdrantClient.facet`**

Facet counts for the collection. For a specific payload key, returns unique values along with their counts. Higher counts come first in the results.

`key` — Payload field to facet

`limit` — Maximum number of hits to return

`exact` — If `True` - provide the exact count of points matching the filter. If `False` - provide the approximate count of points matching the filter. Works faster.

**`QdrantClient.upsert`**

Update or insert a new point into the collection.

If point with given ID already exists - it will be overwritten.

`collection_name` — To which collection to insert

`points` — Batch or list of points to insert

`wait` — Await for the results to be processed.

`shard_key_selector` — If multiple shard_keys are provided, the update will be written to each of them. Only works for collections with `custom` sharding method.

`update_filter` — If specified, only points that match this filter will be updated, others will be inserted

`update_mode` — Allows to alter default upsert behavior, instead of inserting a point if it does not exist, or updating it if it does, can be set to insert-only or update-only strategies.

`timeout` — If timeout is reached, server will return `WAIT_TIMEOUT` status, meaning that operation was accepted but not yet applied

**`QdrantClient.update_vectors`**

Update specified vectors in the collection. Keeps payload and unspecified vectors unchanged.

`points` — List of (id, vector) pairs to update. Vector might be a list of numbers or a dict of named vectors.

**`QdrantClient.retrieve`**

Retrieve stored points by IDs

`ids` — list of IDs to lookup

`with_vectors` — - If `False` - Do not attach vector. - If List of string - Attach only specified vectors. - Default: `False`

**`QdrantClient.set_payload`**

Modifies payload of the specified points.

**`QdrantClient.overwrite_payload`**

Overwrites payload of the specified points After this operation is applied, only the specified payload will be present in the point. The existing payload, even if the key is not specified in the payload, will be deleted.

**`QdrantClient.clear_payload`**

Delete all payload for selected points

`wait` — Await for the results to be processed. - If `true`, result will be returned only when all changes are applied - If `false`, result will be returned immediately after the confirmation of receiving.

**`QdrantClient.batch_update_points`**

Batch update points in the collection.

`update_operations` — List of update operations

**`QdrantClient.update_collection_aliases`**

Operation for performing changes of collection aliases.

Alias changes are atomic, meaning that no collection modifications can happen between alias operations.

`Args` — timeout: Wait for operation commit timeout in seconds. If timeout is reached - request will return with service error.

**`QdrantClient.get_collections`**

Get list name of all existing collections

**`QdrantClient.get_collection`**

Get detailed information about specified existing collection

**`QdrantClient.collection_exists`**

Check whether collection already exists

**`QdrantClient.update_collection`**

Update parameters of the collection

`optimizers_config` — Override for optimizer configuration

`collection_params` — Override for collection parameters

`vectors_config` — Override for vector-specific configuration

`hnsw_config` — Override for HNSW index params

`quantization_config` — Override for quantization params

`timeout` — If timeout is reached - request will return with service error.

`sparse_vectors_config` — Override for sparse vector-specific configuration

`strict_mode_config` — Override for strict mode configuration

`metadata` — Arbitrary JSON-like metadata for the collection, will be merged with already stored metadata

`rescoring_strategy` — "by_segment", "by_shard" or "auto" (the server's recommended strategy). Takes effect on the next search, nothing is rebuilt. Returns: Operation result

**`QdrantClient.create_collection`**

Create empty collection with given parameters

`Args` — vectors_config: Configuration of the vector storage. Vector params contains size and distance for the vector storage. If dict is passed, service will create a vector storage for each key in the dict. If single VectorParams is passed, service will create a single anonymous vector storage.

`sparse_vectors_config` — The service will create a sparse vector storage for each key in the dict.

### Client · Local collection

[Source · qdrant-client 1.21.0](https://pypi.org/project/qdrant-client/1.21.0/)

Module file · `qdrant_client/local/local_collection.py`

**`validate_dense_vector`**

Reject empty, nested and NaN dense vectors, as the server does at write time.

**`validate_vector_dimension`**

Reject a vector whose size does not match the collection's, as the server does.

Without this a wrong-size dense vector reached numpy and died with a raw broadcast error part-way through the write, and a wrong-size multivector was stored silently.

**`validate_multivector`**

Reject empty multivectors, empty sub-vectors and NaN values, as the server does.

**`QueryError`**

A failure that can be returned for one query in a batch.

**`LocalCollection`**

LocalCollection is a class that represents a collection of vectors in the local storage.

`location` — path to the collection directory. If None, the collection will be created in memory.

`force_disable_check_same_thread` — force disable check_same_thread for sqlite3 connection. default: False

**`LocalCollection.query_points`**

Queries points in the local collection, resolving any prefetches first.

Assumes all vectors have been homogenized so that there are no ids in the inputs

**`set_prefetch_limit_iteratively`**

Set.limit on all nested Prefetch objects without recursion.

## Client · Qdrant local · Client · Fastembed common · Client · Qdrant fastembed

### Client · Qdrant local

[Source · qdrant-client 1.21.0](https://pypi.org/project/qdrant-client/1.21.0/)

Module file · `qdrant_client/local/qdrant_local.py`

**`QdrantLocal`**

Everything Qdrant server can do, but locally.

Use this implementation to run vector search without running a Qdrant server. Everything that works with local Qdrant will work with server Qdrant as well.

Use for small-scale data, demos, and tests. If you need more speed or size, use Qdrant server.

`location` — Where to store data. Can be a path to a directory or `:memory:` for in-memory storage.

`force_disable_check_same_thread` — Disable SQLite check_same_thread check. Use only if you know what you are doing.

**`QdrantLocal.create_collection`**

Create a local collection after validating its name and vector configuration.

### Client · Fastembed common

[Source · qdrant-client 1.21.0](https://pypi.org/project/qdrant-client/1.21.0/)

Module file · `qdrant_client/fastembed_common.py`

**`FastEmbedMisc.list_text_models`**

Lists the supported dense text models.

Requires invocation of TextEmbedding.list_supported_models() to support custom models.

**`FastEmbedMisc.list_image_models`**

Lists the supported image dense models.

Custom image models are not supported yet, but calls to ImageEmbedding.list_supported_models() is done each time in order for preserving the same style as with TextEmbedding.

**`FastEmbedMisc.list_late_interaction_text_models`**

Lists the supported late interaction text models.

Custom late interaction models are not supported yet, but calls to LateInteractionTextEmbedding.list_supported_models() is done each time in order for preserving the same style as with TextEmbedding.

**`FastEmbedMisc.list_late_interaction_multimodal_models`**

Lists the supported late interaction multimodal models.

Custom late interaction multimodal models are not supported yet, but calls to LateInteractionMultimodalEmbedding.list_supported_models() is done each time in order for preserving the same style as with TextEmbedding.

**`FastEmbedMisc.list_sparse_models`**

Lists the supported sparse models.

Custom sparse models are not supported yet, but calls to SparseTextEmbedding.list_supported_models() is done each time in order for preserving the same style as with TextEmbedding.

**`FastEmbedMisc.is_supported_text_model`**

Checks if the model is supported by fastembed.

`model_name` — The name of the model to check.

`bool` — True if the model is supported, False otherwise.

### Client · Qdrant fastembed

[Source · qdrant-client 1.21.0](https://pypi.org/project/qdrant-client/1.21.0/)

Module file · `qdrant_client/qdrant_fastembed.py`

**`QdrantFastembedMixin.list_sparse_models`**

Lists the supported sparse text models.

**`QdrantFastembedMixin.get_embedding_size`**

Get the size of the embeddings produced by the specified model.

`int` — the size of the embeddings produced by the model.

## Client · Models · Models · Text embedding · Sparse text embedding

### Client · Models · Models

[Source · qdrant-client 1.21.0](https://pypi.org/project/qdrant-client/1.21.0/)

Module file · `qdrant_client/http/models/models.py`

**`BatchErrorMode`**

Defines how an error in one of the queries of a batch affects the whole batch * `fail_batch` - default, an error in any query fails the whole batch request * `fail_query` - an error caused by a query itself (e.g. a referenced point is not found) fails only that query. Its result is returned with empty `points` and the `error` field set, other queries are executed normally. Errors not related to a specific query (e.g. timeout, unavailable shards, strict mode) still fail the whole batch.

**`Bm25Config`**

Configuration of the local bm25 models.

**`ChangeAliasesOperation`**

Operation for performing changes of collection aliases. Alias changes are atomic, meaning that no collection modifications can happen between alias operations.

**`ClusterStatusOneOf1`**

Description of enabled cluster

**`CollectionClusterInfo`**

Current clustering distribution for the collection

**`CollectionConfig`**

Information about the collection configuration

**`CollectionExistence`**

State of existence of a collection, true = exists, false = does not exist

**`CollectionInfo`**

Current statistics and configuration of the collection

**`CollectionStatus`**

Current state of the collection. `Green` - all good. `Yellow` - optimization is running, 'Grey' - optimizations are possible but not triggered, `Red` - some operations failed and was not recovered

**`ContainerRuntime`**

Container runtime Qdrant is running under (`none` if bare metal).

**`CountRequest`**

Count Request Counts the number of points which satisfy the given filter. If filter is not provided, the count of all points in the collection will be returned.

**`CreateCollection`**

Operation for creating new collection and (optionally) specify index params

**`Dbsf`**

Parameters for Distribution-Based Score Fusion

**`DeleteAlias`**

Delete alias if exists

**`DeletePayload`**

This data structure is used in API interface and applied across multiple shards

**`DenseVectorConfig`**

Configuration for creating a new dense named vector. Only includes properties that define the vector space and cannot be changed after creation. Storage type, index type, and quantization are inferred.

**`DenseVectorNameConfig`**

Wrapper for dense vector creation config.

**`Distance`**

Type of internal tags, build from payload Distance function types used to compare vectors

**`Document`**

Text document to be embedded into a vector by the specified model. The `qdrant/bm25` model is computed by Qdrant itself and works everywhere. Other models require Qdrant Cloud Inference.

**`FieldCondition`**

All possible payload filtering conditions

**`Fusion`**

Fusion algorithm allows to combine results of multiple prefetches. Available fusion algorithms: * `rrf` - Reciprocal Rank Fusion (with default parameters) * `dbsf` - Distribution-Based Score Fusion

**`GeoBoundingBox`**

Geo filter request Matches coordinates inside the rectangle, described by coordinates of lop-left and bottom-right edges

**`GeoLineString`**

Ordered sequence of GeoPoints representing the line

**`GeoPoint`**

Geo point payload schema

**`GeoPolygon`**

Geo filter request Matches coordinates inside the polygon, defined by `exterior` and `interiors`

**`GeoRadius`**

Geo filter request Matches coordinates inside the circle of `radius` and center with coordinates `center`

**`HardwareUsage`**

Usage of the hardware resources, spent to process the request

**`HasVectorCondition`**

Filter points which have specific vector assigned

**`HnswConfig`**

Config of HNSW index

**`IdTrackerParams`**

Params of the point id tracker

**`IdfCorpusParams`**

IDF statistics computed over the points matching a corpus filter.

**`IdfScope`**

Named IDF scope without a corpus filter.

**`Image`**

Image to be embedded into a vector by the specified model. Requires Qdrant Cloud Inference.

**`IndexesOneOf`**

Do not use any index, scan whole vector collection during search. Guarantee 100% precision, but may be time consuming on large collections.

**`IndexesOneOf1`**

Use filterable HNSW index for approximate search. Is very fast even on a very huge collections, but require additional space to store index and additional time to build it.

**`IndexingAlgorithm`**

Algorithm that builds the HNSW graph. Searches work the same way on graphs built by any of them. * `auto` - Pick per segment: PiPNN for the main graph of large segments with vectors it supports, HNSW otherwise. Default. * `hnsw` - Insert the points one by one into the graph. `ef_construct` controls the quality.

**`IndexingEffort`**

How much work the graph build may spend on quality. Higher efforts take longer to build and give more accurate searches. Sets the parameters of graphs built by PiPNN, and the default `ef_construct` of graphs built by HNSW. An `ef_construct` set explicitly takes precedence.

**`InferenceObject`**

Custom object to be embedded into a vector by the specified model. Requires Qdrant Cloud Inference.

**`IoBackend`**

Universal I/O backend that is used to read files. Decided when the component is opened based on `storage.performance.io_uring` option, component memory placement and kernel io_uring support. Options: * `Mmap` - Reads are served by the page cache through a memory mapping. * `IoUring` - Reads are submitted to the kernel with io_uring.

**`IsEmptyCondition`**

Select points with empty payload for a specified field

**`IsNullCondition`**

Select points with null payload for a specified field

**`LookupLocation`**

Defines a location to use for looking up the vector. Specifies collection and vector field name.

**`LowMemoryModeOneOf`**

No special handling. Every component loads as persisted.

**`LowMemoryModeOneOf1`**

Load RAM-friendly components as their on-disk variants where possible: * Quantization is loaded as if `always_ram = false`. * Payload field indexes are loaded as if `on_disk = true`. * Payload storage is loaded as the mmap variant (lazy populate).

**`LowMemoryModeOneOf2`**

Same as [`LowMemoryMode::NoResident`], plus mmap page population is skipped on load (for original vectors, HNSW graph and payload storage).

**`MatchAny`**

Exact match on any of the given values

**`MatchExcept`**

Should have at least one value not matching the any given values

**`MatchPhrase`**

Full-text phrase match of the string.

**`MatchPrefix`**

Match keyword values that start with the given string. Byte-wise (hence, for valid UTF-8, character-wise) and case-sensitive, consistent with exact keyword matching. Served efficiently by a keyword index created with the `prefix` option.

**`MatchSubstring`**

Match keyword values that contain the given string. Byte-wise (hence, for valid UTF-8, character-wise) and case-sensitive, consistent with exact keyword and prefix matching. Served by a keyword index with the `prefix` option, through a scan of its key dictionary; without one, falls back to reading the payload.

**`MatchText`**

Full-text match of the strings.

**`MatchTextAny`**

Full-text match of at least one token of the string.

**`MatchValue`**

Exact match of the given value

**`MaxExpression`**

Largest of the given expressions. Requires at least one operand.

**`Memory`**

Memory placement of a component's data. Data is always persisted on disk regardless of this setting; it only controls how the data is held in RAM. Options: * `Cold` - Data is not pre-loaded from disk to RAM. Preferred for rarely queried components or components larger than RAM size. First request might be slow, but data is cached with usage. * `Cached` - Data is pre-loaded into disk-cache RAM on start. First request is fast, but data may be evicted if there is not enough memory and some other component's data is used more frequently. * `Pinned` - Data is loaded in RAM and never evicted. First request is fast, but the component must fit in RAM at all times. Recommended for frequently queried small components like quantized vectors or primary indexes.

**`MessageSendErrors`**

Message send failures for a particular peer

**`MinExpression`**

Smallest of the given expressions. Requires at least one operand.

**`Mmr`**

Maximal Marginal Relevance (MMR) algorithm for re-ranking the points.

**`Modifier`**

If used, include weight modification, which will be applied to sparse vectors at query time: None - no modification (default) Idf - inverse document frequency, based on statistics of the collection

**`Nested`**

Select points with payload for a specified nested field

**`NoStemmer`**

Tag selecting the explicit 'no stemming' algorithm.

**`OptimizationsResponse`**

Optimizations progress for the collection

**`OptimizersStatusOneOf`**

Optimizers are reporting as expected

**`OptimizersStatusOneOf1`**

Something wrong happened with optimizers

**`PayloadIndexInfo`**

Display payload field type & index information

**`PayloadSchemaType`**

All possible names of payload types

**`PayloadStorageParams`**

Params of the payload storage

**`PeerInfo`**

Information of a peer in the cluster

**`PeerMetadata`**

Metadata describing extra properties for each peer

**`PeerQuotaUsage`**

What one peer reports about the quota it is enforcing.

**`PrefetchResult`**

Result of a point in a single prefetch of a query

**`QuantizationSearchParams`**

Additional parameters of the search

**`QueryBatchError`**

Error of a single query in a batch

**`QueryBatchErrorCode`**

Category of an error of a single query in a batch * `point_not_found` - a point referenced by the query (e.g. as a recommend example) does not exist * `not_found` - some other object referenced by the query does not exist * `bad_request` - the query is invalid * `other` - any other error

**`QuotaConfig`**

Cluster-wide limits on node resources. An unset limit means the corresponding resource is not capped. Limits are only enforced while `enabled` is true.

**`QuotaExceeded`**

Which of the enforced limits a node is currently refusing work over. Reported per resource because they are freed by different actions: disk by deleting or optimizing, memory by unloading. A single flag would not say which one to go and fix. `true` outlasts the reading that caused it: a resource that reaches its limit stays flagged until it has fallen a margin below, so that one resting near the limit does not flip the node in and out of service. Expect to see it set while the reported utilization is already back under the configured limit. A field is `null` when the node is not enforcing that resource — the quota is disabled, no limit is set for it, or it cannot be measured here. That is deliberately distinct from `false`: a resource that can never trip must not be reported as one that is within its limits, or it invites an alert that can never fire.

**`QuotaStatus`**

Quota configuration in effect, and how close each peer is to it. The configuration is cluster-wide; the utilization is not. `usage` is the node that served the request, and `peers` is what every peer that answered reports about itself — memory and disk are node-local, so one peer being under its limit says nothing about the others.

**`QuotaTelemetry`**

What a node reports about the quota it is enforcing. Carries the verdict rather than the raw utilization, because the point of reporting it is to know whether this node is currently refusing writes — which depends on the limits as well as the readings.

**`QuotaUsage`**

Utilization of the quota-managed resources on this node alone — memory and disk are node-local, so a peer under its limit says nothing about the rest of the cluster. A field is `null` when the platform does not expose the underlying stat.

**`RaftInfo`**

Summary information about the current raft state

**`RecommendStrategy`**

How to use positive and negative examples to find the results, default is `average_vector`: * `average_vector` - Average positive and negative vectors and create a single query with the formula `query = avg_pos + avg_pos - avg_neg`. Then performs normal search. * `best_score` - Uses custom search objective. Each candidate is compared against all examples, its score is then chosen from the `max(max_pos_score, max_neg_score)`. If the `max_neg_score` is chosen then it is squared and negated, otherwise it is just the `max_pos_score`. * `sum_scores` - Uses custom search objective. Compares against all inputs, sums all the scores. Scores against positive vectors are added, against negatives are subtracted.

**`RenameAlias`**

Change alias to a new one

**`ReplicaState`**

State of the single shard within a replica set.

**`RescoringStrategy`**

How a search that rescores quantized results with the original vectors splits the rescoring work across the segments of a shard. Transitional setting: it lets existing collections keep their search results while new collections use `by_shard`. It is expected to be deprecated in a future release. * `auto` - Not chosen by the user: the strategy recommended by this Qdrant version. `by_shard`, except that a segment whose original vectors are kept in RAM (not `memory: cold`) rescores by itself its probabilistic share of `oversampling * limit`, when the search is sampled over several segments. Default for new collections. Not shown in collection info. * `by_segment` - Each segment returns up to `limit` points, raised to `hnsw_ef`, and rescores `oversampling` times that many candidates. A shard with many segments reads many more original vectors than `oversampling * limit`. Collections created before this setting existed use it. * `by_shard` - `oversampling` applies to the shard: segments return their best candidates by quantized score, the shard keeps the best `oversampling * limit` of them and rescores only those with the original vectors.

### Text embedding

[Source · fastembed 0.10.0](https://pypi.org/project/fastembed/0.10.0/)

Module file · `fastembed/text/text_embedding.py`

**`TextEmbedding.list_supported_models`**

Lists the supported models.

**`TextEmbedding`**

`model_name` — The name of the model to use.

`cache_dir` — The path to the cache directory. Can be set using the `FASTEMBED_CACHE_PATH` env variable. Defaults to `fastembed_cache` in the system's temp directory.

`threads` — The number of threads single onnxruntime session can use.

`providers` — The list of onnxruntime providers to use. Mutually exclusive with the `cuda` and `device_ids` arguments.

`cuda` — Whether to use cuda for inference. Mutually exclusive with `providers`. Defaults to Device.AUTO.

`device_ids` — The list of device ids to use for data parallel processing in workers.

`local_files_only` — Only use the files in the cache, never download them. Defaults to False.

`specific_model_path` — A local directory with the model files to load instead of downloading the model.

`enable_cpu_mem_arena` — For onnx models, whether onnxruntime uses its CPU memory arena. Defaults to onnxruntime's own default.

`max_batch_tokens` — For onnx models, the most padded tokens in a batch of long texts; a batch still holds at most `batch_size` texts. Defaults to 2048, 0 turns the limit off.

`mmap` — For static models (minishlab potion), whether to memory-map the embedding matrix instead of reading it into memory. Defaults to False.

`coreml_lengths` — For CoreML, the token lengths to compile. Longer texts run on the CPU, batched by `max_batch_tokens` as without CoreML. Each length takes its own memory and load time, while more lengths pad less. Lengths over the model's limit are replaced by the limit, e.g. 77 for CLIP. The constructor loads all of them, or with `lazy_load=True` each on first use. Defaults to (64, 256, 512).

**`TextEmbedding.embedding_size`**

Get the embedding size of the current model

**`TextEmbedding.get_embedding_size`**

Get the embedding size of the passed model

`int` — The size of the embedding.

**`TextEmbedding.embed`**

Encode a list of documents into list of embeddings. We use mean pooling with attention so that the model can handle variable-length inputs.

`documents` — Iterator of documents or single document to embed

`batch_size` — Batch size for encoding -- higher values will use more memory, but be faster

`parallel` — If 0, use all available cores. If None, don't use data-parallel processing, use default onnxruntime threading instead. Ignored with CoreML, which runs in this process.

**`TextEmbedding.query_embed`**

`query` — The query to embed, or an iterable e.g. list of queries.

**`TextEmbedding.passage_embed`**

Embeds a list of text passages into a list of embeddings.

`Args` — kwargs: Additional keyword argument to pass to the embed method.

Yields: Iterable[SparseEmbedding]: The sparse embeddings.

**`TextEmbedding.warmup`**

Loads the model and, for CoreML, loads `lengths` (all by default) up front, compiling them the first time. Without `lazy_load=True`, the constructor already loads them all.

`lengths` must be among the model's CoreML lengths, after the model's limit applies.

**`TextEmbedding.token_count`**

Returns the number of tokens in the texts.

`texts` — The list of texts to embed.

`batch_size` — Batch size for encoding

`int` — Sum of number of tokens in the texts.

### Sparse text embedding

[Source · fastembed 0.10.0](https://pypi.org/project/fastembed/0.10.0/)

Module file · `fastembed/sparse/sparse_text_embedding.py`

**`SparseTextEmbedding.embed`**

`parallel` — If 0, use all available cores. If None, don't use data-parallel processing, use default onnxruntime threading instead.

**`SparseTextEmbedding.warmup`**

For models with CoreML support, e.g. miniCOIL, loads the model and, for CoreML, loads `lengths` (all by default) up front, compiling them the first time. Without `lazy_load=True`, the constructor already loads them all. Other models load on first use.

## Late interaction text embedding · Image embedding

### Late interaction text embedding

[Source · fastembed 0.10.0](https://pypi.org/project/fastembed/0.10.0/)

Module file · `fastembed/late_interaction/late_interaction_text_embedding.py`

**`LateInteractionTextEmbedding.token_count`**

`is_doc` — Whether the texts are documents (disable embedding a query with include_mask=True).

`include_extension` — Turn on to count DOC / QUERY marker tokens, and [MASK] token in query mode.

### Image embedding

[Source · fastembed 0.10.0](https://pypi.org/project/fastembed/0.10.0/)

Module file · `fastembed/image/image_embedding.py`

**`ImageEmbedding.embed`**

Encode a list of images into list of embeddings.

`images` — Iterator of image paths or single image path to embed

**`ImageEmbedding.warmup`**

Loads the model and, for CoreML, compiles it the first time. Without `lazy_load=True`, the constructor already does.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- qdrant/qdrant-client contributors — Apache 2.0
- qdrant/fastembed contributors — Apache 2.0
- qdrant-client 1.21.0 contributors — Apache 2.0
- fastembed 0.10.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
