# Pulumi Cheat Sheet

Build a YAML infrastructure project, isolate stack settings and export a local preview URL.

## Pulumi commands

Work in a Pulumi project with its language dependencies installed. Use a dedicated lab stack. Previews run application code, so inspect the project before executing it. Keep exported state private.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://www.pulumi.com/docs/iac/cli/commands/) · 31 commands

### Backend and stack

**Check** · Print the installed CLI version.

```bash
pulumi version
```

**Check** · Inspect runtime, backend and plugin information.

```bash
pulumi about
```

**Change** · Connect to the hosted backend.

```bash
pulumi login
```

**Change** · Switch to a local backend for isolated experiments.

```bash
pulumi login --local
```

**Check** · Confirm the backend URL and current account.

```bash
pulumi whoami -v
```

**Check** · Inspect installed resource plugins.

```bash
pulumi plugin ls
```

**Change** · Generate a project in an empty directory without deploying.

```bash
pulumi new typescript --generate-only
```

**Check** · List stacks for the project.

```bash
pulumi stack ls
```

**Change** · Create and select a lab stack.

```bash
pulumi stack init lab
```

**Change** · Select an existing stack.

```bash
pulumi stack select lab
```

**Check** · Inspect the active stack.

```bash
pulumi stack
```

**Check** · Read stable resource identifiers.

```bash
pulumi stack --show-urns
```

### Configuration and updates

**Check** · List settings with secrets masked.

```bash
pulumi config
```

**Change** · Set the region in stack configuration.

```bash
pulumi config set aws:region us-east-1
```

**Change** · Enter a secret interactively.

```bash
pulumi config set --secret dbPassword
```

**Check** · Check a nonsecret value.

```bash
pulumi config get aws:region
```

**Check** · Read a detailed proposed update.

```bash
pulumi preview --diff
```

**Check** · Fail a verification job on unexpected drift.

```bash
pulumi preview --expect-no-changes
```

**Check** · Compare with refreshed provider observations.

```bash
pulumi preview --refresh
```

**Change** · Review and approve the update interactively.

```bash
pulumi up --stack lab
```

**Check** · Read exported stack outputs.

```bash
pulumi stack output
```

**Check** · Extract one application URL.

```bash
pulumi stack output url
```

**Check** · Identify previous update results.

```bash
pulumi stack history
```

### Recovery and cleanup

**Change** · Write a protected checkpoint before repairs.

```bash
pulumi stack export --file lab-backup.json
```

**Check** · Review observed resource drift.

```bash
pulumi refresh --preview-only
```

**Change** · Approve updates to recorded state after review.

```bash
pulumi refresh
```

**Change** · Adopt an existing bucket with a compatible provider and integrate generated code.

```bash
pulumi import aws:s3/bucket:Bucket assets my-lab-bucket
```

**Change** · Clear an interrupted update only after confirming no operator is still writing.

```bash
pulumi cancel --stack lab
```

**Remove** · Remove the region override. Review defaults before the next update.

```bash
pulumi config rm aws:region
```

**Remove** · Review the interactive destruction plan and proceed only for a disposable stack.

```bash
pulumi destroy --stack lab
```

**Remove** · Remove an empty stack after checking retained resources.

```bash
pulumi stack rm lab
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `project` | Program definition |
| `stack` | Independent configuration and state |
| `config` | Named setting |
| `outputs` | Published stack results |

## Before you start

Pulumi CLI with the YAML runtime. Use a fresh folder and the local backend. Follow the CLI prompt to set a stack passphrase. The example provisions no cloud resources.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `Pulumi.yaml`

```yaml
name: notes-demo
runtime: yaml
description: Local endpoint configuration
config:
  channel:
    type: string
  port:
    type: string
outputs:
  endpoint: "http://127.0.0.1:${port}/${channel}"
```

## Create a local stack

```bash
pulumi login --local
pulumi stack init preview
pulumi config set channel beta
pulumi config set port 8080
pulumi preview
```

Local login changes the selected backend. Record your original backend before switching. The preview should show the stack and its endpoint.

## Compare desired and saved values

```bash
pulumi up
pulumi stack output endpoint
pulumi config set port 8081
pulumi preview --diff
pulumi stack output endpoint
```

Approve the first update after reviewing it. The stored output still uses 8080 until you apply the next update. Configuration alone does not move a live service.

## Troubleshooting

**Stack missing** — Check `pulumi whoami -v` and `pulumi stack ls` for the current backend.

**Missing setting** — Run `pulumi config` in the selected stack. Use separate values for each environment.

## Further reading

[Pulumi documentation](https://www.pulumi.com/docs/iac/concepts/config/)


## Practice lab

### A preview differs between stacks

Select each stack in turn and compare configuration names, provider settings and exported values. Trace one output through the program. Keep resource names deterministic and confirm that reading a stack output still returns the last applied value after an unapplied configuration edit.

## Pulumi reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Config · Stacks · Unit

### Config

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/config.md)

Different stacks for a single project often need different values. You might want a different size for your AWS EC2 instance, or a different number of servers for your Kubernetes cluster, between your development and production stacks.

Pulumi offers a configuration system for managing such differences. Instead of hard-coding the differences, you can store and retrieve configuration values using a combination of the CLI and the programming model.

The key-value pairs for any given stack are stored in your project's stack settings file, which is automatically named `Pulumi..yaml`. Stack configuration files should be committed to version control because their values drive the behavior of your Pulumi program.

#### Configuration options

You can use both the CLI and the programming model for your Pulumi configuration.

The CLI offers a `config` command with `set` and `get` subcommands for managing key-value pairs.

The programming model offers a `Config` object with getters for retrieving values.

All shell environment variables are passed to the running program and can be read with standard runtime APIs, such as `process.env` in Node.js and `os.environ` in Python, which can also drive dynamic behavior. Prefer configuration, however, because it's designed for multi-stack collaborative scenarios.

#### Configuration keys

Configuration keys use the format `[:]`, with a colon delimiting the optional namespace and the actual key name. When a key name is used without a colon, Pulumi uses the current project name from `Pulumi.yaml` as the namespace.

This namespacing allows the AWS package to accept a configuration value for `aws:region` without conflicting with other packages using the common key name `region`. It also allows custom components to define their own key spaces without risk of conflicting with other components, packages, or projects.

#### Setting and getting configuration values

pulumi config set [value] sets a configuration entry  to [value].

pulumi config get  gets an existing configuration value with the key .

`pulumi config` gets all configuration key-value pairs in the current stack (as JSON if `--json` is passed).

When using the config set command, any existing value for  is overwritten without warning.

For example, to set and then get the current AWS region in the `aws` package, run the following:

```bash
$ pulumi config set aws:region us-west-2
$ pulumi config get aws:region
us-west-2
```

To set and get configuration in the current project (named `broome-proj`, for example), use the key name on its own:

```bash
$ pulumi config set name BroomeLLC
$ pulumi config get name
BroomeLLC
```

If you omit `[value]` when setting a configuration key, the CLI prompts for it interactively. You can also pipe the value in on standard input, which helps with multiline values or any value that would otherwise need escaping on the command line:

```bash
$ cat my_key.pub | pulumi config set publicKey
```

#### Using the config flag with pulumi new

Configuration keys and values can be passed when using `pulumi new`.

To pass a single key/value config pair use:

```bash
$ pulumi new template-name --config="key=value"
```

To pass multiple key/value config pairs use:

```bash
$ pulumi new template-name --config="key=value" --config="key=value"
```

And a complete example showing how to pass in the AWS region:

```bash
$ pulumi new aws-typescript --config="aws:region=us-west-2"
```

#### Accessing configuration from code

Configuration values can be retrieved for a given stack using either or. returns if the configuration value was not provided, and raises an exception with an explanatory error message, stopping the deployment until the value is set with the CLI.

Configuration values can only be read during program execution, not set. To programmatically manage stack configurations (like setting config values or creating stacks dynamically), use Automation API. Automation API provides full programmatic control over Pulumi operations, including writing configuration values to stack files and managing stack lifecycle.

For potentially secret config, use or, which return the config value as an `Output` that carries both the value and its secret-ness, so the value is encrypted whenever it's serialized (see secrets for more on managing secret values).

### Stacks

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/stacks.md)

Every Pulumi program is deployed to a _stack_. A stack is an isolated, independently configurable instance of a Pulumi program. Stacks are commonly used to denote different phases of development (such as `development`, `staging`, and `production`) or feature branches (such as `feature-x-dev`).

A project can have as many stacks as you need. By default, Pulumi creates a stack for you when you start a new project using the `pulumi new` command.

#### Create a stack

To create a new stack, use `pulumi stack init stackName`. This creates an empty stack `stackName` and sets it as the *active* stack. The project that the stack is associated with is determined by finding the nearest `Pulumi.yaml` file.

The stack name must be unique within a project. Stack names may only contain alphanumeric characters, hyphens, underscores, or periods.

```bash
$ pulumi stack init staging
```

`stackName`: Identifies the stack `stackName` in the current user account or default organization, and the project specified by the nearest `Pulumi.yaml` project file.

`orgName/stackName`: Identifies the stack `stackName` in the organization `orgName`, and the project specified by the nearest `Pulumi.yaml` project file.

`orgName/projectName/stackName`: Identifies the stack `stackName` in the organization `orgName` and the project `projectName`. `projectName` must match the project specified by the nearest `Pulumi.yaml` project file.

For DIY backend, the `orgName` portion of the stack name must always be the constant value `organization`.

Additionally, backends initialized with a Pulumi CLI older than v3.61.0 support only the first format (`stackName`), and Pulumi v3.275.0 and later can't use them until they're upgraded. See Scoping for how to upgrade them.

Given the stack `my-org/my-project/dev`, the following are all equivalent if the current organization is `my-org` and the current project is `my-project`:

```
my-org/my-project/dev
my-org/dev
dev
```

In some contexts, stack names will be presented in their fully qualified format (`orgName/projectName/stackName`) even if provided using shorthand (`stackName` or `orgName/stackName`) as input.

While stacks with applied configuration settings will often be accompanied by `Pulumi..yaml` files, `pulumi stack init` creates one only when the stack's secrets provider stores its settings there, such as the passphrase provider's encryption salt or a cloud KMS provider's encrypted key. Otherwise, these files are created and managed with `pulumi config`. For information on how to populate your stack configuration files, see Configuration.

#### Listing stacks

To see the list of stacks associated with the current project (the nearest `Pulumi.yaml` file), use `pulumi stack ls`.

```bash
$ pulumi stack ls
NAME                                      LAST UPDATE              RESOURCE COUNT
jane-dev                                  4 hours ago              97
staging*                                  n/a                      n/a
broomellc/test                            2 weeks ago              121
```

Stack names in the listing will be partially qualified if they are associated with an organization or project different from the default for the context.

#### Select a stack

The top-level `pulumi` operations `config`, `preview`, `update` and `destroy` operate on the *active* stack. To change the active stack, run `pulumi stack select`.

```bash
$ pulumi stack select jane-dev

