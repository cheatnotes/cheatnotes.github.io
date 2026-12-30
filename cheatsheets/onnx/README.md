# ONNX Runtime Cheat Sheet

Construct a portable ONNX graph, validate tensor shapes and compare CPU inference with NumPy.

Represent the linear transform y = 2x + 1 as two graph nodes. Keep the first dimension symbolic so the same model accepts different batch sizes. No model download or GPU is needed.

## ONNX Runtime commands

The lab targets CPU inference. Run model.py first for commands that load double.onnx. Use a fresh folder for each export. Only load trusted models. Install one compatible runtime variant per environment.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://onnxruntime.ai/docs/api/python/api_summary.html) · 30 commands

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
python -m pip show onnx
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import onnxruntime as ort, onnx; print("Import OK")'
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

**Change** · Check syntax before running the model.py example. This does not execute application logic.

```bash
python -m py_compile model.py
```

**Change** · Build a portable ONNX graph. The script writes double.onnx. The only node adds the input to itself.

```bash
python model.py
```

**Change** · Check syntax before running the inference.py example. This does not execute application logic.

```bash
python -m py_compile inference.py
```

**Change** · Run an in-memory model. Negative values become zero and positive values survive.

```bash
python inference.py
```

**Change** · Check syntax before running the options.py example. This does not execute application logic.

```bash
python -m py_compile options.py
```

**Change** · Prepare deterministic session options. The runtime lists available providers and reports one intra-op thread.

```bash
python options.py
```

### Graph checks

**Check** · Read the latest intermediate representation version known to the installed ONNX package.

```bash
python -c 'import onnxruntime as ort, onnx; print(onnx.IR_VERSION)'
```

**Check** · Find the operator set supported by the graph construction package.

```bash
python -c 'import onnxruntime as ort, onnx; print(onnx.defs.onnx_opset_version())'
```

**Check** · Check which Add schema is selected for opset 17.

```bash
python -c 'import onnxruntime as ort, onnx; print(onnx.defs.get_schema("Add",17).since_version)'
```

**Check** · Read the generated graph identifier.

```bash
python -c 'import onnxruntime as ort, onnx; print(onnx.load("double.onnx").graph.name)'
```

**Check** · Inventory operations before selecting a runtime provider.

```bash
python -c 'import onnxruntime as ort, onnx; print([n.op_type for n in onnx.load("double.onnx").graph.node])'
```

**Check** · Reject an invalid graph before attempting inference.

```bash
python -c 'import onnxruntime as ort, onnx; onnx.checker.check_model("double.onnx"); print("Valid")'
```

**Check** · Inspect dimensions inferred for the first output.

```bash
python -c 'import onnxruntime as ort, onnx; print(onnx.shape_inference.infer_shapes(onnx.load("double.onnx")).graph.output[0].type)'
```

### Runtime inspection

**Check** · Check the runtime build's default device category.

```bash
python -c 'import onnxruntime as ort, onnx; print(ort.get_device())'
```

**Check** · List execution providers compiled into the installed runtime.

```bash
python -c 'import onnxruntime as ort, onnx; print(ort.get_available_providers())'
```

**Check** · Collect build metadata for a compatibility report.

```bash
python -c 'import onnxruntime as ort, onnx; print(ort.get_build_info())'
```

**Check** · Read the input batch and width contract.

```bash
python -c 'import onnxruntime as ort, onnx; s=ort.InferenceSession("double.onnx",providers=["CPUExecutionProvider"]); print(s.get_inputs()[0].shape)'
```

**Check** · Locate the output key for a requested fetch.

```bash
python -c 'import onnxruntime as ort, onnx; s=ort.InferenceSession("double.onnx",providers=["CPUExecutionProvider"]); print(s.get_outputs()[0].name)'
```

**Check** · Feed one correctly typed row. Both returned values should be two.

```bash
python -c 'import onnxruntime as ort, onnx; import numpy as np; s=ort.InferenceSession("double.onnx",providers=["CPUExecutionProvider"]); print(s.run(None,{"x":np.ones((1,2),np.float32)}))'
```

**Check** · Inspect the memory-pattern setting before testing dynamic shape performance.

```bash
python -c 'import onnxruntime as ort, onnx; print(ort.SessionOptions().enable_mem_pattern)'
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install onnx==1.24.0 onnxruntime==1.32.0 numpy==2.2.6
```

### 1. Build a portable ONNX graph

Declare a symbolic batch dimension and a fixed width. Pin the operator set and IR version for compatibility. The checker validates graph structure before saving to a new local file.

Save as model.py and run python model.py.

```python
import onnx
from onnx import helper as h, TensorProto

x = h.make_tensor_value_info("x", TensorProto.FLOAT, ["batch", 2])
y = h.make_tensor_value_info("y", TensorProto.FLOAT, ["batch", 2])
graph = h.make_graph([h.make_node("Add", ["x", "x"], ["y"])], "double", [x], [y])
model = h.make_model(graph, opset_imports=[h.make_opsetid("", 17)], ir_version=9)
onnx.checker.check_model(model)
with open("double.onnx", "xb") as f:
    f.write(model.SerializeToString())
print("double.onnx")
```

> **Expected result** · The script writes double.onnx. The only node adds the input to itself.

### 2. Run an in-memory model

Build a small ReLU graph and feed a float32 tensor through the CPU provider. Compare its result with NumPy to detect shape or dtype errors without downloading any model.

Save as inference.py and run python inference.py.

```python
import numpy as np
import onnxruntime as ort
from onnx import helper as h, TensorProto

def value(name):
    return h.make_tensor_value_info(name, TensorProto.FLOAT, [None, 2])

graph = h.make_graph([h.make_node("Relu", ["x"], ["y"])],
                     "clip", [value("x")], [value("y")])
model = h.make_model(graph, opset_imports=[h.make_opsetid("", 17)], ir_version=9)
sess = ort.InferenceSession(model.SerializeToString(), providers=["CPUExecutionProvider"])
x = np.array([[-2, 3], [1, -1]], dtype=np.float32)
y = sess.run(["y"], {"x": x})[0]
np.testing.assert_allclose(y, np.maximum(x, 0))
print(y)
```

> **Expected result** · Negative values become zero and positive values survive.

### 3. Prepare deterministic session options

Set the intra-op thread count explicitly when benchmarking on shared CPUs. These options affect sessions created with sess_options=options. An available provider still needs compatible hardware and drivers.

Save as options.py and run python options.py.

```python
import onnxruntime as ort

options = ort.SessionOptions()
options.intra_op_num_threads = 1
options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_EXTENDED
print(ort.get_available_providers())
print(options.intra_op_num_threads)
```

> **Expected result** · The runtime lists available providers and reports one intra-op thread.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `TensorProto` | Tensor element types |
| `initializer` | Constant graph input |
| `opset` | Operator semantics version |
| `checker` | Validate graph structure |
| `InferenceSession` | Execute a model |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
onnx>=1.17,<2
onnxruntime>=1.20,<2
numpy>=1.26,<2.3
```

## Worked example

### `build.py`

```python
import onnx
from onnx import helper as h, TensorProto as T

x = h.make_tensor_value_info("x", T.FLOAT, ["batch", 1])
y = h.make_tensor_value_info("y", T.FLOAT, ["batch", 1])
scale = h.make_tensor("scale", T.FLOAT, [1], [2.0])
bias = h.make_tensor("bias", T.FLOAT, [1], [1.0])
nodes = [
    h.make_node("Mul", ["x", "scale"], ["scaled"]),
    h.make_node("Add", ["scaled", "bias"], ["y"])
]
graph = h.make_graph(nodes, "affine", [x], [y], [scale, bias])
model = h.make_model(graph, opset_imports=[h.make_opsetid("", 17)])
model.ir_version = 9
onnx.checker.check_model(model)
onnx.save(model, "affine.onnx")
print([node.op_type for node in graph.node])
```

```bash
python build.py
```

Expect Mul followed by Add. The intermediate name scaled connects the two operators. The checker validates graph structure. The next step checks numerical behavior.

## Verify the result

### `check.py`

```python
import numpy as np
import onnxruntime as ort

