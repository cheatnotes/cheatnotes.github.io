# Secure Scripting · CLI and examples

## Secure Scripting commands

Open the examples folder from Starter ZIP in Bash. Python 3.11+. The exercises use local test data only. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://docs.python.org/3/library/tempfile.html) · 30 commands

### Run the examples

**Change** · Constrain numeric input. Only 12 passes.

```bash
python3 quantity.py
```

**Change** · Log selected fields. A JSON object containing event and count only.

```bash
python3 redact.py
```

**Change** · Scope temporary files. ready then False.

```bash
python3 scratch.py
```

### Tools and runtime

**Check** · Verify isolated mode before running a utility on a workstation with custom site settings.

```bash
python3 -I -c 'import sys; print(sys.flags.isolated)'
```

**Check** · Check that Python avoids automatically prepending a potentially unsafe path.

```bash
python3 -P -c 'import sys; print(sys.flags.safe_path)'
```

**Check** · Record the patch release used for local validation.

```bash
python3 -c 'import sys; print(sys.version_info[:3])'
```

**Check** · Find the per-user package location when checking unintended dependencies.

```bash
python3 -m site --user-site
```

**Check** · Check dependency consistency without consulting user-site packages.

```bash
python3 -I -m pip check
```

**Change** · Create an isolated project environment for optional review tools.

```bash
python3 -m venv .venv
```

**Change** · Select the fresh environment in the current Bash process.

```bash
source .venv/bin/activate
```

**Check** · Review package names and versions within the active environment.

```bash
python3 -m pip list --local
```

**Check** · Check the package manager location without printing private environment variables.

```bash
python3 -m pip show pip
```

### Review local behavior

**Check** · Run the input validator without user-site imports or bytecode writes.

```bash
python3 -I -B quantity.py
```

**Check** · Surface runtime warnings while checking temporary directory cleanup.

```bash
python3 -W error scratch.py
```

**Check** · Enable extra checks for resource misuse during local testing.

```bash
python3 -X dev scratch.py
```

**Check** · Validate that the sample log is valid JSON and inspect its public fields.

```bash
python3 redact.py | python3 -m json.tool
```

**Check** · Review automatic cleanup behavior when an exception occurs.

```bash
python3 -m pydoc tempfile.TemporaryDirectory
```

**Check** · Inspect the selected temporary folder without listing other users’ files.

```bash
python3 -c 'import tempfile; print(tempfile.gettempdir())'
```

**Check** · Require a regular local example file before attempting a read.

```bash
python3 -c 'from pathlib import Path; print(Path("scratch.py").is_file())'
```

**Check** · Print only the keys in the generated sample log so unexpected fields stand out.

```bash
python3 -c 'import json; print(sorted(json.loads(input())))' < <(python3 redact.py)
```

**Check** · Display the parsed syntax tree without running the validator.

```bash
python3 -m ast quantity.py
```

### Check individual files

**Change** · Constrain numeric input. Compile to a bytecode cache without executing the sample.

```bash
python3 -m py_compile quantity.py
```

**Change** · Log selected fields. Compile to a bytecode cache without executing the sample.

```bash
python3 -m py_compile redact.py
```

**Change** · Scope temporary files. Compile to a bytecode cache without executing the sample.

```bash
python3 -m py_compile scratch.py
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh quantity.py redact.py scratch.py
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba quantity.py | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file redact.py
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' scratch.py
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l quantity.py redact.py scratch.py
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/quantity.py quantity.py
```

## Working examples

Open the examples folder from Starter ZIP in Bash. Python 3.11+. The exercises use local test data only. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Constrain numeric input

Only accept short sequences of ASCII decimal digits. Check length before conversion and enforce the business limit separately. This rejects negative, malformed and excessive values without running any external command.

Save as `quantity.py`

```python
def valid(text):
    return (1 <= len(text) <= 3 and text.isascii()
            and text.isdecimal() and 1 <= int(text) <= 100)

for candidate in ["12", "-3", "zero", "999"]:
    if valid(candidate):
        print(candidate)
```

**Run**

```bash
python3 quantity.py
```

> **Expected result** · Only 12 passes