$ pulumi stack ls
NAME                                      LAST UPDATE              RESOURCE COUNT
jane-dev*                                 4 hours ago              97
staging                                   n/a                      n/a
broomellc/test                            2 weeks ago              121
```

To select a stack that is part of an organization, use the fully qualified stack name, either `orgName/stackName` or `orgName/projectName/stackName`:

```bash
$ pulumi stack select mycompany/prod

$ pulumi stack ls
NAME                                      LAST UPDATE              RESOURCE COUNT
mycompany/prod*                            4 hours ago              97
mycompany/staging                          4 hours ago              97
dev                                       n/a                      n/a
```

#### Rename a stack

To rename an existing stack, run `pulumi stack rename `. The new name may be an unqualified stack name or a fully qualified name in the form `//`:

```bash
$ pulumi stack rename production
$ pulumi stack rename myorg/myproject/production
```

Renaming a stack changes the value of the stack name returned to your program (for example, `pulumi.getStack()` in TypeScript/JavaScript or `pulumi.get_stack()` in Python). If that value is used to name any resources, the next `pulumi up` will attempt to replace those resources. Review the proposed changes carefully before proceeding, and consider whether a rename is the right operation or whether you should create a new stack instead.

#### Cross-project renames

When the new stack name includes a different project name (for example, renaming from `myorg/old-project/prod` to `myorg/new-project/prod`), two additional manual steps are required after running `pulumi stack rename`.

Update the project name in `Pulumi.yaml`. The `name` field in `Pulumi.yaml` must match the project component of the fully qualified stack name. Edit the file to reflect the new project name before running `pulumi up`:

```yaml
    name: new-project  # was: old-project
    runtime: nodejs
```

Update project-namespaced configuration keys. Pulumi configuration keys are scoped by project name. Keys set without an explicit namespace are stored with the project name as the prefix, so a key named `database` in a project called `old-project` is recorded as `old-project:database` inside `Pulumi..yaml`. After a cross-project rename, those keys still carry the old project prefix and will not be visible to the program running under the new project name.

### Unit

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/guides/testing/unit.md)

Pulumi programs are authored in a general-purpose language like TypeScript, Python, Go,.NET, or Java. The full power of that language is available to you, including its tooling, libraries, and testing frameworks.

When running an update, your Pulumi program talks to the Pulumi CLI to orchestrate the deployment. The idea of _unit tests_ is to cut this communication channel and replace the engine with mocks. The mocks answer those commands from within the same OS process, returning placeholder data for each call your program makes.

Because mocks don't do any real work, unit tests run fast. They're also deterministic, since nothing about them depends on the behavior of an external system.

#### Get started

This guide builds a sample test suite against AWS resources, but the same capabilities and workflow apply to any Pulumi provider. To follow along, complete the get-started guide to set up a Pulumi program in the language of your choice.

Unit tests are supported in every general-purpose Pulumi language runtime.

#### Sample program

Instances have a `Name` tag.

Instances must not use an inline `userData` script. They must use a virtual machine image instead.

Instances must not have SSH open to the internet.

Mock-based unit testing needs a general-purpose language runtime, so for declarative Pulumi programs written in YAML or HCL, see integration testing instead.

The program allocates a security group and an instance, and it looks the instance's AMI up with `getAmi` rather than hard-coding one. It also breaks all three of those rules, and the tests you write next catch each one.

#### Install the unit testing framework

Use whichever test framework and assertion library you prefer.

This guide uses Mocha as the test framework, run through tsx so that it executes your TypeScript directly. Install both as development dependencies of your program:

```bash
npm install --save-dev mocha @types/mocha tsx
```

This guide uses Python's built-in `unittest` framework, so there's nothing to install.

This guide uses the built-in `go test` command, along with testify for assertions:

```bash
go get github.com/stretchr/testify/assert
```

This guide uses the NUnit test framework to define and run the tests, and FluentAssertions for assertions. The mocks themselves come from the `Pulumi.Testing` namespace in the Pulumi SDK, so there's no mocking library to add.

Install the corresponding NuGet packages to your program:

```bash
dotnet add package NUnit
dotnet add package NUnit3TestAdapter
dotnet add package FluentAssertions
dotnet add package Microsoft.NET.Test.Sdk
dotnet add package Pulumi
dotnet add package Pulumi.Aws
```

Microsoft.NET.Test.Sdk generates its own Main method, which replaces your program's entry point, so pulumi up would no longer run your program. To keep your program's entry point, add this line to a  in your .csproj:

```xml
<GenerateProgramFile>false</GenerateProgramFile>
```

This guide uses JUnit 5 as the testing framework. Add the following dependencies to your `pom.xml`:

```xml
<dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter-api</artifactId>
    <version>5.10.0</version>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter-engine</artifactId>
    <version>5.10.0</version>
    <scope>test</scope>
</dependency>
```

#### Add the mocks

Mocks stand in for the Pulumi CLI, answering your program from inside the same process. They have two handlers: `newResource` for each resource your program registers, and `call` for each provider function it invokes, which includes the sample program's AMI lookup.

Here is the whole file, followed by a breakdown of each handler.

