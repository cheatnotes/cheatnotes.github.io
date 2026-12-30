# PyTorch Cheat Sheet

Train a binary classifier with logits, check accuracy and restore a saved state dictionary on CPU.

Predict whether a point lies above the line x + y = 0. A single linear layer is sufficient. Keep the batch dimension even when predicting one point. A CPU build of PyTorch is enough.

## PyTorch commands

Use a CPU wheel unless a compatible accelerator is available. The tested CPU build uses PyTorch 2.8. Select the official wheel for your hardware when installing.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://docs.pytorch.org/docs/stable/index.html) · 30 commands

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
python -m pip show torch
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import torch; print("Import OK")'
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

**Change** · Check syntax before running the batches.py example. This does not execute application logic.

```bash
python -m py_compile batches.py
```

**Change** · Check tensor shapes and labels. Batch shapes are (2, 2) and (1, 2).

```bash
python batches.py
```

**Change** · Check syntax before running the fit.py example. This does not execute application logic.

```bash
python -m py_compile fit.py
```

**Change** · Fit a one-weight regressor. The learned weight rounds to 3.0.

```bash
python fit.py
```

**Change** · Check syntax before running the weights.py example. This does not execute application logic.

```bash
python -m py_compile weights.py
```

**Change** · Reload weights for inference. The original and restored predictions match.

```bash
python weights.py
```

### Runtime and tensor operations

**Check** · Test whether CUDA is available in this process.

```bash
python -c 'import torch; print(torch.cuda.is_available())'
```

**Check** · Check how many GPU devices are visible before launching workers.

```bash
python -c 'import torch; print(torch.cuda.device_count())'
```

**Check** · Find the CPU thread budget used for tensor operations.

```bash
python -c 'import torch; print(torch.get_num_threads())'
```

**Check** · Review build flags and math libraries when comparing throughput.

```bash
python -c 'import torch; print(torch.__config__.show())'
```

**Check** · Inspect how adjacent tensor elements map to storage.

```bash
python -c 'import torch; print(torch.arange(6).reshape(2,3).stride())'
```

**Check** · Generate a reproducible local shuffle without changing the global generator.

```bash
python -c 'import torch; print(torch.randperm(5, generator=torch.Generator().manual_seed(9)))'
```

**Check** · Normalize along the class dimension.

```bash
python -c 'import torch; print(torch.softmax(torch.tensor([0.,2.]), dim=0))'
```

**Check** · Read the largest two scores and their original indices.

```bash
python -c 'import torch; print(torch.topk(torch.tensor([.1,.7,.2]), 2))'
```

**Check** · Confirm automatic differentiation returns six.

```bash
python -c 'import torch; x=torch.tensor(3.,requires_grad=True); (x*x).backward(); print(x.grad)'
```

**Check** · Inspect the parameter names expected in a checkpoint.

```bash
python -c 'import torch; print(torch.nn.Linear(4,2).state_dict().keys())'
```

### Training and diagnostics

**Change** · Compare single-thread CPU behavior on the included training script.

```bash
OMP_NUM_THREADS=1 python fit.py
```

**Change** · Exercise the launcher with one local process. The example does not synchronize multiple workers.

```bash
torchrun --standalone --nproc-per-node=1 fit.py
```

**Check** · Collect runtime and driver details. Redact machine information before sharing.

```bash
python -m torch.utils.collect_env
```

**Change** · Profile a trusted script with both Python and PyTorch profilers. It runs the program multiple times.

```bash
python -m torch.utils.bottleneck fit.py
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install torch==2.8.0
```

### 1. Check tensor shapes and labels

TensorDataset keeps each feature row paired with its target. DataLoader adds a batch dimension. Keep shuffling disabled here so the final smaller batch is predictable.

Save as batches.py and run python batches.py.

```python
import torch
from torch.utils.data import TensorDataset, DataLoader

x = torch.arange(6).reshape(3, 2).float()
y = torch.tensor([0, 1, 1])
loader = DataLoader(TensorDataset(x, y), batch_size=2)
for features, labels in loader:
    assert len(features) == len(labels)
    print(tuple(features.shape), labels.tolist())
```

> **Expected result** · Batch shapes are (2, 2) and (1, 2).

### 2. Fit a one-weight regressor

Zero the gradients on each iteration because backward accumulates them. Starting from zero makes the example deterministic. The mean squared error should approach zero.

Save as fit.py and run python fit.py.

```python
import torch

model = torch.nn.Linear(1, 1, bias=False)
torch.nn.init.zeros_(model.weight)
x = torch.tensor([[1.], [2.]])
opt = torch.optim.SGD(model.parameters(), lr=0.1)
for _ in range(25):
    opt.zero_grad()
    loss = ((model(x) - 3 * x) ** 2).mean()
    loss.backward()
    opt.step()
assert abs(model.weight.item() - 3) < 1e-4
print(round(model.weight.item(), 3))
```

> **Expected result** · The learned weight rounds to 3.0.

### 3. Reload weights for inference

Save parameters to memory and load them into the same architecture on CPU. Evaluation mode controls layer behavior while inference mode disables gradient bookkeeping.

Save as weights.py and run python weights.py.

```python
import io
import torch

m = torch.nn.Linear(2, 1).eval()
buf = io.BytesIO()
torch.save(m.state_dict(), buf)
buf.seek(0)
copy = torch.nn.Linear(2, 1)
copy.load_state_dict(torch.load(buf, map_location="cpu", weights_only=True))
copy.eval()
with torch.inference_mode():
    x = torch.ones(1, 2)
    torch.testing.assert_close(m(x), copy(x))
print("Weights verified")
```

> **Expected result** · The original and restored predictions match.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `nn.Linear` | Affine layer |
| `BCEWithLogitsLoss` | Binary loss on raw scores |
| `zero_grad` | Clear accumulated gradients |
| `backward` | Compute parameter gradients |
| `inference_mode` | Skip gradient bookkeeping |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
torch==2.8.0
```

## Worked example

### `train.py`

```python
import torch
from torch import nn

torch.manual_seed(7)
x = torch.tensor([[-2., -1.], [-1., 0.], [1., 0.], [2., 1.]])
y = torch.tensor([[0.], [0.], [1.], [1.]])
model = nn.Linear(2, 1)
loss_fn = nn.BCEWithLogitsLoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.2)

for epoch in range(120):
    optimizer.zero_grad(set_to_none=True)
    logits = model(x)
    loss = loss_fn(logits, y)
    loss.backward()
    optimizer.step()
    if epoch % 40 == 0:
        print(epoch, round(loss.item(), 4))

model.eval()
with torch.inference_mode():
    predicted = (model(x) >= 0).float()
    print("Training accuracy", (predicted == y).float().mean().item())
torch.save(model.state_dict(), "linear.pt")
```

```bash
python train.py
```

Expect training accuracy 1.0. A zero logit corresponds to probability 0.5. The loss already combines sigmoid and binary cross entropy, so applying sigmoid before the loss distorts training.

## Verify the result

### `check.py`

```python
import torch

model = torch.nn.Linear(2, 1)
state = torch.load("linear.pt", map_location="cpu", weights_only=True)
model.load_state_dict(state)
model.eval()
with torch.inference_mode():
    p = model(torch.tensor([[-3., 0.], [3., 0.]])).sigmoid()
    print(p.flatten().tolist())
    assert p[0].item() < 0.5 < p[1].item()
```

```bash
python check.py
```

Run training first. The checkpoint contains parameters, so the new layer must match the saved architecture. The second point should have the higher probability.

## Practice exercise

Evaluate the model on [0, 3] and [0, −3]. The training set contains little independent variation in the second coordinate. Add pairs close to the boundary to improve coverage.

## Troubleshooting

**Size mismatch** — The label tensor and logits must both have shape (4, 1). Use unsqueeze on a one-dimensional label vector.

**Loss jumps between steps** — Check that gradients are cleared before backward and try a smaller learning rate.

## Official documentation

[PyTorch reference](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html)


## Practice lab

### A restored model disagrees with training

Save a fixed input and its raw logits before writing the state dictionary. Rebuild the same layer shapes and call eval before comparing results. Inspect device, dtype and feature order. Compare logits before applying any probability threshold.

## PyTorch reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Saving loading models · Nn tutorial · Data loading tutorial

### Saving loading models

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/saving_loading_models.py)

#### Saving and Loading Models

This document provides solutions to a variety of use cases regarding the saving and loading of PyTorch models. Feel free to read the whole document, or just skip to the code you need for a desired use case.

torch.save: Saves a serialized object to disk. This function uses Python’s pickle utility for serialization. Models, tensors, and dictionaries of all kinds of objects can be saved using this function.

torch.load: Uses pickle\ ’s unpickling facilities to deserialize pickled object files to memory. This function also facilitates the device to load the data into (see Saving & Loading Model Across Devices).

torch.nn.Module.load_state_dict: Loads a model’s parameter dictionary using a deserialized *state_dict*.

Saving & Loading Model for Inference

Saving & Loading a General Checkpoint

Saving Multiple Models in One File

Warmstarting Model Using Parameters from a Different Model

Saving & Loading Model Across Devices

```python

```

In PyTorch, the learnable parameters (i.e. weights and biases) of an `torch.nn.Module` model are contained in the model’s *parameters* (accessed with `model.parameters()`). A *state_dict* is simply a Python dictionary object that maps each layer to its parameter tensor. Note that only layers with learnable parameters (convolutional layers, linear layers, etc.) and registered buffers (batchnorm's running_mean) have entries in the model’s *state_dict*. Optimizer objects (`torch.optim`) also have a *state_dict*, which contains information about the optimizer's state, as well as the hyperparameters used.

Because *state_dict* objects are Python dictionaries, they can be easily saved, updated, altered, and restored, adding a great deal of modularity to PyTorch models and optimizers.

#### Example

Let’s take a look at the *state_dict* from the simple model used in the Training a classifier tutorial.

```sh
Model's state_dict:
conv1.weight     torch.Size([6, 3, 5, 5])
conv1.bias   torch.Size([6])
conv2.weight     torch.Size([16, 6, 5, 5])
conv2.bias   torch.Size([16])
fc1.weight   torch.Size([120, 400])
fc1.bias     torch.Size([120])
fc2.weight   torch.Size([84, 120])
fc2.bias     torch.Size([84])
fc3.weight   torch.Size([10, 84])
fc3.bias     torch.Size([10])

