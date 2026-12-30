# Keras Cheat Sheet

Train a compact regression network, save a .keras archive and compare restored predictions.

Fit a one-feature regression using the TensorFlow backend. The synthetic response is twice the input plus one. Save the full model and check numerical equality across a fresh Python process.

## Keras commands

The examples target Keras 3 with TensorFlow as the backend. Select a backend before importing Keras. For the optional PyTorch command install torch separately.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://keras.io/api/) · 30 commands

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
python -m pip show keras
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import keras; print("Import OK")'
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

**Change** · Check syntax before running the shape.py example. This does not execute application logic.

```bash
python -m py_compile shape.py
```

**Change** · Inspect a functional model. The model reports nine trainable parameters.

```bash
python shape.py
```

**Change** · Check syntax before running the optimize.py example. This does not execute application logic.

```bash
python -m py_compile optimize.py
```

**Change** · Learn a scalar with one batch. The slope approaches two and an input of three yields approximately six.

```bash
python optimize.py
```

**Change** · Check syntax before running the restore.py example. This does not execute application logic.

```bash
python -m py_compile restore.py
```

**Change** · Verify a native Keras archive. The prediction check passes and temporary files are removed.

```bash
python restore.py
```

### Model structure

**Check** · Confirm the selected computational backend.

```bash
python -c 'import keras; print(keras.backend.backend())'
```

**Check** · Check the default floating-point precision.

```bash
python -c 'import keras; print(keras.backend.floatx())'
```

**Check** · Inspect the active layer precision policy before training.

```bash
python -c 'import keras; print(keras.mixed_precision.global_policy())'
```

**Check** · Verify that the symbolic batch dimension remains variable.

```bash
python -c 'import keras; print(keras.Input(shape=(8,)).shape)'
```

**Check** · Read a layer configuration without allocating weights.

```bash
python -c 'import keras; print(keras.layers.Dense(4).get_config()["units"])'
```

**Check** · Predict the valid convolution output dimensions.

```bash
python -c 'import keras; print(keras.layers.Conv2D(8,3).compute_output_shape((None,32,32,3)))'
```

**Check** · Trace sequence length and embedding width.

```bash
python -c 'import keras; print(keras.layers.Embedding(12,4).compute_output_shape((None,5)))'
```

**Check** · Count ten weights plus two bias terms.

```bash
python -c 'import keras; print(keras.Sequential([keras.Input((5,)),keras.layers.Dense(2)]).count_params())'
```

### Optimization and portability

**Check** · Read the default learning rate from optimizer metadata.

```bash
python -c 'import keras; print(keras.optimizers.Adam().get_config()["learning_rate"])'
```

**Check** · Compute squared error on one labeled prediction.

```bash
python -c 'import keras; print(keras.losses.MeanSquaredError()([[1.]],[[3.]]))'
```

**Check** · Normalize scores using the backend-neutral operations interface.

```bash
python -c 'import keras; print(keras.ops.softmax(keras.ops.convert_to_tensor([1.,2.])))'
```

**Check** · Inspect the activation name persisted by serialization.

```bash
python -c 'import keras; print(keras.activations.serialize(keras.activations.relu))'
```

**Change** · Build the example with the explicitly selected TensorFlow backend.

```bash
KERAS_BACKEND=tensorflow python shape.py
```

**Change** · Compare the same model summary using an installed torch backend.

```bash
KERAS_BACKEND=torch python shape.py
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install keras==3.16.0 tensorflow-cpu==2.22.1 numpy==2.2.6
```

### 1. Inspect a functional model

Connect layers explicitly so the input width is known before training. A dense layer with two inputs and three units holds six weights and three bias terms.

Save as shape.py and run python shape.py.

```python
import keras

inputs = keras.Input(shape=(2,))
outputs = keras.layers.Dense(3, activation="relu")(inputs)
model = keras.Model(inputs, outputs)
assert model.count_params() == 9
model.summary()
```

> **Expected result** · The model reports nine trainable parameters.

### 2. Learn a scalar with one batch

Initialize the kernel to zero and remove the bias to isolate one parameter. Repeated train_on_batch calls avoid a separate input pipeline for this tiny fixture.

Save as optimize.py and run python optimize.py.

```python
import numpy as np
import keras

m = keras.Sequential([keras.Input((1,)),
    keras.layers.Dense(1, use_bias=False, kernel_initializer="zeros")])
m.compile(optimizer=keras.optimizers.SGD(0.1), loss="mse")
x = np.array([[1.], [2.]], dtype="float32")
for _ in range(20):
    m.train_on_batch(x, 2 * x)
y = keras.ops.convert_to_numpy(m(x * 3, training=False))
np.testing.assert_allclose(y[0], [6.], atol=0.001)
print(y[0])
```

> **Expected result** · The slope approaches two and an input of three yields approximately six.

### 3. Verify a native Keras archive

Store architecture and weights in a temporary .keras file. Compare predictions on identical inputs to detect changes during serialization.

Save as restore.py and run python restore.py.

```python
import tempfile
from pathlib import Path
import numpy as np
import keras

m = keras.Sequential([keras.Input((2,)), keras.layers.Dense(1)])
x = np.ones((2, 2), dtype="float32")
with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / "tiny.keras"
    m.save(path)
    restored = keras.models.load_model(path)
    as_array = keras.ops.convert_to_numpy
    np.testing.assert_allclose(as_array(m(x)), as_array(restored(x)))
print("Archive verified")
```

> **Expected result** · The prediction check passes and temporary files are removed.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `Input` | Declare feature dimensions |
| `Dense` | Trainable affine transform |
| `compile` | Set optimizer and objective |
| `train_on_batch` | One optimizer update |
| `load_model` | Restore a saved network |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
tensorflow-cpu==2.20.0
numpy==2.2.6
```

## Worked example

### `train.py`

```python
import numpy as np
import keras

keras.utils.set_random_seed(9)
x = np.array([[-2], [-1], [0], [1], [2]], dtype="float32")
y = 2 * x + 1
model = keras.Sequential([
    keras.Input(shape=(1,)),
    keras.layers.Dense(1, kernel_initializer="zeros")
])
model.compile(optimizer=keras.optimizers.SGD(0.1), loss="mse")
for step in range(60):
    model.train_on_batch(x, y)
pred = model(x, training=False).numpy()
print("Final MSE", float(np.mean((pred - y) ** 2)))
model.save("line.keras")
np.save("expected.npy", pred)
```

```bash
python train.py
```

Expect a final mean squared error close to zero. Computing it from a fresh forward pass avoids confusing an accumulated training metric with the final error.

## Verify the result

### `check.py`

```python
import keras
import numpy as np

loaded = keras.models.load_model("line.keras")
x = np.arange(-2, 3, dtype="float32")[:, None]
actual = loaded(x, training=False).numpy()
np.testing.assert_allclose(actual, np.load("expected.npy"), atol=1e-6)
print(loaded(np.array([[3.]], dtype="float32")).numpy())
```

```bash
python check.py
```

The archive restores the layer structure and learned weights. The new input 3 should produce a value near 7. Run both files from the same directory.

## Practice exercise

Remove the bias by passing use_bias=False to Dense. The best slope still approaches 2, but the residual offset leaves an error near one.

## Troubleshooting

**Backend import fails** — Use a fresh environment with the listed TensorFlow package and set KERAS_BACKEND=tensorflow before importing Keras.

**Load fails on a custom layer** — Register the custom class with Keras serialization and import that registration before loading.

## Official documentation

[Keras reference](https://keras.io/guides/serialization_and_saving/)


## Practice lab

### Validation improves after the final epoch is discarded

Track validation loss and the exact checkpoint selected by a callback. Reload it in a new process and repeat predictions on fixed rows. Check whether the restored model contains optimizer state before resuming training and compare the first resumed update.

## Keras reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Sequential

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/models/sequential.py`