```python
import pulumi

class MyMocks(pulumi.runtime.Mocks):
    def new_resource(self, args: pulumi.runtime.MockResourceArgs):
        return [args.name + "_id", args.inputs]

    def call(self, args: pulumi.runtime.MockCallArgs):
        if args.token == "aws:ec2/getAmi:getAmi":
            return {
                "id": "ami-0eb1f3cdeeb8eed2a",
                "architecture": "x86_64",
            }
        return {}
```

When returning explicit output properties from `new_resource`, property names must use camelCase (e.g., `"publicIp"`, `"instanceState"`) rather than snake_case. This is because Pulumi uses camelCase for its internal property serialization regardless of the programming language. For example, use `"publicIp"` rather than `"public_ip"`.

```go
import (
	"github.com/pulumi/pulumi/sdk/v3/go/common/resource"
	"github.com/pulumi/pulumi/sdk/v3/go/pulumi"
)

type mocks int

func (mocks) NewResource(args pulumi.MockResourceArgs) (string, resource.PropertyMap, error) {
	return args.Name + "_id", args.Inputs, nil
}

func (mocks) Call(args pulumi.MockCallArgs) (resource.PropertyMap, error) {
	if args.Token == "aws:ec2/getAmi:getAmi" {
		return resource.NewPropertyMapFromMap(map[string]interface{}{
			"id":           "ami-0eb1f3cdeeb8eed2a",
			"architecture": "x86_64",
		}), nil
	}
	return args.Args, nil
}
```

The full mocks interface is defined on the Node.js runtime API reference page.

#### Mocking resources

Input properties, such as `tags`, `userData`, and `ingress`, are set by your program and arrive on the mock's arguments. Returning them unchanged is usually what you want.

Output properties, such as `arn`, `publicIp`, and `instanceState`, are computed by the cloud provider. The mock has to return them explicitly, or they come back undefined.

The tests later in this guide read both kinds, which is why the mock branches on the resource type: each type needs its own set of output properties.

## Projects · Names · Providers

### Projects

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/projects/_index.md)

A Pulumi project is any folder that contains a `Pulumi.yaml` project file. At runtime, the nearest parent folder containing a `Pulumi.yaml` file determines the current project. Projects are created with the `pulumi new` command.

#### The project file (Pulumi.yaml)

The project file specifies which runtime to use and determines where to look for the program that should be executed during deployments. Supported runtimes are `nodejs`, `python`, `dotnet`, `go`, `java`, `yaml`, `hcl`, and `bun`.

Project files also contain metadata about your project. The project file must begin with a capital `P`, although either `.yml` or `.yaml` extension will work.

A typical `Pulumi.yaml` file looks like the following. The `runtime` value depends on the language you choose:

```yaml
name: webserver
runtime: nodejs
description: A minimal Pulumi program.
```

Each language has its own conventions for locating the program's entrypoint. For TypeScript, the working directory should contain a `package.json` file that points to an entrypoint such as `index.ts`. For Python, the entrypoint is a `main.py` file. Go,.NET, and Java follow the conventions of their respective build tools. For HCL, the working directory should contain one or more `.tf` files.

The following are other examples of `Pulumi.yaml` files that define project configurations for other use cases.

#### Compiled languages with a pre-built executable

For Go,.NET, and Java, you can point the runtime at a pre-built executable or assembly with the `binary` option. This skips the build step at deployment time:

```yaml
name: my-project
description: A precompiled Go Pulumi program.
runtime:
  name: go
  options:
    binary: mybinary
```

To build this JAR, see Pre-built JAR files.

#### Inline resources with the YAML runtime

A `Pulumi.yaml` file for a YAML program can include its resources inline:

```yaml
name: my-project
runtime: yaml
resources:
  bucket:
    type: aws:s3:Bucket
```

#### Root-relative paths

The path returned is an absolute path. When using this in resource properties, ensure it's relative to the working directory. This prevents diffs from running the project on multiple machines with different roots.

#### Getting the current project programmatically

The function returns the name of the currently deploying project. This can be useful for naming or tagging resources.

```typescript
const project = pulumi.getProject();
```

To get the name of the currently deploying stack instead, see Getting the current stack programmatically.

#### Stack settings files

Each stack that is created in a project will have a file named `Pulumi..yaml` that contains the configuration specific to this stack. This file typically resides in the root of the project directory.

For stacks that are actively developed by multiple members of a team, the recommended practice is to check them into source control as a means of collaboration. Since secret values are encrypted, it is safe to check in these stack settings. When using ephemeral stacks, the stack settings are typically not checked into source control.

### Names

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/resources/names.md)

Logical name — the name you give the resource in your program. Pulumi uses it for state tracking and URN generation.

Physical name — the name Pulumi assigns in the cloud provider, usually derived from the logical name plus a random suffix.

Physical ID — the identifier the cloud provider returns after creating the resource (e.g., an AWS ARN or a GCP self-link). Exposed as `resource.id`.

URN — a Pulumi-internal globally unique identifier derived from the stack, project, resource type, and logical name. Exposed as `resource.urn`.

The sections below explain each form in detail. For a quick reference on which identity form to use in a given context, see the identity summary table.

Pulumi auto-names most resources by default, using the logical name and a random suffix to construct a unique physical name for a resource. You can provide explicit names to override this default, and you can customize or disable auto-naming globally, per provider, or per resource type.

Be careful when you change a resource's name because changing the name of a resource will create a new resource and delete the old/original resource. If you'd like to rename a resource without destroying the old one, refer to the aliases resource option.

#### Logical names

Every resource managed by Pulumi has a logical name that you specify as an argument to its constructor. For instance, the logical name of this IAM role is `my-role`:

```typescript
let role = new aws.iam.Role("my-role");
```

In Pulumi YAML, you always use the logical name of a resource (e.g., `my-role` in the above) to refer to it. Unlike other languages, Pulumi YAML has no distinct variable names.

A resource's second label is its logical name, so this role's logical name is `my_role`. (`aws_iam_role` requires an assume-role policy. This example and the ones below read it from an `aws_iam_policy_document` data source named `assume_role`, which isn't shown.)

```hcl
resource "aws_iam_role" "my_role" {
  assume_role_policy = data.aws_iam_policy_document.assume_role.json
}
```

The label is also how the rest of the program refers to the resource, as `aws_iam_role.my_role`. To give the resource a logical name that differs from its label — to match the `my-role` the other languages use here, for instance — set `name` in the resource's `pulumi` block:

```hcl
resource "aws_iam_role" "my_role" {
  assume_role_policy = data.aws_iam_policy_document.assume_role.json

  pulumi {
    name = "my-role"
  }
}
```

As a default prefix for the resource’s physical name, assigned by the cloud provider.

To construct the Uniform Resource Name (URN) used to track the resource across updates.

Pulumi uses the logical name to track the identity of a resource through multiple deployments of the same program and uses it to choose between creating new resources or updating existing ones.

The variable names assigned to resource objects are not used for either logical or physical resource naming. The variable only refers to that resource in the program. For example, in this code:

```typescript
var foo = new aws.Thing("my-thing");
```

The variable name `foo` has no bearing at all on the resulting infrastructure. You could change it to another name, run `pulumi up`, and the result would be no changes. The only exception is if you export that variable, in which case the name of the export would change to the new name.

#### Physical names and auto-naming

A resource’s logical and physical names may not match. In fact, most physical resource names in Pulumi are, by default, auto-named. As a result, even if your IAM role has a logical name of `my-role`, the physical name will typically look something like `my-role-d7c2fa0`. The suffix appended to the end of the name is random.

It ensures that two stacks for the same project can be deployed without their resources colliding. The suffix lets you create multiple instances of your project — many development or testing stacks, for example, or a deployment in a new region.

### Providers

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/providers/_index.md)

A resource provider handles communications with a cloud or SaaS service to create, read, update, and delete the resources you define in your Pulumi programs.

Providers are composed of two parts: an executable, which makes the actual call to the cloud provider's API, and an SDK, which allows you to consume the provider in the language of your Pulumi program. When you run your Pulumi program, Pulumi passes your code to a language host such as Node.js, waits to be notified of resource registrations, assembles a model of your desired state, and calls on the provider executable to produce that state. The resource provider translates those requests into API calls to the cloud service. To see how providers fit into the larger picture, see How Pulumi IaC works.

