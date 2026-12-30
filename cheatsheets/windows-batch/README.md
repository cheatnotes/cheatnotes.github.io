# Windows Batch · CLI and examples

## Windows Batch commands

Open the examples folder from Starter ZIP in Command Prompt. Windows 10 or 11 Command Prompt with command extensions. Save as .cmd with CRLF endings. Interactive FOR commands use a single percent sign. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd) · 30 commands

### Run the examples

**Change** · Accumulate a numeric series. 15.

```batch
cmd /d /c Sum.cmd
```

**Change** · Split fixed label pairs. fruit = pear.

```batch
cmd /d /c Labels.cmd
```

**Change** · Separate filenames from extensions. monthly plan .txt then cost .csv.

```batch
cmd /d /c Names.cmd
```

### Shell basics

**Check** · Check the Windows release in the current command shell.

```batch
ver
```

**Check** · Print the current directory before opening the starter files.

```batch
cd
```

**Check** · Inspect the console code page before diagnosing non-ASCII text.

```batch
chcp
```

**Check** · Locate the configured Windows command processor.

```batch
echo %COMSPEC%
```

**Check** · Show matching executable paths in command search order.

```batch
where cmd.exe
```

**Check** · List batch files with no size or timestamp columns.

```batch
dir /b *.cmd
```

**Check** · Sort local files by name while excluding directories.

```batch
dir /a:-d /o:n *.cmd
```

**Check** · Show the largest example first for a quick size comparison.

```batch
dir /o:-s *.cmd
```

**Check** · Review the numeric loop as plain text without running it.

```batch
type Sum.cmd
```

**Check** · Inspect the quoting around filenames with spaces.

```batch
type Names.cmd
```

**Check** · Page through a local text file using input redirection.

```batch
more < Labels.cmd
```

### Inspect and transform

**Check** · Show matching lines with their numbers. Matching is case-sensitive.

```batch
find /n "echo" Sum.cmd
```

**Check** · Count lines mentioning FOR regardless of case.

```batch
find /i /c "for" Names.cmd
```

**Check** · Identify scripts that limit environment variable changes to their own scope.

```batch
findstr /n /i "setlocal" *.cmd
```

**Check** · Find a loop beginning at the start of a line.

```batch
findstr /b /i "for" Labels.cmd
```

**Check** · Check which lines end with the scope cleanup command.

```batch
findstr /e /i "endlocal" Names.cmd
```

**Check** · Preview lines in sorted order. Do not execute sorted batch instructions.

```batch
sort < Labels.cmd
```

**Check** · Print a message only when the expected example is present.

```batch
if exist Sum.cmd echo ready
```

**Check** · Test a missing-file branch without creating any data.

```batch
if not exist missing.txt echo absent
```

**Check** · Print each filename and extension interactively. Double percent signs inside saved scripts.

```batch
for %F in (*.cmd) do @echo %~nxF
```

**Check** · Print file sizes in bytes from the same wildcard match.

```batch
for %F in (*.cmd) do @echo %~zF
```

**Check** · Resolve each match to an absolute path.

```batch
for %F in (*.cmd) do @echo %~fF
```

**Check** · Count upward by two through an inclusive limit.

```batch
for /L %I in (2,2,8) do @echo %I
```

**Check** · Count down with a negative step and a lower bound.

```batch
for /L %I in (3,-1,1) do @echo %I
```

**Check** · Evaluate integer arithmetic directly at the interactive prompt.

```batch
set /a 6*7
```

**Check** · Launch a child shell without processing Command Processor AutoRun commands.

```batch
cmd /d /c "echo ready"
```

**Check** · Demonstrate a failure branch in a child shell without closing the current prompt.

```batch
cmd /d /c "exit /b 3" || echo failed
```

## Working examples

Open the examples folder from Starter ZIP in Command Prompt. Windows 10 or 11 Command Prompt with command extensions. Save as .cmd with CRLF endings. Interactive FOR commands use a single percent sign. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Accumulate a numeric series

SET /A reads the current total by variable name. Print after the loop to avoid early expansion of percent variables inside a parenthesized block. SETLOCAL keeps the calling environment unchanged.

Save as `Sum.cmd`

```batch
@echo off
setlocal
set /a total=0 >nul
for /L %%I in (1,1,5) do set /a total+=%%I >nul
echo %total%
endlocal
```

**Run**

```batch
cmd /d /c Sum.cmd
```

> **Expected result** · 15

### 2. Split fixed label pairs

FOR /F tokenizes the literal record using a colon delimiter. Two consecutive variable letters receive the fields. This simple approach is appropriate for fixed labels without quoted delimiters.

Save as `Labels.cmd`

```batch
@echo off
setlocal DisableDelayedExpansion
for /F "tokens=1,2 delims=:" %%A in ("fruit:pear") do echo %%A = %%B
endlocal
```

**Run**

```batch
cmd /d /c Labels.cmd
```

> **Expected result** · fruit = pear

### 3. Separate filenames from extensions

The n and x modifiers select the base name and extension without opening a file. Quoting each item preserves spaces. The loop uses literal sample names so no files need to exist.

Save as `Names.cmd`

```batch
@echo off
setlocal DisableDelayedExpansion
for %%F in ("monthly plan.txt" "cost.csv") do echo %%~nF %%~xF
endlocal
```

**Run**

```batch
cmd /d /c Names.cmd
```

> **Expected result** · monthly plan .txt then cost .csv

---

# Windows Batch

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## File-based loops

```bat
@echo off
setlocal DisableDelayedExpansion
for /f "usebackq delims=" %%A in ("files.txt") do echo "%%A"
```

Use one trusted local path per line, without surrounding quotes. The empty delimiter list keeps spaces inside each path. Blank lines and lines starting with a semicolon are skipped. Batch files use two percent signs for loop variables.

## Permission analysis

```bat
@echo off
setlocal DisableDelayedExpansion
if not exist "files.txt" exit /b 1
(
  for /f "usebackq delims=" %%A in ("files.txt") do (
    icacls "%%A"
  )
) > "permissions_audit.txt" 2>&1
```

This reads the access control entries for each file. It makes no permission changes. Check the report for missing files or access errors before comparing permissions. Each run replaces the local output file.

## Scheduled task inventory

```bat
schtasks /query /fo CSV /v > "tasks.csv"
if errorlevel 1 echo Task inventory failed.
```

Review the task name, owner, last result and schedule. Keep the CSV private because command arguments may contain sensitive values.

## Review startup settings

```bat
reg query "HKLM\Software\Microsoft\Windows\CurrentVersion\Run"
reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Run"
```

Compare machine-wide and current-user entries with an approved baseline. Confirm changes with the software owner before taking action.
