# Jenkins Cheat Sheet

Build a declarative pipeline with parameters, stage checks and archived outputs.

## Jenkins commands

Use the CLI JAR from your own controller with a compatible Java runtime. Set JENKINS_URL to its HTTPS base URL. Provision a private file named .jenkins-cli in your home directory containing username:API_TOKEN on one line. Never commit that file. Define j in the same Bash session before using the shortcuts.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://www.jenkins.io/doc/book/managing/cli/) · 31 commands

### Connect and verify

**Check** · Confirm the Java runtime.

```bash
java -version
```

**Change** · Download the matching CLI from your trusted controller.

```bash
curl -fsS "$JENKINS_URL/jnlpJars/jenkins-cli.jar" -o jenkins-cli.jar
```

**Change** · Restrict an existing credential file to its owner.

```bash
chmod 600 "$HOME/.jenkins-cli"
```

**Change** · Define the authenticated client shortcut for this terminal.

```bash
j() { java -jar jenkins-cli.jar -s "$JENKINS_URL" -auth @"$HOME/.jenkins-cli" "$@"; }
```

**Check** · Verify the effective account.

```bash
j who-am-i
```

**Check** · Check the controller version.

```bash
j version
```

**Check** · List commands available to this account and plugin set.

```bash
j help
```

**Check** · Confirm supported build options.

```bash
j help build
```

**Check** · Discover top-level jobs.

```bash
j list-jobs
```

**Check** · List jobs in the team folder or view.

```bash
j list-jobs team
```

### Pipeline and logs

**Check** · Validate a declarative pipeline with the relevant plugin.

```bash
j declarative-linter < Jenkinsfile
```

**Check** · Inspect job XML privately. It can contain sensitive values.

```bash
j get-job team/web
```

**Change** · Capture a restricted backup before a job edit.

```bash
j get-job team/web > web-backup.xml
```

**Change** · Queue the selected job.

```bash
j build team/web
```

**Change** · Pass a declared parameter, wait and stream output.

```bash
j build team/web -p ENV=staging -s -v
```

**Change** · Return after the queued job starts.

```bash
j build team/web -w
```

**Check** · Read the latest console output.

```bash
j console team/web
```

**Check** · Review the final eighty lines of a chosen build.

```bash
j console team/web 42 -n 80
```

**Check** · Follow a running build until completion.

```bash
j console team/web 42 -f
```

**Change** · Attach a release note to a completed build.

```bash
j set-build-description team/web 42 "Staging verified"
```

**Change** · Duplicate configuration. Check copied triggers immediately.

```bash
j copy-job team/web team/web-lab
```

**Change** · Prevent new builds during maintenance.

```bash
j disable-job team/web-lab
```

**Change** · Replace the lab job configuration with reviewed XML.

```bash
j update-job team/web-lab < reviewed.xml
```

**Change** · Restore scheduling for the lab job.

```bash
j enable-job team/web-lab
```

### Controller maintenance

**Check** · Inventory installed plugins and versions.

```bash
j list-plugins
```

**Check** · Review an agent definition privately.

```bash
j get-node agent-1
```

**Change** · Prevent scheduling on the specified worker.

```bash
j offline-node agent-1 -m "Scheduled patch"
```

**Change** · Return a healthy worker to service.

```bash
j online-node agent-1
```

**Change** · Pause new scheduling across the controller during an approved window.

```bash
j quiet-down
```

**Change** · Resume normal scheduling.

```bash
j cancel-quiet-down
```

**Change** · Request a controller restart after running work finishes. Confirm recovery access first.