Providers are a specific type of plugin called a resource plugin.

#### Types of providers

Bridged providers take a Terraform or OpenTofu provider as an underlying dependency and use the Pulumi Terraform Bridge to translate the underlying provider's schema into a Pulumi schema. The AWS and Google Cloud providers are examples.

Native providers are not bridged. They are generated from a cloud or service's API specification, which produces both the resource definitions and the CRUD calls that manage those resources. The Azure Native and Kubernetes providers are examples.

Some providers are also parameterized providers, accepting parameters at install time to generate a local SDK in the language of your Pulumi program. The Any Terraform Provider is a parameterized bridged provider that can wrap any Terraform or OpenTofu provider, even ones without a pre-built Pulumi package. The Azure Native provider supports parameters to generate an SDK that targets a specific Azure API version, useful because Azure publishes many API versions for a given service, and the Kubernetes provider uses them to generate typed SDKs for custom resource definitions. See Installing a Parameterized Provider for details.

Pulumi also supports dynamic providers in TypeScript and Python, which let you declare custom resources inline within a Pulumi program without authoring or installing a separate provider package.

The Pulumi Registry is the catalog of publicly available providers. Together, bridging, native generation, parameterization, and dynamic providers let a Pulumi program reach the full breadth of the infrastructure-as-code ecosystem and extend it with capabilities like API-version-specific SDKs and inline custom resource declarations.

Some organizations also maintain their own private providers, though this is relatively uncommon. More commonly, organizations using Pulumi build components that consume one or more providers to create reusable abstractions, and distribute those components through Pulumi IDP.

#### Installing providers

Adding a reference to a provider's SDK using a package manager in the language of your Pulumi program (e.g., npm in Node.js). This method is more common and is used for nearly all packages in the Pulumi Registry.

Using the `pulumi package add` command. This method is most commonly used for parameterized providers, such as the Any Terraform Provider. The `pulumi package add` command generates a local SDK on disk (as opposed to downloading a pre-generated SDK from a package feed like npm) and allows you to consume any provider in the OpenTofu registry (or any Terraform-registry-compatible source) in your Pulumi program, even if there is no corresponding provider in the Pulumi Registry.

#### Installing a provider via a package manager

After installing the provider using your package manager, you reference the provider in your Pulumi program to define the desired state of the resources for that provider. The first time you run `pulumi preview` or `pulumi up`, the Pulumi CLI installs any required providers that are not already in your plugin cache.

## Resources · Components · All

### Resources

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/resources/_index.md)

Resources represent the fundamental units that make up your cloud infrastructure, such as a compute instance, a storage bucket, or a Kubernetes cluster.

`CustomResource`: A custom resource is a cloud resource managed by a resource provider such as AWS, Microsoft Azure, Google Cloud or Kubernetes.

`ComponentResource`: A component resource is a logical grouping of other resources that creates a larger, higher-level abstraction that encapsulates its implementation details.

A resource’s desired state is declared by constructing an instance of the resource:

```typescript
let res = new Resource(name, args, options);
```

All resources have a required `name` argument, which must be unique across resources of the same kind in a `stack`. This *logical name* influences the *physical name* assigned by your infrastructure’s cloud provider. Pulumi auto-names physical resources by default, so the physical name and the logical name may differ. This auto-naming behavior can be overridden, if required.

The `args` argument is an object with a set of named property input values that are used to initialize the resource. These can be normal raw values—such as strings, integers, lists, and maps—or outputs from other resources. Each resource has a number of named input properties that control the behavior of the resulting infrastructure. To determine what arguments a resource supports, refer to that resource’s API documentation in the Registry.

The `options` argument is optional, but lets you control certain aspects of the resource. For example, you can show explicit dependencies, use a custom provider configuration, or import existing infrastructure.

#### Related topics

Resource Names - Learn more about resource names and how to use them.

Resource Options - Learn how to use resource options to modify the way that resources are managed by Pulumi.

Components - Learn what a component resource is, how to author a new component resource, how to create child resources, and more.

Providers - Learn how a resource provider handles communications with a cloud service to create, read, update, and delete the resources you define in your Pulumi programs.

Dynamic Providers - Learn how to use dynamic providers and use cases for them.

Getter Functions - Learn how a Pulumi resource uses its `get` function to retrieve a reference to an existing instance of the resource.

Provider Functions - Learn how to use the functions included with Pulumi packages.

### Components

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/components/_index.md)

A component is a logical grouping of Pulumi resources that is exposed as a single Pulumi resource. Components encapsulate related resources and their configuration, letting consumers create complex infrastructure through a simple, well-defined interface—without needing to know the implementation details.

A component can live anywhere code lives: defined inline in a Pulumi program, shared through a language-ecosystem library, or distributed as part of a Pulumi package whose plugin lets it be consumed from any Pulumi language. Pulumi packages are the most common distribution format for components intended for broad reuse, and a single package can contain multiple components alongside custom resources and functions — but a component is not required to be part of a package.

`awsx.ec2.Vpc` — creates a complete VPC with subnets, route tables, and gateways preconfigured to AWS best practices.

`awsx.ecs.FargateService` — creates an ECS service for Fargate and, optionally, its task definition.

`awsx.ecr.Repository` — creates an ECR repository with image scanning and lifecycle policies.

An `AcmeCorpVirtualMachine` component that enforces your company's tagging requirements on every VM it creates.

A `SecureS3Bucket` component that bakes in encryption, versioning, and access logging so consumers get a compliant bucket by default.

Platform teams can use components to codify infrastructure best practices, security policies, and compliance requirements as reusable building blocks. When published to the Pulumi IDP Private Registry, packages containing components become discoverable across the organization and can be consumed by any team without needing to understand the underlying implementation.

Components are analogous to Terraform modules and AWS CDK Constructs. Pulumi also lets you consume Terraform modules and CDK constructs directly in your Pulumi programs. See Use a Terraform Module and Pulumi CDK Adapter.

#### Consuming components

How you consume a component depends on how it has been distributed.

#### Local components

Components that live in the same repository as your Pulumi program are consumed by importing or referencing the class using your language's standard import mechanism—no additional installation steps are needed.

#### Native language packages

Some components are distributed as native language packages—standard packages published to a language registry (npm, PyPI, NuGet, Maven, etc.) without a Pulumi plugin. Because they have no cross-language support, they can only be consumed in the language in which they were authored. Add them to your project via your native package manager:

```bash
npm install @my-org/my-component
```

The equivalent is a plain HCL module, consumable only from HCL. No package manager is involved: name the module's source and `pulumi install` fetches it, caching it under `/.pulumi/modules/`.

```hcl
module "my_component" {
  source = "github.com/my-org/my-component"
}
```

#### Pulumi packages without pre-published SDKs

Components distributed as Pulumi packages can be consumed in any language using the `pulumi package add` command. Pulumi generates an SDK for your language on-the-fly and wires it into your project:

```bash
pulumi package add github.com/my-org/my-component@v1.0.0
```

Under the hood, Pulumi fetches the package source (e.g. from GitHub), generates a local SDK from the component's schema, and makes the generated SDK available for import in your program.

Runtime requirements: because Pulumi generates the SDK from a live plugin, the plugin must be executable on your machine. The requirements are the same as for any Pulumi program written in the plugin's authoring language — see the language SDK docs for the toolchain each language expects.

You can also point `pulumi package add` at a local directory instead of a Git URL — useful for monorepos, rapid iteration, or components that don't need to be published:

```bash
pulumi package add /path/to/local/secure-s3-component
```

Pulumi identifies the folder as a component package and follows the same steps as above, reading the schema from disk instead of fetching it from a Git repository.

#### Pulumi packages with pre-published SDKs

Some Pulumi packages have pre-generated SDKs published for each language, allowing consumers to install them directly via their native package manager without running `pulumi package add`. Because the SDK is already compiled and published, no additional runtime is required beyond your own language toolchain. Pulumi-published packages such as AWSx are distributed this way. Your organization may also opt to publish SDKs for each language; see Pre-publishing SDKs.