Optimizer's state_dict:
state    {}
param_groups     [{'lr': 0.001, 'momentum': 0.9, 'dampening': 0, 'weight_decay': 0, 'nesterov': False, 'params': [4675713712, 4675713784, 4675714000, 4675714072, 4675714216, 4675714288, 4675714432, 4675714504, 4675714648, 4675714720]}]
```

#### Save/Load state_dict (Recommended)

When saving a model for inference, it is only necessary to save the trained model’s learned parameters. Saving the model’s *state_dict* with the `torch.save()` function will give you the most flexibility for restoring the model later, which is why it is the recommended method for saving models.

A common PyTorch convention is to save models using either a `.pt` or `.pth` file extension.

Remember that you must call `model.eval()` to set dropout and batch normalization layers to evaluation mode before running inference. Failing to do this will yield inconsistent inference results.

Notice that the `load_state_dict()` function takes a dictionary object, NOT a path to a saved object. This means that you must deserialize the saved *state_dict* before you pass it to the `load_state_dict()` function. For example, you CANNOT load using `model.load_state_dict(PATH)`.

#### Save/Load Entire Model

This save/load process uses the most intuitive syntax and involves the least amount of code. Saving a model in this way will save the entire module using Python’s pickle module. The disadvantage of this approach is that the serialized data is bound to the specific classes and the exact directory structure used when the model is saved. The reason for this is because pickle does not save the model class itself. Rather, it saves a path to the file containing the class, which is used during load time. Because of this, your code can break in various ways when used in other projects or after refactors.

Saving an Exported Program

#### Load

When saving a general checkpoint, to be used for either inference or resuming training, you must save more than just the model’s *state_dict*. It is important to also save the optimizer's *state_dict*, as this contains buffers and parameters that are updated as the model trains. Other items that you may want to save are the epoch you left off on, the latest recorded training loss, external `torch.nn.Embedding` layers, etc. As a result, such a checkpoint is often 23 times larger than the model alone.

To save multiple components, organize them in a dictionary and use `torch.save()` to serialize the dictionary. A common PyTorch convention is to save these checkpoints using the `.tar` file extension.

To load the items, first initialize the model and optimizer, then load the dictionary locally using `torch.load()`. From here, you can easily access the saved items by simply querying the dictionary as you would expect.

Remember that you must call `model.eval()` to set dropout and batch normalization layers to evaluation mode before running inference. Failing to do this will yield inconsistent inference results. If you wish to resuming training, call `model.train()` to ensure these layers are in training mode.

When saving a model comprised of multiple `torch.nn.Modules`, such as a GAN, a sequence-to-sequence model, or an ensemble of models, you follow the same approach as when you are saving a general checkpoint. In other words, save a dictionary of each model’s *state_dict* and corresponding optimizer. As mentioned before, you can save any other items that may aid you in resuming training by simply appending them to the dictionary.

A common PyTorch convention is to save these checkpoints using the `.tar` file extension.

To load the models, first initialize the models and optimizers, then load the dictionary locally using `torch.load()`. From here, you can easily access the saved items by simply querying the dictionary as you would expect.

### Nn tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/nn_tutorial.py)

Authors: Jeremy Howard, fast.ai. Thanks to Rachel Thomas and Francisco Ingham.

PyTorch provides the elegantly designed modules and classes torch.nn, torch.optim, Dataset, and DataLoader to help you create and train neural networks. In order to fully utilize their power and customize them for your problem, you need to really understand exactly what they're doing. To develop this understanding, we will first train basic neural net on the MNIST data set without using any features from these models; we will initially only use the most basic PyTorch tensor functionality. Then, we will incrementally add one feature from `torch.nn`, `torch.optim`, `Dataset`, or `DataLoader` at a time, showing exactly what each piece does, and how it works to make the code either more concise, or more flexible.

#### MNIST data setup

We will use the classic MNIST dataset, which consists of black-and-white images of hand-drawn digits (between 0 and 9).

We will use pathlib for dealing with paths (part of the Python 3 standard library), and will download the dataset using requests. We will only import modules when we use them, so you can see exactly what's being used at each point.

```python
from pathlib import Path
import requests

DATA_PATH = Path("data")
PATH = DATA_PATH / "mnist"

PATH.mkdir(parents=True, exist_ok=True)

URL = "https://github.com/pytorch/tutorials/raw/main/_static/"
FILENAME = "mnist.pkl.gz"

if not (PATH / FILENAME).exists():
        content = requests.get(URL + FILENAME).content
        (PATH / FILENAME).open("wb").write(content)
```

`pyplot.show()` only if not on Colab

```python
try:
    import google.colab
except ImportError:
    pyplot.show()
print(x_train.shape)
```

#### Neural net from scratch (without torch.nn)

Let's first create a model using nothing but PyTorch tensor operations. We're assuming you're already familiar with the basics of neural networks. (If you're not, you can learn them at course.fast.ai).

PyTorch provides methods to create random or zero-filled tensors, which we will use to create our weights and bias for a simple linear model. These are just regular tensors, with one very special addition: we tell PyTorch that they require a gradient. This causes PyTorch to record all of the operations done on the tensor, so that it can calculate the gradient during back-propagation *automatically*!

For the weights, we set `requires_grad` after the initialization, since we don't want that step included in the gradient. (Note that a trailing `_` in PyTorch signifies that the operation is performed in-place.)

```python
import math

weights = torch.randn(784, 10) / math.sqrt(784)
weights.requires_grad_()
bias = torch.zeros(10, requires_grad=True)
```

Let's implement negative log-likelihood to use as the loss function (again, we can just use standard Python):

```python
def nll(input, target):
    return -input[range(target.shape[0]), target].mean()

loss_func = nll
```

select a mini-batch of data (of size `bs`)

use the model to make predictions

`loss.backward()` updates the gradients of the model, in this case, `weights` and `bias`.

We now use these gradients to update the weights and bias. We do this within the `torch.no_grad()` context manager, because we do not want these actions to be recorded for our next calculation of the gradient. You can

We then set the gradients to zero, so that we are ready for the next loop. Otherwise, our gradients would record a running tally of all the operations that had happened (i.e. `loss.backward()` *adds* the gradients to whatever is already stored, rather than replacing them).

```python
from IPython.core.debugger import set_trace

lr = 0.5  # learning rate
epochs = 2  # how many epochs to train for