session = ort.InferenceSession("affine.onnx", providers=["CPUExecutionProvider"])
print(session.get_inputs()[0].shape)
for values in [[3], [-1, 0, 2]]:
    x = np.array(values, dtype=np.float32).reshape(-1, 1)
    y, = session.run(["y"], {"x": x})
    np.testing.assert_allclose(y, 2 * x + 1)
    print(y.ravel().tolist())
```

```bash
python check.py
```

Run build.py first. The single-row result is [7.0]. The three-row batch gives [−1.0, 1.0, 5.0]. Both use the same inference session.

## Practice exercise

Change the scale to −0.5, rebuild the model and update the independently computed NumPy reference. Confirm the old test fails before updating it.

## Troubleshooting

**Input type error** — NumPy defaults can produce float64 or integers. Explicitly create float32 inputs for this graph.

**Invalid rank** — Reshape a flat list into a batch with one column. The symbolic batch dimension does not remove the feature axis.

## Official documentation

[ONNX Runtime reference](https://onnx.ai/onnx/intro/python.html)


## Practice lab

### An exported graph accepts one row but rejects a batch

Inspect the declared input rank and symbolic dimensions. Run the same numerical comparison for a single row and a larger batch. Check dtype and operator set before adjusting the runtime provider. Record both absolute and relative error.

## ONNX Runtime reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Broadcasting

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/Broadcasting.md)

### Multidirectional Broadcasting

The tensors all have exactly the same shape.

The tensors all have the same number of dimensions and the length of each dimensions is either a common length or 1.

The tensors that have too few dimensions can have their shapes prepended with a dimension of length 1 to satisfy property 2.

Multidirectional broadcasting is the same as Numpy's broadcasting.

### Unidirectional Broadcasting

Tensor A and B both have exactly the same shape.

Tensor A and B all have the same number of dimensions and the length of each dimensions is either a common length or B's length is 1.

Tensor B has too few dimensions, and B can have its shapes prepended with a dimension of length 1 to satisfy property 2.

When unidirectional broadcasting happens, the output's shape is the same as the shape of A (i.e., the larger shape of two input tensors).

## Externaldata

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/ExternalData.md)

### Loading an ONNX Model with External Data

[Default] If the external data is under the same directory of the model, simply use `onnx.load()`

```python
import onnx

onnx_model = onnx.load("path/to/the/model.onnx")
```

If the external data is under another directory, use `load_external_data_for_model()` to specify the directory path and load after using `onnx.load()`

```python
import onnx
from onnx.external_data_helper import load_external_data_for_model

onnx_model = onnx.load("path/to/the/model.onnx", load_external_data=False)
load_external_data_for_model(onnx_model, "data/directory/path/")
# Then the onnx_model has loaded the external data from the specific directory
```

### onnx.checker for Models with External Data

For what the checker verifies about external data, and how to check a model whose external data files are not available, see Checking models with external data.

Current checker supports checking models with external data. Specify either loaded onnx model or model path to the checker.

However, for those models larger than 2GB, please use the model path for onnx.checker and the external data needs to be under the same directory.

```python
import onnx

