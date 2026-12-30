# Hugging Face Transformers Cheat Sheet

Build a tiny BERT encoder with a local vocabulary, inspect attention masks and pool token embeddings.

Use integer token IDs to inspect a Transformers model without downloading pretrained weights. This miniature model starts with random parameters. Its outputs demonstrate tensor shapes and padding behavior, not semantic similarity.

## Hugging Face Transformers commands

Use a current hf executable and PyTorch backend. Examples run without pretrained weights. Hub downloads need internet access and can consume disk space. Review the repository license and pin a revision.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://huggingface.co/docs/huggingface_hub/guides/cli) · 31 commands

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
python -m pip show transformers
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import transformers as tr; print("Import OK")'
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

**Change** · Check syntax before running the tokenize.py example. This does not execute application logic.

```bash
python -m py_compile tokenize.py
```

**Change** · Build a local vocabulary. The unseen word maps to the unknown token.

```bash
python tokenize.py
```

**Change** · Check syntax before running the encoder.py example. This does not execute application logic.

```bash
python -m py_compile encoder.py
```

**Change** · Run a tiny BERT forward pass. One sequence of length three produces a 1 × 3 × 16 tensor.

```bash
python encoder.py
```

**Change** · Check syntax before running the pool.py example. This does not execute application logic.

```bash
python -m py_compile pool.py
```

**Change** · Exclude padding from pooled features. The large padding values contribute nothing to the mean.

```bash
python pool.py
```

### Hub identity and cache

**Check** · Check the Hub CLI release separately from Transformers.

```bash
hf version
```

**Change** · Authenticate interactively with a scoped token. Avoid entering it in a command argument.

```bash
hf auth login
```

**Check** · Confirm which Hub identity is active.

```bash
hf auth whoami
```

**Check** · Review locally saved credential names privately.

```bash
hf auth list
```

**Change** · Pick a different stored identity before submitting changes.

```bash
hf auth switch
```

**Check** · Find cached repositories and their approximate disk use.

```bash
hf cache ls
```

**Check** · Compare multiple snapshots of the same repository.

```bash
hf cache ls --revisions
```

**Check** · Compare local files with published checksums for this model.

```bash
hf cache verify google-bert/bert-base-uncased
```

### Controlled downloads

**Check** · Estimate download size before retrieving a full checkpoint.

```bash
hf download google-bert/bert-base-uncased --dry-run
```

**Change** · Fetch only the architecture metadata into the cache.

```bash
hf download google-bert/bert-base-uncased config.json
```

**Change** · Place the tokenizer definition in a separate local directory.

```bash
hf download google-bert/bert-base-uncased tokenizer.json --local-dir ./tokenizer-lab
```

**Change** · Confirm that the tiny encoder runs without accessing the Hub.

```bash
HF_HUB_OFFLINE=1 python encoder.py
```

**Check** · Inspect the default hidden width without instantiating a model.

```bash
python -c 'import transformers as tr; print(tr.BertConfig().hidden_size)'
```

**Check** · Override a configuration field before allocating weights.

```bash
python -c 'import transformers as tr; print(tr.BertConfig(num_hidden_layers=2).num_hidden_layers)'
```

**Change** · Remove the active stored login. Environment tokens may still override local state.

```bash
hf auth logout
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install transformers==5.24.1 tokenizers==0.23.3 huggingface-hub==1.33.0 torch==2.8.0
```

### 1. Build a local vocabulary

Train a small word-level tokenizer entirely in memory. Reserve an unknown token and use it to handle unseen input. This verifies tokenization without downloading a pretrained checkpoint.

Save as tokenize.py and run python tokenize.py.

```python
from tokenizers import Tokenizer, models, pre_tokenizers, trainers

tok = Tokenizer(models.WordLevel(unk_token="[UNK]"))
tok.pre_tokenizer = pre_tokenizers.Whitespace()
trainer = trainers.WordLevelTrainer(special_tokens=["[UNK]"])
tok.train_from_iterator(["blue sky", "green grass"], trainer)
out = tok.encode("blue ocean")
assert out.tokens == ["blue", "[UNK]"]
print(out.tokens, out.ids)
```

> **Expected result** · The unseen word maps to the unknown token.

### 2. Run a tiny BERT forward pass

Use random weights to test input dimensions and padding masks independently of model quality. Four attention heads divide the 16-dimensional hidden state evenly.

Save as encoder.py and run python encoder.py.

```python
import torch
from transformers import BertConfig, BertModel

cfg = BertConfig(vocab_size=12, hidden_size=16, num_hidden_layers=1,
                 num_attention_heads=4, intermediate_size=32)
net = BertModel(cfg).eval()
ids = torch.tensor([[2, 3, 0]])
with torch.no_grad():
    h = net(input_ids=ids, attention_mask=ids.ne(0).long()).last_hidden_state
assert tuple(h.shape) == (1, 3, 16)
print(tuple(h.shape))
```

> **Expected result** · One sequence of length three produces a 1 × 3 × 16 tensor.

### 3. Exclude padding from pooled features

Expand a binary attention mask across hidden dimensions before summing. Clamp the denominator so an all-padding row cannot cause division by zero.

Save as pool.py and run python pool.py.

```python
import torch

hidden = torch.tensor([[[1., 2.], [3., 4.], [99., 99.]]])
mask = torch.tensor([[1, 1, 0]]).unsqueeze(-1)
pooled = (hidden * mask).sum(1) / mask.sum(1).clamp_min(1)
torch.testing.assert_close(pooled, torch.tensor([[2., 3.]]))
print(pooled)
```

> **Expected result** · The large padding values contribute nothing to the mean.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `BertConfig` | Model dimensions |
| `BertModel` | Encoder without a task head |
| `attention_mask` | Identify non-padding positions |
| `last_hidden_state` | Contextual vector per token |
| `save_pretrained` | Save configuration and weights |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
transformers>=4.48,<5
torch==2.8.0
```

## Worked example

### `encode.py`

```python
import torch
from transformers import BertConfig, BertModel

torch.manual_seed(4)
vocab = {"[PAD]": 0, "[UNK]": 1, "cloud": 2, "ai": 3, "notes": 4}
def batch(texts):
    rows = [[vocab.get(w, 1) for w in t.lower().split()] for t in texts]
    width = max(map(len, rows))
    ids = torch.tensor([r + [0] * (width - len(r)) for r in rows])
    return ids, ids.ne(0).long()

config = BertConfig(vocab_size=len(vocab), hidden_size=24,
                    num_hidden_layers=1, num_attention_heads=3,
                    intermediate_size=48, pad_token_id=0)
model = BertModel(config).eval()

@torch.inference_mode()
def pool(encoder, texts):
    ids, mask = batch(texts)
    hidden = encoder(input_ids=ids, attention_mask=mask).last_hidden_state
    weights = mask.unsqueeze(-1)
    return (hidden * weights).sum(1) / weights.sum(1).clamp(min=1)

if __name__ == "__main__":
    print(batch(["cloud notes", "ai"]))
    print(pool(model, ["cloud notes", "ai"]).shape)
    model.save_pretrained("tiny-bert")
```

```bash
python encode.py
```

The second sentence receives a zero padding ID and a mask of [1, 0]. The encoder produces two token positions per row. Masked pooling reduces the output to two vectors of length 24.

## Verify the result

### `check.py`

```python
import torch
from transformers import BertModel
from encode import pool

saved = BertModel.from_pretrained("tiny-bert", local_files_only=True).eval()
alone = pool(saved, ["ai"])[0]
padded = pool(saved, ["ai", "cloud notes"])[0]
torch.testing.assert_close(alone, padded, atol=1e-5, rtol=1e-5)
print("Padding invariant", alone.shape)
```

```bash
python check.py
```

Run encode.py first. The vector for ai should agree whether it is alone or padded beside a longer sentence. Evaluation mode turns off dropout.

## Practice exercise

Print the IDs for an unseen word. Before using a pretrained checkpoint, replace the toy vocabulary with its matching tokenizer and preserve the checkpoint’s special tokens.

## Troubleshooting

**Hidden size error** — Choose a hidden size divisible by the number of attention heads.

**Empty batch** — Reject empty input lists and all-empty text batches before calculating the maximum token width.

## Official documentation

[Hugging Face Transformers reference](https://huggingface.co/docs/transformers/model_doc/bert)


## Practice lab

### A short sentence changes in a longer batch

Keep the weights fixed and compare one input alone and with padding. Inspect token IDs, attention masks and pooling denominators. Disable dropout for the comparison. Test a sentence containing an unknown token separately from an empty input.

## Hugging Face Transformers reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Fast tokenizers

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/fast_tokenizers.md)

### Tokenizers

A tokenizer converts text into tensors, which are the inputs to a model. It normalizes and splits text, applies the tokenization algorithm, adds special tokens, and decodes output ids back into text.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer("Sphinx of black quartz, judge my vow.", return_tensors="pt")
{
    'input_ids': tensor([[     2, 235277,  82913,    576,   2656,  30407, 235269,  11490,    970,  29871, 235265]]),
    'attention_mask': tensor([[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]])
}
```

### Load a tokenizer

Load a tokenizer with the [`AutoTokenizer`] class or a model-specific tokenizer class.

