# Token Efficiency Cheat Sheet

Budget LLM context, reserve space for responses and compare token use per successful task.

## Quick reference

| Term | Purpose |
| --- | --- |
| `Context window` | Total supported context for a request |
| `Reserve` | Allowance for generated output |
| `Input tokens` | Instructions plus supplied context |
| `Success rate` | Fraction of tasks passing the same test |

## Before you start

Use Python 3. The numbers are illustrative token counts. For real requests use the tokenizer or usage fields for your selected model.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `budget.py`

```python
window, reserve = 8192, 1200
instructions, history, query = 700, 1600, 190
available = window - reserve - instructions - history - query
print("Room for references:", available)
for name, tokens, successes in [("long", 12000, 9), ("short", 8500, 5)]:
    metric = tokens / successes if successes else None
    print(name, round(metric, 1) if metric is not None else "no successes")
```

## Measure the tradeoff

```bash
python3 budget.py
```

There are 4,502 tokens left for references. Across equal test sets, the long variant uses 1,333.3 tokens per success. The short one uses 1,700 because it solves fewer tasks.

## Test a context boundary

```python
from budget import available
chunks = [1500, 1400, 1200, 900]
remaining = available
for index, size in enumerate(chunks):
    if size <= remaining:
        print("Keep", index)
        remaining -= size
print("Unused", remaining)
```

Save this snippet as select_chunks.py next to budget.py and run it with Python. The first three ranked chunks fit and leave 402 tokens. Include message wrappers and tool definitions when measuring actual requests.

## Troubleshooting

**Unexpected truncation** — Check the model’s separate input and output limits. Include any retrieved documents added by middleware.

**Lower quality** — Compare failures on the same prompts. Remove duplicated context before shortening examples that establish the answer format.

## Further reading

[Token Efficiency documentation](https://ai.google.dev/gemini-api/docs/tokens)