`Sequential` groups a linear stack of layers into a `Model`.

**`Sequential.add`**

Adds a layer instance on top of the layer stack.

**`Sequential.pop`**

Removes the last layer in the model.

`Args` — the layer. Defaults to `True`.

## Model

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/models/model.py`

A model grouping layers into an object with training/inference features.

`Note` — Only dicts, lists, and tuples of input tensors are supported. Nested inputs are not supported (e.g. lists of list or dicts of dict).

A new Functional API model can also be created by using the intermediate tensors. This enables you to quickly extract sub-components of the model.

**`Model.get_layer`**

Retrieves a layer based on either its name (unique) or index.

If `name` and `index` are both provided, `index` will take precedence. Indices are based on order of horizontal graph traversal (bottom-up).

`name` — String, name of layer.

`index` — Integer, index of layer.

**`Model.summary`**

Prints a string summary of the network.

`Args` — (e.g. set this to adapt the display to different terminal window sizes).

`positions` — Relative or absolute positions of log elements in each line. If not provided, becomes `[0.3, 0.6, 0.70, 1.]`. Defaults to `None`.

`print_fn` — Print function to use. By default, prints to `stdout`. If `stdout` doesn't work in your environment, change to `print`. It will be called on each line of the summary. You can set it to a custom function in order to capture the string summary.

`expand_nested` — Whether to expand the nested models. Defaults to `False`.

`show_trainable` — Whether to show if a layer is trainable. Defaults to `False`.

`layer_range` — a list or tuple of 2 strings, which is the starting layer name and ending layer name (both inclusive) indicating the range of layers to be printed in summary. It also accepts regex patterns instead of exact names. In this case, the start predicate will be the first element that matches `layer_range[0]` and the end predicate will be the last element that matches `layer_range[1]`. By default `None` considers all layers of the model.

**`Model.save`**

Saves a model as a `.keras` file.

Note that `model.save()` is an alias for `keras.saving.save_model()`.

Thus models can be reinstantiated in the exact same state.

`Args` — The path where to save the model. Must end in `.keras` (unless saving the model as an unzipped directory via `zipped=False`).

`overwrite` — Whether we should overwrite any existing model at the target location, or instead ask the user via an interactive prompt.

`zipped` — Whether to save the model as a zipped `.keras` archive (default when saving locally), or as an unzipped directory (default when saving on the Hugging Face Hub).

**`Model.save_weights`**

Saves all weights to a single file or sharded files.

By default, the weights will be saved in a single `.weights.h5` file. If sharding is enabled (`max_shard_size` is not `None`), the weights will be saved in multiple files, each with a size at most `max_shard_size` (in GB). Additionally, a configuration file `.weights.json` will contain the metadata for the sharded files.

`Args` — will be saved. When sharding, the filepath must end in `.weights.json`. If `.weights.h5` is provided, it will be overridden.

`overwrite` — Whether to overwrite any existing weights at the target location or instead ask the user via an interactive prompt.

`max_shard_size` — `int` or `float`. Maximum size in GB for each sharded file. If `None`, no sharding will be done. Defaults to `None`.

**`Model.load_weights`**

Load the weights from a single file or sharded files.

Weights are loaded based on the network's topology. This means the architecture should be the same as when the weights were saved. Note that layers that don't have weights are not taken into account in the topological ordering, so adding or removing layers is fine as long as they don't have weights.

If you have modified your model, for instance by adding a new layer (with weights) or by changing the shape of the weights of a layer, you can choose to ignore errors and continue loading by setting `skip_mismatch=True`. In this case any layer with mismatching weights will be skipped. A warning will be displayed for each skipped layer.

When loading sharded weights, it is important to specify `filepath` that ends with `*.weights.json` which is used as the configuration file. Additionally, the sharded files `*_xxxxx.weights.h5` must be in the same directory as the configuration file.

`Args` — will be saved. When sharding, the filepath must end in `.weights.json`.

`skip_mismatch` — Boolean, whether to skip loading of layers where there is a mismatch in the number of weights, or a mismatch in the shape of the weights.

**`Model.get_quantization_layer_structure`**

Returns the quantization structure for the model.

This method is intended to be overridden by model authors to provide topology information required for structure-aware quantization modes like 'gptq'.

`Returns` — `{'pre_block_layers': [list], 'sequential_blocks': [list]}` or `None` if the mode does not require structure or is not supported. `'pre_block_layers'` is a list of layers that the inputs should be passed through, before being passed to the sequential blocks. For example, inputs to an LLM must first be passed through an embedding layer, followed by the transformer. `'pre_block_layers'` may be left out, and each value is a list or a tuple. A structure with any other key is refused with a `ValueError`.

**`Model.quantize`**

Quantize the weights of the model.

Note that the model must be built first before calling this method. `quantize` will recursively call `quantize(...)` in all layers and will be skipped if the layer doesn't implement the function.

This method can be called by passing a `mode` string, which uses the default configuration for that mode. Alternatively, a `config` object can be passed to customize the behavior of the quantization (e.g. to use specific quantizers for weights or activations).

For the `"gptq"` and `"awq"` modes, quantization is restricted to the layers inside the structure's `"sequential_blocks"` (provided via `config.quantization_layer_structure` or the model's `get_quantization_layer_structure(mode)` hook) that list the mode in their `variable_serialization_spec`: `Dense`, `EinsumDense` and custom layers that opt in (a custom layer also needs a `kernel` property, which the calibrator reads the float weight through). All other layers are left in their original precision. These modes are run only here: each layer stays float until the calibration has its statistics, and is then quantized in one step.

The call collects a `QuantizationReport` describing which layers were quantized and which were skipped (and why). The report is returned and also stored on the model as `model._quantization_report`. A single summary warning is emitted if any layers could not be quantized because they do not support quantization. For a per-layer view of storage sizes, call `model.quantization_summary()`.

An error other than `NotImplementedError` from `layer.quantize`, `run.add` or the calibration stops the call. The layers quantized before it stay quantized, `model._quantization_report` lists them, and the compiled functions are reset when at least one layer changed.

`config` — The configuration object specifying additional quantization options. This argument allows to configure the weight and activation quantizers. It must be an instance of `keras.quantizers.QuantizationConfig`.

`filters` — Optional filters to apply to the quantization. Can be a regex string, a list of regex strings, or a callable. Only the layers which match the filter conditions will be quantized.

`verbose` — Whether to print the quantization report. Defaults to `True`. kwargs: Additional keyword arguments.

**`Model.quantization_summary`**

Print a per-quantized-layer summary of the model.

For every quantized layer this reports the layer path, its own dtype policy (its entry, for a layer that holds a `DTypePolicyMap`), the storage dtype of its quantized weight, and the bytes the weight

`stores` — codes, scale, zero point, group index and input scales. A mode that keeps the float weight (float8) reports that weight and says so. It also prints totals comparing the quantized weight storage against a float32 baseline.

`Args` — summary string is always returned.

**`Model.to_json`**

Returns a JSON string containing the network configuration.

**`Model.export`**

Export the model as an artifact for inference.

`format` — `str`. The export format. Supported values: `"tf_saved_model"`, `"xla_saved_model"`, `"onnx"`, `"openvino"`, `"litert"`, and `"torch"`. Defaults to `"tf_saved_model"`.

`verbose` — `bool`. Whether to print a message during export. Defaults to `None`, which uses the default value set by different backends and formats.

`input_signature` — Optional. Specifies the shape and dtype of the model inputs. Can be a structure of `keras.InputSpec`, `tf.TensorSpec`, `KerasTensor`, or backend tensor. If not provided, it will be automatically computed. Defaults to `None`.

Note on LiteRT (TFLite) Export with PyTorch Backend: With the PyTorch backend, LiteRT export (`format="litert"`) does not support dynamic input shapes. If no static signature is provided, any dynamic dimensions (represented as `None`) are automatically replaced with `1` during export. This can lead to runtime failures for other shapes. You must explicitly specify a fixed static `input_signature` (matching your maximum runtime dimensions) and pad your inputs to this static shape at runtime.

This feature is currently supported only with TensorFlow, JAX and Torch backends.

Be aware that the exported artifact may contain information from the local file system when using `format="onnx"`, `verbose=True` and Torch backend.

**`Model.get_state_tree`**

Retrieves tree-like structure of model variables.

This method allows retrieval of different model variables (trainable, non-trainable, optimizer, and metrics). The variables are returned in a nested dictionary format, where the keys correspond to the variable names and the values are the nested representations of the variables.

`Returns` — requested variables. The keys are the variable names, and the values are the corresponding nested dictionaries.

`value_format` — One of `"backend_tensor"`, `"numpy_array"`. The kind of array to return as the leaves of the nested state tree.

**`Model.set_state_tree`**

Assigns values to variables of the model.

This method takes a dictionary of nested variable values, which represents the state tree of the model, and assigns them to the corresponding variables of the model. The dictionary keys represent the variable names (e.g., `'trainable_variables'`, `'optimizer_variables'`), and the values are nested dictionaries containing the variable paths and their corresponding values.

`Args` — The keys are the variable names, and the values are nested dictionaries representing the variable paths and their values.

**`model_from_json`**

Parses a JSON model configuration string and returns a model instance.

**`inject_functional_model_class`**

Inject `Functional` into the hierarchy of this class if needed.

## Dense

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/layers/core/dense.py`