Loading with [`AutoTokenizer`] is the recommended approach.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
```

A model-specific tokenization class is a pre-configured [`TokenizersBackend`] that uses the exact tokenization configuration (normalizer, pre-tokenizer, special token conventions, etc.) a model was trained with.

Use a model-specific class to initialize an empty tokenizer for training or to pass model-specific arguments like vocab or merges (see the Customizing tokenizers guide to learn how). An empty tokenizer is minimal and only contains a model's special tokens like , , or .

```py
from transformers import GemmaTokenizer

tokenizer = GemmaTokenizer()
corpus = [
    ["Sphinx of black quartz, judge my vow."],
    ["Pack my box with five dozen liquor jugs."],
    ["How vexingly quick daft zebras jump!"],
]
new_tokenizer = tokenizer.train_new_from_iterator(corpus, vocab_size=1000)
```

### Encode and decode

The [`TokenizersBackend.call`] method encodes text or a batch of text into `input_ids`, `attention_mask`, and other model inputs. It also controls padding, truncation, and special token insertion.

[`TokenizersBackend.encode`] is similar but only returns the `input_ids`.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
input_ids = tokenizer.encode("Sphinx of black quartz, judge my vow.")
[2, 235277, 82913, 576, 2656, 30407, 235269, 11490, 970, 29871, 235265]
```

[`TokenizersBackend.decode`] converts a single sequence or batch of tokenized `input_ids` back to text.

```py
tokenizer.decode(input_ids)
'<bos>Sphinx of black quartz, judge my vow.'
```

[`TokenizersBackend.decode`] preserves the exact tokenization spacing. Set `clean_up_tokenization_spaces` to remove spaces before punctuation, and `skip_special_tokens` to strip special tokens from the output.

```py
tokenizer.decode(input_ids, skip_special_tokens=True)
'Sphinx of black quartz, judge my vow.'
```

### Special tokens

Special tokens mark structural boundaries in a sequence, like the beginning-of-sequence or padding positions. Each model defines its own set of special tokens. The tokenizer adds them when you call it.

```py
input_ids = tokenizer.encode("Sphinx of black quartz, judge my vow.")
[2, 235277, 82913, 576, 2656, 30407, 235269, 11490, 970, 29871, 235265]
tokenizer.decode(input_ids)
'<bos>Sphinx of black quartz, judge my vow.'
```

Register additional named special tokens with the `extra_special_tokens` argument. Multimodal models use them as placeholders for images, video, or audio.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained(
    "google/gemma-3-4b-pt",
    extra_special_tokens={"image_token": "<image>"}
)
```

### Batch processing

Batch processing tokenizes multiple sequences in a single call. [`TokenizersBackend`] handles large batches faster because its Rust-based backend parallelizes work across threads.

Batch processing requires all sequences to share the same length. Padding and truncation are strategies to handle varying-length sequences.

### Padding

Padding appends special tokens so shorter sequences match the longest sequence in a batch. The attention mask marks padding positions as `0` so the model ignores them. Set `padding=True` to pad to the longest sequence or pass `max_length` to pad to a fixed size.

Large language models pad on the *left* side to avoid disrupting generation, which predicts the next token from the *right* side.

### Truncation

Truncation clips tokens so a sequence fits within a maximum length. Set `truncation=True` and specify `max_length` to enable it.

Padding and truncation work together. Short sequences gain padding tokens while long sequences lose trailing tokens. Together, they produce a packed rectangular tensor.

### Backends

Each model tokenizer is defined in a single file and supports four tokenization backends.

All backends inherit from [`PreTrainedTokenizerBase`] and share the same APIs for encoding, decoding, padding, truncation, saving, and loading. The difference is which tokenization pipeline runs underneath.

It reads the `tokenizer_config.json` file for the `tokenizer_class` field.

### Fallback to TokenizersBackend

Some models do not a dedicated tokenizer class, and some checkpoints have a `tokenizer_class` that doesn't match their actual `tokenizer.json` file. [`AutoTokenizer`] handles both cases by loading the pipeline from `tokenizer.json` through the generic [`TokenizersBackend`]. It prioritizes the serialized tokenizer over the class name from the Hub, which fixes issues like when a mismatched `tokenizer_class` produces incorrect token ids.

A checkpoint resolves to a generic `TokenizersBackend` for one of three reasons.

The affected model types and checkpoints grow as configs are corrected on the Hub. For the current set, see the `MODELS_WITH_INCORRECT_HUB_TOKENIZER_CLASS` and `MODEL_IDS_TO_TOKENIZERS_BACKEND` definitions in tokenization_auto.py.

The fallback is automatic and doesn't change how you call [`AutoTokenizer.from_pretrained`]. The resulting tokenizer encodes and decodes exactly as `tokenizer.json` specifies.

Check which backend a tokenizer is using with the `backend` property.

### Inspect the tokenizer architecture

Inspect a tokenizer's internal components (normalizer, pre-tokenizer, model, decoder) with the `_tokenizer` attribute.

### Resources

The Tokenization in Transformers v5 post discusses the motivation behind the new tokenization backends.

Review the migration guide for an overview of the tokenization changes.

## Generation features

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/generation_features.md)

The [`GenerationMixin.generate`] API supports a couple features for building applications on top of it.

This guide will show you how to use these features.

### Streaming

Streaming starts returning text as soon as it is generated so you don't have to wait to see the entire generated response all at once. It is important in user-facing applications because it reduces perceived latency and allows users to see the generation progression.

Create an instance of [`TextStreamer`] with the tokenizer. Pass [`TextStreamer`] to the `streamer` parameter in [`GenerationMixin.generate`] to stream the output one word at a time.

### Watermarking

Watermarking is useful for detecting whether text is generated. The watermarking strategy in Transformers randomly "colors" a subset of the tokens green. When green tokens are generated, they have a small bias added to their logits, and a higher probability of being generated. You can detect generated text by comparing the proportion of green tokens to the amount of green tokens typically found in human-generated text.

Watermarking is supported for any generative model in Transformers and doesn't require an extra classification model to detect the watermarked text.

The [`WatermarkDetector`] class detects the proportion of green tokens in generated text, which is why it is recommended to strip the prompt text, if it is much longer than the generated text. Padding can also have an effect on [`WatermarkDetector`].

```py
from transformers import AutoTokenizer, AutoModelForCausalLM, WatermarkDetector, WatermarkingConfig

model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
tokenizer.pad_token_id = tokenizer.eos_token_id
tokenizer.padding_side = "left"

inputs = tokenizer(["This is the beginning of a long story", "Alice and Bob are"], padding=True, return_tensors="pt")
input_len = inputs["input_ids"].shape[-1]

watermarking_config = WatermarkingConfig(bias=2.5, seeding_scheme="selfhash")
out = model.generate(**inputs, watermarking_config=watermarking_config, do_sample=False, max_length=20)
```

Create an instance of [`WatermarkDetector`] and pass the model output to it to detect whether the text is machine-generated. The [`WatermarkDetector`] must have the same [`WatermarkingConfig`] used during generation.

```py
detector = WatermarkDetector(model_config=model.config, device="cpu", watermarking_config=watermarking_config)
detection_out = detector(out, return_dict=True)
detection_out.prediction
array([True, True])
```

## Generation strategies

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/generation_strategies.md)

A decoding strategy informs how a model should select the next generated token. There are many types of decoding strategies, and choosing the appropriate one has a significant impact on the quality of the generated text.

This guide will help you understand the different decoding strategies available in Transformers and how and when to use them.

### Basic decoding methods

These are well established decoding methods, and should be your starting point for text generation tasks.

### Greedy search

Greedy search is the default decoding strategy. It selects the next most likely token at each step. Unless specified in [`GenerationConfig`], this strategy generates a maximum of 20 new tokens.

Greedy search works well for tasks with relatively short outputs where creativity is not a priority. However, it breaks down when generating longer sequences because it begins to repeat itself.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

device = Accelerator().device

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(device)

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype=torch.float16).to(device)
# explicitly set to default length because Llama2 generation length is 4096
outputs = model.generate(**inputs, max_new_tokens=20)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
'Hugging Face is an open-source company that provides a suite of tools and services for building, deploying, and maintaining natural language processing'
```

### Sampling

Sampling, or multinomial sampling, randomly selects a token based on the probability distribution over the entire model's vocabulary (as opposed to the most likely token, as in greedy search). This means every token with a non-zero probability has a chance to be selected. Sampling strategies reduce repetition and can generate more creative and diverse outputs.

Enable multinomial sampling with `do_sample=True` and `num_beams=1`.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

device = Accelerator().device

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(device)

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype=torch.float16).to(device)
# explicitly set to 100 because Llama2 generation length is 4096
outputs = model.generate(**inputs, max_new_tokens=50, do_sample=True, num_beams=1)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
'Hugging Face is an open-source company 🤗\nWe are open-source and believe that open-source is the best way to build technology. Our mission is to make AI accessible to everyone, and we believe that open-source is the best way to achieve that.'
```

### Beam search

Beam search keeps track of several generated sequences (beams) at each time step. After a certain number of steps, it selects the sequence with the highest *overall* probability. Unlike greedy search, this strategy can "look ahead" and pick a sequence with a higher probability overall even if the initial tokens have a lower probability. It is best suited for input-grounded tasks, like describing an image or speech recognition. You can also use `do_sample=True` with beam search to sample at each step, but beam search will still greedily prune out low probability sequences between steps.

Check out the beam search visualizer to see how beam search works.

Enable beam search with the `num_beams` parameter (should be greater than 1 otherwise it's equivalent to greedy search).

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

device = Accelerator().device

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(device)

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype=torch.float16).to(device)
# explicitly set to 100 because Llama2 generation length is 4096
outputs = model.generate(**inputs, max_new_tokens=50, num_beams=2)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
"['Hugging Face is an open-source company that develops and maintains the Hugging Face platform, which is a collection of tools and libraries for building and deploying natural language processing (NLP) models. Hugging Face was founded in 2018 by Thomas Wolf']"
```

