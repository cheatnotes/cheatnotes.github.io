# GitLab CI/CD Cheat Sheet

Pass artifacts between stages, run a verification job and inspect a pipeline with GitLab CLI.

## GitLab CI/CD commands

Use glab from a GitLab project checkout. Replace 321 with a pipeline ID and 654 with a job ID. Single quotes keep the project placeholder intact for glab api. Read protected logs only in a private terminal.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://docs.gitlab.com/cli/ci/) · 30 commands

### Project and configuration

**Check** · Identify the client version.

```bash
glab version
```

**Change** · Authenticate with the selected GitLab host.

```bash
glab auth login
```

**Check** · Confirm host and identity.

```bash
glab auth status
```

**Check** · Check the current project.

```bash
glab repo view
```

**Check** · Review installed subcommands.

```bash
glab ci --help
```

**Check** · Validate the local CI configuration through the configured GitLab instance. Use trusted configurations only.

```bash
glab ci lint
```

**Check** · List project pipelines.

```bash
glab ci list
```

**Check** · Find recent default branch pipelines.

```bash
glab api 'projects/:id/pipelines?ref=main&per_page=10'
```

**Check** · Inspect pipeline status for the checked-out branch.

```bash
glab ci status
```

**Check** · Open the interactive job view.

```bash
glab ci view
```

**Check** · Read the selected pipeline.

```bash
glab api 'projects/:id/pipelines/321'
```

### Jobs and artifacts

**Change** · Start a pipeline on an approved ref.

```bash
glab ci run --branch main
```

**Check** · Follow the job trace.

```bash
glab ci trace 654
```

**Change** · Run the selected job again.

```bash
glab api -X POST 'projects/:id/jobs/654/retry'
```

**Change** · Cancel a running job.

```bash
glab api -X POST 'projects/:id/jobs/654/cancel'
```

**Change** · Stop outstanding jobs across a pipeline.

```bash
glab api -X POST 'projects/:id/pipelines/321/cancel'
```

**Check** · Map stage names to numeric job IDs.

```bash
glab api 'projects/:id/pipelines/321/jobs'
```

**Check** · Inspect job duration and runner metadata.

```bash
glab api 'projects/:id/jobs/654'
```

**Check** · Fetch the raw job trace.

```bash
glab api 'projects/:id/jobs/654/trace'
```

**Change** · Save artifacts to a new local archive.

```bash
glab api 'projects/:id/jobs/654/artifacts' > job-654.zip
```

**Change** · Start a reviewed manual job, which may deploy.

```bash
glab api -X POST 'projects/:id/jobs/654/play'
```

**Change** · Retry failed or canceled jobs in a pipeline.

```bash
glab api -X POST 'projects/:id/pipelines/321/retry'
```

### Runners and schedules

**Check** · List project runners.

```bash
glab api 'projects/:id/runners'
```

**Check** · Identify available runners.

```bash
glab api 'projects/:id/runners?status=online'
```

**Check** · Review scheduled refs and intervals.

```bash
glab api 'projects/:id/pipeline_schedules'
```

**Check** · Trace downstream pipeline links.

```bash
glab api 'projects/:id/pipelines/321/bridges'
```

**Check** · Find environment identifiers.

```bash
glab api 'projects/:id/environments'
```

**Check** · Review staging deployments.

```bash
glab api 'projects/:id/deployments?environment=staging'
```

**Check** · Collect recent pipeline failures.

```bash
glab api 'projects/:id/pipelines?status=failed&per_page=10'
```

**Check** · Read all pages for main. Limit results on large projects.

```bash
glab api --paginate 'projects/:id/pipelines?ref=main'
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `stages` | Execution groups |
| `needs` | Explicit upstream job |
| `artifacts` | Files retained after success |
| `rules` | Conditions for creating a job |

## Before you start

A GitLab test project with a Docker or Kubernetes runner. Place the pipeline at the repository root. The sample uses a short-lived text artifact.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `.gitlab-ci.yml`

```yaml
image: alpine:3.21
stages: [build, test]
package:
  stage: build
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" > dist/revision.txt
  artifacts:
    paths: [dist/revision.txt]
    expire_in: 1 hour
verify:
  stage: test
  needs:
    - job: package
      artifacts: true
  script:
    - test -s dist/revision.txt
    - grep -Fx "$CI_COMMIT_SHORT_SHA" dist/revision.txt
```

## Rehearse the handoff locally

```bash
CI_COMMIT_SHORT_SHA=$(git rev-parse --short=8 HEAD)
mkdir -p dist
echo "$CI_COMMIT_SHORT_SHA" > dist/revision.txt
grep -Fx "$CI_COMMIT_SHORT_SHA" dist/revision.txt
```

Run in a clean clone with at least one commit. The printed value should match the short commit ID. Commit just the pipeline file for the remote run.

## Check the remote run

```bash
glab ci lint
glab ci status
glab ci trace verify
```

Use an authenticated GitLab CLI in the project. After pushing, the verify log should print the same revision recorded by package.

## Troubleshooting

**Job stuck** — Check runner availability, protected branch settings and matching tags.

**Artifact unavailable** — Confirm the relative path, dependency and retention window. Rerun package if the artifact expired.

## Further reading

[GitLab CI/CD documentation](https://docs.gitlab.com/ci/yaml/)


## Practice lab

### A job runs on pushes but disappears in merge requests

Evaluate workflow rules before job rules. Compare the pipeline source and branch variables in both events. Check that every required upstream job exists on each supported path, especially when a conditional build feeds a test through needs.

## GitLab pipeline configuration

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Jobs

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/jobs/_index.md)

Tier: Free, Premium, Ultimate

Offering: GitLab.com, GitLab Self-Managed, GitLab Dedicated

CI/CD jobs are the fundamental elements of a GitLab CI/CD pipeline. Jobs are configured in the `.gitlab-ci.yml` file with a list of commands to execute to accomplish tasks like building, testing, or deploying code.

Execute on a runner, for example in a Docker container.

Run independently from other jobs.

Have a job log with the full execution log for the job.

Control how and when jobs run.

Group jobs together in collections called stages. Stages run in sequence, while all jobs in a stage can run in parallel.

Define CI/CD variables for flexible configuration.

Define caches to speed up job execution.

Save files as artifacts which can be used by other jobs.

### Add a job to a pipeline

Be defined at the top-level of the YAML configuration.

Have a unique job name.

Have either a `script` section defining commands to run, or a `trigger` section to trigger a downstream pipeline to run.

```yaml
my-ruby-job:
  script:
    - bundle install
    - bundle exec my_ruby_command

my-shell-script-job:
  script:
    - my_shell_script.sh
```

### Job names

`pages:deploy` configured for a `deploy` stage

Job names must be 255 characters or fewer.

Use unique names for your jobs. If multiple jobs have the same name in a file, only one is added to the pipeline, and it's difficult to predict which one is chosen. If the same job name is used in one or more included files, parameters are merged.

### Hide a job

To temporarily disable a job without deleting it from the configuration file, add a period (`.`) to the start of the job name. Hidden jobs do not need to contain the `script` or `trigger` keywords, but must contain valid YAML configuration.

```yaml
.hidden_job:
  script:
    - run test
```

### Set default values for job keywords

You can use the `default` keyword to set default job keywords and values, which are used by default by all jobs in a pipeline.

```yaml
default:
  image: 'ruby:2.4'
  before_script:
    - echo Hello World

rspec-job:
  script: bundle exec rspec
```

When the pipeline runs, the job uses the default keywords:

```yaml
rspec-job:
  image: 'ruby:2.4'
  before_script:
    - echo Hello World
  script: bundle exec rspec
