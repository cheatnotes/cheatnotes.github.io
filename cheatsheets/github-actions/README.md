# GitHub Actions Cheat Sheet

Test multiple Python versions, limit workflow permissions and diagnose individual matrix jobs.

## GitHub Actions commands

Use GitHub CLI in your repository. Replace ci.yml, 12345 and 67890 with a workflow file, run ID and job ID. A workflow must support workflow_dispatch for manual runs.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://cli.github.com/manual/gh_help_reference) · 31 commands

### Authentication and discovery

**Check** · Check the GitHub CLI build.

```bash
gh --version
```

**Change** · Start browser authentication.

```bash
gh auth login --web
```

**Check** · Confirm the active account and host.

```bash
gh auth status
```

**Check** · Verify the destination and default branch.

```bash
gh repo view --json nameWithOwner,defaultBranchRef
```

**Check** · Include disabled workflows.

```bash
gh workflow list --all
```

**Check** · Review recent executions.

```bash
gh workflow view ci.yml
```

**Check** · Inspect the definition before dispatch.

```bash
gh workflow view ci.yml --yaml
```

**Check** · Read the definition on a specific branch.

```bash
gh workflow view ci.yml --ref main --yaml
```

### Run and debug

**Change** · Dispatch a manual run on main.

```bash
gh workflow run ci.yml --ref main
```

**Change** · Pass an input declared by the workflow.

```bash
gh workflow run ci.yml -f environment=staging
```

**Check** · Identify recent run IDs.

```bash
gh run list --workflow ci.yml --limit 10
```

**Check** · Find failed runs on the default branch.

```bash
gh run list --branch main --status failure
```

**Check** · Collect machine-readable release evidence.

```bash
gh run list --json databaseId,conclusion,headSha,event
```

**Check** · Inspect jobs and status.

```bash
gh run view 12345
```

**Check** · Read failed steps only.

```bash
gh run view 12345 --log-failed
```

**Check** · Inspect one job log.

```bash
gh run view --job 67890 --log
```

**Check** · Block until completion and propagate failure.

```bash
gh run watch 12345 --exit-status
```

**Check** · Follow pull request checks.

```bash
gh pr checks 42 --watch
```

**Change** · Retry failed jobs and their dependents.

```bash
gh run rerun 12345 --failed
```

**Change** · Retry a single job and dependent work.

```bash
gh run rerun 12345 --job 67890
```

**Change** · Request cancellation. External deployments may continue.

```bash
gh run cancel 12345
```

### Artifacts and controls

**Change** · Download a named artifact into an empty folder.

```bash
gh run download 12345 -n build -D ./artifacts
```

**Check** · Review cache keys before cleanup.

```bash
gh cache list --limit 20
```

**Remove** · Remove a confirmed cache ID from the repository.

```bash
gh cache delete 12345
```

**Check** · Audit secret names without retrieving values.

```bash
gh secret list
```

**Change** · Enter a secret through the hidden interactive prompt.

```bash
gh secret set DEPLOY_TOKEN
```

**Check** · Review repository configuration variables.

```bash
gh variable list
```

**Change** · Update a nonsecret configuration value.

```bash
gh variable set DEPLOY_REGION --body us-east-1
```

**Change** · Suspend future runs for this workflow.

```bash
gh workflow disable ci.yml
```

**Change** · Re-enable triggers after maintenance.

```bash
gh workflow enable ci.yml
```

**Check** · Check self-hosted runner availability with appropriate access.

```bash
gh api repos/{owner}/{repo}/actions/runners --jq '.runners[].status'
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `on` | Event trigger |
| `matrix` | Job variants |
| `needs` | Dependency between jobs |
| `GITHUB_STEP_SUMMARY` | Markdown summary for this run |

## Before you start

A GitHub sandbox repository with Actions enabled and an existing default branch. Save both files at the exact paths shown. Hosted runners may consume account minutes.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `check.py`

```python
def normalize(tag):
    return tag.strip().lower()

assert normalize(" RC1 ") == "rc1"
assert normalize("") == ""
print("Tag checks passed")
```

### `.github/workflows/check.yml`

```yaml
name: Check tags
on: [push, workflow_dispatch]
permissions:
  contents: read
jobs:
  tags:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        python: ["3.11", "3.12"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python }}
      - run: python check.py
      - run: echo "Passed on ${{ matrix.python }}" >> "$GITHUB_STEP_SUMMARY"