### Custom generation methods

We enable custom generation methods through model repositories, assuming a specific model tag and file structure (see subsection below). This feature is an extension of custom modeling code and, like such, requires setting `trust_remote_code=True`.

If a model repository holds a custom generation method, the easiest way to try it out is to load the model and generate with it:

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

# `transformers-community/custom_generate_example` holds a copy of `Qwen/Qwen2.5-0.5B-Instruct`, but
# with custom generation code -> calling `generate` uses the custom generation method!
tokenizer = AutoTokenizer.from_pretrained("transformers-community/custom_generate_example")
model = AutoModelForCausalLM.from_pretrained(
    "transformers-community/custom_generate_example", device_map="auto", trust_remote_code=True
)

inputs = tokenizer(["The quick brown"], return_tensors="pt").to(model.device)
# The custom generation method is a minimal greedy decoding implementation. It also prints a custom message at run time.
gen_out = model.generate(**inputs)
# you should now see its custom message, "✨ using a custom generation method ✨"
print(tokenizer.batch_decode(gen_out, skip_special_tokens=True))
'The quick brown fox jumps over a lazy dog, and the dog is a type of animal. Is'
```

Model repositories with custom generation methods have a special property: their generation method can be loaded from any model through [`GenerationMixin.generate`]'s `custom_generate` argument. This means anyone can create and share their custom generation method to potentially work with any Transformers model, without requiring users to install additional Python packages.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct", device_map="auto")

inputs = tokenizer(["The quick brown"], return_tensors="pt").to(model.device)
# `custom_generate` replaces the original `generate` by the custom generation method defined in
# `transformers-community/custom_generate_example`
gen_out = model.generate(**inputs, custom_generate="transformers-community/custom_generate_example", trust_remote_code=True)
print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
'The quick brown fox jumps over a lazy dog, and the dog is a type of animal. Is'
```

You should read the `README.md` file of the repository containing the custom generation strategy to see what the new arguments and output type differences are, if they exist. Otherwise, you can assume it works like the base [`GenerationMixin.generate`] method.

You can find all custom generation methods by searching for their custom tag., `custom_generate`.

Consider the Hub repository transformers-community/custom_generate_example as an example. The `README.md` states that it has an additional input argument, `left_padding`, which adds a number of padding tokens before the prompt.

```py
gen_out = model.generate(
    **inputs, custom_generate="transformers-community/custom_generate_example", trust_remote_code=True, left_padding=5
)
print(tokenizer.batch_decode(gen_out)[0])
'<|endoftext|><|endoftext|><|endoftext|><|endoftext|><|endoftext|>The quick brown fox jumps over the lazy dog.\n\nThe sentence "The quick'
```

If the custom method has pinned Python requirements that your environment doesn't meet, you'll get an exception about missing requirements. For instance, transformers-community/custom_generate_bad_requirements has an impossible set of requirements defined in its `custom_generate/requirements.txt` file, and you'll see the error message below if you try to run it.

Updating your Python requirements accordingly will remove this error message.

### Creating a custom generation method

To create a new generation method, you need to create a new Model repository and push a few files into it.

The model you've designed your generation method with.

`custom_generate/generate.py`, which contains all the logic for your custom generation method.

`custom_generate/requirements.txt`, used to optionally add new Python requirements and/or lock specific versions to correctly use your method.

`README.md`, where you should add the `custom_generate` tag and document any new arguments or output type differences of your custom method here.

After you've added all required files, your repository should look like this

### Adding the base model

If you simply want to copy an existing model, you can do

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("source/model_repo")
model = AutoModelForCausalLM.from_pretrained("source/model_repo")
tokenizer.save_pretrained("your/generation_method", push_to_hub=True)
model.save_pretrained("your/generation_method", push_to_hub=True)
```

### generate.py

This is the core of your generation method. It *must* contain a method named `generate`, and this method *must* contain a `model` argument as its first argument. `model` is the model instance, which means you have access to all attributes and methods in the model, including the ones defined in [`GenerationMixin`] (like the base `generate` method).

`generate.py` must be placed in a folder named `custom_generate`, and not at the root level of the repository. The file paths for this feature are hardcoded.

Under the hood, when the base [`GenerationMixin.generate`] method is called with a `custom_generate` argument, it first checks its Python requirements (if any), then locates the custom `generate` method in `generate.py`, and finally calls the custom `generate`. All received arguments and `model` are forwarded to your custom `generate` method, with the exception of the arguments used to trigger the custom generation (`trust_remote_code` and `custom_generate`).

Follow the recommended practices below to ensure your custom generation method works as expected.

Feel free to reuse the logic for validation and input preparation in the original [`GenerationMixin.generate`].

Pin the `transformers` version in the requirements if you use any private method/attribute in `model`.

Consider adding model validation, input validation, or even a separate test file to help users sanity-check your code in their environment.

Only relative imports from the same-level `custom_generate` folder are supported. Parent/sibling folder imports are not valid. The `custom_generate` argument also works locally with any directory that contains a `custom_generate` structure, which is the recommended workflow for developing your custom generation method.

Loading a local directory still executes its `custom_generate/generate.py`, so it requires `trust_remote_code=True` just like a Hub repository. Only pass `trust_remote_code=True` for code you've written or reviewed.

### requirements.txt

You can optionally specify additional Python requirements in a `requirements.txt` file inside the `custom_generate` folder. These are checked at runtime and an exception will be thrown if they're missing, nudging users to update their environment accordingly.

### README.md

The root level `README.md` in the model repository usually describes the model therein. However, since the focus of the repository is the custom generation method, we highly recommend to shift its focus towards describing the custom generation method. In addition to a description of the method, we recommend documenting any input and/or output differences to the original [`GenerationMixin.generate`]. This way, users can focus on what's new, and rely on Transformers docs for generic implementation details.

Document input and output differences in [`GenerationMixin.generate`].

Add self-contained examples to enable quick experimentation.

Describe soft-requirements such as if the method only works well with a certain family of models.

If you're adding a new decoding loop, you might want to preserve the input preparation present in `generate` (batch expansion, attention masks, logits processors, stopping criteria, etc.). You can also pass a callable to `custom_generate` to reuse [`GenerationMixin.generate`]'s full preparation pipeline while overriding only the decoding loop.

If you publish a `custom_generate` repository, your `generate` implementation can itself define a callable and pass it to `model.generate()`. This lets you customize the decoding loop while still benefiting from Transformers' built-in input preparation logic.

### Finding custom generation methods

Custom generation methods - Tutorials -- a collection of reference implementations for methods that previously were part of `transformers`, as well as tutorials for `custom_generate`.

## Installation

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/installation.md)

Transformers works with PyTorch. It has been tested on Python 3.11+ and PyTorch 2.6+.

### Virtual environment

uv is an extremely fast Rust-based Python package and project manager and requires a virtual environment by default to manage different projects and avoids compatibility issues between dependencies.

It can be used as a drop-in replacement for pip, but if you prefer to use pip, remove `uv` from the commands below.

Refer to the uv installation docs to install uv.

### Python

Install Transformers with the following command.

uv is a fast Rust-based Python package and project manager.

To install Transformers with PyTorch for NVIDIA GPU (CUDA), install the appropriate CUDA drivers for PyTorch.

Run the command below to check if your system detects an NVIDIA GPU.

```bash
nvidia-smi
```

To install Transformers with PyTorch on NVIDIA Spark devices (such as an RTX Spark laptop) running ARM64, install PyTorch from the NVIDIA PyPI index. These devices require NVIDIA's ARM64 builds of PyTorch, which are not available on the default PyPI index or the standard PyTorch wheel index.

Install PyTorch from the NVIDIA PyPI index, then install Transformers.

```bash
uv pip install torch --index-url https://pypi.nvidia.com
uv pip install transformers
```

To install a CPU-only version of Transformers, run the following command.

```bash
uv pip install torch --index-url https://download.pytorch.org/whl/cpu
uv pip install transformers
```

To install Transformers with PyTorch for Intel GPU (XPU), install the appropriate Intel GPU (XPU) drivers for PyTorch and add the Intel GPU (XPU) PyTorch index URL.

After installing the drivers, run the command below to check if your system detects an Intel GPU.

```bash
xpu-smi
```

Test whether the install was successful with the following command. It should return a label and score for the provided text.

```bash
python -c "from transformers import pipeline; print(pipeline('sentiment-analysis')('hugging face is the best'))"
[{'label': 'POSITIVE', 'score': 0.9998704791069031}]
```

### Source install

Installing from source installs the *latest* version rather than the *stable* version of the library. It ensures you have the most up-to-date changes in Transformers and it's useful for experimenting with the latest features or fixing a bug that hasn't been officially released in the stable version yet.

The downside is that the latest version may not always be stable. If you encounter any problems, please open a GitHub Issue so we can fix it as soon as possible.

Install from source with the following command.

```bash
uv pip install git+https://github.com/huggingface/transformers
```

Check if the install was successful with the command below. It should return a label and score for the provided text.

### Editable install

An editable install is useful if you're developing locally with Transformers. It links your local copy of Transformers to the Transformers repository instead of copying the files. The files are added to Python's import path.

```bash
git clone https://github.com/huggingface/transformers.git
cd transformers
uv pip install -e .
```

You must keep the local Transformers folder to keep using it.

Update your local version of Transformers with the latest changes in the main repository with the following command.

```bash
cd ~/transformers/
git pull
```

### conda

conda is a language-agnostic package manager. Install Transformers from the conda-forge channel in your newly created virtual environment.

### Set up

After installation, you can configure the Transformers cache location or set up the library for offline usage.

### Cache directory

When you load a pretrained model with [`PreTrainedModel.from_pretrained`], the model is downloaded from the Hub and locally cached.

If you pass a commit hash, Transformers uses the local cache for that commit's files and does not re-check the Hub for each one (including files that are known to be missing). This is the default behavior when no revision is specified.

If you pass a branch or tag, Transformers contacts the Hub once at the start of the load to pick the commit, then uses the cache the same way for that commit's files.

Cache a model in a different directory by changing the path in the following shell environment variables (listed by priority).

XDG_CACHE_HOME + `/huggingface` (only if `HF_HOME` is not set)

### Offline mode

To use Transformers in an offline or firewalled environment requires the downloaded and cached files ahead of time. Download a model repository from the Hub with the [`huggingface_hub.snapshot_download`] method.

Refer to the Download files from the Hub guide for more options for downloading files from the Hub. You can download files from specific revisions, download from the CLI, and even filter which files to download from a repository.

Set the environment variable `HF_HUB_OFFLINE=1` to prevent HTTP calls to the Hub when loading a model.

Another option for only loading cached files is to set `local_files_only=True` in [`PreTrainedModel.from_pretrained`].

Offline mode (or `local_files_only=True`) can still turn a branch or tag into a commit if an earlier online load saved that mapping in the cache. If the mapping was never saved, Transformers keeps the branch or tag you asked for and continues with the regular offline load. You get the same cache hits or missing-file errors as a normal offline load.

## Kv cache

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/kv_cache.md)

### Cache strategies

The key-value (KV) vectors are used to calculate attention scores. For autoregressive models, KV scores are calculated *every* time because the model predicts one token at a time. Each prediction depends on the previous tokens, which means the model performs the same computations each time.

A KV *cache* stores these calculations so they can be reused without recomputing them. Efficient caching is crucial for optimizing model performance because it reduces computation time and improves response rates. Refer to the Caching doc for a more detailed explanation about how a cache works.

Transformers offers several [`Cache`] classes that implement different caching mechanisms. Some of these [`Cache`] classes are optimized to save memory while others are designed to maximize generation speed. Refer to the table below to compare cache types and use it to help you select the best cache for your use case.

This guide introduces you to the different [`Cache`] classes and shows you how to use them for generation.

### Default cache

The [`DynamicCache`] is the default cache class for all models. It allows the cache size to grow dynamically in order to store an increasing number of keys and values as generation progresses.

Note that for models using sliding window attention (Mistral, Gemma2,...) or chunked attention (Llama4), the cache will stop growing when the layers using these types of attention have reached their maximum size (the sliding window or chunk size).

Disable the cache by configuring `use_cache=False` in [`GenerationMixin.generate`].

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

model.generate(**inputs, do_sample=False, max_new_tokens=20, use_cache=False)
```