```

### Control the inheritance of default keywords and variables

inherits: the default `image` and the `WEBHOOK_URL` variable.

does not inherit: the default `before_script` and the `DOMAIN` variable.

inherits: the default `before_script` and `image`.

does not inherit: the `DOMAIN` and `WEBHOOK_URL` variables.

inherits: the default `image` and `before_script`, and the `DOMAIN` variable.

does not inherit: `WEBHOOK_URL` variable.

### View jobs in a pipeline

When you access a pipeline, you can see the related jobs for that pipeline.

The order of jobs in a pipeline depends on the type of pipeline graph.

For full pipeline graphs, jobs are sorted alphabetically by name.

For pipeline mini graphs, jobs are sorted by status severity with failed jobs appearing first, and then alphabetically by name.

Retry the job, if it failed.

Run the job again, if it passed.

Erase the job log.

### View project jobs

Offering: GitLab.com, GitLab Self-Managed

Job name filter added as an experiment on GitLab.com and GitLab Self-Managed in GitLab 17.3 with feature flags named `populate_and_use_build_names_table` for the API and `fe_search_build_by_name` for the UI. Disabled by default.

Generally available in GitLab 18.5. Feature flags `populate_and_use_build_names_table` and `fe_search_build_by_name` removed.

Job kind filter added in GitLab 18.3.

In the top bar, select Search or go to and find your project.

In the left sidebar, select Build &gt; Jobs.

You can filter the list by job status, source, name, and kind.

The filter by name returns jobs created in the last 30 days. This retention period applies to both UI and API filtering.

By default, the filter shows only build jobs. To view trigger jobs, clear the filter, then select Kind &gt; Trigger.

The Kind filter is available only for project jobs. It is not available in the Admin area.

### Available job statuses

`canceled`: Job was manually canceled or automatically aborted.

`canceling`: Job is being canceled but `after_script` is running.

`created`: Job has been created but not yet processed.

`manual`: Job requires manual action to start.

`pending`: Job is in the queue waiting for a runner.

`preparing`: Runner is preparing the execution environment.

`running`: Job is executing on a runner.

`scheduled`: Job has been scheduled but execution hasn't started.

`skipped`: Job was skipped due to conditions or dependencies.

`waiting_for_callback`: Job is waiting for a callback from an external service.

`waiting_for_resource`: Job is waiting for resources to become available.

### View the source of a job

Introduced job source in GitLab 17.9 with a feature flag named `populate_and_use_build_source_table`. Enabled by default.

Generally available on GitLab.com, GitLab Self-Managed, and GitLab Dedicated in GitLab 17.11.

GitLab CI/CD jobs include a source attribute that indicates the action that triggered the job. Use this attribute to track how a job was initiated or filter job runs based on the specific sources.

### Available job sources

`api`: Job initiated by a REST call to the Jobs API.

`chat`: Job initiated by a chat command using GitLab ChatOps.

`container_registry_push`: Job initiated by container registry push.

`duo_workflow`: Job initiated by GitLab Duo Agent Platform.

`external`: Job initiated by an event in an external repository integrated with GitLab. This does not include pull request events.

`external_pull_request_event`: Job initiated by a pull request event in an external repository.

`merge_request_event`: Job initiated by a merge request event.

`ondemand_dast_scan`: Job initiated by an on-demand DAST scan.

`ondemand_dast_validation`: Job initiated by an on-demand DAST validation.

`parent_pipeline`: Job initiated by a parent pipeline

`pipeline`: Job initiated by a user manually running a pipeline.

`pipeline_execution_policy`: Job initiated by a pipeline execution policy.

## YAML · YAML

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/yaml/_index.md)

### Yaml

This document lists the configuration options for the GitLab `.gitlab-ci.yml` file. This file is where you define the CI/CD jobs that make up your pipeline.

If you are already familiar with basic CI/CD concepts, try creating your own `.gitlab-ci.yml` file by following a tutorial that demonstrates a basic or complex pipeline.

For a collection of examples, see GitLab CI/CD examples.

To view a large `.gitlab-ci.yml` file used in an enterprise, see the `.gitlab-ci.yml` file for `gitlab`.

When you are editing your `.gitlab-ci.yml` file, you can validate it with the CI Lint tool.

GitLab CI/CD configuration uses YAML formatting, so the order of keywords is not important unless otherwise specified.

Use CI/CD expressions for more dynamic pipeline configuration options.

### Keywords

Deprecated keywords that are no longer recommended for use.

### Global keywords

Some keywords are not defined in a job. These keywords control pipeline behavior or import additional pipeline configuration.

### default

You can set global defaults for some keywords. Each default keyword is copied to every job that doesn't already have it defined.

Default configuration does not merge with job configuration. If the job already has a keyword defined, the job keyword takes precedence and the default configuration for that keyword is not used.

Keyword type: Global keyword.

Supported values: These keywords can have custom defaults:

```yaml
default:
  image: ruby:3.0
  retry: 2

rspec:
  script: bundle exec rspec

rspec 2.7:
  image: ruby:2.7
  script: bundle exec rspec
```

`image: ruby:3.0` and `retry: 2` are the default keywords for all jobs in the pipeline.

The `rspec` job does not have `image` or `retry` defined, so it uses the defaults of `image: ruby:3.0` and `retry: 2`.

The `rspec 2.7` job does not have `retry` defined, but it does have `image` explicitly defined. It uses the default `retry: 2`, but ignores the default `image` and uses the `image: ruby:2.7` defined in the job.

Control inheritance of default keywords in jobs with `inherit:default`.

Global defaults are not passed to downstream pipelines, which run independently of the upstream pipeline that triggered the downstream pipeline.

### include

Use `include` to include external YAML files in your CI/CD configuration. You can split one long `.gitlab-ci.yml` file into multiple files to increase readability, or reduce duplication of the same configuration in multiple places.

You can also store template files in a central repository and include them in projects.

Merged with those in the `.gitlab-ci.yml` file.

Always evaluated first and then merged with the content of the `.gitlab-ci.yml` file, regardless of the position of the `include` keyword.

The time limit to resolve all files is 30 seconds.

Only certain CI/CD variables can be used with `include` keywords.

Use merging to customize and override included CI/CD configurations with local configuration.

You can override included configuration by having the same job name or global keyword in the `.gitlab-ci.yml` file. The two configurations are merged together, and the configuration in the `.gitlab-ci.yml` file takes precedence over the included configuration.

Job, the `include` files are not fetched again. All jobs in a pipeline use the configuration fetched when the pipeline was created. Any changes to the source `include` files do not affect job reruns.

Pipeline, the `include` files are fetched again. If they changed after the last pipeline run, the new pipeline uses the changed configuration.

Users on GitLab Self-Managed can change the maximum includes value.

In nested includes, the same file can be included multiple times, but duplicated includes count towards the limit.

Use `include:component` to add a CI/CD component to the pipeline configuration.

Supported values: The full address of the CI/CD component, formatted as `//@`.

If the component's source project is private, the user running the pipeline must have at least the Reporter role. For internal projects, any authenticated non-external user can access the component. For public projects, no membership is required.

Use a CI/CD component.

Use `include:local` to include a file that is in the same repository and branch as the configuration file containing the `include` keyword. Use `include:local` instead of symbolic links.

The YAML file must have the extension `.yml` or `.yaml`.

You can use * and  wildcards in the file path.

You can use certain CI/CD variables.

You can also use shorter syntax to define the path:

The `.gitlab-ci.yml` file and the local file must be on the same branch.

You can't include local files through Git submodules paths.

`include` configuration is always evaluated based on the location of the file containing the `include` keyword, not the project running the pipeline. If a nested `include` is in a configuration file in a different project, `include: local` checks that other project for the file.

To include files from another private project on the same GitLab instance, use `include:project` and `include:file`.

`include:project`: The full GitLab project path.

`include:file` A full file path, or array of file paths, relative to the root directory (`/`). The YAML files must have the `.yml` or `.yaml` extension.

`include:ref`: Optional. The ref to retrieve the file from. Defaults to the `HEAD` of the project when not specified. Can be a branch name, tag name, or commit SHA. To avoid ambiguity between branches and tags with the same name, use a fully qualified ref like `refs/heads/` or `refs/tags/`.

You can also specify a `ref`:

When the pipeline starts, the `.gitlab-ci.yml` file configuration included by all methods is evaluated. The configuration is a snapshot in time and persists in the database. GitLab does not reflect any changes to the referenced `.gitlab-ci.yml` file configuration until the next pipeline starts.

For any private project in `include:project`, the user running the pipeline must have at least the Reporter role. For internal projects, any authenticated non-external user can access the included files. For public projects, no membership is required. A `not found or access denied` error is displayed if the user does not have sufficient permissions on the included project.