```

## Check before pushing

```bash
python3 check.py
git add check.py .github/workflows/check.yml
git diff --cached
```

After review, commit and push to the sandbox. Two jobs should appear under Check tags. Disabling fail-fast lets the second version finish if the first fails.

## Inspect with GitHub CLI

```bash
gh run list --workflow check.yml --limit 3
gh run view "$RUN_ID" --log
```

Use an authenticated CLI and set `RUN_ID` from the list. Look for the Python version in each job summary.

## Troubleshooting

**Manual button missing** — The dispatch workflow must exist on the default branch.

**Missing module** — Install dependencies in each matrix job. Files and installed packages do not automatically cross job boundaries.

## Further reading

[GitHub Actions documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)


## Practice lab

### An artifact belongs to another matrix job

Include the operating system and runtime version in each artifact name. Save the tested commit ID alongside the results. Download one artifact in a downstream job and compare its revision with the triggering commit before publishing a summary.

## GitHub Actions reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Store and share data

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/tutorials/store-and-share-data.md)

### Prerequisites

Before you can complete this tutorial, you need to understand workflow artifacts.

### Uploading build and test artifacts

The output of building and testing your code often produces files you can use to debug test failures and production code that you can deploy. You can configure a workflow to build and test the code pushed to your repository and report a success or failure status. You can upload the build and test output to use for deployments, debugging failed tests or crashes, and viewing test suite coverage.

You can use the `upload-artifact` action to upload artifacts. When uploading an artifact, you can specify a single file or directory, or multiple files or directories. You can also exclude certain files or directories, and use wildcard patterns. We recommend that you provide a name for an artifact, but if no name is provided then `artifact` will be used as the default name.

### Example

For example, your repository or a web application might contain SASS and TypeScript files that you must convert to CSS and JavaScript. Assuming your build configuration outputs the compiled files in the `dist` directory, you would deploy the files in the `dist` directory to your web application server if all tests completed successfully.

```text
|-- hello-world (repository)
|   └── dist
|   └── tests
|   └── src
|       └── sass/app.scss
|       └── app.ts
|   └── output
|       └── test
|
```

This example shows you how to create a workflow for a Node.js project that builds the code in the `src` directory and runs the tests in the `tests` directory. You can assume that running `npm test` produces a code coverage report named `code-coverage.html` stored in the `output/test/` directory.

The workflow uploads the production artifacts in the `dist` directory, but excludes any markdown files. It also uploads the `code-coverage.html` report as another artifact.

To display code coverage results directly on pull requests instead of downloading artifacts, you can upload a Cobertura XML coverage report to.

### Configuring a custom artifact retention period

The `retention-days` value cannot exceed the retention limit set by the repository, organization, or enterprise.

### Downloading artifacts during a workflow run

You can use the `actions/download-artifact` action to download previously uploaded artifacts during a workflow run.

If you want to download artifacts from a different workflow or workflow run, you need to supply a token and run identifier. See Download Artifacts from other Workflow Runs or Repositories in the documentation for the `download-artifact` action.

Specify an artifact's name to download an individual artifact. If you uploaded an artifact without specifying a name, the default name is `artifact`.

You can also download all artifacts in a workflow run by not specifying a name. This can be useful if you are working with lots of artifacts.

If you download all workflow run's artifacts, a directory for each artifact is created using its name.

### Passing data between jobs in a workflow

You can use the `upload-artifact` and `download-artifact` actions to share data between jobs in a workflow. This example workflow illustrates how to pass data between jobs in the same workflow. For more information, see the actions/upload-artifact and download-artifact actions `actions/upload-artifact` and `download-artifact` actions on.

Jobs that are dependent on a previous job's artifacts must wait for the dependent job to complete successfully. This workflow uses the `needs` keyword to ensure that `job_1`, `job_2`, and `job_3` run sequentially. For example, `job_2` requires `job_1` using the `needs: job_1` syntax.

Performs a math calculation and saves the result to a text file called `math-homework.txt`.

Uses the `upload-artifact` action to upload the `math-homework.txt` file with the artifact name `homework_pre` `homework`.

Downloads the `homework_pre` `homework` artifact uploaded in the previous job. By default, the `download-artifact` action downloads artifacts to the workspace directory that the step is executing in. You can use the `path` input parameter to specify a different download directory.

Reads the value in the `math-homework.txt` file, performs a math calculation, and saves the result to `math-homework.txt` again, overwriting its contents.

Uploads the `math-homework.txt` file. As artifacts are considered immutable in `v4`, the artifact is passed a different input, `homework_final`, as a name. This upload overwrites the previously uploaded artifact because they share the same name.

Downloads the `homework_final` artifact from Job 2. `homework` artifact.

Prints the result of the math equation to the log.

The full math operation performed in this workflow example is `(3 + 7) x 9 = 90`.

The workflow run will archive any artifacts that it generated.

### Validating artifacts

Every time the upload-artifact action is used it returns an output called `digest`. This is a SHA256 digest of the Artifact you uploaded during a workflow run.

When the download-artifact action is then used to download that artifact, it automatically calculates the digest for that downloaded artifact and validates that it matches the output from the upload-artifact step.

If the digest does not match, the run will display a warning in the UI and in the job logs.

To view the SHA256 digest, open the logs for the upload-artifact job or check in the Artifact output that appears in the workflow run UI.

## Contexts

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/concepts/workflows-and-actions/contexts.md)

### About contexts

You can access contexts using the expression syntax.

### Determining when to use contexts

Default environment variables: These environment variables exist only on the runner that is executing your job.

Contexts: You can use most contexts at any point in your workflow, including when _default variables_ would be unavailable. For example, you can use contexts with expressions to perform initial processing before the job is routed to a runner for execution; this allows you to use a context with the conditional `if` keyword to determine whether a step should run. Once the job is running, you can also retrieve context variables from the runner that is executing the job, such as `runner.os`.

In this example, the `if` statement checks the `github.ref` context to determine the current branch name; if the name is `refs/heads/main`, then the subsequent steps are executed. The `if` check is processed by, and the job is only sent to the runner if the result is `true`. Once the job is sent to the runner, the step is executed and refers to the `$GITHUB_REF` variable from the runner.

## Contexts · Reference

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/contexts.md)

### Available contexts

As part of an expression, you can access context information using one of two syntaxes.

In order to use property dereference syntax, the property name must start with a letter or `_` and contain only alphanumeric characters, `-`, or `_`.

If you attempt to dereference a nonexistent property, it will evaluate to an empty string.

### Determining when to use contexts

Contexts: You can use most contexts at any point in your workflow, including when _default variables_ would be unavailable. For example, you can use contexts with expressions to perform initial processing before the job is routed to a runner for execution; this allows you to use a context with the conditional `if` keyword to determine whether a step should run. Once the job is running, you can also retrieve context variables from the runner that is executing the job, such as `runner.os`. For details of where you can use various contexts within a workflow, see Context availability.

### Context availability

Different contexts are available throughout a workflow run. For example, the `secrets` context may only be used at certain places within a job.

In addition, some functions may only be used in certain places. For example, the `hashFiles` function is not available everywhere.

The following table lists the restrictions on where each context and special function can be used within a workflow. The listed contexts are only available for the given workflow key, and may not be used anywhere else. Unless listed below, a function can be used anywhere.

You can print the contents of contexts to the log for debugging. The `toJSON` function is required to pretty-print JSON objects to the log.

### github context

The `github` context contains information about the workflow run and the event that triggered the run. You can read most of the `github` context data in environment variables.

### Example usage of the github context

This example workflow uses the `github.event_name` context to run a job only if the workflow run was triggered by the `pull_request` event.

### env context

The `env` context contains variables that have been set in a workflow, job, or step. It does not contain variables inherited by the runner process.

You can retrieve the values of variables stored in `env` context and use these values in your workflow file. You can use the `env` context in any key in a workflow step except for the `id` and `uses` keys.

If you want to use the value of a variable inside a runner, use the runner operating system's normal method for reading environment variables.

### Example contents of the env context

The contents of the `env` context is a mapping of variable names to their values. The context's contents can change depending on where it is used in the workflow run. In this example, the `env` context contains two variables.

```json
{
  "first_name": "Mona",
  "super_duper_var": "totally_awesome"
}
```

### Example usage of the env context

This example workflow shows variables being set in the `env` context at the workflow, job, and step levels. The ` $ ` syntax is then used to retrieve variable values within individual steps in the workflow.

### vars context

The `vars` context contains custom configuration variables set at the organization, repository, and environment levels.

### Example contents of the vars context

The contents of the `vars` context is a mapping of configuration variable names to their values.

```json
{
  "mascot": "Mona"
}
```

### Example usage of the vars context

This example workflow shows how configuration variables set at the repository, environment, or organization levels are automatically available using the `vars` context.

Configuration variables at the environment level are automatically available after their environment is declared by the runner.

### job context

The `job` context contains information about the currently running job.

### Example contents of the job context

This example `job` context uses a PostgreSQL service container with mapped ports. If there are no containers or service containers used in a job, the `job` context only contains `status`. The `check_run_id` and workflow identity properties (`workflow_ref`, `workflow_sha`, `workflow_repository`, `workflow_file_path`) are not available on.

```json
{
  "status": "success",
  "check_run_id": 51725241954,
  "workflow_ref": "octo-org/octo-repo/.github/workflows/deploy.yml@refs/heads/main",
  "workflow_sha": "abc123def456789abc123def456789abc123def4",
  "workflow_repository": "octo-org/octo-repo",
  "workflow_file_path": ".github/workflows/deploy.yml",
  "container": {
    "network": "github_network_53269bd575974817b43f4733536b200c"
  },
  "services": {
    "postgres": {
      "id": "60972d9aa486605e66b0dad4abb638dc3d9116f566579e418166eedb8abb9105",
      "ports": {
        "5432": "49153"
      },
      "network": "github_network_53269bd575974817b43f4733536b200c"
    }
  }
}
```

### Example usage of the job context

This example workflow configures a PostgreSQL service container, and automatically maps port 5432 in the service container to a randomly chosen available port on the host. The `job` context is used to access the number of the port that was assigned on the host.

### Example usage of job context workflow identity

The `job.workflow_*` context properties are not available on.

This example reusable workflow uses `job.workflow_repository` and `job.workflow_sha` to check out its own source code, rather than the caller's repository. This is useful when a reusable workflow needs to access files co-located with the workflow definition.

### jobs context

The `jobs` context is only available in reusable workflows, and can only be used to set outputs for a reusable workflow.

### Example contents of the jobs context

This example `jobs` context contains the result and outputs of a job from a reusable workflow run.

```json
{
  "example_job": {
    "result": "success",
    "outputs": {
      "output1": "hello",
      "output2": "world"
    }
  }
}
```

### Example usage of the jobs context

This example reusable workflow uses the `jobs` context to set outputs for the reusable workflow. Note how the outputs flow up from the steps, to the job, then to the `workflow_call` trigger.

### steps context

The `steps` context contains information about the steps in the current job that have an `id` specified and have already run.

### Example contents of the steps context

This example `steps` context shows two previous steps that had an `id` specified. The first step had the `id` named `checkout`, the second `generate_number`. The `generate_number` step had an output named `random_number`.

```json
{
  "checkout": {
    "outputs": {},
    "outcome": "success",
    "conclusion": "success"
  },
  "generate_number": {
    "outputs": {
      "random_number": "1"
    },
    "outcome": "success",
    "conclusion": "success"
  }
}
```

### Example usage of the steps context

This example workflow generates a random number as an output in one step, and a later step uses the `steps` context to read the value of that output.

### runner context

The `runner` context contains information about the runner that is executing the current job.

### Example usage of the runner context

This example workflow uses the `runner` context to set the path to the temporary directory to write logs, and if the workflow fails, it uploads those logs as artifact.

### secrets context

The `secrets` context contains the names and values of secrets that are available to a workflow run. The `secrets` context is not available for composite actions due to security reasons. If you want to pass a secret to a composite action, you need to do it explicitly as an input.

`GITHUB_TOKEN` is a secret that is automatically created for every workflow run, and is always included in the `secrets` context.

### strategy context

For workflows with a matrix, the `strategy` context contains information about the matrix execution strategy for the current job.

### Example usage of the strategy context

This example workflow uses the `strategy.job-index` property to set a unique name for a log file for each job in a matrix.

### matrix context

For workflows with a matrix, the `matrix` context contains the matrix properties defined in the workflow file that apply to the current job. For example, if you configure a matrix with the `os` and `node` keys, the `matrix` context object includes the `os` and `node` properties with the values that are being used for the current job.

There are no standard properties in the `matrix` context, only those which are defined in the workflow file.

### Example usage of the matrix context

This example workflow creates a matrix with `os` and `node` keys. It uses the `matrix.os` property to set the runner type for each job, and uses the `matrix.node` property to set the Node.js version for each job.

### needs context

The `needs` context contains outputs from all jobs that are defined as a direct dependency of the current job. Note that this doesn't include implicitly dependent jobs (for example, dependent jobs of a dependent job).

### Example usage of the needs context

This example workflow has three jobs: a `build` job that does a build, a `deploy` job that requires the `build` job, and a `debug` job that requires both the `build` and `deploy` jobs and runs only if there is a failure in the workflow. The `deploy` job also uses the `needs` context to access an output from the `build` job.

### inputs context

The `inputs` context contains input properties passed to an action, to a reusable workflow, or to a manually triggered workflow. For reusable workflows, the input names and types are defined in the `workflow_call` event configuration of a reusable workflow, and the input values are passed from `jobs..with` in an external workflow that calls the reusable workflow. For manually triggered workflows, the inputs are defined in the `workflow_dispatch` event configuration of a workflow.

The properties in the `inputs` context are defined in the workflow file. They are only available in a reusable workflow or in a workflow triggered by the `workflow_dispatch` event

### Example usage of the inputs context in a reusable workflow

This example reusable workflow uses the `inputs` context to get the values of the `build_id`, `deploy_target`, and `perform_deploy` inputs that were passed to the reusable workflow from the caller workflow.

### Example usage of the inputs context in a manually triggered workflow

This example workflow triggered by a `workflow_dispatch` event uses the `inputs` context to get the values of the `build_id`, `deploy_target`, and `perform_deploy` inputs that were passed to the workflow.

## Expressions

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/concepts/workflows-and-actions/expressions.md)

### About expressions

You can use expressions to programmatically set environment variables in workflow files and access contexts. An expression can be any combination of literal values, references to a context, or functions. You can combine literals, context references, and functions using operators.

Expressions are commonly used with the conditional `if` keyword in a workflow file to determine whether a step should run. When an `if` conditional is `true`, the step will run.

## Expressions · Reference

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/expressions.md)

### Literals

As part of an expression, you can use `boolean`, `null`, `number`, or `string` data types.

Note that in conditionals, falsy values (`false`, `0`, `-0`, `""`, `''`, `null`) are coerced to `false` and truthy (`true` and other non-falsy values) are coerced to `true`.

### Operators

When `NaN` is one of the operands of any relational comparison (`&gt;`, `&lt;`, `&gt;=`, `&lt;=`), the result is always `false`.

ignores case when comparing strings.

Objects and arrays are only considered equal when they are the same instance.

### contains

Returns `true` if `search` contains `item`. If `search` is an array, this function returns `true` if the `item` is an element in the array. If `search` is a string, this function returns `true` if the `item` is a substring of `search`. This function is not case sensitive. Casts values to a string.

### Example using an object filter

`contains(github.event.issue.labels.*.name, 'bug')` returns `true` if the issue related to the event has a label "bug".

### Example matching an array of strings

For example, `contains(fromJSON('["push", "pull_request"]'), github.event_name)` returns `true` if `github.event_name` is "push" or "pull_request".

### startsWith

Returns `true` when `searchString` starts with `searchValue`. This function is not case sensitive. Casts values to a string.

### endsWith

Returns `true` if `searchString` ends with `searchValue`. This function is not case sensitive. Casts values to a string.

### format

Replaces values in the `string`, with the variable `replaceValueN`. Variables in the `string` are specified using the `{N}` syntax, where `N` is an integer. You must specify at least one `replaceValue` and `string`. There is no maximum for the number of variables (`replaceValueN`) you can use. Escape curly braces using double braces.

### Example of format

Returns 'Hello Mona the Octocat'.

### join

The value for `array` can be an array or a string. All values in `array` are concatenated into a string. If you provide `optionalSeparator`, it is inserted between the concatenated values. Otherwise, the default separator `,` is used. Casts values to a string.

### Example of join

`join(github.event.issue.labels.*.name, ', ')` may return 'bug, help wanted'

### toJSON

Returns a pretty-print JSON representation of `value`. You can use this function to debug the information provided in contexts.

### fromJSON

Returns a JSON object or JSON data type for `value`. You can use this function to provide a JSON object as an evaluated expression or to convert any data type that can be represented in JSON or JavaScript, such as strings, booleans, null values, arrays, and objects.

### Example returning a JSON object

This workflow sets a JSON matrix in one job, and passes it to the next job using an output and `fromJSON`.

### Example returning a JSON data type

This workflow uses `fromJSON` to convert environment variables from a string to a Boolean or integer.

The workflow uses the `fromJSON()` function to convert the environment variable `continue` from a string to a boolean, allowing it to determine whether to continue-on-error or not. Similarly, it converts the `time` environment variable from a string to an integer, setting the timeout for the job in minutes.

### hashFiles

Returns a single hash for the set of files that matches the `path` pattern. You can provide a single `path` pattern or multiple `path` patterns separated by commas. The `path` is relative to the `GITHUB_WORKSPACE` directory and can only include files inside of the `GITHUB_WORKSPACE`. This function calculates an individual SHA-256 hash for each matched file, and then uses those hashes to calculate a final SHA-256 hash for the set of files. If the `path` pattern does not match any files, this returns an empty string.

You can use pattern matching characters to match file names. Pattern matching for `hashFiles` follows glob pattern matching and is case-insensitive on Windows. For more information about supported pattern matching characters, see the Patterns section in the `@actions/glob` documentation.

### Examples with a single pattern

Matches any `package-lock.json` file in the repository.

Matches all `.js` files in the `src` directory at root level, but ignores any subdirectories of `src`.

Matches all `.rb` files in the `lib` directory at root level, including any subdirectories of `lib`.

### Examples with multiple patterns

Creates a hash for any `package-lock.json` and `Gemfile.lock` files in the repository.

Creates a hash for all `.rb` files in the `lib` directory at root level, including any subdirectories of `lib`, but excluding `.rb` files in the `foo` subdirectory.

### case

Evaluates predicates in order and returns the value corresponding to the first predicate that evaluates to `true`. If no predicate matches, it returns the last argument as the default value.

### Example with a single predicate

Sets `MY_ENV_VAR` to `production` when the ref is `refs/heads/main`, otherwise sets it to `development`.

### Example with multiple predicates

Sets `MY_ENV_VAR` based on the branch: `production` for `main`, `staging` for `staging`, `development` for branches starting with `feature/`, or `unknown` for all other branches.

### Status check functions

You can use the following status check functions as expressions in `if` conditionals. A default status check of `success()` is applied unless you include one of these functions.

Outside `if` conditionals, you can use `job.status` to access the job status.

### success

Returns `true` when all previous steps have succeeded.

### always

Causes the step to always execute, and returns `true`, even when canceled. The `always` expression is best used at the step level or on tasks that you expect to run even when a job is canceled. For example, you can use `always` to send logs even when a job is canceled.

Avoid using `always` for any task that could suffer from a critical failure, for example: getting sources, otherwise the workflow may hang until it times out. If you want to run a job or step regardless of its success or failure, use the recommended alternative: `if: $ `

### cancelled

Returns `true` if the workflow was canceled.

### failure

Returns `true` when any previous step of a job fails. If you have a chain of dependent jobs, `failure()` returns `true` if any ancestor job fails.

### failure with conditions

You can include extra conditions for a step to run after a failure, but you must still include `failure()` to override the default status check of `success()` that is automatically applied to `if` conditions that don't contain a status check function.

### Object filters

You can use the `*` syntax to apply a filter and select matching items in a collection.

For example, consider an array of objects named `fruits`.

```json
[
  { "name": "apple", "quantity": 1 },
  { "name": "orange", "quantity": 2 },
  { "name": "pear", "quantity": 1 }
]
```

The filter `fruits.*.name` returns the array `[ "apple", "orange", "pear" ]`.

You may also use the `*` syntax on an object. For example, suppose you have an object named `vegetables`.

```json
{
  "scallions":
  {
    "colors": ["green", "white", "red"],
    "ediblePortions": ["roots", "stalks"]
  },
  "beets":
  {
    "colors": ["purple", "red", "gold", "white", "pink"],
    "ediblePortions": ["roots", "stems", "leaves"]
  },
  "artichokes":
  {
    "colors": ["green", "purple", "red", "black"],
    "ediblePortions": ["hearts", "stems", "leaves"]
  }
}
```

The filter `vegetables.*.ediblePortions` could evaluate to:

```json
[
  ["roots", "stalks"],
  ["hearts", "stems", "leaves"],
  ["roots", "stems", "leaves"]
]
```

Since objects don't preserve order, the order of the output cannot be guaranteed.

## Workflow syntax

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/workflow-syntax.md)

### About YAML syntax for workflows

Workflow files use YAML syntax, and must have either a `.yml` or `.yaml` file extension.

You must store workflow files in the `.github/workflows` directory of your repository.

Unlike traditional workflows that require you to script every decision as YAML job steps, use YAML frontmatter for triggers and configuration, but let you describe what you want in natural-language Markdown—so you don't need to anticipate and encode every scenario in advance.

### run-name

The name for workflow runs generated from the workflow. displays the workflow run name in the list of workflow runs on your repository's "Actions" tab. If `run-name` is omitted or is only whitespace, then the run name is set to event-specific information for the workflow run. For example, for a workflow triggered by a `push` or `pull_request` event, it is set as the commit message or the title of the pull request.

This value can include expressions and can reference the `github` and `inputs` contexts.

When using the `merge_group` event, you can configure a workflow to run only for merge groups that target specific branches.

Use the `branches` filter when you want to include branch name patterns or when you want to both include and exclude branch name patterns. Use `branches-ignore` when you only want to exclude branch name patterns. You cannot use both `branches` and `branches-ignore` for the same event in a workflow.

The branches and branches-ignore filters accept glob patterns that use characters like *, , +, ?, ! and others to match more than one branch name. If a name contains any of these characters and you want a literal match, you need to escape each of these special characters with \.

A branch whose name starts with `releases/`

```yaml
on:
  merge_group:
    types: [checks_requested]
    branches:
      - main
      - 'releases/**'