for epoch in range(epochs):
    for i in range((n - 1) // bs + 1):
        #         set_trace()
        start_i = i * bs
        end_i = start_i + bs
        xb = x_train[start_i:end_i]
        yb = y_train[start_i:end_i]
        pred = model(xb)
        loss = loss_func(pred, yb)

        loss.backward()
        with torch.no_grad():
            weights -= weights.grad * lr
            bias -= bias.grad * lr
            weights.grad.zero_()
            bias.grad.zero_()
```

Let's check the loss and accuracy and compare those to what we got earlier. We expect that the loss will have decreased and accuracy to have increased, and they have.

```python
print(loss_func(model(xb), yb), accuracy(model(xb), yb))
```

#### Using torch.nn.functional

We will now refactor our code, so that it does the same thing as before, only we'll start taking advantage of PyTorch's `nn` classes to make it more concise and flexible. At each step from here, we should be making our code one or more of: shorter, more understandable, and/or more flexible.

The first and easiest step is to make our code shorter by replacing our hand-written activation and loss functions with those from `torch.nn.functional` (which is generally imported into the namespace `F` by convention). This module contains all the functions in the `torch.nn` library (whereas other parts of the library contain classes). As well as a wide range of loss and activation functions, you'll also find here some convenient functions for creating neural nets, such as pooling functions. (There are also functions for doing convolutions, linear layers, etc, but as we'll see, these are usually better handled using other parts of the library.)

If you're using negative log likelihood loss and log softmax activation, then Pytorch provides a single function `F.cross_entropy` that combines the two. So we can even remove the activation function from our model.

```python
import torch.nn.functional as F

loss_func = F.cross_entropy

def model(xb):
    return xb @ weights + bias
```

#### Refactor using nn.Module

Next up, we'll use `nn.Module` and `nn.Parameter`, for a clearer and more concise training loop. We subclass `nn.Module` (which itself is a class and able to keep track of state). In this case, we want to create a class that holds our weights, bias, and method for the forward step. `nn.Module` has a number of attributes and methods (such as `.parameters()` and `.zero_grad()`) which we will be using.

```python
from torch import nn

class Mnist_Logistic(nn.Module):
    def __init__(self):
        super().__init__()
        self.weights = nn.Parameter(torch.randn(784, 10) / math.sqrt(784))
        self.bias = nn.Parameter(torch.zeros(10))

    def forward(self, xb):
        return xb @ self.weights + self.bias
```

We'll wrap our little training loop in a `fit` function so we can run it again later.

#### Refactor using nn.Linear

We continue to refactor our code. Instead of manually defining and initializing `self.weights` and `self.bias`, and calculating `xb @ self.weights + self.bias`, we will instead use the Pytorch class nn.Linear for a linear layer, which does all that for us. Pytorch has many types of predefined layers that can greatly simplify our code, and often makes it faster too.

### Data loading tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/data_loading_tutorial.py)

#### Writing Custom Datasets, DataLoaders and Transforms

A lot of effort in solving any machine learning problem goes into preparing the data. PyTorch provides many tools to make data loading easy and hopefully, to make your code more readable. In this tutorial, we will see how to load and preprocess/augment data from a non trivial dataset.

`scikit-image`: For image io and transforms

`pandas`: For easier csv parsing

```python
import os
import torch
import pandas as pd
from skimage import io, transform
import numpy as np
import matplotlib.pyplot as plt
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms, utils
```

Over all, 68 different landmark points are annotated for each face.

Show image with landmarks

```python
    plt.imshow(image)
    plt.scatter(landmarks[:, 0], landmarks[:, 1], s=10, marker='.', c='r')
    plt.pause(0.001)  # pause a bit so that plots are updated

plt.figure()
show_landmarks(io.imread(os.path.join('data/faces/', img_name)),
               landmarks)
plt.show()
```

#### Dataset class

`len` so that `len(dataset)` returns the size of the dataset.

`getitem` to support the indexing such that `dataset[i]` can be used to get i\ th sample.

Let's create a dataset class for our face landmarks dataset. We will read the csv in `init` but leave the reading of images to `getitem`. This is memory efficient because all the images are not stored in the memory at once but read as required.

Sample of our dataset will be a dict `{'image': image, 'landmarks': landmarks}`. Our dataset will take an optional argument `transform` so that any required processing can be applied on the sample. We will see the usefulness of `transform` in the next section.

```python
class FaceLandmarksDataset(Dataset):
```

Arguments: csv_file (string): Path to the csv file with annotations. root_dir (string): Directory with all the images. transform (callable, optional): Optional transform to be applied on a sample.

```python
        self.landmarks_frame = pd.read_csv(csv_file)
        self.root_dir = root_dir
        self.transform = transform

    def __len__(self):
        return len(self.landmarks_frame)

    def __getitem__(self, idx):
        if torch.is_tensor(idx):
            idx = idx.tolist()

        img_name = os.path.join(self.root_dir,
                                self.landmarks_frame.iloc[idx, 0])
        image = io.imread(img_name)
        landmarks = self.landmarks_frame.iloc[idx, 1:]
        landmarks = np.array([landmarks], dtype=float).reshape(-1, 2)
        sample = {'image': image, 'landmarks': landmarks}

        if self.transform:
            sample = self.transform(sample)

        return sample
```

#### Transforms

`Rescale`: to scale the image

`RandomCrop`: to crop from image randomly. This is data augmentation.

`ToTensor`: to convert the numpy images to torch images (we need to swap axes).

We will write them as callable classes instead of simple functions so that parameters of the transform need not be passed every time it's called. For this, we just need to implement `call` method and if required, `init` method. We can then use a transform like this:

```python
tsfm = Transform(params)
transformed_sample = tsfm(sample)
```

Observe below how these transforms had to be applied both on the image and landmarks.

```python
class Rescale(object):
```

Rescale the image in a sample to a given size.

Args: output_size (tuple or int): Desired output size. If tuple, output is matched to output_size. If int, smaller of image edges is matched to output_size keeping aspect ratio the same.

Crop randomly the image in a sample.

Args: output_size (tuple or int): Desired output size. If int, square crop is made.

Convert ndarrays in sample to Tensors.

```python
    def __call__(self, sample):
        image, landmarks = sample['image'], sample['landmarks']

        # swap color axis because
        # numpy image: H x W x C
        # torch image: C x H x W
        image = image.transpose((2, 0, 1))
        return {'image': torch.from_numpy(image),
                'landmarks': torch.from_numpy(landmarks)}
```

Apply each of the above transforms on sample.

```python
fig = plt.figure()
sample = face_dataset[65]
for i, tsfrm in enumerate([scale, crop, composed]):
    transformed_sample = tsfrm(sample)

    ax = plt.subplot(1, 3, i + 1)
    plt.tight_layout()
    ax.set_title(type(tsfrm).__name__)
    show_landmarks(**transformed_sample)

plt.show()
```

#### Iterating through the dataset

An image is read from the file on the fly

Transforms are applied on the read image

Since one of the transforms is random, data is augmented on sampling

We can iterate over the created dataset with a `for i in range` loop as before.

Load the data in parallel using `multiprocessing` workers.

`torch.utils.data.DataLoader` is an iterator which provides all these features. Parameters used below should be clear. One parameter of interest is `collate_fn`. You can specify how exactly the samples need to be batched using `collate_fn`. However, default collate should work fine for most use cases.

Helper function to show a batch

Show image with landmarks for a batch of samples.

if you are using Windows, uncomment the next line and indent the for loop. you might need to go back and change `num_workers` to 0.

For an example with training code, please see transfer_learning_tutorial.

## Transfer learning tutorial · Neural networks tutorial · Tensor tutorial

### Transfer learning tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/transfer_learning_tutorial.py)

#### Transfer Learning for Computer Vision Tutorial

In practice, very few people train an entire Convolutional Network from scratch (with random initialization), because it is relatively rare to have a dataset of sufficient size. Instead, it is common to pretrain a ConvNet on a very large dataset (e.g. ImageNet, which contains 1.2 million images with 1000 categories), and then use the ConvNet either as an initialization or a fixed feature extractor for the task of interest.

Finetuning the ConvNet: Instead of random initialization, we initialize the network with a pretrained network, like the one that is trained on imagenet 1000 dataset. Rest of the training looks as usual.

ConvNet as fixed feature extractor: Here, we will freeze the weights for all of the network except that of the final fully connected layer. This last fully connected layer is replaced with a new one with random weights and only this layer is trained.

#### Load Data

We will use torchvision and torch.utils.data packages for loading the data.

The problem we're going to solve today is to train a model to classify ants and bees. We have about 120 training images each for ants and bees. There are 75 validation images for each class. Usually, this is a very small dataset to generalize upon, if trained from scratch. Since we are using transfer learning, we should be able to generalize reasonably well.

This dataset is a very small subset of imagenet.

Download the data from here and extract it to the current directory.

Data augmentation and normalization for training Just normalization for validation

We want to be able to train our model on an accelerator such as CUDA, MPS, MTIA, or XPU. If the current accelerator is available, we will use it. Otherwise, we use the CPU.

#### Visualize a few images

Let's visualize a few training images so as to understand the data augmentations.

```python
def imshow(inp, title=None):
```

Display image for Tensor.

```python
    inp = inp.numpy().transpose((1, 2, 0))
    mean = np.array([0.485, 0.456, 0.406])
    std = np.array([0.229, 0.224, 0.225])
    inp = std * inp + mean
    inp = np.clip(inp, 0, 1)
    plt.imshow(inp)
    if title is not None:
        plt.title(title)
    plt.pause(0.001)  # pause a bit so that plots are updated
```

Get a batch of training data

```python
inputs, classes = next(iter(dataloaders['train']))
```

Make a grid from batch

```python
out = torchvision.utils.make_grid(inputs)

imshow(out, title=[class_names[x] for x in classes])
```

#### Training the model

Scheduling the learning rate

Saving the best model

In the following, parameter `scheduler` is an LR scheduler object from `torch.optim.lr_scheduler`.

#### Visualizing the model predictions

Generic function to display predictions for a few images

#### Finetuning the ConvNet

Load a pretrained model and reset final fully connected layer.

```python
model_ft = models.resnet18(weights='IMAGENET1K_V1')
num_ftrs = model_ft.fc.in_features
```

Here the size of each output sample is set to 2. Alternatively, it can be generalized to `nn.Linear(num_ftrs, len(class_names))`.

```python
model_ft.fc = nn.Linear(num_ftrs, 2)

model_ft = model_ft.to(device)

criterion = nn.CrossEntropyLoss()
```

Observe that all parameters are being optimized

```python
optimizer_ft = optim.SGD(model_ft.parameters(), lr=0.001, momentum=0.9)
```

Decay LR by a factor of 0.1 every 7 epochs

```python
exp_lr_scheduler = lr_scheduler.StepLR(optimizer_ft, step_size=7, gamma=0.1)
```

#### Train and evaluate

It should take around 15-25 min on CPU. On GPU though, it takes less than a minute.

#### ConvNet as fixed feature extractor

Here, we need to freeze all the network except the final layer. We need to set `requires_grad = False` to freeze the parameters so that the gradients are not computed in `backward()`.

You can

Parameters of newly constructed modules have requires_grad=True by default

Observe that only parameters of final layer are being optimized as opposed to before.

#### Train and evaluate

On CPU this will take about half the time compared to previous scenario. This is expected as gradients don't need to be computed for most of the network. However, forward does need to be computed.

#### Inference on custom images

Use the trained model to make predictions on custom images and visualize the predicted class labels along with the images.

#### Further Learning

If you would like to learn more about the applications of transfer learning, checkout our Quantized Transfer Learning for Computer Vision Tutorial.

### Neural networks tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/blitz/neural_networks_tutorial.py)

#### Neural Networks

Neural networks can be constructed using the `torch.nn` package.

Now that you had a glimpse of `autograd`, `nn` depends on `autograd` to define models and differentiate them. An `nn.Module` contains layers, and a method `forward(input)` that returns the `output`.

It is a simple feed-forward network. It takes the input, feeds it through several layers one after the other, and then finally gives the output.

Define the neural network that has some learnable parameters (or weights)

Iterate over a dataset of inputs

Process input through the network

Compute the loss (how far is the output from being correct)

Propagate gradients back into the network’s parameters

Update the weights of the network, typically using a simple update rule: `weight = weight - learning_rate * gradient`

#### Define the network

The learnable parameters of a model are returned by `net.parameters()`

```python
params = list(net.parameters())
print(len(params))
print(params[0].size())  # conv1's .weight
```

`torch.nn` only supports mini-batches. The entire `torch.nn` package only supports inputs that are a mini-batch of samples, and not a single sample.

For example, `nn.Conv2d` will take in a 4D Tensor of `nSamples x nChannels x Height x Width`.

If you have a single sample, just use `input.unsqueeze(0)` to add a fake batch dimension.

Before proceeding further, let's recap all the classes you’ve seen so far.

`torch.Tensor` - A *multi-dimensional array* with support for autograd operations like `backward()`. Also *holds the gradient* w.r.t. the tensor.

`nn.Module` - Neural network module. *Convenient way of encapsulating parameters*, with helpers for moving them to GPU, exporting, loading, etc.

`nn.Parameter` - A kind of Tensor, that is *automatically registered as a parameter when assigned as an attribute to a* `Module`.

`autograd.Function` - Implements *forward and backward definitions of an autograd operation*. Every `Tensor` operation creates at least a single `Function` node that connects to functions that created a `Tensor` and *encodes its history*.

Defining a neural network

Processing inputs and calling backward

Updating the weights of the network

#### Loss Function

A loss function takes the (output, target) pair of inputs, and computes a value that estimates how far away the output is from the target.

There are several different loss functions under the nn package. A simple loss is: `nn.MSELoss` which computes the mean-squared error between the output and the target.

```python
output = net(input)
target = torch.randn(10)  # a dummy target, for example
target = target.view(1, -1)  # make it the same shape as output
criterion = nn.MSELoss()

loss = criterion(output, target)
print(loss)
```

So, when we call `loss.backward()`, the whole graph is differentiated w.r.t. the neural net parameters, and all Tensors in the graph that have `requires_grad=True` will have their `.grad` Tensor accumulated with the gradient.

For illustration, let us follow a few steps backward:

```python
print(loss.grad_fn)  # MSELoss
print(loss.grad_fn.next_functions[0][0])  # Linear
print(loss.grad_fn.next_functions[0][0].next_functions[0][0])  # ReLU
```

#### Backprop

To backpropagate the error all we have to do is to `loss.backward()`. You need to clear the existing gradients though, else gradients will be accumulated to existing gradients.

The neural network package contains various modules and loss functions that form the building blocks of deep neural networks. A full list with documentation is here.

#### Update the weights

The simplest update rule used in practice is the Stochastic Gradient Descent (SGD):

```python
weight = weight - learning_rate * gradient
```

We can implement this using simple Python code:

```python
learning_rate = 0.01
for f in net.parameters():
    with torch.no_grad():
        f -= f.grad * learning_rate
```

However, as you use neural networks, you want to use various different update rules such as SGD, Nesterov-SGD, Adam, RMSProp, etc. To enable this, we built a small package: `torch.optim` that implements all these methods. Using it is very simple:

```python
import torch.optim as optim

# create your optimizer
optimizer = optim.SGD(net.parameters(), lr=0.01)

# in your training loop:
optimizer.zero_grad()   # zero the gradient buffers
output = net(input)
loss = criterion(output, target)
loss.backward()
optimizer.step()    # Does the update
```

Observe how gradient buffers had to be manually set to zero using `optimizer.zero_grad()`. This is because gradients are accumulated as explained in the `Backprop`_ section.

### Tensor tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/blitz/tensor_tutorial.py)

#### Tensors

Tensors are a specialized data structure that are very similar to arrays and matrices. In PyTorch, we use tensors to encode the inputs and outputs of a model, as well as the model’s parameters.

Tensors are similar to NumPy’s ndarrays, except that tensors can run on GPUs or other specialized hardware to accelerate computing. If you’re familiar with ndarrays, you’ll be right at home with the Tensor API. If not, follow along in this quick API walkthrough.

```python
import torch
import numpy as np
```

Tensors can be created from NumPy arrays (and vice versa - see bridge-to-np-label).

```python
np_array = np.array(data)
x_np = torch.from_numpy(np_array)
```

The new tensor retains the properties (shape, datatype) of the argument tensor, unless explicitly overridden.

```python
x_ones = torch.ones_like(x_data) # retains the properties of x_data
print(f"Ones Tensor: \n {x_ones} \n")

x_rand = torch.rand_like(x_data, dtype=torch.float) # overrides the datatype of x_data
print(f"Random Tensor: \n {x_rand} \n")
```

`shape` is a tuple of tensor dimensions. In the functions below, it determines the dimensionality of the output tensor.

```python
shape = (2, 3,)
rand_tensor = torch.rand(shape)
ones_tensor = torch.ones(shape)
zeros_tensor = torch.zeros(shape)

print(f"Random Tensor: \n {rand_tensor} \n")
print(f"Ones Tensor: \n {ones_tensor} \n")
print(f"Zeros Tensor: \n {zeros_tensor}")
```

We move our tensor to the GPU if available

```python
device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else 'cpu'
tensor = tensor.to(device)
print(f"Device tensor is stored on: {tensor.device}")
```

This computes the element-wise product

```python
print(f"tensor.mul(tensor) \n {tensor.mul(tensor)} \n")
```

This computes the matrix multiplication between two tensors

```python
print(f"tensor.matmul(tensor.T) \n {tensor.matmul(tensor.T)} \n")
```

## Autograd tutorial · Buildmodel tutorial · Optimization tutorial

### Autograd tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/blitz/autograd_tutorial.py)

#### A Gentle Introduction to torch.autograd

`torch.autograd` is PyTorch’s automatic differentiation engine that powers neural network training. In this section, you will get a conceptual understanding of how autograd helps a neural network train.

```python
prediction = model(data) # forward pass
```

When we call `.backward()` on `Q`, autograd calculates these gradients and stores them in the respective tensors' `.grad` attribute.

We need to explicitly pass a `gradient` argument in `Q.backward()` because it is a vector. `gradient` is a tensor of the same shape as `Q`, and it represents the gradient of Q w.r.t. itself, i.e.

Equivalently, we can also aggregate Q into a scalar and call backward implicitly, like `Q.sum().backward()`.

```python
external_grad = torch.tensor([1., 1.])
Q.backward(gradient=external_grad)
```

check if collected gradients are correct

```python
print(9*a**2 == a.grad)
print(-2*b == b.grad)
```

#### Optional Reading - Vector Calculus using autograd

In finetuning, we freeze most of the model and typically only modify the classifier layers to make predictions on new labels. Let's walk through a small example to demonstrate this. As before, we load a pretrained resnet18 model, and freeze all the parameters.

```python
from torch import nn, optim

model = resnet18(weights=ResNet18_Weights.DEFAULT)
```

Freeze all the parameters in the network

```python
for param in model.parameters():
    param.requires_grad = False
```

Optimize only the classifier

```python
optimizer = optim.SGD(model.parameters(), lr=1e-2, momentum=0.9)
```

The same exclusionary functionality is available as a context manager in torch.no_grad()

### Buildmodel tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/buildmodel_tutorial.py)

#### Build the Neural Network

Neural networks comprise of layers/modules that perform operations on data. The torch.nn namespace provides all the building blocks you need to build your own neural network. Every module in PyTorch subclasses the nn.Module. A neural network is a module itself that consists of other modules (layers). This nested structure allows for building and managing complex architectures easily.

#### Define the Class

We define our neural network by subclassing `nn.Module`, and initialize the neural network layers in `init`. Every `nn.Module` subclass implements the operations on input data in the `forward` method.

```python
class NeuralNetwork(nn.Module):
    def __init__(self):
        super().__init__()
        self.flatten = nn.Flatten()
        self.linear_relu_stack = nn.Sequential(
            nn.Linear(28*28, 512),
            nn.ReLU(),
            nn.Linear(512, 512),
            nn.ReLU(),
            nn.Linear(512, 10),
        )

    def forward(self, x):
        x = self.flatten(x)
        logits = self.linear_relu_stack(x)
        return logits
```

Calling the model on the input returns a 2-dimensional tensor with dim=0 corresponding to each output of 10 raw predicted values for each class, and dim=1 corresponding to the individual values of each output. We get the prediction probabilities by passing it through an instance of the `nn.Softmax` module.

```python
X = torch.rand(1, 28, 28, device=device)
logits = model(X)
pred_probab = nn.Softmax(dim=1)(logits)
y_pred = pred_probab.argmax(1)
print(f"Predicted class: {y_pred}")
```

#### Model Layers

Let's break down the layers in the FashionMNIST model. To illustrate it, we will take a sample minibatch of 3 images of size 28x28 and see what happens to it as we pass it through the network.

```python
input_image = torch.rand(3,28,28)
print(input_image.size())
```

#### nn.Flatten

We initialize the nn.Flatten layer to convert each 2D 28x28 image into a contiguous array of 784 pixel values ( the minibatch dimension (at dim=0) is maintained).

```python
flatten = nn.Flatten()
flat_image = flatten(input_image)
print(flat_image.size())
```

#### nn.Linear

The linear layer is a module that applies a linear transformation on the input using its stored weights and biases.

```python
layer1 = nn.Linear(in_features=28*28, out_features=20)
hidden1 = layer1(flat_image)
print(hidden1.size())
```

#### nn.ReLU

Non-linear activations are what create the complex mappings between the model's inputs and outputs. They are applied after linear transformations to introduce *nonlinearity*, helping neural networks learn a wide variety of phenomena.

In this model, we use nn.ReLU between our linear layers, but there's other activations to introduce non-linearity in your model.

```python
print(f"Before ReLU: {hidden1}\n\n")
hidden1 = nn.ReLU()(hidden1)
print(f"After ReLU: {hidden1}")
```

#### nn.Sequential

nn.Sequential is an ordered container of modules. The data is passed through all the modules in the same order as defined. You can use sequential containers to put together a quick network like `seq_modules`.

```python
seq_modules = nn.Sequential(
    flatten,
    layer1,
    nn.ReLU(),
    nn.Linear(20, 10)
)
input_image = torch.rand(3,28,28)
logits = seq_modules(input_image)
```

#### Model Parameters

Many layers inside a neural network are *parameterized*, i.e. have associated weights and biases that are optimized during training. Subclassing `nn.Module` automatically tracks all fields defined inside your model object, and makes all parameters accessible using your model's `parameters()` or `named_parameters()` methods.

In this example, we iterate over each parameter, and print its size and a preview of its values.

```python
print(f"Model structure: {model}\n\n")

for name, param in model.named_parameters():
    print(f"Layer: {name} | Size: {param.size()} | Values : {param[:2]} \n")
```

### Optimization tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/optimization_tutorial.py)

#### Hyperparameters

Number of Epochs - the number of times to iterate over the dataset

Batch Size - the number of data samples propagated through the network before the parameters are updated

Learning Rate - how much to update models parameters at each batch/epoch. Smaller values yield slow learning speed, while large values may result in unpredictable behavior during training.

```python
learning_rate = 1e-3
batch_size = 64
epochs = 5
```

#### Optimization Loop

Once we set our hyperparameters, we can then train and optimize our model with an optimization loop. Each iteration of the optimization loop is called an epoch.

The Train Loop - iterate over the training dataset and try to converge to optimal parameters.

The Validation/Test Loop - iterate over the test dataset to check if model performance is improving.

Let's briefly familiarize ourselves with some of the concepts used in the training loop. Jump ahead to see the full-impl-label of the optimization loop.

Initialize the loss function

```python
loss_fn = nn.CrossEntropyLoss()
```

Call `optimizer.zero_grad()` to reset the gradients of model parameters. Gradients by default add up; to prevent double-counting, we explicitly zero them at each iteration.

Backpropagate the prediction loss with a call to `loss.backward()`. PyTorch deposits the gradients of the loss w.r.t. each parameter.

Once we have our gradients, we call `optimizer.step()` to adjust the parameters by the gradients collected in the backward pass.

#### Full Implementation

We define `train_loop` that loops over our optimization code, and `test_loop` that evaluates the model's performance against our test data.

```python
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.SGD(model.parameters(), lr=learning_rate)

epochs = 10
for t in range(epochs):
    print(f"Epoch {t+1}\n-------------------------------")
    train_loop(train_dataloader, model, loss_fn, optimizer)
    test_loop(test_dataloader, model, loss_fn)
print("Done!")
```

Warmstart Training a Model

## Quickstart tutorial · Data tutorial · Autogradqs tutorial

### Quickstart tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/quickstart_tutorial.py)

#### Quickstart

This section runs through the API for common tasks in machine learning. Refer to the links in each section to dive deeper.

#### Working with data

PyTorch has two primitives to work with data: `torch.utils.data.DataLoader` and `torch.utils.data.Dataset`. `Dataset` stores the samples and their corresponding labels, and `DataLoader` wraps an iterable around the `Dataset`.

```python
import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets
from torchvision.transforms import v2
```

The `torchvision.datasets` module contains `Dataset` objects for many real-world vision data like CIFAR, COCO (full list here). In this tutorial, we use the FashionMNIST dataset. Every TorchVision `Dataset` includes two arguments: `transform` and `target_transform` to modify the samples and labels respectively.

Download training data from open datasets.

```python
training_data = datasets.FashionMNIST(
    root="data",
    train=True,
    download=True,
    transform=v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True)]),
)
```

Download test data from open datasets.

```python
test_data = datasets.FashionMNIST(
    root="data",
    train=False,
    download=True,
    transform=v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True)]),
)
```

#### Creating Models

To define a neural network in PyTorch, we create a class that inherits from nn.Module. We define the layers of the network in the `init` function and specify how data will pass through the network in the `forward` function. To accelerate operations in the neural network, we move it to the accelerator such as CUDA, MPS, MTIA, or XPU. If the current accelerator is available, we will use it. Otherwise, we use the CPU.

#### Optimizing the Model Parameters

To train a model, we need a loss function and an optimizer.

```python
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.SGD(model.parameters(), lr=1e-3)
```

#### Saving Models

A common way to save a model is to serialize the internal state dictionary (containing the model parameters).

```python
torch.save(model.state_dict(), "model.pth")
print("Saved PyTorch Model State to model.pth")
```

#### Loading Models

The process for loading a model includes re-creating the model structure and loading the state dictionary into it.

```python
model = NeuralNetwork().to(device)
model.load_state_dict(torch.load("model.pth", weights_only=True))
```

### Data tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/data_tutorial.py)

PyTorch domain libraries provide a number of pre-loaded datasets (such as FashionMNIST) that subclass `torch.utils.data.Dataset` and implement functions specific to the particular data. They can be used to prototype and benchmark your model. You can find them here: Image Datasets, Text Datasets, and Audio Datasets

#### Loading a Dataset

Here is an example of how to load the Fashion-MNIST dataset from TorchVision. Fashion-MNIST is a dataset of Zalando’s article images consisting of 60,000 training examples and 10,000 test examples. Each example comprises a 28×28 grayscale image and an associated label from one of 10 classes.

`download=True` downloads the data from the internet if it's not available at `root`.

`transform` and `target_transform` specify the feature and label transformations

```python
import torch
from torch.utils.data import Dataset
from torchvision import datasets
from torchvision.transforms import v2
import matplotlib.pyplot as plt