### 2. Log selected fields

Build a new record containing only the two fields needed for diagnostics. A future field stays out of the log by default. Only use fields approved for logging and test with synthetic samples.

Save as `redact.py`

```python
import json
record = {"event": "import", "count": 3, "private_note": "sample"}
summary = {k: record[k] for k in ("event", "count")}
assert "private_note" not in summary
print(json.dumps(summary))
```

**Run**

```bash
python3 redact.py
```

> **Expected result** · A JSON object containing event and count only

### 3. Scope temporary files

TemporaryDirectory creates a private working area and removes its contents when the block exits. Use a fixed internal filename and an explicit encoding. Test cleanup without deleting any existing user files.

Save as `scratch.py`

```python
from tempfile import TemporaryDirectory
from pathlib import Path

with TemporaryDirectory() as folder:
    report = Path(folder) / "report.txt"
    report.write_text("ready", encoding="utf-8")
    print(report.read_text(encoding="utf-8"))
print(report.exists())
```

**Run**

```bash
python3 scratch.py
```

> **Expected result** · ready then False

---

# Secure Scripting

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Security Best Practices for Scripting

### **Secure Coding Guidelines**

1. **Input Validation:**
```python
# Always validate and sanitize input
import re

def sanitize_input(user_input):
    # Remove potentially dangerous characters
    sanitized = re.sub(r'[<>"\';()&|$`]', '', user_input)
    return sanitized[:100]  # Limit length
```

2. **Avoid Command Injection:**
```python
# UNSAFE
import os
user_input = input("Enter filename: ")
os.system(f"cat {user_input}")  # Vulnerable!

# SAFE
import subprocess
user_input = input("Enter filename: ")
sanitized = shlex.quote(user_input)
subprocess.run(["cat", sanitized])
```

3. **Use Cryptographically Secure Random:**
```python
import secrets
import string

# Generate secure tokens
def generate_token(length=32):
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))

# Generate secure password
def generate_password(length=16):
    return secrets.token_urlsafe(length)
```

4. **Secure File Operations:**
```python
import os
import stat

def secure_file_write(filename, content):
    # Write to temporary file first
    temp_file = filename + ".tmp"
    
    with open(temp_file, 'w') as f:
        f.write(content)
    
    # Set secure permissions
    os.chmod(temp_file, stat.S_IRUSR | stat.S_IWUSR)  # 0600
    
    # Atomic rename
    os.rename(temp_file, filename)
```

### **Logging and Auditing**

```python
import logging
import sys
from datetime import datetime

def setup_logging():
    """Configure secure logging"""
    logger = logging.getLogger('security_tool')
    logger.setLevel(logging.INFO)
    
    # File handler with rotation
    from logging.handlers import RotatingFileHandler
    file_handler = RotatingFileHandler(
        'security_tool.log',
        maxBytes=10*1024*1024,  # 10MB
        backupCount=5
    )
    file_handler.setLevel(logging.INFO)
    
    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(logging.WARNING)
    
    # Formatter
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    file_handler.setFormatter(formatter)
    console_handler.setFormatter(formatter)
    
    logger.addHandler(file_handler)
    logger.addHandler(console_handler)
    
    return logger

# Usage
logger = setup_logging()
logger.info(f"Scan started for {target}")
logger.warning(f"Potential vulnerability found: {vuln}")
logger.error(f"Scan failed: {error}")
```

### **Error Handling**

```python
import traceback
import sys

def safe_execute(func, *args, **kwargs):
    """Execute function with comprehensive error handling"""
    try:
        return func(*args, **kwargs)
    except KeyboardInterrupt:
        print("\n[!] Operation cancelled by user")
        sys.exit(0)
    except PermissionError:
        print("[!] Permission denied. Try running with sudo/Administrator")
        return None
    except ConnectionError:
        print("[!] Network connection error")
        return None
    except Exception as e:
        print(f"[!] Unexpected error: {str(e)}")
        
        # Log full traceback for debugging
        with open('error.log', 'a') as f:
            f.write(f"{datetime.now()} - Error in {func.__name__}\n")
            traceback.print_exc(file=f)
        
        return None
```

---