Just your regular densely-connected NN layer.

`Dense` implements the operation: `output = activation(dot(input, kernel) + bias)` where `activation` is the element-wise activation function passed as the `activation` argument, `kernel` is a weights matrix created by the layer, and `bias` is a bias vector created by the layer (only applicable if `use_bias` is `True`). When this layer is followed by a `BatchNormalization` layer, it is recommended to set `use_bias=False` as `BatchNormalization` has its own bias term.

`Note` — If the input to the layer has a rank greater than 2, `Dense` computes the dot product between the `inputs` and the `kernel` along the last axis of the `inputs` and axis 0 of the `kernel` (using `tf.tensordot`). For example, if input has dimensions `(batch_size, d0, d1)`, then we create a `kernel` with shape `(d1, units)`, and the `kernel` operates along axis 2 of the `input`, on every sub-tensor of shape `(1, 1, d1)` (there are `batch_size * d0` such sub-tensors). The output in this case will have shape `(batch_size, d0, units)`.

`units` — Positive integer, dimensionality of the output space.

`activation` — Activation function to use. If you don't specify anything, no activation is applied (ie. "linear" activation: `a(x) = x`).

`use_bias` — Boolean, whether the layer uses a bias vector.

`kernel_initializer` — Initializer for the `kernel` weights matrix.

`bias_initializer` — Initializer for the bias vector.

`kernel_regularizer` — Regularizer function applied to the `kernel` weights matrix.

`bias_regularizer` — Regularizer function applied to the bias vector.

`activity_regularizer` — Regularizer function applied to the output of the layer (its "activation").

`kernel_constraint` — Constraint function applied to the `kernel` weights matrix.

`bias_constraint` — Constraint function applied to the bias vector.

`lora_rank` — Optional integer. If set, the layer's forward pass will implement LoRA (Low-Rank Adaptation) with the provided rank. LoRA sets the layer's kernel to non-trainable and replaces it with a delta over the original kernel, obtained via multiplying two lower-rank trainable matrices. This can be useful to reduce the computation cost of fine-tuning large dense layers. You can also enable LoRA on an existing `Dense` layer by calling `layer.enable_lora(rank)`.

`lora_alpha` — Optional integer. If set, this parameter scales the low-rank adaptation delta (computed as the product of two lower-rank trainable matrices) during the forward pass. The delta is scaled by `lora_alpha / lora_rank`, allowing you to fine-tune the strength of the LoRA adjustment independently of `lora_rank`.

Input shape: N-D tensor with shape: `(batch_size,..., input_dim)`. The most common situation would be a 2D input with shape `(batch_size, input_dim)`.

Output shape: N-D tensor with shape: `(batch_size,..., units)`. For instance, for a 2D input with shape `(batch_size, input_dim)`, the output would have shape `(batch_size, units)`.

**`Dense.variable_serialization_spec`**

Returns a dict mapping quantization modes to variable names in order.

This spec is used by `save_own_variables` and `load_own_variables` to determine the correct ordering of variables during serialization for each quantization mode. `None` means no quantization.

## Conv2d

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/layers/convolutional/conv2d.py`

This layer creates a convolution kernel that is convolved with the layer input over a 2D spatial (or temporal) dimension (height and width) to produce a tensor of outputs. If `use_bias` is True, a bias vector is created and added to the outputs. Finally, if `activation` is not `None`, it is applied to the outputs as well.

Note on numerical precision: While in general Keras operation execution results are identical across backends up to 1e-7 precision in float32, `Conv2D` operations may show larger variations. Due to the large number of element-wise multiplications and additions in convolution operations, especially with large inputs or kernel sizes, accumulated floating-point differences can exceed this 1e-7 threshold. These variations are particularly noticeable when using different backends (e.g., TensorFlow vs JAX) or different hardware.

`kernel_size` — int or tuple/list of 2 integer, specifying the size of the convolution window.

`strides` — int or tuple/list of 2 integer, specifying the stride length of the convolution. `strides &gt; 1` is incompatible with `dilation_rate &gt; 1`.

`padding` — string, either `"valid"` or `"same"` (case-insensitive). `"valid"` means no padding. `"same"` results in padding evenly to the left/right or up/down of the input. When `padding="same"` and `strides=1`, the output has the same size as the input.

`data_format` — string, either `"channels_last"` or `"channels_first"`. The ordering of the dimensions in the inputs. `"channels_last"` corresponds to inputs with shape `(batch_size, height, width, channels)` while `"channels_first"` corresponds to inputs with shape `(batch_size, channels, height, width)`. It defaults to the `image_data_format` value found in your Keras config file at `/.keras/keras.json`. If you never set it, then it will be `"channels_last"`.

`dilation_rate` — int or tuple/list of 2 integers, specifying the dilation rate to use for dilated convolution.

`groups` — A positive int specifying the number of groups in which the input is split along the channel axis. Each group is convolved separately with `filters // groups` filters. The output is the concatenation of all the `groups` results along the channel axis. Input channels and `filters` must both be divisible by `groups`.

`activation` — Activation function. If `None`, no activation is applied.

`use_bias` — bool, if `True`, bias will be added to the output.

`kernel_initializer` — Initializer for the convolution kernel. If `None`, the default initializer (`"glorot_uniform"`) will be used.

`bias_initializer` — Initializer for the bias vector. If `None`, the default initializer (`"zeros"`) will be used.

`kernel_regularizer` — Optional regularizer for the convolution kernel.

`bias_regularizer` — Optional regularizer for the bias vector.

`activity_regularizer` — Optional regularizer function for the output.

`kernel_constraint` — Optional projection function to be applied to the kernel after being updated by an `Optimizer` (e.g. used to implement norm constraints or value constraints for layer weights). The function must take as input the unprojected variable and must return the projected variable (which must have the same shape). Constraints are not safe to use when doing asynchronous distributed training.

`bias_constraint` — Optional projection function to be applied to the bias after being updated by an `Optimizer`.