onnx.checker.check_model("path/to/the/model.onnx")
# onnx.checker.check_model(loaded_onnx_model) will fail if given >2GB model
```

There are two fields related to the external data in TensorProto message type.

### data_location field

`DEFAULT` - data stored inside the protobuf message. Data is stored in raw_data (if set) otherwise in type-specific field.

`EXTERNAL` - data stored in an external location as described by external_data field.

If not set, behaves as if the value was `DEFAULT`.

### external_data field

`external_data` field stores key-value pairs of strings describing data location

`"location"` (required) - file path relative to the filesystem directory where the ONNX protobuf model was stored. Up-directory path components such as.. are disallowed and should be stripped when parsing.

`"offset"` (optional) - position of byte at which stored data begins. Integer stored as string. Offset values SHOULD be multiples of the page size (usually 4kb) to enable mmap support. On Windows, offset values SHOULD be multiples of the VirtualAlloc allocation granularity (usually 64kb) to enable memory mapping.

`"length"` (optional) - number of bytes containing data. Integer stored as string.

`"checksum"` (optional) - SHA1 digest of file specified in under 'location' key.

After an ONNX file is loaded, all `external_data` fields may be updated with an additional key `("basepath")`, which stores the path to the directory from which he ONNX model file was loaded.

### External data files

Data stored in external data files will be in the same binary bytes string format as is used by the `raw_data` field in current ONNX implementations. Like `raw_data`, external data cannot hold `STRING` tensors.

## Ir

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/IR.md)

This document contains the normative specification of the semantics of ONNX.

The `.proto` and `.proto3` files found under the onnx folder form the normative specification of its syntax authored in the Protocol Buffers definition language. Commentary found in the `.proto` and `.proto3` files are intended to improve readability of those files, but are not normative if they conflict with this document. Such conflicts should be reported as documentation bugs.

A tool is available to perform general validation of models against this specification. It is implemented in C++ with a Python command-line wrapper.

The use of SHOULD, MUST, MAY and so on in this document is consistent with RFC 2119.

The use of 'list' shall denote an ordered collection of items, 'set' shall denote an unordered collection of unique elements, and 'bag' an unordered collection of possibly non-unique elements.

### Components

A definition of an extensible computation graph model.

Definitions of standard data types.

Definitions of built-in operators.

There are two official ONNX variants; the main distinction between the two is found in the default operator sets. ONNX-ML extends the ONNX operator set with ML algorithms that are not based on neural networks.

Up to IR version 6, the ONNX specification and model format addressed only inference (also known as scoring). Starting from IR version 7, the ONNX specification and model format also support training. An ONNX training model is an extension of the inference-model. An inference-only runtime can consume a training model ignoring the training-related extensions. However, an inference-only model may enable a representation that is more optimal for inference purposes than a training model.

### Runtime Agnostic

ONNX does not pre-suppose or imply any particular method of runtime implementation.

For example, an implementation may consist of a rich runtime which interprets the model; it may be a code generator that translates the model in its entirety to executable code for some target programming language; it may be a hardware implementation; it may be a combination of two or three of those.

Nothing in this specification should be construed as advocating one implementation approach over any other; any comments on the inner workings of concrete implementations are to be interpreted as examples.

### ONNX Versioning

Version numbers can be used as a simple number, or used to encode semantic versions(AKA SemVer). If using semantic versions, the convention is to use the two most significant bytes for the major number, the next two bytes for the minor number, and the least significant four bytes for the patch/build/bugfix number. When using semantic versioning, at least one of the major/minor numbers MUST be non-zero.

The IR specification uses simple monotonically increasing numbers for its versions. The valid IR versions are defined by the `onnx.Version` enumeration in onnx.proto.

Operator sets use a simple version number. Each operator set version represents a snapshot of the set of operators, and their semantics at a particular point in time.

This specification does not provide guidance on what versioning scheme model producers should be using.

More details on conventions and best practices for versioning of IR, operator sets, and models can be found in Versioning.

### Extensible computation graph model

ONNX specifies the portable, serialized format of a computation graph. It does not have to be the form a framework chooses to use internally. For example, an implementation may represent the model differently in memory if it is more efficient to manipulate during optimization passes.

An implementation MAY extend ONNX by adding operators expressing semantics beyond the standard set of operators that all implementations MUST support. The mechanism for this is adding operator sets to the `opset_import` property in a model that depends on the extension operators.

### Models

The top-level ONNX construct is a ‘Model.’, and is represented in protocol buffers as the type `onnx.ModelProto`

The main purpose of the model structure is to associate metadata with a graph which contains all the executable elements. The metadata is used when first reading the model file, giving an implementation the information it needs in order to determine whether it will be able to execute the model, generate logging messages, error reports, etc. Further, the metadata is useful to tools, such as IDEs and model galleries, which need it for informing humans about a given model’s purpose and characteristics.

Models SHOULD specify a domain and use reverse domain names based on the responsible organization's identity, the same convention that is used for naming Java packages.

You can use the `protoc` tool that is part of the Protocol Buffers distribution to examine the contents of an ONNX file, you do so like this:

```bash
protoc --decode=onnx.ModelProto onnx.proto < yourfile.onnx
```

Where onnx.proto is the file that is part of this repository.

Alternatively, you can use a tool like Netron to explore the ONNX file.

### Model Semantics

The semantics of an inference-model is a _stateless function_ (except possibly for the state used for random-number generation). Thus, whenever an inference-model (without random-generator operations) is used to perform inference on the same input, it is expected to produce the same output.

The semantics of a training model is that of a _stateful object_, with the state consisting of the current values of trained-weights (and any other auxiliary state required, such as momentum, for example, used by the learning algorithm). Specifically, its semantics is captured via three methods: an initialization method (which is used to initialize or reset the values of state variables), a training step method (to train using a batch of input-output pairs), and an inference method to perform inference using the current values of the learned weights. The first two methods update the state of the object, while the third method is side-effect-free.

### Optional Metadata

The 'metadata_props' field in the model is available for any kind of optional metadata that a tool or model developer chooses to place there. The following are the defined “standard” optional metadata properties of a model.

### Operator Set Identifiers

Each operator set is uniquely identified by a (domain, version) pair.

The operator set version is a simple integer value that is monotonically increased as new versions of the operator set are published.

Operator sets other than the default operator set MUST specify a domain and SHOULD use reverse domain names based on the responsible organization's identity, the same convention that is used for naming Java packages.

### Operator Sets

Each model MUST explicitly name the operator sets that it relies on for its functionality. Operator sets define the available operators and their version. Each model defines the imported operator sets by their domains. All models implicitly import the default ONNX operator set.

Each operator set SHALL be defined in a separate document, also using protobuf as the serialization format. How operator set documents are found at runtime is implementation-dependent.

Note: As of the publication of this document, no ONNX implementation is known to process operator set documents.

### Operators

Each operator used within a graph MUST be explicitly declared by one of the operator sets imported by the model.

The version value MUST be the same value as the operator set version when the operator was first published. Subsequent versions of the operator set MUST NOT alter the signature or semantics of the operator once published as STABLE.

The ‘status’ property indicates whether the syntax, semantics, or presence of the operator is in an experimental or stable stage. Once an operator is published as STABLE, it’s syntax and semantics MUST NOT change in subsequent versions of the operator set.

There are two distinct ways to pass information to operators – inputs and attributes. Inputs represent graph inputs or values computed elsewhere in the graph, while attributes are used for values that are constants in the graph. This distinction may be highly relevant to achieving good performance for some implementations, while completely irrelevant to others.

### Functions

A _function_ may be thought of as an operator combined with an implementation of the operator using other, more primitive, ops, referred to as the _function body_. The function body consists of a topologically sorted list of nodes that form a graph. Thus, a function combines aspects of both an operator as well a graph (described below).

Each function contained in a Model (also referred to as a model-local function) serves as a default or fallback implementation of the corresponding operator. A runtime, however, may choose to use an alternative implementation of the operator (usually as an optimized kernel). As such, the unique name of a function is significant as it is implicitly associated with a semantic specification.

The name and domain serve to identify the operator uniquely in IR versions upto 9. IR version 10 adds the field overload, and the triple (name, domain, overload) acts as a unique-id across functions stored in a model. This is intended to support cases where distinct function-bodies are required for distinct calls to the function within the model. An opset version is not explicitly identified in a FunctionProto, but it is implicitly determined by the opset version of the domain included in the model.

The input, output, attribute, and attribute_proto (added in IR version 9) constitute the signature part of the operator. No type information is explicitly included in the signature. The attribute_proto field describes attribute parameters of the function along with their default-value (when not specified by an call-site node), while the attribute field lists attribute parameters without a default-value. The names in these two lists must be distinct. When an attribute-parameter of the function is used in a node within the function, it is replaced by the actual parameter value specified for the attribute at a call-site node (of the function) when such a attribute is specified, and it is replaced by the default-value if the attribute has a default-value specified, and it is omitted otherwise.

The opset_import and node fields describe the implementation of the function.

The value_info field (added in IR version 10) allows a model to store type and shape information about the values used in a function, including its inputs and outputs. Note that this is optional, and ONNX allows functions to be polymorphic.

### Graphs

A graph is used to describe a side-effect-free computation (function). A serialized graph is comprised of a set of metadata fields, a list of model parameters, and a list of computation nodes.

Each computation dataflow graph is structured as a topologically sorted list of nodes that form a graph, which MUST be free of cycles. Each node represents a call to an operator or a model local function. Each node has zero or more inputs and one or more outputs.

Each main (top-level) graph MUST define the names, types and shapes of its inputs and outputs, which are specified as ‘value info’ structures. The main graph inputs and outputs are required to have a shape, indicating the rank, even though the exact dimensions need not be specified.

Nested subgraphs (specified as attribute values) MUST define the names of its inputs and outputs and MAY define the types of its inputs and outputs.

Each graph MUST specify a name.

The graph MUST adhere to single static assignment (SSA) for all node outputs; this means that all node output names MUST be unique within a graph.

Graphs SHOULD be populated with documentation strings, which MAY be interpreted using GitHub-style markdown syntax. HTML and other text-markup languages MAY NOT be used in documentation strings.

### Names Within a Graph

All names SHOULD adhere to C90 identifier syntax rules.

### Nodes

Computation nodes are comprised of a name, the name of an operator that it invokes, a list of named inputs, a list of named outputs, and a list of attributes.

Input and outputs are positionally associated with operator inputs and outputs. Attributes are associated with operator attributes by name.

A name belonging to the Value namespace may appear in multiple places, namely as a graph input, a graph initializer, a graph output, a node input, or a node output. The occurrence of a name as a graph input, a graph initializer, or as a node output is said to be a definition and the occurrence of a name as a node input or as a graph output is said to be a use.

A value name used in a graph must have a unique definition, with the exception that the same name MAY appear in both the graph input list and graph initializer list. (Further exceptions apply in the presence of nested subgraphs, as described later.)

When a name appears in both the initializer list and the graph input list, a runtime MAY allow a caller to specify a value for this (input) name overriding the value specified in the initializer and a runtime MAY allow users to omit specifying a value for this (input) name, choosing the value specified in the initializer. Names of constants that are not meant to be overridden by the caller should appear only in the initializer list and not in the graph input list. In models with IR version &gt;= 4, in nested subgraphs used as attribute values, users MUST NOT use the same name as both a subgraph initializer and subgraph input unless the corresponding op's specification explicitly allows it. In models with IR version &lt;= 3, users MAY use the same name as both a subgraph initializer and subgraph input, but this is restricted to support constants via initializers that are not intended to correspond to any actual inputs passed from the node into the subgraph. In particular, the control-flow operator semantics determines the set of inputs supplied to the execution of the subgraph, and these input names MUST NOT appear as subgraph initializers. Subgraph initializer names must appear in the graph input list _after_ the actual inputs. This allows the actual inputs and formal inputs to be matched positionally.

Edges in the computation graph are established by outputs of one node being referenced by name in the inputs of a subsequent node.

The outputs of a given node introduce new names into the graph. The values of node outputs are computed by the node's operator. Node inputs MAY refer to node outputs, graph inputs, and graph initializers. When the name of a node output coincides with the name of a graph output, the graph output's value is the corresponding output value computed by that node. A node input in a nested subgraph MAY refer to names introduced in outer graphs (as node outputs, graph inputs, or graph initializers).

The graph MUST use single static assignment for all node outputs, which means that all node output names MUST be unique within a graph. In the case of a nested subgraph, a node output name and names of inputs and initializers of the subgraph MUST be distinct from the names from the outer scopes that are visible in the nested subgraph. That is, variable shadowing is not allowed.

Node dependencies MUST NOT create cycles in the computation graph.

The number of inputs and outputs in a node, their types, the set of attributes specified in a node and their types MUST satisfy the constraints imposed by the signature of the node’s operator.

The list of nodes defining the top-level computation graph MUST be ordered topologically; that is, if node K follows node N in the graph, none of the data inputs of N may refer to outputs of K.

Node attributes are used to pass literal (static) values to operators.

### Input and Output Values

The representation distinguishes between two kinds of values: attribute values, which are statically known, and input/output values. The types of values permitted in the two cases are different.

Input and output values are found as graph inputs, outputs, and initializers, and as node inputs and outputs. Their values are determined at runtime, either by the code that initiates model execution, or by operators computing output values.

### Attributes

Attribute values are only found in nodes, passed to operators by name association. Attribute values are runtime constants, in that their values are determined when a model graph is constructed and therefore not computed at runtime. A common use for attributes is to represent coefficients established during model training.

The properties ‘name’ and ‘type’ are required on all attributes, and ‘doc_string’ SHOULD be used on all attributes. An attribute MUST have only one of the value-carrying properties.

In case ‘ref_attr_name’ is set, this attribute does not contain data, and instead it's a reference to the parent function's attribute of the given name. Can only be used within the function body.

### Variadic Inputs and Outputs

The last input or output of an operator MAY be marked as variadic. For example, the operator 'Max()' can be used to compute the maximum of a varying number of input values. A variadic operator has a minimum arity, which specifies the minimum number of operands that must be specified.

For each variadic operator input, N or more node inputs must be specified where N is the minimum arity of the operator. For each variadic operator output, N or more node outputs must be specified where N is the minimum arity of the operator.

### Static Optional

Some operators have inputs that are marked as optional, which means that a referring node MAY forgo providing values for such inputs.

Some operators have outputs that are optional. When an actual output parameter of an operator is not specified, the operator implementation MAY forgo computing values for such outputs.

There are two ways to leave an optional input or output unspecified: the first, available only for trailing inputs and outputs, is to simply not provide that input or output; the second method is to use an empty string in place of an input or output name.

Each node referring to an operator with optional outputs MUST provide a name for each output that is computed and MUST NOT provide names for outputs that are not computed.

Optional inputs and outputs of the above kind are referred to as _static-optional_.

### Dynamic Optional (since IR-8)

IR-8 Version introduced a new type-constructor to represent _dynamic-optional_ inputs and outputs, in addition to the earlier static-optional version described above. A dynamic-optional INT64 tensor is a distinct type from an INT64 tensor type. In contrast, a static-optional INT64 tensor does not have a distinct type, it has the same type as a INT64 tensor. The operators `Optional` and `OptionalGetElement` MUST be explicitly used to convert between the dynamic-optional type and the underlying non-optional type. The dynamic-optional allows for more expressiveness than static-optional.

### External Tensor Data

The raw data for large constant tensors, such as initializers, MAY be serialized in a separate file. In such a case, the tensor MUST provide the filename relative to the model file and MUST NOT use the value fields. It MAY provide a byte offset and length within that file. It MAY also specify a SHA1 digest of the file. One file MAY contain the data for multiple tensors.

More details can be found in External Data.

### Standard data types

There are two official ONNX variants; the main distinction between the two is found in the supported types and the supported operators.

With respect to supported types, both ONNX and ONNX-ML definition recognize tensors, sparse tensors, sequences, maps, and optionals as input and output types. Sequences and maps were supported from the IR version 6 (ONNX 1.6.0 release). Optional type was supported from IR version 8 (ONNX 1.10.0 release).

The following data types are supported by ONNX for inputs and outputs of graphs and nodes as well as the initializers of a graph.

Primitive numeric, string, and Boolean types MUST be used as elements of tensors.

### Tensor Definition

Tensors are a generalization of vectors and matrices; whereas vectors have one dimension, and matrices two, tensors can have any number of dimensions, including zero. A zero-dimensional tensor is logically equivalent to a scalar value.

Mathematically, a tensor can be defined as a pair of sequences/lists (V, S) where S is the shape of the tensor (a list of non-negative integers) and V is a list of values with length equal to the product of the dimensions in S. Two tensors (V, S) and (V', S') are equal if and only if V = V' and S = S'. The length of S is referred to as the rank.

## Metadataprops

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/MetadataProps.md)

### Metadata

In addition to the core metadata recommendations listed in the extensibility documentation there is additional experimental metadata to help provide information for model inputs and outputs.

This metadata applies to all input and output tensors of a given category. The first such category we define is: `Image`.

### Motivation

The motivation of such a mechanism is to allow model authors to convey to model consumers enough information for them to consume the model.

In the case of images there are many option for providing valid image data. However a model which consumes images was trained with a particular set of these options which must be used during inferencing.

The goal is this proposal is to provide enough metadata that the model consumer can perform their own featurization prior to running the model and provide a compatible input or retrieve an output and know what its format is.

### Image Category Definition

For every tensor in this model that uses Type Denotation to declare itself an `IMAGE`, you SHOULD provide metadata to assist the model consumer. Note that any metadata provided using this mechanism is global to ALL types with the accompanying denotation.

Keys and values are case insensitive.

### Model lineage

A model file often passes through several tools: an exporter, then for example a quantizer, an optimizer and a compiler. `producer_name` and `producer_version` hold only one of them. The `onnx.lineage` property is a convention for recording all of them, so that runtimes, model hubs, SBOM generators and auditors can tell how a file was made. It is optional, and tools that do not use it are unaffected.

The value of `onnx.lineage` in `ModelProto.metadata_props` is a JSON array of objects, one per tool, oldest first. A tool that writes a model should append its own entry and keep the existing ones, without rewriting or removing earlier entries.

```json
[
  {"tool": "example-exporter", "version": "2.1.0", "action": "export"},
  {"tool": "example-quantizer", "version": "1.4.0", "action": "quantize", "details": {"format": "QDQ", "bits": 4}},
  {"tool": "onnx.version_converter", "version": "1.24.0", "action": "convert", "details": {"target_opset": 21}}
]
```

Consumers should ignore fields they do not know. The value should be strict JSON: `NaN` and `Infinity` are not JSON.

`producer_name` and `producer_version` name the tool that wrote the file, which is normally the tool of the last lineage entry. Tools should set them to themselves rather than clear them; earlier tools remain in the lineage.

Entries should not contain local file paths, user names, host names or other personal data.

`onnx.checker` does not validate this property, and a consumer that cannot parse the value should ignore it: the lineage is informational and does not affect how a model is loaded or run.

In Python, use `onnx.helper.append_model_lineage` to add an entry and `onnx.helper.get_model_lineage` to read the lineage. Both raise `ValueError` if the existing value does not follow this format.

## Onnxtypes

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/ONNXTypes.md)

### Opaque Type

An Opaque type (`TypeProto.Opaque`) enables the definition of user-defined types, beyond the built-in kinds (tensors, sequences, maps, optionals, and sparse tensors) that ONNX defines directly in its proto schema. It is identified by a `(domain, name)` pair, analogous to how a custom op is identified by a `(domain, op_type)` pair: the meaning of an Opaque type is defined by, and only needs to be understood by, the producer/consumer of the custom-domain ops that use it. As with all ONNX types (including Tensor), the ONNX spec does not define how a value of an Opaque type is represented internally by a backend -- that is entirely up to the implementation. ONNX itself just treats an Opaque-typed value as an opaque piece of data (identified solely by its `domain` and `name`) that gets passed between nodes.

The `name` is required (an Opaque type must be named). The `domain` follows the same convention used for operator domains: it is optional, and an empty/unspecified `domain` is treated as equivalent to the standard `"ai.onnx"` domain.

### Use-cases

Opaque types let a custom domain introduce new kinds of values -- along with custom ops that produce/consume them -- that are only meaningful to the ops of that domain, without requiring any change to the ONNX spec itself. This is useful, for example, to represent a stateful *handle* (e.g., a file handle, a database connection, or a random-number generator) that is created by one custom op and consumed by others. More generally, the Opaque type also gives the ONNX standard itself a way to introduce new built-in types in the future without needing to change the `TypeProto` schema.

`CreateRNG(seed) -&gt; rng` creates a new RNG (of Opaque type `test.rng.RNG`) from an integer seed.

`RandomTensor(rng) -&gt; Y, rng_out` uses the given RNG to generate a tensor `Y` of a requested shape (with values drawn, say, from a standard normal distribution), and also returns an updated RNG `rng_out`.

Note that since ONNX ops are (side-effect free) functions, `RandomTensor` cannot simply mutate its input RNG in place to reflect the fact that generating a random value conceptually advances the RNG's internal state. Instead, that state update is made explicit: the op returns a new/updated RNG as an additional output, alongside the generated tensor. A caller that wants to draw a sequence of random tensors would thread the RNG through a sequence of calls to `RandomTensor`, using the `rng_out` from one call as the `rng` input to the next.

This example is deliberately simple: it does not implement an actual RNG algorithm, nor does it pin down all the details (such as the precise semantics of the state update) that a real-world stateful-RNG design would need to address. Its purpose is just to illustrate how an Opaque type can be declared, produced, consumed, and type/shape-inferred.

An Opaque type can be written explicitly in ONNX's text format (see Syntax.md) using the syntax `opaque(domain, name)` (or `opaque(name)` when no domain is needed, or plain `opaque()` when neither is specified). A model using the `CreateRNG` and `RandomTensor` ops above, expressed using ONNX's text format, looks like this:

```
<
    ir_version: 10,
    opset_import: ["": 21, "test.rng": 1]