## Caching

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/caching/_index.md)

A cache is one or more files a job downloads and saves. Subsequent jobs that use the same cache don't have to download the files again, so they execute more quickly.

To learn how to define the cache in your `.gitlab-ci.yml` file, see the `cache` reference.

`cache:key:files`: Generate keys linked to the content of specific files.

`cache:key:files_commits`: Generate keys linked to the latest commit of specific files.

For more use cases and examples, see CI/CD caching examples.

### How cache is different from artifacts

Use cache for dependencies, like packages you download from the internet. Cache is stored where GitLab Runner is installed and uploaded to S3 if distributed cache is enabled.

Use artifacts to pass intermediate build results between stages. Artifacts are generated by a job, stored in GitLab, and can be downloaded.

Both artifacts and caches define their paths relative to the project directory, and can't link to files outside it.

### Cache

Define cache per job by using the `cache` keyword. Otherwise it is disabled.

Subsequent pipelines can use the cache.

Subsequent jobs in the same pipeline can use the cache, if the dependencies are identical.

Different projects cannot share the cache.

By default, protected and non-protected branches do not share the cache. However, you can change this behavior.

### Artifacts

Define artifacts per job.

Subsequent jobs in later stages of the same pipeline can use artifacts.

Artifacts expire after 30 days by default. You can define a custom expiration time.

The latest artifacts do not expire if keep latest artifacts is enabled.

Use dependencies to control which jobs fetch the artifacts.

### Good caching practices

Tag your runners and use the tag on jobs that share the cache.

Use runners that are only available to a particular project.

Use a `key` that fits your workflow. For example, you can configure a different cache for each branch.

Use a single runner for all your jobs.

Use multiple runners that have distributed caching, where the cache is stored in S3 buckets. Instance runners on GitLab.com behave this way. These runners can be in autoscale mode, but they don't have to be. To manage cache objects, apply lifecycle rules to delete the cache objects after a period of time. Lifecycle rules are available on the object storage server.

Use multiple runners with the same architecture and have these runners share a common network-mounted directory to store the cache. This directory should use NFS or something similar. These runners must be in autoscale mode.

### Use multiple caches

You can have a maximum of four caches, per job:

```yaml
test-job:
  stage: build
  cache:
    - key:
        files:
          - Gemfile.lock
      paths:
        - vendor/ruby
    - key:
        files:
          - yarn.lock
      paths:
        - .yarn-cache/
  script:
    - bundle config set --local path 'vendor/ruby'
    - bundle install
    - yarn install --cache-folder .yarn-cache
    - echo Run tests...
```

If multiple caches are combined with a fallback cache key, the global fallback cache is fetched every time a cache is not found.

### Per-cache fallback keys

Each cache entry supports up to five fallback keys with the `fallback_keys` keyword. When a job does not find a cache key, the job attempts to retrieve a fallback cache instead. Fallback keys are searched in order until a cache is found. If no cache is found, the job runs without using a cache. For example:

```yaml
test-job:
  stage: build
  cache:
    - key: cache-$CI_COMMIT_REF_SLUG
      fallback_keys:
        - cache-$CI_DEFAULT_BRANCH
        - cache-default
      paths:
        - vendor/ruby
  script:
    - bundle config set --local path 'vendor/ruby'
    - bundle install
    - echo Run tests...
```

The job looks for the `cache-$CI_COMMIT_REF_SLUG` cache.

If `cache-$CI_COMMIT_REF_SLUG` is not found, the job looks for `cache-$CI_DEFAULT_BRANCH` as a fallback option.

If `cache-$CI_DEFAULT_BRANCH` is also not found, the job looks for `cache-default` as a second fallback option.

If none are found, the job downloads all the Ruby dependencies without using a cache, but creates a new cache for `cache-$CI_COMMIT_REF_SLUG` when the job completes.

If you clear caches manually, per-cache fallback keys are appended with an index like other cache keys.

If the setting is enabled, per-cache fallback keys are appended with `-protected` or `-non_protected`.

### Global fallback key

You can use the `$CI_COMMIT_REF_SLUG` predefined variable to specify your `cache:key`. For example, if your `$CI_COMMIT_REF_SLUG` is `test`, you can set a job to download cache that's tagged with `test`.

If a cache with this tag is not found, you can use `CACHE_FALLBACK_KEY` to specify a cache to use when none exists.

```yaml
variables:
  CACHE_FALLBACK_KEY: fallback-key

job1:
  script:
    - echo
  cache:
    key: "$CI_COMMIT_REF_SLUG"
    paths:
      - binaries/
```

Retrieval attempts for each entry in order in `fallback_keys`

Retrieval attempt for the global fallback key in `CACHE_FALLBACK_KEY`

The cache extraction process stops after the first successful cache is retrieved.

### Disable cache for specific jobs

If you define the cache globally, each job uses the same definition. You can override this behavior for each job.

To disable it completely for a job, use an empty list:

```yaml
job:
  cache: []
```

### Inherit global configuration, but override specific settings per job

You can override cache settings without overwriting the global cache by using anchors. For example, if you want to override the `policy` for one job:

```yaml
default:
  cache: &global_cache
    key: $CI_COMMIT_REF_SLUG
    paths:
      - node_modules/
      - public/
      - vendor/
    policy: pull-push

job:
  cache:
    # inherit all global cache settings
    <<: *global_cache
    # override the policy
    policy: pull
```

### Cache key names

`-protected` suffix for Maintainer role and higher introduced in GitLab 18.4.5.

A suffix is added to the cache key, with the exception of the global fallback cache key.

Runs for a protected branch or tag. The user must have permission to merge to the protected branch or permission to create a protected tag.

Was started by a user with the Maintainer or Owner role.

Keys generated in other pipelines receive the `non_protected` suffix.

`main` is a protected branch.

`feature` is an unprotected branch.

Additionally, for pipelines for tags, the tag's protection status takes precedence for the suffix, not the branch where the pipeline executes. This behavior ensures consistent security boundaries, because the triggering reference determines cache access permissions.

`1.0.0` is a protected tag.

`1.1.1-rc1` is an unprotected tag.

### Use the same cache for all branches

If you do not want to use cache key names, you can have all branches (protected and unprotected) use the same cache.

The cache separation with cache key names is a security feature and should only be disabled in an environment where all users with Developer role are highly trusted.

## Job rules

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/jobs/job_rules.md)

Use the `rules` keyword to include or exclude jobs in pipelines.

Rules are evaluated in order until the first match. When a match is found, the job is either included or excluded from the pipeline, depending on the configuration.

You cannot use dotenv variables created in job scripts in rules, because rules are evaluated before any jobs run.

### rules examples

`allow_failure: true` (the pipeline continues running even if the manual job is not run)

If the pipeline is not for a merge request, the first rule does not match, and the second rule is evaluated.

In all other cases, no rules match, so the job is not added to any other pipeline.

Alternatively, you can define a set of rules to exclude jobs in a few cases, but run them in all other cases:

```yaml
job:
  script: echo "Hello, Rules!"
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: never
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success
```

If the pipeline is for a merge request, the job is not added to the pipeline.

If the pipeline is a scheduled pipeline, the job is not added to the pipeline.

In all other cases, the job is added to the pipeline, with `when: on_success`.

If you use a `when` clause as the final rule (not including `when: never`), two &gt; simultaneous pipelines may start. Both push pipelines and merge request pipelines can &gt; be triggered by the same event (a push to the source branch for an open merge request). &gt; See how to avoid duplicate pipelines for more details.

### Run jobs for scheduled pipelines

You can configure a job to be executed only when the pipeline has been scheduled. For example:

```yaml
job:on-schedule:
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - make world

job:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"
  script:
    - make build
```

In this example, `make world` runs in scheduled pipelines, and `make build` runs in branch and tag pipelines.

### Skip jobs if the branch is empty

Has no changed files, the job does not run.

Has changed files, the job runs.

For example, in a project with `main` as the default branch:

```yaml
job:
  script:
    - echo "This job only runs for branches that are not empty"
  rules:
    - if: $CI_COMMIT_BRANCH
      changes:
        compare_to: 'refs/heads/main'
        paths:
          - '**/*'
```

