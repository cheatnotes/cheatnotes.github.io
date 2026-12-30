# CircleCI Cheat Sheet

Connect two jobs with a workflow, persist a workspace and publish a tested artifact.

## CircleCI commands

Use the CircleCI CLI with Docker for local jobs. The API examples target CircleCI Cloud and use the classic GitHub project slug. Set CIRCLE_TOKEN securely outside history. Avoid shell tracing and shared terminals.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://circleci.com/docs/local-cli/) · 31 commands

### Configuration and local execution

**Check** · Check CLI version.

```bash
circleci version
```

**Change** · Configure credentials interactively.

```bash
circleci setup
```

**Check** · Check connectivity and authentication.

```bash
circleci diagnostic
```

**Check** · List available commands.

```bash
circleci help
```

**Check** · Validate .circleci/config.yml against the configured service.

```bash
circleci config validate
```

**Check** · Select a configuration explicitly.

```bash
circleci config validate .circleci/config.yml
```

**Check** · Inspect expanded orbs and reusable jobs.

```bash
circleci config process .circleci/config.yml
```

**Change** · Save expanded YAML to a fresh local file.

```bash
circleci config process .circleci/config.yml > processed.yml
```

**Change** · Run a trusted Docker executor job locally. Cloud contexts and workflows are not reproduced.

```bash
circleci local execute -c processed.yml --job test
```

**Check** · List available orbs.

```bash
circleci orb list
```

**Check** · Review orb metadata.

```bash
circleci orb info circleci/node
```

**Check** · Inspect a pinned orb before adoption.

```bash
circleci orb source circleci/node@5.2.0
```

**Check** · Check an orb definition.

```bash
circleci orb validate orb.yml
```

**Change** · Pack a local orb source tree.

```bash
circleci orb pack src > packed.yml
```

### Cloud API setup

**Change** · Replace acme and web with the actual organization and repository.

```bash
export PROJECT=gh/acme/web
```

**Change** · Define a Bash function that passes the authentication header through standard input.

```bash
capi() { printf 'Circle-Token: %s\n' "$CIRCLE_TOKEN" | curl -fsS -H @- "https://circleci.com/api/v2/$1" "${@:2}"; }
```

**Check** · Check the current API identity.

```bash
capi me
```

**Check** · Inspect the selected project.

```bash
capi "project/$PROJECT"
```

**Check** · Find pipeline UUIDs on main.

```bash
capi "project/$PROJECT/pipeline?branch=main"
```

**Change** · Replace the sample UUID with a pipeline ID from the response.

```bash
export PIPELINE_ID=11111111-1111-4111-8111-111111111111
```

**Check** · Review trigger details.

```bash
capi "pipeline/$PIPELINE_ID"
```

**Check** · Locate workflow IDs for this pipeline.

```bash
capi "pipeline/$PIPELINE_ID/workflow"
```

**Change** · Set a workflow UUID returned by the previous request.

```bash
export WORKFLOW_ID=22222222-2222-4222-8222-222222222222
```

**Check** · Read workflow status.

```bash
capi "workflow/$WORKFLOW_ID"
```

**Check** · Map workflow jobs to job numbers and approval IDs.

```bash
capi "workflow/$WORKFLOW_ID/job"
```

### Artifacts and recovery

**Check** · List files produced by job number 42.

```bash
capi "project/$PROJECT/42/artifacts"
```

**Check** · Review test failures and timings.

```bash
capi "project/$PROJECT/42/tests"
```

**Check** · Inspect scheduled pipelines.

```bash
capi "project/$PROJECT/schedule"
```

**Change** · Rerun from failed jobs after checking side effects.

```bash
capi "workflow/$WORKFLOW_ID/rerun" -X POST -H 'Content-Type: application/json' -d '{"from_failed":true}'
```

**Change** · Stop outstanding workflow work.

```bash
capi "workflow/$WORKFLOW_ID/cancel" -X POST
```

**Change** · Cancel one running job.

```bash
capi "project/$PROJECT/job/42/cancel" -X POST
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `executor` | Job environment |
| `requires` | Upstream workflow dependency |
| `workspace` | Temporary workflow files |
| `artifact` | Download retained after the run |

## Before you start

A CircleCI project using a Linux Docker executor. Add this file to a sandbox repository. The jobs generate their own input.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `.circleci/config.yml`

```yaml
version: 2.1
executors:
  base:
    docker:
      - image: cimg/base:stable
jobs:
  build:
    executor: base
    steps:
      - run: mkdir -p dist && echo ready > dist/status
      - persist_to_workspace:
          root: dist
          paths: [status]
  check:
    executor: base
    steps:
      - attach_workspace:
          at: /tmp/notes
      - run: grep -Fx ready /tmp/notes/status
      - store_artifacts:
          path: /tmp/notes/status
workflows:
  release:
    jobs:
      - build
      - check:
          requires: [build]