>
agraph (int64 seed) => (float[2,3] Y, opaque(test.rng, RNG) rng2)
{
    rng = test.rng.CreateRNG (seed)
    Y, rng2 = test.rng.RandomTensor <shape = [2, 3]> (rng)
}
```

Here, `rng2` (the second graph output, produced by `RandomTensor`) is explicitly declared with the Opaque type `test.rng.RNG` using the `opaque(test.rng, RNG)` syntax. The intermediate value `rng` (produced by `CreateRNG`) is left untyped in the source text above; running shape inference on the parsed model determines (and fills in) its type, based on the type/shape-inference function registered for the `CreateRNG` op schema -- intermediate and output values may always be left untyped in this way and have their types filled in by shape inference. See `tests/python/opaque_type_test.py` for a complete, runnable version of this example (including the schema and type/shape-inference-function definitions for `CreateRNG` and `RandomTensor`), which also checks that the resulting model passes both `onnx.checker.check_model` and `onnx.shape_inference.infer_shapes`.

### Optional Type

An optional type represents a reference to either an element (could be Tensor, Sequence, Map, or Sparse Tensor) or a null value. The optional type appears in model inputs, outputs, as well as intermediate values.

### Use-cases

Optional type enables users to represent more dynamic typing scenarios in ONNX. Similar to Optional[X] type hint in Python typing which is equivalent to Union[None, X], Optional types in ONNX may reference a single element, or null.

### Examples in PyTorch

Optional type only appears in TorchScript graphs generated by jit script compiler. Scripting a model captures dynamic types where an optional value can be assigned either None or a value.

Graph( %src_tokens.1 : Float(3, 2, 4,), %return_all_hiddens.1 : Bool(1) ): %3 : None = prim::Constant() %encoder_states : Tensor? = prim::If(%return_all_hiddens.1) block0(): -&gt; (%src_tokens.1) block1(): -&gt; (%3) return (%src_tokens.1, %encoder_states)

Graph( %src_tokens.1 : Float(3, 2, 4), %return_all_hiddens.1 : Bool(1) ): %2 : Float(3, 2, 4) = onnx::Optionaltype=tensor(float) %3 : Float(3, 2, 4) = onnx::If(%return_all_hiddens.1) block0(): -&gt; (%src_tokens.1) block1(): -&gt; (%2) return (%3)

## Docs · Docs

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/Overview.md)

### Overview

Deep learning with neural networks is accomplished through computation over dataflow graphs. Some frameworks (such as CNTK, Caffe2, Theano, and TensorFlow) make use of static graphs, while others (such as PyTorch and Chainer) use dynamic graphs. However, they all provide interfaces that make it simple for developers to construct computation graphs and runtimes that process the graphs in an optimized way. The graph serves as an Intermediate Representation (IR) that captures the specific intent of the developer's source code, and is conducive for optimization and translation to run on specific devices (CPU, GPU, FPGA, etc.).

Today, each framework has its own proprietary representation of the graph, though they all provide similar capabilities – meaning each framework is a siloed stack of API, graph, and runtime. Furthermore, frameworks are typically optimized for some characteristic, such as fast training, supporting complicated network architectures, inference on mobile devices, etc. It's up to the developer to select a framework that is optimized for one of these characteristics. Additionally, these optimizations may be better suited for particular stages of development. This leads to significant delays between research and production due to the necessity of conversion.

With the goal of democratizing AI, we envision empowering developers to select the framework that works best for their project, at any stage of development or deployment. The Open Neural Network Exchange (ONNX) format is a common IR to help establish this powerful ecosystem.

By providing a common representation of the computation graph, ONNX helps developers choose the right framework for their task, allows authors to focus on innovative enhancements, and enables hardware vendors to streamline optimizations for their platforms.

ONNX is designed to be an open format. We welcome contributions from the community and encourage everyone to adopt ONNX in their ecosystem.

The base definition of ONNX includes the necessary support for machine learning algorithms based on neural network technologies. ONNX-ML includes additional types and standard operators commonly used in classical machine learning algorithms. The two variants were created in order to explicitly recognize the desire for some frameworks to go beyond neural network algorithms in a standardized fashion, while allowing other frameworks to support only neural networks.

## Pythonapioverview

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/PythonAPIOverview.md)

### Python API Overview

The full API is described at API Reference.

### Loading an ONNX Model with External Data

If the external data is under the same directory of the model, simply use `onnx.load()`

### Checking an ONNX Model

Current checker supports checking models with external data, but for those models larger than 2GB, please use the model path for onnx.checker and the external data needs to be under the same directory.

### Running Shape Inference on an ONNX Model

Current shape_inference supports models with external data, but for those models larger than 2GB, please use the model path for onnx.shape_inference.infer_shapes_path and the external data needs to be under the same directory. You can specify the output path for saving the inferred model; otherwise, the default output path is same as the original model path.

```python
import onnx