Cache classes can also be initialized first before calling and passing it to the models [`generation.GenerateDecoderOnlyOutput#cache`] parameter. This can be useful for more fine-grained control, or more advanced usage such as context caching.

In most cases, it's easier to define the cache strategy in the [`GenerationConfig#cache_implementation`] parameter.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, DynamicCache

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

cache = DynamicCache(config=model.config)
out = model.generate(**inputs, do_sample=False, max_new_tokens=20, cache=cache)
```

### Fixed-size cache

The default [`DynamicCache`] prevents you from taking advantage of most just-in-time (JIT) optimizations because the cache size isn't fixed. JIT optimizations enable you to minimize latency at the expense of memory usage. All of the following cache types are compatible with JIT optimizations like torch.compile to accelerate generation.

A fixed-size cache ([`StaticCache`]) pre-allocates a specific maximum cache size for the kv pairs. You can generate up to the maximum cache size without needing to modify it. However, having a fixed (usually large) size for the key/value states means that while generating, a lot of tokens will actually be masked as they should not take part in the attention. So this trick allows to easily `compile` the decoding stage, but it incurs a waste of tokens in the attention computation. As all things, it's then a trade-off which should be very good if you generate with several sequence of more or less the same lengths, but may be sub-optimal if you have for example 1 very large sequence, and then only short sequences (as the fix cache size would be large, a lot would be wasted for the short sequences). Make sure you understand the impact if you use it!

As for [`DynamicCache`], note that for models using sliding window attention (Mistral, Gemma2,...) or chunked attention (Llama4), the cache will never be larger than the sliding window/chunk size on layers using these types of attention, even if the maximum length specified is larger.

You can enable [`StaticCache`] by configuring `cache_implementation="static"` in [`GenerationMixin.generate`]. This will also turn on automatic `compilation` of the decoding stage for greedy, sample and assisted decoding strategies.

For assisted decoding, the support of static caches is limited to only a few classes of layer types, because the rejected draft tokens must be rolled back in place, which only works as long as no state was evicted from the cache. For example, a sliding window layer is only usable while the number of processed tokens is smaller than the window, otherwise older tokens start to get evicted from the cache, and since its size must be static, we cannot momentarily keep the additional states in memory the same way we do for a [`DynamicCache`] with a sliding window layer.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("Hello, my name is", return_tensors="pt").to(model.device)

out = model.generate(**inputs, do_sample=False, max_new_tokens=20, cache_implementation="static")
tokenizer.batch_decode(out, skip_special_tokens=True)[0]
"Hello, my name is [Your Name], and I am a [Your Profession] with [Number of Years] of"
```

### Keep generation tensors on CPU

Compiler backends like Neuron and TPU trace your model into a fixed computation graph. The generation loop maintains tensors (output sequence, `attention_mask`, `position_ids`) that grow by one token each step. The compiler retraces the graph whenever these tensors change shape on the accelerator, which slows generation.

[`GenerationMixin.generate`] moves only the tensors that `forward` consumes onto the model device, right before each `forward` call. The output is moved back to match the device of the input. Pass your inputs on CPU to keep the loop's growing tensor bookkeeping off the accelerator. The compiled graph stays stable, and because the output follows the input device, the generated output stays on CPU.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", device_map="auto")

# leave the inputs on CPU instead of calling .to(model.device).
inputs = tokenizer("The French Bread Law states", return_tensors="pt")

# generate runs forward on the model device but returns the output on the input_ids device.
output = model.generate(**inputs, do_sample=False, max_new_tokens=20)
print(output.device)
cpu
```

### Cache offloading

The KV cache can occupy a significant portion of memory and become a bottleneck for long-context generation. Memory efficient caches focus on trading off speed for reduced memory usage. This is especially important for large language models (LLMs) and if your hardware is memory constrained.

Offloading the cache saves GPU memory by moving the KV cache for model layers except one to the CPU. Only the current layer cache is maintained on the GPU during a models `forward` iteration over the layers. It will asynchronously prefetch the next layer's cache, and send back the current layer's cache back to the CPU after attention computation.

You may want to consider offloading if you have a small GPU and you're getting out-of-memory (OOM) errors.

You may notice a small degradation in generation throughput compared to a full on-device cache, depending on your model and generation choices (context size, number of generated tokens, number of beams, etc.). This is because moving the key/value states back and forth requires some work.

Note that the 2 [`Cache`] classes mentioned above have an additional option when instantiating them directly, `offload_only_non_sliding`. This additional argument decides if the layers using sliding window/chunk attention (if any), will be offloaded as well. Since these layers are usually short anyway, it may be better to avoid offloading them, as offloading may incur a speed penalty. By default, this option is `False` for [`DynamicCache`], and `True` for [`StaticCache`].

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

ckpt = "microsoft/Phi-3-mini-4k-instruct"
tokenizer = AutoTokenizer.from_pretrained(ckpt)
model = AutoModelForCausalLM.from_pretrained(ckpt, dtype=torch.float16, device_map="auto")
inputs = tokenizer("Fun fact: The shortest", return_tensors="pt").to(model.device)

out = model.generate(**inputs, do_sample=False, max_new_tokens=23, cache_implementation="offloaded")
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
Fun fact: The shortest war in history was between Britain and Zanzibar on August 27, 1896.
```

### Quantized cache

`quanto` supports int2 and int4 datatypes. This is the default quantization backend.

`fp8` stores the KV values in 8-bit floating point (`float8_e4m3fn`). It requires no extra dependency, and quantizes per-tensor rather than per-group, so it rejects `nbits`, `axis_key`, `axis_value`, `q_group_size` and `residual_length`.

Quantizing the cache can harm latency if the context length is short and there is enough GPU memory available for generation without enabling cache quantization. Try to find a balance between memory efficiency and latency.

Enable [`QuantizedCache`] by configuring `cache_implementation="quantized"` in [`GenerationConfig`]. The quantization backend, along with any additional quantization parameters, are specified in the `cache_config` dict passed to [`GenerationMixin.generate`]. You should use the default values for these additional parameters unless you're running out-of-memory. In that case, consider decreasing the residual length.