```bash
j safe-restart
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `agent` | Select execution node |
| `parameters` | Inputs supplied at build time |
| `stage` | Named pipeline phase |
| `post` | Actions after execution |

## Before you start

A Jenkins Pipeline job from source control with a disposable Linux agent labeled linux. Use the root Jenkinsfile and a workspace without an existing dist directory.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `Jenkinsfile`

```groovy
pipeline {
  agent { label 'linux' }
  parameters {
    choice(name: 'CHANNEL', choices: ['preview', 'stable'])
  }
  stages {
    stage('Build') {
      steps {
        sh 'mkdir -p dist && echo "$CHANNEL" > dist/channel.txt'
      }
    }
    stage('Verify') {
      steps {
        sh 'grep -Fx "$CHANNEL" dist/channel.txt'
      }
    }
  }
  post {
    success {
      archiveArtifacts artifacts: 'dist/channel.txt', fingerprint: true
    }
  }
}
```

## Rehearse the shell steps

```bash
export CHANNEL=preview
mkdir -p dist
echo "$CHANNEL" > dist/channel.txt
grep -Fx "$CHANNEL" dist/channel.txt
```

The verification prints preview. Single-quoted Groovy strings let the shell expand the variable on the agent.

## Compare two downloaded builds

```bash
cat preview/dist/channel.txt
cat stable/dist/channel.txt
diff -u preview/dist/channel.txt stable/dist/channel.txt
```

Run with each parameter and save the two artifact trees under preview and stable. The diff should show one changed line. Fingerprinting records the file identity across builds.

## Troubleshooting

**Waiting for executor** — Verify that an online node matches the linux label.

**Missing archive** — The success block is skipped after a failed stage. Inspect Verify and confirm the workspace-relative path.

## Further reading

[Jenkins documentation](https://www.jenkins.io/doc/book/pipeline/syntax/)


## Practice lab

### A failure leaves no diagnostic report

Make a disposable pipeline fail one test intentionally. Collect the report in a post condition that still runs after failure. Check workspace-relative paths and distinguish test results from application artifacts that should be archived only after success.

## Jenkins reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Docker

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/docker.adoc)

= Using Docker with Pipeline

Many organizations use Docker to unify their build and test environments across machines, and to provide an efficient mechanism for deploying applications. Pipeline can interact with Docker from within a `Jenkinsfile` when the Pipeline plugin and the Docker Pipeline plugin are installed.

While this page covers the basics of utilizing Docker from within a `Jenkinsfile`, it will not cover the fundamentals of Docker, which you can refer to in the Docker Getting Started Guide.

### Customizing the execution environment

Pipeline is designed to easily use Docker images as the execution environment for a single Stage or the entire Pipeline. Meaning that a user can define the tools required for their Pipeline, without having to manually configure agents. Any tool that can be packaged in a Docker container can be used with ease, by making only minor edits to a `Jenkinsfile`.

### Additional arguments

Additional arguments, such as the `registryUrl`, are described in the agent parameters syntax documentation.

### Workspace synchronization

If it is important to keep the workspace synchronized with other stages, use `reuseNode true`. Otherwise, a dockerized stage can be run on the same agent or any other agent, but in a temporary workspace.

Creates a new empty workspace.

Clones pipeline code into it.

Mounts this new workspace into the container.

If you have multiple Jenkins agents, your containerized stage can be started on any of them.

When `reuseNode` is set to `true`, no new workspace will be created, and the current workspace from the current agent will be mounted into the container. After this, the container will be started on the same node, so all of the data will be synchronized.

### Caching data for containers

Many build tools will download external dependencies and cache them locally for future re-use. Since containers are initially created with "clean" file systems, this can result in slower Pipelines, as they may not take advantage of on-disk caches between subsequent Pipeline runs.

Pipeline supports adding custom arguments that are passed to Docker, allowing users to specify custom Docker Volumes to mount, which can be used for caching data on the agent between Pipeline runs. The following example will cache `/.m2` between Pipeline runs utilizing the `maven` container, avoiding the need to re-download dependencies for subsequent Pipeline runs.

### Using a Dockerfile

For projects requiring a more customized execution environment, Pipeline also supports building and running a container from a `Dockerfile` in the source repository. In contrast to the of using an "off-the-shelf" container, using the `agent { dockerfile true }` syntax builds a new image from a `Dockerfile`, rather than pulling one from Docker Hub.

The `agent { dockerfile true }` syntax supports a number of other options, which are described in more detail in the Pipeline Syntax section.

.Using a Dockerfile with Jenkins Pipeline video::Pi2kJ2RJS50[youtube, width=852, height=480]

### Specifying a Docker Label

By default, Pipeline assumes that _any_ configured agent is capable of running Docker-based Pipelines. For Jenkins environments that have macOS, Windows, or other agents that are unable to run the Docker daemon, this default setting may be problematic. Pipeline provides a global option on the *Manage Jenkins* page and on the Folder level, for specifying which agents (by Label) to use for running Docker-based Pipelines. To enable this option for Docker labels, the plugin:docker-workflow[*Docker Pipeline*] plugin must be installed.

### Path setup for mac OS users

.Contents of homebrew.mxcl.jenkins-lts.plist

```xml
<key>EnvironmentVariables</key>
<dict>
<key>PATH</key>
<string><!-- insert revised path here --></string>
</dict>
```

`/Users/XXX/Library/Group\ Containers/group.com.docker/Applications/Docker.app/Contents/Resources/bin` (where `XXX` is replaced by your user name)

Now, restart jenkins using `brew services restart jenkins-lts`.

Using Docker in Pipeline is an effective way to run a service on which the build, or a set of tests, may rely. Similar to the sidecar pattern, Docker Pipeline can run one container "in the background", while performing work in another. Utilizing this sidecar approach, a Pipeline can have a "clean" container provisioned for each Pipeline run.

This example can be taken further, utilizing two containers simultaneously. One "sidecar" running MySQL, and another providing the by using the Docker container links.

The `id` property can also be useful for inspecting logs from a running Docker container before the Pipeline exits:

```groovy
sh "docker logs ${c.id}"
```

### Building containers

In order to create a Docker image, the plugin:docker-workflow[Docker Pipeline] plugin also provides a `build()` method for creating a new image from a `Dockerfile` in the repository during a Pipeline run.

One major benefit of using the syntax `docker.build("my-image-name")` is that a Scripted Pipeline can use the return value for subsequent Docker Pipeline calls, for example:

```groovy
node {
    checkout scm

    def customImage = docker.build("my-image:${env.BUILD_ID}")

    customImage.inside {
        sh 'make test'
    }
}
```

The return value can also be used to publish the Docker image to Docker Hub or a, via the `push()` method, for example:

```groovy
node {
    checkout scm
    def customImage = docker.build("my-image:${env.BUILD_ID}")
    customImage.push()
}
```

One common usage of image "tags" is to specify a `latest` tag for the most recently validated version of a Docker image. The `push()` method accepts an optional `tag` parameter, allowing the Pipeline to push the `customImage` with different tags, for example:

```groovy
node {
    checkout scm
    def customImage = docker.build("my-image:${env.BUILD_ID}")
    customImage.push()

    customImage.push('latest')
}
```

The `build()` method builds the `Dockerfile` in the current directory by default. This can be overridden by providing a directory path containing a `Dockerfile` as the second argument of the `build()` method, for example:

```groovy
node {
    checkout scm
    def testImage = docker.build("test-image", "./dockerfiles/test") // <1>

    testImage.inside {
        sh 'make test'
    }
}
```

It is possible to pass other arguments to `docker build` by adding them to the second argument of the `build()` method. When passing arguments this way, the last value in the string must be the path to the docker file, and should end with the folder to use as the build context.

This example overrides the default `Dockerfile` by passing the `-f` flag:

```groovy
node {
    checkout scm
    def dockerfile = 'Dockerfile.test'
    def customImage = docker.build("my-image:${env.BUILD_ID}",
                                   "-f ${dockerfile} ./dockerfiles") // <1>
}
```

### Using a remote Docker server

By default, the plugin:docker-workflow[Docker Pipeline] plugin will communicate with a local Docker daemon, typically accessed through `/var/run/docker.sock`.

To select a non-default Docker server, such as with Docker Swarm, use the `withServer()` method.

You can pass a URI, and optionally the Credentials ID of a *Docker Server Certificate Authentication* pre-configured in Jenkins, to the method with:

```groovy
node {
    checkout scm

    docker.withServer('tcp://swarm.example.com:2376', 'swarm-certs') {
        docker.image('mysql:8-oracle').withRun('-p 3306:3306') {
            /* do things */
        }
    }
}
```

`inside()` and `build()` will not work properly with a Docker Swarm server out of the box.

For `inside()` to work, the Docker server and the Jenkins agent must use the same filesystem, so that the workspace can be mounted.

## Syntax

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/syntax.adoc)

This section builds on the information introduced in Getting started with Pipeline and should be treated solely as a reference.

As of version 2.5 of the Pipeline plugin, Pipeline supports two discrete - Declarative and Scripted. For the pros and cons of each, refer to the.

As discussed at the start of this chapter, the most fundamental part of a Pipeline is the. Basically, steps tell Jenkins _what_ to do and serve as the basic building block for both Declarative and Scripted Pipeline syntax.

For an overview of available steps, please refer to the Pipeline Steps reference which contains a comprehensive list of steps built into Pipeline as well as steps provided by plugins.

### Declarative Pipeline

Declarative Pipeline presents a more simplified and opinionated syntax on top of the Pipeline sub-systems. In order to use them, install the plugin:pipeline-model-definition[Pipeline: Declarative Plugin].

All valid Declarative Pipelines must be enclosed within a `pipeline` block, for example:

```groovy
pipeline {
    /* insert Declarative Pipeline here */
}
```

No semicolons as statement separators. Each statement has to be on its own line.

Blocks must only consist of,,, or assignment statements.

A property reference statement is treated as a no-argument method invocation. So, for example, `input` is treated as `input()`.

You can use the Declarative Directive Generator to help you get started with configuring the directives and sections in your Declarative Pipeline.

### Sections

Sections in Declarative Pipeline typically contain one or more or.

### agent

The `agent` section specifies where the entire Pipeline, or a specific stage, will execute in the Jenkins environment depending on where the `agent` section is placed. The section must be defined at the top-level inside the `pipeline` block, but stage-level usage is optional.

### Differences between top level agents and stage level agents

There are some nuances when adding an agent to the top level or a stage level when the `options` directive is applied. Check the section options for more information.

In `agents` declared at the top level of a Pipeline, an agent is allocated and then the `timeout` option is applied. The time to allocate the agent *is not included* in the limit set by the `timeout` option.

```groovy
pipeline {
    agent any
    options {
        // Timeout counter starts AFTER agent is allocated
        timeout(time: 1, unit: 'SECONDS')
    }
    stages {
        stage('Example') {
            steps {
                echo 'Hello World'
            }
        }
    }
}
```

In `agents` declared within a stage, the options are invoked *before* allocating the `agent` and *before* checking any `when` conditions. In this case, when using `timeout`, it is applied *before* the `agent` is allocated. The time to allocate the agent *is included* in the limit set by the `timeout` option.

```groovy
pipeline {
    agent none
    stages {
        stage('Example') {
            agent any
            options {
                // Timeout counter starts BEFORE agent is allocated
                timeout(time: 1, unit: 'SECONDS')
            }
            steps {
                echo 'Hello World'
            }
        }
    }
}
```

This timeout will include the agent provisioning time. Because the timeout includes the agent provisioning time, the Pipeline may fail in cases where agent allocation is delayed.

### Parameters

In order to support the wide variety of use-cases Pipeline authors may have, the `agent` section supports a few different types of parameters. These parameters can be applied at the top-level of the `pipeline` block, or within each `stage` directive.

any:: Execute the Pipeline, or stage, on any available agent. For example: `agent any`

none:: When applied at the top-level of the `pipeline` block no global agent will be allocated for the entire Pipeline run and each `stage` section will need to contain its own `agent` section. For example: `agent none`

docker:: Execute the Pipeline, or stage, with the given container which will be dynamically provisioned on a pre-configured to accept Docker-based Pipelines, or on a node matching the optionally defined `label` parameter. `docker` also optionally accepts an `args` parameter which may contain arguments to pass directly to a `docker run` invocation, and an `alwaysPull` option, which will force a `docker pull` even if the image name is already present. For example: `agent { docker 'maven:3.9.3-eclipse-temurin-17' }` or +

```groovy
agent {
    docker {
        image 'maven:3.9.3-eclipse-temurin-17'
        label 'my-defined-label'
        args  '-v /tmp:/tmp'
    }
}
```

`docker` also optionally accepts a `registryUrl` and `registryCredentialsId` parameters which will help to specify the Docker Registry to use and its credentials. The parameter `registryCredentialsId` could be used alone for private repositories within the docker hub. For example: +

```groovy
agent {
    docker {
        image 'myregistry.com/node'
        label 'my-defined-label'
        registryUrl 'https://myregistry.com/'
        registryCredentialsId 'myPredefinedCredentialsInJenkins'
    }
}
```

`dockerfile` also optionally accepts a `registryUrl` and `registryCredentialsId` parameters which will help to specify the Docker Registry to use and its credentials. For example: +

```groovy
agent {
    dockerfile {
        filename 'Dockerfile.build'
        dir 'build'
        label 'my-defined-label'
        registryUrl 'https://myregistry.com/'
        registryCredentialsId 'myPredefinedCredentialsInJenkins'
    }
}
```

You will need to create a secret `aws-secret` for Kaniko to be able to authenticate with ECR. This secret should contain the contents of `/.aws/credentials`. The other volume is a ConfigMap which should contain the endpoint of your ECR registry. For example: +

```json
{
      "credHelpers": {
        "<your-aws-account-id>.dkr.ecr.eu-central-1.amazonaws.com": "ecr-login"
      }
}
```

### Common Options

These are a few options that can be applied to two or more `agent` implementations. They are not required unless explicitly stated.

label:: A string. The label or label condition on which to run the Pipeline or individual `stage`. + This option is valid for `node`, `docker`, and `dockerfile`, and is required for `node`.

customWorkspace:: A string. Run the Pipeline or individual `stage` this `agent` is applied to within this custom workspace, rather than the default. It can be either a relative path, in which case the custom workspace will be under the workspace root on the node, or an absolute path. For example: +

```groovy
agent {
    node {
        label 'my-defined-label'
        customWorkspace '/some/other/path'
    }
}
```

This option is valid for `node`, `docker`, and `dockerfile`.

reuseNode:: A boolean, false by default. If true, run the container on the node specified at the top-level of the Pipeline, in the same workspace, rather than on a new node entirely. + This option is valid for `docker` and `dockerfile`, and only has an effect when used on an `agent` for an individual `stage`.

args:: A string. Runtime arguments to pass to `docker run`. + This option is valid for `docker` and `dockerfile`.

.Docker Agent, Declarative Pipeline

### post

The `post` section defines one or more additional that are run upon the completion of a Pipeline's or stage's run (depending on the location of the `post` section within the Pipeline). `post` can support any of the following blocks: `always`, `changed`, `fixed`, `regression`, `aborted`, `failure`, `success`, `unstable`, `unsuccessful`, and `cleanup`. These condition blocks allow the execution of steps inside each condition depending on the completion status of the Pipeline or stage. The condition blocks are executed in the order shown below.

### Conditions

`always`:: Run the steps in the `post` section regardless of the completion status of the Pipeline's or stage's run. `changed`:: Only run the steps in `post` if the current Pipeline's run has a different completion status from its previous run. `fixed`:: Only run the steps in `post` if the current Pipeline's run is successful and the previous run failed or was unstable. `regression`:: Only run the steps in `post` if the current Pipeline's or status is failure, unstable, or aborted and the previous run was successful. `aborted`:: Only run the steps in `post` if the current Pipeline's run has an "aborted" status, usually due to the Pipeline being manually aborted. This is typically denoted by gray in the web UI. `failure`:: Only run the steps in `post` if the current Pipeline's or stage's run has a "failed" status, typically denoted by red in the web UI. `success`:: Only run the steps in `post` if the current Pipeline's or stage's run has a "success" status, typically denoted by blue or green in the web UI. `unstable`:: Only run the steps in `post` if the current Pipeline's run has an "unstable" status, usually caused by test failures, code violations, etc. This is typically denoted by yellow in the web UI. `unsuccessful`:: Only run the steps in `post` if the current Pipeline's or stage's run has not a "success" status. This is typically denoted in the web UI depending on the status previously mentioned (for stages this may fire if the build itself is unstable). `cleanup`:: Run the steps in this `post` condition after every other `post` condition has been evaluated, regardless of the Pipeline or stage's status.

## Development

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/development.adoc)

Jenkins Pipeline includes and the which are key resources when developing Pipelines. They provide detailed help and information that is customized to the currently installed version of Jenkins and related plugins. In this section, we'll discuss other tools and resources that may help with development of Jenkins Pipelines.

### Command-line Pipeline Linter

Jenkins can validate, or "lint", a Declarative Pipeline from the command line before actually running it. This can be done using a Jenkins CLI command or by making an HTTP POST request with appropriate parameters. We recommended using the to run the linter. See the for details on how to properly configure Jenkins for secure command-line access.

.Linting via the CLI with SSH

```bash
# ssh (Jenkins CLI)
# JENKINS_PORT=[sshd port on controller]
# JENKINS_HOST=[Jenkins controller hostname]
ssh -p $JENKINS_PORT $JENKINS_HOST declarative-linter < Jenkinsfile
```

.Linting via HTTP POST using `curl`

```bash
# curl (REST API)
# These instructions assume that the security realm of Jenkins is something other than "None" and you have an account.
# JENKINS_URL=[root URL of Jenkins controller]
# JENKINS_AUTH=[your Jenkins username and an API token in the following format: your_username:api_token]
curl -X POST --user "$JENKINS_AUTH" -F "jenkinsfile=<Jenkinsfile" "$JENKINS_URL/pipeline-model-converter/validate"
```

### Examples

Below are two examples of the Pipeline Linter in action. This first example shows the output of the linter when it is passed an invalid `Jenkinsfile`, one that is missing part of the `agent` declaration.

.Linter output for invalid Jenkinsfile

In this second example, the `Jenkinsfile` has been updated to include the missing `any` on `agent`. The linter now reports that the Pipeline is valid.

.Linter output for valid Jenkinsfile

```bash
ssh -p 8675 localhost declarative-linter < ./Jenkinsfile
Jenkinsfile successfully validated.
```

### Pipeline Graph View

The Pipeline Graph View plugin provides a modern, detailed structural view of all the stages, parallel branches, and steps in a Pipeline. It is an invaluable visualization tool during development to ensure that your Pipeline's structure is correct and to monitor its execution step-by-step.

Typically a Pipeline will be defined inside of the classic Jenkins web UI, or by committing to a `Jenkinsfile` in source control. Unfortunately, neither approach is ideal for rapid iteration, or prototyping, of a Pipeline. The "Replay" feature allows for quick modifications and execution of an existing Pipeline without changing the Pipeline configuration or creating a new commit.

### Usage

Once you are satisfied with the changes, you can use Replay to view them again, copy them back to your Pipeline job or `Jenkinsfile`, and then commit them using your usual engineering processes.

### Features

Can be called multiple times on the same run* - allows for easy parallel testing of different changes.

Can also be called on Pipeline runs that are still in-progress* - As long as a Pipeline contained syntactically correct Groovy and was able to start, it can be Replayed.

Referenced Shared Library code is also modifiable* - If a Pipeline run references a, the code from the shared library will also be shown and modifiable as part of the Replay page.

Access Control via dedicated "Run / Replay" permission* - implied by "Job / Configure". If Pipeline is not configurable (e.g. Branch Pipeline of a Multibranch) or "Job / Configure" is not granted, users still can experiment with Pipeline Definition via Replay

Can be used for Re-run* - users lacking "Run / Replay" but who are granted "Job / Build" can still use Replay to run a build again with the same definition. *Note*: The label switches to "Rebuild" in that case.

### Limitations

Pipeline runs with syntax errors cannot be replayed* - meaning their code cannot be viewed and any changes made in them cannot be retrieved. When using Replay for more significant modifications, save your changes to a file or editor outside of Jenkins before running them. See JENKINS-37589

Replayed Pipeline behavior may differ from runs started by other methods* - For Pipelines that are not part of a Multi-branch Pipeline, the commit information may differ for the original run and the Replayed run. See JENKINS-36453

### Eclipse Jenkins Editor

Validate pipeline scripts by. Failures are shown as eclipse markers

An Outline with dedicated icons (for declarative Jenkins pipelines )

The Jenkins Editor Plugin is a third-party tool that is not supported by the Jenkins Project.

### VisualStudio Code Jenkins Pipeline Linter Connector

The `Jenkins Pipeline Linter Connector` extension for VisualStudio Code takes the file that you have currently opened, pushes it to your Jenkins Server and displays the validation result in VS Code.

The extension adds four settings entries to VS Code which select the Jenkins server you want to use for validation.

`jenkins.pipeline.linter.connector.url` is the endpoint at which your Jenkins Server expects the POST request, containing your Jenkinsfile which you want to validate. Typically this points to __

`jenkins.pipeline.linter.connector.user` allows you to specify your Jenkins username.

`jenkins.pipeline.linter.connector.pass` allows you to specify your Jenkins password.

`jenkins.pipeline.linter.connector.crumbUrl` has to be specified if your Jenkins Server has CRSF protection enabled. Typically this points to __

### Neovim nvim-jenkinsfile-linter plugin

The nvim-jenkinsfile-linter Neovim plugin allows you to validate a Jenkinsfile by using the Pipeline Linter API of your Jenkins controller and report any existing diagnostics in your editor.

### Atom linter-jenkins package

The linter-jenkins Atom package allows you to validate a Jenkins file by using the Pipeline Linter API of a running Jenkins. You can install it directly from the Atom package manager. It needs also to install Jenkinsfile language support in Atom

### Sublime Text Jenkinsfile package

The Jenkinsfile Sublime Text package allows you to validate a Jenkinsfile by using the Pipeline Linter API of a running Jenkins controller over a secure channel (SSH). You can install it directly from the Sublime Text package manager.

### Pre-commit Hooks

Pre-commit hooks allow you to automatically validate Jenkinsfiles before they are committed to version control, helping to catch syntax errors early in the development workflow.

### jenkins-lint

jenkins-lint checks Jenkinsfiles offline for Groovy syntax errors, invalid Declarative Pipeline structure, and security problems such as secrets interpolated into shell steps. It runs as a pre-commit hook or from the command line, and does not need a Jenkins controller.

To use the hook, add the following to your `.pre-commit-config.yaml`:

```yaml
repos:
  - repo: https://github.com/jenkinsci/jenkins-lint
    rev: vX.Y.Z  # the latest release
    hooks:
      - id: jenkins-lint