```

A branch whose name matches `releases/-alpha`, like `releases/beta/3-alpha`

```yaml
on:
  merge_group:
    types: [checks_requested]
    branches-ignore:
      - canary
      - 'releases/**-alpha'
```

You cannot use `branches` and `branches-ignore` to filter the same event in a single workflow. If you want to both include and exclude branch patterns for a single event, use the `branches` filter along with the `!` character to indicate which branches should be excluded.

If you define a branch with the `!` character, you must also define at least one branch without the `!` character. If you only want to exclude branches, use `branches-ignore` instead.

The order that you define patterns matters.

A matching negative pattern (prefixed with `!`) after a positive match will exclude the branch.

A matching positive pattern after a negative match will include the branch again.

The following workflow will run on `merge_group` events for merge groups that target `releases/10` or `releases/beta/mona`, but not for merge groups that target `releases/10-alpha` or `releases/beta/3-alpha` because the negative pattern `!releases/-alpha` follows the positive pattern.

```yaml
on:
  merge_group:
    types: [checks_requested]
    branches:
      - 'releases/**'
      - '!releases/**-alpha'
```

### on.schedule

You can use `on.schedule` to define a time schedule for your workflows.

### on.workflow_call

Use `on.workflow_call` to define the inputs and outputs for a reusable workflow. You can also map the secrets that are available to the called workflow.

### on.workflow_call.inputs

When using the `workflow_call` keyword, you can optionally specify inputs that are passed to the called workflow from the caller workflow.

In addition to the standard input parameters that are available, `on.workflow_call.inputs` requires a `type` parameter.

If a `default` parameter is not set, the default value of the input is `false` for a boolean, `0` for a number, and `""` for a string.

Within the called workflow, you can use the `inputs` context to refer to an input.

If a caller workflow passes an input that is not specified in the called workflow, this results in an error.

### on.workflow_call.inputs..type

Required if input is defined for the `on.workflow_call` keyword. The value of this parameter is a string specifying the data type of the input. This must be one of: `boolean`, `number`, or `string`.

### on.workflow_call.outputs

A map of outputs for a called workflow. Called workflow outputs are available to all downstream jobs in the caller workflow. Each output has an identifier, an optional `description,` and a `value.` The `value` must be set to the value of an output from a job within the called workflow.

### Example of on.workflow_call.outputs

For information on how to reference a job output, see `jobs..outputs`.

### on.workflow_call.secrets

A map of the secrets that can be used in the called workflow.

Within the called workflow, you can use the `secrets` context to refer to a secret.

If you are passing the secret to a nested reusable workflow, then you must use `jobs..secrets` again to pass the secret.

If a caller workflow passes a secret that is not specified in the called workflow, this results in an error.

### on.workflow_call.secrets.

A string identifier to associate with the secret.

### on.workflow_call.secrets..required

A boolean specifying whether the secret must be supplied.

### on.workflow_dispatch.inputs..required

A boolean specifying whether the input must be supplied.

### on.workflow_dispatch.inputs..type

The value of this parameter is a string specifying the data type of the input. This must be one of: `boolean`, `choice`, `number`, `environment` or `string`.

The `environment` type populates a dropdown in the Run workflow dialog with existing repository environments and supplies the selected environment name as a string. Unlike `choice`, it does not accept `options`.

Selecting an environment input does not associate a job with that environment. To apply the intended preconfigured environment's deployment protection rules and control access to its secrets, set the job's environment to that name.

### on.workflow_dispatch.inputs..description

A string description of the input parameter.

### on.workflow_dispatch.inputs..default

The default value used when the input is not specified when the workflow is triggered manually. For inputs with `type: choice`, the default must be one of the values listed in `options`.

### on.workflow_dispatch.inputs..options

A sequence of strings that sets the options of the dropdown list for an input with `type: choice`. `options` is valid only for `choice` inputs: a workflow that defines `options` on an input of any other type is invalid and fails to run.

### How permissions are calculated for a workflow job

The permissions for the `GITHUB_TOKEN` are initially set to the default setting for the enterprise, organization, or repository. If the default is set to the restricted permissions at any of these levels then this will apply to the relevant repositories. For example, if you choose the restricted default at the organization level then all repositories in that organization will use the restricted permissions as the default. The permissions are then adjusted based on any configuration within the workflow file, first at the workflow level and then at the job level. Finally, if the workflow was triggered by a pull request event other than `pull_request_target` from a forked repository, and the Send write tokens to workflows from pull requests setting is not selected, the permissions are adjusted to change any write permissions to read only.

### Setting the GITHUB_TOKEN permissions for all jobs in a workflow

You can specify `permissions` at the top level of a workflow, so that the setting applies to all jobs in the workflow.

### Using the permissions key for forked repositories

You can use the `permissions` key to add and remove `read` permissions for forked repositories, but typically you can't grant `write` access. The exception to this behavior is where an admin user has selected the Send write tokens to workflows from pull requests option in the settings.

### env

Variables in the `env` map cannot be defined in terms of other variables in the map.

### cache-mode

Use `cache-mode` to control the level of cache access that jobs in the workflow are granted. Setting `cache-mode` at the top level applies to every job in the workflow, unless a job overrides it with `jobs..cache-mode`.

Access is enforced with scoped cache tokens, so a job cannot restore or save caches beyond the mode it is granted. `cache-mode` accepts the following values.

If you omit `cache-mode`, a `read` or `write` default is used based on the trigger type.

When a cache operation is not permitted by the effective mode, the cache step logs an informational message and continues. The job and workflow do not fail. A skipped restore is treated as a cache miss; a skipped save is simply not performed.

### jobs..cache-mode

Use `jobs..cache-mode` to set the level of cache access for a single job. A value set here overrides any workflow-level `cache-mode` for this job only.

The accepted values are `read`, `write`, `write-only`, and `none`, with the same meanings as the top-level key. If neither the job nor the workflow sets `cache-mode`, a trigger-based default applies.

You can also set `cache-mode` on a job that calls a reusable workflow to limit the cache access granted to the called workflow.

### jobs..steps

A job contains a sequence of tasks called `steps`. Steps can run commands, run setup tasks, or run an action in your repository, a public repository, or an action published in a Docker registry. Not all steps run actions, but all actions run as a step. Each step runs in its own process in the runner environment and has access to the workspace and filesystem. Because steps run in their own process, changes to environment variables are not preserved between steps. provides built-in steps to set up and complete a job.

## Dependency caching

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/concepts/workflows-and-actions/dependency-caching.md)

### About workflow dependency caching

Workflow runs often reuse the same outputs or downloaded dependencies from one run to another. For example, package and dependency management tools such as Maven, Gradle, npm, and Yarn keep a local cache of downloaded dependencies.

When using self-hosted runners, caches from workflow runs are stored on -owned cloud storage. A customer-owned storage solution is only available with.

### Cache security

Caches are shared based on the branch or tag a workflow run uses, not on the identity of the workflow or job. Any run that can read a cache restores its contents as-is, so you should treat restored files as untrusted input and never store secrets or other sensitive data in a cache.

Untrusted workflows can read sensitive cache contents, such as when a `pull_request` from a fork restores a cache. Poisoned caches can lead to code execution in trusted workflows. To limit the risk of cache poisoning, gives workflows that run in response to low-trust triggers read-only access to caches in the default branch's scope. A workflow or job can override this read-only restriction by explicitly declaring a write-capable `cache-mode`, which reintroduces the cache-poisoning risk for that workflow.

## Workflow commands

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/workflow-commands.md)

### About workflow commands

Actions can communicate with the runner machine to set environment variables, output values used by other actions, add debug messages to the output logs, and other tasks.

Most workflow commands use the `echo` command in a specific format, while others are invoked by writing to a file.

### Example of a workflow command

Workflow command and parameter names are case insensitive.

If you are using Command Prompt, omit double quote characters (`"`) when using workflow commands.