For the `hqq` backend, we recommend setting the `axis_key` and `axis_value` parameters to `1`.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

out = model.generate(
    **inputs,
    do_sample=False,
    max_new_tokens=20,
    cache_implementation="quantized",
    cache_config={
        "nbits": 4,
        "backend": "hqq",
        "axis_key": 1,
        "axis_value": 1
    }
)
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
I like rock music because it's loud and energetic. It's a great way to express myself and rel
```

For the `quanto` backend, we recommend setting the `axis_key` and `axis_value` parameters to `0`.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

out = model.generate(
    **inputs,
    do_sample=False,
    max_new_tokens=20,
    cache_implementation="quantized",
    cache_config={
        "nbits": 4,
        "backend": "quanto",
        "axis_key": 0,
        "axis_value": 0
    }
)
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
I like rock music because it's loud and energetic. It's a great way to express myself and rel
```

The `fp8` backend does not take any additional parameter, and raises if it is given one of the group-wise ones.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-4B-Instruct-2507")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-4B-Instruct-2507", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

out = model.generate(**inputs, do_sample=False, max_new_tokens=20, cache_implementation="quantized", cache_config={"backend": "fp8"})
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
I like rock music because it is powerful and emotional. I also like classical music because it is elegant and sophisticated. I enjoy
```

### Model-specific caches

Models with linear-attention or state-space layers, such as Mamba, Jamba, and Qwen3-Next, don't store kv pairs in those layers. They store a convolution state and a recurrent state instead. [`DynamicCache`] and [`StaticCache`] create the matching layer type for each layer from the model config, so these models work with the cache classes above.

## Model memory anatomy

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/model_memory_anatomy.md)

### GPU memory usage

Training a 4B parameter model in mixed precision on a batch size of 16 requires roughly 85GB of GPU memory. Understanding what occupies GPU memory and the compute operations that occur during training help identify where you can reduce your memory usage.

GPU memory holds two categories of things: stored tensors and the ops that process them.

### Tensors

Training requires and produces many tensor types that need to be stored.

Model weights are stored on the GPU. In mixed precision training, two copies of the weights are required - one in fp16 for the forward/backward pass and one in fp32 as the "main copy" for stable weight updates. This equates to 6 bytes per parameter.

Optimizer states such as Adam store two extra tensors per parameter, the momentum and variance, which are both in fp32. That's an additional 8 bytes per parameter.

You could use a different optimizer like a quantized version of Adam from bitsandbytes to compress it to 2 bytes per parameter.

Gradient tensors are computed for each parameter in the backward pass. This is kept in fp32 so that's 4 bytes per parameter.

Forward activations are computed in the forward pass and cached for the backward pass to compute the gradients. These activations vary in size with batch size, sequence length, model depth, and hidden size. This is why batch size or sequence length can exhaust GPU memory even if the model itself fits.

Temporary tensors are created by ops like softmax and matrix multiplications and released after each op. If the peak of a single op is very intensive, it can create a temporary spike that causes you to run out of memory.

Some features add their own overhead. For example, beam search maintains multiple outputs, and embedding tables for large vocabularies can be very large.

### Ops

There are three main types of training ops.

Matrix multiplications (matmuls) are the main op type, covering linear layers, QKV projections, attention output projections, and FFN layers. The main memory hogs are the attention score matrices which grow with the square of the sequence length. This is why long sequences are so expensive and different attention backends exist to avoid materializing the full matrix in memory.

Reduction ops, like softmax and layer norm, read a full tensor, compute a statistic across a dimension, and then read the tensor again to apply it. This requires accessing memory multiple times per operation.

Element-wise ops, like activations and dropout, apply a function to each element independently and their memory usage is proportional to tensor size.

## Peft

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/peft.md)

### Parameter-efficient fine-tuning

Parameter-efficient fine-tuning (PEFT) methods only fine-tune a small number of extra model parameters (adapters) on top of a pretrained model. Because only adapter parameters are updated, the optimizer tracks far fewer gradients and states, reducing memory usage significantly. Adapters are lightweight, making them convenient to share, store, and load.

Transformers integrates directly with the PEFT library through [`integrations.PeftAdapterMixin`], added to all [`PreTrainedModel`] classes. You can load, add, train, switch, and delete adapters without wrapping your model in a separate [`peft.PeftModel`]. All non-prompt-learning PEFT methods are supported (LoRA, IA3, AdaLoRA). Prompt-based methods like prompt tuning and prefix tuning require using the PEFT library directly.

Install PEFT to get started. The integration requires `peft &gt;= 0.20.0`.

```shell
pip install -U peft
```

### Add an adapter

Create a PEFT config, like [`peft.LoraConfig`] for example, and attach it to a model with [`integrations.PeftAdapterMixin.add_adapter`].

```py
from peft import LoraConfig, TaskType
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-2-2b")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    inference_mode=False,
    r=8,
    lora_alpha=32,
    lora_dropout=0.1,
)

model.add_adapter(lora_config, adapter_name="my_adapter")
```

### Fully fine-tuning specific layers

To train additional modules alongside an adapter (for example, the language model head), specify them in `modules_to_save`. `modules_to_save` specifies layers that are fully fine-tuned alongside the adapter, so *all* of their parameters are updated. This is useful when certain layers need updates, for example the language model head (`lm_head`), when adapting a causal LM for sequence classification.

### Choosing which layers to adapt

For common architectures (Llama, Gemma, Qwen, etc.), PEFT has predefined default targets (like `q_proj` and `v_proj`), so you don't need to specify `target_modules`. If you want to target different layers, or the model doesn't have predefined targets, pass `target_modules` explicitly as a list of module names or a regex pattern.

### Training

Pass the model with an attached adapter to [`Trainer`] and call [`Trainer.train`]. [`Trainer`] only updates the adapter parameters (those with `requires_grad=True`) because the base model is frozen.

```py
from transformers import Trainer, TrainingArguments

training_args = TrainingArguments(
    output_dir="./output",
    num_train_epochs=3,
    per_device_train_batch_size=4,
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()
```

During training, [`Trainer`] checkpoints contain only the adapter weights (`adapter_model.safetensors`) and configuration (`adapter_config.json`), keeping checkpoints small. The base model isn't included.

After training, save the final adapter with [`PreTrainedModel.save_pretrained`].

```py
model.save_pretrained("./my_adapter")
```

### Resuming from a checkpoint

[`Trainer`] automatically detects adapter checkpoints when resuming. [`Trainer`] scans the checkpoint directory for subdirectories containing adapter weights and reloads each adapter with the correct trainable state.

```py
trainer.train(resume_from_checkpoint="./output/checkpoint-1000")
```

### Distributed training

PEFT adapters work with distributed training out of the box.

For ZeRO-3, [`Trainer`] passes `exclude_frozen_parameters=True` when saving checkpoints with a PEFT model. Frozen base model weights are skipped. Only the trainable adapter parameters are saved, reducing checkpoint size and save time.

For FSDP, [`Trainer`] updates the FSDP auto-wrap policy to correctly handle LoRA layers. For QLoRA (quantized base model + LoRA), [`Trainer`] also adjusts the mixed precision policy to match the quantization storage dtype.

You can load PEFT adapters onto a tensor parallel base model and let PEFT handle sharding the adapter weights. Loading an adapter requires `peft &gt;= 0.21.1`. See Tensor parallelism for training with TP.

### Loading an adapter

To load an adapter, the Hub repository or local directory must contain an `adapter_config.json` file and the adapter weights.

[`PreTrainedModel.from_pretrained`] automatically detects adapters. When it finds an `adapter_config.json`, it reads the `base_model_name_or_path` field to load the correct base model, then loads the adapter on top.

```py
from transformers import AutoModelForCausalLM

# Automatically loads the base model and attaches the adapter
model = AutoModelForCausalLM.from_pretrained("klcsp/gemma7b-lora-alpaca-11-v1")
```

To load an adapter onto an existing model, use [`integrations.PeftAdapterMixin.load_adapter`].

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-7b")
model.load_adapter("klcsp/gemma7b-lora-alpaca-11-v1")
```

For large models, load a quantized version in 8-bit or 4-bit precision with bitsandbytes to save memory. Add `device_map="auto"` to distribute the model across available hardware.

```py
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

model = AutoModelForCausalLM.from_pretrained(
    "klcsp/gemma7b-lora-alpaca-11-v1",
    quantization_config=BitsAndBytesConfig(load_in_8bit=True),
    device_map="auto",
)
```

### Managing multiple adapters

A model can hold multiple adapters at once. Add adapters with unique names, and switch between them as needed.

Use [`integrations.PeftAdapterMixin.set_adapter`] to activate a specific adapter. The other adapters are disabled but remain in memory.

Use [`integrations.PeftAdapterMixin.active_adapters`] to see which adapters are currently active.

Remove adapters you no longer need with [`integrations.PeftAdapterMixin.delete_adapter`] to free memory.

### Hotswapping adapters

Loading a new adapter each time you serve a request allocates new memory. If the model is compiled with `torch.compile`, each new adapter triggers recompilation. Hotswapping replaces adapter weights in-place, avoiding both issues. Only LoRA adapters are supported.

Pass `hotswap=True` when loading a LoRA adapter to swap its weights into an existing adapter slot. Set `adapter_name` to the name of the adapter to replace (`"default"` is the default adapter name).

### torch.compile

For compiled models, call [`integrations.peft.PeftAdapterMixin.enable_peft_hotswap`] *before* loading the first adapter and before compiling.

The `target_rank` argument sets the maximum rank among all LoRA adapters you'll load. If you have adapters with rank 8 and rank 16, pass `target_rank=16`. The default is 128.

After calling `enable_peft_hotswap`, all subsequent `load_adapter` calls hotswap by default. Pass `hotswap=False` explicitly to disable hotswapping.

Recompilation may still occur if the hotswapped adapter targets more layers than the initial adapter. Load the adapter that targets the most layers first to avoid recompilation.

Wrap your code in `with torch._dynamo.config.patch(error_on_recompile=True)` to detect unexpected recompilation. If you detect recompilation despite following the steps above, open an issue with PEFT with a reproducible example.

The PEFT documentation covers the full range of PEFT methods and options.

The PEFT hotswapping reference details limitations and edge cases.

A blog post benchmarks how `torch.compile` with hotswapping improves runtime.

## Pipeline tutorial

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/pipeline_tutorial.md)