```

To check every Jenkinsfile in the current directory from the command line:

```bash
pip install jenkins-lint
jenkins-lint .
```

### Pipeline Unit Testing Framework

The Pipeline Unit Testing Framework allows you to unit test Pipelines and before running them in full. It provides a mock execution environment where real Pipeline steps are replaced with mock objects that you can use to check for expected behavior. New and rough around the edges, but promising. The README for that project contains examples and usage instructions.

## Jenkinsfile

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/jenkinsfile.adoc)

ifdef::backend-html5[] :description: :author: :sectanchors: :toc: :toclevels: 4 :hide-uri-scheme: endif::[]

This section builds on the information covered in Getting started with Pipeline and introduces more useful steps, common patterns, and demonstrates some non-trivial `Jenkinsfile` examples.

Code review/iteration on the Pipeline

Audit trail for the Pipeline

Pipeline supports two syntaxes, Declarative (introduced in Pipeline 2.5) and Scripted Pipeline. Both of which support building continuous delivery pipelines. Both may be used to define a Pipeline in either the web UI or with a `Jenkinsfile`, though it's generally considered a best practice to create a `Jenkinsfile` and check the file into the source control repository.

### Creating a Jenkinsfile

As discussed in the Defining a Pipeline in SCM, a `Jenkinsfile` is a text file that contains the definition of a Jenkins Pipeline and is checked into source control. Consider the following Pipeline which implements a basic three-stage continuous delivery pipeline.

Not all Pipelines will have these same three stages, but it is a good starting point to define them for most projects. The sections below will demonstrate the creation and execution of a simple Pipeline in a test installation of Jenkins.

It is assumed that there is already a source control repository set up for the project and a Pipeline has been defined in Jenkins following.

Using a text editor, ideally one which supports Groovy syntax highlighting, create a new `Jenkinsfile` in the root directory of the project.

The Declarative Pipeline example above contains the minimum necessary structure to implement a continuous delivery pipeline. The, which is required, instructs Jenkins to allocate an executor and workspace for the Pipeline. Without an `agent` directive, not only is the Declarative Pipeline not valid, it would not be capable of doing any work! By default the `agent` directive ensures that the source repository is checked out and made available for steps in the subsequent stages.

The and are also required for a valid Declarative Pipeline as they instruct Jenkins what to execute and in which stage it should be executed.

For more advanced usage with Scripted Pipeline, the example above `node` is a crucial first step as it allocates an executor and workspace for the Pipeline. In essence, without `node`, a Pipeline cannot do any work! From within `node`, the first order of business will be to checkout the source code for this project. Since the `Jenkinsfile` is being pulled directly from source control, Pipeline provides a quick and easy way to access the right revision of the source code.

### Build

For many projects the beginning of "work" in the Pipeline would be the "build" stage. Typically this stage of the Pipeline will be where source code is assembled, compiled, or packaged. The `Jenkinsfile` is *not* a replacement for an existing build tool such as GNU/Make, Maven, Gradle, or others, but rather can be viewed as a glue layer to bind the multiple phases of a project's development lifecycle (build, test, deploy) together.

Jenkins has a number of plugins for invoking practically any build tool in general use, but this example will simply invoke `make` from a shell step (`sh`). The `sh` step assumes the system is Unix/Linux-based, for Windows-based systems the `bat` could be used instead.

Archiving artifacts is not a substitute for using external artifact repositories such as Artifactory or Nexus and should be considered only for basic reporting and file archival.

### Deploy

Deployment can imply a variety of steps, depending on the project or organization requirements, and may be anything from publishing built artifacts to an Artifactory server, to pushing code to a production system.

At this stage of the example Pipeline, both the "Build" and "Test" stages have successfully executed. In essence, the "Deploy" stage will only execute assuming previous stages completed successfully, otherwise the Pipeline would have exited early.

Assuming everything has executed successfully in the example Jenkins Pipeline, each successful Pipeline run will have associated build artifacts archived, test results reported upon and the full console output all in Jenkins.

A Scripted Pipeline can include conditional tests (shown above), loops, try/catch/finally blocks, and even functions. The next section will cover this advanced Scripted Pipeline syntax in more detail.

### Working with your Jenkinsfile

features and functionality of Pipeline syntax which are essential in building your application or Pipeline project.

### Setting environment variables

Setting an environment variable within a Jenkins Pipeline is accomplished differently depending on whether Declarative or Scripted Pipeline is used.

Declarative Pipeline supports an directive, whereas users of Scripted Pipeline must use the `withEnv` step.

### Setting environment variables dynamically

Environment variables can be set at run time and can be used by shell scripts (`sh`), Windows batch scripts (`bat`) and PowerShell scripts (`powershell`). Each script can either `returnStatus` or `returnStdout`. More information on scripts.

Below is an example in a declarative pipeline using `sh` (shell) with both `returnStatus` and `returnStdout`.

### Handling credentials

Credentials configured in Jenkins can be handled in Pipelines for immediate use.

.The correct way to handle credentials in Jenkins video::yfjtMIDgmfs[youtube,width=800,height=420]

### For secret text, usernames and passwords, and secret files

Jenkins' declarative Pipeline syntax has the `credentials()` helper method (used within the directive) which supports,, as well as credentials. If you want to handle other types of credentials, refer to the section.

### Secret text

The following Pipeline code shows an example of how to create a Pipeline using environment variables for secret text credentials.

In this example, two secret text credentials are assigned to separate environment variables to access Amazon Web Services (AWS). These credentials would have been configured in Jenkins with their respective credential IDs `jenkins-aws-secret-key-id` and `jenkins-aws-secret-access-key`.

Storing static AWS keys in Jenkins credentials is not very secure. If you can run Jenkins itself in AWS (at least the agent), it is preferable to use IAM roles for a computer or EKS service account. It is also possible to use web identity federation.

### Usernames and passwords

The following Pipeline code snippets show an example of how to create a Pipeline using environment variables for username and password credentials.

In this example, username and password credentials are assigned to environment variables to access a Bitbucket repository in a common account or team for your organization; these credentials would have been configured in Jenkins with the credential ID `jenkins-bitbucket-common-creds`.

## Multibranch

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/multibranch.adoc)

= Branches and Pull Requests

In the a `Jenkinsfile` which could be checked into source control was implemented. This section covers the concept of *Multibranch* Pipelines which build on the `Jenkinsfile` foundation to provide more dynamic and automatic functionality in Jenkins.

.Creating a Multibranch Pipeline in Jenkins video::B_2FXWI6CWg[youtube,width=800,height=420]

### Creating a Multibranch Pipeline

The *Multibranch Pipeline* project type enables you to implement different Jenkinsfiles for different branches of the same project. In a Multibranch Pipeline project, Jenkins automatically discovers, manages and executes Pipelines for branches which contain a `Jenkinsfile` in source control.

This eliminates the need for manual Pipeline creation and management.

Enter a name for your Pipeline, select *Multibranch Pipeline* and click *OK*.

Jenkins uses the name of the Pipeline to create directories on disk. Pipeline names which include spaces may uncover bugs in scripts which do not expect paths to contain spaces.

Add a *Branch Source* (for example, Git).

Enter the location of the Git Repository.

Save* the Multibranch Pipeline project.

Upon *Save*, Jenkins automatically scans the designated repository and creates appropriate items for each branch in the repository which contains a `Jenkinsfile`.

### Additional Environment Variables

BRANCH_NAME:: Name of the branch for which this Pipeline is executing, for example `master`.

CHANGE_ID:: An identifier corresponding to some kind of change request, such as a pull request number

Additional environment variables are listed in the.

### Supporting Pull Requests

plugin:github-branch-source[GitHub Branch Source]

plugin:cloudbees-bitbucket-branch-source[Bitbucket Branch Source]

plugin:gitlab-branch-source[GitLab Branch Source]

plugin:tuleap-git-branch-source[Tuleap Git Branch Source]

plugin:aws-codecommit-jobs[AWS CodeCommit Jobs]

plugin:dagshub-branch-source[DAGsHub Branch Source]

Please consult their documentation for further information on how to use those plugins.

### Using Organization Folders

Organization Folders enable Jenkins to monitor an entire GitHub Organization, Bitbucket Team/Project, GitLab organization, or Gitea organization and automatically create new Multibranch Pipelines for repositories which contain branches and pull requests containing a `Jenkinsfile`.

GitHub in the plugin:github-branch-source[GitHub Branch Source] plugin

Bitbucket in the plugin:cloudbees-bitbucket-branch-source[Bitbucket Branch Source] plugin

GitLab in the plugin:gitlab-branch-source[GitLab Branch Source] plugin

Gitea in the plugin:gitea[Gitea] plugin

## Getting started

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/getting-started.adoc)

= Getting started with Pipeline

As mentioned previously, Jenkins Pipeline is a suite of plugins that supports implementing and integrating continuous delivery pipelines into Jenkins. Pipeline provides an extensible set of tools for modeling simple-to-complex delivery pipelines "as code" via the Pipeline DSL. footnote:dsl[Domain-specific language]

This section describes how to get started with creating your Pipeline project in Jenkins and introduces you to the various ways that a `Jenkinsfile` can be created and stored.

### Prerequisites

Jenkins 2.x or later (older versions back to 1.642.3 may work but are not recommended)

Pipeline plugin, footnote:pipeline[Pipeline plugin] which is installed as part of the "suggested plugins" (specified when running through the Post-installation setup wizard after installing Jenkins).

### Defining a Pipeline

Both Declarative and Scripted Pipeline are DSLs footnote:dsl[] to describe portions of your software delivery pipeline. Scripted Pipeline is written in a limited form of Groovy syntax.

Relevant components of Groovy syntax will be introduced as required throughout this documentation, so while an understanding of Groovy is helpful, it is not required to work with Pipeline.

In SCM - you can write a `Jenkinsfile` manually, which you can commit to your project's source control repository. footnote:scm[Source control management]

The syntax for defining a Pipeline with either approach is the same, but while Jenkins supports entering Pipeline directly into the classic UI, it is generally considered best practice to define the Pipeline in a `Jenkinsfile` which Jenkins will then load directly from source control.

This video provides basic instructions on how to write both Declarative and Scripted Pipelines.

.Writing a Pipeline script in Jenkins video::TiTrcFEsj7A[youtube,width=800,height=420]

### Through the classic UI

A `Jenkinsfile` created using the classic UI is stored by Jenkins itself (within the Jenkins home directory).

You can also access the console output directly from the Dashboard by clicking the colored globe to the left of the build number (e.g. *#1*).

Defining a Pipeline through the classic UI is convenient for testing Pipeline code snippets, or for handling simple Pipelines or Pipelines that do not require source code to be checked out/cloned from a repository. As mentioned above, unlike `Jenkinsfile`s you define in source control (below), `Jenkinsfile`s entered into the *Script* text area of Pipeline projects are stored by Jenkins itself, within the Jenkins home directory. Therefore, for greater control and flexibility over your Pipeline, particularly for projects in source control that are likely to gain complexity, it is recommended that you use source control to define your `Jenkinsfile`.

### In SCM

Complex Pipelines are difficult to write and maintain within the classic UI's *Script* text area of the Pipeline configuration page.

To make this easier, your Pipeline's `Jenkinsfile` can be written in a text editor or integrated development environment (IDE) and committed to source control footnote:scm[] (optionally with the application code that Jenkins will build). Jenkins can then check out your `Jenkinsfile` from source control as part of your Pipeline project's build process and then proceed to execute your Pipeline.

Since Pipeline code (i.e. Scripted Pipeline in particular) is written in Groovy-like syntax, if your IDE is not correctly syntax highlighting your `Jenkinsfile`, try inserting the line `#!/usr/bin/env groovy` at the top of the `Jenkinsfile`, footnote:shebang[Shebang (general definition)] footnote:groovy_shebang[Shebang line (Groovy syntax)] which may rectify the issue.