training_data = datasets.FashionMNIST(
    root="data",
    train=True,
    download=True,
    transform=v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True)])
)

test_data = datasets.FashionMNIST(
    root="data",
    train=False,
    download=True,
    transform=v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True)])
)
```

#### Iterating and Visualizing the Dataset

We can index `Datasets` manually like a list: `training_data[index]`. We use `matplotlib` to visualize some samples in our training data.

```python
labels_map = {
    0: "T-Shirt",
    1: "Trouser",
    2: "Pullover",
    3: "Dress",
    4: "Coat",
    5: "Sandal",
    6: "Shirt",
    7: "Sneaker",
    8: "Bag",
    9: "Ankle Boot",
}
figure = plt.figure(figsize=(8, 8))
cols, rows = 3, 3
for i in range(1, cols * rows + 1):
    sample_idx = torch.randint(len(training_data), size=(1,)).item()
    img, label = training_data[sample_idx]
    figure.add_subplot(rows, cols, i)
    plt.title(labels_map[label])
    plt.axis("off")
    plt.imshow(img.squeeze(), cmap="gray")
plt.show()
```

#### Creating a Custom Dataset for your files

A custom Dataset class must implement three functions: `init`, `len`, and `getitem`. Take a look at this implementation; the FashionMNIST images are stored in a directory `img_dir`, and their labels are stored separately in a CSV file `annotations_file`.

In the next sections, we'll break down what's happening in each of these functions.

#### __init__

The init function is run once when instantiating the Dataset object. We initialize the directory containing the images, the annotations file, and both transforms (covered in more detail in the next section).

```python
def __init__(self, annotations_file, img_dir, transform=None, target_transform=None):
    self.img_labels = pd.read_csv(annotations_file)
    self.img_dir = img_dir
    self.transform = transform
    self.target_transform = target_transform