```

## Validate and expand configuration

```bash
circleci config validate .circleci/config.yml
circleci config process .circleci/config.yml > expanded.yml
```

Use the CircleCI CLI before pushing. Inspect expanded.yml to confirm both jobs use the intended image. Commit the original configuration only.

## Reproduce the path calculation

```bash
mkdir -p dist attached
echo ready > dist/status
cp dist/status attached/
grep -Fx ready attached/status
```

The root directory is stripped. The downstream file is directly under the attachment directory. After a remote run, open the check job’s Artifacts tab.

## Troubleshooting

**File missing** — Check that the job depends on the workspace producer and uses the path relative to root.

**Unexpected stale content** — A rerun can inherit workspace data. Start a new workflow to test a completely fresh handoff.

## Further reading

[CircleCI documentation](https://circleci.com/docs/configuration-reference/)


## Practice lab

### A dependency cache masks a broken build

Run once with a fresh cache key and once with a warm key. Pin the runtime and include the lockfile checksum in the key. Pass generated outputs through a workspace so a stale dependency cache cannot supply another run’s build artifact.

## CircleCI orb parameters

These entries describe reusable orb commands and jobs. A parameter belongs to its named orb and operation. Check the version pinned in your workflow before using a default.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Node · Install bun / Node · Install

### Node · Install bun

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/commands/install-bun.yml)

#### Install bun

Install a custom version of the Bun package manager

### Node · Install packages

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/commands/install-packages.yml)

#### Install packages

Install your Node packages with automated caching and best practices applied. Requires lock file.

`pkg-manager` — Select the default node package manager to use. NPM v5+ Required. To use yarn-berry your package.json must have packageManager set to a yarn berry version, otherwise it will use old yarn.

`with-cache` — Cache your node packages automatically for faster install times. Cache will be ignored when using npm ci.

`check-cache` — Yarn berry only for Zero install support - Use 'always' to always --check-cache argument to yarn install. Use 'detect' to enable caching of yarn.lock and to only add when required.

`app-dir` — Path to the directory containing your package.json file. Not needed if package.json lives in the root.

`override-ci-command` — By default, packages will be installed with "npm ci", "yarn install --frozen-lockfile", "yarn install --immutable", "pnpm install --frozen-lockfile", or "bun install --frozen-lockfile". Optionally supply a custom package installation command, with any additional flags needed. When the command npm ci is used, no cache will be used, as the command doesn't benefit from it.

`cache-path` — By default, this orb will cache '/.npm' for npm, '/.bun/install/cache' for bun, and 'node_modules' for yarn/pnpm. Override which path to cache with this parameter. The cache will be ignored when using npm ci, as the command doesn't benefit from cache.

`cache-only-lockfile` — If true, package.json will be ignored in the cache key. Useful for projects where package.json changes do not always invalidate dependencies. Note: package.json will still be the final fallback key incase a project is not configured with a lock file.

`cache-version` — Change the default cache version if you need to clear the cache for any reason.

`include-branch-in-cache-key` — If true, this cache bucket will only apply to jobs within the same branch.

### Node · Install pnpm

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/commands/install-pnpm.yml)

#### Install pnpm

Install a custom version of the pnpm package manager

### Node · Install yarn

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/commands/install-yarn.yml)

#### Install yarn

Install a custom version of the Yarn package manager. This only works for yarn classic versions, if you want to use yarn-berry, use the install-packages directly and select yarn-berry as pkg-manager.

### Node · Install

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/commands/install.yml)

#### Install

Install custom versions of Node.js, and optionally NPM/pnpm/Yarn, in any execution environment (Docker/Linux, macOS, machine) that does not have it preinstalled. Recommendation: It is highly recommended to utilize an environment such as Docker with Node preinstalled.

`use-nvm-cache` — Indicates if cache would be used when installing nodejs, this would reduce the amount of errors when downloading the binaries. Defaults to true.

`nvm-cache-key` — Cache key to use when downloading nodejs. This is only used when use-nvm-cache is set to true. Defaults to nvm-v1-cache, update this value if you need to restart the cache. The node-version is added by default at the end of the cache key. If you are using multiple executors, add the executor as part of the key.

## Node · Default / Python · Install packages

### Node · Default

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/executors/default.yml)

#### Default

`resource_class` — Configure the executor resource class

### Node · Run

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/jobs/run.yml)

#### Run

Simple drop-in job to run commands for your Node.js application automatically.

`parallelism` — The number of parallel jobs to run. See

`pkg-manager` — Select the default node package manager to use.

`setup` — Provide any optional steps you would like to run prior to installing the node dependencies. This is a good place to install global modules.

`post_install_steps` — Provide any optional steps you would like to run after installing the node dependencies.

`npm-run` — The name of the script within your package.json which you would like to run.

`yarn-run` — The name of the script within your package.json which you would like to run.

`pnpm-run` — The name of the script within your package.json which you would like to run.

`bun-run` — The name of the script within your package.json which you would like to run.

`override-ci-command` — By default, packages will be installed with "npm ci" or "yarn install --frozen-lockfile". Optionally supply a custom package installation command, with any additional flags needed.

`artifacts-path` — Path to a file or directory to upload to artifacts after running the script.

`cache-path` — By default, this orb will utilize 'npm ci' and cache the '/.npm' directory. Override which path to cache with this parameter. The cache will be ignored when using npm ci, as the command doesn't benefit from cache.

`executor` — The name of executor to use.

### Node · Test

[Source · CircleCI-Public/node-orb](https://github.com/CircleCI-Public/node-orb/blob/master/src/jobs/test.yml)

#### Test

Simple drop-in job to test your Node.js application automatically.

`run-command` — The name of the script within your package.json which will run your tests.

`test-results-path` — If you use test-results-for, this will be configured automatically. If you configure test results yourself (for example in your node config files) set this to the location that you write them to, and they will be uploaded.

`test-results-for` — Testing framework your project uses. If this is set to jest or mocha, test results will be automatically produced. When using jest, the jest-junit package is required as a dev dependency. See for more information. When using mocha, the mocha-junit-reporter and mocha-multi packages are required as dev dependency. See and for more information. When using bun with pkg-manager: bun, Bun's native test runner will be used with built-in JUnit output.

`test-coverage-path` — Set this to the location where code coverage files will be placed after running tests. The code coverage files will be uploaded to artifacts for this workflow.

### Python · Dist

[Source · CircleCI-Public/python-orb](https://github.com/CircleCI-Public/python-orb/blob/master/src/commands/dist.yml)

#### Dist

Build a distribution package

`build-tool` — Choose the build command to run. Options include PEP427 wheel (default) and PEP517 build.

`app-dir` — Path to the directory containing your python project. Not needed if 'setup.py' lives in root project dir.

`out-dir` — Path where to write the output files.

`sdist-separate` — Opt out of default behavior and build sdist independently from wheel. Exclusive to build-tool option "build" only.

`wheel-separate` — Build a wheel directly from the source. Default behavior builds an sdist, then builds a wheel from that sdist. Exclusive to build-tool option "build" only.

`no-isolation` — Do not isolate the build in a virtual environment. Exclusive to build-tool option "build" only.

`skip-dependency-check` — Do not check that build dependencies are installed. Exclusive to build-tool option "build" only.

### Python · Install packages

[Source · CircleCI-Public/python-orb](https://github.com/CircleCI-Public/python-orb/blob/master/src/commands/install-packages.yml)

#### Install packages

Setup a python environment and install the packages for your project either globally with pip or in a virtualenv with poetry or pipenv. With pip as pkg-manager, the command will assume `-r requirements.txt`. With poetry as pkg-manager, the command will assume `--no-ansi`. For pipenv, no args are provided. Expect the default caching locations for packages and virtualenvs on a debian system with pyenv.

`cache-key-override` — Override the built-in cache key. If set, this value will be used as the cache key for restore_cache/save_cache steps. You can use CircleCI template functions, e.g.: cache-key-override: "pip- - " If not set, the default cache key logic will be used.

`pkg-manager` — Which package management tool to use, pipenv, pip or poetry with dependency file. Use `pip-dist` to install with project setup.py or PEP621 (pyproject.toml).

`path-args` — If using `pip-dist` these are the arguments after the command `pip install -e` that is by default set to `.`. Use of this parameter allows for multiple paths to be specified. This is important when extra paths are required to install extra packages referenced via `extras_requires`.

`args` — Arguments to pass to install command for pipenv and poetry. For pip, arguments are after the command, `pip install -r requirements.txt `. For poetry, args are after `--no-ansi` as output option.

`pip-dependency-file` — Name of the requirements file that needs to be installed with pip. Prepended with `app-dir`. If using pipenv or poetry, this is ignored. If using `pip-dist`, use this to use the cache checksum against the `setup.py` or `pyproject.toml` if desired. If `pip-dependency-file` is set to an empty string, no dependency file is used in the `pip install` command.

`app-dir` — Path to the directory containing your python project. Not needed if dependency file lives in the root.

`no_output_timeout` — Elapsed time the command can run without output. Passed to install command.

`venv-cache` — Use the lockfile to cache the virtualenv. Not used with pip as pkg-manager.

`pypi-cache` — Keep all versions of pypi and site-package caches for faster rebuilding overall.

`venv-path` — Override venv path. As json array - ex '[ "path", "path2" ]'

`pre-install-steps` — Steps needed between restoring the cache and the install step.

`include-python-in-cache-key` — If true, this cache bucket will checksum the pyenv python version with the cache-key.

`cache-folder-prefix` — A directory where you would like to save the cache files. Defaults to empty, saving the cache to project folder. If you don't want the cache in your project directory, specify the absolute path of an existing directory here.

## Python · Test / Docker · Hadolint

### Python · Test

[Source · CircleCI-Public/python-orb](https://github.com/CircleCI-Public/python-orb/blob/master/src/jobs/test.yml)

#### Test

Simple drop-in job to setup a python project, run tests and store the test results if possible. If test-tool is pytest, the job assumes the project defines pytest in the dependency file. Otherwise, use the built in unittest module as the test-tool.

`pkg-manager` — Select the package manager to use. Default is pip

`pip-dependency-file` — Name of the requirements file that needs to be installed with pip. Prepended with `app-dir`. If using pipenv, poetry or uv, this is ignored.

`setup-file-path` — Path to the setup.py file.

`module-src-dir` — Path relative to app-dir which contains module source.

`args` — Arguments to pass to install command for pipenv, poetry or uv. Override '-r requirements.txt' for pip.

`setup` — Provide any optional steps you would like to run prior to install the python project.

`test-tool` — The tool to run the tests with.

`test-tool-args` — Arguments to pass to test tool, i.e. discovery settings for unittest - 'discover -s tests_dir'.

`fail-if-missing-tool` — If true, this job will fail if the test tool was not found. If false, it will automatically install to recover.

`ensure-test-tool` — If true, a step will be ran to ensure the configured test tool is installed.

### Docker · Build

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/build.yml)

#### Build

Build and tag a Docker image

`step_name` — Specify a custom step name for this command, if desired

`dockerfile` — Name of dockerfile to use, defaults to Dockerfile

`path` — Path to the directory containing your Dockerfile, defaults to. (working directory)

`lint_dockerfile` — Lint Dockerfile before building?

`treat_warnings_as_errors` — If linting Dockerfile, treat linting warnings as errors? (would trigger an exit code and fail the CircleCI job)

`registry` — Name of registry to use, defaults to docker.io

`image` — Name of image to build

`tag` — Image tag, defaults to the value of $CIRCLE_SHA1

`attach_at` — Provide a path if you wish to attach a workspace. Use `./` for the working directory. `attach_workspace` attached location - where to mount folder/files that were `persist_to_workspace` in a previous step.

`docker_context` — Path to the directory containing your build context, defaults to. (working directory)

`no_output_timeout` — Pass through a default timeout if your Docker build does not output anything for more than 10 minutes.

`use_buildkit` — Use buildkit to build the image. Available on Docker &gt;= 18.09.0

### Docker · Check

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/check.yml)

#### Check

Sanity check to make sure you can build a Docker image. Check that Docker username and password environment variables are set, then run docker login to ensure that you can push the built image

`arch` — Which architecture is being used. Values accepted are amd64 and arm64. Defaults to amd64. When running on MacOS arm64 will be used.

`docker_username` — Name of environment variable storing your Docker username

`docker_password` — Name of environment variable storing your Docker password

`use_docker_credentials_store` — Configure Docker to use a credentials store. This option is only supported on Ubuntu/Debian/macOS platforms.

`retries` — Number of times to retry docker login after a failure. The command makes up to retries + 1 attempts with an increasing delay between tries.

### Docker · Configure docker credentials store

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/configure_docker_credentials_store.yml)

#### Configure docker credentials store

Configure a credentials store for docker to use. See: Supported platforms: Linux and macOS.

`helper_name` — Name of the credential helper to be used, e.g. "pass". If left blank, the orb will attempt to choose one based on the platform.

`docker_config_path` — Path to the Docker CLI config file.

### Docker · Hadolint

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/hadolint.yml)

#### Hadolint

Lint a given Dockerfile using hadolint. If the hadolint docker image is not used, hadolint will be installed.

`dockerfiles` — Relative or absolute path, including name, to Dockerfile(s) to be linted, e.g., `/project/app/deploy.Dockerfile`, defaults to a Dockerfile named `Dockerfile` in the working directory. To lint multiple Dockerfiles, pass a colon-separated string, e.g., `/project/app/deploy.Dockerfile:/project/app/test.Dockerfile`.

`trusted_registries` — Comma-separated list of trusted registries (e.g., `docker.io,my-company.com:5000`); if set, return an error if Dockerfiles use any images from registries not included in this list

`failure_threshold` — Hadolint threshold level to fail on. Exit with failure code only when rules with a severity equal to or above THRESHOLD are violated

## Docker · Install docker / Docker · Install dockerize

### Docker · Install docker

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/install_docker.yml)

#### Install docker

Install the Docker CLI. Supports stable versions `v17.06.0-ce` and newer, on all platforms (Linux, macOS). Requirements: curl, grep, jq, tar

`version` — Version of Docker to install, defaults to the latest stable release. If specifying a version other than latest, provide a full release tag, as listed at e.g., `v18.09.4`.

`install_dir` — Directory in which to install Docker binaries

### Docker · Install docker compose

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/install_docker_compose.yml)

#### Install docker compose

`version` — Version of `docker-compose` to install, defaults to the latest stable release. If specifying a version other than latest, provide a full release tag, as listed at or e.g., `v2.10.0`. Only versions equal or above v2.0.1 are supported.

`install_dir` — Directory in which to install `docker-compose`

### Docker · Install docker credential helper

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/install_docker_credential_helper.yml)

#### Install docker credential helper

Install a credential helper for Docker, automatically chosen based on platform detection. See: Supported platforms: Ubuntu/Debian and macOS.

`helper_name` — Name of the credential helper to be installed, e.g. "pass". If left blank, the orb will attempt to choose one based on the platform.

`release_tag` — Use this to specify a tag to select which published release of the docker credential helper, as listed on to install. If no value is specified, the latest release will be installed. Note: Pre or alpha releases cannot be specified.

### Docker · Install docker tools

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/install_docker_tools.yml)

#### Install docker tools

Install commonly used Docker tools (Docker, `docker-compose`, `dockerize`). Requirements: curl, grep, jq, sha256sum, tar

`install_docker` — Install the Docker CLI? Supports stable versions `v17.06.0-ce` and newer, on all platforms (Linux, macOS). Requirements: curl, grep, jq, tar

`docker_version` — Version of Docker to install, defaults to the latest stable release. If specifying a version other than latest, provide a full release tag, as listed at e.g., `v18.09.4`.

`docker_install_dir` — Directory in which to install Docker binaries

`install_docker_compose` — Install the `docker-compose` CLI? Supports stable versions. Requirements: curl, Docker, grep, jq, sha256sum

`docker_compose_version` — Version of `docker-compose` to install, defaults to the latest stable release. If specifying a version other than latest, provide a full release tag, as listed at or e.g., `1.23.1`.

`docker_compose_install_dir` — Directory in which to install `docker-compose`

`install_dockerize` — Install `dockerize`? Supports versions `v.0.4.0` and later. Requirements: curl, Docker

`dockerize_version` — Version of `dockerize` to install, defaults to the latest release. If specifying a version other than latest, provide a full release tag, as listed at e.g., `v0.5.0`. Supports versions `v.0.4.0` and later.

`dockerize_install_dir` — Directory in which to install `dockerize`

`goss_version` — Version of Goss and `dgoss` to install, defaults to the latest stable release. If specifying a version other than latest, provide a full release tag, as listed at or e.g., `v0.3.7`.

`goss_install_dir` — Directory in which to install Goss and `dgoss`

`debug` — Extra output for orb developers

`goss_architecture` — Which Goss architecture to use. Supports `arm64` architecture from `v0.3.18` and newer.

### Docker · Install dockerize

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/install_dockerize.yml)

#### Install dockerize

Install `dockerize`. Supports versions `v.0.4.0` and later. Requirements: curl, Docker

`version` — Version of `dockerize` to install, defaults to the latest release. If specifying a version other than latest, provide a full release tag, as listed at e.g., `v0.5.0`. Supports versions `v.0.4.0` and later.

`install_dir` — Directory in which to install `dockerize`

## Docker · Install goss / Docker · Hadolint

### Docker · Install goss

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/install_goss.yml)

#### Install goss

`version` — Version of Goss and `dgoss` to install. `latest` currently installs `v0.4.9`, the last release that ships `goss-linux-` binaries. If specifying a version other than latest, provide a full release tag, as listed at or e.g., `v0.3.7`. Supports versions `v0.3.1` and newer.

`install_dir` — Directory in which to install Goss and `dgoss`

`architecture` — Which Goss architecture to use. Supports `arm64` architecture from `v0.3.18` and newer.

### Docker · Pull

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/pull.yml)

#### Pull

Pull one or more Docker images from a registry

`images` — Comma-separated list of images to pull

`ignore_docker_pull_error` — Ignores errors from docker pull command

### Docker · Push

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/push.yml)

#### Push

Push a Docker image to a registry

`image` — Name of image to push

`tag` — Comma-separated list of image tag, defaults to the value of $CIRCLE_SHA1

`digest_path` — The path to save the RepoDigest of the pushed image

### Docker · Update description

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/commands/update_description.yml)

#### Update description

Update a Docker image's description on Docker Hub

`readme` — Name of the file containing the image description to update, defaults to README.md

### Docker · Hadolint · Src

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/jobs/hadolint.yml)

#### Hadolint

`checkout` — Checkout as a first step? Default is true

`attach_workspace` — Boolean for whether or not to attach to an existing workspace, default is false

`workspace_root` — Workspace root path that is either an absolute path or a path relative to the working directory

`executor_class` — Resource class to use for the hadolint executor

## Docker · Publish / AWS · Default

### Docker · Publish

[Source · CircleCI-Public/docker-orb](https://github.com/CircleCI-Public/docker-orb/blob/master/src/jobs/publish.yml)

#### Publish

Build and optionally deploy a Docker image

`executor` — Executor to use for this job, defaults to this orb's `machine` executor

`use_remote_docker` — Setup a remote Docker engine for Docker commands? Only required if using a Docker-based executor

`remote_docker_version` — Pick remote Docker engine version. Available versions can be found at: Must be &gt;= 18.09 for BuildKit support.

`remote_docker_dlc` — Enable docker layer caching if using remote Docker engine. Defaults to false.

`treat_warnings_as_errors` — If linting Dockerfile, treat linting warnings as errors (would trigger an exist code and fail the CircleCI job)?

`tag` — Comma-separated list of image tags, defaults to the value of $CIRCLE_SHA1

`use_docker_credentials_store` — Configure Docker to use a credentials store. This option is only supported on Ubuntu/Debian platforms.

`after_checkout` — Optional steps to run after checking out the code

`before_build` — Optional steps to run before building the Docker image

`after_build` — Optional steps to run after building the Docker image

`deploy` — Push the image to a registry?

`update_description` — Update the image description on Docker Hub?

### AWS · Install

[Source · CircleCI-Public/aws-cli-orb](https://github.com/CircleCI-Public/aws-cli-orb/blob/master/src/commands/install.yml)

#### Install

Install the AWS CLI via Pip if not already installed.

`version` — Select a specific version of the AWS v2 CLI. By default the latest version will be used. This value is ignored on Alpine, and the default version on the repositories is installed.

`override_installed` — By default, if the AWS CLI is detected on the system, the install will be skipped. Enable this to override the installed version and install your specified version.

`disable_aws_pager` — Set to false to skip forceful disabling of all AWS CLI output paging.

`install_dir` — Specify the installation directory of AWS CLI. Defaults to /usr/local/aws-cli

`binary_dir` — The main aws program in the install directory is symbolically linked to the file aws in the specified path. Defaults to /usr/local/bin

`use_brew` — Set to true if you want to use the Homebrew CLI to install the awscli. Only compatible with the macOS executor. Defaults to false. When using brew, only the brew version is available.

`when` — Allows script to run on a specific condition of a workflow. The default is 'on_success', means the script will run only if all previous steps were successful 'on_fail' means the script will run if any previous step fails 'always' means it will run regardless of the success or failure of previous steps in the workflow

### AWS · Role arn setup

[Source · CircleCI-Public/aws-cli-orb](https://github.com/CircleCI-Public/aws-cli-orb/blob/master/src/commands/role_arn_setup.yml)

#### Role arn setup

Create a new profile with role arn and source profile

`profile_name` — Name of new profile associated with role arn.

`role_arn` — Role ARN that the profile should take.

`source_profile` — Source profile containing credentials to assume the role with role_arn.

### AWS · Setup

[Source · CircleCI-Public/aws-cli-orb](https://github.com/CircleCI-Public/aws-cli-orb/blob/master/src/commands/setup.yml)

#### Setup

Installs aws-cli and then configure and store AWS credentials in /.aws/credentials and /.aws/config. If role_session_name and role_arn are provided, it will attempt to use OIDC auth.

`version` — Select a specific version of the AWS v2 CLI. By default the latest version will be used.

`profile_name` — Profile name to be configured.

`aws_access_key_id` — AWS access key. By default this will be set to the $AWS_ACCESS_KEY_ID. If you don't have these variable in your context, update the value.

`aws_secret_access_key` — AWS secret key. By default this will be set to the $AWS_SECRET_ACCESS_KEY. If you don't have these variable in your context, update the value.

`configure_default_region` — Some AWS actions don't require a region; set this to false if you do not want to store a default region in /.aws/config Any AWS CLI command will default to this region if none is specified with the --region CLI parameter.

`configure_profile_region` — Boolean whether to configure the region for the custom (non-default) profile. The specified region will be used for AWS CLI commands executed under that specific profile using the --profile CLI parameter.

`role_arn` — The Amazon Resource Name (ARN) of the role that the caller is assuming. Role ARN must be configured for web identity.

`role_session_name` — An identifier for the assumed role session

`session_duration` — The duration of the session in seconds

`oidc_token_version` — OIDC token version used to assume role_arn. V3 adds the config source and config ref to the sub claim, so the role's trust policy can require that both the checked-out code and the pipeline config come from a protected branch. The role's trust policy must match the V3 sub format.

`set_aws_env_vars` — Write AWS keys generated from OIDC to a temporary file. Set to false if generating keys for multiple profiles. By default, the keys are written to $BASH_ENV.

`use_brew` — Set to true if you want to use brew to install the awscli. Only compatible with MacOs executor. Default to false. When using brew, only the brew version is available.

`disable_aws_install` — Set to true if you want to disable the AWS CLI install step. Default to false.

### AWS · Default

[Source · CircleCI-Public/aws-cli-orb](https://github.com/CircleCI-Public/aws-cli-orb/blob/master/src/executors/default.yml)

#### Default

A base Ubuntu Docker image built to run on CircleCI

## Gcp · Install / Kube · Get rollout status

### Gcp · Install

[Source · CircleCI-Public/gcp-cli-orb](https://github.com/CircleCI-Public/gcp-cli-orb/blob/master/src/commands/install.yml)

#### Install

Install the gcloud CLI. When installing within the Docker executor, the install will only occur if the CLI isn't already installed. If installing in a Linux machine image, it will remove the pre-installed version and instead install the version specified by this orb.

`components` — The list of gcloud components to install. Space separated. See for additional info.

`skip_installation` — Useful flag to use when the executor already contains a valid gcloud installation.

### Gcp · Setup

[Source · CircleCI-Public/gcp-cli-orb](https://github.com/CircleCI-Public/gcp-cli-orb/blob/master/src/commands/setup.yml)

#### Setup

Install and initialize the gcloud CLI. When installing within the Docker executor, the install will only occur if the CLI isn't already installed. If installing in a Linux machine image, it will remove the pre_installed version and instead install the version specified by this orb.

`skip_install` — Set to true, if want to install step

`gcloud_service_key` — Name of environment variable storing the full service key JSON file for the Google project.

`google_project_id` — Name of environment variable storing the Google project ID to set as default for the gcloud CLI.

`google_compute_zone` — Name of environment variable storing the Google compute zone to set as default for the gcloud CLI.

`google_compute_region` — Name of environment variable storing the Google compute region to set as default for the gcloud CLI.

`use_oidc` — Set to true to enable OIDC

`google_project_number` — Name of environment variable storing the Google project number used to configure OIDC.

`workload_identity_pool_id` — Environment variable containing OIDC configured workload identity pool is stored.

`workload_identity_pool_provider_id` — Environment variable containing OIDC configured workload identity pool provider ID is stored.

`service_account_email` — Environment variable containing OIDC service account email.

`gcp_cred_config_file_path` — Output location of OIDC credentials.

### Kube · Create or update resource

[Source · CircleCI-Public/kubernetes-orb](https://github.com/CircleCI-Public/kubernetes-orb/blob/master/src/commands/create_or_update_resource.yml)

#### Create or update resource

Create or update a kubernetes resource. Requirements: kubeconfig should be configured to connect to the cluster.

`resource_file_path` — Path to file used to create/update the resource.

`action_type` — Specify whether to use `kubectl create` or `kubectl apply` to create/update the resource.

`namespace` — The kubernetes namespace that should be used.

`get_rollout_status` — Get the status of the rollout. This can only be used for resource types that are valid for usage with `kubectl rollout` subcommands.

`resource_name` — Resource name in the format TYPE/NAME e.g. deployment/nginx-deployment This is required if get_rollout_status is set to true.

`watch_rollout_status` — Whether to watch the status of the latest rollout until it's done. Only effective if get_rollout_status is set to true.

`pinned_revision_to_watch` — Pin a specific revision to be watched and abort watching if it is rolled over by another revision. Only effective if get_rollout_status is set to true.

`watch_timeout` — The length of time to wait before ending the watch, zero means never. Any other values should contain corresponding time unit (e.g 1s, 2m, 3h). Only effective if get_rollout_status is set to true.

`dry_run` — Whether the kubectl command will be executed in dry_run mode. Must be "none", "server", or "client"

`kustomize` — Enable it to run the kubectl command with the option -k for kustomize.

`show_kubectl_command` — Whether to show the kubectl command used.

`server_side_apply` — Whether to run apply in the server instead of the client. Only effective if action_type is set to `apply`.

`envsubst` — Whether to run envsubst to substitute environment variables inside the deployment.yml finalizers.

### Kube · Delete resource

[Source · CircleCI-Public/kubernetes-orb](https://github.com/CircleCI-Public/kubernetes-orb/blob/master/src/commands/delete_resource.yml)

#### Delete resource

Delete kubernetes resource(s). Requirements: kubeconfig should be configured to connect to the cluster.

`resource_file_path` — Path to file used to describe the resource. Should not be set when the "resource_types" parameter is specified.

`resource_types` — Specify what is to be deleted in the form of resource types. This parameter is meant to be combined with either the "resource_names" or the "label_selector" parameter. e.g. use the value "pods,services" for "resource_types" and the value "name=myLabel" for "label_selector" to delete pods and services with the label name=myLabel. e.g. use the value "pods,services" for "resource_types" and the value "baz foo" for "resource_names" to delete pods and services the match the names "baz" and "foo". Should not be set when the "resource_file_path" parameter is specified.

`resource_names` — Specifies the names of resource(s) to be deleted. Effective only when the resource_types parameter is specified. Cannot be used together with the label_selector parameter.

`label_selector` — Use a label selector on the resource(s) to be deleted. Effective only when the resource_types parameter is specified. Cannot be used together with the resource_names parameter.

`all` — If true, deletes all resources including uninitialized ones, in the namespace of the specified resource types.

`cascade` — If true, cascades the deletion of the resources managed by this resource. (e.g. Pods created by a ReplicationController) Must be "background" or "foreground"

`grace_period` — Period of time in seconds given to the resource to terminate gracefully. A value of "-1" will be ignored.

`ignore_not_found` — If true, treats "resource not found" as a successful delete. (Note: unlike the kubectl command, this does not default to true when the "all" parameter value is set to true)

`now` — If true, resources are signaled for immediate shutdown.

`wait` — If true, wait for resources to be gone before returning. This waits for finalizers.

### Kube · Get rollout status

[Source · CircleCI-Public/kubernetes-orb](https://github.com/CircleCI-Public/kubernetes-orb/blob/master/src/commands/get_rollout_status.yml)

#### Get rollout status

Gets the rollout status of a resource. This command is only valid for resource types that are valid for usage with `kubectl rollout` subcommands. Requirements: kubeconfig should be configured to connect to the cluster.

`resource_name` — Resource name in the format TYPE/NAME e.g. deployment/nginx-deployment

`watch_rollout_status` — Whether to watch the status of the latest rollout until it's done.

`pinned_revision_to_watch` — Pin a specific revision to be watched and abort watching if it is rolled over by another revision.

`watch_timeout` — The length of time to wait before ending the watch, zero means never. Any other values should contain a corresponding time unit (e.g. 1s, 2m, 3h).

`resource_file_path` — Path to file used to get the status of the resource.

## Kube · Install / Helm · Install helm chart

### Kube · Install

[Source · CircleCI-Public/kubernetes-orb](https://github.com/CircleCI-Public/kubernetes-orb/blob/master/src/commands/install.yml)

#### Install

Installs kubectl and kops (latest releases, by default) Requirements: curl

`kubectl_version` — specify version using vX.Y.Z (e.g., v1.29.0) format.

`max_time` — This parameter will enable the curl command to not timeout for 600 seconds

### Kube · Install kubeconfig

[Source · CircleCI-Public/kubernetes-orb](https://github.com/CircleCI-Public/kubernetes-orb/blob/master/src/commands/install_kubeconfig.yml)

#### Install kubeconfig

Install kubeconfig file with the contents taken from the value of an environment variable, which should be base64-encoded.

`kubeconfig` — Environment variable containing base64-encoded kubeconfig data

### Kube · Update container image

[Source · CircleCI-Public/kubernetes-orb](https://github.com/CircleCI-Public/kubernetes-orb/blob/master/src/commands/update_container_image.yml)

#### Update container image

Updates existing container image(s) of resources on the cluster using the `kubectl set image` command. Requirements: kubeconfig should be configured to connect to the cluster.

`resource_file_path` — Path to file used to update the resource. Either resource_file_path or resource_name need to be specified.

`resource_name` — Resource name in the format TYPE/NAME e.g. deployment/nginx-deployment Either resource_file_path or resource_name need to be specified. This is required if get_rollout_status is set to true.

`watch_timeout` — The length of time to wait before ending the watch, zero means never. Any other values should contain a corresponding time unit (e.g. 1s, 2m, 3h). Only effective if get_rollout_status is set to true.

`dry_run` — Whether the kubectl command will be executed in dry_run mode.

### Helm · Delete helm release

[Source · CircleCI-Public/helm-orb](https://github.com/CircleCI-Public/helm-orb/blob/master/src/commands/delete_helm_release.yml)

#### Delete helm release

Deletes a helm release. Requirements: helm should be installed on the cluster and kubeconfig should be configured to connect to the cluster.

`release_name` — Specify the release to be deleted.

`purge` — Effective for helm 2 commands only (purging is the default in helm 3) Whether to remove the release from the store and make its name free for later use

`keep_history` — Effective for helm 3 commands only. Retains release history.

`timeout` — Specify a timeout value that will be passed as a --timeout argument to the helm command. For helm 3, the unit of the duration must be specified e.g. '300s'.

`tls` — Enable TLS for the request

`tls_ca_cert` — Path to TLS CA certificate file

`tls_cert` — Path to TLS certificate file

`tls_hostname` — The server name used to verify the hostname on the returned certificates from the server

`tls_key` — Path to TLS key file

`tls_verify` — Enable TLS for request and verify remote

`tiller_namespace` — Specify the namespace of Tiller

`helm_version` — the helm client version to install. e.g. v3.0.0.

`no_output_timeout` — Elapsed time that the helm command can run on CircleCI without output. The string is a decimal with unit suffix, such as “20m”, “1.25h”, “5s”

### Helm · Install helm chart

[Source · CircleCI-Public/helm-orb](https://github.com/CircleCI-Public/helm-orb/blob/master/src/commands/install_helm_chart.yml)

#### Install helm chart

Installs a helm chart. Requirements: helm should be installed on the cluster and kubeconfig should be configured to connect to the cluster.

`add_repo` — The url for the helm chart repository used as part of helm repo add command. Required when update_repositories is true.

`release_name` — Specify a name for the release.

`values_to_override` — Override values in a chart using the --set flag of the helm install command. Format: key1=val1,key2=val2

`create_namespace` — This parameter creates the kubernetes namespace if the one provided does not exist.

`wait` — Whether to wait for the installation or upgrade to be complete

`wait_for_jobs` — Whether to wait for all jobs associated with deployment to be complete before marking the release as successful.

`update_repositories` — Choose to update repositories by running helm repo update.

`debug` — Enable debug mode by adding --debug to helm command. Defaults to false.

## Helm · Install helm client / Orb · Continue

### Helm · Install helm client

[Source · CircleCI-Public/helm-orb](https://github.com/CircleCI-Public/helm-orb/blob/master/src/commands/install_helm_client.yml)

#### Install helm client

Install the helm client. Defaults to the latest version of Helm 3. You can specify a specific version e.g v3.0.0. Requirements: curl

`version` — the helm client version to install. e.g. v3.8.0

`retries` — The amount of retries when downloading the helm client, in case it fails.

### Helm · Install helm plugin

[Source · CircleCI-Public/helm-orb](https://github.com/CircleCI-Public/helm-orb/blob/master/src/commands/install_helm_plugin.yml)

#### Install helm plugin

Installs a helm plugin. Requirements: helm should be installed on the cluster

`plugin_version` — Version of the plugin to install. e.g. v4.6.5 If empty latest will be installed.

`install_helm_client` — Whether or not to install the helm client. Defaults to true.

`skip_verify` — Pass --verify=false to helm plugin install. Set to true only for plugin sources that do not provide GPG-signed provenance files. Helm 4 verifies plugins by default; prefer using gpg_key_url for plugins that support it.

`gpg_key_url` — URL of the GPG public key to import before installing the plugin. Use this for plugins that provide signed provenance files (e.g. set to for helm-secrets). Leave empty when skip_verify is true or when the keyring is already configured.

### Helm · Upgrade helm chart

[Source · CircleCI-Public/helm-orb](https://github.com/CircleCI-Public/helm-orb/blob/master/src/commands/upgrade_helm_chart.yml)

#### Upgrade helm chart

Upgrades an existing helm chart Requirements: helm should be installed on the cluster and kubeconfig should be configured to connect to the cluster.

`add_repo` — The url for the helm chart repository used as part of helm repo add command

`wait` — Whether to wait for the installation to be complete.

`timeout` — If timeout is reached, the release will be marked as FAILED.

`no_hooks` — This skips running hooks for the command

`devel` — Use development versions, too. Equivalent to version '&gt;0.0.0-0'. If --version is set, this is ignored.

`force` — Use development versions, too. Equivalent to version '&gt;0.0.0-0'. If --version is set, this is ignored.

`reset_values` — when upgrading, reset the values to the ones built into the chart

`reuse_values` — when upgrading, reuse the last release's values and merge in any overrides from the command line via --set and -f. If '--reset_values' is specified, this is ignored.

`values` — specify values in a YAML file or a URL

`version` — specify the exact chart version to use. If this is not specified, the latest version is used

`recreate_pods` — performs pods restart for the resource if applicable

`values_to_override` — Override values in a chart using the --set flag of the helm upgrade command. Format: key1=val1,key2=val2

`history_max` — limit the maximum number of revisions saved per release. Use 0 for no limit (default 10)

`atomic` — if set, upgrade process rolls back changes made in case of failed upgrade. The --wait flag will be set automatically if --atomic is used

### Orb · Python

[Source · CircleCI-Public/orb-tools-orb](https://github.com/CircleCI-Public/orb-tools-orb/blob/master/src/executors/python.yml)

#### Python

An Ubuntu based image built by CircleCI with CI/CD in mind. This image contains basic tools and the Python runtime.

### Orb · Continue

[Source · CircleCI-Public/orb-tools-orb](https://github.com/CircleCI-Public/orb-tools-orb/blob/master/src/jobs/continue.yml)

#### Continue

Continue the pipeline for testing. This job will inject your orb source code into the provided config file prior to continuing the pipeline. With the orb injected, it will be possible to test your orbs features as if it were published.

`pipeline_number` — The CircleCI pipeline number. Required to be passed in as a parameter for compatibility.

`vcs_type` — The VCS type. Required to be passed in as a parameter for compatibility. Should be configured automatically by the Orb Development Kit.

`config_path` — Path to the next config file to execute. By default, this will execute the "test_deploy" workflow.

`orb_dir` — Directory containing packed orb source. Path must be absolute or relative to the working directory. Should match the "orb_dir" of the "pack" job.

`orb_file_name` — The orb output file name. The orb will be named this value in the output directory. Path must be absolute or relative to the working directory.

`orb_name` — The reference name of the orb to be injected in the config, no namespace or version number. e.g. "orb-tools"

`inject_orb` — If true, the orb will be injected into the provided config file.

`circleci_api_host` — Host URL of CircleCI API. If you are using CircleCI server, this value should be set.

`circleci_app_host` — Host URL of CircleCI Web UI. If you are using CircleCI server, this value should be set.

`attach_workspace` — By default, the workspace will be attached to the job at the orb_dir path. If you are implementing a custom workflow, you may want to disable this behavior.

`checkout` — If you do not wish to checkout the source code, you may disable this behavior. Replace the checkout and add your own command or steps via the 'pre-steps' parameter in your workflow.

`executor` — The executor to use for this job. By default, this will use the "default" executor provided by this orb.

`circleci_ip_ranges` — Enables jobs to go through a set of well-defined IP address ranges.

## Orb · Lint / Orb · Review

### Orb · Lint

[Source · CircleCI-Public/orb-tools-orb](https://github.com/CircleCI-Public/orb-tools-orb/blob/master/src/jobs/lint.yml)

#### Lint

Lint all YAML files in the project. A ".yamllint" file will be generated for you automatically by the Orb Development Kit.

`source_dir` — Path to the orb source. Path must be absolute or relative to the working directory.

`executor` — The executor to use for this job. By default, this will use the "python" executor provided by this orb.

`pip_break` — Put --break-system-packages flag on pip install

### Orb · Pack

[Source · CircleCI-Public/orb-tools-orb](https://github.com/CircleCI-Public/orb-tools-orb/blob/master/src/jobs/pack.yml)

#### Pack

Packs the orb source into a single YAML file and validates for orb config errors. For CircleCI server servers, please ensure you set the `circleci-api-host` job parameter and CIRCLE_TOKEN environment variable.

`orb_dir` — The orb output directory. The orb will be named "orb.yml" by default in this directory and persisted to the workspace. Path must be absolute or relative to the working directory.

`circleci_api_host` — Host URL of CircleCI API. If you are using self_hosted CircleCI, this value should be set.

`persist_to_workspace` — By default, the orb_dir will be persisted to a workspace so that it may be used by the "continue" job. If you are implementing a custom workflow, you may want to disable this behavior.

`org_id` — The organization ID. Only necessary if your orb depends on private orbs in the same namespace. You can use "orb_slug" instead if you prefer.

`org_slug` — The organization slug (e.g., gh/MyOrg). Only necessary if your orb depends on private orbs in the same namespace. You can use "org_id" instead if you prefer.

### Orb · Publish

[Source · CircleCI-Public/orb-tools-orb](https://github.com/CircleCI-Public/orb-tools-orb/blob/master/src/jobs/publish.yml)

#### Publish

Publish a new version of your orb. This job will produce a development version of an orb by default or will produce a new production version if the $CIRCLE_TAG environment variable is set, and the "pub_type" parameter is set to "production".

`orb_name` — The version-less orb slug, e.g. "circleci/orb-tools"

`orb_dir` — Directory containing packed orb source. Path must be absolute or relative to the working directory. Should match the "output_dir" of the "pack" job.

`orb_file_name` — The orb output file name. The orb will be named this value in the output directory. Should match the "orb_file_name" of the "pack" job.

`tag_pattern` — A Regular Expression to compare against `$CIRCLE_TAG` when publishing a production version of an orb. Your tag must include a full semantic version number, which will be used to automatically version the published orb. Ensure you CircleCI config is also properly configured to trigger for this tag pattern. It is recommended to prefix or suffix around this pattern: '[0-9]+.[0-9]+.[0-9]+'.

`dev_tags` — A comma separated list of development version tags to create. These tags are created by default, unless a production version is being published.

`circleci_token` — Enter the name of the environment variable containing your CircleCI API Token. This token must have production publishing scope (organization owner). Never directly enter the value of any secret tokens in your config.

`github_token` — For GitHub users with "enable_pr_comment" enabled, the GitHub API token must be set. Use this parameter in the event you need to set a custom environment variable name other than the default.

`enable_pr_comment` — If true, a comment will be added to the PR when the orb is published for both development and production orbs. For GitHub users, a $GITHUB_TOKEN environment variable must be set.

`pr_comment_graphql_url` — The url used for GitHub graphql queries when adding comments to pull requests.

`pub_type` — Select the publishing type. Available options are "dev" and "production". If "production" is selected, the orb will be published to the orb registry only if the $CIRCLE_TAG environment variable is set. Publishing will be skipped otherwise. If "dev" is selected, two tags will be created: "dev:alpha" and "dev:".

`attach_workspace` — If you do not wish to attach the workspace, you may disable this behavior and add your own command or steps via the 'pre-steps' parameter in your workflow. This will attempt to attach the workspace at the path specified by the "orb_dir" parameter. It is expected that the workspace will contain 'orb_source.tar.gz' which should contain one or more orb source files. The tar file will be extracted to the "orb_dir" path.

`release_environment` — Enables tracking of the orb release in a defined CircleCI Release's environment. Passing in no environment name will disable tracking.

### Orb · Review

[Source · CircleCI-Public/orb-tools-orb](https://github.com/CircleCI-Public/orb-tools-orb/blob/master/src/jobs/review.yml)

#### Review

Automatically reviews your orb for best practices and produces JUnit test reports which are natively displayed in the CircleCI UI. The "Review" job checks against a suite of "RC" review checks, and if an opportunity for improvement is found, a suggestion with links to the relevant documentation is made.

`exclude` — A comma separated list of "RC" review check codes to explicitly ignore. Each review check has an associated "RC" code that can be identified to skip in future tests. If a review check fails, the "RC" code will be included in the output. Example: "RC001,RC002"

`orb_name` — The reference name of the orb to be injected in the config, no namespace or version number. e.g. "orb-tools". This is required for RC011. RC011 will be skipped if this is not set.

`max_command_length` — The maximum length of a command (RC009). This is used to check for commands that are too long. Commands longer than this will fail the review.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- CircleCI-Public/node-orb contributors — MIT
- CircleCI-Public/python-orb contributors — MIT
- CircleCI-Public/docker-orb contributors — MIT
- CircleCI-Public/aws-cli-orb contributors — MIT
- CircleCI-Public/gcp-cli-orb contributors — MIT
- CircleCI-Public/kubernetes-orb contributors — MIT
- CircleCI-Public/helm-orb contributors — MIT
- CircleCI-Public/orb-tools-orb contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