### Built-in Documentation

Pipeline ships with built-in documentation features to make it easier to create Pipelines of varying complexities. This built-in documentation is automatically generated and updated based on the plugins installed in the Jenkins controller.

The built-in documentation can be found globally at `$\{YOUR_JENKINS_URL}/pipeline-syntax`. The same documentation is also linked as *Pipeline Syntax* in the side-bar for any configured Pipeline project.

### Snippet Generator

The built-in "Snippet Generator" utility is helpful for creating bits of code for individual steps, discovering new steps provided by plugins, or experimenting with different parameters for a particular step.

The Snippet Generator is dynamically populated with a list of the steps available to the Jenkins controller. The number of steps available is dependent on the plugins installed which explicitly expose steps for use in Pipeline.

To access additional information and/or documentation about the step selected, click on the help icon (indicated by the red arrow in the image above).

### Global Variable Reference

In addition to the Snippet Generator, which only surfaces steps, Pipeline also provides a built-in "*Global Variable Reference*." Like the Snippet Generator, it is also dynamically populated by plugins. Unlike the Snippet Generator however, the Global Variable Reference only contains documentation for *variables* provided by Pipeline or plugins, which are available for Pipelines.

### env

Exposes environment variables, for example: `env.PATH` or `env.BUILD_ID`. Consult the built-in global variable reference at `$\{YOUR_JENKINS_URL}/pipeline-syntax/globals#env` for a complete, and up to date, list of environment variables available in Pipeline.