The rule for this job compares all files and paths in the current branch recursively (`/*`) against the `main` branch. The rule matches and the job runs only when there are changes to the files in the branch.

For `parallel:matrix` jobs, you can use matrix variables in `rules:changes` paths to run each job instance only when files relevant to that matrix value have changed.

### Run a job when a file is not present

You can use `rules: exists` to configure a job to run only when a specific file does not exist.

For example, to run a job in a merge request pipeline when the `example.yml` file does not exist:

```yaml
job:
  script: echo "Hello, Rules!"
  rules:
    - exists:
      - "example_dir/example.yml"
      when: never
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
```

In this example, if the `example_dir/example.yml` file exists in the branch, the job does not run. If the file does not exist, the job can run in merge request pipelines.

For `parallel:matrix` jobs, you can use matrix variables in `rules:exists` paths to include a job instance only when a specific file exists.

### Common if clauses with predefined variables

`rules:if` clauses are commonly used with predefined CI/CD variables, especially `CI_PIPELINE_SOURCE`.

`if: $CI_COMMIT_TAG`: If changes are pushed for a tag.

`if: $CI_COMMIT_BRANCH`: If changes are pushed to any branch.

`if: $CI_COMMIT_BRANCH == "main"`: If changes are pushed to `main`.

`if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`: If changes are pushed to the default branch.

`if: $CI_COMMIT_BRANCH = /regex-expression/`: If the commit branch matches a regular expression.

`if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH && $CI_COMMIT_TITLE = /Merge branch.*/`: If the commit branch is the default branch and the commit message title matches a regular expression.

`if: $CUSTOM_VARIABLE == "value1"`: If the custom variable `CUSTOM_VARIABLE` is exactly `value1`.

### Run jobs only in specific pipeline types

Branch pipelines that run for Git `push` events to a branch, like new commits or tags.

Tag pipelines that run only when a new Git tag is pushed to a branch.

Merge request pipelines that run for changes to a merge request, like new commits or selecting Run pipeline in a merge request's pipelines tab.

For example, to configure a job to run for merge request pipelines and scheduled pipelines, but not branch or tag pipelines:

```yaml
job1:
  script:
    - echo
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - if: $CI_PIPELINE_SOURCE == "push"
      when: never
```

### CI_PIPELINE_SOURCE predefined variable

These values are the same as returned for the `source` parameter when using the pipelines API endpoint.

### Complex rules

You can use all `rules` keywords, like `if`, `changes`, and `exists`, in the same rule. The rule evaluates to true only when all included keywords evaluate to true.

If the `Dockerfile` file or any file in `/docker/scripts` has changed and `$VAR == "string value"`, then the job runs manually and is allowed to fail.

You can use parentheses with `&&` and `||` to build more complicated variable expressions.

```yaml
job1:
  script:
    - echo This rule uses parentheses.
  rules:
    - if: ($CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH || $CI_COMMIT_BRANCH == "develop") && $MY_VARIABLE
```

### Avoid duplicate pipelines

If a job uses `rules`, a single action, like pushing a commit to a branch, can trigger multiple pipelines. You do not have to explicitly configure rules for multiple types of pipeline to trigger them accidentally.

```yaml
job:
  script: echo "This job creates double pipelines!"
  rules:
    - if: $CUSTOM_VARIABLE == "false"
      when: never
    - when: always
```

This job does not run when `$CUSTOM_VARIABLE` is false, but it does run in all other pipelines, including both push (branch) and merge request pipelines. With this configuration, every push to an open merge request's source branch causes duplicated pipelines.

Use `workflow` to specify which types of pipelines can run.

You can also avoid duplicate pipelines by changing the job rules to avoid either push (branch) pipelines or merge request pipelines. However, if you use a `- when: always` rule without `workflow: rules`, GitLab displays a pipeline warning.

## Job control

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/jobs/job_control.md)

Before a new pipeline starts, GitLab checks the pipeline configuration to determine which jobs can run in that pipeline. You can configure jobs to run depending on conditions like the value of variables or the pipeline type with `rules`. When using job rules, learn how to avoid duplicate pipelines. To control pipeline creation, use `workflow:rules`.

### Create a job that must be run manually

You can require that a job doesn't run unless a user starts it. This type of job is called a manual job. You might want to use a manual job for something like deploying to production.

To specify a job as manual, add `when: manual` to the job in the `.gitlab-ci.yml` file.

By default, manual jobs display as skipped when the pipeline starts.

You can use protected branches to more strictly protect manual deployments from being run by unauthorized users.

Manual jobs that are archived do not run.

### Types of manual jobs

Manual jobs can be either optional or blocking.

`allow_failure` is `true`, which is the default setting for jobs that have `when: manual` defined outside of `rules`.

The status does not contribute to the overall pipeline status. A pipeline can succeed even if all of its manual jobs fail.

`allow_failure` is `false`, which is the default setting for jobs that have `when: manual` defined inside `rules`.

The pipeline stops at the stage where the job is defined. To let the pipeline continue running, run the manual job.

Merge requests in projects with enabled can't be merged with a blocked pipeline.

The pipeline shows a status of blocked.

When using manual jobs in downstream pipelines with a `trigger:strategy`, the type of manual job can affect the trigger job's status while the pipeline runs.

### Run a manual job

Go to the pipeline, job, environment, or deployment view.

Next to the manual job, select ().

### Specify variables when running manual jobs

When running manual jobs you can supply additional job specific CI/CD variables. Specify variables here when you want to alter the execution of a job that uses CI/CD variables.

For typed, validated parameters that can be overridden when both running and retrying manual jobs, use job inputs instead.

Select the name of the manual job in the pipeline view, not ().

In the form, add variable key and value pairs.

Any project member with permissions to run a manual job can retry the job and view the variables &gt; that were provided when the job was initially run. This includes: &gt; &gt; - In public projects: Users with the Developer, Maintainer, or Owner role. &gt; - In private or internal projects: Users with the Guest, Planner, Reporter, Developer, Maintainer, or Owner role. &gt; &gt; Consider this visibility when entering sensitive information as manual job variables.

If you add a variable that is already defined in the CI/CD settings or `.gitlab-ci.yml` file, the variable is overridden with the new value. Any variables overridden by using this process are expanded and not masked.

### Retry a manual job with updated variables

When you retry a manual job that was previously run with manually-specified variables, you can update the variables or use the same variables.

To retry manual jobs with typed, validated parameters, use job inputs instead.

From the job details page, select ().

From the job details page, select in the dropdown list.

The variables that were specified in the previous run are prefilled in the form. You can add, modify, or delete CI/CD variables from this form.

### Require confirmation for manual jobs

Use `manual_confirmation` with `when: manual` to require confirmation for manual jobs. This helps prevent accidental deployments or deletions for sensitive jobs like those that deploy to production.

When you run the job, you must confirm the action before it runs.

### Protect manual jobs

More precisely limit who can deploy to an environment.

Block a pipeline until an approved user "approves" it.

Add an `environment` to the job. For example:

