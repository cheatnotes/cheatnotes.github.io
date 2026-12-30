# AI-Assisted Coding Cheat Sheet

Write a precise coding prompt, review a proposed patch and catch regressions with Python tests.

## Quick reference

| Term | Purpose |
| --- | --- |
| `Acceptance test` | Observable behavior a patch must satisfy |
| `Boundary case` | Input near a limit |
| `Diff` | Proposed code changes |
| `Regression` | Previously working case that now fails |

## Before you start

Use Python 3 and a small local test folder. The prompt can be used with your preferred coding assistant. A reference solution is included for offline comparison.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `prompt.txt`

```text
Implement parse_port(text) in ports.py using only Python built-ins.
Accept ASCII decimal integers from 1 through 65535.
Allow surrounding spaces and leading zeros.
Raise ValueError for empty text, signs or out-of-range values.
Keep the public function name and leave the tests unchanged.
```

### `ports.py`

```python
def parse_port(text):
    raw = text.strip()
    if not raw.isascii() or not raw.isdecimal():
        raise ValueError("Expected ASCII digits")
    value = int(raw)
    if not 1 <= value <= 65535:
        raise ValueError("Port outside range")
    return value
```

### `test_ports.py`

```python
import unittest
from ports import parse_port

class Ports(unittest.TestCase):
    def test_valid(self):
        for raw, expected in [(" 080 ", 80), ("1", 1), ("65535", 65535)]:
            self.assertEqual(parse_port(raw), expected)

    def test_invalid(self):
        for raw in ["", "+80", "0", "65536", "１２"]:
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                parse_port(raw)
```

## Establish a baseline

```bash
python3 -m unittest -v
cp ports.py reference.py
```

Both test methods should pass. Give the assistant prompt.txt and save its implementation in ports.py after reading it. Keep the reference for comparison.

## Review the patch

```bash
diff -u reference.py ports.py
python3 -m unittest -v
```

A diff exit status of 1 means the files differ. Look for changes outside the function, new imports and extra side effects. Add an unseen case such as an embedded space.

## Troubleshooting

**Unicode digits accepted** — A decimal check alone can accept non-ASCII digits. Check the input alphabet separately.

**Green tests but missing behavior** — Make a table of prompt requirements and add a test for each uncovered rule.

## Further reading

[AI-Assisted Coding documentation](https://docs.github.com/en/copilot/get-started/best-practices)