### params

Exposes all parameters defined for the Pipeline as a read-only Map, for example: `params.MY_PARAM_NAME`.

### currentBuild

May be used to discover information about the currently executing Pipeline, with properties such as `currentBuild.result`, `currentBuild.displayName`, etc. Consult the built-in global variable reference at `$\{YOUR_JENKINS_URL}/pipeline-syntax/globals` for a complete, and up to date, list of properties available on `currentBuild`.

This video reviews using the `currentBuild` variable in Jenkins Pipeline.

video::gcUORgHuna4[youtube,width=800,height=420]

### Declarative Directive Generator

While the Snippet Generator helps with generating steps for a Scripted Pipeline or for the `steps` block in a `stage` in a Declarative Pipeline, it does not cover the sections and directives used to define a Declarative Pipeline. The "Declarative Directive Generator" utility helps with that. Similar to the, the Directive Generator allows you to choose a Declarative directive, configure it in a form, and generate the configuration for that directive, which you can then use in your Declarative Pipeline.

The Directive Generator can generate configuration for nested directives, such as conditions inside a `when` directive, but it cannot generate Pipeline steps. For the contents of directives which contain steps, such as `steps` inside a `stage` or conditions like `always` or `failure` inside `post`, the Directive Generator adds a placeholder comment instead. You will still need to add steps to your Pipeline by hand.