### Using workflow commands to access toolkit functions

The actions/toolkit includes a number of functions that can be executed as workflow commands. Use the `::` syntax to run the workflow commands within your YAML file; these commands are then sent to the runner over `stdout`.

For example, instead of using code to create an error annotation, as below:

You can use the `error` command in your workflow to create the same error annotation:

### Setting a debug message

Prints a debug message to the log. You must create a secret named `ACTIONS_STEP_DEBUG` with the value `true` to see the debug messages set by this command in the log.

```text
::debug::{message}
```

### Setting a notice message

Creates a notice message and prints the message to the log.

```text
::notice file={name},line={line},endLine={endLine},title={title}::{message}
```

### Setting a warning message

Creates a warning message and prints the message to the log.

```text
::warning file={name},line={line},endLine={endLine},title={title}::{message}
```

### Setting an error message

Creates an error message and prints the message to the log.

```text
::error file={name},line={line},endLine={endLine},title={title}::{message}
```

### Grouping log lines

Creates an expandable group in the log. To create a group, use the `group` command and specify a `title`. Anything you print to the log between the `group` and `endgroup` commands is nested inside an expandable entry in the log.

```text
::group::{title}
::endgroup::
```

### Masking a value in a log

Masking a value prevents a string or variable from being printed in the log. Each masked word separated by whitespace is replaced with the `*` character. You can use an environment variable or string for the mask's `value`. This must be done once per value per job. When you mask a value, it is treated as a secret and will be redacted on the runner. For example, after you mask a value, you won't be able to set that value as an output.