# output the inferred model to the original model path
onnx.shape_inference.infer_shapes_path("path/to/the/model.onnx")

# output the inferred model to the specified model path
onnx.shape_inference.infer_shapes_path("path/to/the/model.onnx", "output/inferred/model.onnx")

# inferred_model = onnx.shape_inference.infer_shapes(loaded_onnx_model) will fail if given >2GB model
```

### Extracting Sub-model with Inputs Outputs Tensor Names

Function `extract_model()` extracts sub-model from an ONNX model. The sub-model is defined by the names of the input and output tensors *exactly*.

```python
import onnx

input_path = "path/to/the/original/model.onnx"
output_path = "path/to/save/the/extracted/model.onnx"
input_names = ["input_0", "input_1", "input_2"]
output_names = ["output_0", "output_1"]

onnx.utils.extract_model(input_path, output_path, input_names, output_names)
```

For control-flow operators, e.g. If and Loop, the *boundary of sub-model*, which is defined by the input and output tensors, should not *cut through* the subgraph that is connected to the *main graph* as attributes of these operators.

### ONNX Compose

`onnx.compose` module provides tools to create combined models.

`onnx.compose.merge_models` can be used to merge two models, by connecting some of the outputs from the first model with inputs from the second model. By default, inputs/outputs not present in the `io_map` argument will remain as inputs/outputs of the combined model.

In this example we merge two models by connecting each output of the first model to an input in the second. The resulting model will have the same inputs as the first model and the same outputs as the second:

```python
import onnx