### Visualizing Pipeline Execution

A graphical representation of all stages and parallel branches.

Support for visualizing nested `parallel` stages.

In-line access to step-by-step logs.

Ability to restart the Pipeline from specific stages.

To take full advantage of these features, ensure the Pipeline Graph View plugin is installed on your Jenkins controller. You can

This section merely scratches the surface of what can be done with Jenkins Pipeline, but should provide enough of a foundation for you to start experimenting with a test Jenkins controller.

## Pipeline as code

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/pipeline-as-code.adoc)

ifdef::backend-html5[] :doctitle: Pipeline as Code :notitle: :description: :author: R. Tyler Croy :email: jenkinsci-users@googlegroups.com :imagesdir: /doc/book/resources/pipeline-as-code :toc: left endif::[]

_Pipeline as Code_ describes a set of features that allow Jenkins users to define pipelined job processes with code, stored and versioned in a source repository. These features allow Jenkins to discover, manage, and run jobs for multiple source repositories and branches -- eliminating the need for manual job creation and management.

To use _Pipeline as Code_, projects must contain a file named `Jenkinsfile` in the repository root, which contains a "Pipeline script."

_Multibranch Pipeline_: build multiple branches of a _single_ repository automatically

_Organization Folders_: scan a *GitHub Organization* or *Bitbucket Team* to discover an organization's repositories, automatically creating managed _Multibranch Pipeline_ jobs for them

_Pipeline_: Regular Pipeline jobs have an option when specifying the pipeline to "Use SCM".

Fundamentally, an organization's repositories can be viewed as a hierarchy, where each repository may have child elements of branches and pull requests.

Prior to _Multibranch Pipeline_ jobs and _Organization Folders_, plugin:cloudbees-folder[Folders] could be used to create this hierarchy in Jenkins by organizing repositories into folders containing jobs for each individual branch.

_Multibranch Pipeline_ and _Organization Folders_ eliminate the manual process by detecting branches and repositories, respectively, and creating appropriate folders with jobs in Jenkins automatically.

### The Jenkinsfile

Presence of the `Jenkinsfile` in the root of a repository makes it eligible for Jenkins to automatically manage and execute jobs based on repository branches.

The `Jenkinsfile` should contain a Pipeline script, specifying the steps to execute the job. The script has all the power of Pipeline available, from something as simple as invoking a Maven builder, to a series of interdependent steps, which have coordinated parallel execution with deployment and validation phases.

A simple way to get started with Pipeline is to use the _Snippet Generator_ available in the configuration screen for a Jenkins _Pipeline_ job. Using the _Snippet Generator_, you can create a Pipeline script as you might through the dropdowns in other Jenkins jobs.

### Multibranch Pipeline and Organization Folder

Multibranch Pipeline* projects and *GitHub Organization Folders* extend Jenkins' folder functionality by introducing computed folders, which automatically manage their contents by dynamically creating and updating child items. These features require the plugin:github-branch-source[*GitHub Branch Source*] plugin to be installed, as it provides the necessary functionality for managing branches and repositories.

Multibranch Pipeline Projects: The computed folder functionality includes Scan Multibranch Pipeline Log and Scan Multibranch Pipeline Now options, which dynamically manage pipeline items. These options allow Jenkins to scan repositories, generate child items for eligible branches, and automatically update the pipeline list based on changes.

GitHub Organization Projects: The computed folder functionality includes Scan Organization Log and Scan Organization Now options. This functionality populates repositories as individual Multibranch Pipelines and provides insights into branch and repository scans.

Folder scans can be automatically triggered through webhook callbacks whenever branches or repositories are created or removed. Scans can also be configured to run periodically via the Build Triggers settings, which default to a re-scan after one day of inactivity.

The log from the last attempt to scan the organization is available in the Scan Organization Log. If the scan doesn’t produce the expected set of repositories, the log may contain useful information to help diagnose the issue.

### Configuration

_scan_ credentials, which are used for accessing the GitHub or Bitbucket APIs

_checkout_ credentials, which are used when the repository is cloned from the remote system; it may be useful to choose an SSH key or _"- anonymous -"_, which uses the default credentials configured for the OS user

If you are using a _GitHub Organization_, you should create a GitHub access token to use to avoid storing your password in Jenkins and prevent any issues when using the GitHub API. When using a GitHub access token, you must use standard _Username with password_ credentials, where the username is the same as your GitHub username and the password is your access token.

### Multibranch Pipeline Projects

_Multibranch Pipeline_ projects are one of the fundamental enabling features for _Pipeline as Code_. Changes to the build or deployment procedure can evolve with project requirements and the job always reflects the current state of the project. It also allows you to configure different jobs for different branches of the same project, or to forgo a job if appropriate. The `Jenkinsfile` in the root directory of a branch or pull request identifies a multibranch project.

_Multibranch Pipeline_ projects expose the name of the branch being built with the `BRANCH_NAME` environment variable and provide a special `checkout scm` Pipeline command, which is guaranteed to check out the specific commit that the Jenkinsfile originated. If the Jenkinsfile needs to check out the repository for any reason, make sure to use `checkout scm`, as it also accounts for alternate origin repositories to handle things like pull requests.

To create a _Multibranch Pipeline_, go to: _New Item -&gt; Multibranch Pipeline_. Configure the SCM source as appropriate. There are options for many different types of repositories and services including Git, Mercurial, Bitbucket, and GitHub. If using GitHub, for example, click *Add source*, select GitHub and configure the appropriate owner, scan credentials, and repository.

API endpoint* - an alternate API endpoint to use a self-hosted GitHub Enterprise

Checkout credentials* - alternate credentials to use when checking out the code (cloning)

Include branches* - a regular expression to specify branches to include

Exclude branches* - a regular expression to specify branches to exclude; note that this will take precedence over includes

Property strategy* - if necessary, define custom properties for each branch

After configuring these items and saving the configuration, Jenkins will automatically scan the repository and import appropriate branches.

### Organization Folders

Organization Folders offer a convenient way to allow Jenkins to automatically manage which repositories are automatically included in Jenkins. Particularly, if your organization utilizes _GitHub Organizations_ or _Bitbucket Teams_, any time a developer creates a new repository with a `Jenkinsfile`, Jenkins will automatically detect it and create a _Multibranch Pipeline_ project for it. This alleviates the need for administrators or developers to manually create projects for these new repositories.

To create an _Organization Folder_ in Jenkins, go to: *New Item -&gt; Organization Folder* or *New Item -&gt; Bitbucket Team* and follow the configuration steps for each item, making sure to specify appropriate _Scan Credentials_ and a specific *owner* for the GitHub Organization or Bitbucket Team name, respectively.

Repository name pattern* - a regular expression to specify which repositories are *included*

After configuring these items and saving the configuration, Jenkins will automatically scan the organization and import appropriate repositories and resulting branches.

### Orphaned Item Strategy

Computed folders can remove items immediately or leave them based on a desired retention strategy. By default, items will be removed as soon as the folder computation determines they are no longer present. If your organization requires these items remain available for a longer period of time, simply configure the Orphaned Item Strategy appropriately. It may be useful to keep items in order to examine build results of a branch after it's been removed, for example.

## Scaling pipeline

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/scaling-pipeline.adoc)

= Using Speed/Durability Settings To Reduce Disk I/O Needs

One of the main bottlenecks in Pipeline is that it writes transient data to disk *FREQUENTLY* so that running pipelines can handle an unexpected Jenkins restart or system crash. This durability is useful for many users but its performance cost can be a problem.

Pipeline now includes features to let users improve performance by reducing how much data is written to disk and how often it is written -- at a small cost to durability. In some special cases, users may not be able to resume or visualize running Pipelines if Jenkins shuts down suddenly without getting a chance to write data.