```

#### __len__

The len function returns the number of samples in our dataset.

```python
def __len__(self):
    return len(self.img_labels)
```

#### __getitem__

The getitem function loads and returns a sample from the dataset at the given index `idx`. Based on the index, it identifies the image's location on disk, converts that to a tensor using `decode_image`, retrieves the corresponding label from the csv data in `self.img_labels`, calls the transform functions on them (if applicable), and returns the tensor image and corresponding label in a tuple.

```python
def __getitem__(self, idx):
    img_path = os.path.join(self.img_dir, self.img_labels.iloc[idx, 0])
    image = decode_image(img_path)
    label = self.img_labels.iloc[idx, 1]
    if self.transform:
        image = self.transform(image)
    if self.target_transform:
        label = self.target_transform(label)
    return image, label
```

#### Preparing your data for training with DataLoaders

The `Dataset` retrieves our dataset's features and labels one sample at a time. While training a model, we typically want to pass samples in "minibatches", reshuffle the data at every epoch to reduce model overfitting, and use Python's `multiprocessing` to speed up data retrieval.

`DataLoader` is an iterable that abstracts this complexity for us in an easy API.

```python
from torch.utils.data import DataLoader

train_dataloader = DataLoader(training_data, batch_size=64, shuffle=True)
test_dataloader = DataLoader(test_data, batch_size=64, shuffle=True)
```

#### Iterate through the DataLoader

We have loaded that dataset into the `DataLoader` and can iterate through the dataset as needed. Each iteration below returns a batch of `train_features` and `train_labels` (containing `batch_size=64` features and labels respectively). Because we specified `shuffle=True`, after we iterate over all batches the data is shuffled (for finer-grained control over the data loading order, take a look at Samplers).

Display image and label.

```python
train_features, train_labels = next(iter(train_dataloader))
print(f"Feature batch shape: {train_features.size()}")
print(f"Labels batch shape: {train_labels.size()}")
img = train_features[0].squeeze()
label = train_labels[0]
plt.imshow(img, cmap="gray")
plt.show()
print(f"Label: {label}")
```

torch.utils.data API

### Autogradqs tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/autogradqs_tutorial.py)

#### Automatic Differentiation with torch.autograd

When training neural networks, the most frequently used algorithm is back propagation. In this algorithm, parameters (model weights) are adjusted according to the gradient of the loss function with respect to the given parameter.

To compute those gradients, PyTorch has a built-in differentiation engine called `torch.autograd`. It supports automatic computation of gradient for any computational graph.

Consider the simplest one-layer neural network, with input `x`, parameters `w` and `b`, and some loss function. It can be defined in PyTorch in the following manner:

```python
import torch

