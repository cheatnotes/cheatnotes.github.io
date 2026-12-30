# AI Agents Cheat Sheet

Build a bounded tool loop, log its decisions and test when a local agent should stop.

## Quick reference

| Term | Purpose |
| --- | --- |
| `Planner` | Chooses the next step |
| `Tool` | Named operation with a fixed interface |
| `Observation` | Result returned to the planner |
| `Step limit` | Maximum actions per run |

## Before you start

Use Python 3. This exercise uses a deterministic planner so tool selection can be tested without a model account. It performs no external actions.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `agent.py`

```python
def lookup(key):
    return {"build": "passed", "tests": "passed"}.get(key, "unknown")

def run(keys, limit=3):
    history = []
    for key in keys:
        if len(history) >= limit:
            return "limit", history
        result = lookup(key)
        history.append((key, result))
        if result != "passed":
            return "review", history
    return ("ready" if history else "review"), history

if __name__ == "__main__":
    print(run(["build", "tests"]))
    print(run(["build", "deploy"]))
```

### `checks.py`

```python
from agent import run
assert run([])[0] == "review"
assert run(["build", "tests"])[0] == "ready"
assert run(["deploy"])[0] == "review"
assert run(["build"] * 4)[0] == "limit"
print("All stop conditions passed")
```

## Trace two runs

```bash
python3 agent.py
```

The first run returns ready after two known checks. The second stops for review because the deploy result is unknown. Neither result triggers a deployment.

## Verify stopping behavior

```bash
python3 checks.py
```

The last case deliberately repeats a step. Only three lookups may execute. In a model-driven version keep the budget and tool validation in application code.

## Troubleshooting

**Loop repeats forever** — Track a step count outside the planner and stop on repeated actions without new evidence.

**Unexpected approval** — Require each mandatory check explicitly before allowing any real action. The toy loop evaluates only the supplied list.

## Further reading

[AI Agents documentation](https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system)