### Pipeline

The [`Pipeline`] is a simple but powerful inference API that is readily available for a variety of machine learning tasks with any model from the Hugging Face Hub.

Tailor the [`Pipeline`] to your task with task specific parameters such as adding timestamps to an automatic speech recognition (ASR) pipeline for transcribing meeting notes. [`Pipeline`] supports GPUs, Apple Silicon, and half-precision weights to accelerate inference and save memory.

Transformers has two pipeline classes, a generic [`Pipeline`] and many individual task-specific pipelines like [`TextGenerationPipeline`]. Load these individual pipelines by setting the task identifier in the `task` parameter in [`Pipeline`]. You can find the task identifier for each pipeline in their API documentation.

Each task is configured to use a default pretrained model and preprocessor, but this can be overridden with the `model` parameter if you want to use a different model.

For example, to use the [`TextGenerationPipeline`] with Gemma 2, set `task="text-generation"` and `model="google/gemma-2-2b"`.

When you have more than one input, pass them as a list.

This guide will introduce you to the [`Pipeline`], demonstrate its features, and show how to configure its various parameters.

### Tasks

Here are some examples of how to use [`Pipeline`] for different tasks and modalities.

```py
from transformers import pipeline

pipeline = pipeline(task="automatic-speech-recognition", model="openai/whisper-large-v3")
pipeline("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/mlk.flac")
{'text': ' I have a dream that one day this nation will rise up and live out the true meaning of its creed.'}
```

### Parameters

At a minimum, [`Pipeline`] only requires a task identifier, model, and the appropriate input. But there are many parameters available to configure the pipeline with, from task-specific parameters to optimizing performance.

This section introduces you to some of the more important parameters.

### Device

To run [`Pipeline`] on a GPU, set `device` to the associated CUDA device id. For example, `device=0` runs on the first GPU.

You could also let Accelerate, a library for distributed training, automatically choose how to load and store the model weights on the appropriate device. This is especially useful if you have multiple devices. Accelerate loads and stores the model weights on the fastest device first, and then moves the weights to other devices (CPU, hard drive) as needed. Set `device_map="auto"` to let Accelerate choose the device.

Make sure have Accelerate is installed. &gt; &gt; ``py &gt; !pip install -U accelerate &gt; ``

To run [`Pipeline`] on Apple silicon, set `device="mps"`.

### Batch inference

Another good use case for batch inference is for streaming data in [`Pipeline`].

```py
from transformers import pipeline
from accelerate import Accelerator
from transformers.pipelines.pt_utils import KeyDataset
import datasets

device = Accelerator().device

# KeyDataset is a utility that returns the item in the dict returned by the dataset
dataset = load_dataset("stanfordnlp/imdb", name="plain_text", split="unsupervised")
pipeline = pipeline(task="text-classification", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english", device=device)
for out in pipeline(KeyDataset(dataset, "text"), batch_size=8, truncation="only_first"):
    print(out)
```

Keep the following general rules of thumb in mind for determining whether batch inference can help improve performance.

The only way to know for sure is to measure performance on your model, data, and hardware.

Don't batch inference if you're constrained by latency (a live inference product for example).

Don't batch inference if you're using a CPU.

Don't batch inference if you don't know the `sequence_length` of your data. Measure performance, iteratively add to `sequence_length`, and include out-of-memory (OOM) checks to recover from failures.

Do batch inference if your `sequence_length` is regular, and keep pushing it until you reach an OOM error. The larger the GPU, the more helpful batch inference is.

Do make sure you can handle OOM errors if you decide to do batch inference.

### Task-specific parameters

The examples below demonstrate some of the task-specific parameters available.

Pass the `return_timestamps="word"` parameter to [`Pipeline`] to return when each word was spoken.

Pass `return_full_text=False` to [`Pipeline`] to only return the generated text instead of the full text (prompt and generated text).

### Chunk batching

There are some instances where you need to process data in chunks.

for some data types, a single input (for example, a really long audio file) may need to be chunked into multiple parts before it can be processed

for some tasks, like zero-shot classification or question answering, a single input may need multiple forward passes which can cause issues with the `batch_size` parameter

The ChunkPipeline class is designed to handle these use cases. Both pipeline classes are used in the same way, but since ChunkPipeline can automatically handle batching, you don't need to worry about the number of forward passes your inputs trigger. Instead, you can optimize `batch_size` independently of the inputs.

### Large datasets

For inference with large datasets, you can iterate directly over the dataset itself. This avoids immediately allocating memory for the entire dataset, and you don't need to worry about creating batches yourself. Try Batch inference with the `batch_size` parameter to see if it improves performance.

```py
from transformers.pipelines.pt_utils import KeyDataset
from transformers import pipeline
from accelerate import Accelerator
from datasets import load_dataset

device = Accelerator().device

dataset = load_dataset("stanfordnlp/imdb", name="plain_text", split="unsupervised")
pipeline = pipeline(task="text-classification", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english", device=device)
for out in pipeline(KeyDataset(dataset, "text"), batch_size=8, truncation="only_first"):
    print(out)
```

Other ways to run inference on large datasets with [`Pipeline`] include using an iterator or generator.

```py
def data():
    for i in range(1000):
        yield f"My example {i}"

pipeline = pipeline(model="openai-community/gpt2", device=0)
generated_characters = 0
for out in pipeline(data()):
    generated_characters += len(out[0]["generated_text"])
```

### Large models

Accelerate enables a couple of optimizations for running large models with [`Pipeline`]. Make sure Accelerate is installed first.

```py
!pip install -U accelerate
```

The `device_map="auto"` setting is useful for automatically distributing the model across the fastest devices (GPUs) first before dispatching to other slower devices if available (CPU, hard drive).

Inputs are internally converted to torch.float16 and it only works for models with a PyTorch backend.

Lastly, [`Pipeline`] also accepts quantized models to reduce memory usage even further. Make sure you have the bitsandbytes library installed first, and then add `quantization_config` to `model_kwargs` in the pipeline.

## Quicktour

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/quicktour.md)

### Quickstart

Transformers is designed to be fast and easy to use so that everyone can start learning or building with transformer models.

load a pretrained model

fine-tune a model with [`Trainer`]

### Set up

To start, we recommend creating a Hugging Face account. An account lets you host and access version controlled models, datasets, and Spaces on the Hugging Face Hub, a collaborative platform for discovery and building.

Create a User Access Token and log in to your account.

Then install an up-to-date version of Transformers and some additional libraries from the Hugging Face ecosystem for accessing datasets and vision models, evaluating training, and optimizing training for large models.

```bash
# remove ! if installing from the CLI
!pip install -U transformers datasets evaluate accelerate timm
```

### Agent skills

Hugging Face Skills teach your coding agent how to work with Transformers. Instead of writing a training script yourself, ask your agent to fine-tune a vision model and let the skill guide it.

```sh
/plugin marketplace add huggingface/skills
/plugin install hf-cli@huggingface/skills
```

Then run `/plugins` in Codex and install a skill from the `huggingface/skills` repository.

Once a skill is installed, include it in your instructions to your coding agent.

```md
Use the HF Trainer skill to fine-tune RT-DETRv2 on [Lekim89/sportsmot](https://huggingface.co/datasets/Lekim89/sportsmot) for basketball player tracking.
```

### Pretrained models

Each pretrained model inherits from three base classes.

We recommend using the AutoClass API to load models and preprocessors because it automatically infers the appropriate architecture for each task and machine learning framework based on the name or path to the pretrained weights and configuration file.

Use [`PreTrainedModel.from_pretrained`] to load the weights and configuration file from the Hub into the model and preprocessor class.

When you load a model, configure the following parameters to ensure the model is optimally loaded.

`device_map="auto"` automatically allocates the model weights to your fastest device first.

`dtype="auto"` directly initializes the model weights in the data type they're stored in, which can help avoid loading the weights twice (PyTorch loads weights in `torch.float32` by default).

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype="auto", device_map="auto")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
```

Tokenize the text and return PyTorch tensors with the tokenizer. Move the tokenized inputs to the same device as the model before running inference so the model can process them.

The model is now ready for inference or training.

For inference, pass the tokenized inputs to [`GenerationMixin.generate`] to generate text. Decode the token ids back into text with [`PreTrainedTokenizerBase.batch_decode`].

Skip ahead to the Trainer section to learn how to fine-tune a model.

### Pipeline

The [`Pipeline`] class is the most convenient way to run inference with a pretrained model. It supports many tasks such as text generation, image segmentation, automatic speech recognition, document question answering, and more.

Refer to the Pipeline API reference for a complete list of available tasks.

Create a [`Pipeline`] object and select a task. By default, [`Pipeline`] downloads and caches a default pretrained model for a given task. Pass the model name to the `model` parameter to choose a specific model.

Use [`Accelerator`] to automatically detect an available accelerator for inference.

```py
from transformers import pipeline
from accelerate import Accelerator