```yaml
   deploy_prod:
     stage: deploy
     script:
       - echo "Deploy to production server"
     environment:
       name: production
       url: https://example.com
     when: manual
     rules:
       - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

In the protected environments settings, select the environment (`production` in this example) and add the users, roles, or groups that are authorized to run the manual job to the list. Only users in this list or GitLab administrators can run this manual job.

You can use protected environments with blocking manual jobs to have a list of users allowed to approve later pipeline stages. Add `allow_failure: false` to the protected manual job and the pipeline's next stages only run after the manual job is triggered by authorized users.

### Run a job after a delay

Use `when: delayed` to execute scripts after a waiting period, or if you want to avoid jobs immediately entering the `pending` state.

`'5'` (a value with no unit must be surrounded by single quotes)

When a stage includes a delayed job, the pipeline doesn't progress until the delayed job finishes. You can use this keyword to insert delays between different stages.

The timer of a delayed job starts immediately after the previous stage completes. Similar to other types of jobs, a delayed job's timer doesn't start unless the previous stage passes.

To stop the active timer of a delayed job, select (). This job can no longer be scheduled to run automatically. You can, however, execute the job manually.

## Pipelines

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/pipelines/_index.md)

CI/CD pipelines are the fundamental component of GitLab CI/CD. Pipelines are configured in a `.gitlab-ci.yml` file by using YAML keywords.

Pipelines can run automatically for specific events, like when pushing to a branch, creating a merge request, or on a schedule. When needed, you can also run pipelines manually.

Global YAML keywords that control the overall behavior of the project's pipelines.

Jobs that execute commands to accomplish a task. For example, a job could compile, test, or deploy code. Jobs run independently from each other, and are executed by runners.

Stages, which define how to group jobs together. Stages run in sequence, while the jobs in a stage run in parallel. For example, an early stage could have jobs that lint and compile code, while later stages could have jobs that test and deploy code. If all jobs in a stage succeed, the pipeline moves on to the next stage. If any job in a stage fails, the next stage is not (usually) executed and the pipeline ends early.

A `build` stage, with a job called `compile` that compiles the project's code.

A `test` stage, with two jobs called `test1` and `test2` that run various tests on the code. These tests would only run if the `compile` job completed successfully.

A `deploy` stage, with a job called `deploy-to-production`. This job would only run if both jobs in the `test` stage started and completed successfully.

To get started with your first pipeline, see Create and run your first GitLab CI/CD pipeline.

### Types of pipelines

Basic pipelines run everything in each stage concurrently, followed by the next stage.

Pipelines that use the `needs` keyword run based on dependencies between jobs and can run more quickly than basic pipelines.

Branch pipelines run every time you push a commit to a branch, with no configuration required.

Merge request pipelines run for merge requests only (rather than for every commit).

Merged results pipelines are merge request pipelines that act as though the changes from the source branch have already been merged into the target branch.

Merge trains use merged results pipelines to queue merges one after the other.

Workload pipelines run on ephemeral Git references for on-demand pipeline execution without creating temporary branches.

Parent-child pipelines break down complex pipelines into one parent pipeline that can trigger multiple child sub-pipelines, which all run in the same project and with the same SHA. This pipeline architecture is commonly used for mono-repos.

Multi-project pipelines combine pipelines for different projects together.

### Configure a pipeline

Pipelines and their component jobs and stages are defined with YAML keywords in the CI/CD pipeline configuration file for each project. When editing CI/CD configuration in GitLab, you should use the pipeline editor.

Pipeline settings for each project.

Custom CI/CD variables.

If you use VS Code to edit your GitLab CI/CD configuration, the GitLab for VS Code extension helps you validate your configuration and view your pipeline status.

### Run a pipeline manually

Run pipeline name changed to New pipeline in GitLab 17.7.

Inputs option introduced in GitLab 17.11 with a feature flag named `ci_inputs_for_pipelines`. Enabled by default.

Inputs option generally available in GitLab 18.1. Feature flag `ci_inputs_for_pipelines` removed.

Pipelines can be manually executed, with predefined or manually-specified variables.

You might do this if the results of a pipeline (for example, a code build) are required outside the standard operation of the pipeline.

Inputs required for the pipeline to run. Default values for inputs are prefilled, but can be modified. Input values must follow the expected type.

CI/CD variables. You can configure variables to have their values prefilled in the form. Using inputs to control pipeline behavior offers improved security and flexibility over CI/CD variables.

The pipeline now executes the jobs as configured.

### View manual pipeline variables

Introduced in GitLab 17.2 with a feature flag named `ci_show_manual_variables_in_pipeline`. Disabled by default.

Generally available in GitLab 18.4 with a project setting. Feature flag `ci_show_manual_variables_in_pipeline` removed.

You can see all variables that are specified when the pipeline runs manually.

You must have the Owner role for the project.

When you turn on this setting, users with the Developer role can view variable values that might contain sensitive information from any manual pipeline run. For sensitive data like credentials or tokens, use protected variables or external secrets management instead of manual pipeline variables.

In the left sidebar, select Settings &gt; CI/CD.

Select Display pipeline variables.

Go to Build &gt; Pipelines and select a pipeline that was run manually.

Select the Manual Variables tab.

Variable values are masked by default. If you have the Developer, Maintainer, or Owner role, you can select the eye icon to reveal values.

### Prefill variables in manual pipelines

Markdown rendering on the Run pipeline page Introduced in GitLab 17.11.

You can use the `description` and `value` keywords to define pipeline-level (global) variables that are prefilled when running a pipeline manually. Use the description to explain information such as what the variable is used for, and what the acceptable values are. You can use Markdown in the description.

Job-level variables cannot be pre-filled.

In manually-triggered pipelines, the New pipeline page displays all pipeline-level variables that have a `description` defined in the `.gitlab-ci.yml` file. The description displays below the variable.

You can change the prefilled value, which overrides the value for that single pipeline run. Any variables overridden by using this process are expanded and not masked. If you do not define a `value` for the variable in the configuration file, the variable name is still listed, but the value field is blank.

```yaml
variables:
  DEPLOY_CREDENTIALS:
    description: "The deployment credentials."
  DEPLOY_ENVIRONMENT:
    description: "Select the deployment target. Valid options are: 'canary', 'staging', 'production', or a stable branch of your choice."
    value: "canary"
```

## Variables

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/variables/_index.md)

Control the behavior of jobs and pipelines.

Store values you want to re-use, for example in job scripts.

Avoid hard-coding values in your `.gitlab-ci.yml` file.

Variable names are limited by the shell the runner uses to execute scripts. Each shell has its own set of reserved variable names.

`VAR1: 012345` is interpreted as an octal value, so the value becomes `5349`.

`VAR1: "012345"` is parsed as a string with a value of `012345`.

`VAR1: 019` is parsed as the string `"019"` and not as octal, because `9` is not a valid octal digit. Octal parsing only applies when all digits are 0-7.

### Predefined CI/CD variables

GitLab CI/CD makes a set of predefined CI/CD variables available for use in pipeline configuration and job scripts. These variables contain information about the job, pipeline, and other values you might need when the pipeline is triggered or running.

You can use predefined CI/CD variables in your `.gitlab-ci.yml` without declaring them first. For example:

```yaml
job1:
  stage: test
  script:
    - echo "The job's stage is '$CI_JOB_STAGE'"
```

The script in this example outputs `The job's stage is 'test'`.

### Define a CI/CD variable in the.gitlab-ci.yml file

To create a CI/CD variable in the `.gitlab-ci.yml` file, define the variable and value with the `variables` keyword.

Variables saved in the `.gitlab-ci.yml` file are visible to all users with access to the repository, and should store only non-sensitive project configuration. For example, the URL of a database saved in a `DATABASE_URL` variable. Sensitive variables containing values like secrets or keys should be added in the UI.

A job: The variable is only available in that job's `script`, `before_script`, or `after_script` sections, and with some job keywords.

The top-level of the `.gitlab-ci.yml` file: The variable is available as a default for all jobs in a pipeline, unless a job defines a variable with the same name. The job's variable takes precedence.

In both cases, you cannot use these variables with global keywords.

```yaml
variables:
  ALL_JOBS_VAR: "A default variable"

job1:
  variables:
    JOB1_VAR: "Job 1 variable"
  script:
    - echo "Variables are '$ALL_JOBS_VAR' and '$JOB1_VAR'"

job2:
  variables:
    ALL_JOBS_VAR: "Different value than default"
    JOB2_VAR: "Job 2 variable"
  script:
    - echo "Variables are '$ALL_JOBS_VAR', '$JOB2_VAR', and '$JOB1_VAR'"
```

Use the `value` and `description` keywords to define variables that are prefilled for manually-triggered pipelines.

### Define a CI/CD variable in the UI

Sensitive variables like tokens or passwords should be stored in the settings in the UI, not in the `.gitlab-ci.yml` file.

By default, pipelines from forked projects can't access the CI/CD variables available to the parent project. If you run a merge request pipeline in the parent project for a merge request from a fork, all variables become available to the pipeline.

### For a project

Default visibility changed from Visible to Masked in GitLab 18.3.

You can add CI/CD variables to a project's settings. Projects can have a maximum of 8000 CI/CD variables.

You must be a project member with the Maintainer role.

Key: Must be one line, with no spaces, using only letters, numbers, or `_`.