## Dropout

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/layers/regularization/dropout.py`

Applies dropout to the input.

The `Dropout` layer randomly sets input units to 0 with a frequency of `rate` at each step during training time, which helps prevent overfitting. Inputs not set to 0 are scaled up by `1 / (1 - rate)` such that the sum over all inputs is unchanged.

Note that the `Dropout` layer only applies when `training` is set to `True` in `call()`, such that no values are dropped during inference. When using `model.fit`, `training` will be appropriately set to `True` automatically. In other contexts, you can set the argument explicitly to `True` when calling the layer.

(This is in contrast to setting `trainable=False` for a `Dropout` layer. `trainable` does not affect the layer's behavior, as `Dropout` does not have any variables/weights that can be frozen during training.)

`rate` — Float between 0 and 1. Fraction of the input units to drop.

`noise_shape` — 1D integer tensor representing the shape of the binary dropout mask that will be multiplied with the input. For instance, if your inputs have shape `(batch_size, timesteps, features)` and you want the dropout mask to be the same for all timesteps, you can use `noise_shape=(batch_size, 1, features)`.

`seed` — A Python integer to use as random seed.

`inputs` — Input tensor (of any rank).

`training` — Python boolean indicating whether the layer should behave in training mode (adding dropout) or in inference mode (doing nothing).

## Batch normalization

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/layers/normalization/batch_normalization.py`

**`BatchNormalization`**

Layer that normalizes its inputs.

Batch normalization applies a transformation that maintains the mean output close to 0 and the output standard deviation close to 1.

Importantly, batch normalization works differently during training and during inference.

As such, the layer will only normalize its inputs during inference *after having been trained on data that has similar statistics as the inference data*.

`Args` — (typically the features axis). For instance, after a `Conv2D` layer with `data_format="channels_first"`, use `axis=1`.

`momentum` — Momentum for the moving average.

`epsilon` — Small float added to variance to avoid dividing by zero.

`center` — If `True`, add offset of `beta` to normalized tensor. If `False`, `beta` is ignored.

`scale` — If `True`, multiply by `gamma`. If `False`, `gamma` is not used. When the next layer is linear this can be disabled since the scaling will be done by the next layer.

`beta_initializer` — Initializer for the beta weight.

`gamma_initializer` — Initializer for the gamma weight.

`moving_mean_initializer` — Initializer for the moving mean.

`moving_variance_initializer` — Initializer for the moving variance.

`beta_regularizer` — Optional regularizer for the beta weight.

`gamma_regularizer` — Optional regularizer for the gamma weight.

`beta_constraint` — Optional constraint for the beta weight.

`gamma_constraint` — Optional constraint for the gamma weight.

`synchronized` — Only applicable with the TensorFlow backend. If `True`, synchronizes the global batch statistics (mean and variance) for the layer across all devices at each training step in a distributed training strategy. If `False`, each replica uses its own local batch statistics.

`renorm` — Whether to use Batch Renormalization. This adds extra variables during training. The inference is the same for either value of this parameter.

`renorm_clipping` — Dictionary, valid only if `renorm = True`. Maps optional keys `"rmax"`, `"rmin"`, `"dmax"` to floats used to clip the renorm correction. The correction `(r, d)` is used as `corrected_value = normalized_value * r + d`, with `r` clipped to `[rmin, rmax]`, and `d` to `[-dmax, dmax]`. Missing `rmax`, `rmin`, `dmax` are set to `inf`, `0`, `inf`, respectively.

`renorm_momentum` — Momentum used to update the moving means and standard deviations with renorm. Valid only if `renorm= True`. Unlike `momentum`, this affects training and should be neither too small (which would add noise) nor too large (which would give stale estimates). Note that `momentum` is still applied to get the means and variances for inference. kwargs: Base layer keyword arguments (e.g. `name` and `dtype`).

`training` — Python boolean indicating whether the layer should behave in training mode or in inference mode. - `training=True`: The layer will normalize its inputs using the mean and variance of the current batch of inputs. - `training=False`: The layer will normalize its inputs using the mean and variance of its moving statistics, learned during training.

`mask` — Binary tensor of shape broadcastable to `inputs` tensor, with `True` values indicating the positions for which mean and variance should be computed. Masked elements of the current inputs are not taken into account for mean and variance computation during training. Any prior unmasked element values will be taken into account until their momentum expires.

The meaning of setting `layer.trainable = False` is to freeze the layer, i.e. its internal state will not change during training: its trainable weights will not be updated during `fit()` or `train_on_batch()`, and its state updates will not be run.

Usually, this does not necessarily mean that the layer is run in inference mode (which is normally controlled by the `training` argument that can be passed when calling a layer). "Frozen state" and "inference mode" are two separate concepts.

However, in the case of the `BatchNormalization` layer, setting `trainable = False` on the layer means that the layer will be subsequently run in inference mode (meaning that it will use the moving mean and the moving variance to normalize the current batch, rather than using the mean and variance of the current batch).

