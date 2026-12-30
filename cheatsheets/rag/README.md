# Retrieval-Augmented Generation Cheat Sheet

Test a RAG retrieval stage, cite matching documents and measure whether the right evidence reaches the prompt.

## Quick reference

| Term | Purpose |
| --- | --- |
| `Chunk` | Searchable document portion |
| `Top k` | Maximum results returned |
| `Grounding` | Support an answer with retrieved evidence |
| `Hit rate` | Share of queries with a relevant result |

## Before you start

Use Python 3. The worked example covers lexical retrieval and context assembly. Generation is optional and uses no paid API in this exercise.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `retrieve.py`

```python
import re
docs = {
    "a": "Backups run nightly at midnight.",
    "b": "Logs are retained for seven days.",
    "c": "Deployments require review."
}
def terms(text):
    return set(re.findall(r"[a-z]+", text.lower()))

def search(query, k=2):
    scores = [(len(terms(query) & terms(text)), key)
              for key, text in docs.items()]
    return [key for score, key in sorted(scores, reverse=True) if score][:k]

if __name__ == "__main__":
    question = "When do backups run?"
    hits = search(question)
    print("Use only the evidence below. Cite each source ID.")
    for key in hits:
        print(f"[{key}] {docs[key]}")
    print(question if hits else "No evidence")
```

### `score.py`

```python
from retrieve import search
cases = [("backups", "a"), ("retained logs", "b"), ("releases", "c")]
hits = sum(expected in search(q, 1) for q, expected in cases)
print(f"Hit rate at 1: {hits}/{len(cases)}")
assert not search("astronomy")
```

## Inspect a grounded prompt

```bash
python3 retrieve.py
```

Only source a supports the answer. A suitable answer is “Backups run nightly at midnight [a].” A source ID should identify the exact passage used.

## Evaluate retrieval separately

```bash
python3 score.py
```

Expect two hits out of three. The word releases has no literal overlap with deployments. Add a controlled synonym, rerun the test and check for new false matches.

## Troubleshooting

**Correct source missing** — Check tokenization and synonyms before changing the generation prompt.

**Unsupported answer** — Return an explicit no-evidence result when the retrieval set is empty. Test that path separately.

## Further reading

[Retrieval-Augmented Generation documentation](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)