### All

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/inputs-outputs/all.md)

If you need to access and use multiple outputs together, the `all` function acts like an `apply` across many resources, allowing you to retrieve and use multiple outputs at the same time. The `all` function waits for all output values to become available and then provides them as _plain values_ to the function.

This can be used to compute an entirely new output value, such as creating a new string by adding or concatenating outputs from two different resources together, or by creating a new data structure that uses their values. Just like with `apply`, the result of `all` is itself an Output.

Creating resources inside an `all` callback should be avoided whenever possible. Resources created inside `all` will not appear in `pulumi preview` unless all output values are already known. This means the preview output may not match the actual changes when `pulumi up` is run, making it difficult to understand what changes will be made to your infrastructure.

If you need to create a resource that depends on output values, pass the outputs directly as inputs to the resource instead of using `all`. Pulumi will automatically handle the dependency tracking and ensure resources are created in the correct order.

#### Creating a new string

Outputs that return to the engine as strings cannot be used directly in operations such as string concatenation until the output value has returned to Pulumi. In these scenarios, you'll need to wait for the value to return using `apply`.

To demonstrate, let’s say you have created a server resource and a database resource, and their output values are as follows:

```python
# Example outputs for the server resource
{
    "name": "myDbServer",
    "ipAddress": "10.0.0.0/24"
}

# Example outputs for the database resource
{
    "name": "myExampleDatabase",
    "engine": "sql-db"
}
```

From the outputs of these resources, you want to create a database connection string that uses the following format:

```bash
Server=tcp:<YourServerName>.database.windows.net;initial catalog=<YourDatabaseName>;
```

The `all` function works by returning an output that represents the combination of multiple outputs. Based on the example output values provided above, the final value of the generated connection string will resemble the following:

```bash
Server=tcp:myDbServer.database.windows.net;initial catalog=myExampleDatabase;
```

YAML and HCL have no `all` function, and don't need one. Reference several outputs in one expression, and Pulumi resolves it once they're all known:

```yaml
variables:
  connectionString: Server=tcp:${sqlServer.name}.database.windows.net;initial catalog=${database.name};
```

#### Using string interpolation

You can use string interpolation to do things like export a stack output or provide a dynamically computed string as a new resource argument. For a full reference of the interpolation helpers available in each language, see Using output helpers.

## State and backends · Apply · Inputs outputs

### State and backends

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/state-and-backends.md)

Pulumi stores metadata about your infrastructure so that it can manage your cloud resources. This metadata is called _state_. Each stack has its own state, and state is how Pulumi knows when and how to create, read, delete, or update cloud resources.

Pulumi stores state in a _backend_ of your choosing. A backend is an API and storage endpoint used by the CLI to coordinate updates, and read and write stack state whenever appropriate. Backend options include Pulumi Cloud — a secure, reliable hosted application with policies and safeguards for team collaboration — along with object storage in AWS S3, Microsoft Azure Blob Storage, Google Cloud Storage, any AWS S3 compatible server such as Minio or Ceph, a PostgreSQL database, or a local filesystem.

The default experience is to use the hosted Pulumi Cloud, which takes care of the state and backend details for you. Conversely, when using cloud storage or a local filesystem as your backend, you gain control over where your state is located at the expense of having to handle security, state management, auditing, and other concerns Pulumi Cloud would otherwise handle for you.

Pulumi state does not include your cloud credentials. Credentials are kept local to your client — wherever the CLI runs — even when using the managed Pulumi Cloud backend. Pulumi _does_ store configuration and secrets, but encrypts those secrets using your chosen encryption provider. To learn more, see Configuration and secrets.

#### Choosing a state backend

Pulumi Cloud: a managed backend using the online or self-hosted Pulumi Cloud application. Pulumi Cloud is the default backend: after installing the CLI, the CLI prompts you to sign in the first time you run `pulumi login`.

DIY backend: a "Do It Yourself" backend that stores state in an object store you manage—AWS S3, Azure Blob Storage, Google Cloud Storage, an S3-compatible server such as Minio or Ceph, a PostgreSQL database, or your local filesystem.

Pulumi's SDK works with all backends, although some details differ between them. For a full comparison of the two options—including the operational concerns each one entails—see Pulumi Cloud vs. OSS. For DIY backend setup instructions, see Using a DIY backend.

#### Logging into and out of state backends

The `login` command logs you into a backend:

```sh
$ pulumi login
```

The `logout` command logs you out of the current backend.

```sh
$ pulumi logout
```

This removes the credentials for the current backend from `/.pulumi/credentials.json`, and you must log in again before performing any further stack or state operations. To remove credentials for all backends at once, use `pulumi logout --all`.

To change backends, run `pulumi logout` followed by `pulumi login`.

When you're logged out, the basic form of `login` uses Pulumi Cloud by default. When you're already logged in, it stays on the current backend. If you wish to log in to a specific backend, pass the backend-specific URL as the sole argument:

```sh
$ pulumi login <backend-url>
```

Set the `PULUMI_BACKEND_URL` environment variable.

Set the `backend` property in the project's `Pulumi.yaml` config file:

```yaml
name: my-project
runtime: nodejs
backend:
  url: <backend-url>
```

If you forget to log in, Pulumi prompts you automatically before you do anything that requires stacks or state.

After logging in, your credentials are recorded in the `/.pulumi/credentials.json` file, and all later operations use the chosen backend. From time to time, Pulumi prints a helpful URL to your update or stack pages. For example, after an update completes, it prints a link to that update's details. You can always go there to see a full history of updates.

If you ever want to check what user is logged in, use the `whoami` command. To additionally see what backend is currently being used, pass the `--verbose` (or `-v`) flag:

```sh
$ pulumi whoami -v
User: <your-username>
Backend URL: https://app.pulumi.com/<your-username>
```

### Apply

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/inputs-outputs/apply.md)

The `apply` method is used to access the plain value of a single output and perform operations on it. Because outputs are asynchronous values that only become known after a resource has finished provisioning, you cannot directly access or manipulate their values using standard language operations (like printing or string concatenation). The `apply` method solves this by waiting for the output value to become available and then executing a function with that plain value.

Printing output values for debugging Pulumi programs

Accessing nested values in complex types (outputs that are objects or dictionaries)

Transforming an output by referencing its plain value

Converting inputs to outputs to call `apply` on a value typed as `Input`

The `apply` method is designed for accessing single output values. If you need to access multiple output values across multiple resources, use Pulumi's `all` method instead.

Seeing placeholder text like `Calling [toString] on an [Output] is not supported` in a log line, a generated file, or a resource property instead of the value you expected? See Output value errors for a rundown of this and other symptoms of treating an output as if it were already a plain value.

Creating resources inside an `apply` should be avoided whenever possible. Resources created inside `apply` will not appear in `pulumi preview` unless the output's value is already known. This means the preview output may not match the actual changes when `pulumi up` is run, making it difficult to understand what changes will be made to your infrastructure.

If you need to create a resource that depends on an output value, pass the output directly as an input to the resource instead of using `apply`. Pulumi will automatically handle the dependency tracking and ensure resources are created in the correct order.

You cannot create stack outputs (using `export` in TypeScript/JavaScript, `pulumi.export()` in Python, `ctx.Export()` in Go, etc.) inside an `apply`. Stack outputs must be created at the top level of your Pulumi program. If you need to export a value that depends on an output, you can export the output directly—Pulumi will automatically handle resolving the value when the stack output is accessed.

YAML and HCL have no `apply` method, and don't need one. Reference an output directly, such as `${myResource.myProperty}` in YAML or `aws_s3_bucket.site.arn` in HCL, and Pulumi resolves the value once it's known and tracks the dependency.

However, if you run the program as shown with `pulumi up`, you will receive something like the following CLI output:

```bash
# Example CLI output (truncated)
Diagnostics:
  pulumi:pulumi:Stack (aws-js-dev):
    OutputImpl {
      __pulumiOutput: true,
      resources: [Function (anonymous)],
      allResources: [Function (anonymous)],
      isKnown: Promise { <pending> },
      isSecret: Promise { <pending> },
      promise: [Function (anonymous)],
      toString: [Function (anonymous)],
      toJSON: [Function (anonymous)]
    }
```