Value: The value is limited to 10,000 characters, but also bounded by any limits in the runner's operating system. The value has extra limitations if Visibility is set to Masked or Masked and hidden.

Environment scope: Optional. All (default) (`*`), a specific environment, or a wildcard environment scope.

Protect variable Optional. If selected, the variable is only available in pipelines that run on protected branches or protected tags.

Visibility: Select Visible, Masked (default), or Masked and hidden.

Expand variable reference: Optional. If selected, the variable can reference another variable. It is not possible to reference another variable if Visibility is set to Masked or Masked and hidden.

Alternatively, project variables can be added by using the API.

### For a group

You can make a CI/CD variable available to all projects in a group. Groups can have a maximum of 30000 CI/CD variables.

You must be a group member with the Owner role.

In the top bar, select Search or go to and find your group.

Visibility: Select Visible, Masked (default), Masked and hidden.

The group variables that are available in a project are listed in the project's Settings &gt; CI/CD &gt; Variables section. Variables from subgroups are recursively inherited.

Alternatively, group variables can be added by using the API.

### Environment scope

To the right of the variable, select Edit ().

For Environment scope, select All (default) (`*`), a specific environment, or a wildcard environment scope.

### For an instance

Offering: GitLab Self-Managed, GitLab Dedicated

Masked and hidden option introduced in GitLab 19.0.

You can make a CI/CD variable available to all projects and groups in a GitLab instance.

You must have administrator access to the instance.

In the upper-right corner, select Admin.

Value: The value is limited to 10,000 characters, but also bounded by any limits in the runner's operating system. No other limitations if Visibility set to Visible.

Protect variable Optional. If selected, the variable is only available in pipelines that run on protected branches or tags.

Alternatively, instance variables can be added by using the API.

### CI/CD variable security

Code pushed to the `.gitlab-ci.yml` file could compromise your variables. Variables could be accidentally exposed in a job log, or maliciously sent to a third party server.

Run a pipeline in the parent project for a merge request submitted from a forked project.

Review the `.gitlab-ci.yml` file of imported projects before you add files or run pipelines against them.

To help reduce the risk of accidentally leaking secrets through scripts like in `accidental-leak-job`, all variables containing sensitive information should always be masked in job logs. You can also limit a variable to protected branches and tags only.

## Job artifacts

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/jobs/job_artifacts.md)

Jobs can output an archive of files and directories. This output is known as a job artifact. Artifacts can include build output or report files. By default, later jobs fetch a copy of all artifacts from jobs in earlier stages.

For example, an early job can build a project and save the output as an artifact. Then a later job fetches the artifact and runs tests on the saved build output.

For a full list of supported configuration for the `artifacts` keyword, see the GitLab CI/CD YAML syntax reference.

### Choose job artifacts or a package registry

Job artifacts and the package registry can both store files that your pipeline produces. They differ in how long the files last and who can use them.

Use job artifacts for output that belongs to one pipeline. Use the package registry for output that people or other projects use after the pipeline ends.

The package registry also gives you package versions, duplicate handling, and cleanup policies that work independently of any pipeline.

Do not use job artifacts as a release store. Artifacts kept by the Keep artifacts from most &gt; recent successful jobs setting ignore `expire_in`, and the URL for the latest artifacts on a &gt; branch points to different files after each new pipeline. &gt; To publish a release, use a versioned package. &gt; For more information, see &gt; keep artifacts from most recent successful jobs. &gt; &gt; To download the latest build from a branch, see &gt; download job artifacts by job name and branch.

### Handle large artifacts

Outputs you pass between jobs in one pipeline usually belong in job artifacts, even when they are large.

On GitLab.com, the limit is 1 GB compressed.

On GitLab Self-Managed and GitLab Dedicated, an administrator can set the limit for the instance, a group, or a project.

Some report artifact types have lower limits.

Reduce the archive. List only the paths later jobs need in `artifacts:paths`, or skip files with `artifacts:exclude`.

Split the output across jobs. Each job's archive has its own limit, so several jobs can each upload part of the output. This approach increases storage use and pipeline complexity, so use it only when you cannot reduce the archive.

Pass the file through the generic package registry. Use this option only when you cannot reduce or split the output. On GitLab.com, a generic package file can be up to 5 GB. Packages do not expire automatically. They stay in the registry until a user with the Maintainer or Owner role deletes them.

You cannot move report artifacts, such as those you create with `artifacts:reports`, to the package registry because GitLab reads them from the pipeline. To fit a report artifact within its limit, reduce the archive.

### Pass a large file through the generic package registry

The `cleanup` job deletes the package by using `CI_JOB_TOKEN`. Deleting a package requires the Maintainer or Owner role. If a user with the Developer role runs the pipeline, the `cleanup` job fails and the package stays in the registry. `allow_failure: true` prevents that failure from failing the pipeline.

Package storage counts toward your namespace storage.

### Create job artifacts

To create job artifacts, use the `artifacts` keyword in your `.gitlab-ci.yml` file:

```yaml
pdf:
  script: xelatex mycv.tex
  artifacts:
    paths:
      - mycv.pdf
```

In this example, a job named `pdf` calls the `xelatex` command to build a PDF file from the LaTeX source file, `mycv.tex`.

The `paths` keyword determines which files to add to the job artifacts. All paths to files and directories are relative to the repository where the job was created.

### With wildcards

You can use wildcards for paths and directories. For example, to create an artifact with all the files inside the directories that end with `xyz`:

```yaml
job:
  script: echo "build xyz project"
  artifacts:
    paths:
      - path/*xyz/*
```

### With an expiry

The `expire_in` keyword determines how long GitLab keeps the artifacts defined in `artifacts:paths`. For example:

```yaml
pdf:
  script: xelatex mycv.tex
  artifacts:
    paths:
      - mycv.pdf
    expire_in: 1 week
```

If `expire_in` is not defined, the Default artifacts expiration instance setting is used.

To prevent artifacts from expiring, you can select Keep from the job details page. The option is not available when an artifact has no expiry set.

By default, artifacts from the most recently completed pipeline and the most recent successful pipeline on each ref are kept regardless of `expire_in`.

### Without excluded files

Unlike `artifacts:paths`, `exclude` paths are not recursive. To exclude all of the contents of a directory, match them explicitly rather than matching the directory itself.

For example, to store all files in `binaries/` but nothing located in the `temp/` subdirectory:

```yaml
artifacts:
  paths:
    - binaries/
  exclude:
    - binaries/temp/**/*
```

### With untracked files

Use `artifacts:untracked` to add all Git untracked files as artifacts along with the paths defined in `artifacts:paths`. Untracked files are those that haven't been added to the repository but exist in the repository checkout.

For example, to save all Git untracked files and files in `binaries`:

```yaml
artifacts:
  untracked: true
  paths:
    - binaries/
```

For example, to save all untracked files but exclude `*.txt` files:

```yaml
artifacts:
  untracked: true
  exclude:
    - "*.txt"
```

### With variable expansion

Variable expansion is supported for `artifacts:name`, `artifacts:paths`, and `artifacts:exclude`.

Instead of using shell, GitLab Runner uses its internal variable expansion mechanism. Only CI/CD variables are supported in this context.

For example, to create an archive using the current branch or tag name including only files from a directory named after the current project:

```yaml
job:
  artifacts:
    name: "$CI_COMMIT_REF_NAME"
    paths:
      - binaries/${CI_PROJECT_NAME}/
```

When your branch name contains forward slashes (for example, `feature/my-feature`), use `$CI_COMMIT_REF_SLUG` instead of `$CI_COMMIT_REF_NAME` to ensure proper artifact naming.

## Environments

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/environments/_index.md)

A GitLab environment represents a specific deployment target for your application, like development, staging, or production. Use it to manage different configurations and deploy code during various stages of your software lifecycle.

Keep your deployment process consistent and repeatable

Track what code is deployed where

Roll back to previous versions when problems occur

Protect sensitive environments from unauthorized changes

Control deployment variables per environment to maintain security boundaries

Monitor environment health and get alerts if something goes wrong

### View environments and deployments

In a private project, you must have the Reporter, Developer, Maintainer, or Owner role. See Environment permissions.

On the project's overview page, if at least one environment is available (that is, not stopped).