When you print `"Mona The Octocat"` in the log, you'll see `"*"`.

```bash
echo "::add-mask::Mona The Octocat"
```

Make sure you register the secret with 'add-mask' before outputting it in the build logs or using it in any other workflow commands.

When you print the variable `MY_NAME` or the value `"Mona The Octocat"` in the log, you'll see `"*"` instead of `"Mona The Octocat"`.

Generate the secret (without outputting it).

Use `GITHUB_OUTPUT` to make the secret available to other steps within the job.

If you want to pass a masked secret between jobs or workflows, you should store the secret in a store and then retrieve it in the subsequent job or workflow.

### Setup

Set up a secret store to store the secret that you will generate during your workflow. For example, Vault.

Generate a key for reading and writing to that secret store. Store the key as a repository secret. In the following example workflow, the secret name is `SECRET_STORE_CREDENTIALS`.

### Workflow

This workflow uses an imaginary secret store, `secret-store`, which has imaginary commands `store-secret` and `retrieve-secret`. `some/secret-store@ 27b31702a0e7fc50959f5ad993c78deac1bdfc29` is an imaginary action that installs the `secret-store` application and configures it to connect to an `instance` with `credentials`.

### Stopping and starting workflow commands

Stops processing any workflow commands. This special command allows you to log anything without accidentally running a workflow command. For example, you could stop logging to output an entire script that has comments.