This is where comes into play: When a Pulumi program is executed with `pulumi up`, the function will wait for the resource to be created and for its properties to be resolved before printing the desired value of the property.

The function `ApplyT` spawns a goroutine to await the availability of the implicated dependencies. Its callback can also return an error, which fails the update; see Handling errors in apply for the details and for the cancellation-aware variant.

### Inputs outputs

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/inputs-outputs/_index.md)

Pulumi resources use special types to define their properties, called Inputs and Outputs. These special Pulumi types wrap "plain" values like strings or integers, and are what allow Pulumi to declaratively manage your infrastructure resources.

Pulumi IaC programs use special types called inputs and outputs to keep track of the dependencies between resources. Inputs and outputs, combined with your Pulumi stack's state file, are what allow Pulumi IaC programs to be _declarative_. In other words, you only need to tell Pulumi the desired state of your resources, and Pulumi figures out what needs to change, and in what order those operations need to happen, to turn your declared desired state into the actual state of your resources.

Inputs are values that you _can_ supply to a resource. Inputs may be required or optional: For example, the `vpcId` input is required on the `aws.ec2.Subnet` resource because a subnet must belong to a particular VPC. In contrast, the `forceDestroy` attribute on an `aws.s3.Bucket` resource (which allows you to delete a bucket that has objects in it) is optional and defaults to `false`.

When specifying inputs to a Pulumi resource, you can always use the plain version of the type. For example, any input that is defined as `pulumi.Input` will accept a plain `string` value.

Outputs are values that are only known after a resource is created. For example, if you are creating an `aws.ec2.Vpc` resource, the VPC ID is an output — you cannot choose this value, and AWS only reports it after the VPC is created.

When running `pulumi up`, Pulumi ensures that no subnets are created until the VPC has been created and its VPC ID is known. If you are running your Pulumi program for the first time, this means Pulumi waits until the VPC is created. If you ran your program before and are now adding an additional subnet, that subnet will be created immediately because the VPC ID is already known. (The value is stored in your Pulumi state file.)

If you were running a `pulumi destroy` command to delete all the resources in your program, Pulumi would ensure that the VPC is not deleted until _all_ subnets in your Pulumi program have been deleted.

Most dependencies between resources are automatically tracked by virtue of one resource's output being another resource's input. However, there may be other dependencies between resources that are not defined by this output-to-input relationship. For these cases, you can use the `dependsOn` resource option to explicitly define a dependency between resources.

Input and Output types are defined for each supported Pulumi language in the corresponding Pulumi SDK for that language. For example, in TypeScript, the Pulumi Node SDK has definitions for the types `pulumi.Input` and `pulumi.Output`. The Pulumi SDK is typically imported by default whenever you create a new Pulumi program, e.g. with `pulumi new typescript`, `pulumi new python`, etc.

Pulumi inputs and outputs are what allow Pulumi IaC programs to manage your resources declaratively despite being written in imperative, general-purpose programming languages.

In imperative programming, you write step-by-step instructions telling the computer exactly how to perform a task, in the exact order those steps must occur. For example, in a traditional imperative program, you might write code that says "first create a VPC, wait for it to be created, get its ID, then create a subnet using that ID."

## Project file · Helpers · Hooks

### Project file

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/projects/project-file.md)

Every Pulumi program has a project file, `Pulumi.yaml`, which specifies metadata about your project, such as the project name and language runtime. The project file must begin with a capital `P` and have an extension of either `.yml` or `.yaml`.

For Pulumi programs specifically written in Pulumi YAML, the project file not only serves as a configuration and metadata repository but also contains the program's infrastructure definition itself. For instance, `resources`, `variables`, and `outputs` are top-level properties that define your infrastructure. To learn more, see Pulumi YAML.

#### About main

For all languages, `main` can point to a directory to have Pulumi load the program from that directory instead of the directory containing `Pulumi.yaml`.

Some languages also support using `main` to point to a specific file to change what the runtime considers the program entrypoint.

For Node.js projects, `main` can point to a `.ts` or `.js` file and behaves similarly to setting the `main` attribute in `package.json`. When the `main` property is set in `Pulumi.yaml`, it may be omitted from `package.json` (and vice-versa). When it exists in both `Pulumi.yaml` and `package.json`, the value in `Pulumi.yaml` takes precedence.

For Python projects, `main` can point to a module file (e.g., `example.py`) and the file will be passed to `python`.

For.NET projects, `main` can point to a.NET project file (e.g., `example.csproj`) and the file will be passed to `dotnet run`.

For YAML projects, `main` can point to another YAML file (it must be named `Main.yaml` but it can be in a sub-folder of the project folder) containing the `variables`, `resources`, and `output` properties. The `config` property can exist in either the `Pulumi.yaml` or the referenced file.

For all other languages, the actual filename is ignored, and the system behaves as though `main` referred to the file's containing directory.

#### runtime options

The runtime attribute has an additional property called `options` where you can further specify runtime configuration.

#### About nodeargs

Arguments specified here are passed to `node` when running the Pulumi program. For example, `nodeargs: "--trace-warnings"` will result in `node` being invoked as `node --trace-warnings`.

#### About buildTarget

If specified, Go sources in `$CWD` will be compiled with `go build` to the specified path before being run.

If unspecified, Go sources in `$CWD` will be compiled with `go build` to a temporary executable that is deleted after running.

Cannot be specified with the `binary` runtime option.

#### About binary

For Go, cannot be specified with the `buildTarget` runtime option.

For.NET, if not specified, a.NET project in `$CWD` will be invoked with `dotnet run`.

For Java, see Pre-built JAR files to build the JAR.

#### About virtualenv

New Python projects created with `pulumi new` have this option set by default. If not specified, Pulumi invokes the `python3` command it finds on `$PATH` (falling back to `python`) to run the Python program. To use a virtual environment without the `virtualenv` option, run `pulumi` commands (such as `pulumi up`) from an activated virtual environment shell. Or, if using a tool like Pipenv, prefix `pulumi` commands with `pipenv run pulumi...`.

#### packages options

`packages` is a map of package names to either `package add` arguments or structured package declarations. It specifies the packages that the program uses. The command `pulumi install` installs these packages and generates the corresponding SDKs for them.

#### How packages get here

Terraform and OpenTofu providers consumed through the Any Terraform Provider

Components shared from a Git repository or a local directory

Packages that do publish an SDK, such as `@pulumi/aws` on npm or `pulumi-aws` on PyPI, are installed with your language's package manager and don't appear here. For more on the difference, see Consuming packages.

Commit `Pulumi.yaml` to source control. When a teammate or CI job checks out the project, `pulumi install` reads this section and regenerates each local SDK, so everyone builds against the same package versions. To upgrade a package, re-run `pulumi package add` with the new version. See Updating local SDKs.

#### String shorthand

Each package value can be a plain string in the same format as the argument to `pulumi package add`, for example `"aws@6.0.0"`. The string is split on `@` into a source and optional version. `pulumi package add` writes this form whenever a package needs no parameters (unless every existing entry already uses the structured form), as with a component added from a Git repository or a local directory:

```yaml
packages:
  # Added with: pulumi package add https://github.com/my-org/static-page@v1.0.0
  static-page: https://github.com/my-org/static-page@v1.0.0
  # Added with: pulumi package add ./components/networking
  networking: ./components/networking
```

### Helpers

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/inputs-outputs/helpers.md)

Pulumi's SDKs include helper functions designed for the most common output manipulation tasks: constructing strings from output values and working with JSON. These helpers wrap `apply`, which transforms the value inside a single output, and `all`, which combines several outputs into one, but expose a more concise interface that closely mirrors each language's native string and JSON facilities.

Use a helper when you need to build a string from one or more outputs or serialize a data structure that contains outputs to JSON. Use `apply` or `all` directly when the transformation you need goes beyond building a string or converting to and from JSON.

#### String interpolation

Pulumi's string interpolation helpers let you construct a string from one or more output values without calling `apply` or `all` explicitly. The helpers work for both a single output and multiple outputs, so they serve as a shorthand regardless of how many values you are combining.