In the left sidebar, select Operate &gt; Environments. The environments are displayed.

To view a list of deployments for an environment, select the environment name, for example, `staging`. Deployments show up in this list only after a deployment job has created them.

To view a list of all manual jobs in a deployment pipeline, select the Run () dropdown list.

### Environment URL

The merge request is eventually merged to the default branch (usually `main`).

That branch also deploys to an environment (for example, `staging` or `production`).

### Go from source files to public pages

With GitLab Route Maps, you can go directly from source files to public pages in the environment set for review apps.

### Types of environments

An environment is either static or dynamic.

Are usually reused by successive deployments.

Have static names. For example, `staging` or `production`.

Are created manually or as part of a CI/CD pipeline.

Are usually created in a CI/CD pipeline and are used by only a single deployment, then either stopped or deleted.

Have dynamic names, usually based on the value of a CI/CD variable.

Are a feature of review apps.

`available`: The environment exists. There might be a deployment.

`stopping`: The _on stop job_ has started. This state does not apply when there is no on stop job defined.

`stopped`: Either the _on stop job_ has run, or a user manually stopped the job.

### Create a static environment

You can create a static environment in the UI or in your `.gitlab-ci.yml` file.

### In the UI

You must have the Developer, Maintainer, or Owner role.

In the left sidebar, select Operate &gt; Environments.

Select Create an environment.

### In your.gitlab-ci.yml file

Define a job in any stage. The following example uses `deploy` by convention.

In the job, define the environment `name` and `url`. If an environment of that name doesn't exist when the pipeline runs, it is created.

Some characters cannot be used in environment names.

For example, to create an environment named staging, with URL

```yaml
deploy_staging:
  stage: deploy
  script:
    - echo "Deploy to staging server"
  environment:
    name: staging
    url: https://staging.example.com
```

### Create a dynamic environment

To create a dynamic environment, you use CI/CD variables that are unique to each pipeline.

`name`: Use a related CI/CD variable like `$CI_COMMIT_REF_SLUG`. Optionally, add a static prefix to the environment's name, which groups in the UI all environments with the same prefix.

`url`: Optional. Prefix the hostname with a related CI/CD variable like `$CI_ENVIRONMENT_SLUG`.

```yaml
deploy_review_app:
  stage: deploy
  script: make deploy
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: https://$CI_ENVIRONMENT_SLUG.example.com
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: never
    - if: $CI_COMMIT_BRANCH
```

### Set a dynamic environment URL

Some external hosting platforms generate a random URL for each deployment, for example  This makes it difficult to reference the URL in the .gitlab-ci.yml file.

You can configure a deployment job to capture the generated URL as a dotenv variable and pass it to `environment:url`. Specify `artifacts:reports:dotenv` in your job. When the job finishes, GitLab parses the dotenv report and expands `environment:url` with the variable value. The assigned URL is then visible in the UI.

You can also combine a static prefix with the variable, for example ` If `DYNAMIC_ENVIRONMENT_URL` is `example.com`, the result is `

For an overview, see set dynamic URLs after a job finished.

The `review` job is triggered by every push, and creates or updates an environment named `review/your-branch-name`. The environment URL is set to `$DYNAMIC_ENVIRONMENT_URL`.

When the `review` job finishes, GitLab updates the `review/your-branch-name` environment's URL. It parses the `deploy.env` report, extracts the variables, and uses them to expand and set the `environment:url`.

```yaml
review:
  script:
    - DYNAMIC_ENVIRONMENT_URL=$(deploy-script)                                 # In script, get the environment URL.
    - echo "DYNAMIC_ENVIRONMENT_URL=$DYNAMIC_ENVIRONMENT_URL" >> deploy.env    # Add the value to a dotenv file.
  artifacts:
    reports:
      dotenv: deploy.env                                                       # Report back dotenv file to rails.
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $DYNAMIC_ENVIRONMENT_URL                                              # and set the variable produced in script to `environment:url`
    on_stop: stop_review

stop_review:
  script:
    - ./teardown-environment
  when: manual
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
```

`stop_review` doesn't generate a dotenv report artifact, so it doesn't recognize the `DYNAMIC_ENVIRONMENT_URL` environment variable. Therefore you shouldn't set `environment:url` in the `stop_review` job.

If the environment URL isn't valid (for example, the URL is malformed), the system doesn't update the environment URL.

If the script that runs in `stop_review` exists only in your repository and therefore can't use `GIT_STRATEGY: none` or `GIT_STRATEGY: empty`, configure merge request pipelines for these jobs. This ensures that runners can fetch the repository even after a feature branch is deleted.

For Windows runners, you should use the PowerShell `Add-Content` command to write to `.env` files.

```powershell
Add-Content -Path deploy.env -Value "DYNAMIC_ENVIRONMENT_URL=$DYNAMIC_ENVIRONMENT_URL"
```

### Deployment tier of environments

Projects in the same group can use different environment names for the same deployment tier. For example, one project might use production while another uses custom-portal for the same tier. Group protected environments use deployment tiers to handle these differences.

Environment names that don't match any pattern are guessed as `other`.

To avoid the automatic guessing, use the `deployment_tier` keyword.

You cannot set deployment tiers in the UI.

### Rename an environment

You cannot rename an environment.

Stop the existing environment.

Delete the existing environment.

## Configure runners

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/runners/configure_runners.md)

This document describes how to configure runners in the GitLab UI.

If you need to configure runners on the machine where you installed GitLab Runner, see the GitLab Runner documentation.

### Set the maximum job timeout

To set a runner's maximum timeout, set the `maximum_timeout` parameter in the REST API endpoint `PUT /runners/:id`.

### For an instance runner

You must be an administrator.

You can override the job timeout for instance runners on GitLab Self-Managed.

On GitLab.com, you cannot override the job timeout for GitLab hosted instance runners and must use the project defined timeout instead.

In the left sidebar, select CI/CD &gt; Runners.

To the right of the runner, you want to edit, select Edit ().

In the Maximum job timeout field, enter a value in seconds. The minimum value is 600 seconds (10 minutes).

### For a group runner

In the left sidebar, select Build &gt; Runners.

### For a project runner

In the Maximum job timeout field, enter a value in seconds. The minimum value is 600 seconds (10 minutes). If not defined, the job timeout for the project is used instead.

### Set script and after_script timeouts

To control the amount of time `script` and `after_script` runs before it terminates, specify a timeout value in the `.gitlab-ci.yml` file.

For example, you can specify a timeout to terminate a long-running `script` early. This ensures artifacts and caches can still be uploaded before the job timeout is exceeded. The timeout values for `script` and `after_script` must be less than the job timeout.

To set a timeout for `script`, use the job variable `RUNNER_SCRIPT_TIMEOUT`.

To set a timeout for `after_script`, and override the default of 5 minutes, use the job variable `RUNNER_AFTER_SCRIPT_TIMEOUT`.

Both of these variables accept Go's duration format (for example, `40s`, `1h20m`, `2h` `4h30m30s`).

```yaml
job-with-script-timeouts:
  variables:
    RUNNER_SCRIPT_TIMEOUT: 15m
    RUNNER_AFTER_SCRIPT_TIMEOUT: 10m
  script:
    - "I am allowed to run for min(15m, remaining job timeout)."
  after_script:
    - "I am allowed to run for min(10m, remaining job timeout)."

job-artifact-upload-on-timeout:
  timeout: 1h                           # set job timeout to 1 hour
  variables:
     RUNNER_SCRIPT_TIMEOUT: 50m         # only allow script to run for 50 minutes
  script:
    - long-running-process > output.txt # will be terminated after 50m

  artifacts: # artifacts will have roughly ~10m to upload
    paths:
      - output.txt
    when: on_failure # on_failure because script termination after a timeout is treated as a failure
```

### Ensuring after_script execution

For `after_script` to run successfully, the total of `RUNNER_SCRIPT_TIMEOUT` + `RUNNER_AFTER_SCRIPT_TIMEOUT` must not exceed the job's configured timeout.

The `script` is canceled by `RUNNER_SCRIPT_TIMEOUT`, but the `after_script` runs successfully because it takes 15 seconds, which is less than both `RUNNER_AFTER_SCRIPT_TIMEOUT` and the job's `timeout` value.