To stop the processing of workflow commands, pass a unique token to `stop-commands`. To resume processing workflow commands, pass the same token that you used to stop workflow commands.

Make sure the token you're using is randomly generated and unique for each run.

### Sending values to the pre and post actions

You can create environment variables for sharing with your workflow's `pre:` or `post:` actions by writing to the file located at `GITHUB_STATE`. For example, you can create a file with the `pre:` action, pass the file location to the `main:` action, and then use the `post:` action to delete the file. Alternatively, you could create a file with the `main:` action, pass the file location to the `post:` action, and also use the `post:` action to delete the file.

If you have multiple `pre:` or `post:` actions, you can only access the saved value in the action where it was written to `GITHUB_STATE`.

The `GITHUB_STATE` file is only available within an action. The saved value is stored as an environment value with the `STATE_` prefix.

### Environment files

During the execution of a workflow, the runner generates temporary files that can be used to perform certain actions. The path to these files can be accessed and edited using GitHub's default environment variables. You will need to use UTF-8 encoding when writing to these files to ensure proper processing of the commands. Multiple commands can be written to the same file, separated by newlines. To use environment variables in a GitHub Action, you create or modify `.env` files using specific GitHub Actions commands.

### Setting an environment variable

You can make an environment variable available to any subsequent steps in a workflow job by defining or updating the environment variable and writing this to the `GITHUB_ENV` environment file. The step that creates or updates the environment variable does not have access to the new value, but all subsequent steps in a job will have access.

Due to security restrictions, `GITHUB_ENV` cannot be used to set the `NODE_OPTIONS` environment variable.

### Multiline strings

For multiline strings, you may use a delimiter with the following syntax.

Make sure the delimiter you're using won't occur on a line of its own within the value. If the value is completely arbitrary then you shouldn't use this format. Write the value to a file instead.

### Example of a multiline string

This example uses `EOF` as the delimiter, and sets the `JSON_RESPONSE` environment variable to the value of the `curl` response.

### Setting an output parameter

Sets a step's output parameter. Note that the step will need an `id` to be defined to later retrieve the output value. You can set multi-line output values with the same technique used in the Multiline strings section to define multi-line environment variables.

### Adding a job summary

You can set some custom Markdown for each job so that it will be displayed on the summary page of a workflow run. You can use job summaries to display and group unique content, such as test result summaries, so that someone viewing the result of a workflow run doesn't need to go into the logs to see important information related to the run, such as failures.

Job summaries support flavored Markdown, and you can add your Markdown content for a step to the `GITHUB_STEP_SUMMARY` environment file. `GITHUB_STEP_SUMMARY` is unique for each step in a job.

When a job finishes, the summaries for all steps in a job are grouped together into a single job summary and are shown on the workflow run summary page. If multiple jobs generate summaries, the job summaries are ordered by job completion time.

### Multiline Markdown content

For multiline Markdown content, you can use `&gt;&gt;` to continuously append content for the current step. With every append operation, a newline character is automatically added.

### Overwriting job summaries

To clear all content for the current step, you can use `&gt;` to overwrite any previously added content in Bash, or remove `-Append` in PowerShell

### Removing job summaries

To completely remove a summary for the current step, the file that `GITHUB_STEP_SUMMARY` references can be deleted.

### Example of removing job summaries

After a step has completed, job summaries are uploaded and subsequent steps cannot modify previously uploaded Markdown content. Summaries automatically mask any secrets that might have been added accidentally. If a job summary contains sensitive information that must be deleted, you can delete the entire workflow run to remove all its job summaries.

### Step isolation and limits