x = torch.ones(5)  # input tensor
y = torch.zeros(3)  # expected output
w = torch.randn(5, 3, requires_grad=True)
b = torch.randn(3, requires_grad=True)
z = torch.matmul(x, w)+b
loss = torch.nn.functional.binary_cross_entropy_with_logits(z, y)
```

#### Tensors, Functions and Computational graph

In this network, `w` and `b` are parameters, which we need to optimize. Thus, we need to be able to compute the gradients of loss function with respect to those variables. In order to do that, we set the `requires_grad` property of those tensors.

#### Disabling Gradient Tracking

By default, all tensors with `requires_grad=True` are tracking their computational history and support gradient computation. However, there are some cases when we do not need to do that, for example, when we have trained the model and just want to apply it to some input data, i.e. we only want to do *forward* computations through the network. We can stop tracking computations by surrounding our computation code with `torch.no_grad()` block:

```python
z = torch.matmul(x, w)+b
print(z.requires_grad)

with torch.no_grad():
    z = torch.matmul(x, w)+b
print(z.requires_grad)
```

To mark some parameters in your neural network as frozen parameters.

To speed up computations when you are only doing forward pass, because computations on tensors that do not track gradients would be more efficient.

#### More on Computational Graphs

Conceptually, autograd keeps a record of data (tensors) and all executed operations (along with the resulting new tensors) in a directed acyclic graph (DAG) consisting of Function objects. In this DAG, leaves are the input tensors, roots are the output tensors. By tracing this graph from roots to leaves, you can automatically compute the gradients using the chain rule.

run the requested operation to compute a resulting tensor

maintain the operation’s *gradient function* in the DAG.

accumulates them in the respective tensor’s `.grad` attribute

using the chain rule, propagates all the way to the leaf tensors.

In many cases, we have a scalar loss function, and we need to compute the gradient with respect to some parameters. However, there are cases when the output function is an arbitrary tensor. In this case, PyTorch allows you to compute so-called Jacobian product, and not the actual gradient.

```python
inp = torch.eye(4, 5, requires_grad=True)
out = (inp+1).pow(2).t()
out.backward(torch.ones_like(out), retain_graph=True)
print(f"First call\n{inp.grad}")
out.backward(torch.ones_like(out), retain_graph=True)
print(f"\nSecond call\n{inp.grad}")
inp.grad.zero_()
out.backward(torch.ones_like(out), retain_graph=True)
print(f"\nCall after zeroing gradients\n{inp.grad}")
```

## Basics · Saveloadrun tutorial · Transforms tutorial

### Basics

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/intro.py)

#### Learn the Basics

Authors: Suraj Subramanian, Seth Juarez, Cassie Breviu, Dmitry Soshnikov, Ari Bornstein

Most machine learning workflows involve working with data, creating models, optimizing model parameters, and saving the trained models. This tutorial introduces you to a complete ML workflow implemented in PyTorch, with links to learn more about each of these concepts.

We'll use the FashionMNIST dataset to train a neural network that predicts if an input image belongs to one of the following classes: T-shirt/top, Trouser, Pullover, Dress, Coat, Sandal, Shirt, Sneaker, Bag, or Ankle boot.

#### Running the Tutorial Code

In the cloud: This is the easiest way to get started! Each section has a "Run in Google Colab" link at the top, which opens an integrated notebook in Google Colab with the code in a fully-hosted environment.

Locally: This option requires you to set up PyTorch and TorchVision first on your local machine (installation instructions). Download the notebook or copy the code into your favorite IDE.

#### How to Use this Guide

If you're familiar with other deep learning frameworks, check out the 0. Quickstart first to quickly familiarize yourself with PyTorch's API.

If you're new to deep learning frameworks, head right into the first section of our step-by-step guide: 1. Tensors.

### Saveloadrun tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/saveloadrun_tutorial.py)

#### Saving and Loading Model Weights

PyTorch models store the learned parameters in an internal state dictionary, called `state_dict`. These can be persisted via the `torch.save` method:

```python
model = models.vgg16(weights='IMAGENET1K_V1')
torch.save(model.state_dict(), 'model_weights.pth')
```

In the code below, we set `weights_only=True` to limit the functions executed during unpickling to only those necessary for loading weights. Using `weights_only=True` is considered a best practice when loading weights.

```python
model = models.vgg16() # we do not specify ``weights``, i.e. create untrained model
model.load_state_dict(torch.load('model_weights.pth', weights_only=True))
model.eval()
```

#### Saving and Loading Models with Shapes

When loading model weights, we needed to instantiate the model class first, because the class defines the structure of a network. We might want to save the structure of this class together with the model, in which case we can pass `model` (and not `model.state_dict()`) to the saving function:

```python
torch.save(model, 'model.pth')
```

As described in Saving and loading torch.nn.Modules, saving `state_dict` is considered the best practice. However, below we use `weights_only=False` because this involves loading the model, which is a legacy use case for `torch.save`.

```python
model = torch.load('model.pth', weights_only=False)
```

#### Related Tutorials

Saving and Loading a General Checkpoint in PyTorch

Tips for loading an nn.Module from a checkpoint

### Transforms tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/transforms_tutorial.py)

#### Transforms

Data does not always come in its final processed form that is required for training machine learning algorithms. We use transforms to perform some manipulation of the data and make it suitable for training.

All TorchVision datasets have two parameters -`transform` to modify the features and `target_transform` to modify the labels - that accept callables containing the transformation logic. The torchvision.transforms module offers several commonly-used transforms out of the box.

The FashionMNIST features are in PIL Image format, and the labels are integers. For training, we need the features as normalized tensors, and the labels as one-hot encoded tensors. To make these transformations, we use the `torchvision.transforms.v2` API along with `torch.nn.functional.one_hot`.

```python
import torch
import torch.nn.functional as F
from torchvision import datasets
from torchvision.transforms import v2

ds = datasets.FashionMNIST(
    root="data",
    train=True,
    download=True,
    transform=v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True)]),
    target_transform=v2.Lambda(
        lambda y: F.one_hot(torch.tensor(y), num_classes=10).float()
    ),
)
```

#### ToImage() and ToDtype()

The `torchvision.transforms.v2` API replaces the legacy `ToTensor` transform with a two-step pipeline. v2.ToImage converts a PIL image or NumPy `ndarray` into a `torchvision.tv_tensors.Image` tensor, and v2.ToDtype with `scale=True` casts it to `float32` and scales the pixel intensity values to the range [0., 1.].

#### Lambda Transforms

Lambda transforms apply any user-defined lambda function. Here, we use torch.nn.functional.one_hot to turn the integer label into a one-hot encoded tensor of size 10 (the number of labels in our dataset), then cast it to `float` to match the expected dtype.

```python
target_transform = v2.Lambda(
    lambda y: F.one_hot(torch.tensor(y), num_classes=10).float()
)
```

## Tensorqs tutorial · Trainingyt · Tensors deeper tutorial

### Tensorqs tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/basics/tensorqs_tutorial.py)

#### Tensors

Tensors are similar to NumPy’s ndarrays, except that tensors can run on GPUs or other hardware accelerators. In fact, tensors and NumPy arrays can often share the same underlying memory, eliminating the need to copy data (see bridge-to-np-label). Tensors are also optimized for automatic differentiation (we'll see more about that later in the Autograd section). If you’re familiar with ndarrays, you’ll be right at home with the Tensor API. If not, follow along!

We move our tensor to the current accelerator if available

```python
if torch.accelerator.is_available():
    tensor = tensor.to(torch.accelerator.current_accelerator())
```

This computes the matrix multiplication between two tensors. y1, y2, y3 will have the same value `tensor.T` returns the transpose of a tensor

```python
y1 = tensor @ tensor.T
y2 = tensor.matmul(tensor.T)

y3 = torch.rand_like(y1)
torch.matmul(tensor, tensor.T, out=y3)
```

This computes the element-wise product. z1, z2, z3 will have the same value

```python
z1 = tensor * tensor
z2 = tensor.mul(tensor)

z3 = torch.rand_like(tensor)
torch.mul(tensor, tensor, out=z3)
```

### Trainingyt

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/introyt/trainingyt.py)

#### Training with PyTorch

Follow along with the video below or on youtube.

#### Introduction

Building models with the neural network layers and functions of the torch.nn module

The mechanics of automated gradient computation, which is central to gradient-based model training

Using TensorBoard to visualize training progress and other activities

We’ll get familiar with the dataset and dataloader abstractions, and how they ease the process of feeding data to your model during a training loop

We’ll discuss specific loss functions and when to use them

We’ll look at PyTorch optimizers, which implement algorithms to adjust model weights based on the outcome of a loss function

Finally, we’ll pull all of these together and see a full PyTorch training loop in action.

#### Dataset and DataLoader

The `Dataset` and `DataLoader` classes encapsulate the process of pulling your data from storage and exposing it to your training loop in batches.

The `Dataset` is responsible for accessing and processing single instances of data.

The `DataLoader` pulls instances of data from the `Dataset` (either automatically or with a sampler that you define), collects them in batches, and returns them for consumption by your training loop. The `DataLoader` works with all kinds of datasets, regardless of the type of data they contain.

For this tutorial, we’ll be using the Fashion-MNIST dataset provided by TorchVision. We use `torchvision.transforms.v2.Normalize()` to zero-center and normalize the distribution of the image tile content, and download both training and validation data splits.

Create datasets for training & validation, download if necessary

```python
training_set = torchvision.datasets.FashionMNIST('./data', train=True, transform=transform, download=True)
validation_set = torchvision.datasets.FashionMNIST('./data', train=False, transform=transform, download=True)
```

Create data loaders for our datasets; shuffle for training, not for validation

```python
training_loader = torch.utils.data.DataLoader(training_set, batch_size=4, shuffle=True)
validation_loader = torch.utils.data.DataLoader(validation_set, batch_size=4, shuffle=False)
```

Helper function for inline image display

```python
def matplotlib_imshow(img, one_channel=False):
    if one_channel:
        img = img.mean(dim=0)
    img = img / 2 + 0.5     # unnormalize
    npimg = img.numpy()
    if one_channel:
        plt.imshow(npimg, cmap="Greys")
    else:
        plt.imshow(np.transpose(npimg, (1, 2, 0)))