### Protecting sensitive information

The security risks are greater when using instance runners as they are available by default to all groups and projects in a GitLab instance. The runner executor and file system configuration affect security. Users with access to the runner host environment can view the code that the runner executed and the runner authentication. For example, users with access to the runner authentication token can clone a runner and submit false jobs in a vector attack.

### Configuring long polling

To reduce job queueing times and load on your GitLab server, configure long polling.

### Using instance runners in forked projects

When a project is forked, the job settings related to jobs are copied. If you have instance runners configured for a project and a user forks that project, the instance runners serve jobs of this project.

Due to a known issue, if the runner settings of the forked project do not match the new project namespace, the following message displays: `An error occurred while forking the project. Please try again.`.

To work around this issue, ensure that the instance runner settings are consistent in the forked project and the new namespace.

If instance runners are enabled on the forked project, then this should also be enabled on the new namespace.

If instance runners are disabled on the forked project, then this should also be disabled on the new namespace.

### Reset the runner registration token for a project (deprecated)

The option to pass runner registration tokens and support for certain configuration arguments is considered legacy &gt; and is not recommended. &gt; Use the runner creation workflow &gt; to generate an authentication token to register runners. This process provides full &gt; traceability of runner ownership and enhances your runner fleet's security. &gt;

If you think that a registration token for a project was revealed, you should reset it. A registration token can be used to register another runner for the project. That new runner may then be used to obtain the values of secret variables or to clone project code.

To the right of New project runner, select the vertical ellipsis ().

Select Reset registration token.

After you reset the registration token, it is no longer valid and does not register any new runners to the project. You should also update the registration token in tools you use to provision and register new values.

### Authentication token security

Each runner uses a runner authentication token to connect to and authenticate with a GitLab instance.

To help prevent the token from being compromised, you can have the token rotate automatically at specified intervals. When the tokens are rotated, they are updated for each runner, regardless of the runner's status (`online` or `offline`).

No manual intervention should be required, and no running jobs should be affected.

If you need to manually update the runner authentication token, you can run a command to reset the token.

### Reset the runner configuration authentication token

If a runner's authentication token is exposed, an attacker could use it to clone the runner.

Delete an instance runner.

Delete a group runner.

Delete a project runner.

Create an instance runner.

Create a group runner.

Create a project runner.

Optional. To verify that the previous runner authentication token has been revoked, use the Runners API.

To reset runner configuration authentication tokens, you can also use the Runners API.

### Automatically rotate runner authentication tokens

You can specify an interval to rotate runner authentication tokens. Regularly rotating runner authentication tokens helps minimize the risk of unauthorized access to your GitLab instance through compromised tokens.

## Unit test reports

[Source · gitlabhq/gitlabhq](https://github.com/gitlabhq/gitlabhq/blob/master/doc/ci/testing/unit_test_reports.md)

Unit test reports display test results directly in merge requests and pipeline details, so you can identify failures without searching through job logs.

Compare test results between branches.

Debug failing tests with error details and screenshots.

Track test failure patterns over time.

Unit test reports require the JUnit XML format and do not affect job status. To make a job fail when tests fail, your job's script must exit with a non-zero status.

GitLab Runner uploads your test results in JUnit XML format as artifacts. When you go to a merge request, your test results are compared between the source branch (head) and target branch (base) to show what changed.

### File format and size limits

Unit test reports must use JUnit XML format with specific requirements to ensure proper parsing and display.

### File requirements

Use JUnit XML format with `.xml` file extension.

Be smaller than 30 MB per individual file.

Have a total size under 100 MB for all JUnit files in a job.

If you have duplicate test names, only the first test is used and others with the same name are ignored.

For test case limits, see Maximum test cases per unit test report.

### JUnit XML format specification

GitLab parses a subset of JUnit XML elements and attributes to display test results in the UI.

`testsuite` attributes (tests, failures, errors, timestamp)

`testcase` attributes (assertions, line, status)

`system-out` and `system-err` at the `testsuite` level

### XML structure example

Screenshot: Available in test details dialog (from `testcase system-out`)

Not displayed: "Authentication Tests" (from `testsuite name`)

### Test result types

Newly failed tests: Tests that passed on the target branch but failed on your branch.

Newly encountered errors: Tests that passed on the target branch but had errors on your branch.

Existing failures: Tests that failed on both branches.

Resolved failures: Tests that failed on the target branch but passed on your branch.

If branches cannot be compared, for example when there is no target branch data yet, only the failed tests from your branch are shown.

### Configure unit test reports

Configure unit test reports to display test results in merge requests and pipelines.

Configure your test job to output JUnit XML format test reports. For configuration details, review your testing framework's documentation.

In your `.gitlab-ci.yml` file, add `artifacts:reports:junit` to your test job.

An array of filenames: `junit: [rspec-1.xml, rspec-2.xml, rspec-3.xml]`

A combination of both: `junit: [rspec.xml, test-results/TEST-*.xml]`

Directories are not supported (for example, `junit: test-results` or `junit: test-results/`).

Optional. To make report files browsable, include them with `artifacts:paths`.

Optional. To upload reports even when jobs fail, use `artifacts:when:always`.

Example configuration for Ruby with RSpec:

```yaml
ruby:
  stage: test
  script:
    - bundle install
    - bundle exec rspec --format progress --format RspecJunitFormatter --out rspec.xml
  artifacts:
    when: always
    paths:
      - rspec.xml
    reports:
      junit: rspec.xml
```

In the Tests tab of pipeline details after your test job completes.

In the Test summary panel of merge requests after your pipeline completes.

### View test results in merge requests

View detailed information about test failures in merge requests.

The Test summary panel shows an overview of your test results, including how many tests failed and passed.

In a merge request, go to the Test summary panel.

To expand the Test summary panel, select Show details ().

Select View details next to a failed test.

The dialog displays the test name, file path, execution time, screenshot attachment (if configured), and error output.

From the Test summary panel, select Full report to go to the Tests tab in the pipeline details.

### Copy failed test names

Copy test names to rerun them locally for debugging.

Your JUnit report must include  attributes for failed tests.

From the Test summary panel, select Copy failed tests ().

The failed tests are copied as a space-separated string.

Select View details next to the test you want to copy.

In the dialog, select Copy test name to rerun locally ().

The test name is copied to your clipboard.

### View test results in pipelines

View all test suites and cases in pipeline details, including results from child pipelines.

Go to your pipeline details page.

Select the Tests tab.

Select any test suite to see individual test cases.

You can also retrieve test reports with the Pipelines API.

### Test timing metrics

Pipeline duration : Elapsed time from when the pipeline starts until it completes.

Test execution time : Total time spent running all tests across all jobs, added together.

Queue time : Time jobs spent waiting for available runners.

When jobs run in parallel, cumulative test execution time can exceed pipeline duration.

Pipeline duration shows how long you wait for results, while test execution time shows compute resources used.

For example, a pipeline that completes in 81 minutes might show 9 hours 10 minutes of test execution time if many test jobs run in parallel across multiple runners.

### Add screenshots to test reports

Add screenshots to test reports to help debug test failures.

In your JUnit XML file, add attachment tags with screenshot paths relative to `$CI_PROJECT_DIR`:

```xml
   <testcase time="1.00" name="Test">
     <system-out>[[ATTACHMENT|/path/to/some/file]]</system-out>
   </testcase>
```

Specify the path to your screenshot files.

Optional. Use `artifacts:when: always` to upload screenshots when tests fail.

```yaml
   ruby:
     stage: test
     script:
       - bundle install
       - bundle exec rspec --format progress --format RspecJunitFormatter --out rspec.xml
       - # Your test framework should save screenshots to a directory
     artifacts:
       when: always
       paths:
         - rspec.xml
         - screenshots/
       reports:
         junit: rspec.xml
```

### Test report appears empty

You might see an empty Test summary panel in merge requests.

Report artifacts have expired.

JUnit files exceed size limits.

To resolve this issue, set a longer `expire_in` value for the report artifact, or run a new pipeline to generate a new report.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- gitlabhq/gitlabhq contributors — CC BY-SA 4.0

The adapted guide extracts are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