`pulumi.concat()` — Concatenates a list of strings and outputs into a single `Output`. Useful when you are building a string from a dynamic list of values rather than a fixed template.

`pulumi.Output.format()` — Works like Python's `str.format()`, accepting a format string with positional or keyword placeholders. This is the most idiomatic option for Python programs.

`pulumi.Output.concat()` — Concatenates a list of strings and outputs into a single `Output[str]`.

`pulumi.Sprintf()` — Works like Go's `fmt.Sprintf()`, accepting a format string and a variadic list of arguments that may be plain values or Pulumi outputs. Returns a `pulumi.StringOutput`.

`Output.Format()` — Works like C#'s interpolated string syntax. Pass a C# interpolated string containing `Output` values, and `Output.Format` returns a single `Output`.

`Output.format()` — Works like Java's `String.format()`, accepting a format string with `%s` placeholders and a list of arguments that may be plain values or Pulumi outputs. Returns an `Output`.

Pulumi YAML supports string interpolation natively. Use `${...}` syntax directly within any string value to reference resource outputs or variables:

```yaml
outputs:
  s3Url: s3://${bucket.id}/${bucketObject.key}
```

#### JSON helpers

Many cloud resources accept JSON strings as inputs — IAM policies, Lambda function configurations, S3 bucket policies, and others. Pulumi's JSON helpers let you work with data structures that contain outputs without needing to call `apply` manually to extract the underlying values.

#### Converting outputs to JSON strings

If you need to produce a JSON string from a data structure that contains one or more output values, use one of the JSON stringify helpers. These helpers accept a mix of plain values and Pulumi outputs, serialize the entire structure to JSON, and return an `Output` suitable for passing to another resource as an input.

`pulumi.jsonStringify()` — Accepts a value or output object and returns an `Output` of its JSON representation. Equivalent in behavior to `JSON.stringify()`.

`pulumi.Output.json_dumps()` — Accepts a value or output and returns an `Output[str]` of its JSON representation. Equivalent in behavior to `json.dumps()`.

`pulumi.JSONMarshal()` — Accepts a `pulumi.Input` value and marshals it to a JSON string output using Go's `encoding/json` package.

`Output.JsonSerialize()` — Accepts an `Output` and returns an `Output` of its JSON representation using `System.Text.Json`.

`fn::toJSON` — Converts a value into its JSON representation. Because Pulumi YAML resolves resource outputs automatically, you can pass values that reference other resources directly, without an `apply`-style helper.

Java has no JSON stringify helper. Use `apply` with a JSON library such as Jackson or Gson to serialize output values to a JSON string.

#### Converting JSON strings to outputs

If you have an output in the form of a JSON string and need to read individual fields from it or pass it to a function that expects a plain object, use one of the JSON parse helpers. These accept an output containing a JSON string and return a deserialized output.

`pulumi.jsonParse()` — Accepts an `Output` and returns an `Output` of the parsed value. Equivalent in behavior to `JSON.parse()`.

`pulumi.Output.json_loads()` — Accepts an `Output[str]` and returns a deserialized output. Equivalent in behavior to `json.loads()`.

`pulumi.JSONUnmarshal()` — Accepts a `pulumi.StringInput` containing JSON and returns a `pulumi.AnyOutput` of the deserialized value using Go's `encoding/json` package.

`Output.JsonDeserialize()` — Accepts an `Output` containing JSON and returns an `Output` of the deserialized value using `System.Text.Json`.

### Hooks

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/resources/options/hooks.md)

The `hooks` resource option provides a set of resource hooks linked to a resource. Hooks are used to execute custom logic at specific points in the resource lifecycle, such as before or after creation, update, or deletion.

Resource hooks are available in TypeScript, JavaScript, Python, Go, and.NET.

Create hooks* are called before or after a resource is created. This may occur during the initial creation of a resource or when a resource requires replacement, for example because of a change to an immutable property.

Update hooks* are called before or after a resource is updated in-place.

Delete hooks* are called before or after a resource is deleted. This may occur during the deletion of a resource due to a `destroy` or that resource's removal from the program, or as part of a resource replacement, for example because of a change to an immutable property.

Alongside these before and after hooks, error hooks run when a resource operation fails and can ask the engine to retry it.

Before Pulumi v3.238.0, after hooks that returned an error logged a warning and the deployment continued. Starting with v3.238.0, an after-hook failure fails the deployment by default. Use the `ignoreErrors` hook option to restore the previous behavior, or pass `--continue-on-error` to `pulumi up`/`pulumi destroy` to keep processing other resources after a hook failure.

#### Ignoring hook errors

By default, when any hook (before or after) returns an error, the Pulumi deployment fails. For after hooks, the underlying resource operation has already succeeded by the time the hook runs, so its result is recorded in the state before the deployment fails.

If a hook failure should not be treated as fatal — for example, a best-effort notification or audit step — set the `ignoreErrors` option when constructing the hook. Errors from that hook are logged as warnings and the deployment continues.

```typescript
import * as pulumi from "@pulumi/pulumi";

const notifyHook = new pulumi.ResourceHook("notify", async args => {
    // Best-effort notification. Failures here should not fail the deployment.
    await sendNotification(args);
}, {
    ignoreErrors: true,
});
```

To keep applying other resources after a hook failure on a single update, you can also run `pulumi up` (or `pulumi destroy`) with the `--continue-on-error` flag. This applies to the whole deployment, not only to hooks.

#### Deletions and delete hooks

Deleting some resources with `pulumi up`. When removing resources from your program, first remove *only* the resources you wish to delete, *leaving any delete hooks in place*. On the next `pulumi up`, Pulumi deletes the resources and runs any relevant delete hooks. Once this operation is complete, you can then remove the delete hooks from your program.

Deleting a whole stack with `pulumi destroy`. You must pass the `--run-program` flag to instruct Pulumi to run your program and register any hooks that are to be executed. If Pulumi detects that you are trying to `destroy` a stack that contains hooks _without_ the `--run-program` flag, it fails with an error. See Running your program on refresh and destroy for other situations where the flag is useful.

## Parent · Aliases · Dynamic providers

### Parent

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/resources/options/parent.md)

The child inherits additional resource options from its parent.

The Pulumi CLI shows the parent/child hierarchy in CLI output.

By default, resources are parented to the implicitly created `pulumi:pulumi:Stack` resource which is at the root of all Pulumi stacks. The most common use of explicitly setting the `parent` property is when authoring a Component Resource. Resources that are part of a component should be explicitly parented to the component itself. This ensures that all resources within a component share desirable lifecycle behavior. You can also create multiple levels of nesting within a component to improve the visual display in the CLI.

#### Parent relationships in the CLI

Specifying a resource's parent can help visually organize resources in the CLI. For example, the following `pulumi up` output shows an AWS Virtual Private Cloud (VPC) with two child subnets (and also shows the VPC's child relationship to the implicit `pulumi:pulumi:Stack` resource):

```bash
Previewing update (dev):

    Type                    Name                             Plan
    pulumi:pulumi:Stack     parent-demo-dev
+   ├─ aws:ec2:Vpc          default-vpc-866580ff             create
+   │  ├─ aws:ec2:Subnet    default-vpc-866580ff-public-1    create
+   │  └─ aws:ec2:Subnet    default-vpc-866580ff-public-0    create
```

#### Inherited resource options

A child resource inherits the following resource options from its `parent` unless the child sets the option explicitly. This is the complete list; other resource options are not inherited.

`provider`: Child resources inherit their parent's provider to ensure that child resources are created in the same cloud context (account, region, etc.) as their parent.

`aliases`: Aliases are inherited so that changing the type of a parent resource correctly changes the qualified type of a child resource, and changing the name of a parent resource correctly changes the name prefix of child resources.

`protect`: Child resources inherit their parent's protection bit to ensure that deletions execute correctly. Children are deleted before their parent, so inheriting protection ensures that if a parent is marked as protected, none of its children will be deleted (because deleting the protected parent would fail).

`retainOnDelete`: Child resources inherit their parent's `retainOnDelete` so that the resources inside a retained component are retained too. Setting `retainOnDelete` on a component resource has no effect on the component itself, which has no physical infrastructure to keep, but it applies to every child that doesn't set the option explicitly. A child can set `retainOnDelete: false` to opt out.