Because these settings include a trade-off of speed vs. durability, they are initially opt-in. To enable performance-optimized modes, users need to explicitly set a _Speed/Durability Setting_ for Pipelines. If no explicit choice is made, pipelines currently default to the "maximum durability" setting and write to disk as they have in the past. There are some I/O optimizations to this mode included in the same plugin releases, but the benefits are much smaller.

Durability settings will take effect with the next applicable Pipeline run, not immediately. The setting will be displayed in the log.

Yes, if your Jenkins controller uses NFS, magnetic storage, runs many Pipelines at once, or shows high iowait.

Yes, if you are running Pipelines with many steps (more than several hundred).

Yes, if your Pipeline stores large files or complex data to variables in the script, keeps that variable in scope for future use, and then runs steps. This sounds oddly specific but happens more than you'd expect. For example: `readFile` step with a large XML/JSON file, or using configuration information from parsing such a file with One of the Utility Steps. Another common pattern is a "summary" object containing data from many branches (logs, results, or statistics). Often this is visible because you'll be adding to it often via an add/append or `Map.put()` operations. Large arrays of data or `Map`s of configuration information are another common example of this situation.

No, if your Pipelines spend almost all their time waiting for a few shell/batch scripts to finish. This ISN'T a magic "go fast" button for everything!

No, if Pipelines are writing massive amounts of data to logs (logging is unchanged).

No, if you are not using Pipelines, or your system is loaded down by other factors.

No, if you don't enable higher-performance modes for pipelines.

Stability of Jenkins ITSELF is not changed regardless of this setting* - it only applies to Pipelines. The worst-case behavior for Pipelines reverts to something like Freestyle builds -- running Pipelines that cannot persist transient data may not be able to resume or be displayed in Pipeline Graph View/Stage View/etc, but will show logs. This impacts _only_ running Pipelines and only when Jenkins is shut down abruptly and not gracefully before they get to complete.

A *"graceful" shutdown* is where Jenkins goes through a full shutdown process, such as visiting or using normal service shutdown scripts (if Jenkins is healthy). Sending a SIGTERM/SIGINT to Jenkins will trigger a graceful shutdown. Note that running Pipelines do not need to complete (you do not need to use /safeExit to shut down).

A *"dirty" shutdown* is when Jenkins does not get to do normal shutdown processes. This can occur if the process is forcibly terminated. The most common causes are using SIGKILL to terminate the Jenkins process or killing the container/VM running Jenkins. Simply stopping or pausing the container/VM will not cause this, as long as the Jenkins process is able to resume. A dirty shutdown can also happen due to catastrophic operating system failures, including the Linux OOMKiller attacking the Jenkins java process to free memory.

Atomic writes:* All settings *except* "maximum durability" currently avoid atomic writes -- what this means is that if the operating system running Jenkins fails, data that is buffered for writing to disk will not be flushed, it will be lost. This is quite rare, but can happen as a result of container or virtualization operations that halt the operating system or disconnect storage. Usually this data is flushed pretty quickly to disk, so the window for data loss is brief. On Linux this flush-to-disk can be forced by running 'sync'. In some rare cases this can also result in a build that cannot be loaded.

### Requirements To Use Durability Settings

Jenkins LTS 2.73+ or higher (or a weekly 2.62+)

For *all* the Pipeline plugins below, at least the specified minimum version must be installed

Pipeline: Supporting APIs (workflow-support) v2.17

Pipeline: Multibranch (workflow-multibranch) v2.17 - optional, only needed to enable this setting for multibranch pipelines.

Restart the controller to use the updated plugins - note: you need all of them to take advantage.

Performance-optimized mode ("PERFORMANCE_OPTIMIZED") - *Greatly* reduces disk I/O. If Pipelines do not finish AND Jenkins is not shut down gracefully, they may lose data and behave like Freestyle projects -- see details above.

Maximum survivability/durability ("MAX_SURVIVABILITY") - behaves just like Pipeline did before, slowest option. Use this for running your most critical Pipelines.

Less durable, a bit faster ("SURVIVABLE_NONATOMIC") - Writes data with every step but avoids atomic writes. This is faster than maximum durability mode, especially on networked filesystems. It carries a small extra risk (details above under "What Am I Giving Up: Atomic Writes").

### Suggested Best Practices And Tips for Durability Settings

Use the "performance-optimized" mode for most pipelines and especially basic build-test Pipelines or anything that can simply be run again if needed.

Use either the "maximum durability" or "less durable" mode for pipelines when you need a guaranteed record of their execution (auditing). These two modes record every step run. For example, use one of these two modes when: you have a pipeline that modifies the state of critical infrastructure you do a production deployment

You can force a Pipeline to persist data by pausing it.

### Other Scaling Suggestions

Use @NonCPS-annotated functions for more complex work. This means more involved processing, logic, and transformations. This lets you leverage additional Groovy & functional features for more powerful, concise, and performant code. This still runs on controller so be aware of complexity of the work, but is much faster than native Pipeline code because it doesn’t provide durability and uses a faster execution model. Still, be mindful of the CPU cost and offload to executors when the cost becomes too high. @NonCPS functions can use a much broader subset of the Groovy language, such as iterators and functional features, which makes them more terse and fast to write. @NonCPS functions *should not use* Pipeline steps internally, however you can store the result of a Pipeline step to a variable and use it that as the input to a @NonCPS function. * *Gotcha*: It’s not guaranteed that use of a step will generate an error (there is an open RFE to implement that), but you should not rely on that behavior. You may see improper handling of exceptions. While normal Pipeline is restricted to serializable local variables, @NonCPS functions can use more complex, nonserializable types internally (for example regex matchers, etc). Parameters and return types should still be Serializable, however. * *Gotcha*: improper usages are not guaranteed to raise an error with normal Pipeline (optimizations may mask the issue), but it is unsafe to rely on this behavior. *General Gotcha*: when using running @NonCPS functions, the actual error can sometimes be swallowed by pipeline creating a confusing error message. Combat this by using a `try/catch` block and potentially using an `echo` to plain text print the error message in the `catch`

## Shared libraries

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/shared-libraries.adoc)

= Extending with Shared Libraries

Pipeline has support for creating "Shared Libraries" which can be defined in external source control repositories and loaded into existing Pipelines.

video::Wj-weFEsTb0[youtube,width=800,height=420]

### Defining Shared Libraries

A Shared Library is defined with a name, a source code retrieval method such as by SCM, and optionally a default version. The name should be a short identifier as it will be used in scripts.

The version could be anything understood by that SCM; for example, branches, tags, and commit hashes all work for Git. You may also declare whether scripts need to explicitly request that library (detailed below), or if it is present by default. Furthermore, if you specify a version in Jenkins configuration, you can block scripts from selecting a _different_ version.

The best way to specify the SCM is using an SCM plugin which has been specifically updated to support a new API for checking out an arbitrary named version (_Modern SCM_ option). As of this writing, the latest versions of the Git and Subversion plugins support this mode; others should follow.

If your SCM plugin has not been integrated, you may select _Legacy SCM_ and pick anything offered. In this case, you need to include ${library.yourLibName.version} somewhere in the configuration of the SCM, so that during checkout the plugin will expand this variable to select the desired version. For example, for Subversion, you can set the _Repository URL_ to  and then use versions such as trunk or branches/dev or tags/1.0.

### Directory structure

The `src` directory should look like standard Java source directory structure. This directory is added to the classpath when executing Pipelines.

The `vars` directory hosts script files that are exposed as a variable in Pipelines. The name of the file is the name of the variable in the Pipeline. So if you had a file called `vars/log.groovy` with a function like `def info(message)...` in it, you can access this function like `log.info "hello world"` in the Pipeline. You can put as many functions as you like inside this file. Read on below for more examples and options.

The basename of each `.groovy` file should be a Groovy ( Java) identifier, conventionally `camelCased`. The matching `.txt`, if present, can contain documentation, processed through the system’s configured markup formatter (so may really be HTML, Markdown, etc., though the `.txt` extension is required). This documentation will only be visible on the Global Variable Reference pages that are accessed from the navigation sidebar of Pipeline jobs that import the shared library. In addition, those jobs must run successfully once before the shared library documentation will be generated.

The Groovy source files in these directories get the same “CPS transformation” as in Scripted Pipeline.