model1 = onnx.load("path/to/model1.onnx")
# agraph (float[N] A, float[N] B) => (float[N] C, float[N] D)
#   {
#      C = Add(A, B)
#      D = Sub(A, B)
#   }

model2 = onnx.load("path/to/model2.onnx")
#   agraph (float[N] X, float[N] Y) => (float[N] Z)
#   {
#      Z = Mul(X, Y)
#   }

combined_model = onnx.compose.merge_models(
    model1, model2,
    io_map=[("C", "X"), ("D", "Y")]
)
```

Additionally, a user can specify a list of `inputs`/`outputs` to be included in the combined model, effectively dropping the part of the graph that does't contribute to the combined model outputs. In the following example, we are connecting only one of the two outputs in the first model to both inputs in the second. By specifying the outputs of the combined model explicitly, we are dropping the output not consumed from the first model, and the relevant part of the graph:

`onnx.compose.add_prefix` allows you to add a prefix to names in the model, to avoid a name collision when merging them. By default, it renames all names in the graph: inputs, outputs, edges, nodes, initializers, sparse initializers and value infos.

```python
import onnx

model = onnx.load("path/to/the/model.onnx")
# model - outputs: ["out0", "out1"], inputs: ["in0", "in1"]

new_model = onnx.compose.add_prefix(model, prefix="m1/")
# new_model - outputs: ["m1/out0", "m1/out1"], inputs: ["m1/in0", "m1/in1"]

# Can also be run in-place
onnx.compose.add_prefix(model, prefix="m1/", inplace=True)
```

`onnx.compose.expand_out_dim` can be used to connect models that expect a different number of dimensions by inserting dimensions with extent one. This can be useful, when combining a model producing samples with a model that works with batches of samples.

```python
import onnx

# outputs: "out0", shape=[200, 200, 3]
model1 = onnx.load("path/to/the/model1.onnx")

# inputs: "in0", shape=[N, 200, 200, 3]
model2 = onnx.load("path/to/the/model2.onnx")

# outputs: "out0", shape=[1, 200, 200, 3]
new_model1 = onnx.compose.expand_out_dim(model1, dim_idx=0)

# Models can now be merged
combined_model = onnx.compose.merge_models(
    new_model1, model2, io_map=[("out0", "in0")]
)

# Can also be run in-place
onnx.compose.expand_out_dim(model1, dim_idx=0, inplace=True)
```

Function `update_inputs_outputs_dims` updates the dimension of the inputs and outputs of the model, to the provided values in the parameter. You could provide both static and dynamic dimension size, by using dim_param.

The function runs model checker after the input/output sizes are updated.

```python
import onnx
from onnx.tools import update_model_dims

model = onnx.load("path/to/the/model.onnx")
# Here both "seq", "batch" and -1 are dynamic using dim_param.
variable_length_model = update_model_dims.update_inputs_outputs_dims(model, {"input_name": ["seq", "batch", 3, -1]}, {"output_name": ["seq", "batch", 1, -1]})
```

### ONNX Inliner

Functions `onnx.inliner.inline_local_functions` and `inline_selected_functions` can be used to inline model-local functions in an ONNX model. In particular, `inline_local_functions` can be used to produce a function-free model (suitable for backends that do not handle or support functions). On the other hand, `inline_selected_functions` can be used to inline selected functions. There is no support yet for inlining ONNX standard ops that are functions (also known as schema-defined functions).

```python
import onnx
import onnx.inliner

model = onnx.load("path/to/the/model.onnx")
inlined = onnx.inliner.inline_local_functions(model)
onnx.save(inlined, "path/to/the/inlinedmodel.onnx")
```

## Shapeinference

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/ShapeInference.md)

### ONNX Shape Inference

ONNX provides an optional implementation of shape inference on ONNX graphs. This implementation covers each of the core operators, as well as provides an interface for extensibility. Therefore, you may choose to invoke the existing shape inference functionality on your graphs, or to define shape inference implementations to go along with your custom operators (or both!). Shape inference functions are stored as a member of the OpSchema objects.

In ONNX 1.10 release, symbol generation and propagation along with shape data propagation was added to ONNX graph level shape inference. Detailed proposal is here

### Background

Please see this section of IR.md for a review of static tensor shapes. In particular, a static tensor shape (represented by a `TensorShapeProto`) is distinct from a runtime tensor shape. This feature is commonly used when the exact runtime tensor shape is not known statically (that is, at compile time).

A `Tensor` with an undefined `shape` field is used to represent a tensor of unknown rank.

A `Tensor` with a defined `shape` represents a tensor of known rank.

Each `Dimension` of a `TensorShapeProto` can have a known integer value (represented by the `dim_value` field) or it can have an unknown value represented by a symbolic identified (the `dim_param` field) or it may have neither field defined (in which case it represents an anonymous unknown value).

### Invoking Shape Inference

Shape inference can be invoked either via C++ or Python. The Python API is described, with example, here.

The C++ API consists of a single function

```cpp
shape_inference::InferShapes(
    ModelProto& m,
    const ISchemaRegistry* schema_registry);
