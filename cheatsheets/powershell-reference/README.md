# PowerShell Essentials · CLI and examples

## PowerShell Essentials commands

Open the examples folder from Starter ZIP in PowerShell 7. PowerShell 7. Run in pwsh under the current script policy. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pwsh) · 30 commands

### Run the examples

**Change** · Measure object properties. 7.

```powershell
pwsh -NoProfile -File .\Totals.ps1
```

**Change** · Parse an exact date. 2024-02-29.

```powershell
pwsh -NoProfile -File .\Dates.ps1
```

**Change** · Filter typed CSV values. book.

```powershell
pwsh -NoProfile -File .\Rows.ps1
```

### Shell basics

**Check** · Confirm the active PowerShell version instead of relying on the terminal title.

```powershell
$PSVersionTable.PSVersion
```

**Check** · Check the executable path before starting a child shell.

```powershell
Get-Command pwsh
```

**Check** · Discover commands that compute statistics or durations.

```powershell
Get-Command -Verb Measure
```

**Check** · Read installed usage examples for object aggregation.

```powershell
Get-Help Measure-Object -Examples
```

**Check** · Check the current provider path before opening the local scripts.

```powershell
Get-Location
```

**Check** · List script files directly in the examples directory.

```powershell
Get-ChildItem -File -Filter *.ps1
```

**Check** · Review the effective policy scopes without changing them.

```powershell
Get-ExecutionPolicy -List
```

**Check** · Check which utility module versions are installed.

```powershell
Get-Module -ListAvailable Microsoft.PowerShell.Utility
```

**Check** · Identify the current number and date formatting culture.

```powershell
Get-Culture
```

### Work with objects

**Check** · Compute multiple statistics from one pipeline.

```powershell
1..5 | Measure-Object -Sum -Average
```

**Check** · Create counts while retaining the member values in each group.

```powershell
'red','blue','red' | Group-Object
```

**Check** · Sort numeric input and suppress duplicate values.

```powershell
3,1,3,2 | Sort-Object -Unique
```

**Check** · Project file metadata without reading the script contents.

```powershell
Get-Item .\Rows.ps1 | Select-Object Name,Length
```

**Check** · Read the complete script as a single multiline string.

```powershell
Get-Content .\Totals.ps1 -Raw
```

**Check** · Inspect initialization code without executing it.

```powershell
Get-Content .\Dates.ps1 -TotalCount 2
```

**Check** · Find object-processing examples with filenames and line numbers.

```powershell
Select-String -Path .\*.ps1 -Pattern 'Object'
```

**Check** · Confirm that the input exists and is a file.

```powershell
Test-Path .\Rows.ps1 -PathType Leaf
```

**Check** · Resolve a relative example path to an absolute provider path.

```powershell
Resolve-Path .\Totals.ps1
```

**Check** · Count source lines from the pipeline.

```powershell
Get-Content .\Rows.ps1 | Measure-Object -Line
```

**Check** · Create a sortable local date label for a report.

```powershell
Get-Date -Format 'yyyy-MM-dd'
```

**Check** · Verify the year used in the date sample.

```powershell
[datetime]::IsLeapYear(2024)
```

**Check** · Serialize a boolean as a JSON boolean rather than a string.

```powershell
[pscustomobject]@{Ready=$true} | ConvertTo-Json -Compress
```

**Check** · Read a numeric property from a small JSON object.

```powershell
'{"units":4}' | ConvertFrom-Json | Select-Object -ExpandProperty units
```

**Check** · Supply missing column names for a headerless CSV record.

```powershell
'pen,2' | ConvertFrom-Csv -Header Name,Qty
```

**Check** · Join labels without an extra separator at the end.

```powershell
'red','blue' -join ', '
```

**Check** · Transform each pipeline element into its square.

```powershell
1..3 | ForEach-Object { $_ * $_ }
```

**Check** · Measure the entire pipeline including enumeration overhead.

```powershell
Measure-Command { 1..1000 | Measure-Object -Sum }
```

## Working examples

Open the examples folder from Starter ZIP in PowerShell 7. PowerShell 7. Run in pwsh under the current script policy. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Measure object properties

Pipeline objects retain their numeric properties. Measure-Object reads the Units field directly so the result does not depend on table alignment or display formatting.

Save as `Totals.ps1`

```powershell
$rows = @(
    [pscustomobject]@{ Name = 'pen'; Units = 3 }
    [pscustomobject]@{ Name = 'book'; Units = 4 }
)
($rows | Measure-Object -Property Units -Sum).Sum
```

**Run**

```powershell
pwsh -NoProfile -File .\Totals.ps1
```

> **Expected result** · 7

### 2. Parse an exact date

Use the invariant culture for a machine-readable calendar date. AddDays returns a new value and handles month boundaries automatically. Format the result explicitly before displaying it.

Save as `Dates.ps1`

```powershell
$culture = [Globalization.CultureInfo]::InvariantCulture
$start = [datetime]::ParseExact('2024-02-28', 'yyyy-MM-dd', $culture)
$start.AddDays(1).ToString('yyyy-MM-dd', $culture)
```

**Run**

```powershell
pwsh -NoProfile -File .\Dates.ps1
```

> **Expected result** · 2024-02-29

### 3. Filter typed CSV values

ConvertFrom-Csv returns text fields. Cast the quantity before comparing so 10 sorts numerically above 2. ExpandProperty emits just the selected value for downstream use.

Save as `Rows.ps1`

```powershell
$data = @'
Name,Qty
pen,2
book,10
'@
$data | ConvertFrom-Csv |
    Where-Object { [int]$_.Qty -gt 2 } |
    Select-Object -ExpandProperty Name
```

**Run**

```powershell
pwsh -NoProfile -File .\Rows.ps1
```

> **Expected result** · book

---

# PowerShell Essentials

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## PowerShell basics / discovery

- ```powershell
  Stop-Transcript
  ```
  Stops a PowerShell transcript session (if `Start-Transcript` was enabled).

- ```powershell
  Get-Content file
  ```
  Prints file contents (like `cat`). Use `-Tail 50 -Wait` to follow logs.

- ```powershell
  Get-Help command -Examples
  ```
  Shows usage examples for a cmdlet.

- ```powershell
  Get-Command *string*
  ```
  Finds commands matching a pattern (cmdlets/functions/aliases).  
  (Your `get-command 'string'` works too; wildcard form is more useful.)

- ```powershell
  Get-Service
  ```
  Lists services.

- ```powershell
  Get-WmiObject -Class Win32_Service
  ```
  Lists services via WMI (includes extra fields like PathName, StartName).

- ```powershell
  $PSVersionTable
  ```
  Shows PowerShell version and environment details.

## Output/inspection helpers

- ```powershell
  Get-Service | Measure-Object
  ```
  Counts objects returned (service count).

- ```powershell
  Get-PSDrive
  ```
  Shows PS drives (filesystem, registry hives, env:, cert:, etc.).

## Export a service report

```powershell
Get-Service |
    Sort-Object DisplayName |
    Select-Object Name, DisplayName, Status |
    Export-Csv -Path ./services.csv -NoTypeInformation
```

Choose a new output filename to keep earlier snapshots. Import the CSV to count the services grouped by status.

```powershell
Import-Csv ./services.csv | Group-Object Status | Select-Object Name, Count
```

Compare reports from the same machine. A stopped service can be normal when its startup mode is manual.