## Trainer

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/trainers/trainer.py`

**`BaseTrainer.compile`**

Configures the model for training.

**`BaseTrainer.compute_loss`**

Compute the total loss, validate it, and return it.

Subclasses can optionally override this method to provide custom loss computation logic.

**`BaseTrainer.compute_metrics`**

Update metric states and collect all metrics to be returned.

**`BaseTrainer.get_metrics_result`**

Returns the model's metrics values as a dict.

If any of the metric result is a dict (containing multiple metrics), each of them gets added to the top level returned dict of this method.

**`BaseTrainer.fit`**

Trains the model for a fixed number of epochs (dataset iterations).

`Args` — - A NumPy array (or array-like), or a list of arrays (in case the model has multiple inputs). - A backend-native tensor, or a list of tensors (in case the model has multiple inputs). - A dict mapping input names to the corresponding array/tensors, if the model has named inputs. - A `keras.utils.PyDataset` returning `(inputs, targets)` or `(inputs, targets, sample_weights)`. - A `tf.data.Dataset` yielding `(inputs, targets)` or `(inputs, targets, sample_weights)`. - A `torch.utils.data.DataLoader` yielding `(inputs, targets)` or `(inputs, targets, sample_weights)`. - A Python generator function yielding `(inputs, targets)` or `(inputs, targets, sample_weights)`.

`y` — Target data. Like the input data `x`, it can be either NumPy array(s) or backend-native tensor(s). If `x` is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or a Python generator function, `y` should not be specified since targets will be obtained from `x`.

`batch_size` — Integer or `None`. Number of samples per gradient update. If unspecified, `batch_size` will default to 32. Do not specify the `batch_size` if your input data `x` is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or Python generator function since they generate batches.

`epochs` — Integer. Number of epochs to train the model. An epoch is an iteration over the entire `x` and `y` data provided (unless the `steps_per_epoch` flag is set to something other than None). Note that in conjunction with `initial_epoch`, `epochs` is to be understood as "final epoch". The model is not trained for a number of iterations given by `epochs`, but merely until the epoch of index `epochs` is reached.

`callbacks` — List of `keras.callbacks.Callback` instances. List of callbacks to apply during training. See `keras.callbacks`. Note `keras.callbacks.ProgbarLogger` and `keras.callbacks.History` callbacks are created automatically and need not be passed to `model.fit()`. `keras.callbacks.ProgbarLogger` is created or not based on the `verbose` argument in `model.fit()`.

`validation_split` — Float between 0 and 1. Fraction of the training data to be used as validation data. The model will set apart this fraction of the training data, will not train on it, and will evaluate the loss and any model metrics on this data at the end of each epoch. The validation data is selected from the last samples in the `x` and `y` data provided, before shuffling. This argument is only supported when `x` and `y` are made of NumPy arrays or tensors. If both `validation_data` and `validation_split` are provided, `validation_data` will override `validation_split`.

`validation_data` — Data on which to evaluate the loss and any model metrics at the end of each epoch. The model will not be trained on this data. Thus, note the fact that the validation loss of data provided using `validation_split` or `validation_data` is not affected by regularization layers like noise and dropout. `validation_data` will override `validation_split`. It can be: - A tuple `(x_val, y_val)` of NumPy arrays or tensors. - A tuple `(x_val, y_val, val_sample_weights)` of NumPy arrays. - A `keras.utils.PyDataset`, a `tf.data.Dataset`, a `torch.utils.data.DataLoader` yielding `(inputs, targets)` or a Python generator function yielding `(x_val, y_val)` or `(inputs, targets, sample_weights)`.

`shuffle` — Boolean, whether to shuffle the training data before each epoch. This argument is ignored when `x` is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or Python generator function.

`class_weight` — Optional dictionary mapping class indices (integers) to a weight (float) value, used for weighting the loss function (during training only). This can be useful to tell the model to "pay more attention" to samples from an under-represented class. When `class_weight` is specified and targets have a rank of 2 or greater, either `y` must be one-hot encoded, or an explicit final dimension of `1` must be included for sparse class labels.

`sample_weight` — Optional NumPy array or tensor of weights for the training samples, used for weighting the loss function (during training only). You can either pass a flat (1D) NumPy array or tensor with the same length as the input samples (1:1 mapping between weights and samples), or in the case of temporal data, you can pass a 2D NumPy array or tensor with shape `(samples, sequence_length)` to apply a different weight to every timestep of every sample. This argument is not supported when `x` is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or Python generator function. Instead, provide `sample_weights` as the third element of `x`. Note that sample weighting does not apply to metrics specified via the `metrics` argument in `compile()`. To apply sample weighting to your metrics, you can specify them via the `weighted_metrics` in `compile()` instead.

`initial_epoch` — Integer. Epoch at which to start training (useful for resuming a previous training run).

`steps_per_epoch` — Integer or `None`. Total number of steps (batches of samples) before declaring one epoch finished and starting the next epoch. When training with input tensors or NumPy arrays, the default `None` means that the value used is the number of samples in your dataset divided by the batch size, or 1 if that cannot be determined. If `x` is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or Python generator function, the epoch will run until the input dataset is exhausted. When passing an infinitely repeating dataset, you must specify the `steps_per_epoch` argument, otherwise the training will run indefinitely.

`validation_steps` — Integer or `None`. Only relevant if `validation_data` is provided. Total number of steps (batches of samples) to draw before stopping when performing validation at the end of every epoch. If `validation_steps` is `None`, validation will run until the `validation_data` dataset is exhausted. In the case of an infinitely repeating dataset, it will run indefinitely. If `validation_steps` is specified and only part of the dataset is consumed, the evaluation will start from the beginning of the dataset at each epoch. This ensures that the same validation samples are used every time.

`validation_batch_size` — Integer or `None`. Number of samples per validation batch. If unspecified, will default to `batch_size`. Do not specify the `validation_batch_size` if your data is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or Python generator function since they generate batches.

`validation_freq` — Only relevant if validation data is provided. Specifies how many training epochs to run before a new validation run is performed, e.g. `validation_freq=2` runs validation every 2 epochs.

Unpacking behavior for iterator-like inputs: A common pattern is to pass an iterator like object such as a `tf.data.Dataset` or a `keras.utils.PyDataset` to `fit()`, which will in fact yield not only features (`x`) but optionally targets (`y`) and sample weights (`sample_weight`). Keras requires that the output of such iterator-likes be unambiguous. The iterator should return a tuple of length 1, 2, or 3, where the optional second and third elements will be used for `y` and `sample_weight` respectively. Any other type provided will be wrapped in a length-one tuple, effectively treating everything as `x`. When yielding dicts, they should still adhere to the top-level tuple structure, e.g. `({"x0": x0, "x1": x1}, y)`. Keras will not attempt to separate features, targets, and weights from the keys of a single dict. A notable unsupported data type is the `namedtuple`. The reason is that it behaves like both an ordered datatype (tuple) and a mapping datatype (dict). So given a namedtuple of the form: `namedtuple("example_tuple", ["y", "x"])` it is ambiguous whether to reverse the order of the elements when interpreting the value. Even worse is a tuple of the form: `namedtuple("other_tuple", ["x", "y", "z"])` where it is unclear if the tuple was intended to be unpacked into `x`, `y`, and `sample_weight` or passed through as a single element to `x`.

`Returns` — a record of training loss values and metrics values at successive epochs, as well as validation loss values and validation metrics values (if applicable).

**`BaseTrainer.evaluate`**

Returns the loss value & metrics values for the model in test mode.

Computation is done in batches (see the `batch_size` arg.)

`batch_size` — Integer or `None`. Number of samples per batch of computation. If unspecified, `batch_size` will default to 32. Do not specify the `batch_size` if your input data `x` is a `keras.utils.PyDataset`, `tf.data.Dataset`, `torch.utils.data.DataLoader` or Python generator function since they generate batches.

`steps` — Integer or `None`. Total number of steps (batches of samples) to draw before declaring the evaluation round finished. If `steps` is `None`, it will run until `x` is exhausted. In the case of an infinitely repeating dataset, it will run indefinitely.

`callbacks` — List of `keras.callbacks.Callback` instances. List of callbacks to apply during evaluation.

`return_dict` — If `True`, loss and metric results are returned as a dict, with each key being the name of the metric. If `False`, they are returned as a list.

`Returns` — or list of scalars (if the model has multiple outputs and/or metrics).

`Note` — When using compiled metrics, `evaluate()` may return multiple submetric values, while `model.metrics_names` often lists only top-level names (e.g., 'loss', 'compile_metrics'), leading to a length mismatch. The order of the `evaluate()` output corresponds to the order of metrics specified during `model.compile()`. You can use this order to map the `evaluate()` results to the intended metric. `model.metrics_names` itself will still return only the top-level names.

**`BaseTrainer.predict`**

Generates output predictions for the input samples.

Computation is done in batches. This method is designed for batch processing of large numbers of inputs. It is not intended for use inside of loops that iterate over your data and process small numbers of inputs at a time.

For small numbers of inputs that fit in one batch, directly use `call()` for faster execution, e.g., `model(x)`, or `model(x, training=False)` if you have layers such as `BatchNormalization` that behave differently during inference.

`Note` — See this FAQ entry

`Args` — - A NumPy array (or array-like), or a list of arrays (in case the model has multiple inputs). - A backend-native tensor, or a list of tensors (in case the model has multiple inputs). - A dict mapping input names to the corresponding array/tensors, if the model has named inputs. - A `keras.utils.PyDataset`. - A `tf.data.Dataset`. - A `torch.utils.data.DataLoader`. - A Python generator function.

`steps` — Total number of steps (batches of samples) to draw before declaring the prediction round finished. If `steps` is `None`, it will run until `x` is exhausted. In the case of an infinitely repeating dataset, it will run indefinitely.

`callbacks` — List of `keras.callbacks.Callback` instances. List of callbacks to apply during prediction.

**`BaseTrainer.train_on_batch`**

Runs a single gradient update on a single batch of data.

`x` — Input data. Must be array-like.

`y` — Target data. Must be array-like.

`sample_weight` — Optional array of the same length as x, containing weights to apply to the model's loss for each sample. In the case of temporal data, you can pass a 2D array with shape `(samples, sequence_length)`, to apply a different weight to every timestep of every sample.

`class_weight` — Optional dictionary mapping class indices (integers) to a weight (float) to apply to the model's loss for the samples from this class during training. This can be useful to tell the model to "pay more attention" to samples from an under-represented class. When `class_weight` is specified and targets have a rank of 2 or greater, either `y` must be one-hot encoded, or an explicit final dimension of 1 must be included for sparse class labels.

`Returns` — a list of loss and metric values (if there are metrics and `return_dict=False`), or a dict of metric and loss values (if `return_dict=True`).

**`BaseTrainer.test_on_batch`**

Test the model on a single batch of samples.

**`BaseTrainer.predict_on_batch`**

Returns predictions for a single batch of samples.

`x` — Input data. It must be array-like.

**`BaseTrainer.get_compile_config`**

Returns a serialized config with information for compiling the model.

This method returns a config dictionary containing all the information (optimizer, loss, metrics, etc.) with which the model was compiled.

**`BaseTrainer.compile_from_config`**

Compiles the model with the information given in config.

This method uses the information in the config (optimizer, loss, metrics, etc.) to compile the model.

`config` — Dict containing information for compiling the model.

## Adam

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/optimizers/adam.py`