Job summaries are isolated between steps and each step is restricted to a maximum size of 1MiB. Isolation is enforced between steps so that potentially malformed Markdown from a single step cannot break Markdown rendering for subsequent steps. If more than 1MiB of content is added for a step, then the upload for the step will fail and an error annotation will be created. Upload failures for job summaries do not affect the overall status of a step or a job. A maximum of 20 job summaries from steps are displayed per job.

### Adding a system path

Prepends a directory to the system `PATH` variable and automatically makes it available to all subsequent actions in the current job; the currently running action cannot access the updated path variable. To see the currently defined paths for your job, you can use `echo "$PATH"` in a step or an action.

## Dependency caching · Reference

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/dependency-caching.md)

### cache action usage

First, it searches for an exact match to your provided `key`.

If no exact match is found, it will search for partial matches of the `key`.

If there is still no match found, and you've provided `restore-keys`, these keys will be checked sequentially for partial matches.

If there is an exact match to the provided `key`, this is considered a cache hit. If no cache exactly matches the provided `key`, this is considered a cache miss. On a cache miss, the action automatically creates a new cache if the job completes successfully. The new cache will use the `key` you provided and contains the files you specify in `path`.

You cannot change the contents of an existing cache. Instead, you can create a new cache with a new key.

### Input parameters for the cache action

`key`: Required The key created when saving a cache and the key used to search for a cache. It can be any combination of variables, context values, static strings, and functions. Keys have a maximum length of 512 characters, and keys longer than the maximum length will cause the action to fail.

`path`: Required The path(s) on the runner to cache or restore.

You can specify either directories or single files, and glob patterns are supported.

You can specify absolute paths, or paths relative to the workspace directory.

`enableCrossOsArchive`: Optional A boolean value that when enabled, allows Windows runners to save or restore caches independent of the operating system the cache was created on. If this parameter is not set, it defaults to `false`.

We recommend that you don't store any sensitive information, such as access tokens or login credentials, in files in the cache path. Anyone with read access can create a pull request on a repository and access the contents of a cache. Additionally, forks of a repository can create pull requests on the base branch and access caches on the base branch.

### Output parameters for the cache action

`cache-hit`: A boolean value to indicate an exact match was found for the key.

### Cache hits and misses

When `key` exactly matches an existing cache, it's called a _cache hit_, and the action restores the cached files to the `path` directory.

When `key` doesn't match an existing cache, it's called a _cache miss_, and a new cache is automatically created if the job completes successfully.

If you provide `restore-keys`, the `cache` action sequentially searches for any caches that match the list of `restore-keys`.

When there is an exact match, the action restores the files in the cache to the `path` directory.

If there are no exact matches, the action searches for partial matches of the restore keys. When the action finds a partial match, the most recent cache is restored to the `path` directory.

The `cache` action completes and the next step in the job runs.

If the job completes successfully, the action automatically creates a new cache with the contents of the `path` directory.

For a more detailed explanation of the cache matching process, see Cache key matching.

### Example using the cache action

This example creates a new cache when the packages in `package-lock.json` file change, or when the runner's operating system changes. The cache key uses contexts and expressions to generate a key that includes the runner's operating system and a SHA-256 hash of the `package-lock.json` file.

### Using contexts to create cache keys

A cache key can include any of the contexts, functions, literals, and operators supported by.

Using expressions to create a `key` allows you to automatically create a new cache when dependencies change.

For example, you can create a `key` using an expression that calculates the hash of an npm `package-lock.json` file. So, when the dependencies that make up the `package-lock.json` file change, the cache key changes and a new cache is automatically created.

```yaml
npm-d5ea0750
```

### Using the output of the cache action

You can use the output of the `cache` action to do something based on whether a cache hit or miss occurred. When an exact match is found for a cache for the specified `key`, the `cache-hit` output is set to `true`.

### Cache key matching

The `cache` action first searches for cache hits for `key` and the cache _version_ in the branch containing the workflow run. If there is no hit, it searches for prefix-matches for `key`, and if there is still no hit, it searches for `restore-keys` and the _version_. If there are still no hits in the current branch, the `cache` action retries the same steps on the default branch. Please note that the scope restrictions apply during the search.

Cache version is a way to stamp a cache with metadata of the `path` and the compression tool used while creating the cache. This ensures that the consuming workflow run uniquely matches a cache it can actually decompress and use.

`restore-keys` allows you to specify a list of alternate restore keys to use when there is a cache miss on `key`. You can create multiple restore keys ordered from the most specific to least specific. The `cache` action searches the `restore-keys` in sequential order. When a key doesn't match directly, the action searches for keys prefixed with the restore key. If there are multiple partial matches for a restore key, the action returns the most recently created cache.

### Example using multiple restore keys

The runner evaluates the expressions, which resolve to these `restore-keys`:

```yaml
restore-keys: |
  npm-feature-d5ea0750
  npm-feature-
  npm-
```

`npm-feature-d5ea0750` matches a specific hash.

`npm-feature-` matches cache keys prefixed with `npm-feature-`.

`npm-` matches any keys prefixed with `npm-`.

### Example of search priority

Key `npm-feature-d5ea0750` in the `feature` branch

Key `npm-feature-` in the `feature` branch

Key `npm-` in the `feature` branch

Key `npm-feature-d5ea0750` in the `main` branch

Key `npm-feature-` in the `main` branch

Key `npm-` in the `main` branch

If you are caching the package managers listed below, using their respective setup-* actions requires minimal configuration and will create and restore dependency caches for you.

### Restrictions for accessing a cache

Access restrictions provide cache isolation and security by creating a logical boundary between different branches or tags. Workflow runs can restore caches created in either the current branch or the default branch (usually `main`). If a workflow run is triggered for a pull request, it can also restore caches created in the base branch, including base branches of forked repositories. For example, if the branch `feature-b` has the base branch `feature-a`, a workflow run triggered on a pull request would have access to caches created in the default `main` branch, the base `feature-a` branch, and the current `feature-b` branch.

Workflow runs cannot restore caches created for child branches or sibling branches. For example, a cache created for the child `feature-b` branch would not be accessible to a workflow run triggered on the parent `main` branch. Similarly, a cache created for the `feature-a` branch with the base `main` would not be accessible to its sibling `feature-c` branch with the base `main`. Workflow runs also cannot restore caches created for different tag names. For example, a cache created for the tag `release-a` with the base `main` would not be accessible to a workflow run triggered for the tag `release-b` with the base `main`.

Multiple workflow runs in a repository can share caches. A cache created for a branch in a workflow run can be accessed and restored from another workflow run for the same repository and branch.

As objects are retrieved from or put into the cache directly from runners, Actions runners must have direct connectivity to the Actions object storage configured in, such as AWS S3 or Azure Blob Storage. Self-hosted runners authenticate with the blob storage provider using an access URL provided by the instance. This URL supplies the blob storage provider with valid temporary authentication credentials. This process is initiated by the instance itself, which mediates all requests to the object storage. &gt; &gt; This means that `actions/cache` requires an HTTPS connection to the blob storage in order to work correctly. &gt; &gt; All the metadata are managed by the artifact cache service, which is a microservice within. &gt; &gt;

