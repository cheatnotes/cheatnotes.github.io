# Backblaze B2 Cheat Sheet

Review object storage listings, compare file versions and estimate retained bytes offline.

## Backblaze B2 commands

Use Backblaze B2 CLI v4 with a restricted application key. Replace lab-assets-unique with your globally unique private bucket. Protect the local credentials cache. Versioned uploads, hide markers and permanent deletion have different recovery behavior. Listings and retrievals can incur costs.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://b2-command-line-tool.readthedocs.io/en/v4.4.0/) · 31 commands

### Authorization and inventory

**Check** · Identify the CLI generation. Older releases use different subcommand spellings.

```bash
b2 version
```

**Change** · Authorize interactively using a key ID and application key without pasting either into a command line.

```bash
b2 account authorize
```

**Check** · Confirm which buckets this application key can access.

```bash
b2 bucket list
```

**Check** · Produce structured inventory for a local audit. Keep identifiers private.

```bash
b2 bucket list --json
```

**Check** · Inspect the bucket type, lifecycle settings and identifiers before writing.

```bash
b2 bucket get lab-assets-unique
```

**Change** · Create a private test bucket using a globally available name.

```bash
b2 bucket create lab-assets-unique allPrivate
```

**Check** · Check key names and scope with appropriate account permission. Avoid exporting the result publicly.

```bash
b2 key list
```

**Check** · Inspect configured event integrations before a bulk upload.

```bash
b2 bucket notification-rule list b2://lab-assets-unique/
```

### Browse and verify

**Check** · List the first level of the selected bucket.

```bash
b2 ls b2://lab-assets-unique/
```

**Check** · Traverse the report prefix without traversing unrelated folders.

```bash
b2 ls --recursive b2://lab-assets-unique/reports/
```

**Check** · Read file IDs, sizes and timestamps for individual entries.

```bash
b2 ls --long b2://lab-assets-unique/reports/
```

**Check** · Look for historical versions and hide markers when the latest file appears missing.

```bash
b2 ls --versions b2://lab-assets-unique/reports/
```

**Check** · Capture a structured prefix inventory suitable for downstream processing.

```bash
b2 ls --json --recursive b2://lab-assets-unique/reports/
```

**Check** · Let B2 interpret the wildcard instead of expanding it in the local shell.

```bash
b2 ls --recursive --with-wildcard 'b2://lab-assets-unique/reports/*.csv'
```

**Check** · Inspect file metadata before downloading the latest version.

```bash
b2 file info b2://lab-assets-unique/reports/report.csv
```

**Check** · Print the ordinary download URL. A private object still requires authorization.

```bash
b2 file url b2://lab-assets-unique/reports/report.csv
```

**Check** · Find abandoned multipart uploads that can consume storage.

```bash
b2 file large unfinished list b2://lab-assets-unique/
```

### Transfer and recovery

**Change** · Upload a local file under a distinct remote key. Reusing a name creates another version.

```bash
b2 file upload lab-assets-unique ./report.csv reports/report.csv
```

**Change** · Specify the response content type for a small text object.

```bash
b2 file upload --content-type text/plain lab-assets-unique ./readme.txt reports/readme.txt
```

**Check** · Read a known small nonsecret text file directly in the terminal.

```bash
b2 file cat b2://lab-assets-unique/reports/readme.txt
```

**Change** · Save the latest version to an unused local filename.

```bash
b2 file download b2://lab-assets-unique/reports/report.csv ./received.csv
```

**Change** · Retrieve an older version by the exact file ID from the long inventory.

```bash
b2 file download "b2id://$FILE_ID" ./previous.csv
```

**Check** · Compare local and downloaded bytes. An exit status of zero means the files match.

```bash
cmp ./report.csv ./received.csv
```

**Check** · Preview local-to-cloud changes and verify the transfer direction.

```bash
b2 sync --dry-run ./reports b2://lab-assets-unique/reports/
```

**Change** · Upload the reviewed changes without requesting deletion of destination-only objects.

```bash
b2 sync ./reports b2://lab-assets-unique/reports/
```

**Check** · Preview recovery into a separate empty local directory.

```bash
b2 sync --dry-run b2://lab-assets-unique/reports/ ./restore
```

**Change** · Restore current objects locally. Historical versions require separate retrieval.

```bash
b2 sync b2://lab-assets-unique/reports/ ./restore
```

**Change** · Create a hide marker so the current object no longer appears in ordinary listings.

```bash
b2 file hide b2://lab-assets-unique/reports/readme.txt
```

**Change** · Remove a recent hide marker to reveal the previous retained version.

```bash
b2 file unhide b2://lab-assets-unique/reports/readme.txt
```

**Remove** · Delete an empty disposable bucket after verifying versions, markers and unfinished uploads are cleared.

```bash
b2 bucket delete lab-assets-unique
```

**Change** · Clear cached account authorization on the current workstation.

```bash
b2 account clear
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Bucket` | Storage container |
| `File name` | Object key |
| `File ID` | Specific version |
| `contentLength` | Bytes in a stored version |

## Before you start

Use Python 3. Optional live inspection requires B2 CLI v4 and a key with list permissions scoped to a test bucket.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `versions.json`

```json
[{"fileName":"log","contentLength":200},{"fileName":"log","contentLength":320},{"fileName":"report","contentLength":100}]
```

### `bytes.py`

```python
import json, sys
from collections import Counter
with open(sys.argv[1]) as f:
    versions = json.load(f)
sizes = Counter()
for v in versions:
    if v.get("action", "upload") == "upload":
        sizes[v["fileName"]] += v["contentLength"]
for name, size in sizes.most_common():
    print(name, size)
print("Total bytes:", sum(sizes.values()))
```

## Compare logical names with retained versions

```bash
python3 bytes.py versions.json
```

The log has 520 bytes across two uploads. Total storage in this fixture is 620 bytes. Current file size alone can understate retained bytes.

## Review the bucket listing

```bash
b2 ls --help
b2 ls --recursive --versions "b2://$BUCKET/notes/"
```

Set BUCKET to a test bucket and inspect the notes prefix. The script expects the simplified JSON fixture shape above. The plain CLI listing is for comparison.

## Troubleshooting

**More rows than names** — Versions can share a file name. Compare file IDs before counting distinct uploads.

**Empty listing** — Check the exact prefix, case and restrictions on the application key.

## Further reading