Optimizer that implements the Adam algorithm.

Adam optimization is a stochastic gradient descent method that is based on adaptive estimation of first-order and second-order moments.

According to Kingma et al., 2014, the method is "*computationally efficient, has little memory requirement, invariant to diagonal rescaling of gradients, and is well suited for problems that are large in terms of data/parameters*".

`Args` — `keras.optimizers.schedules.LearningRateSchedule` instance, or a callable that takes no arguments and returns the actual value to use. The learning rate. Defaults to `0.001`.

`beta_1` — A float value or a constant float tensor, or a callable that takes no arguments and returns the actual value to use. The exponential decay rate for the 1st moment estimates. Defaults to `0.9`.

`beta_2` — A float value or a constant float tensor, or a callable that takes no arguments and returns the actual value to use. The exponential decay rate for the 2nd moment estimates. Defaults to `0.999`.

`epsilon` — A small constant for numerical stability. This epsilon is "epsilon hat" in the Kingma and Ba paper (in the formula just before Section 2.1), not the epsilon in Algorithm 1 of the paper. Defaults to `1e-7`.

`amsgrad` — Boolean. Whether to apply AMSGrad variant of this algorithm from the paper "On the Convergence of Adam and beyond". Defaults to `False`.

**`Adam.build`**

`var_list` — list of model variables to build Adam variables on.

**`Adam.update_step`**

Update step given gradient and the associated model variable.

## Early stopping

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/callbacks/early_stopping.py`

**`EarlyStopping`**

Stop training when a monitored metric has stopped improving.

Assuming the goal of a training is to minimize the loss. With this, the metric to be monitored would be `'loss'`, and mode would be `'min'`. A `model.fit()` training loop will check at end of every epoch whether the loss is no longer decreasing, considering the `min_delta` and `patience` if applicable. Once it's found no longer decreasing, `model.stop_training` is marked True and the training terminates.

The quantity to be monitored needs to be available in `logs` dict. To make it so, pass the loss or metrics at `model.compile()`.

`monitor` — Quantity to be monitored. Defaults to `"val_loss"`.

`min_delta` — Minimum change in the monitored quantity to qualify as an improvement, i.e. an absolute change of less than min_delta, will count as no improvement. Defaults to `0`.

`patience` — Number of epochs with no improvement after which training will be stopped. Defaults to `0`.

`verbose` — Verbosity mode, 0 or 1. Mode 0 is silent, and mode 1 displays messages when the callback takes an action. Defaults to `0`.

`mode` — One of `{"auto", "min", "max"}`. In `min` mode, training will stop when the quantity monitored has stopped decreasing; in `"max"` mode it will stop when the quantity monitored has stopped increasing; in `"auto"` mode, the direction is automatically inferred from the name of the monitored quantity. Defaults to `"auto"`.

`baseline` — Baseline value for the monitored quantity. If not `None`, training will stop if the model doesn't show improvement over the baseline. Defaults to `None`.

`restore_best_weights` — Whether to restore model weights from the epoch with the best value of the monitored quantity. If `False`, the model weights obtained at the last step of training are used. An epoch will be restored regardless of the performance relative to the `baseline`. If no epoch improves on `baseline`, training will run for `patience` epochs and restore weights from the best epoch in that set. Defaults to `False`.

`start_from_epoch` — Number of epochs to wait before starting to monitor improvement. This allows for a warm-up period in which no improvement is expected and thus training will not be stopped. Defaults to `0`.

## Model checkpoint

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/callbacks/model_checkpoint.py`

**`ModelCheckpoint`**

Callback to save the Keras model or model weights at some frequency.

`ModelCheckpoint` callback is used in conjunction with training using `model.fit()` to save a model or weights (in a checkpoint file) at some interval, so the model or weights can be loaded later to continue the training from the state saved.