### Cache access for low-trust workflow triggers

Some workflows run in response to events that can be initiated by people who do not have write access to the repository, such as a fork pull request or an issue comment. When these events run in the context of the default branch, they could be used to write a malicious cache that a later, more privileged workflow restores and trusts. This class of attack is known as _cache poisoning_.

## Events that trigger workflows

[Source · github/docs](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/events-that-trigger-workflows.md)

### About events that trigger workflows

Workflow triggers are events that cause a workflow to run.

Some events have multiple activity types. For these events, you can specify which activity types will trigger a workflow run.

Not all webhook events trigger workflows.

Like workflows, can be triggered by repository events and schedules.

### branch_protection_rule

Runs your workflow when branch protection rules in the workflow repository are changed.

For example, you can run a workflow when a branch protection rule has been `created` or `deleted`:

```yaml
on:
  branch_protection_rule:
    types: [created, deleted]
```

### check_run

Runs your workflow when activity related to a check run occurs. A check run is an individual test that is part of a check suite.

For example, you can run a workflow when a check run has been `rerequested` or `completed`.

```yaml
on:
  check_run:
    types: [rerequested, completed]
```

### check_suite

Runs your workflow when check suite activity occurs. A check suite is a collection of the check runs created for a specific commit. Check suites summarize the status and conclusion of the check runs that are in the suite.

For example, you can run a workflow when a check suite has been `completed`.

```yaml
on:
  check_suite:
    types: [completed]
```

### create

An event will not be created when you create more than three tags at once.

Runs your workflow when someone creates a Git reference (Git branch or tag) in the workflow's repository.

For example, you can run a workflow when the `create` event occurs.

```yaml
on:
  create
```

### delete

Runs your workflow when someone deletes a Git reference (Git branch or tag) in the workflow's repository.

For example, you can run a workflow when the `delete` event occurs.

```yaml
on:
  delete
```

### deployment

Runs your workflow when someone creates a deployment in the workflow's repository. Deployments created with a commit SHA may not have a Git ref.

For example, you can run a workflow when the `deployment` event occurs.

```yaml
on:
  deployment
```

### deployment_status

When a deployment status's state is set to `inactive`, a workflow run will not be triggered.

Runs your workflow when a third party provides a deployment status. Deployments created with a commit SHA may not have a Git ref.

For example, you can run a workflow when the `deployment_status` event occurs.

```yaml
on:
  deployment_status
```

### discussion

Runs your workflow when a discussion in the workflow's repository is created or modified. For activity related to comments on a discussion, use the `discussion_comment` event.

For example, you can run a workflow when a discussion has been `created`, `edited`, or `answered`.

```yaml
on:
  discussion:
    types: [created, edited, answered]
```

### discussion_comment

Runs your workflow when a comment on a discussion in the workflow's repository is created or modified. For activity related to a discussion as opposed to comments on the discussion, use the `discussion` event.

For example, you can run a workflow when a discussion comment has been `created` or `deleted`.

### fork

Runs your workflow when someone forks a repository.

For example, you can run a workflow when the `fork` event occurs.

### gollum

Runs your workflow when someone creates or updates a Wiki page.

For example, you can run a workflow when the `gollum` event occurs.

### image_version

Runs your workflow when a new version of a specified image becomes available for use. This event is typically triggered after a successful image version creation, allowing you to automate actions such as deployment or notifications in response to new image versions.

### issue_comment

Runs your workflow when an issue or pull request comment is created, edited, or deleted.

For example, you can run a workflow when an issue or pull request comment has been `created` or `deleted`.

### issue_comment on issues only or pull requests only

The `issue_comment` event occurs for comments on both issues and pull requests. You can use the `github.event.issue.pull_request` property in a conditional to take different action depending on whether the triggering object was an issue or pull request.

For example, this workflow will run the `pr_commented` job only if the `issue_comment` event originated from a pull request. It will run the `issue_commented` job only if the `issue_comment` event originated from an issue.

### issues

Runs your workflow when an issue in the workflow's repository is created or modified. For activity related to comments in an issue, use the `issue_comment` event.

For example, you can run a workflow when an issue has been `opened`, `edited`, or `milestoned`.

You can also run a workflow when an issue field value is set, changed, or cleared. The `field_added` activity type fires both when a field value is initially set and when an existing value is updated. The `field_removed` activity type fires when a field value is cleared.

You can also run a workflow when the status of an issue changes. A workflow that uses the `status_changed` activity type runs whenever an issue's status changes. This includes status changes caused by creating, closing, reopening, or assigning an issue, or by changes to a linked pull request. In the workflow, the following properties of the `github.event` context describe the change.

`github.event.changes.status.from` contains the previous status, or `null` if the issue didn't have one.

`github.event.issue.status` contains the status of the issue when the payload was built. Payloads for every `issues` activity type include this property.

To match one status, use its ID. You can find the ID of a status in the `status` object of a `status_changed` payload. For example, if the ID of the In review status is `8`, the following workflow runs when an issue moves to In review.

To match every status in a category, use the status's `category`. For example, the following workflow runs when an issue moves into the `started` category from a status in another category, or from no status. It doesn't run again when the issue moves between two statuses in the `started` category, such as from In progress to In review.

### label

Runs your workflow when a label in your workflow's repository is created or modified.

If you want to run your workflow when a label is added to or removed from an issue, pull request, or discussion, use the `labeled` or `unlabeled` activity types for the `issues`, `pull_request`, `pull_request_target`, or `discussion` events instead.

For example, you can run a workflow when a label has been `created` or `deleted`.

### merge_group

Runs your workflow when a pull request is added to a merge queue, which adds the pull request to a merge group.

You can use the `branches` or `branches-ignore` filter to configure your workflow to run only for merge groups that target specific branches.

### milestone

Runs your workflow when a milestone in the workflow's repository is created or modified.

If you want to run your workflow when an issue is added to or removed from a milestone, use the `milestoned` or `demilestoned` activity types for the `issues` event instead.

For example, you can run a workflow when a milestone has been `opened` or `deleted`.

### page_build

Runs your workflow when someone pushes to a branch that is the publishing source for, if is enabled for the repository.

For example, you can run a workflow when the `page_build` event occurs.

### public

Runs your workflow when your workflow's repository changes from private to public.

For example, you can run a workflow when the `public` event occurs.

### pull_request

Runs your workflow when activity on a pull request in the workflow's repository occurs. For example, if no activity types are specified, the workflow runs when a pull request is opened or reopened or when the head branch of the pull request is updated. For activity related to pull request reviews, pull request review comments, or pull request comments, use the `pull_request_review`, `pull_request_review_comment`, or `issue_comment` events instead.

Note that `GITHUB_SHA` for this event is the last merge commit of the pull request merge branch. If you want to get the commit ID for the last commit to the head branch of the pull request, use `github.event.pull_request.head.sha` instead.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- github/docs contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