A `resources` directory allows the `libraryResource` step to be used from an external library to load associated non-Groovy files. Currently this feature is not supported for internal libraries.

Other directories under the root are reserved for future enhancements.

### Global Shared Libraries

There are several places where Shared Libraries can be defined, depending on the use-case. Navigate to *_Manage Jenkins » System » Global Trusted Pipeline Libraries_* to configure as many libraries as necessary.

Since these libraries will be globally usable, any Pipeline in the system can utilize functionality implemented in these libraries.

These libraries may be marked “trusted“, meaning they can run any methods in Java, Groovy, Jenkins internal APIs, Jenkins plugins, or third-party libraries. This allows you to define libraries that encapsulate individually unsafe APIs in a higher-level wrapper that is safe for use from any pipeline. Beware that anyone able to push commits to this SCM repository could obtain unlimited access to Jenkins. You need the _Overall/RunScripts_ permission to configure these libraries (normally this will be granted to Jenkins administrators).

If you only have _Overall/Manage_ permission, you can still configure global libraries, but only “untrusted” ones that run in the Groovy sandbox just like typical Pipeline scripts.

### Folder-level Shared Libraries

Any Folder created can have Shared Libraries associated with it. This mechanism allows scoping of specific libraries to all the Pipelines inside of the folder or subfolder.

Folder-scoped libraries are always “untrusted”.

### Automatic Shared Libraries

Other plugins may add ways of defining libraries on the fly. For example, the plugin:pipeline-github-lib[Pipeline: GitHub Groovy Libraries] plugin allows a script to use an untrusted library named like `github.com/someorg/somerepo` without any additional configuration. In this case, the specified GitHub repository would be loaded, from the `master` branch, using an anonymous checkout.

### Using libraries

Shared Libraries marked _Load implicitly_ allows Pipelines to immediately use classes or global variables defined by any such libraries. To access other shared libraries, the `Jenkinsfile` needs to use the `@Library` annotation, specifying the library's name:

```groovy
@Library('my-shared-library') _
/* Using a version specifier, such as branch, tag, etc */
@Library('my-shared-library@1.0') _
/* Accessing multiple libraries with one statement */
@Library(['my-shared-library', 'otherlib@abc1234']) _
```

The annotation can be anywhere in the script where an annotation is permitted by Groovy. When referring to class libraries (with `src/` directories), conventionally the annotation goes on an `import` statement:

```groovy
@Library('somelib')
import com.mycorp.pipeline.somelib.UsefulClass
```

For Shared Libraries which only define Global Variables (`vars/`), or a `Jenkinsfile` which only needs a Global Variable, the annotation pattern `@Library('my-shared-library') _` may be useful for keeping code concise. In essence, instead of annotating an unnecessary `import` statement, the symbol `_` is annotated.

It is not recommended to `import` a global variable/function, since this will force the compiler to interpret fields and methods as `static` even if they were intended to be customized. The Groovy compiler in this case can produce confusing error messages.

Libraries are resolved and loaded during _compilation_ of the script, before it starts executing. This allows the Groovy compiler to understand the meaning of symbols used in static type checking, and permits them to be used in type declarations in the script, for example:

```groovy
@Library('somelib')
import com.mycorp.pipeline.somelib.Helper

int useSomeLib(Helper helper) {
    helper.prepare()
    return helper.count()
}

echo useSomeLib(new Helper('some text'))
```

Global Variables however, are resolved at runtime.

This video reviews using resource files from a Shared Library. A link to the example repository used is also provided in the video description.

video::eV7roTXrEqg[youtube,width=800,height=420]

### Loading libraries dynamically

As of version 2.7 of the _Pipeline: Shared Groovy Libraries_ plugin, there is a new option for loading (non-implicit) libraries in a script: a `library` step that loads a library _dynamically_, at any time during the build.

If you are only interested in using global variables/functions (from the `vars/` directory), the syntax is quite simple:

```groovy
library 'my-shared-library'
```

Thereafter, any global variables from that library will be accessible to the script.

Using classes from the `src/` directory is also possible, but trickier. Whereas the `@Library` annotation prepares the “classpath” of the script prior to compilation, by the time a `library` step is encountered the script has already been compiled. Therefore you cannot `import` or otherwise “statically” refer to types from the library.

However you may use library classes dynamically (without type checking), accessing them by fully-qualified name from the return value of the `library` step. `static` methods can be invoked using a Java-like syntax:

```groovy
library('my-shared-library').com.mycorp.pipeline.Utils.someStaticMethod()
```

You can also access `static` fields, and call constructors as if they were `static` methods named `new`:

```groovy
def useSomeLib(helper) { // dynamic: cannot declare as Helper
    helper.prepare()
    return helper.count()
}

def lib = library('my-shared-library').com.mycorp.pipeline // preselect the package

echo useSomeLib(lib.Helper.new(lib.Constants.SOME_TEXT))
```

### Library versions

The "Default version" for a configured Shared Library is used when "Load implicitly" is checked, or if a Pipeline references the library only by name, for example `@Library('my-shared-library') _`. If a "Default version" is *not* defined, the Pipeline must specify a version, for example `@Library('my-shared-library@master') _`.

## Running pipelines

[Source · jenkins-infra/jenkins.io](https://github.com/jenkins-infra/jenkins.io/blob/master/content/doc/book/pipeline/running-pipelines.adoc)

### Restarting or Rerunning a Pipeline

There are a number of ways to rerun or restart a completed Pipeline.

### Restart from a Stage

You can restart any completed Declarative Pipeline from any top-level stage which ran in that Pipeline. This allows you to rerun a Pipeline from a stage which failed due to transient or environmental considerations, for example. All inputs to the Pipeline will be the same. This includes SCM information, build parameters, and the contents of any `stash` step calls in the original Pipeline, if specified.

### How to Use

No additional configuration is needed in the Jenkinsfile to allow you to restart stages in your Declarative Pipelines. This is an inherent part of Declarative Pipelines and is available automatically.

### Restarting from the Classic UI

Once your Pipeline has completed, whether it succeeds or fails, you can go to the side panel for the run in the classic UI and select "Restart from Stage".

You will be prompted to choose from a list of top-level stages that were executed in the original run, in the order they were executed. Stages which were skipped due to an earlier failure will not be available to be restarted, but stages which were skipped due to a `when` condition not being satisfied will be available. The parent stage for a group of `parallel` stages, or a group of nested `stages` to be run sequentially will also not be available - only top-level stages are allowed.

Once you choose a stage to restart from and click submit, a new build, with a new build number, will be started. All stages before the selected stage will be skipped, and the Pipeline will start executing at the selected stage. From that point on, the Pipeline will run as normal.

### Restarting from Pipeline Graph View

Restarting stages can also be done visually using the Pipeline Graph View plugin. Once your Pipeline has completed, whether it succeeds or fails, you can click on the stage you wish to restart. You can then click the `Restart` button for that stage within the details panel.

### Preserving a stash for use with restarted stages

Normally, when you run the `stash` step in your Pipeline, the resulting stash of artifacts is cleared when the Pipeline completes, regardless of the result of the Pipeline. Since `stash` artifacts aren't accessible outside of the Pipeline run that created them, this has not created any limitations on usage. But with Declarative stage restarting, you may want to be able to `unstash` artifacts from a stage which ran before the stage you're restarting from.

To enable this, there is a job property that allows you to configure a maximum number of completed runs whose `stash` artifacts should be preserved for reuse in a restarted run. You can specify anywhere from 1 to 50 as the number of runs to preserve.

This job property can be configured in your Declarative Pipeline's `options` section, as below:

```groovy
options {
    preserveStashes() // <1>
    // or
    preserveStashes(buildCount: 5) // <2>
}
```

When a Pipeline completes, it will check to see if any previously completed runs should have their `stash` artifacts cleared.

### Scheduling jobs in Jenkins

The scheduling function lets you schedule jobs to run automatically during off-hours or down times. Scheduling jobs can help you to scale your environment as Jenkins usage increases. This video provides insight on the scheduling function and its various configuration options.

video::JhvVJtYFUm0[youtube,width=800,height=420]

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- jenkins-infra/jenkins.io contributors — CC BY-SA 4.0

The adapted guide extracts are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