device = Accelerator().device

pipe = pipeline("text-generation", model="meta-llama/Llama-2-7b-hf", device=device)
```

Prompt [`Pipeline`] with some initial text to generate more text.

Pass an image - a URL or local path to the image - to [`Pipeline`].

```py
segments = pipeline("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png")
segments[0]["label"]
'bird'
segments[1]["label"]
'bird'
```

Pass an audio file to [`Pipeline`].

```py
pipeline("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/1.flac")
{'text': ' He hoped there would be stew for dinner, turnips and carrots and bruised potatoes and fat mutton pieces to be ladled out in thick, peppered flour-fatten sauce.'}
```

### Trainer

Use the [`TrainingArguments`] class to customize the training process. It provides many options for training, evaluation, and more. Experiment with training hyperparameters and features like batch size, learning rate, mixed precision, torch.compile, and more to meet your training needs. You could also use the default training parameters to quickly produce a baseline.

Load a model, tokenizer, and dataset for training.

```py
from transformers import AutoModelForSequenceClassification, AutoTokenizer
from datasets import load_dataset

model = AutoModelForSequenceClassification.from_pretrained("distilbert/distilbert-base-uncased")
tokenizer = AutoTokenizer.from_pretrained("distilbert/distilbert-base-uncased")
dataset = load_dataset("cornell-movie-review-data/rotten_tomatoes")
```

Create a function to tokenize the text and convert it into PyTorch tensors. Apply this function to the whole dataset with the [`datasets.Dataset.map`] method.

Load a data collator to create batches of data and pass the tokenizer to it.

Next, set up [`TrainingArguments`] with the training features and hyperparameters.

Finally, pass all these separate components to [`Trainer`] and call [`Trainer.train`] to start.

Share your model and tokenizer to the Hub with [`Trainer.push_to_hub`].

Congratulations, you just trained your first model with Transformers!

Now that you have a better understanding of Transformers and what it offers, it's time to keep exploring and learning what interests you the most.

Base classes: Learn more about the configuration, model and processor classes. This will help you understand how to create and customize models, preprocess different types of inputs (audio, images, multimodal), and how to share your model.

Inference: Explore the [`Pipeline`] further, inference and chatting with LLMs, agents, and how to optimize inference with your machine learning framework and hardware.

Training: Study the [`Trainer`] in more detail, as well as distributed training and optimizing training on specific hardware.

Quantization: Reduce memory and storage requirements with quantization and speed up inference by representing weights with fewer bits.

Resources: Looking for end-to-end recipes for how to train and inference with a model for a specific task? Check out the task recipes!

## Tokenizer summary

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/tokenizer_summary.md)

### Tokenization algorithms

Transformers support three subword tokenization algorithms: Byte pair encoding (BPE), Unigram, and WordPiece. They split text into units between words and characters, keeping the vocabulary compact while still capturing meaningful pieces. Common words stay intact as single tokens, and rare or unknown words decompose into subwords.

For instance, `annoyingly` might be split into `["annoying", "ly"]` or `["annoy", "ing", "ly"]` depending on the vocabulary. Subword splitting lets the model represent unseen words from known subwords.

Subword tokenization is especially useful for languages like Turkish, where you can form long, complex words by stringing subwords together.

### Byte pair encoding (BPE)

Byte pair encoding (BPE) is the most popular tokenization algorithm in Transformers, used by models like Llama, Gemma, Qwen2, and more.

A pre-tokenizer splits text on whitespace or other rules, producing a set of unique words and their frequencies.

```text
("hug", 10), ("pug", 5), ("pun", 12), ("bun", 4), ("hugs", 5)
```

The BPE algorithm creates a base vocabulary, `["b", "g", "h", "n", "p", "s", "u"]`, from all the characters.

```text
("h" "u" "g", 10), ("p" "u" "g", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "u" "g" "s", 5)
```

BPE starts with individual characters and iteratively merges the most frequent adjacent pair. `"u"` and `"g"` appear together the most in `"hug"`, `"pug"`, and `"hugs"`, so BPE merges them into `"ug"` and adds it to the vocabulary.

```text
("h" "ug", 10), ("p" "ug", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "ug" "s", 5)
```

The next most common pair is `"u"` and `"n"`, which appear in `"pun"` and `"bun"`, so they merge into `"un"`.

```text
("h" "ug", 10), ("p" "ug", 5), ("p" "un", 12), ("b" "un", 4), ("h" "ug" "s", 5)
```

The vocabulary is now `["b", "g", "h", "n", "p", "s", "u", "ug", "un"]`. BPE continues learning merge rules until it reaches the target vocabulary size, which equals the base vocabulary size plus the number of merges. GPT uses BPE with a vocabulary size of 40,478 (478 base tokens + 40,000 merges).

Any character not in the base vocabulary maps to an unknown token like `""`. In practice, the base vocabulary covers all characters seen during training, so unknown tokens are rare.

### Byte-level BPE

Including all Unicode characters would make the base vocabulary enormous. Byte-level BPE uses 256 byte values as the base vocabulary instead, ensuring every word can be tokenized without the `""` token. GPT-2 uses byte-level BPE with a vocabulary size of 50,257 (256 byte tokens + 50,000 merges + special end-of-text token).

### Unigram

Unigram is the second most popular tokenization algorithm in Transformers, used by models like T5, BigBird, Pegasus, and more.

Unigram starts with a large set of candidate subwords, and each candidate gets a probability score based on how often it appears.

```text
("hug", 10), ("pug", 5), ("pun", 12), ("bun", 4), ("hugs", 5)
["b", "g", "h", "n", "p", "s", "u", "hu", "ug", "un", "pu", "bu", "gs", "hug", "pug", "pun", "bun", "ugs", "hugs"]
```

Unigram scores how well the current vocabulary tokenizes the training data at each step.

For every token, Unigram measures how much removing the token would increase the overall loss. For example, removing `"pu"` barely affects the loss because `"pug"` and `"pun"` can still be tokenized as `["p", "ug"]` and `["p", "un"]`.

But removing `"ug"` would significantly increase the loss because `"hug"`, `"pug"`, and `"hugs"` all rely on it.

Unigram removes the tokens with the lowest loss increase, usually the bottom 10-20%. Base characters always remain so any word can be tokenized. Tokens like `"bu"`, `"pu"`, `"gs"`, `"pug"`, and `"bun"` are removed because they contributed least to the overall likelihood.

```text
["b", "g", "h", "n", "p", "s", "u", "hu", "ug", "un", "hug", "pun", "ugs", "hugs"]
```

Steps 2-4 repeat until the vocabulary reaches the target size.

During inference, Unigram can tokenize a word in several ways. `"hugs"` could become `["hug", "s"]`, `["h", "ug", "s"]`, or `["h", "u", "g", "s"]`. Unigram picks the highest probability tokenization. Unlike BPE, which is deterministic and based on merge rules, Unigram is probabilistic and can sample different tokenizations during training.

### SentencePiece

SentencePiece is a tokenization library that applies BPE or Unigram directly on raw text. Standard BPE and Unigram assume whitespace separates words, which doesn't work for languages like Chinese and Japanese that don't use spaces.

SentencePiece treats the input text as a raw byte or character stream and includes the space character, represented as `"▁"`, in the vocabulary.

SentencePiece then applies BPE or Unigram to the text.

At decoding, SentencePiece concatenates all tokens and replaces `"▁"` with a space.

### WordPiece

WordPiece is the tokenization algorithm for BERT-family models like DistilBERT and Electra.

It's similar to BPE and iteratively merges pairs from the bottom up, but differs in how it selects pairs.

WordPiece merges pairs that maximize the likelihood of the training data.

```text
score("u", "g") = frequency("ug") / (frequency("u") × frequency("g"))
```

The score favors merging `"g"` and `"s"` where the combined token appears more often than expected from the individual token frequencies. BPE simply merges whichever pair appears the most. WordPiece measures how *informative* each merge is. Two tokens that appear together far more than chance predicts get merged first.

### Word-level tokenization

Word-level tokenization splits text into tokens by space, punctuation, or language-specific rules.

```text
["Do", "n't", "you", "love", "🤗", "Transformers", "?", "We", "sure", "do", "."]
```

Vocabulary size becomes extremely large because every unique word requires its own token, including all variations (`"love"`, `"loving"`, `"loved"`, `"lovingly"`). The resulting embedding matrix is enormous, increasing memory and compute. Words not in the vocabulary map to an `""` token, so the model can't handle new words.

### Character-level tokenization

Character-level tokenization splits text into individual characters.

The vocabulary is small and every word can be represented, so there's no `""` problem. But sequences become much longer. A character like `"l"` carries far less meaning than `"love"`, so performance suffers.

### Resources

Chapter 6 of the LLM course teaches you how to train a tokenizer from scratch and explains the differences between the BPE, Unigram, and WordPiece algorithms.

## Trainer

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/trainer.md)

Underneath, [`Trainer`] handles batching, shuffling, and padding your dataset into tensors. The training loop runs the forward pass, calculates loss, backpropagates gradients, and updates weights. Configure the training run with [`TrainingArguments`] to customize everything from batch size and training duration to distributed strategies, compilation, and more.

Start with the fine-tuning tutorial for an introduction to training a large language model with [`Trainer`].

Check the Subclassing Trainer methods guide for examples of how to subclass [`Trainer`] methods.

## Trainer callbacks

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/trainer_callbacks.md)

### Callbacks

Callbacks can't modify the training loop itself, like the forward pass. To change what [`Trainer`] computes, subclass its methods instead.

### Creating a callback

`on_epoch_begin` prints the current epoch from [`TrainerState`] (a live value) and the learning rate from [`TrainingArguments`] (a static value).

`on_step_end` reads the current learning rate from the lr_scheduler (passed via `kwargs`) and sets `should_evaluate` on [`TrainerControl`] (see [`TrainerControl`] for a complete list of control objects) to trigger an evaluation when it drops below the threshold.

`on_train_end` prints the best metric and the step where it occurred.

```python
from transformers import TrainerCallback