dataiter = iter(training_loader)
images, labels = next(dataiter)
```

Create a grid from the images and show them

```python
img_grid = torchvision.utils.make_grid(images)
matplotlib_imshow(img_grid, one_channel=True)
print('  '.join(classes[labels[j]] for j in range(4)))
```

#### The Model

The model we’ll use in this example is a variant of LeNet-5 - it should be familiar if you’ve watched the previous videos in this series.

```python
import torch.nn as nn
import torch.nn.functional as F
```

PyTorch models inherit from torch.nn.Module

```python
class GarmentClassifier(nn.Module):
    def __init__(self):
        super().__init__()
        self.conv1 = nn.Conv2d(1, 6, 5)
        self.pool = nn.MaxPool2d(2, 2)
        self.conv2 = nn.Conv2d(6, 16, 5)
        self.fc1 = nn.Linear(16 * 4 * 4, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, 10)

    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = x.view(-1, 16 * 4 * 4)
        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        x = self.fc3(x)
        return x
    

model = GarmentClassifier()
```

#### Loss Function

For this example, we’ll be using a cross-entropy loss. For demonstration purposes, we’ll create batches of dummy output and label values, run them through the loss function, and examine the result.

```python
loss_fn = torch.nn.CrossEntropyLoss()
```

NB: Loss functions expect data in batches, so we're creating batches of 4 Represents the model's confidence in each of the 10 classes for a given input

```python
dummy_outputs = torch.rand(4, 10)
```

Represents the correct class among the 10 being tested

#### Optimizer

For this example, we’ll be using simple stochastic gradient descent with momentum.

Learning rate determines the size of the steps the optimizer takes. What does a different learning rate do to the your training results, in terms of accuracy and convergence time?

Momentum nudges the optimizer in the direction of strongest gradient over multiple steps. What does changing this value do to your results?

Try some different optimization algorithms, such as averaged SGD, Adagrad, or Adam. How do your results differ?

Optimizers specified in the torch.optim package

#### The Training Loop

Gets a batch of training data from the DataLoader

Zeros the optimizer’s gradients

Performs an inference - that is, gets predictions from the model for an input batch

Calculates the loss for that set of predictions vs. the labels on the dataset

Calculates the backward gradients over the learning weights

Tells the optimizer to perform one learning step - that is, adjust the model’s learning weights based on the observed gradients for this batch, according to the optimization algorithm we chose

It reports on the loss for every 1000 batches.

Finally, it reports the average per-batch loss for the last 1000 batches, for comparison with a validation run

Initializing in a separate cell so we can easily add more epochs to the same run

Once you’ve loaded the model, it’s ready for whatever you need it for - more training, inference, or analysis.

Note that if your model has constructor parameters that affect model structure, you’ll need to provide them and configure the model identically to the state in which it was saved.

#### Other Resources

Docs on the data utilities, including Dataset and DataLoader, at pytorch.org

A note on the use of pinned memory for GPU training

Documentation on the datasets available in TorchVision, TorchText, and TorchAudio

Documentation on the loss functions available in PyTorch

Documentation on the torch.optim package, which includes optimizers and related tools, such as learning rate scheduling

A detailed tutorial on saving and loading models

The Tutorials section of pytorch.org contains tutorials on a broad variety of training tasks, including classification in different domains, generative adversarial networks, reinforcement learning, and more

### Tensors deeper tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/introyt/tensors_deeper_tutorial.py)

#### Introduction to PyTorch Tensors

Tensors are the central data abstraction in PyTorch. This interactive notebook provides an in-depth introduction to the `torch.Tensor` class.

First things first, let’s import the PyTorch module. We’ll also add Python’s math module to facilitate some of the examples.

```python
import torch
import math
```

#### Creating Tensors

The simplest way to create a tensor is with the `torch.empty()` call:

```python
x = torch.empty(3, 4)
print(type(x))
print(x)
```

We created a tensor using one of the numerous factory methods attached to the `torch` module.

The tensor itself is 2-dimensional, having 3 rows and 4 columns.

The type of the object returned is `torch.Tensor`, which is an alias for `torch.FloatTensor`; by default, PyTorch tensors are populated with 32-bit floating point numbers. (More on data types below.)

You will probably see some random-looking values when printing your tensor. The `torch.empty()` call allocates memory for the tensor, but does not initialize it with any values - so what you’re seeing is whatever was in memory at the time of allocation.

You will sometimes see a 1-dimensional tensor called a *vector.*

Likewise, a 2-dimensional tensor is often referred to as a *matrix.*

Anything with more than two dimensions is generally just called a tensor.

More often than not, you’ll want to initialize your tensor with some value. Common cases are all zeros, all ones, or random values, and the `torch` module provides factory methods for all of these:

```python
zeros = torch.zeros(2, 3)
print(zeros)

ones = torch.ones(2, 3)
print(ones)

torch.manual_seed(1729)
random = torch.rand(2, 3)
print(random)
```

Random Tensors and Seeding

Below that, we call the `.empty_like()`, `.zeros_like()`, `.ones_like()`, and `.rand_like()` methods. Using the `.shape` property, we can verify that each of these methods returns a tensor of identical dimensionality and extent.

The last way to create a tensor that will cover is to specify its data directly from a PyTorch collection:

```python
some_constants = torch.tensor([[3.1415926, 2.71828], [1.61803, 0.0072897]])
print(some_constants)

some_integers = torch.tensor((2, 3, 5, 7, 11, 13, 17, 19))
print(some_integers)

more_integers = torch.tensor(((2, 4, 6), [3, 6, 9]))
print(more_integers)
```

Another thing to notice about printing `a` is that, unlike when we left `dtype` as the default (32-bit floating point), printing the tensor also specifies its `dtype`.

You may have also spotted that we went from specifying the tensor’s shape as a series of integer arguments, to grouping those arguments in a tuple. This is not strictly necessary - PyTorch will take a series of initial, unlabeled integer arguments as a tensor shape - but when adding the optional arguments, it can make your intent more readable.

The other way to set the datatype is with the `.to()` method. In the cell above, we create a random floating point tensor `b` in the usual way. Following that, we create `c` by converting `b` to a 32-bit integer with the `.to()` method. Note that `c` contains all the same values as `b`, but truncated to integers.

Now that you know some of the ways to create a tensor… what can you do with them?

Let’s look at basic arithmetic first, and how tensors interact with simple scalars:

```python
ones = torch.zeros(2, 2) + 1
twos = torch.ones(2, 2) * 2
threes = (torch.ones(2, 2) * 7 - 1) / 2
fours = twos**2
sqrt2s = twos**0.5

print(ones)
print(twos)
print(threes)
print(fours)
print(sqrt2s)
```

Similar operations between two tensors also behave like you’d intuitively expect:

```python
powers2 = twos ** torch.tensor([[1, 2], [3, 4]])
print(powers2)

fives = ones + fours
print(fives)

dozens = threes * fours
print(dozens)
```

a = torch.rand(2, 3) b = torch.rand(3, 2)

In Brief: Tensor Broadcasting

Broadcasting is a way to perform an operation between tensors that have similarities in their shapes. In the example above, the one-row, four-column tensor is multiplied by *both rows* of the two-row, four-column tensor.

This is an important operation in Deep Learning. The common example is multiplying a tensor of learning weights by a *batch* of input tensors, applying the operation to each instance in the batch separately, and returning a tensor of identical shape - just like our (2, 4) * (1, 4) example above returned a tensor of shape (2, 4).

Each tensor must have at least one dimension - no empty tensors.

Comparing the dimension sizes of the two tensors, *going from last to first:*

Each dimension must be equal, *or*

One of the dimensions must be of size 1, *or*

The dimension does not exist in one of the tensors

Tensors of identical shape, of course, are trivially “broadcastable”, as you saw earlier.

Here are some examples of situations that honor the above rules and allow broadcasting:

```python
a = torch.ones(4, 3, 2)

b = a * torch.rand(3, 2)  # 3rd & 2nd dims identical to a, dim 1 absent
print(b)

c = a * torch.rand(3, 1)  # 3rd dim = 1, 2nd dim identical to a
print(c)

d = a * torch.rand(1, 2)  # 3rd dim identical to a, 2nd dim = 1
print(d)
```

The multiplication operation that created `b` was broadcast over every “layer” of `a`.

For `c`, the operation was broadcast over every layer and row of `a` - every 3-element column is identical.

For `d`, we switched it around - now every *row* is identical, across layers and columns.

b = a * torch.rand(4, 3) # dimensions must match last-to-first

c = a * torch.rand( 2, 3) # both 3rd & 2nd dims different

d = a * torch.rand((0, )) # can't broadcast with an empty tensor

trigonometric functions and their inverses

```python
angles = torch.tensor([0, math.pi / 4, math.pi / 2, 3 * math.pi / 4])
sines = torch.sin(angles)
inverses = torch.asin(sines)
print("\nSine and arcsine:")
print(angles)
print(sines)
print(inverses)
```

vector and linear algebra operations

Altering Tensors in Place

#### Copying Tensors

In many cases, this will be what you want.* For example, if your model has multiple computation paths in its `forward()` method, and *both* the original tensor and its clone contribute to the model’s output, then to enable model learning you want autograd turned on for both tensors. If your source tensor has autograd enabled (which it generally will if it’s a set of learning weights or derived from a computation involving the weights), then you’ll get the result you want.

## Autogradyt tutorial · Introyt index · Modelsyt tutorial

### Autogradyt tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/introyt/autogradyt_tutorial.py)

#### The Fundamentals of Autograd

PyTorch’s *Autograd* feature is part of what make PyTorch flexible and fast for building machine learning projects. It allows for the rapid and easy computation of multiple partial derivatives (also referred to as *gradients)* over a complex computation. This operation is central to backpropagation-based neural network learning.

The power of autograd comes from the fact that it traces your computation dynamically *at runtime,* meaning that if your model has decision branches, or loops whose lengths are not known until runtime, the computation will still be traced correctly, and you’ll get correct gradients to drive learning. This, combined with the fact that your models are built in Python, offers far more flexibility than frameworks that rely on static analysis of a more rigidly-structured model for computing gradients.

In training a model, we want to minimize the loss. In the idealized case of a perfect model, that means adjusting its learning weights - that is, the adjustable parameters of the function - such that loss is zero for all inputs. In the real world, it means an iterative process of nudging the learning weights until we see that we get a tolerable loss for a wide variety of inputs.

In particular, the gradients over the learning weights are of interest to us - they tell us *what direction to change each weight* to get the loss function closer to zero.

Since the number of such local derivatives (each corresponding to a separate path through the model’s computation graph) will tend to go up exponentially with the depth of a neural network, so does the complexity in computing them. This is where autograd comes in: It tracks the history of every computation. Every computed tensor in your PyTorch model carries a history of its input tensors and the function used to create it. Combined with the fact that PyTorch functions meant to act on tensors each have a built-in implementation for computing their own derivatives, this greatly speeds the computation of the local derivatives needed for learning.

#### A Simple Example

That was a lot of theory - but what does it look like to use autograd in practice?

Let’s perform some more computations:

```python
c = 2 * b
print(c)