[Backblaze B2 documentation](https://www.backblaze.com/docs/cloud-storage-command-line-tools)


## Practice lab

### The bucket looks small but retains older versions

Group a listing by object name and count each uploaded version once by file ID. Separate hide markers from uploads. Compare the latest visible size with total retained bytes before evaluating lifecycle rules.

## B2 CLI and Python SDK

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Scripting · Quick start · Replication

### Scripting

[Source · Backblaze/B2_Command_Line_Tool](https://github.com/Backblaze/B2_Command_Line_Tool/blob/master/doc/source/scripting.rst)

#### Choose an interface

Use `b2v5` for scripts and agents. The unversioned `b2` command selects whichever ApiVer is currently stable; a future release can select another one. ApiVer is the compatibility boundary for command syntax, machine-readable output and exit-code contracts. Version-bound interfaces still receive bug and security fixes, so do not depend on a known bug remaining unchanged. Human-readable `replication status` console output is explicitly subject to change.

#### Output formats today

The following describes successful commands in ApiVer 5, before applying `--quiet`. Empty collections or operations with nothing to report may produce no text. JSON schemas differ by command; do not assume that every JSON object has the same fields or matches a server response exactly.

Human-readable text by default; `--json` selects JSON.

Text; there is no `--json` option.

Bucket ID as text.

File bytes, without download metadata or completion messages.

`file download` to a local path

Human-readable metadata and completion messages; file bytes go to that path.

Two URL lines followed by JSON. The entire stdout stream is not a JSON document.

Human-readable reporting; a successful operation can also be silent.

Human-readable console output by default. Select JSON or CSV with `--output-format json` or `--output-format csv`.

#### Exit codes

Check the exit status before consuming stdout as a complete result.

Successful command or an explicit help request. A handled broken output pipe also returns 0; it does not prove that the downstream consumer read all the data.

Handled command failure, including SDK errors, command validation errors, missing account data or failed authorization. Also returned when `rm` reports a failed removal, ApiVer 5 `sync` reports errors or warnings, or Ctrl-C is caught during command execution. An uncaught Python exception normally prints a traceback and terminates with status 1.

Argument-parser usage error, such as an unknown option or missing argument.

These are CLI statuses, not HTTP status codes. An operating-system termination or a signal outside the command's interrupt handler need not use this table. A nonzero status can follow partial work; it does not mean that nothing changed.

#### Streams and progress

Results normally go to stdout. Upload and download progress goes to stderr.

`rm` and `sync` reporting, including their progress and operation-error reports, uses stdout. General handled command errors go to stderr.

`replication status` progress also uses stdout. With JSON or CSV, pass `--no-progress` to keep progress out of the result. CSV header cells can contain embedded newlines and CSV output ignores `--quiet`. Use a real CSV reader rather than splitting lines. These are current behaviors tracked in #1293.

Command warnings and diagnostics can appear on stderr. Optional logging can add diagnostics, so capture stderr separately from result data.

Explicit `--help` writes help to stdout and exits 0. On usage errors, help currently also goes to stdout, with the error message on stderr and exit 2. See #1156.

`--no-progress` disables progress displays on commands that support it; it does not suppress result data or every informational line. It is preferable to `--quiet` when a script needs a plain-text result.

`--quiet` suppresses ordinary text printed through the command's stdout printer, including some data results. JSON output and command stderr are forced through, and replication CSV has its own stdout path. Do not use quiet mode as a general way to discard diagnostics or as a guarantee that all data is retained. The plain-text data suppression is tracked in #1291.

On current versions, `ls --json --quiet` includes the JSON brackets and commas; the punctuation bug in #1215 is fixed. The listing also closes a started array when listing fails, unlike the historical report in #1212. Such output can contain only a partial listing, and failure before listing begins can produce no JSON. Always check the exit status, even if stdout parses as JSON.

#### Opt-in deletion confirmation

Set `B2_REQUIRE_CONFIRMATION=1` to require `--yes` for destructive commands. This setting is off by default. Unset, empty, `0`, `false`, `no`, and `off` disable it, ignoring case and surrounding whitespace. Other values enable it. Without this setting, commands behave as before. They still accept `--yes`, which has no effect when confirmation is off.

`file unhide`, which deletes a hide marker.

`sync --keep-days` can delete old file versions, so it also requires confirmation. Other sync modes do not require `--yes`. `--dry-run` never requires `--yes` for `rm` or `sync`.

When confirmation is enabled, a command without `--yes` refuses before changing data and exits with status 1. Its error names `--yes` and, where supported, `--dry-run`. The command never prompts for this confirmation, including without a terminal. Pass `--yes` after reviewing the command to allow deletion.

This setting helps prevent mistakes. It is not access control. Use application keys without delete capabilities to restrict deletion permissions.

#### Control characters

By default, text output escapes control characters when stdout is a terminal. For redirected text output, `B2_ESCAPE_CONTROL_CHARACTERS=1` enables escaping and `B2_ESCAPE_CONTROL_CHARACTERS=0` disables it. An explicit `--escape-control-characters` or `--no-escape-control-characters` option takes precedence over the environment. An invalid environment value falls back to terminal detection; a warning is logged and is subject to logging configuration. These settings apply to text rendering, not to file bytes written by a download or `file cat`. JSON output already escapes string control characters.

#### Examples captured offline

These commands were run through the unit-test command helper with b2sdk's `RawSimulator`. All values are simulator fixtures. Output blocks are copied from those runs; identifiers are not values to expect from a live account.

Plain text: create an empty fixture bucket.

```sh
b2v5 bucket create example-scripts allPrivate
```

An opt-in JSON result: list the still-empty bucket.

```sh
b2v5 ls --json b2://example-scripts/
```

A JSON-by-default result: remove the hide marker from the fixture object `example.txt` after uploading and hiding it in the simulator. The `delete` action refers to removal of that marker.

```sh
b2v5 file unhide b2://example-scripts/example.txt
```

Upload output: the fixture file contains `example content` followed by a newline, with a fixed modification time. The URL lines precede the JSON.

```sh
b2v5 file upload --no-progress example-scripts example.txt example.txt
```

CSV output: the simulator has one source object and an `example-rule` replication rule. The destination scan is disabled.

```sh
b2v5 replication status --no-progress --dont-scan-destination --output-format csv example-scripts
```

The multi-line CSV headers are tracked in #1293.

### Quick start

[Source · Backblaze/B2_Command_Line_Tool](https://github.com/Backblaze/B2_Command_Line_Tool/blob/master/doc/source/quick_start.rst)

#### Create a bucket

You can optionally store bucket info, CORS rules and lifecycle rules with the bucket.

#### Delete a bucket

returns 0 if successful, outputs a message and a non-0 return code in case of error.

### Replication

[Source · Backblaze/B2_Command_Line_Tool](https://github.com/Backblaze/B2_Command_Line_Tool/blob/master/doc/source/replication.rst)

If you have access to accounts hosting both source and destination bucket (it can be the same account), we recommend using `replication setup` command described below. Otherwise, use manual setup.

#### Setup replication

You can optionally choose source rule priority and source rule name. See replication setup command.

## Console tool · Test console tool · Internal · API

### Console tool

[Source · Backblaze/B2_Command_Line_Tool](https://github.com/Backblaze/B2_Command_Line_Tool/blob/master/b2/_internal/console_tool.py)

Attempts to find an unused random file name when the download target already exists.

```python
_UNIQUE_DOWNLOAD_NAME_ATTEMPTS = 100
```

Enable to get 0.* behavior in the command-line tool. Disable for 1.* behavior.

```python
    b2 command error (user caused).  Accepts exactly one argument: message.

    We expect users of shell scripts will parse our ``__str__`` output.
```

if value is None: return None else: return fcn(value)

class DescriptionGetter: def init(self, described_cls, kwargs): self.described_cls = described_cls self.kwargs = kwargs

```python
    Base class for Commands, providing them with tools for evaluating docstrings to CLI help texts.
    Allows for including superclasses' evaluated docstrings.
```

file_retention_mode = apply_or_none(RetentionMode, args.file_retention_mode) if file_retention_mode is None: return None

```python
Construct an updated file_info dictionary.
        Print a warning if any of file_info items will be overwritten by explicit header arguments.
```

for key, value in add_file_info.items(): if file_info is not None and key in file_info and file_info[key] != value: overwritten.append(key)

if not args.fileName: raise CommandError( f'Incorrect B2 URI was provided, expected `b2://bucketName/fileName`, but got {args.B2_URI!r}', ) self._print_stderr( 'WARNING: "bucketName fileName" arguments syntax is deprecated, use "b2://bucketName/fileName" instead' ) return B2URI(args.B2_URI, args.fileName)

class B2IDURIMixin: @classmethod def _setup_parser(cls, parser): add_b2id_uri_argument(parser) super()._setup_parser(parser)

```python
    Use ``--incremental-mode`` to allow for incremental file uploads to safe bandwidth.  This will only affect files, which
    have been appended to since last upload.
```

#### so we can skip the workaround starting from this version

try: macos_version = platform.mac_ver()[0] version_tuple = tuple(int(v) for v in macos_version.split('.')) except (KeyError, ValueError): pass else: if version_tuple and version_tuple &gt;= (15, 7, 2): return

try: from multiprocessing.synchronize import SemLock

tqdm_lock = self.progress_listener.tqdm.get_lock() if tqdm_lock.mp_lock._semlock.name is not None: SemLock._cleanup(tqdm_lock.mp_lock._semlock.name) except Exception as ex: logger.debug('Error encountered during Tqdm cleanup', exc_info=ex)

#### Keep omission (None) distinct from an explicitly empty option.

if not profile: raise argparse.ArgumentTypeError('profile must not be empty') if re.fullmatch(r'[a-zA-Z0-9_-]{1,64}', profile) is None: raise argparse.ArgumentTypeError( 'Invalid profile name: use 1 to 64 ASCII letters, digits, underscores or hyphens' ) return profile

```python
        Creates a parser for the command.

        :param subparsers: subparsers object to which add new parser
        :param parents: created ArgumentParser `parents`, see `argparse.ArgumentParser`
        :param for_docs: if parser is to be used for documentation generation
        :param name: action name
        :param b2_binary_name: B2 binary call name
        :return: created parser
```

if parents is None: parents = []

b2_binary_name = b2_binary_name or resolve_b2_bin_call_name() description = cls._get_description(NAME=b2_binary_name)

if subparsers is None: parser = B2ArgumentParser(parser_kwargs)

#### Keep a profile supplied before this subcommand.

if not self.quiet or enforce_output: self._print_helper( descriptor, descriptor.encoding, descriptor_name, *args, end=end, sanitize=self.escape_control_characters, )

#### the command from args assigned during parser preparation.

parser.add_argument('applicationKeyId', nargs='?') parser.add_argument('applicationKey', nargs='?') super()._setup_parser(parser)

#### These are not documented in the usage string.

if getattr(args, 'no_input', False) and ( not (args.applicationKeyId or os.environ.get(B2_APPLICATION_KEY_ID_ENV_VAR)) or not (args.applicationKey or os.environ.get(B2_APPLICATION_KEY_ENV_VAR)) ): self._print_stderr( 'ERROR: provide B2_APPLICATION_KEY_ID and B2_APPLICATION_KEY environment variables.' ) return 1

try: if args.applicationKeyId is None: args.applicationKeyId = os.environ.get(B2_APPLICATION_KEY_ID_ENV_VAR) or input( 'Backblaze application key ID: ' )

if args.applicationKey is None: args.applicationKey = os.environ.get(B2_APPLICATION_KEY_ENV_VAR) or getpass.getpass( 'Backblaze application key: ' ) except EOFError: self._print_stderr( 'ERROR: provide B2_APPLICATION_KEY_ID and B2_APPLICATION_KEY environment variables.' ) return 1

```python
        Perform the authorization and capability checks, report errors.

        :param application_key_id: application key ID used to authenticate
        :param application_key: application key
        :param realm: authorization realm; if None, production is used
        :return: exit status
```

allowed = self.api.account_info.get_allowed() if 'listBuckets' not in allowed['capabilities']: logger.error( 'ConsoleTool cannot work with a bucket-restricted key and no listBuckets capability' ) self._print_stderr( 'ERROR: application key has no listBuckets capability, which is required for the b2 command-line tool' ) self._print_stderr(f'Try: {self.console_tool.b2_binary_name} account get') return 1 buckets = allowed['buckets'] if buckets: existing_bucket_present = False

for item in buckets: if item['name'] is not None: existing_bucket_present = True break

```python
        Determine the realm to use for authorization.
```

if args.dev: return 'dev' if args.staging: return 'staging' if args.environment: return args.environment

add_normalized_argument(info_group, '--info', action='append') add_normalized_argument(info_group, '--no-info', action='store_true', default=False)

super()._setup_parser(parser) # add parameters from the mixins

if args.metadata_directive is not None: self._print_stderr( '--metadata-directive is deprecated, the value of this argument is determined based on the existence of ' '--content-type and --info.' )

source_b2_uri = self.get_source_b2_uri(args) destination_b2_uri = self.get_destination_b2_uri(args)

Create a new bucket.

Prints the ID of the bucket created. Optionally stores bucket info, CORS rules and lifecycle rules with the bucket. These can be given as JSON on the command line.

With `--if-not-exists`, a bucket already owned by this account succeeds if its type matches. Existing bucket settings are never changed. Looking up an existing bucket requires the listBuckets capability.

Create a new application key.

Prints the application key information. This is the only time the application key itself will be returned. Listing application keys will show their IDs, but not the secret keys.

The capabilities are passed in as a comma-separated list, like `readFiles,writeFiles`. With `--all-capabilities`, the client includes its known capabilities except notification capabilities, plus all capabilities of the current key.

The `--duration` is the length of time (in seconds) the new application key will exist. When the time expires the key will disappear and will no longer be usable. If not specified, the key will not expire.

The `--bucket` is the name of a bucket in the account. When specified, the key will only allow access to that bucket. You can specify multiple buckets by repeating the option, e.g. `--bucket bucket1 --bucket bucket2`

The `--name-prefix` restricts file access to files whose names start with the prefix.

The output is the new application key ID, followed by the application key itself. The two values returned are the two that you pass to `account authorize` to use the key.

Delete the bucket with the given name. The bucket must be empty. Prints nothing on success.

Permanently and irrevocably delete one version of a file.

readFiles (if file name not provided)

Delete the specified application key by ID. Prints the deleted application key ID.

helper methods for returning results from download commands

Download the given file-like object, and store it in the given local file.

Use `-` as the local file name to write the file contents to stdout. When the target is an existing directory, the remote file name is used; if it already exists, a unique file name is chosen. An existing regular file target is overwritten without a prompt.

Download content of a file-like object identified by B2 URI directly to stdout.

Show current account info

Prints account ID, key, auth token, URLs, and what capabilities the current application key has.

Prints all of the information about the bucket, including bucket info, CORS rules and lifecycle rules.

If `--show-size` is specified, then display the number of files (`fileCount`) in the bucket and the aggregate size of all files (`totalSize`). Hidden files and hide markers are accounted for in the reported number of files, and hidden files also contribute toward the reported aggregate size, whereas hide markers do not. Each version of a file counts as an individual file, and its size contributes toward the aggregate size. Analysis is recursive.

Note that `--show-size` requires multiple API calls, and will therefore incur additional latency, computation, and Class C transactions.

Prints all of the information about the object, but not its contents.

Display authorization token for downloading files

Prints an authorization token that is valid only for downloading files from the given bucket.

The token is valid for the duration specified, which defaults to 86400 seconds (one day).

Only files that match that given prefix can be downloaded with the token. The prefix defaults to "", which matches all files in the bucket.

Print a URL to download the given file.

The URL includes an authorization token that allows downloads from the given bucket for files whose names start with the given file name.

The URL will work for the given file, but is not specific to that file. Files with longer names that start with the given file name can also be downloaded with the same auth token.

Upload a new, hidden, version of the given file.

Delete the "hide marker" for a given file.

readFiles (if using a `b2id://` URI)

List all of the buckets in the current account.

Alternatively, the `--json` option produces machine-readable output similar (but not identical) to the server api response format.

List the application keys for the current account.

ID of the application key

Name of the application key

Name of the bucket(s) the key is restricted to, or `-` for no restriction

Date of expiration, or `-`

Time of expiration, or `-`

File name prefix, in single quotes

Comma-separated list of capabilities

None of the values contain whitespace.

For keys restricted to buckets that do not exist any more, the bucket name is replaced with `id=`, because deleted buckets do not have names any more.

Returns a pair (date_str, time_str) for the given timestamp

Lists all of the parts that have been uploaded for the given large file, which must be a file that was started but not finished or canceled.

Each output line contains the part number, length in bytes, and SHA-1 checksum. The command does not support `--json`.

Lists all of the large files in the bucket that were started, but not finished or canceled.

Each output line contains the file ID, file name, content type, and file info entries as space-separated key=value pairs. The command does not support `--json`.

The `--versions` option selects all versions of each file, not just the most recent.

The `--recursive` option will descend into folders, and will select only files, not folders.

The `--with-wildcard` option will allow using `*`, `?` and ``[]`` characters in `folderName` as a greedy wildcard, single character wildcard and range of characters. It requires the `--recursive` option. Remember to quote `folderName` to avoid shell expansion.

The `--include` and `--exclude` flags can be used to filter the files returned from the server using wildcards. You can specify multiple `--include` and `--exclude` filters. The order of filters matters. The *last* matching filter decides whether a file is included or excluded. If the given list of filters contains only INCLUDE filters, then it is assumed that all files are excluded by default.

List files in a given folder.

Using the file naming convention that `/` separates folder names from their contents, returns a list of the files and folders in a given folder. If no folder name is given, lists all files at the top level.

The `--long` option produces very wide multi-column output showing the upload date/time, file size, file id, whether it is an uploaded file or the hiding of a file, and the file name. Folders don't really exist in B2, so folders are shown with `-` in each of the fields other than the name.

The `--json` option produces machine-readable output similar to the server api response format.

The `--replication` option adds replication status to `--long` output and has no effect without `--long`. Options `--versions`, `--include`, `--exclude` and `--with-wildcard` apply only when a bucket is specified.

Note the use of quotes, to ensure that special characters are not expanded by the shell.

listBuckets (if bucket name is not provided)

Remove a "folder" or a set of files matching a pattern.

`rm` is a high-level command that under the hood utilizes multiple calls to the server, which means the server cannot guarantee consistency between multiple operations. For example if a file matching a pattern is uploaded during a run of `rm` command, it MIGHT be deleted (as "latest") instead of the one present when the `rm` run has started.

To list (but not remove) files to be deleted, use `--dry-run`. You can also list files via `ls` command - the listing behaviour is exactly the same.

The `--dry-run` option prints all the files that would be affected by the command, but removes nothing.

Normally, when an error happens during file removal, log is printed and the command goes further. If any error should be immediately breaking the command, `--fail-fast` can be passed to ensure that first error will stop the execution. This could be useful to e.g. check whether provided credentials have deleteFiles capabilities.

Using `--fail-fast` doesn't prevent the command from trying to remove further files. It just stops the progress. Since multiple files are removed in parallel, it's possible that just some of them were not reported.

Command returns 0 if all files were removed successfully and a value different from 0 if any file was left.

Use with caution. Running examples presented below can cause data-loss.

Display download URL for a file

Prints an URL that can be used to download the given file, if it is public.

If it is private, you can use `--with-auth` to include an authorization token in the URL that allows downloads from the given bucket for files whose names start with the given file name. NOTE: This param can only be used with filename urls.

Copy multiple files from source to destination.

Optionally deletes or hides destination files that the source does not have.

From a B2 bucket to a local destination.

From a local source to a B2 bucket.

From one B2 bucket to another.

Between different folders in the same B2 bucket.

Use `b2:///` for B2 paths, e.g. `b2://my-bucket-name/a/path/prefix/`.

Progress is displayed on the console unless `--no-progress` is specified. A list of actions taken is always printed.

Specify `--dry-run` to simulate the actions that would be taken.

To allow sync to run when the source directory is empty, potentially deleting all files in a bucket, specify `--allow-empty-source`. The default is to fail when the specified source directory doesn't exist or is empty.

Use `--threads` to set all three thread limits.

You can alternatively control number of threads per each operation. The number of files processed in parallel is set by `--sync-threads`, the number of files/file parts downloaded in parallel is set by `--download-threads`, and the number of files/file parts uploaded in parallel is set by `--upload-threads`. All the three parameters can be set to the same value by `--threads`. Each defaults to 10. `--threads` cannot be combined with an individual thread option set to a value other than its default. Experiment with parameters if the defaults are not working well.

Users with low-performance networks may benefit from reducing the number of threads. Using just one thread will minimize the impact on other users of the network.

### Test console tool

[Source · Backblaze/B2_Command_Line_Tool](https://github.com/Backblaze/B2_Command_Line_Tool/blob/master/test/unit/test_console_tool.py)

File: test/unit/test_console_tool.py

Runs the given command in the console tool, checking that it success, but ignoring the stdout.

```python
        stdout, stderr = self._get_stdouterr()
        actual_status = self.console_tool_class(stdout, stderr).run_command(['b2'] + argv)
        actual_stderr = self._trim_trailing_spaces(stderr.getvalue())

        if actual_stderr != '':
            print('ACTUAL STDERR:  ', repr(actual_stderr))
            print(actual_stderr)

        assert re.match(r'^(|Using https?://[\w.]+)$', actual_stderr), f'stderr: {actual_stderr!r}'
        self.assertEqual(0, actual_status, 'exit status code')

    def _trim_leading_spaces(self, s):
```

Takes the contents of a triple-quoted string, and removes the leading newline and leading spaces that come from it being indented with code.

Asserts that all keys in `subset` are present is `superset` and their corresponding values are the same

```python
        truncated_superset = {k: v for k, v in superset.items() if k in subset}
        self.maxDiff = None
        self.assertEqual(subset, truncated_superset)

    def assertListOfDictsIsContained(self, list_of_subsets, list_of_supersets):
```

Performs the same assertion as assertDictIsContained, but for dicts in two lists itertively

```python
        self.assertEqual(len(list_of_subsets), len(list_of_supersets))
        truncated_list_of_supersets = []
        for subset, superset in zip(list_of_subsets, list_of_supersets):
            truncated_list_of_supersets.append({k: v for k, v in superset.items() if k in subset})
        self.assertEqual(list_of_subsets, truncated_list_of_supersets)

    def _authorize_account(self):
```

Prepare for a test by authorizing an account and getting an account auth token

```python
        self._run_command_ignore_output(['account', 'authorize', self.account_id, self.master_key])

    def _clear_account(self):
```

Clear account auth data

```python
        self._run_command_ignore_output(['account', 'clear'])

    def _create_my_bucket(self):
        self._run_command(['bucket', 'create', 'my-bucket', 'allPublic'], 'bucket_0\n', '', 0)

    def _run_command(
        self,
        argv,
        expected_stdout=None,
        expected_stderr='',
        expected_status=0,
        format_vars=None,
        remove_version=False,
        expected_json_in_stdout: Optional[dict] = None,
        expected_part_of_stdout=None,
        unexpected_part_of_stdout=None,
    ):
```

Runs one command using the ConsoleTool, checking stdout, stderr, and the returned status code.

The expected output strings are format strings (as used by str.format), so braces need to be escaped by doubling them. The variables 'account_id' and 'master_key' are set by default, plus any variables passed in the dict format_vars.

The ConsoleTool is stateless, so we can make a new one for each call, with a fresh stdout and stderr. However, last instance of ConsoleTool is stored in `self.console_tool`, may be handy for testing internals of the tool after last command invocation.

#### Delete one

self._run_command(['bucket', 'delete', 'your-bucket'], expected_stdout, '', 0)

#### Make a bucket with an illegal name

expected_stderr = ( 'WARNING: `create-bucket` command is deprecated. Use `bucket create` instead.\n' 'ERROR: Bad request: illegal bucket name: bad/bucket/name\n' ) self._run_command(['create-bucket', 'bad/bucket/name', 'allPublic'], '', expected_stderr, 1)

#### Update one of them

self._run_command( ['update-bucket', 'my-bucket', 'allPublic'], expected_stderr='WARNING: `update-bucket` command is deprecated. Use `bucket update` instead.\n', expected_json_in_stdout=expected_json, )

#### Make sure they are there

self._run_command( ['list-buckets'], expected_stdout, 'WARNING: `list-buckets` command is deprecated. Use `bucket list` instead.\n', 0, )

#### Delete one

self._run_command( ['delete-bucket', 'your-bucket'], expected_stdout, 'WARNING: `delete-bucket` command is deprecated. Use `bucket delete` instead.\n', 0, )

#### Make two encrypted buckets

self._run_command(['bucket', 'create', 'my-bucket', 'allPrivate'], 'bucket_0\n', '', 0) self._run_command( [ 'bucket', 'create', '--default-server-side-encryption=SSE-B2', 'your-bucket', 'allPrivate', ], 'bucket_1\n', '', 0, )

#### Update the one without encryption

self._run_command( [ 'bucket', 'update', '--default-server-side-encryption=SSE-B2', 'my-bucket', 'allPublic', ], expected_json_in_stdout=expected_json, )

#### Update the one with encryption

self._run_command( ['bucket', 'update', 'your-bucket', 'allPrivate'], expected_json_in_stdout=expected_json )

#### Make sure they are there

capabilities = ['readFiles', 'listBuckets'] capabilities_with_commas = ','.join(capabilities)

#### Make a key with an illegal name

expected_stderr = 'ERROR: Bad request: illegal key name: bad_key_name\n' self._run_command( ['key', 'create', 'bad_key_name', capabilities_with_commas], '', expected_stderr, 1 )

#### Make a key with negative validDurationInSeconds

expected_stderr = 'ERROR: Bad request: valid duration must be greater than 0, and less than 1000 days in seconds\n' self._run_command( ['key', 'create', '--duration', '-456', 'goodKeyName', capabilities_with_commas], '', expected_stderr, 1, )

#### Make a key with validDurationInSeconds outside of range

expected_stderr = ( 'ERROR: Bad request: valid duration must be greater than 0, ' 'and less than 1000 days in seconds\n' ) self._run_command( ['key', 'create', '--duration', '0', 'goodKeyName', capabilities_with_commas], '', expected_stderr, 1, ) self._run_command( ['key', 'create', '--duration', '86400001', 'goodKeyName', capabilities_with_commas], '', expected_stderr, 1, )

#### Delete one key

self._run_command(['key', 'delete', 'appKeyId2'], 'appKeyId2\n', '', 0)

#### test deprecated command

self._run_command( ['delete-key', 'appKeyId5'], 'appKeyId5\n', 'WARNING: `delete-key` command is deprecated. Use `key delete` instead.\n', 0, )

#### Delete one bucket, to test listing when a bucket is gone.

self._run_command_ignore_output(['bucket', 'delete', 'my-bucket-b'])

#### List keys

self._run_command(['key', 'list'], expected_list_keys_out, '', 0) self._run_command(['key', 'list', '--long'], expected_list_keys_out_long, '', 0)

self._run_command( ['list-keys'], expected_list_keys_out, 'WARNING: `list-keys` command is deprecated. Use `key list` instead.\n', 0, ) self._run_command( ['list-keys', '--long'], expected_list_keys_out_long, 'WARNING: `list-keys` command is deprecated. Use `key list` instead.\n', 0, )

#### authorize and make calls using an application key with bucket restrictions

self._run_command(['account', 'authorize', 'appKeyId1', 'appKey1'], None, '', 0)

self._run_command(['bucket', 'get', 'my-bucket-a'], expected_json_in_stdout=expected_json) self._run_command( ['ls', '--json', *self.b2_uri_args('my-bucket-c')], '', "ERROR: Application key is restricted to buckets: ['my-bucket-a']\n", 1, )

#### Create a multi-bucket key with one of the buckets having invalid name

expected_stderr = 'Bucket not found: invalid. If you believe it exists, run `b2 bucket list` to reset cache, then try again.\n'

self._run_command( [ 'key', 'create', '--bucket', 'my-bucket-a', '--bucket', 'invalid', 'goodKeyName', capabilities_with_commas, ], '', expected_stderr, 1, )

#### Create a multi-bucket key

self._run_command( [ 'key', 'create', '--bucket', 'my-bucket-a', '--bucket', 'my-bucket-b', 'goodKeyName', capabilities_with_commas, ], 'appKeyId0 appKey0\n', '', 0, )

#### authorize and make calls using an application key with bucket restrictions

self._run_command(['account', 'authorize', 'appKeyId0', 'appKey0'], None, '', 0)

self._run_command( ['bucket', 'get', 'my-bucket-a'], expected_json_in_stdout=_get_expected_json('bucket_0', 'my-bucket-a'), )

self._run_command( ['bucket', 'get', 'my-bucket-b'], expected_json_in_stdout=_get_expected_json('bucket_1', 'my-bucket-b'), )

self._run_command( ['ls', '--json', *self.b2_uri_args('my-bucket-c')], '', "ERROR: Application key is restricted to buckets: ['my-bucket-a', 'my-bucket-b']\n", 1, )

with TempDir() as temp_dir: local_file1 = self._make_local_file(temp_dir, 'file1.txt')

#### millis and just leaves seconds.

mod_time = 1500111222 os.utime(local_file1, (mod_time, mod_time)) self.assertEqual(1500111222, os.path.getmtime(local_file1))

#### Upload a file

self._run_command( [ 'file', 'upload', '--no-progress', 'my-bucket', local_file1, 'file1.txt', '--cache-control=private, max-age=3600', ], remove_version=True, )

#### Hide file

self._run_command( ['file', 'hide', 'b2://my-bucket/file1.txt'], )

#### Hide the file

self._run_command( ['file', 'hide', 'b2://my-bucket/file1.txt'], expected_json_in_stdout=expected_json, )

#### Upload a file

self._run_command( ['ls', '--json', *self.b2_uri_args('my-bucket')], expected_stdout, '', 0 )

#### Delete one file version, passing the name in

expected_json = {'action': 'delete', 'fileId': '9998', 'fileName': 'file1.txt'}

self._run_command( ['delete-file-version', 'file1.txt', '9998'], expected_stderr='WARNING: `delete-file-version` command is deprecated. Use `rm` instead.\n', expected_json_in_stdout=expected_json, )

#### Delete one file version, not passing the name in

expected_json = {'action': 'delete', 'fileId': '9999', 'fileName': 'file1.txt'}

self._run_command( ['delete-file-version', '9999'], expected_stderr='WARNING: `delete-file-version` command is deprecated. Use `rm` instead.\n', expected_json_in_stdout=expected_json, )

#### Upload a file

expected_stdout = expected_stdout_template.format( output_path=pathlib.Path(local_download1).resolve() )

self._run_command( ['file', 'download', '--no-progress', 'b2://my-bucket/file1.txt', local_download1], expected_stdout, '', 0, ) self.assertEqual(b'hello world', self._read_file(local_download1)) self.assertEqual(mod_time, int(round(os.path.getmtime(local_download1))))

#### Download file by ID. (Same expected output as downloading by name)

local_download2 = os.path.join(temp_dir, 'download2.txt') expected_stdout = expected_stdout_template.format( output_path=pathlib.Path(local_download2).resolve() ) self._run_command( ['file', 'download', '--no-progress', 'b2id://9999', local_download2], expected_stdout, '', 0, ) self.assertEqual(b'hello world', self._read_file(local_download2))

#### List the file versions

self._run_command( ['ls', '--json', '--versions', *self.b2_uri_args('my-bucket')], expected_json_in_stdout=expected_json, )

#### Delete one file version, not passing the name in

with TempDir() as temp_dir: local_file = self._make_local_file(temp_dir, source_filename) local_file_content = self._read_file(local_file)

self._run_command( ['file', 'upload', '--no-progress', 'my-bucket', local_file, source_filename], remove_version=True, )

target_directory = os.path.join(temp_dir, 'target') os.mkdir(target_directory) command += [target_directory] self._run_command(command) self.assertEqual( local_file_content, self._read_file(os.path.join(target_directory, source_filename)) )

#### We should get another file.

command = ['sync', '--no-progress', temp_dir, 'b2://my-bucket'] self._run_command(command, expected_stdout, '', 0)

with TempDir() as temp_dir: temp_file = self._make_local_file(temp_dir, 'test-dry-run.txt')

#### dry-run

command = ['sync', '--no-progress', '--dry-run', temp_dir, 'b2://my-bucket'] self._run_command(command, expected_stdout, '', 0)

#### file should have been uploaded

command = [ 'sync', '--no-progress', '--exclude-all-symlinks', temp_dir, 'b2://my-bucket', ] self._run_command(command, expected_stdout, '', 0)

with TempDir() as temp_dir: self._make_local_file(temp_dir, 'test.txt') os.symlink('test.txt', os.path.join(temp_dir, 'alink'))

#### Exact stdout cannot be asserted because line order is non-deterministic

command = ['sync', '--no-progress', temp_dir, 'b2://my-bucket'] self._run_command(command, expected_part_of_stdout=expected_part_of_stdout)

with TempDir() as temp_dir: for file, mtime in (('test.txt', 1367900664.152), ('test2.txt', 1367600664.152)): self._make_local_file(temp_dir, file) path = os.path.join(temp_dir, file) os.utime(path, (mtime, mtime))

```python
            upload test2.txt
```

command = [ 'sync', '--no-progress', '--exclude-if-modified-after', '1367700664.152', temp_dir, 'b2://my-bucket', ] self._run_command(command, expected_stdout, '', 0)

command = [ 'sync', '--no-progress', '--exclude-if-modified-after', '1367600664.152', temp_dir, 'b2://my-bucket', ] self._run_command(command, expected_stdout, '', 0)

with TemporaryDirectory() as temp_dir: for file, utime in (('test.txt', 1367900664152), ('test2.txt', 1367600664152)): file_path = self._make_local_file(temp_dir, file) command = [ 'file', 'upload', '--no-progress', '--custom-upload-timestamp', str(utime), 'my-bucket', file_path, file, ] self._run_command(command, expected_status=0)

#### Check with no files

self._run_command(['ls', *self.b2_uri_args('my-bucket')], '', '', 0)

#### Create some files, including files in a folder

bucket = self.b2_api.get_bucket_by_name('my-bucket') bucket.upload(UploadSourceBytes(b''), 'a') bucket.upload(UploadSourceBytes(b' '), 'b/b1') bucket.upload(UploadSourceBytes(b' '), 'b/b2') bucket.upload(UploadSourceBytes(b' '), 'c') bucket.upload(UploadSourceBytes(b' '), 'c')

#### Condensed output

self._run_command(['ls', *self.b2_uri_args('my-bucket')], expected_stdout, '', 0)

#### Recursive output

self._run_command( ['ls', '--recursive', *self.b2_uri_args('my-bucket')], expected_stdout, '', 0 ) self._run_command(['ls', '-r', *self.b2_uri_args('my-bucket')], expected_stdout, '', 0)

```python
                                                                                       9999  upload  1970-01-01  00:00:05          0  a
                                                                                          -       -           -         -          0  b/
                                                                                       9995  upload  1970-01-01  00:00:05          6  c
```

self._run_command(['ls', '--long', *self.b2_uri_args('my-bucket')], expected_stdout, '', 0)

```python
                                                                                       9999  upload  1970-01-01  00:00:05          0  a
                                                                                          -       -           -         -          0  b/
                                                                                       9995  upload  1970-01-01  00:00:05          6  c
                                                                                       9996  upload  1970-01-01  00:00:05          5  c
```

self._run_command( ['ls', '--long', '--versions', *self.b2_uri_args('my-bucket')], expected_stdout, '', 0 )

#### Check with no files

self._run_command( ['ls', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', '*.txt')], '', '', 0, )

#### Create some files, including files in a folder

bucket = self.b2_api.get_bucket_by_name('my-bucket') self._upload_multiple_files(bucket)

self._run_command( ['ls', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', '*.[tc]sv')], expected_stdout, )

self._run_command( ['ls', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', '*.tsv')], expected_stdout, )

self._run_command( [ 'ls', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', 'b/b?/test.csv'), ], expected_stdout, )

self._run_command( ['ls', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', '?/test.?sv')], expected_stdout, )

self._run_command( [ 'ls', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', '?/*/*. sv'), ], expected_stdout, )

#### Check with no files

self._run_command( ['ls', '--with-wildcard', *self.b2_uri_args('my-bucket')], expected_stderr='ERROR: --with-wildcard requires --recursive to be turned on as well\n', expected_status=1, )

#### Initial condition

self.assertEqual(None, self.account_info.get_account_auth_token())

#### Authorize an account with the master key.

account_id = self.account_id self._run_command_ignore_output(['account', 'authorize', account_id, self.master_key])

#### Create a bucket to use

bucket_name = 'restrictedBucket' bucket_id = 'bucket_0' self._run_command(['bucket', 'create', bucket_name, 'allPrivate'], bucket_id + '\n', '', 0)

#### Create another bucket

other_bucket_name = 'otherBucket' self._run_command_ignore_output(['bucket', 'create', other_bucket_name, 'allPrivate'])

self.assertEqual( dict( buckets=[{'id': bucket_id, 'name': bucket_name}], capabilities=[ 'listBuckets', 'readFiles', ], namePrefix=file_prefix, ), self.account_info.get_allowed(), )

expected_create_key_stderr = ( 'ERROR: unauthorized for application key ' "with capabilities 'listBuckets,readFiles', " "restricted to buckets ['restrictedBucket'], " "restricted to files that start with 'some/file/prefix/' (unauthorized)\n" 'Try: b2 account get\n' ) self._run_command( ['key', 'create', 'goodKeyName-One', 'readFiles,listBuckets'], '', expected_create_key_stderr, 1, )

#### Create a bucket and a key restricted to that bucket.

self._authorize_account() self._run_command( ['bucket', 'create', 'my-bucket', 'allPrivate'], 'bucket_0\n', '', 0, )

#### to be able to look up the name of the bucket.

self._run_command( ['key', 'create', 'my-key', 'listFiles'], 'appKeyId0 appKey0\n', '', 0, )

#### Authorize with the key, which should result in an error.

self._run_command( ['account', 'authorize', 'appKeyId0', 'appKey0'], '', 'ERROR: application key has no listBuckets capability, which is required for the b2 command-line tool\n' 'Try: b2 account get\n', 1, )

#### Create a bucket and a key restricted to that bucket.

self._authorize_account() self._run_command( ['bucket', 'create', 'my-bucket', 'allPrivate'], 'bucket_0\n', '', 0, ) self._run_command( ['key', 'create', '--bucket', 'my-bucket', 'my-key', 'listBuckets,listFiles'], 'appKeyId0 appKey0\n', '', 0, )

#### Get rid of the bucket, leaving the key with a dangling pointer to it.

self._run_command_ignore_output(['bucket', 'delete', 'my-bucket'])

#### to be able to look up the name of the bucket.

self._run_command( ['account', 'authorize', 'appKeyId0', 'appKey0'], '', "ERROR: unable to authorize account: Application key is restricted to a bucket that doesn't exist\n", 1, )

#### Authorize with the key and list the files

self._run_command_ignore_output( ['account', 'authorize', 'appKeyId0', 'appKey0'], ) self._run_command( ['ls', *self.b2_uri_args('my-bucket')], '', '', 0, )

args = [str(val) for val in chain.from_iterable(params.items()) if val] console_tool.run_command(command + args)

download_manager = console_tool.api.services.download_manager assert download_manager.write_buffer_size == params['--write-buffer-size'] assert download_manager.check_hash is ('--skip-hash-verification' not in params)

parallel_strategy = one( strategy for strategy in download_manager.strategies if isinstance(strategy, download_manager.PARALLEL_DOWNLOADER_CLASS) ) assert parallel_strategy.max_streams == params['--max-download-streams-per-file']

command = [ 'b2', 'download-file-by-id', uploaded.id_, output_path, '--write-buffer-size', '123', '--max-download-streams-per-file', '5', '--skip-hash-verification', ]

console_tool = self.console_tool_class( mock.MagicMock(), mock.MagicMock(), ) console_tool.run_command(command)

download_manager = console_tool.api.services.download_manager assert download_manager.write_buffer_size == 123 assert download_manager.check_hash is False

parallel_strategy = one( strategy for strategy in download_manager.strategies if isinstance(strategy, download_manager.PARALLEL_DOWNLOADER_CLASS) ) assert parallel_strategy.max_streams == 5

#### Create a file

bucket = self.b2_api.get_bucket_by_name('my-bucket') file_version = bucket.upload(UploadSourceBytes(b''), 'test.txt')

#### Create some files, including files in a folder

bucket = self.b2_api.get_bucket_by_name('my-bucket') data = UploadSourceBytes(b'test-data') bucket.upload(data, 'a/test.csv') bucket.upload(data, 'a/test.tsv') bucket.upload(data, 'b/b/test.csv') bucket.upload(data, 'c/test.csv') bucket.upload(data, 'c/test.tsv') bucket.upload(data, 'test.csv') bucket.upload(data, 'test.tsv')

self._run_command( ['ls', *self.b2_uri_args('my-bucket'), '--include', '*.csv'], expected_stdout, ) self._run_command( ['ls', *self.b2_uri_args('my-bucket'), '--exclude', '*.tsv'], expected_stdout, )

self._run_command( ['ls', *self.b2_uri_args('my-bucket'), '--recursive', '--include', '*.csv'], expected_stdout, ) self._run_command( ['ls', *self.b2_uri_args('my-bucket'), '--recursive', '--exclude', '*.tsv'], expected_stdout, )

self._run_command( [ 'ls', *self.b2_uri_args('my-bucket'), '--recursive', '--exclude', '*', '--include', '*.csv', '--exclude', 'a/*', ], expected_stdout, )

#### Create a key

self._run_command( [ 'key', 'create', '--bucket', 'my-bucket-0', '--name-prefix', cc_name, 'key1', 'listBuckets,listKeys', ], 'appKeyId0 appKey0\n', expected_status=0, )

#### Authorize with the key

self._run_command( ['ls', *self.b2_uri_args('my-bucket-0'), '--no-escape-control-characters'], expected_status=1, expected_stderr=escaped_error, )

self._run_command( ['ls', *self.b2_uri_args('my-bucket-0'), '--escape-control-characters'], expected_status=1, expected_stderr=escaped_error, )

self._run_command( ['ls', *self.b2_uri_args('my-bucket-0')], expected_status=1, expected_stderr=escaped_error, )

self._run_command( ['file', 'upload', '--no-progress', 'my-bucket-0', local_file, cc_filename] )

self._run_command( ['ls', '--long', '--no-escape-control-characters', *self.b2_uri_args('my-bucket-0')], expected_part_of_stdout=cc_filename, )

self._run_command( ['ls', '--long', *self.b2_uri_args('my-bucket-0')], expected_part_of_stdout=cc_filename )

self._run_command( ['ls', '--long', '--escape-control-characters', *self.b2_uri_args('my-bucket-0')], expected_part_of_stdout=escaped_cc_filename, unexpected_part_of_stdout=cc_filename, )

self._run_command( ['file', 'upload', '--no-progress', 'my-bucket-cc', local_file, bad_str] )

self._run_command( ['file', 'upload', '--no-progress', 'my-bucket-cc', local_file, 'some_normal_text'] )

self._run_command( ['ls', *self.b2_uri_args('my-bucket-cc'), '--no-escape-control-characters'], expected_part_of_stdout=bad_str, )

self._run_command( ['ls', *self.b2_uri_args('my-bucket-cc')], expected_part_of_stdout=bad_str )

self._run_command( ['ls', *self.b2_uri_args('my-bucket-cc'), '--escape-control-characters'], expected_part_of_stdout=escaped_bad_str, )

self._run_command( ['file', 'large', 'unfinished', 'cancel', 'b2://my-bucket'], expected_stdout, '', 0 )

self._run_command( ['cancel-all-unfinished-large-files', 'my-bucket'], expected_stdout, 'WARNING: `cancel-all-unfinished-large-files` command is deprecated. Use `file large unfinished cancel` instead.\n', 0, )

self._run_command( ['file', 'large', 'parts', f'b2id://{file.file_id}'], expected_stdout, '', 0 )

self._run_command( ['list-parts', file.file_id], expected_stdout, 'WARNING: `list-parts` command is deprecated. Use `file large parts` instead.\n', 0, )

self._run_command( ['file', 'large', 'unfinished', 'list', 'b2://my-bucket'], expected_stdout, '', 0 )

self._run_command( ['list-unfinished-large-files', 'my-bucket'], expected_stdout, 'WARNING: `list-unfinished-large-files` command is deprecated. Use `file large unfinished list` instead.\n', 0, )

v3Rm.PROGRESS_REPORT_CLASS = cls.InstantReporter v4Rm.PROGRESS_REPORT_CLASS = cls.InstantReporter

self.bucket = self.b2_api.get_bucket_by_name('my-bucket') self._upload_multiple_files(self.bucket)

self._run_command(['ls', '--recursive', *self.b2_uri_args('my-bucket')], expected_stdout)

#### Uploading content of the bucket again to create second version of each file.

self._run_command( [ 'rm', '--versions', '--recursive', '--with-wildcard', *self.b2_uri_args('my-bucket', '*.csv'), ], )

self._run_command( ['ls', '--versions', '--recursive', *self.b2_uri_args('my-bucket')], expected_stdout )

self._run_command( [ 'rm', '--recursive', '--with-wildcard', '--dry-run', *self.b2_uri_args('my-bucket', '*.csv'), ], expected_stdout, )

#### Create a file

file_version = self.bucket.upload(UploadSourceBytes(b''), 'new-file.txt')

#### Before deleting

self._run_command(['ls', '--recursive', 'b2://my-bucket'], expected_stdout)

#### Delete file

self._run_command(['rm', '--no-progress', f'b2id://{file_version.id_}'], '', '', 0)

#### Create some files, including files in a folder

data = UploadSourceBytes(b'test-data') bucket.upload(data, 'a/test.csv') bucket.upload(data, 'a/test.tsv') bucket.upload(data, 'b/b/test.csv') bucket.upload(data, 'c/test.csv') bucket.upload(data, 'c/test.tsv') bucket.upload(data, 'test.csv') bucket.upload(data, 'test.tsv') bucket.upload(data, 'test.txt')

self._run_command( ['rm', '--no-progress', *self.b2_uri_args('my-rm-bucket'), *rm_args], '', '', 0 ) self._run_command( ['ls', *self.b2_uri_args('my-rm-bucket'), '--recursive'], expected_ls_stdout, )

self.rm_filters_helper(['--recursive', '--include', '*.csv'], expected_ls_stdout)

self.rm_filters_helper(['--recursive', '--exclude', '*.csv'], expected_ls_stdout)

### Internal · API

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/api.py`

**`Services`**

Gathers objects that provide high level logic over raw api usage.

Initialize Services object using given session.

`max_upload_workers` — a number of upload threads

`max_copy_workers` — a number of copy threads

`max_download_workers` — maximum number of download threads

`save_to_buffer_size` — buffer size to use when writing files using DownloadedFile.save_to

`check_download_hash` — whether to check hash of downloaded files. Can be disabled for files with internal checksums, for example, or to forcefully retrieve objects with corrupted payload or hash value

`max_download_streams_per_file` — how many streams to use for parallel downloader

**`B2Api`**

Provide file-level access to B2 services.

Adds an object-oriented layer on top of the raw API, so that buckets and files returned are Python objects with accessor methods.

The class also keeps a cache of information needed to access the service, such as auth tokens and upload URLs.

Initialize the API using the given account info.

`account_info` — To learn more about Account Info objects, see here b2sdk.v2.SqliteAccountInfo

`cache` — It is used by B2Api to cache the mapping between bucket name and bucket ids. default is b2sdk._internal.cache.DummyCache

`max_download_streams_per_file` — number of streams for parallel download manager

**`B2Api.authorize_automatically`**

Perform automatic account authorization, retrieving all account data from account info object passed during initialization.

**`B2Api.authorize_account`**

`realm` — a realm to authorize account in (usually just "production")

**`B2Api.get_account_id`**

Return the account ID.

**`B2Api.create_bucket`**

`bucket_type` — a bucket type, could be one of the following values: `"allPublic"`, `"allPrivate"`

`bucket_info` — additional bucket info to store with the bucket

`cors_rules` — bucket CORS rules to store with the bucket

`lifecycle_rules` — bucket lifecycle rules to store with the bucket

`default_server_side_encryption` — default server side encryption settings (`None` if unknown)

`is_file_lock_enabled` — boolean value specifies whether bucket is File Lock-enabled

`replication` — bucket replication rules or `None`

**`B2Api.download_file_by_id`**

Download a file with the given ID.

`progress_listener` — a progress listener object to use, or `None` to not track progress

`range_` — a list of two integers, the first one is a start position, and the second one is the end position in the file

`encryption` — encryption settings (`None` if unknown)

**`B2Api.get_bucket_by_id`**

Return the Bucket matching the given bucket_id.

**`B2Api.get_bucket_by_name`**

Return the Bucket matching the given bucket_name.

`bucket_name` — the name of the bucket to return

**`B2Api.list_buckets`**

Call `b2_list_buckets` and return a list of buckets.

When no bucket name nor ID is specified, returns *all* of the buckets in the account. When a bucket name or ID is given, returns just that bucket. When authorized with an application key restricted to one bucket, you must specify the bucket name or bucket id, or the request will be unauthorized.

`bucket_name` — the name of the one bucket to return

`bucket_id` — the ID of the one bucket to return

`use_cache` — if `True` use cached bucket list if available and not empty

**`B2Api.list_parts`**

Generator that yields a b2sdk.v2.Part for each of the parts that have been uploaded.

`file_id` — the ID of the large file that is not finished

`start_part_number` — the first part number to return; defaults to the first part

`batch_size` — the number of parts to fetch at a time from the server

**`B2Api.cancel_large_file`**

Cancel a large file upload.

**`B2Api.get_download_url_for_fileid`**

Return a URL to download the given file by ID.

**`B2Api.get_download_url_for_file_name`**

Return a URL to download the given file by name.

**`B2Api.create_key`**

`capabilities` — a list of capabilities

`key_name` — a name of a key

`valid_duration_seconds` — key auto-expire time after it is created, in seconds, or `None` to not expire

`bucket_ids` — a list of bucket IDs to restrict the key to, or `None` for no bucket restriction

`name_prefix` — a remote filename prefix to restrict the key to or `None` to not restrict

**`B2Api.list_keys`**

List application keys. Lazily perform requests to B2 cloud and return all keys.

`start_application_key_id` — an application key ID to start from or `None` to start from the beginning

**`B2Api.get_key`**

Gets information about a single key: it's capabilities, prefix, name etc

Returns `None` if the key does not exist.

Raises an exception if profile is not permitted to list keys.

**`B2Api.get_file_info`**

Gets info about file version.

`file_id` — the id of the file whose info will be retrieved.

**`B2Api.get_file_info_by_name`**

Gets info about a file version. Similar to `get_file_info` but takes the bucket name and file name instead of file id.

`bucket_name` — The name of the bucket where the file resides.

`file_name` — The name of the file whose info will be retrieved.

**`B2Api.check_bucket_name_restrictions`**

Check to see if the allowed field from authorize-account has a bucket restriction.

If it does, checks if the bucket_name for a given api call matches that. If not, it raises a b2sdk.v2.exception.RestrictedBucket error.

**`B2Api.check_bucket_id_restrictions`**

If it does, checks if the bucket_id for a given api call matches that. If not, it raises a b2sdk.v2.exception.RestrictedBucket error.

## Bucket · File version · Raw API

### Bucket

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/bucket.py`

Provide access to a bucket in B2: listing files, uploading and downloading.

`bucket_info` — an info to store with a bucket

`cors_rules` — CORS rules to store with a bucket

`lifecycle_rules` — lifecycle rules of the bucket

`revision` — a bucket revision number

`bucket_dict` — a dictionary which contains bucket parameters

`options_set` — set of bucket options strings

`default_server_side_encryption` — default server side encryption settings

`is_file_lock_enabled` — whether file locking is enabled or not

`replication` — replication rules for the bucket

**`Bucket.get_fresh_state`**

Fetch all the information about this bucket and return a new bucket object. This method does NOT change the object it is called on.

**`Bucket.set_info`**

`new_bucket_info` — new bucket info dictionary

`if_revision_is` — revision number, update the info only if *revision* equals to *if_revision_is*

**`Bucket.set_type`**

`bucket_type` — a bucket type ("allPublic" or "allPrivate")

**`Bucket.update`**

Update various bucket parameters.

`bucket_type` — a bucket type, e.g. `allPrivate` or `allPublic`

`cors_rules` — list of CORS rule dictionaries to store with a bucket

`lifecycle_rules` — lifecycle rules to store with a bucket

`default_retention` — bucket default retention setting

`is_file_lock_enabled` — specifies whether bucket should get File Lock-enabled

**`Bucket.cancel_large_file`**

Cancel a large file transfer.

**`Bucket.download_file_by_id`**

Download a file by ID.

`range_` — two integer values, start and inclusive end offsets

**`Bucket.download_file_by_name`**

Download a file by name.

Synchronizer, a *high-performance* utility that synchronizes a local folder with a Bucket.

**`Bucket.get_file_info_by_id`**

Gets a file version's by ID.

**`Bucket.get_file_info_by_name`**

Gets a file's DownloadVersion by name.

**`Bucket.get_download_authorization`**

Return an authorization token that is valid only for downloading files from the given bucket.

`file_name_prefix` — a file name prefix, only files that match it could be downloaded

`valid_duration_in_seconds` — a token is valid only during this amount of seconds

**`Bucket.list_parts`**

Get a list of all parts that have been uploaded for a given file.

**`Bucket.list_file_versions`**

Lists all of the versions for a single file.

`file_name` — the name of the file to list.

`fetch_count` — how many entries to list per API call or `None` to use the default. Acceptable values: 1 - 10000

**`Bucket.ls`**

Pretend that folders exist and yields the information about the files in a folder.

B2 has a flat namespace for the files in a bucket, but there is a convention of using "/" as if there were folders. This method searches through the flat namespace to find the files and "folders" that live within a given folder.

When the `recursive` flag is set, lists all of the files in the given folder, and all of its sub-folders.

`path` — Path to list. To reduce the number of API calls, if path points to a folder, it should end with "/". Must not start with "/". Empty string means top-level folder.

`latest_only` — when `False` returns info about all versions of a file, when `True`, just returns info about the most recent versions

`recursive` — if `True`, list folders recursively

`with_wildcard` — Accepts "*", "?", "[]" and "[!]" in path, similarly to what shell does. As of 1.19.0 it can only be enabled when recursive is also enabled. Also, in this mode, path is considered to be a filename or a pattern.

`filters` — list of filters to apply to the files returned by the server.

**`Bucket.list_unfinished_large_files`**

A generator that yields an b2sdk.v2.UnfinishedLargeFile for each unfinished large file in the bucket, starting at the given file, filtering by prefix.

`start_file_id` — a file ID to start from or None to start from the beginning

`batch_size` — the number of files to fetch at a time from the server

`prefix` — file name prefix filter

**`Bucket.upload_bytes`**

Upload bytes in memory to a B2 file.

`data_bytes` — a byte array to upload

`content_type` — the MIME type, or `None` to accept the default based on file extension of the B2 file name

`file_info` — a file info to store with the file or `None` to not store anything

`large_file_sha1` — SHA-1 hash of the result file or `None` if unknown

`custom_upload_timestamp` — override object creation date, expressed as a number of milliseconds since epoch

`cache_control` — an optional cache control setting. Syntax based on the section 14.9 of RFC 2616. Example string value: 'public, max-age=86400, s-maxage=3600, no-transform'.

`expires` — an optional cache expiration setting. If this argument is a string, its syntax must be based on the section 14.21 of RFC 2616. Example string value: 'Thu, 01 Dec 2050 16:00:00 GMT'. If this argument is a datetime, it will be converted to a string in the same format.

`content_disposition` — an optional content disposition setting. Syntax based on the section 19.5.1 of RFC 2616. Example string value: 'attachment; filename="fname.ext"'.

`content_encoding` — an optional content encoding setting.Syntax based on the section 14.11 of RFC 2616. Example string value: 'gzip'.

`content_language` — an optional content language setting. Syntax based on the section 14.12 of RFC 2616. Example string value: 'mi, en_US'.

**`Bucket.upload_local_file`**

Upload a file on local disk to a B2 file.

`local_file` — a path to a file on local disk

`file_name` — a file name of the new B2 file

`sha1_sum` — file SHA1 hash or `None` to compute it automatically

`min_part_size` — lower limit of part size for the transfer planner, in bytes

`progress_listener` — a progress listener object to use, or `None` to not report progress

**`Bucket.upload_unbound_stream`**

Upload an unbound file-like read-only object to a B2 file.

It is assumed that this object is streamed like stdin or socket, and the size is not known up front. It is up to caller to ensure that this object is open and available through the whole streaming process.

with open(sys.stdin.fileno(), mode='rb', buffering=min_part_size, closefd=False) as source: bucket.upload_unbound_stream(source, 'target-file')

bucket.upload_unbound_stream(sys.stdin.buffer, 'target-file')

but note that buffering in this case depends on the interpreter mode.

`min_part_size`, `recommended_upload_part_size` and `max_part_size` should all be greater than `account_info.get_absolute_minimum_part_size()`.

`buffers_count` describes a desired number of buffers that are to be used. Minimal amount is 2. to determine the method of uploading this stream (if there's only a single buffer we send it as a normal file, if there are at least two – as a large file). Number of buffers determines the amount of memory used by the streaming process and the amount of data that can be pulled from `read_only_object` while also uploading it. Providing more buffers allows for higher upload parallelization. While only one buffer can be filled with data at once, all others are used to send the data in parallel (limited only by the number of parallel threads).

Buffer size can be controlled by `buffer_size` parameter. If left unset, it will default to a value of `recommended_upload_part_size`. Note that in the current implementation buffers are (almost) directly sent to B2, thus whatever is picked as the `buffer_size` will also become the size of the part when uploading a large file in this manner. In rare cases, namely when the whole buffer was sent, but there was an error during sending of last bytes and a retry was issued, additional buffer (above the aforementioned limit) will be temporarily allocated.

`read_only_object` — any object containing a `read` method accepting size of the read

`recommended_upload_part_size` — the recommended part size to use for uploading local sources or `None` to determine automatically

`max_part_size` — upper limit of part size for the transfer planner, in bytes

`buffers_count` — desired number of buffers allocated, cannot be smaller than 2

`buffer_size` — size of a single buffer that we pull data to or upload data to B2. If `None`, value of `recommended_upload_part_size` is used. If that also is `None`, it will be determined automatically as "recommended upload size".

`read_size` — size of a single read operation performed on the `read_only_object`

`unused_buffer_timeout_seconds` — maximum seconds to wait for a free buffer slot. If no slot becomes free, raise `UnboundStreamBufferTimeout`.

**`Bucket.upload`**

Upload a file to B2, retrying as needed.

The source of the upload is an UploadSource object that can be used to open (and re-open) the file. The result of opening should be a binary file whose read() method returns bytes.

The function `opener` should return a file-like object, and it must be possible to call it more than once in case the upload is retried.

`upload_source` — an object that opens the source of the upload

`file_name` — the file name of the new B2 file

`min_part_size` — lower limit of part size for the transfer planner, in bytes; the account's recommended part size is used when larger

**`Bucket.create_file`**

Creates a new file in this bucket using an iterable (list, tuple etc) of remote or local sources.

Source ranges can overlap and remote sources will be prioritized over local sources (when possible). For more information and usage examples please see Advanced usage patterns.

`write_intents` — list of write intents (remote or local sources)

`file_name` — file name of the new file

`content_type` — content_type for the new file, if `None` content_type would be automatically determined or it may be copied if it resolves as single part remote source copy

`file_info` — file_info for the new file, if `None` it will be set to empty dict or it may be copied if it resolves as single part remote source copy

`recommended_upload_part_size` — the recommended part size to use for uploading local sources or `None` to determine automatically, but remote sources would be copied with maximum possible part size

`continue_large_file_id` — large file id that should be selected to resume file creation for multipart upload/copy, `None` for automatic search for this id

**`Bucket.create_file_stream`**

Creates a new file in this bucket using a stream of multiple remote or local sources.

`write_intents_iterator` — iterator of write intents which are sorted ascending by `destination_offset`

`continue_large_file_id` — large file id that should be selected to resume file creation for multipart upload/copy, if `None` in multipart case it would always start a new large file

**`Bucket.concatenate`**

Creates a new file in this bucket by concatenating multiple remote or local sources.

`outbound_sources` — list of outbound sources (remote or local)

`content_type` — content_type for the new file, if `None` content_type would be automatically determined from file name or it may be copied if it resolves as single part remote source copy

**`Bucket.concatenate_stream`**

Creates a new file in this bucket by concatenating stream of multiple remote or local sources.

`outbound_sources_iterator` — iterator of outbound sources

`encryption` — encryption setting (`None` if unknown)

**`Bucket.get_download_url`**

Get file download URL.

**`Bucket.unhide_file`**

Unhide a file by deleting the "hide marker".

**`Bucket.copy`**

Creates a new file in this bucket by (server-side) copying from an existing file.

`file_id` — file ID of existing file to copy from

`new_file_name` — file name of the new file

`content_type` — content_type for the new file, if `None` and `b2_copy_file` will be used content_type will be copied from source file - otherwise content_type would be automatically determined

`file_info` — file_info for the new file, if `None` will and `b2_copy_file` will be used file_info will be copied from source file - otherwise it will be set to empty dict

`offset` — offset of existing file that copy should start from

`length` — number of bytes to copy, if `None` then `offset` have to be `0` and it will use `b2_copy_file` without `range` parameter so it may fail if file is too large. For large files length have to be specified to use `b2_copy_part` instead.

`progress_listener` — a progress listener object to use for multipart copy, or `None` to not report progress

`destination_encryption` — encryption settings for the destination (`None` if unknown)

`source_encryption` — encryption settings for the source (`None` if unknown)

`source_file_info` — source file's file_info dict, useful when copying files with SSE-C

`source_content_type` — source file's content type, useful when copying files with SSE-C

`file_retention` — file retention setting for the new file.

`legal_hold` — legal hold setting for the new file.

**`Bucket.as_dict`**

Return bucket representation as a dictionary.

**`Bucket.get_notification_rules`**

Get all notification rules for this bucket.

**`Bucket.set_notification_rules`**

Set notification rules for this bucket.

**`BucketFactory`**

This is a factory for creating bucket objects from different kind of objects.

**`BucketFactory.from_api_response`**

Create a Bucket object from API response.

**`BucketFactory.from_api_bucket_dict`**

into a Bucket object.

`bucket_dict` — a dictionary with bucket properties

### File version

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/file_version.py`

**`BaseFileVersion`**

Base class for representing file metadata in B2 cloud.

**`BaseFileVersion.as_dict`**

represents the object as a dict which looks almost exactly like the raw api output for upload/list

**`BaseFileVersion.get_content_sha1`**

Get the file's content SHA1 hex digest from the header or, if its absent, from the file info. If both are missing, return None.

**`FileVersion`**

A structure which represents a version of a file (in B2 cloud).

**`FileVersion.expires_parsed`**

Return the expiration date as a datetime object, or None if there is no expiration date. Raise ValueError if `expires` property is not a valid HTTP-date.

**`FileVersion.get_fresh_state`**

Fetch all the information about this file version and return a new FileVersion object. This method does NOT change the object it is called on.

**`FileVersion.has_large_header`**

Determine whether FileVersion's info fits header size limit defined by B2. This function makes sense only for "advanced" buckets, i.e. those which have Server-Side Encryption or File Lock enabled.

**`DownloadVersion`**

A structure which represents metadata of an initialized download

**`FileVersionFactory`**

Construct b2sdk.v2.FileVersion objects from api responses.

**`FileVersionFactory.from_api_response`**

into a b2sdk.v2.FileVersion object.

**`DownloadVersionFactory`**

Construct b2sdk.v2.DownloadVersion objects from download headers.

**`FileIdAndName`**

A structure which represents a B2 cloud file with just `file_name` and `fileId` attributes.

Used to return data from calls to b2_delete_file_version and b2_cancel_large_file.

**`FileIdAndName.as_dict`**

represents the object as a dict which looks almost exactly like the raw api output for delete_file_version

### Raw API

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/raw_api.py`

**`MetadataDirectiveMode`**

Mode of handling metadata when copying a file

**`NotificationTargetConfiguration`**

`hmacSha256SigningSecret`, if present, has to be a string of 32 alphanumeric characters.

**`NotificationRule`**

When creating or modifying a notification rule, `isSuspended` and `suspensionReason` are ignored.

**`notification_rule_response_to_request`**

Convert NotificationRuleResponse to NotificationRule.

**`AbstractRawApi`**

Direct access to the B2 web apis.

**`B2RawHTTPApi`**

Provide access to the B2 web APIs, exactly as they are provided by b2.

Requires that you provide all necessary URLs and auth tokens for each call.

Each API call decodes the returned JSON and returns a dict.

**`B2RawHTTPApi.download_file_from_url`**

Issue a streaming request for download of a file, potentially authorized.

`url` — the full URL to download from

`range_` — two-element tuple for http Range header

`encryption` — encryption settings for downloading

**`B2RawHTTPApi.check_b2_filename`**

Raise an appropriate exception with details if the filename is unusable.

`filename` — a proposed filename in unicode

**`B2RawHTTPApi.upload_file`**

Upload one, small file to b2.

`upload_auth_token` — the auth token from b2_authorize_account

`file_name` — the name of the B2 file

`content_length` — number of bytes in the file

`content_sha1` — hex SHA1 of the contents of the file

`file_info` — extra file info to upload

`data_stream` — a file like object from which the contents of the file can be read

`server_side_encryption` — encryption setting for the file

`file_retention` — retention setting for the file

`legal_hold` — legal hold setting for the file

`custom_upload_timestamp` — custom upload timestamp for the file

## File lock · Upload source · Downloaded file

### File lock

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/file_lock.py`

**`RetentionMode`**

Enum class representing retention modes set in files and buckets

**`RetentionPeriod`**

Represent a time period (either in days or in years) that is used as a default for bucket retention

Create a retention period, provide exactly one of: days, years

**`FileRetentionSetting`**

Represent file retention settings, i.e. whether the file is retained, in which mode and until when

`retain_until` — retain until timestamp (in milliseconds since epoch (1970-01-01 00:00:00))

**`FileRetentionSetting.from_file_version_dict`**

Returns FileRetentionSetting for the given file_version_dict retrieved from the api. E.g.

**`LegalHold`**

Enum holding information about legalHold switch in a file.

**`LegalHold.is_on`**

Is the legalHold switch on?

**`LegalHold.is_off`**

Is the legalHold switch off or left as default (which also means off)?

**`LegalHold.is_unknown`**

Is the legalHold switch unknown?

**`BucketRetentionSetting`**

Represent bucket's default file retention settings, i.e. whether the files should be retained, in which mode and for how long

**`FileLockConfiguration`**

Represent bucket's file lock configuration, i.e. whether the file lock mechanism is enabled and default file retention

### Upload source

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/transfer/outbound/upload_source.py`

**`UploadMode`**

Mode of file uploads

**`AbstractUploadSource`**

The source of data for uploading to b2.

**`AbstractUploadSource.get_content_sha1`**

Returns a 40-character string containing the hex SHA1 checksum of the data in the file.

**`AbstractUploadSource.open`**

Returns a binary file-like object from which the data can be read.

**`AbstractUploadSource.is_sha1_known`**

Returns information whether SHA1 of the source is currently available. Note that negative result doesn't mean that SHA1 is not available. Calling `get_content_sha1` can still provide a valid digest.

**`UploadSourceBytes`**

Initialize upload source using given bytes.

`data_bytes` — Data that is to be uploaded.

`content_sha1` — SHA1 hexdigest of the data, or `None`.

**`UploadSourceLocalFileBase`**

Initialize upload source using provided path.

`local_path` — Any path-like object that points to a file to be uploaded.

**`UploadSourceLocalFileRange`**

`offset` — Position in the file where upload should start from.

`length` — Amount of data to be uploaded. If `None`, length of the remainder of the file is taken.

**`UploadSourceLocalFile.get_incremental_sources`**

Split the upload into a copy and upload source constructing an incremental upload

This will return a list of upload sources. If the upload cannot split, the method will return [self].

**`UploadSourceStream`**

Initialize upload source using arbitrary function.

`stream_opener` — A function that opens a stream for uploading.

`stream_length` — Length of the stream. If `None`, data will be calculated from the stream the first time it's required.

`stream_sha1` — SHA1 of the stream. If `None`, data will be calculated from the stream the first time it's required.

**`UploadSourceStreamRange`**

`offset` — Offset from which stream should be uploaded.

### Downloaded file

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/transfer/inbound/downloaded_file.py`

**`MtimeUpdatedFile`**

Helper class that facilitates updating a files mod_time after closing.

Over the time this class has grown, and now it also adds better exception handling.

**`MtimeUpdatedFile.write`**

This method is overwritten (monkey-patched) in enter for performance reasons

**`DownloadedFile`**

Result of a successful download initialization. Holds information about file's metadata and allows to perform the download.

**`DownloadedFile.save`**

Read data from B2 cloud and write it to a file-like object

`allow_seeking` — if False, download strategies that rely on seeking to write data (parallel strategies) will be discarded.

**`DownloadedFile.save_to`**

Open a local file and write data from B2 cloud to it, also update the mod_time.

`path_` — path to file to be opened

`mode` — mode in which the file should be opened

## Abstract · Application key · Sync

### Abstract

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/account_info/abstract.py`

**`AbstractAccountInfo`**

Abstract class for a holder for all account-related information that needs to be kept between API calls and between invocations of the program.

This includes: account ID, application key ID, application key, auth tokens, API URL, download URL, and uploads URLs.

This class must be THREAD SAFE because it may be used by multiple threads running in the same Python process. It also needs to be safe against multiple processes running at the same time.

**`AbstractAccountInfo.all_capabilities`**

Return a list of all possible capabilities.

**`AbstractAccountInfo.clear`**

Remove all stored information.

**`AbstractAccountInfo.list_bucket_names_ids`**

List buckets in the cache.

**`AbstractAccountInfo.refresh_entire_bucket_name_cache`**

Remove all previous name-to-id mappings and stores new ones.

`name_id_iterable` — an iterable of tuples of the form (name, id)

**`AbstractAccountInfo.save_bucket`**

Remember the ID for the given bucket name.

**`AbstractAccountInfo.get_bucket_id_or_none_from_bucket_name`**

Look up the bucket ID for the given bucket name.

**`AbstractAccountInfo.get_bucket_name_or_none_from_bucket_id`**

Look up the bucket name for the given bucket id.

**`AbstractAccountInfo.clear_bucket_upload_data`**

Remove all upload URLs for the given bucket.

**`AbstractAccountInfo.is_same_key`**

Check whether cached application key is the same as the one provided.

**`AbstractAccountInfo.is_same_account`**

Check whether cached account is the same as the one provided.

**`AbstractAccountInfo.get_account_id`**

Return account ID or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.get_application_key_id`**

Return the application key ID used to authenticate.

**`AbstractAccountInfo.get_account_auth_token`**

Return account_auth_token or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.get_api_url`**

Return api_url or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.get_application_key`**

Return application_key or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.get_download_url`**

Return download_url or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.get_realm`**

Return realm or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.get_recommended_part_size`**

Return the recommended number of bytes in a part of a large file.

**`AbstractAccountInfo.get_absolute_minimum_part_size`**

Return the absolute minimum number of bytes in a part of a large file.

**`AbstractAccountInfo.get_allowed`**

An 'allowed' dict, as returned by `b2_authorize_account`. Never `None`; for account info that was saved before 'allowed' existed, returns DEFAULT_ALLOWED.

**`AbstractAccountInfo.get_s3_api_url`**

Return s3_api_url or raises b2sdk.v2.exception.MissingAccountData exception.

**`AbstractAccountInfo.set_auth_data`**

Check permission correctness and stores the results of `b2_authorize_account`.

The allowed structure is the one returned by `b2_authorize_account`, e.g.

For keys with bucket restrictions, the name of the bucket is looked up and stored as well. The console_tool does everything by bucket name, so it's convenient to have the restricted bucket name handy.

`recommended_part_size` — recommended size of a file part

`absolute_minimum_part_size` — minimum size of a file part

`allowed` — the structure to use for old account info that was saved without 'allowed'

**`AbstractAccountInfo.allowed_is_valid`**

Make sure that all of the required fields are present

If the bucketId is for a bucket that no longer exists, or the capabilities do not allow for listBuckets, then we will not have a bucketName.

**`AbstractAccountInfo.take_bucket_upload_url`**

Return a pair (upload_url, upload_auth_token) that has been removed from the pool for this bucket, or (None, None) if there are no more left.

**`AbstractAccountInfo.put_bucket_upload_url`**

Add an (upload_url, upload_auth_token) pair to the pool available for the bucket.

`upload_auth_token` — an upload authentication token

**`AbstractAccountInfo.put_large_file_upload_url`**

Put a large file upload URL into a pool.

**`AbstractAccountInfo.take_large_file_upload_url`**

Take the chosen large file upload URL from the pool.

**`AbstractAccountInfo.clear_large_file_upload_urls`**

Clear the pool of URLs for a given file ID.

### Application key

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/application_key.py`

**`BaseApplicationKey`**

Common methods for ApplicationKey and FullApplicationKey.

`key_name` — name of the key, assigned by user

`application_key_id` — key id, used to authenticate

`capabilities` — list of capabilities assigned to this key

`expiration_timestamp_millis` — expiration time of the key

`bucket_id` — if restricted to a bucket, this is the bucket's id

`name_prefix` — if restricted to some files, this is their prefix

`options` — reserved for future use

**`BaseApplicationKey.has_capabilities`**

checks whether the key has ALL of the given capabilities

**`BaseApplicationKey.as_dict`**

Represent the key as a dict, like the one returned by B2 cloud

**`ApplicationKey`**

Dataclass for storing info about an application key returned by delete-key or list-keys.

**`ApplicationKey.from_api_response`**

Create an ApplicationKey object from a delete-key or list-key response (a parsed json object).

**`FullApplicationKey`**

Dataclass for storing info about an application key, including the actual key, as returned by create-key.

`application_key` — the actual secret key

**`FullApplicationKey.from_create_response`**

Create a FullApplicationKey object from a create-key response (a parsed json object).

### Sync

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/sync/sync.py`

**`count_files`**

Count all of the files in a local folder.

**`KeepOrDeleteMode`**

Mode of dealing with old versions of files on the destination

**`Synchronizer`**

Copies multiple "files" from source to destination. Optionally deletes or hides destination files that the source does not have.

Initialize synchronizer class and validate arguments

`max_workers` — max number of workers

`policies_manager` — object which decides which files to process

`dry_run` — test mode, does not actually transfer/delete when enabled

`allow_empty_source` — if True, do not check whether source folder is empty

`newer_file_mode` — setting which determines handling for destination files newer than on the source

`keep_days_or_delete` — setting which determines if we should delete or not delete or keep for `keep_days`

`compare_version_mode` — how to compare the source and destination files to find new ones

`compare_threshold` — must not be negative, default is 0

`keep_days` — if keep_days_or_delete is `b2sdk.v2.KeepOrDeleteMode.KEEP_BEFORE_DELETE`, then this should be greater than 0

`sync_policy_manager` — object which decides what to do with each file (upload, download, delete, copy, hide etc)

`upload_mode` — determines how file uploads are handled

`absolute_minimum_part_size` — minimum file part size for large files

**`Synchronizer.sync_folders`**

Syncs two folders. Always ensures that every file in the source is also in the destination. By default, no files are deleted. In DELETE mode, local destination files are removed when the source file is absent or hidden. For B2 destinations, all existing versions are removed if the source path is absent or a new version is transferred; otherwise, only older versions are removed and the latest is kept. KEEP_BEFORE_DELETE retains versions for the period specified by keep_days before deletion.

If scheduling fails, wait for already submitted actions to finish before propagating the scheduling error.

`now_millis` — current time in milliseconds

## Folder · Setting · Session

### Folder

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/scan/folder.py`

**`AbstractFolder`**

Interface to a folder full of files, which might be a B2 bucket, a virtual folder in a B2 bucket, or a directory on a local file system.

Files in B2 may have multiple versions, while files in local folders have just one.

**`AbstractFolder.all_files`**

Return an iterator over all of the files in the folder, in the order that B2 uses (lexicographic by object path).

It also performs filtering using policies manager.

No matter what the folder separator on the local file system is, "/" is used in the returned file names.

If a file is found, but does not exist (for example due to a broken symlink or a race), reporter will be informed about each such problem.

`reporter` — a place to report errors

`policies_manager` — a policies manager object

**`AbstractFolder.folder_type`**

Return one of: 'b2', 'local'.

**`AbstractFolder.make_full_path`**

Return the full path to the file.

**`AbstractFolder.make_write_path`**

Return the full path to a file that is about to be created, modified or deleted. Folders where that can differ from make_full_path override it.

**`join_b2_path`**

Like os.path.join, but for B2 file names where the root directory is called ''.

**`LocalFolder`**

Folder interface to a directory on the local machine.

Initialize a new folder.

`root` — path to the root of the local folder. Must be unicode.

**`LocalFolder.all_files`**

Yield a File object for each of the files anywhere under this folder, in the order they would appear in B2, unless the path is excluded by policies manager.

`policies_manager` — a policy manager object, default is DEFAULT_SCAN_MANAGER

**`LocalFolder.ensure_present`**

Make sure that the directory exists.

**`LocalFolder.ensure_non_empty`**

Make sure that the directory exists and is non-empty.

**`B2Folder`**

`bucket_name` — a name of the bucket

**`B2Folder.make_full_path`**

Make an absolute path from a file name.

### Setting

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/encryption/setting.py`

**`EncryptionKey`**

Hold information about encryption key: the key itself, and its id. The id may be None, if it's not set in encrypted file's fileInfo, or UNKNOWN_KEY_ID when that information is missing. The secret may be None, if encryption metadata is read from the server.

**`EncryptionKey.as_dict`**

Dump EncryptionKey as dict for serializing a to json for requests.

**`EncryptionSetting`**

Hold information about encryption mode, algorithm and key (for bucket default, file version info or even upload)

`key` — encryption key object for SSE-C

**`EncryptionSettingFactory.from_file_version_dict`**

Returns EncryptionSetting for the given file_version_dict retrieved from the api

**`EncryptionSettingFactory.from_bucket_dict`**

Returns EncryptionSetting for the given bucket dict retrieved from the api, or None if unauthorized

### Session

[Source · b2sdk 2.13.6](https://pypi.org/project/b2sdk/2.13.6/)

Module file · `b2sdk/_internal/session.py`

**`B2Session`**

A facade that supplies the correct api_url and account_auth_token to methods of underlying raw_api and reauthorizes if necessary.

Initialize Session using given account info.

`account_info` — an instance of b2sdk.v2.UrlPoolAccountInfo, or any custom class derived from b2sdk.v2.AbstractAccountInfo To learn more about Account Info objects, see here b2sdk.v2.SqliteAccountInfo

`cache` — an instance of the one of the following classes: b2sdk._internal.cache.DummyCache, b2sdk._internal.cache.InMemoryCache, b2sdk._internal.cache.AuthInfoCache, or any custom class derived from b2sdk._internal.cache.AbstractCache It is used by B2Api to cache the mapping between bucket name and bucket ids. default is b2sdk._internal.cache.DummyCache

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- Backblaze/B2_Command_Line_Tool contributors — MIT
- b2sdk 2.13.6 contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