class EpochLoggerCallback(TrainerCallback):
    def __init__(self, lr_eval_threshold=1e-5):
        self.lr_eval_threshold = lr_eval_threshold

    def on_epoch_begin(self, args, state, control, **kwargs):
        print(f"Starting epoch {int(state.epoch) + 1}/{state.num_train_epochs} "
              f"(lr={args.learning_rate})")

    def on_step_end(self, args, state, control, **kwargs):
        lr_scheduler = kwargs.get("lr_scheduler")
        if lr_scheduler is not None:
            current_lr = lr_scheduler.get_last_lr()[0]
            if current_lr < self.lr_eval_threshold:
                control.should_evaluate = True

    def on_train_end(self, args, state, control, **kwargs):
        print(f"Training complete! Best metric: {state.best_metric} at step {state.best_global_step}")
```

Register the callback with [`Trainer`] in the `callbacks` argument. You can also pass multiple callbacks as a list.

```python
trainer = Trainer(
    callbacks=[EpochLoggerCallback(lr_eval_threshold=1e-5)],
    ...,
)
```

### Built-in callbacks

Transformers includes several built-in callbacks that are active by default. Additional integrated callbacks log to platforms like Trackio.

### DefaultFlowCallback

Overriding this callback is the main way to customize *when* logging, evaluation, or saving happens.

### ProgressCallback and PrinterCallback

You can also swap them manually with [`Trainer.remove_callback`] and [`Trainer.add_callback`].

```py
from transformers import PrinterCallback

trainer = Trainer(...)
trainer.remove_callback(ProgressCallback)
trainer.add_callback(PrinterCallback)
```

### EarlyStoppingCallback

`metric_for_best_model`, the evaluation metric to monitor

`eval_strategy`, whether to evaluate on `"steps"` or `"epoch"`

```py
from transformers import EarlyStoppingCallback

trainer = Trainer(
    ...,
    callbacks=[EarlyStoppingCallback(early_stopping_patience=3, early_stopping_threshold=0.001)],
)
```

The Subclassing Trainer methods guide covers overriding [`Trainer`] methods when you need to change what the training loop computes.

## Training

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/training.md)

### Fine-tuning

Fine-tuning continues training a large pretrained model on a smaller dataset specific to a task or domain. For example, fine-tuning on a dataset of coding examples helps the model get better at coding. Fine-tuning is identical to pretraining except you don't start with random weights. It also requires far less compute, data, and time.

The tutorial below walks through fine-tuning a large language model with [`Trainer`].

Help the user plan a fine-tuning run for their task. Before proposing a configuration, identify the task, pretrained model and revision, dataset fields, evaluation data, Transformers version, hardware, and available memory. Use this tutorial to check the data preparation, model loading, and `Trainer` setup that apply to their case. Do not assume the example dataset or model fits a different task. &gt; &gt; 1. Ask for missing details that could change the model, preprocessing, or training setup. State any assumptions. &gt; 2. Keep evaluation examples separate from training data. Select a model and tokenizer for the task, prepare the model's expected inputs and labels, and choose a data collator that matches those inputs. &gt; 3. Set `TrainingArguments` to fit the user's hardware and goals. Configure evaluation and checkpoint saving when the user needs them. Run a small test before a full training job, and check that the model receives the expected inputs, the loss is finite, and evaluation completes. &gt; 4. Do not start a full training run or upload artifacts unless the user asks. Report the proposed configuration, evidence from any test, expected resource tradeoffs, and anything you could not verify.

Log in to your Hugging Face account with your user token to push your fine-tuned model to the Hub.

```py
from huggingface_hub import login

login()
```

### Tokenization

Load a dataset and tokenize the text column the model trains on (`horoscope` in the dataset below).

The tokenizer creates the model inputs, `input_ids` and `attention_mask`. The model's forward method only accepts `input_ids` and `attention_mask`, so set `remove_columns` to drop columns like `horoscope` after tokenization.

Set `truncation=True` and a `max_length` to truncate longer sequences to a specified maximum length.

Use the [`datasets.train_test_split`] method to create a test split for evaluating the model.

```py
from datasets import load_dataset
from transformers import AutoTokenizer, DataCollatorForLanguageModeling

model_name = "Qwen/Qwen3-0.6B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
dataset = load_dataset("karthiksagarn/astro_horoscope", split="train")

def tokenize(batch):
    return tokenizer(
        batch["horoscope"],
        truncation=True,
        max_length=512,
    )

dataset = dataset.map(tokenize, batched=True, remove_columns=dataset.column_names)
dataset = dataset.train_test_split(test_size=0.1)
```

A data collator assembles dataset samples into batches for the model to process. [`DataCollatorForLanguageModeling`] *dynamically* pads each batch to the longest sequence in that batch rather than padding every sequence in the dataset to the same length. This saves compute and memory by avoiding computing unnecessary padding tokens.

Set `mlm=False` to avoid randomly masking tokens.

```py
data_collator = DataCollatorForLanguageModeling(tokenizer, mlm=False)
```

### Loading a model

Set `dtype="auto"` to load the weights in their saved dtype. Without it, PyTorch loads weights in `torch.float32`, which doubles memory usage if the weights are originally `torch.bfloat16`.

```py
from transformers import AutoModelForCausalLM, TrainingArguments, Trainer

model_name = "Qwen/Qwen3-0.6B"
model = AutoModelForCausalLM.from_pretrained(model_name, dtype="auto")
```

### Training configuration

`num_train_epochs` and `per_device_train_batch_size` control training duration and batch size. `learning_rate` sets the initial learning rate for the optimizer.

Set `bf16=True` for fast mixed precision training if your hardware supports it (Ampere+ GPUs). Otherwise, fall back to `fp16=True` on older hardware.

`gradient_accumulation_steps` simulates a larger effective batch size by accumulating gradients over multiple forward passes before updating weights.

`gradient_checkpointing` trades compute for memory by recomputing intermediate activations during the backward pass instead of storing them. For a compromise between memory and speed, see partial checkpointing.

When `gradient_checkpointing=True`, set `gradient_checkpointing_kwargs={"offload": True}` to keep saved activations in pinned host memory and reduce GPU memory usage for long sequences. See offloading the saved activations for the trade-off.

Set `train_sampling_strategy="group_by_length"` to batch examples with similar lengths and reduce padding. See group samples by length for processor-based multimodal datasets and precomputed lengths.

`eval_strategy` and `save_strategy` determine when to evaluate a model during training and when to save a checkpoint.

`load_best_model_at_end` loads the best checkpoint when training finishes. It requires `eval_strategy` to be set.

`logging_steps` controls how frequently to update and return loss during training.

```py
training_args = TrainingArguments(
    output_dir="qwen3-finetuned",
    num_train_epochs=3,
    per_device_train_batch_size=2,
    gradient_accumulation_steps=8,
    gradient_checkpointing=True,
    gradient_checkpointing_kwargs={"every_n_layers": 4},
    bf16=True,
    learning_rate=2e-5,
    logging_steps=10,
    eval_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
)
```

### Training

Create a [`Trainer`] instance with all the necessary components, then call [`Trainer.train`] to begin.

```py
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset["train"],
    eval_dataset=dataset["test"],
    processing_class=tokenizer,
    data_collator=DataCollatorForLanguageModeling(tokenizer, mlm=False),
)

trainer.train()
trainer.push_to_hub()
```

Run a training script on a rented GPU with Hugging Face Jobs.

Browse notebooks or the Resources &gt; Task Recipes section for additional training examples on different text, audio, vision, and multimodal tasks.

## Bert

[Source · huggingface/transformers](https://github.com/huggingface/transformers/blob/main/docs/source/en/model_doc/bert.md)

This model was published in HF papers on 2018-10-11 and contributed to Hugging Face Transformers on 2020-11-16.*

BERT is a bidirectional transformer pretrained on unlabeled text to predict masked tokens in a sentence and to predict whether one sentence follows another. The main idea is that by randomly masking some tokens, the model can train on text to the left and right, giving it a more thorough understanding. BERT is also very versatile because its learned language representations can be adapted for other NLP tasks by fine-tuning an additional layer or head.

You can find all the original BERT checkpoints under the BERT collection.

### Notes

Inputs should be padded on the right because BERT uses absolute position embeddings.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- huggingface/transformers contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