```

The first argument is a `ModelProto` to perform shape inference on, which is annotated in-place with shape information. The second argument is optional.

### Limitations

Shape inference is not guaranteed to be complete. In particular, some dynamic behaviors block the flow of shape inference, for example a Reshape to a dynamically-provide shape. Also, all operators are not required to have a shape inference implementation.

Shape inference works only with constants and simple variables. It does not support arithmetic expressions containing variables. For example, `Concat` on tensors of shapes `(5, 2)` and `(7, 2)` can be inferred to produce a result of shape `(12, 2)`, but `Concat` on tensors of shapes `(5, 2)` and `(N, 2)` will simply produce `(M, 2)`, rather than containing a representation of `N+5`. Note that differing unknown symbolic values will be propagated, so the `M` here represents an unknown quantity that is the same as other occurrences of `M`.

These limitations are a property of the current implementation, not fundamental constraints - if you are in need of something more advanced, do let us know!

### Type Inference vs. Shape Inference

Type inference (determining the element type of outputs) is typically handled automatically by the schema's type constraints. When a type constraint variable (e.g., `"T"`) is shared between an input and an output in the schema definition, the framework propagates the element type from the input to the output without any explicit inference code.

However, many existing ops still explicitly call `propagateElemTypeFromInputToOutput` as a best practice for robustness. This is harmless when type constraints already cover the case, and ensures correct behavior regardless of how shape inference is invoked.

The output type is determined by an attribute rather than an input type (e.g., `Cast`, where the `to` attribute specifies the output element type)

The output type differs from all input types in a way that cannot be expressed via shared type constraint variables

### Homogeneous vs. Heterogeneous variadic inputs/outputs

Homogeneous (the default): All repeated arguments must have the same type. The type constraint variable constrains them to be identical, and the framework enforces and propagates this automatically.

Heterogeneous: Each repeated argument may have a distinct type. The type constraint variable only describes the set of *allowed* types — it does not constrain different arguments to have the same type. This is used by operators like `Loop` and `Scan`, whose carried state variables can have mixed types.

When using heterogeneous variadic arguments, the operator's `TypeAndShapeInferenceFunction` must explicitly propagate types for each individual argument, since the framework cannot do it automatically.

Shape inference, on the other hand, almost always requires explicit logic, since output shapes typically depend on input shapes, attributes, or both.

### Implementing Shape Inference For Operators

You can add a shape inference function to your operator's Schema with

```cpp
OpSchema& Opschema::TypeAndShapeInferenceFunction(InferenceFunction inferenceFunction);
```

`InferenceFunction` is defined in shape_inference.h, along with the core interface struct `InferenceContext` and an assortment of helper methods. `InferenceContext` is the core struct which is provided to your inference function. It allows accessing information about the operator's inputs, and also allows writing out inferred information.

To see numerous examples, search for occurrences of `TypeAndShapeInferenceFunction` in the codebase. One that is relatively involved is the implementation for `Concat`, in onnx/defs/tensor/defs.cc.

Before accessing the `shape` of any input, the code must check that the shape is available. If unavailable, it should be treated as a dynamic tensor whose rank is unknown and handled appropriately. Usually, the shape-inference logic is guarded by a call to `hasInputShape` or `hasNInputShapes`.

Before accessing the `dim_value` or `dim_param` of any dimension, the code must check if these fields have a value. In particular, the code must handle the possibility that the dimension may not have a statically known value.

There are several utility functions in shape_inference.h to handle various common situations.

Use `checkInputRank` for inputs that must have a fixed rank. (See the inference for `RoiAlign` as an example.)

`unifyInputDim` and `unifyDim` and `updateOutputShape` can be used when multiple input dims are expected to be the same, and when input dimensions are propagated to specific output dimensions. (See the inference for `RoiAlign` for an example.)

`unifyInputShape` and `unifyInputShapePrefix` are higher-level utilities built on `unifyInputDim`. They unify all dimensions (or a prefix of dimensions) of an input in one call, enabling a more declarative style. `unifyInputDim` remains useful for more complex scenarios where individual dimensions are accessed selectively.

Overloaded operators `*` and `/` can be used on symbolic dimensions when output dimensions are computed from input dimensions using arithmetic. (See the inference for `SpaceToDepth` for an example.)

These utilities handle missing shapes and dimensions safely.

_Example_: Consider a simple matrix-multiplication op that expects inputs of shape `[M,K]` and `[K,N]` and returns an output of shape `[M,N]`. This can be coded up as below:

The same example can be written more concisely using `unifyInputShape`, which checks rank and unifies all dimensions in one call:

```cpp
   Dim M, K, N;
   unifyInputShape(ctx, 0, {M, K});
   unifyInputShape(ctx, 1, {K, N});
   updateOutputShape(ctx, 0, {M, N});
```

## Syntax

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/Syntax.md)

### Overview

This document describes a textual syntax for ONNX models, which is currently an experimental feature. The syntax enables a compact and readable representation of ONNX models. It is motivated by a couple of use-cases. One is to enable compact description of test-cases and its use in CI (both in the ONNX repo as well as in other dependent repos such as ONNX-MLIR). The second is to help simplify the definition of ONNX functions. Several of the existing function-definitions are verbose, and the use of this syntax will lead to more compact, readable, and easier-to-maintain function definitions. Efficient representation and efficient parsing of very large tensor-constants is *not* a goal. Alternative methods should be used for that.

### The API

The key parser methods are the ``OnnxParser::Parse`` methods, used as below.

```cpp
  const char* code = R"ONNX(
<
  ir_version: 7,
  opset_import: [ "" : 10 ]
>
agraph (float[N, 128] X, float[128, 10] W, float[10] B) => (float[N, 10] C)
{
    T = MatMul(X, W)
    S = Add(T, B)
    C = Softmax(S)
}
)ONNX";

  ModelProto model;
  OnnxParser::Parse(model, code);

  checker::check_model(model);