`transforms`: Transforms applied to a parent will run on the parent and on all child resources. This allows a transform to be applied to a component to intercept and modify any resources created by its children. As a special case, Stack transforms will be applied to *all* resources (since all resources ultimately are parented directly or indirectly by the root stack resource).

`transformations`: Transformations applied to a parent will run on the parent and on all child resources. This allows a transformation to be applied to a component to intercept and modify any resources created by its children. As a special case, Stack transformations will be applied to *all* resources (since all resources ultimately are parented directly or indirectly by the root stack resource). Prefer `transforms` over `transformations` as the latter is deprecated.

`deletedWith`: Child resources inherit their parent's `deletedWith` so that when a parent is being removed alongside the resource named in its `deletedWith`, child deletions are skipped as well. This matches how containing resources (such as a Kubernetes namespace or a cloud resource group) cascade-delete their contents in the backing provider — individual child deletes are unnecessary, and skipping them also speeds up `pulumi destroy`.

The Pulumi engine, not the language SDK, applies inheritance for `provider`, `protect`, `retainOnDelete`, and `deletedWith`. As a result, SDK source code is not a reliable way to tell which options a child inherits.

### Aliases

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/resources/options/aliases.md)

The `aliases` resource option provides a list of aliases for a resource or component resource. If you’re changing the name, type, or parent path of a resource or component resource, you can add the old name to the list of aliases for a resource to ensure that existing resources will be migrated to the new name instead of being deleted and replaced with the new named resource.

Aliases are frequently used when refactoring Pulumi programs.

For example, imagine we change a database resource’s name from `old-name-for-db` to `new-name-for-db`. By default, when we run `pulumi up`, we see that the old resource is deleted and the new one created. If we annotate that resource with the aliases option, however, the resource is updated in-place. Pulumi identifies resources by their URN, which encodes the resource name, so the alias tells Pulumi to treat the old URN as equivalent to the new one:

```typescript
let db = new Database("new-name-for-db", {/*...*/},
    { aliases: [{ name: "old-name-for-db" }] });
```

HCL also supports Terraform's standard `moved` blocks for renaming resources.

The aliases option accepts a list of old identifiers. If a resource has been renamed multiple times, it can have many aliases. The list of aliases may contain old `Alias` objects and/or old resource URNs.

In HCL, a plain string alias must be a full URN; to alias by name alone, use the object form `{ name = "..." }`.

#### Aliasing by parent

If a resource was moved to a different parent component resource, use the `parent` field to reference the old parent resource so that Pulumi can map the old URN to the new one:

```typescript
let db = new Database("db", {/*...*/},
    { aliases: [{ parent: oldParentResource }] });
```

In HCL, the old parent is identified by its URN (`parent_urn`) rather than by a resource reference. Use `{ no_parent = true }` to alias a resource that previously had no parent.

#### Aliasing by stack and project

If a resource was moved from another stack or project, use the `stack` and/or `project` fields to refer to the old identity:

```typescript
let db = new Database("db", {/*...*/},
    { aliases: [{ stack: "old-stack", project: "old-project" }] });
```

#### Aliasing by type

If a resource's type was changed (for example, when migrating to a different provider resource type), use the `type` field to specify the old type:

```typescript
let db = new Database("db", {/*...*/},
    { aliases: [{ type: "aws:rds/instance:Instance" }] });
```

Aliases are implicitly inherited from a parent so that if a parent is moved (new name, new type, etc.) all children will also be aliased appropriately. This includes both updating the parent type in the qualified type in the child's URN, as well as updating the child name prefix if the name starts with the parent name. If there are aliases for both the parent and the child, all combinations of parent and child aliases are computed, allowing any combination of these previous parent and child identities to be treated as the same as the new identity. This process is inherited through any number of levels of parent/child relationships.

Once a resource has been migrated on all stacks, the alias can be removed from the resource declaration.

#### See also

Refactoring with aliases — a workflow guide for the most common refactors (renames, re-parenting, wrapping resources in a component, type changes, and cross-stack moves) and how to retire an alias once every stack has rolled forward.

### Dynamic providers

[Source · pulumi/docs](https://github.com/pulumi/docs/blob/master/content/docs/iac/concepts/providers/dynamic-providers.md)

The dynamic resource provider construct can be used to build a local provider for simple APIs and use-cases. Dynamic resource providers are only able to be used in Pulumi programs written in the same language as the dynamic resource provider. But, they are lighter weight than custom providers and for many use-cases are sufficient to leverage the Pulumi state model. For more sophisticated APIs, one can create a bridged or native provider.

Dynamic providers are supported only in TypeScript and Python.

A dynamic provider is often not the best tool for the job. An existing provider, Any Terraform Provider, or the Command Provider is frequently a better fit. Before authoring one, work through the decision diagram in the guide to confirm you actually need one.

You want to create some new custom resource types.

You want to use a cloud provider that Pulumi doesn't support.

All dynamic providers must conform to certain interface requirements. You must at least implement the `create` function but, in practice, you will probably also want to implement the `update` and `delete` functions as well. For the full interface, see Author a Dynamic Provider.

For example, if creating a dynamic resource provider for WordPress, you would probably want to create new blogs, update existing blogs, and destroy them. The mechanics of how these operations happen would be essentially the same as if you used one of the standard resource providers. The difference is that the calls that would've been made on the standard resource provider by the Pulumi engine would now be made on your dynamic resource provider and it, in turn, would make the API calls to WordPress.

Dynamic providers are defined by first implementing the `pulumi.dynamic.ResourceProvider` interface. This interface supports all CRUD operations, but only the create function is required. A minimal implementation might look like this:

```typescript
const myProvider: pulumi.dynamic.ResourceProvider = {
    async create(inputs) {
        return { id: "foo", outs: {}};
    }
}
```

Extend `pulumi.dynamic.Resource`, which is a subclass of `pulumi.CustomResource`:

```typescript
class MyResource extends pulumi.dynamic.Resource {
    constructor(name: string, props: {}, opts?: pulumi.CustomResourceOptions) {
        super(myProvider, name, props, opts);
    }
}
```

Subclass `pulumi.dynamic.Resource`, which is a subclass of `pulumi.CustomResource`:

```python
from pulumi import ResourceOptions
from pulumi.dynamic import Resource
from typing import Any, Optional

class MyResource(Resource):
    def __init__(self, name: str, props: Any, opts: Optional[ResourceOptions] = None):
         super().__init__(MyProvider(), name, props, opts)
```

We can now create instances of the new `MyResource` resource type in our program with `new MyResource("name", args)`, just like we would any custom resource. Pulumi understands how to use the custom provider logic appropriately.

In all cases, Pulumi first calls the check method with the resource arguments to give the provider a chance to verify that the arguments are valid.

If Pulumi determines the resource has not yet been created, it will call the create method on the resource provider interface.

If another Pulumi deployment happens and the resource already exists, Pulumi will call the diff method to determine whether a change can be made in place or whether a replacement is needed.

If a replacement is needed, Pulumi will call create for the new resource and then call delete for the old resource.

If no replacement is needed, Pulumi will call update.

If Pulumi needs to read an existing resource without managing it directly, it will call read. (Note: `read` is not currently implemented for dynamic providers.)

#### How Dynamic Providers Work

Dynamic providers are a flexible and low-level mechanism that allow you to include arbitrary code directly into the deployment process. While most code in a Pulumi program runs while the desired state of the resources is constructed (in other words, as the resource graph is built), the code inside a dynamic provider's implementation, such as `create` or `update`, runs during resource provisioning, while the resource graph is being turned into a set of CRUD operations scheduled against the cloud provider.

These two phases of execution run in separate processes. The construction of a `new MyResource` happens inside the language-specific process running in your Pulumi program. In contrast, your implementations of create or update are executed by a special resource provider binary called, e.g., `pulumi-resource-pulumi-nodejs`. This binary is what actually implements the Pulumi resource provider gRPC interface and it speaks directly to the Pulumi engine.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi/docs contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