## Losses

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/losses/losses.py`

**`MeanSquaredError`**

Computes the mean of squares of errors between labels and predictions.

`Args` — this should be `"sum_over_batch_size"`. Supported options are `"sum"`, `"sum_over_batch_size"`, `"mean"`, `"mean_with_sample_weight"` or `None`. `"sum"` sums the loss, `"sum_over_batch_size"` and `"mean"` sum the loss and divide by the sample size, and `"mean_with_sample_weight"` sums the loss and divides by the sum of the sample weights. `"none"` and `None` perform no aggregation. Defaults to `"sum_over_batch_size"`.

`name` — Optional name for the loss instance.

`dtype` — The dtype of the loss's computations. Defaults to `None`, which means using `keras.config.floatx()`. `keras.config.floatx()` is a `"float32"` unless set to different value (via `keras.config.set_floatx()`). If a `keras.DTypePolicy` is provided, then the `compute_dtype` will be utilized.

**`MeanAbsoluteError`**

Computes the mean of absolute difference between labels and predictions.

**`MeanAbsolutePercentageError`**

Computes the mean absolute percentage error between `y_true` & `y_pred`.

**`MeanSquaredLogarithmicError`**

Computes the mean squared logarithmic error between `y_true` & `y_pred`.

**`CosineSimilarity`**

Computes the cosine similarity between `y_true` & `y_pred`.

Note that it is a number between -1 and 1. When it is a negative number between -1 and 0, 0 indicates orthogonality and values closer to -1 indicate greater similarity. This makes it usable as a loss function in a setting where you try to maximize the proximity between predictions and targets. If either `y_true` or `y_pred` is a zero vector, cosine similarity will be 0 regardless of the proximity between predictions and targets.

`Args` — (the features axis). Defaults to `-1`.

`reduction` — Type of reduction to apply to the loss. In almost all cases this should be `"sum_over_batch_size"`. Supported options are `"sum"`, `"sum_over_batch_size"`, `"mean"`, `"mean_with_sample_weight"` or `None`. `"sum"` sums the loss, `"sum_over_batch_size"` and `"mean"` sum the loss and divide by the sample size, and `"mean_with_sample_weight"` sums the loss and divides by the sum of the sample weights. `"none"` and `None` perform no aggregation. Defaults to `"sum_over_batch_size"`.

**`Huber`**

Computes the Huber loss between `y_true` & `y_pred`.

`name` — Optional name for the instance.

**`LogCosh`**

Computes the logarithm of the hyperbolic cosine of the prediction error.

where x is the error `y_pred - y_true`.

**`Hinge`**

Computes the hinge loss between `y_true` & `y_pred`.

`y_true` values are expected to be -1 or 1. If binary (0 or 1) labels are provided we will convert them to -1 or 1.

**`SquaredHinge`**

Computes the squared hinge loss between `y_true` & `y_pred`.

**`CategoricalHinge`**

Computes the categorical hinge loss between `y_true` & `y_pred`.

**`KLDivergence`**

Computes Kullback-Leibler divergence loss between `y_true` & `y_pred`.

`y_true` and `y_pred` are expected to be probability distributions, with values between 0 and 1. They will get clipped to the `[0, 1]` range.

**`Poisson`**

Computes the Poisson loss between `y_true` & `y_pred`.

**`BinaryCrossentropy`**

Computes the cross-entropy loss between true labels and predicted labels.

`Args` — logit values. By default, we assume that `y_pred` is probabilities (i.e., values in [0, 1]).

`label_smoothing` — Float in range [0, 1]. When 0, no smoothing occurs. When &gt; 0, we compute the loss between the predicted labels and a smoothed version of the true labels, where the smoothing squeezes the labels towards 0.5. Larger values of `label_smoothing` correspond to heavier smoothing.

`axis` — The axis along which to compute crossentropy (the features axis). Defaults to `-1`.

**`BinaryFocalCrossentropy`**

Computes focal cross-entropy loss between true labels and predictions.

`focal_factor = (1 - output) gamma` for class 1 `focal_factor = output gamma` for class 0 where `gamma` is a focusing parameter. When `gamma=0`, this function is equivalent to the binary crossentropy loss.

`gamma` — A focusing parameter used to compute the focal factor, default is `2.0` as mentioned in the reference Lin et al., 2018.

`from_logits` — Whether to interpret `y_pred` as a tensor of logit values. By default, we assume that `y_pred` are probabilities (i.e., values in `[0, 1]`).

`label_smoothing` — Float in `[0, 1]`. When `0`, no smoothing occurs. When &gt; `0`, we compute the loss between the predicted labels and a smoothed version of the true labels, where the smoothing squeezes the labels towards `0.5`. Larger values of `label_smoothing` correspond to heavier smoothing.

**`CategoricalCrossentropy`**

Computes the crossentropy loss between the labels and predictions.

Use this crossentropy loss function when there are two or more label classes. We expect labels to be provided in a `one_hot` representation. If you want to provide labels as integers, please use `SparseCategoricalCrossentropy` loss. There should be `num_classes` floating point values per feature, i.e., the shape of both `y_pred` and `y_true` are `[batch_size, num_classes]`.

`Args` — default, we assume that `y_pred` encodes a probability distribution.

`label_smoothing` — Float in [0, 1]. When &gt; 0, label values are smoothed, meaning the confidence on label values are relaxed. For example, if `0.1`, use `0.1 / num_classes` for non-target labels and `0.9 + 0.1 / num_classes` for target labels.

**`CategoricalFocalCrossentropy`**

Computes the alpha balanced focal crossentropy loss.

Use this crossentropy loss function when there are two or more label classes and if you want to handle class imbalance without using `class_weights`. We expect labels to be provided in a `one_hot` representation.

where `p_t` is defined as follows: `p_t = output if y_true == 1, else 1 - output`

`(1 - p_t) gamma` is the `modulating_factor`, where `gamma` is a focusing parameter. When `gamma` = 0, there is no focal effect on the cross entropy. `gamma` reduces the importance given to simple examples in a smooth manner.

The authors use alpha-balanced variant of focal loss (FL) in the paper: `FL(p_t) = -alpha * (1 - p_t) gamma * log(p_t)`

where `alpha` is the weight factor for the classes. If `alpha` = 1, the loss won't be able to handle class imbalance properly as all classes will have the same weight. This can be a constant or a list of constants. If alpha is a list, it must have the same length as the number of classes.

The formula above can be generalized to: `FL(p_t) = alpha * (1 - p_t) gamma * CrossEntropy(y_true, y_pred)`

where minus comes from `CrossEntropy(y_true, y_pred)` (CE).

Extending this to multi-class case is straightforward: `FL(p_t) = alpha * (1 - p_t) gamma * CategoricalCE(y_true, y_pred)`

`Args` — mentioned in the reference. It can be a list of floats or a scalar. In the multi-class case, alpha may be set by inverse class frequency by using `compute_class_weight` from `sklearn.utils`.

`gamma` — A focusing parameter, default is `2.0` as mentioned in the reference. It helps to gradually reduce the importance given to simple (easy) examples in a smooth manner.

`from_logits` — Whether `output` is expected to be a logits tensor. By default, we consider that `output` encodes a probability distribution.

**`SparseCategoricalFocalCrossentropy`**

Computes the sparse categorical focal crossentropy loss.

Use this crossentropy loss function when there are two or more label classes and labels are provided as integers. If you want to provide labels using a `one-hot` representation, please use `CategoricalFocalCrossentropy` loss.

where `p_t` is the predicted probability of the true class, `gamma` is the focusing parameter, and `alpha_t` is the weight for the true class. When `gamma=0`, there is no focal effect on the crossentropy loss.

`Args` — It can be a list of floats or a scalar. If a list is provided, it must have the same length as the number of classes.

`gamma` — A focusing parameter. Defaults to `2.0`. It gradually reduces the importance given to easy examples.

`from_logits` — Whether `y_pred` is expected to be a logits tensor. By default, `y_pred` is expected to encode a probability distribution.

`ignore_class` — Optional integer. The ID of a class to be ignored during loss computation. This is useful, for example, in segmentation problems featuring a "void" class (commonly -1 or 255). By default (`ignore_class=None`), all classes are considered.

`dtype` — The dtype of the loss's computations. Defaults to `None`, which means using `keras.config.floatx()`. `keras.config.floatx()` is a `"float32"` unless set to a different value (via `keras.config.set_floatx()`). If a `keras.DTypePolicy` is provided, then the `compute_dtype` will be utilized.

**`SparseCategoricalCrossentropy`**

Use this crossentropy loss function when there are two or more label classes. We expect labels to be provided as integers. If you want to provide labels using `one-hot` representation, please use `CategoricalCrossentropy` loss. There should be `# classes` floating point values per feature for `y_pred` and a single floating point value per feature for `y_true`.

`ignore_class` — Optional integer. The ID of a class to be ignored during loss computation. This is useful, for example, in segmentation problems featuring a "void" class (commonly -1 or 255) in segmentation maps. By default (`ignore_class=None`), all classes are considered.

`label_smoothing` — Float in [0, 1]. When &gt; 0, label values are smoothed, meaning the confidence on label values are relaxed. For example, if `0.1`, use `0.1 / num_classes` for non-target labels and `0.9 + 0.1 / num_classes` for target labels. Defaults to `0.0`.

**`CTC`**

CTC (Connectionist Temporal Classification) loss.

**`Dice`**

Computes the Dice loss value between `y_true` and `y_pred`.

`axis` — Tuple for which dimensions the loss is calculated. Defaults to `None`.

**`Tversky`**

Computes the Tversky loss value between `y_true` and `y_pred`.

This loss function is weighted by the alpha and beta coefficients that penalize false positives and false negatives.

With `alpha=0.5` and `beta=0.5`, the loss value becomes equivalent to Dice Loss.

`beta` — The coefficient controlling incidence of false negatives. Defaults to `0.5`.

**`Circle`**

Computes Circle Loss between integer labels and L2-normalized embeddings.

This is a metric learning loss designed to minimize within-class distance and maximize between-class distance in a flexible manner by dynamically adjusting the penalty strength based on optimization status of each similarity score.

To use Circle Loss effectively, the model should output embeddings without an activation function (such as a `Dense` layer with `activation=None`) followed by UnitNormalization layer to ensure unit-norm embeddings.

`Args` — similarity score. Defaults to `80`.

`margin` — The relaxation factor, below this distance, negatives are up weighted and positives are down weighted. Similarly, above this distance negatives are down weighted and positive are up weighted. Defaults to `0.4`.

`remove_diagonal` — Boolean, whether to remove self-similarities from the positive mask. Defaults to `True`.

**`CategoricalGeneralizedCrossEntropy`**