```

### The Syntax

An `opaque` type is written as `opaque()`, `opaque(name)`, or `opaque(domain, name)`, identifying a `TypeProto.Opaque` value by its `(domain, name)` pair (see ONNXTypes.md). The single-argument form `opaque(name)` (where `name` may itself be a dotted `qualified-id`, e.g. `opaque(test.rng.RNG)`) is parsed as `name` only, with `domain` left empty -- matching the existing convention used for type-constraint strings in operator schemas. The grammar itself allows `opaque()` with neither `domain` nor `name`, but `onnx.checker` requires a non-empty `name` for any Opaque type that is checked; an empty/unspecified `domain` is treated as equivalent to the standard `"ai.onnx"` domain, matching the convention used for operator domains.

## Versionconverter

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/VersionConverter.md)

### ONNX Version Converter

ONNX provides a library for converting ONNX models between different opset versions. The primary motivation is to improve backwards compatibility of ONNX models without having to strengthen the spec for ONNX backends. This allows backend developers to offer support for a particular opset version and for users to write or export models to a particular opset version but run in an environment with a different opset version. Implementation wise, the library leverages the in-memory representation that is much more convenient to manipulate than the raw protobuf structs, and converters to and from the protobuf format which were developed for the ONNX Optimizer.

You may be interested in invoking the provided op-specific adapters, or in implementing new ones (or both). Default adapters only work in the default domain, but can be generalized to work cross-domain or utilizing new conversion methods, dependent on the nature of relevant breaking changes.

### Invoking The Version Converter

The version converter may be invoked either via C++ or Python.

The Python API is described, with example, here.

```cpp
ModelProto ConvertVersion(const ModelProto& mp_in, int target_version);
```

which accepts an input `ModelProto` and the target opset version, and which returns a new `ModelProto` which is the result of applying all relevant adapters between the model's initial opset version and `target_version`. The initial version is read from the first `opset_import` entry of `mp_in` whose domain is `""` or `"ai.onnx"`. For a list of available passes, see convert.h.

### Implementing Adapters

You can implement a new adapter by subclassing `Adapter`, and registering your new adapter with `VersionConverter::registerAdapter()`. Adapters operate on an in-memory graph representation defined in ir.h. There are a number of examples in the adapters directory. Please ensure that all adapters convert from opset version i to i + 1 or i - 1, i.e. from Version 6 to Version 5 or vice versa, even if the 2 versions being converted between are Version 1 and Version 6.

If your adapter applies in the default domain, please consider adding it to the core ONNX repository

## Versioning

[Source · onnx/onnx](https://github.com/onnx/onnx/blob/main/docs/Versioning.md)

### ONNX Versioning

This document describes the rules for versioning ONNX. MUST, SHOULD et al are used consistent with RFC2119.

### Versioning Principles

The intermediate representation (IR) specification, which is the abstract model for graphs and operators and the concrete format that represents them. These are always versioned atomically and are referred to as the *IR version*.

Operator specifications that may be referenced by a given ONNX graph. We refer to this as the *operator version*.

A defined/trained model that defines a specific graph in terms of specific operators. We refer to this as the *model version*.

The versioning of all three of these entity types is distinct and largely independent. The IR specification evolves at a different (generally slower) rate than the operator specifications. Model versions are entirely independent of the other two versions.

Specific policies for version management are mandated only for IR version and operator version. For model versioning, they are merely recommendations. For model versioning, ONNX users and systems MAY follow whichever local customs make sense; however, to facilitate easily managing shared collections of ONNX models, they SHOULD adhere to the policies described under model versioning.

New IR and operator versions are released as part of ONNX _releases_, which have their own versioning scheme. The release versioning scheme is not described as part of the standard itself. It is discussed in the ONNX release management document.

The ONNX versioning system allows for simple monotonically increasing numbers or semantic versioning (SemVer). For IR and operator sets, versioning is based on simple numbers. For models, ONNX does not require any scheme, but recommends a set of shared conventions.

Which versioning scheme is in use by a model is made clear by inspecting the most significant four bytes, which MUST be non-zero when using semantic versioning and MUST be zero when using simple numbers. In other words, when using SemVer, at least one of the MAJOR or MINOR numbers must be non-zero.

### SemVer, Files and Consumers

For model and release versioning, ONNX builds on the principles and syntax defined by SemVer 2.0.0. Throughout this document, we use the terms *breaking change*, *non-breaking change*, and *patch* consistent with SemVer 2.0.0.

Because ONNX models are serialized files (not APIs), it's worth making clear the relationship between a serialized model and a piece of software that consumes that model. As a rough approximation, the serialized model plays the role of an API's *callee*, while the consumer of the serialized model plays the role of the API's *caller*.

The ONNX versioning principles are based on the robustness principle: "be conservative in what you do, be liberal in what you accept from others".

A producer of a given ONNX model (and the ONNX specification itself) MUST strictly adhere to the rules for breaking vs. non-breaking changes defined in this specification.

A consumer of a given ONNX model SHOULD consume an updated ONNX file, provided there are no breaking changes in the new ONNX file's IR version, referenced operator versions, or model version (meaning the MAJOR version numbers have not changed between the two ONNX files).

A consumer of a given ONNX model MAY consume an updated ONNX file, provided there are one or more breaking changes in the new ONNX file's IR version, referenced operator versions, or model version.

### Serializing SemVer version numbers in protobuf

For efficiency, ONNX serializes the MAJOR, MINOR, and PATCH values as a bit-packed 64-bit integer; the two most significant bytes are the MAJOR component, the next two most significant bytes are the MINOR component, and the least significant four bytes are the PATCH component.

For example, *1.2.345* is represented as *0x0001000200000159*.

Pre-release and build metadata are not stored in the model.

### IR versioning

The IR format is versioned using simple numbers, which MUST be monotonically increasing. Breaking changes to the format or semantics of the ONNX specification require an increment of the version. Non-breaking changes to the IR format do not require changing the version number.

breaking changes include those that do not alter the serialized binary format, but still break software using libraries that write or read it. For example, changing the spelling of a message property will cause code accessing the property break.

The IR format adheres to the versioning guidelines defined in the Updating a Message Type section of the proto3 specification.

For example, the `ModelProto.ir_version` property MUST be present in every model. The ONNX checker (`onnx/checker.py`) will enforce these rules.

Because the protocol buffer message definitions (.proto /.proto3 files) are expected to be consumed by multiple independent developers, changes to those definitions SHOULD NOT break code that depends on generated language bindings (e.g., changing the type of an existing field).

### Operator versioning

The IR can evolve independently from the set of operators. Operators represent both the signature and semantics of a given operation. Operators are abstract interfaces in that they do not imply a specific implementation; rather, they are simply the contract between a model author and the implementations that model may execute on.

Adding/removing/renaming an attribute. This even includes the case of adding a new optional attribute, where omitting the attribute would imply a default value yielding semantics identical to the previous operator version.

Adding/removing/reordering inputs or outputs.

Adding/removing types supported by inputs and outputs, and changing types used by attributes.

Supporting new behavior even when the existing parameter signature is otherwise identical (e.g. implicitly supporting tensor broadcasting in the Mean operator).

Clarifications of specification ambiguities to match prevailing implementation practice.

Changes to the semantics of an operator or function MUST be introduced in a new operator, which MUST be introduced in a new operator set.

In practice, this means that BC-breaking changes in the ONNX &gt; repository require contributors to follow these steps: &gt; &gt; 1. Increment the maximum version in `DomainToVersionRange`. &gt; 2. Copy the old operator schema to an `old.cc` file. &gt; 3. Update the `SinceVersion` signifier to the new max version from &gt; step (1). &gt; 4. Register the new operator in the corresponding `operator_sets` &gt; header file. &gt; 5. Add a version adapter to `convert.h` so that the version &gt; converter can upgrade the old version of the operator to the new &gt; one. This can be a `CompatibleAdapter` in case operators following &gt; the old schema are still valid under the new one (which is usually &gt; true). &gt; 6. A version adapter to downgrade the new operator to the older version &gt; can also be added to `convert.h` but it's not mandatory.

How nodes bind to operator declarations is strictly defined, and are designed to increase model compatibility across ONNX implementations, in the spirit of the conservative clause of the robustness principle.

How ONNX implementations bind an operator declaration to a specific implementation is outside the scope of this specification. Implementations of ONNX MAY elect to introduce more sophisticated operator declaration/implementation binding modes, in the spirit of the liberal clause of the robustness principle.

### Operator sets

ONNX uses operator sets to group together immutable operator specifications. An operator set represents a specific version of a domain, indicated by a pair (domain, version). This represents the set of all operators belonging to the specified domain with the specified version (referred to as the `opset_version`). When the inventory of a given operator set changes either by addition, removal, or a change in semantics of a contained operator, its version MUST increase.

Models declare which operator sets they require as a list of `(domain, opset_version)` pairs in `ModelProto.opset_import`. The empty string ("") domain indicates the operators defined as part of the ONNX specification; other domains correspond to operator sets of other vendors (meaning they can be used to provide vendor-specific extensions to ONNX). The union of the operator sets specified by a given model MUST have a compatible operator declaration for each node in the model's graph.

### Example

This section is not normative and informational only.

Values that are new or updated from a previous OpSet version are in bold.

### Model versioning

This section of the specification is not normative. It simply outlines a set of recommended practices.

### Signature Changes

Breaking changes to the semantics of an input or output (e.g., changing the required contents of an input tensor from a color image to a black and white image).

Changing the declared type of an input or output to an incompatible type (e.g., `tensor(int)-&gt;tensor(string)`).

Adding a new input for which there is no meaningful or specified default value. Recall that default values for inputs are specified in the initializer list.

Removing an existing output for which there is no meaningful or specified default value.

Changing the declared type of an input or output to a compatible/widening type (e.g., `tensor(int32)-&gt;tensor(int64)`, `tensor(float16)-&gt;tensor(float32)`).

Adding a new input for which there is a meaningful or specified default value.

Adding new behavior that is only triggered in the presence of inputs that were not possible in prior versions of the graph (typically by the presence of a new input or allowing a previously invalid input value).

### Accuracy or performance changes

Changes that impact accuracy or performance significantly but do not change the model's inputs or outputs SHOULD increment the PATCH version of `ModelProto.model_version`.

### Released Versions

The version number is centrally defined in VERSION_NUMBER. Programmatically accessible version information is available from onnx/helper.py, `onnx/common/version.h` (auto-generated) and onnx/defs/schema.h.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- onnx/onnx contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