d = c + 1
print(d)
```

Be aware that only *leaf nodes* of the computation have their gradients computed. If you tried, for example, `print(c.grad)` you’d get back `None`. In this simple example, only the input is a leaf node, so only it has gradients computed.

#### Autograd in Training

If we look at the layers of the model, we can examine the values of the weights, and verify that no gradients have been computed yet:

```python
print(model.layer2.weight[0][0:10])  # just a small slice
print(model.layer2.weight.grad)
```

One important thing about the process: After calling `optimizer.step()`, you need to call `optimizer.zero_grad()`, or else every time you run `loss.backward()`, the gradients on the learning weights will accumulate:

```python
print(model.layer2.weight.grad[0][0:10])

for i in range(0, 5):
    prediction = model(some_input)
    loss = (ideal_output - prediction).pow(2).sum()
    loss.backward()

print(model.layer2.weight.grad[0][0:10])

optimizer.zero_grad(set_to_none=False)

print(model.layer2.weight.grad[0][0:10])
```

#### Turning Autograd Off and On

There are situations where you will need fine-grained control over whether autograd is enabled. There are multiple ways to do this, depending on the situation.

The simplest is to change the `requires_grad` flag on a tensor directly:

```python
a = torch.ones(2, 3, requires_grad=True)
print(a)

b1 = 2 * a
print(b1)

a.requires_grad = False
b2 = 2 * a
print(b2)
```

If you only need autograd turned off temporarily, a better way is to use the `torch.no_grad()`:

```python
a = torch.ones(2, 3, requires_grad=True) * 2
b = torch.ones(2, 3, requires_grad=True) * 3

c1 = a + b
print(c1)

with torch.no_grad():
    c2 = a + b

print(c2)

c3 = a * b
print(c3)
```

Finally, you may have a tensor that requires gradient tracking, but you want a copy that does not. For this we have the `Tensor` object’s `detach()` method - it creates a copy of the tensor that is *detached* from the computation history:

```python
x = torch.rand(5, requires_grad=True)
y = x.detach()

print(x)
print(y)
```

Autograd and In-place Operations

#### Autograd Profiler

Autograd tracks every step of your computation in detail. Such a computation history, combined with timing information, would make a handy profiler - and autograd has that feature baked in. Here’s a quick example usage:

```python
device = torch.device("cpu")
run_on_gpu = False
if torch.cuda.is_available():
    device = torch.device("cuda")
    run_on_gpu = True

x = torch.randn(2, 3, requires_grad=True)
y = torch.rand(2, 3, requires_grad=True)
z = torch.ones(2, 3, requires_grad=True)

with torch.autograd.profiler.profile(use_device="cuda" if run_on_gpu else None) as prf:
    for _ in range(1000):
        z = (z / x) * y

print(prf.key_averages().table(sort_by="self_cpu_time_total"))
```

which is really just a one-column Jacobian.

More concretely, imagine the first function as your PyTorch model (with potentially many inputs and many outputs) and the second function as a loss function (with the model’s output as input, and the loss value as the scalar output).

The resulting column vector is the *gradient of the second function with respect to the inputs of the first* - or in the case of our model and loss function, the gradient of the loss with respect to the model inputs.

`torch.autograd` is an engine for computing these products. This is how we accumulate the gradients over the learning weights during the backward pass.

For this reason, the `backward()` call can *also* take an optional vector input. This vector represents a set of gradients over the tensor, which are multiplied by the Jacobian of the autograd-traced tensor that precedes it. Let’s try a specific example with a small vector:

```python
x = torch.randn(3, requires_grad=True)

y = x * 2
while y.data.norm() < 1000:
    y = y * 2

print(y)
```

### Introyt index

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/introyt/introyt_index.py)

#### Running the Tutorial Code

On the cloud: This is the easiest way to get started! Each section has a Colab link at the top, which opens a notebook with the code in a fully-hosted environment. Pro tip: Use Colab with a GPU runtime to speed up operations *Runtime &gt; Change runtime type &gt; GPU*

Locally: This option requires you to set up PyTorch and torchvision on your local machine (installation instructions). Download the notebook or copy the code into your favorite IDE.

### Modelsyt tutorial

[Source · pytorch/tutorials](https://github.com/pytorch/tutorials/blob/main/beginner_source/introyt/modelsyt_tutorial.py)

#### torch.nn.Module and torch.nn.Parameter

In this video, we’ll be discussing some of the tools PyTorch makes available for building deep learning networks.

Except for `Parameter`, the classes we discuss in this video are all subclasses of `torch.nn.Module`. This is the PyTorch base class meant to encapsulate behaviors specific to PyTorch Models and their components.

One important behavior of `torch.nn.Module` is registering parameters. If a particular `Module` subclass has learning weights, these weights are expressed as instances of `torch.nn.Parameter`. The `Parameter` class is a subclass of `torch.Tensor`, with the special behavior that when they are assigned as attributes of a `Module`, they are added to the list of that modules parameters. These parameters may be accessed through the `parameters()` method on the `Module` class.

#### Common Layer Types

One other important feature to note: When we checked the weights of our layer with `lin.weight`, it reported itself as a `Parameter` (which is a subclass of `Tensor`), and let us know that it’s tracking gradients with autograd. This is a default behavior for `Parameter` that differs from `Tensor`.

Linear layers are used widely in deep learning models. One of the most common places you’ll see them is in classifier models, which will usually have one or more linear layers at the end, where the last layer will have *n* outputs, where *n* is the number of classes the classifier addresses.

LeNet5 is meant to take in a 1x32x32 black & white image. The first argument to a convolutional layer’s constructor is the number of input channels. Here, it is 1. If we were building this model to look at 3-color channels, it would be 3.

A convolutional layer is like a window that scans over the image, looking for a pattern it recognizes. These patterns are called *features,* and one of the parameters of a convolutional layer is the number of features we would like it to learn. This is the second argument to the constructor is the number of output features. Here, we’re asking our layer to learn 6 features.

Just above, I likened the convolutional layer to a window - but how big is the window? The third argument is the window or kernel size. Here, the “5” means we’ve chosen a 5x5 kernel. (If you want a kernel with height different from width, you can specify a tuple for this argument - e.g., `(3, 5)` to get a 3x5 convolution kernel.)

The output of a convolutional layer is an *activation map* - a spatial representation of the presence of features in the input tensor. `conv1` will give us an output tensor of 6x28x28; 6 is the number of features, and 28 is the height and width of our map. (The 28 comes from the fact that when scanning a 5-pixel window over a 32-pixel row, there are only 28 valid positions.)

We then pass the output of the convolution through a ReLU activation function (more on activation functions later), then through a max pooling layer. The max pooling layer takes features near each other in the activation map and groups them together. It does this by reducing the tensor, merging every 2x2 group of cells in the output into a single cell, and assigning that cell the maximum value of the 4 cells that went into it. This gives us a lower-resolution version of the activation map, with dimensions 6x14x14.

Our next convolutional layer, `conv2`, expects 6 input channels (corresponding to the 6 features sought by the first layer), has 16 output channels, and a 3x3 kernel. It puts out a 16x12x12 activation map, which is again reduced by a max pooling layer to 16x6x6. Prior to passing this output to the linear layers, it is reshaped to a 16 * 6 * 6 = 576-element vector for consumption by the next layer.

There are convolutional layers for addressing 1D, 2D, and 3D tensors. There are also many more optional arguments for a conv layer constructor, including stride length(e.g., only scanning every second or every third position) in the input, padding (so you can scan out to the edges of the input), and more. See the documentation for more information.

`vocab_size` is the number of words in the input vocabulary. Each word is a one-hot vector (or unit vector) in a `vocab_size`-dimensional space.

`tagset_size` is the number of tags in the output set.

`embedding_dim` is the size of the *embedding* space for the vocabulary. An embedding maps a vocabulary onto a low-dimensional space, where words with similar meanings are close together in the space.

`hidden_dim` is the size of the LSTM’s memory.

The input will be a sentence with the words represented as indices of one-hot vectors. The embedding layer will then map these down to an `embedding_dim`-dimensional space. The LSTM takes this sequence of embeddings and iterates over it, fielding an output vector of length `hidden_dim`. The final linear layer acts as a classifier; applying `log_softmax()` to the output of the final layer converts the output into a normalized set of estimated probabilities that a given word maps to a given tag.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pytorch/tutorials contributors — BSD

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