Computes the Generalized Cross Entropy loss between `y_true` & `y_pred`.

Generalized Cross Entropy (GCE) is a noise-robust loss function that provides better robustness against noisy labels than standard cross entropy. It generalizes both cross entropy and mean absolute error through the parameter q, where values closer to 1 make the loss more robust to noisy labels.

where `p` is the predicted probability for the true class and `q` is the noise parameter.

`Args` — Controls the behavior of the loss: - As `q` approaches 0: Behaves more like cross entropy - As `q` approaches 1: Behaves more like mean absolute error Defaults to `0.5`

**`convert_binary_labels_to_hinge`**

Converts binary labels into -1/1 for hinge loss/metric calculation.

**`mean_squared_error`**

Computes the mean squared error between labels and predictions.

**`mean_absolute_error`**

Computes the mean absolute error between labels and predictions.

**`mean_absolute_percentage_error`**

Division by zero is prevented by dividing by `maximum(y_true, epsilon)` where `epsilon = keras.config.epsilon()` (default to `1e-7`).

**`mean_squared_logarithmic_error`**

Note that `y_pred` and `y_true` cannot be less or equal to 0. Negative values and 0 values will be replaced with `keras.config.epsilon()` (default to `1e-7`).

**`cosine_similarity`**

Computes the cosine similarity between labels and predictions.

`y_true` — Tensor of true targets.

`y_pred` — Tensor of predicted targets.

`axis` — Axis along which to determine similarity. Defaults to `-1`.

**`huber`**

Computes Huber loss value.

**`log_cosh`**

Logarithm of the hyperbolic cosine of the prediction error.

Note that `log(cosh(x))` is approximately equal to `(x 2) / 2` for small `x` and to `abs(x) - log(2)` for large `x`. This means that 'logcosh' works mostly like the mean squared error, but will not be so strongly affected by the occasional wildly incorrect prediction.

**`poisson`**

Computes the Poisson loss between y_true and y_pred.

**`categorical_crossentropy`**

Computes the categorical crossentropy loss.

`y_true` — Tensor of one-hot true targets.

`from_logits` — Whether `y_pred` is expected to be a logits tensor. By default, we assume that `y_pred` encodes a probability distribution.

`label_smoothing` — Float in [0, 1]. If &gt; `0` then smooth the labels. For example, if `0.1`, use `0.1 / num_classes` for non-target labels and `0.9 + 0.1 / num_classes` for target labels.

`axis` — Defaults to `-1`. The dimension along which the entropy is computed.

**`categorical_focal_crossentropy`**

Computes the categorical focal crossentropy loss.

`alpha` — A weight balancing factor for all classes, default is `0.25` as mentioned in the reference. It can be a list of floats or a scalar. In the multi-class case, alpha may be set by inverse class frequency by using `compute_class_weight` from `sklearn.utils`.

`gamma` — A focusing parameter, default is `2.0` as mentioned in the reference. It helps to gradually reduce the importance given to simple examples in a smooth manner. When `gamma` = 0, there is no focal effect on the categorical crossentropy.

**`sparse_categorical_focal_crossentropy`**

`y_true` — Tensor of integer true targets.

`alpha` — A weight balancing factor for all classes. Defaults to `0.25`. It can be a list of floats or a scalar. If a list is provided, it must have the same length as the number of classes.

`gamma` — A focusing parameter. Defaults to `2.0`. It gradually reduces the importance given to easy examples. When `gamma=0`, there is no focal effect on the crossentropy loss.

`Returns` — An out-of-range, non-ignored label produces a `NaN` loss value. An `alpha` vector with a statically known wrong length raises `ValueError`; if its length or the class dimension is only known at runtime, a mismatch produces `NaN` loss values. This prevents backend-dependent index selection in compiled and symbolic execution, where Keras does not have a portable runtime assertion primitive.

**`sparse_categorical_crossentropy`**

Computes the sparse categorical crossentropy loss.

`label_smoothing` — Float in [0, 1]. If &gt; `0` then smooth the labels. For example, if `0.1`, use `0.1 / num_classes` for non-target labels and `0.9 + 0.1 / num_classes` for target labels. Defaults to `0.0`.

**`binary_crossentropy`**

Computes the binary crossentropy loss.

`label_smoothing` — Float in `[0, 1]`. If &gt; `0` then smooth the labels by squeezing them towards 0.5, that is, using `1. - 0.5 * label_smoothing` for the target class and `0.5 * label_smoothing` for the non-target class.

`axis` — The axis along which the mean is computed. Defaults to `-1`.

**`binary_focal_crossentropy`**

Computes the binary focal crossentropy loss.

`focal_factor = (1 - output) gamma` for class 1 `focal_factor = output gamma` for class 0 where `gamma` is a focusing parameter. When `gamma` = 0, there is no focal effect on the binary crossentropy loss.

`apply_class_balancing` — A bool, whether to apply weight balancing on the binary classes 0 and 1.

`alpha` — A weight balancing factor for class 1, default is `0.25` as mentioned in the reference. The weight for class 0 is `1.0 - alpha`.

`gamma` — A focusing parameter, default is `2.0` as mentioned in the reference.

**`ctc`**

`Args` — the true labels in integer format. `0` always represents the blank/mask index and should not be used for classes.

`y_pred` — A tensor of shape `(batch_size, max_length, num_classes)` containing logits (the output of your model). They should *not* be normalized via softmax.

**`dice`**

`axis` — tuple for which dimensions the loss is calculated

**`tversky`**

`alpha` — coefficient controlling incidence of false positives.

`beta` — coefficient controlling incidence of false negatives.

**`circle`**

Computes the Circle loss.

It is designed to minimize within-class distances and maximize between-class distances in L2 normalized embedding space.

`y_true` — Tensor with ground truth labels in integer format.

`y_pred` — Tensor with predicted L2 normalized embeddings.

`ref_labels` — Optional integer tensor with labels for reference embeddings. If `None`, defaults to `y_true`.

`ref_embeddings` — Optional tensor with L2 normalized reference embeddings. If `None`, defaults to `y_pred`.

`remove_diagonal` — Boolean, whether to remove self-similarities from positive mask. Defaults to `True`.

`gamma` — Float, scaling factor for the loss. Defaults to `80`.

`margin` — Float, relaxation factor for the loss. Defaults to `0.4`.

**`categorical_generalized_cross_entropy`**

Computes the Generalized Cross Entropy loss.

`y_pred` — The predicted class probabilities, with shape `[batch_size, num_classes]`.

`q` — Float in range `(0, 1)`. It is the noise parameter. Controls the behavior of the loss: - As `q` approaches 0: Behaves more like cross entropy - As `q` approaches 1: Behaves more like mean absolute error

## Saving API

[Source · keras 3.16.0](https://pypi.org/project/keras/3.16.0/)

Module file · `keras/src/saving/saving_api.py`

**`save_model`**

`model` — Keras model instance to be saved.

`filepath` — `str` or `pathlib.Path` object. Path where to save the model.

**`load_model`**

Loads a model saved via `model.save()` or from an Orbax checkpoint.

`Args` — saved model file or Orbax checkpoint directory, or a file-like object (e.g. `io.BytesIO`) from which to load the `.keras` model.

`custom_objects` — Optional dictionary mapping names (strings) to custom classes or functions to be considered during deserialization.

`compile` — Boolean, whether to compile the model after loading.

`safe_mode` — Boolean, whether to disallow unsafe `lambda` deserialization. When `safe_mode=False`, loading an object has the potential to trigger arbitrary code execution. This argument is only applicable to the Keras v3 model format. Defaults to `True`.

`Returns` — and the argument `compile=True` is set, then the returned model will be compiled. Otherwise, the model will be left uncompiled.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- keras 3.16.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
