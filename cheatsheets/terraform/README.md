# Terraform Cheat Sheet

Validate inputs, derive resource names and inspect a saved plan without a cloud account.

## Terraform commands

Start in a trusted Terraform root module with an isolated backend and lab credentials. Saved plans, outputs and state can expose secrets. Set restrictive permissions before writing files. An apply with a saved plan proceeds without another confirmation.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://developer.hashicorp.com/terraform/cli/commands) · 36 commands

### Initialize and validate

**Check** · Confirm CLI and provider versions.

```bash
terraform version
```

**Check** · Review top-level commands.

```bash
terraform -help
```

**Check** · Set the working directory before the subcommand.

```bash
terraform -chdir=infra version
```

**Change** · Initialize modules, plugins and the configured backend.

```bash
terraform init
```

**Change** · Prepare an isolated validation directory without connecting to remote state.

```bash
terraform init -backend=false
```

**Change** · Re-resolve allowed versions. Review the lock file diff.

```bash
terraform init -upgrade
```

**Change** · Accept a reviewed backend configuration without migrating existing state.

```bash
terraform init -reconfigure
```

**Check** · Trace provider requirements through modules.

```bash
terraform providers
```

**Change** · Record provider checksums for deployment and development.

```bash
terraform providers lock -platform=linux_amd64 -platform=darwin_arm64
```

**Check** · Fail CI on formatting drift and show the diff.

```bash
terraform fmt -check -recursive -diff
```

**Change** · Rewrite configuration files in canonical form.

```bash
terraform fmt -recursive
```

**Check** · Check consistency after initialization.

```bash
terraform validate
```

**Check** · Return machine-readable diagnostics.

```bash
terraform validate -json
```

**Check** · Print dependency edges in DOT format.

```bash
terraform graph
```

### Plan and deploy

**Check** · Identify available state workspaces.

```bash
terraform workspace list
```

**Check** · Confirm the current state target.

```bash
terraform workspace show
```

**Change** · Create and select an empty workspace with a compatible backend.

```bash
terraform workspace new lab
```

**Change** · Switch subsequent actions to the lab state.

```bash
terraform workspace select lab
```

**Check** · Preview the changes for lab inputs.

```bash
terraform plan -var-file=lab.tfvars
```

**Check** · Distinguish no change, failure and changes by exit codes zero, one and two.

```bash
terraform plan -detailed-exitcode
```

**Change** · Save a reviewable plan after waiting for a lock.

```bash
terraform plan -out=release.plan -lock-timeout=60s
```

**Check** · Review all planned changes, especially replacements.

```bash
terraform show release.plan
```

**Check** · Inspect the plan privately in JSON. Sensitive values can appear unredacted.

```bash
terraform show -json release.plan
```

**Change** · Execute the exact previously approved plan against the same state.

```bash
terraform apply release.plan
```

**Check** · Inspect drift without reconciling remote resources.

```bash
terraform plan -refresh-only
```

**Check** · Preview replacing one resource without making changes.

```bash
terraform plan -replace=aws_instance.web
```

**Check** · Audit a complete teardown without executing it.

```bash
terraform plan -destroy
```

### State and recovery

**Check** · Review root outputs with sensitive values masked.

```bash
terraform output
```

**Check** · Read a known nonsecret scalar.

```bash
terraform output -raw endpoint
```

**Check** · Find fully qualified resource addresses.

```bash
terraform state list
```

**Check** · Inspect a single tracked instance privately.

```bash
terraform state show aws_instance.web
```

**Change** · Save a protected snapshot before maintenance.

```bash
terraform state pull > lab-state-backup.json
```

**Change** · Attach an existing instance to matching configuration. Check the next plan.

```bash
terraform import aws_instance.web i-0123456789abcdef0
```

**Change** · Move the state binding during a coordinated rename.

```bash
terraform state mv aws_instance.web aws_instance.api
```

**Check** · Preview what would become unmanaged.

```bash
terraform state rm -dry-run aws_instance.api
```

**Remove** · Remove the empty lab workspace after switching to another one.

```bash
terraform workspace delete lab
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `variable` | Caller input |
| `locals` | Derived expressions |
| `output` | Value exposed by the module |
| `plan` | Proposed changes |

## Before you start

Terraform CLI 1.3 or later in a fresh directory. This configuration uses local state and no external providers.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `main.tf`

```hcl
variable "environment" {
  type    = string
  default = "test"
  validation {
    condition     = contains(["test", "prod"], var.environment)
    error_message = "Choose test or prod."
  }
}

locals {
  services = toset(["api", "web"])
  names    = { for s in local.services : s => "notes-${var.environment}-${s}" }
}

output "names" {
  value = local.names
}
```

## Prepare and review

```bash
terraform init
terraform fmt -check
terraform validate
terraform plan -var='environment=prod' -out=notes.plan
terraform show notes.plan
```

The plan shows two output entries including `notes-prod-api`. No infrastructure is created. Saved plans can contain input values, so keep them outside version control.

## Exercise the guardrail

```bash
terraform apply notes.plan
terraform output -json names
terraform plan -var='environment=qa'
```

The first command commits the reviewed outputs to local state. The last command should fail validation with the custom message.

## Troubleshooting

**No outputs found** — A plan alone does not update state. Check the current directory and workspace.

**Stale plan** — If state changed, create and inspect a fresh plan before applying.

## Further reading

[Terraform documentation](https://developer.hashicorp.com/terraform/language/values/locals)


## Practice lab

### A rename looks like replacement

In a local practice project rename a resource address and inspect the proposed changes before applying. Compare a plain rename with an explicit moved block. Confirm that the provider identity is stable and distinguish an address change from a replacement caused by an immutable argument.

## Terraform 1.5 language reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Commands · Init · Plan · Apply

### Commands · Init

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/cli/commands/init.mdx)

Hands-on: Try the Terraform: Get Started tutorials. For more in-depth details on the `init` command, check out the Initialize Terraform Configuration tutorial.

The `terraform init` command initializes a working directory containing Terraform configuration files. This is the first command that should be run after writing a new Terraform configuration or cloning an existing one from version control. It is safe to run this command multiple times.

#### Usage

This command performs several different initialization steps in order to prepare the current working directory for use with Terraform. More details on these are in the sections below, but in most cases it is not necessary to worry about these individual steps.

This command is always safe to run multiple times, to bring the working directory up to date with changes in the configuration. Though subsequent runs may give errors, this command will never delete your existing configuration or state.

#### General Options

`-input=true` Ask for input if necessary. If false, will error if input was required.

`-lock=false` Disable locking of state files during state-related operations.

`-lock-timeout=` Override the time Terraform will wait to acquire a state lock. The default is `0s` (zero seconds), which causes immediate failure if the lock is already held by another process.

`-no-color` Disable color codes in the command output.

`-upgrade` Opt to upgrade modules and plugins as part of their respective installation steps. See the sections below for more details.

#### Copy a Source Module

By default, `terraform init` assumes that the working directory already contains a configuration and will attempt to initialize that configuration.

Optionally, init can be run against an empty directory with the `-from-module=MODULE-SOURCE` option, in which case the given module will be copied into the target directory before any other initialization steps are run.

Given a version control source, it can serve as a shorthand for checking out a configuration from version control and then initializing the working directory for it.

If the source refers to an _example_ configuration, it can be copied into a local directory to be used as a basis for a new configuration.

For routine use it is recommended to check out configuration from version control separately, using the version control system's own commands. This way it is possible to pass extra flags to the version control system when necessary, and to perform other preparation steps (such as configuration generation, or activating credentials) before running `terraform init`.

#### Backend Initialization

During init, the root configuration directory is consulted for backend configuration and the chosen backend is initialized using the given configuration settings.

Re-running init with an already-initialized backend will update the working directory to use the new backend settings. Either `-reconfigure` or `-migrate-state` must be supplied to update the backend configuration.

The `-migrate-state` option will attempt to copy existing state to the new backend, and depending on what changed, may result in interactive prompts to confirm migration of workspace states. The `-force-copy` option suppresses these prompts and answers "yes" to the migration questions. Enabling `-force-copy` also automatically enables the `-migrate-state` option.

The `-reconfigure` option disregards any existing configuration, preventing migration of any existing state.

To skip backend configuration, use `-backend=false`. Note that some other init steps require an initialized backend, so it is recommended to use this flag only when the working directory was already previously initialized for a particular backend.

The `-backend-config=...` option can be used for partial backend configuration, in situations where the backend settings are dynamic or sensitive and so cannot be statically specified in the configuration file.

#### Child Module Installation

During init, the configuration is searched for `module` blocks, and the source code for referenced modules is retrieved from the locations given in their `source` arguments.

Re-running init with modules already installed will install the sources for any modules that were added to configuration since the last init, but will not change any already-installed modules. Use `-upgrade` to override this behavior, updating all modules to the latest available source code.

### Plan

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/cli/commands/plan.mdx)

Reads the current state of any already-existing remote objects to make sure that the Terraform state is up-to-date.

Compares the current configuration to the prior state and noting any differences.

Proposes a set of change actions that should, if applied, make the remote objects match the configuration.

Hands-on: Try the Terraform: Get Started tutorials. For more in-depth details on the `plan` command, check out the Create a Terraform Plan tutorial.

The `plan` command alone does not actually carry out the proposed changes You can use this command to check whether the proposed changes match what you expected before you apply the changes or share your changes with your team for broader review.

If Terraform detects that no changes are needed to resource instances or to root module output values, `terraform plan` will report that no actions need to be taken.

If you are using Terraform directly in an interactive terminal and you expect to apply the changes Terraform proposes, you can alternatively run `terraform apply` directly. By default, the "apply" command automatically generates a new plan and prompts for you to approve it.

You can use the optional `-out=FILE` option to save the generated plan to a file on disk, which you can later execute by passing the file to `terraform apply` as an extra argument. This two-step workflow is primarily intended for when running Terraform in automation.

If you run `terraform plan` without the `-out=FILE` option then it will create a _speculative plan_, which is a description of the effect of the plan but without any intent to actually apply it.

In teams that use a version control and code review workflow for making changes to real infrastructure, developers can use speculative plans to verify the effect of their changes before submitting them for code review. However, it's important to consider that other changes made to the target system in the meantime might cause the final effect of a configuration change to be different than what an earlier speculative plan indicated, so you should always re-check the final non-speculative plan before applying to make sure that it still matches your intent.

#### Usage

The `plan` subcommand looks in the current working directory for the root module configuration.

Planning Modes: There are some special alternative planning modes that you can use for some special situations where your goal is not just to change the remote system to match your configuration.

Planning Options: Alongside the special planning modes, there are also some options you can set in order to customize the planning process for unusual needs.

Resource Targeting is one particular special planning option that has some important caveats associated with it.

Other Options: These change the behavior of the planning command itself, rather than customizing the content of the generated plan.

#### Planning Modes

Destroy mode: creates a plan whose goal is to destroy all remote objects that currently exist, leaving an empty Terraform state. It is the same as running `terraform destroy`. Destroy mode can be useful for situations like transient development environments, where the managed objects cease to be useful once the development task is complete.

Activate destroy mode using the `-destroy` command line option.

Refresh-only mode: creates a plan whose goal is only to update the Terraform state and any root module output values to match changes made to remote objects outside of Terraform. This can be useful if you've intentionally changed one or more remote objects outside of the usual workflow (e.g. while responding to an incident) and you now need to reconcile Terraform's records with those changes.

Activate refresh-only mode using the `-refresh-only` command line option.

### Apply

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/cli/commands/apply.mdx)

The `terraform apply` command executes the actions proposed in a Terraform plan.

Hands On: Try the Apply Terraform Configuration tutorial to learn how Terraform applies a configuration, how Terraform recovers from errors during apply, and common ways to use this command.

#### Automatic Plan Mode

When you run `terraform apply` without passing a saved plan file, Terraform automatically creates a new execution plan as if you had run `terraform plan`, prompts you to approve that plan, and takes the indicated actions. You can use all of the planning modes and planning options to customize how Terraform will create the plan.

You can pass the `-auto-approve` option to instruct Terraform to apply the plan without asking for confirmation.

#### Saved Plan Mode

When you pass a saved plan file to `terraform apply`, Terraform takes the actions in the saved plan without prompting you for confirmation. You may want to use this two-step workflow when running Terraform in automation.

Use `terraform show` to inspect a saved plan file before applying it.

When using a saved plan, you cannot specify any additional planning modes or options. These options only affect Terraform's decisions about which actions to take, and the plan file contains the final results of those decisions.

#### Plan Options

Without a saved plan file, `terraform apply` supports all planning modes and planning options available for `terraform plan`.

Planning Modes: These include `-destroy`, which creates a plan to destroy all remote objects, and `-refresh-only`, which creates a plan to update Terraform state and root module output values.

Planning Options: These include specifying which resource instances Terraform should replace, setting Terraform input variables, etc.

#### Apply Options

The following options change how the apply command executes and reports on the apply operation.

`-auto-approve` - Skips interactive approval of plan before applying. This option is ignored when you pass a previously-saved plan file, because Terraform considers you passing the plan file as the approval and so will never prompt in that case.

`-input=false` - Disables all of Terraform's interactive prompts. Note that this also prevents Terraform from prompting for interactive approval of a plan, so Terraform will conservatively assume that you do not wish to apply the plan, causing the operation to fail. If you wish to run Terraform in a non-interactive context, see Running Terraform in Automation for some different approaches.

`-json` - Enables the machine readable JSON UI output. This implies `-input=false`, so the configuration must have no unassigned variable values to continue. To enable this flag, you must also either enable the `-auto-approve` flag or specify a previously-saved plan.

`-parallelism=n` - Limit the number of concurrent operation as Terraform walks the graph. Defaults to 10.

All planning modes and planning options for `terraform plan` - Customize how Terraform will create the plan. Only available when you run `terraform apply` without a saved plan file.

For configurations using the `local` backend only, `terraform apply` also accepts the legacy options `-state`, `-state-out`, and `-backup`.

## Purpose · Locals · Syntax

### Purpose

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/state/purpose.mdx)

#### Purpose of Terraform State

State is a necessary requirement for Terraform to function. It is often asked if it is possible for Terraform to work without state, or for Terraform to not use state and just inspect real world resources on every run. This page will help explain why Terraform state is required.

As you'll see from the reasons below, state is required. And in the scenarios where Terraform may be able to get away without state, doing so would require shifting massive amounts of complexity from one place (state) to another place (the replacement concept).

#### Mapping to the Real World

Terraform requires some sort of database to map Terraform config to the real world. For example, when you have a resource `resource "aws_instance" "foo"` in your configuration, Terraform uses this mapping to know that the resource `resource "aws_instance" "foo"` represents a real world object with the instance ID `i-abcd1234` on a remote system.

For some providers like AWS, Terraform could theoretically use something like AWS tags. Early prototypes of Terraform actually had no state files and used this method. However, we quickly ran into problems. The first major issue was a simple one: not all resources support tags, and not all cloud providers support tags.

Therefore, for mapping configuration to resources in the real world, Terraform uses its own state structure.

Terraform expects that each remote object is bound to only one resource instance in the configuration. If a remote object is bound to multiple resource instances, the mapping from configuration to the remote object in the state becomes ambiguous, and Terraform may behave unexpectedly. Terraform can guarantee a one-to-one mapping when it creates objects and records their identities in the state. When importing objects created outside of Terraform, you must make sure that each distinct object is imported to only one resource instance.

#### Metadata

Alongside the mappings between resources and remote objects, Terraform must also track metadata such as resource dependencies.

Terraform typically uses the configuration to determine dependency order. However, when you delete a resource from a Terraform configuration, Terraform must know how to delete that resource from the remote system. Terraform can see that a mapping exists in the state file for a resource not in your configuration and plan to destroy. However, since the configuration no longer exists, the order cannot be determined from the configuration alone.

To ensure correct operation, Terraform retains a copy of the most recent set of dependencies within the state. Now Terraform can still determine the correct order for destruction from the state when you delete one or more items from the configuration.

One way to avoid this would be for Terraform to know a required ordering between resource types. For example, Terraform could know that servers must be deleted before the subnets they are a part of. The complexity for this approach quickly explodes, however: in addition to Terraform having to understand the ordering semantics of every resource for every _provider_, Terraform must also understand the ordering _across providers_.

Terraform also stores other metadata for similar reasons, such as a pointer to the provider configuration that was most recently used with the resource in situations where multiple aliased providers are present.

#### Performance

In addition to basic mapping, Terraform stores a cache of the attribute values for all resources in the state. This is the most optional feature of Terraform state and is done only as a performance improvement.

When running a `terraform plan`, Terraform must know the current state of resources in order to effectively determine the changes that it needs to make to reach your desired configuration.

For small infrastructures, Terraform can query your providers and sync the latest attributes from all your resources. This is the default behavior of Terraform: for every plan and apply, Terraform will sync all resources in your state.

### Locals

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/values/locals.mdx)

#### Local Values

Hands-on: Try the Simplify Terraform Configuration with Locals tutorial.

A local value assigns a name to an expression, so you can use the name multiple times within a module instead of repeating the expression.

Input variables are like function arguments.

Output values are like function return values.

Local values are like a function's temporary local variables.

For brevity, local values are often referred to as just "locals" when the meaning is clear from context.

#### Declaring a Local Value

A set of related local values can be declared together in a single `locals` block:

```hcl
locals {
  service_name = "forum"
  owner        = "Community Team"
}
```

The expressions in local values are not limited to literal constants; they can also reference other values in the module in order to transform or combine them, including variables, resource attributes, or other local values:

```hcl
locals {
  # Ids for multiple sets of EC2 instances, merged together
  instance_ids = concat(aws_instance.blue.*.id, aws_instance.green.*.id)
}

locals {
  # Common tags to be assigned to all resources
  common_tags = {
    Service = local.service_name
    Owner   = local.owner
  }
}
```

#### Using Local Values

Once a local value is declared, you can reference it in expressions as `local.`.

Local values are _created_ by a `locals` block (plural), but you _reference_ them as attributes on an object named `local` (singular). Make sure to leave off the "s" when referencing a local value!

A local value can only be accessed in expressions within the module where it was declared.

#### When To Use Local Values

Local values can be helpful to avoid repeating the same values or expressions multiple times in a configuration, but if overused they can also make a configuration hard to read by future maintainers by hiding the actual values used.

Use local values only in moderation, in situations where a single value or result is used in many places _and_ that value is likely to be changed in future. The ability to easily change the value in a central place is the key advantage of local values.

### Syntax

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/modules/syntax.mdx)

#### Module Blocks

Hands-on: Try the Reuse Configuration with Modules tutorials.

A _module_ is a container for multiple resources that are used together.

Every Terraform configuration has at least one module, known as its _root module_, which consists of the resources defined in the `.tf` files in the main working directory.

A module can call other modules, which lets you include the child module's resources into the configuration in a concise way. Modules can also be called multiple times, either within the same configuration or in separate configurations, allowing resource configurations to be packaged and re-used.

#### Calling a Child Module

To _call_ a module means to include the contents of that module into the configuration with specific values for its input variables. Modules are called from within other modules using `module` blocks:

```hcl
module "servers" {
  source = "./app-cluster"

  servers = 5
}
```

A module that includes a `module` block like this is the _calling module_ of the child module.

The label immediately after the `module` keyword is a local name, which the calling module can use to refer to this instance of the module.

The `source` argument is mandatory for all modules.

The `version` argument is recommended for modules from a registry.

Most other arguments correspond to input variables defined by the module. (The `servers` argument in the example above is one of these.)

Terraform defines a few other meta-arguments that can be used with all modules, including `for_each` and `depends_on`.

#### Source

All modules require a `source` argument, which is a meta-argument defined by Terraform. Its value is either the path to a local directory containing the module's configuration files, or a remote module source that Terraform should download and use. This value must be a literal string with no template sequences; arbitrary expressions are not allowed.

The same source address can be specified in multiple `module` blocks to create multiple copies of the resources defined within, possibly with different variable values.

After adding, removing, or modifying `module` blocks, you must re-run `terraform init` to allow Terraform the opportunity to adjust the installed modules. By default this command will not upgrade an already-installed module; use the `-upgrade` option to instead upgrade to the newest available version.

#### Version

When using modules installed from a module registry, we recommend explicitly constraining the acceptable version numbers to avoid unexpected or unwanted changes.

Use the `version` argument in the `module` block to specify versions:

```shell
module "consul" {
  source  = "hashicorp/consul/aws"
  version = "0.0.5"

  servers = 3
}
```

The `version` argument accepts a version constraint string. Terraform will use the newest installed version of the module that meets the constraint; if no acceptable versions are installed, it will download the newest version that meets the constraint.

Version constraints are supported only for modules installed from a module registry, such as the public Terraform Registry or Terraform Cloud's private module registry. Other module sources can provide their own versioning mechanisms within the source string itself, or might not support versions at all. In particular, modules sourced from local file paths do not support `version`; since they're loaded from the same source repository, they always share the same version as their caller.

#### Meta-arguments

`count` - Creates multiple instances of a module from a single `module` block. See the `count` page for details.

`for_each` - Creates multiple instances of a module from a single `module` block. See the `for_each` page for details.

`providers` - Passes provider configurations to a child module. See the `providers` page for details. If not specified, the child module inherits all of the default (un-aliased) provider configurations from the calling module.

`depends_on` - Creates explicit dependencies between the entire module and the listed targets. See the `depends_on` page for details.

Terraform does not use the `lifecycle` argument. However, the `lifecycle` block is reserved for future versions.

## Values · Outputs · For · Syntax

### Values · Outputs

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/values/outputs.mdx)

#### Output Values

Output values make information about your infrastructure available on the command line, and can expose information for other Terraform configurations to use. Output values are similar to return values in programming languages.

Hands-on: Try the Output Data From &gt; Terraform &gt; tutorial.

A child module can use outputs to expose a subset of its resource attributes to a parent module.

A root module can use outputs to print certain values in the CLI output after running `terraform apply`.

When using remote state, root module outputs can be accessed by other configurations via a `terraform_remote_state` data source.

Resource instances managed by Terraform each export attributes whose values can be used elsewhere in configuration. Output values are a way to expose some of that information to the user of your module.

For brevity, output values are often referred to as just "outputs" when the meaning is clear from context.

#### Declaring an Output Value

Each output value exported by a module must be declared using an `output` block:

```hcl
output "instance_ip_addr" {
  value = aws_instance.server.private_ip
}
```

The label immediately after the `output` keyword is the name, which must be a valid identifier. In a root module, this name is displayed to the user; in a child module, it can be used to access the output's value.

The `value` argument takes an expression whose result is to be returned to the user. In this example, the expression refers to the `private_ip` attribute exposed by an `aws_instance` resource defined elsewhere in this module (not shown). Any valid expression is allowed as an output value.

Outputs are only rendered when Terraform applies your plan. Running `terraform plan` will not render outputs.

#### Accessing Child Module Outputs

In a parent module, outputs of child modules are available in expressions as `module..`. For example, if a child module named `web_server` declared an output named `instance_ip_addr`, you could access that value as `module.web_server.instance_ip_addr`.

#### Custom Condition Checks

You can use `precondition` blocks to specify guarantees about output data. The following examples creates a precondition that checks whether the EC2 instance has an encrypted root volume.

```hcl
output "api_base_url" {
  value = "https://${aws_instance.example.private_dns}:8433/"

  # The EC2 instance must have an encrypted root volume.
  precondition {
    condition     = data.aws_ebs_volume.example.encrypted
    error_message = "The server's root volume is not encrypted."
  }
}
```

Custom conditions can help capture assumptions, helping future maintainers understand the configuration design and intent. They also return useful information about errors earlier and in context, helping consumers more easily diagnose issues in their configurations.

Refer to Custom Condition Checks for more details.

Because the output values of a module are part of its user interface, you can briefly describe the purpose of each value using the optional `description` argument:

```hcl
output "instance_ip_addr" {
  value       = aws_instance.server.private_ip
  description = "The private IP address of the main server instance."
}
```

The description should concisely explain the purpose of the output and what kind of value is expected. This description string might be included in documentation about the module, and so it should be written from the perspective of the user of the module rather than its maintainer. For commentary for module maintainers, use comments.

Terraform will hide values marked as sensitive in the messages from `terraform plan` and `terraform apply`. In the following scenario, our root module has an output declared as sensitive and a module call with a sensitive output, which we then use in a resource attribute.

In Terraform versions prior to Terraform 0.14, setting an output value in the root module as sensitive would prevent Terraform from showing its value in the list of outputs at the end of `terraform apply`. However, the value could still display in the CLI output for other reasons, like if the value is referenced in an expression for a resource argument.

Terraform will still record sensitive values in the state, and so anyone who can access the state data will have access to the sensitive values in cleartext.

Since output values are just a means for passing data out of a module, it is usually not necessary to worry about their relationships with other nodes in the dependency graph.

### For

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/expressions/for.mdx)

#### for Expressions

A _`for` expression_ creates a complex type value by transforming another complex type value. Each element in the input value can correspond to either one or zero values in the result, and an arbitrary expression can be used to transform each input element into an output element.

For example, if `var.list` were a list of strings, then the following expression would produce a tuple of strings with all-uppercase letters:

```hcl
[for s in var.list : upper(s)]
```

This `for` expression iterates over each element of `var.list`, and then evaluates the expression `upper(s)` with `s` set to each respective element. It then builds a new tuple value with all of the results of executing that expression in the same order.

#### Input Types

A `for` expression's input (given after the `in` keyword) can be a list, a set, a tuple, a map, or an object.

For a map or object type, like above, the `k` symbol refers to the key or attribute name of the current element. You can also use the two-symbol form with lists and tuples, in which case the additional symbol is the index of each element starting from zero, which conventionally has the symbol name `i` or `idx` unless it's helpful to choose a more specific name:

```hcl
[for i, v in var.list : "${i} is ${v}"]
```

The index or key symbol is always optional. If you specify only a single symbol after the `for` keyword then that symbol will always represent the _value_ of each element of the input collection.

#### Result Types

The type of brackets around the `for` expression decide what type of result it produces.

This expression produces an object whose attributes are the original elements from `var.list` and their corresponding values are the uppercase versions. For example, the resulting value might be as follows:

```hcl
{
  foo = "FOO"
  bar = "BAR"
  baz = "BAZ"
}
```

A `for` expression alone can only produce either an object value or a tuple value, but Terraform's automatic type conversion rules mean that you can typically use the results in locations where lists, maps, and sets are expected.

#### Filtering Elements

A `for` expression can also include an optional `if` clause to filter elements from the source collection, producing a value with fewer elements than the source value:

```
[for s in var.list : upper(s) if s != ""]
```

One common reason for filtering collections in `for` expressions is to split a single source collection into two separate collections based on some criteria. For example, if the input `var.users` is a map of objects where the objects each have an attribute `is_admin` then you may wish to produce separate maps with admin vs non-admin objects:

```hcl
variable "users" {
  type = map(object({
    is_admin = bool
  }))
}

locals {
  admin_users = {
    for name, user in var.users : name => user
    if user.is_admin
  }
  regular_users = {
    for name, user in var.users : name => user
    if !user.is_admin
  }
}
```

#### Element Ordering

Because `for` expressions can convert from unordered types (maps, objects, sets) to ordered types (lists, tuples), Terraform must choose an implied ordering for the elements of an unordered collection.

For maps and objects, Terraform sorts the elements by key or attribute name, using lexical sorting.

For sets of strings, Terraform sorts the elements by their value, using lexical sorting.

For sets of other types, Terraform uses an arbitrary ordering that may change in future versions. We recommend converting the expression result into a set to make it clear elsewhere in the configuration that the result is unordered. You can use the `toset` function to concisely convert a `for` expression result to be of a set type.

```hcl
toset([for e in var.set : e.example])
```

#### Grouping Results

If the result type is an object (using `{` and `}` delimiters) then normally the given key expression must be unique across all elements in the result, or Terraform will return an error.

Sometimes the resulting keys are _not_ unique, and so to support that situation Terraform supports a special _grouping mode_ which changes the result to support multiple elements per key.

To activate grouping mode, add the symbol `...` after the value expression. For example:

```hcl
variable "users" {
  type = map(object({
    role = string
  }))
}

locals {
  users_by_role = {
    for name, user in var.users : user.role => name...
  }
}
```

The above represents a situation where a module expects a map describing various users who each have a single "role", where the map keys are usernames. The usernames are guaranteed unique because they are map keys in the input, but many users may all share a single role name.

### Syntax · Language

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/resources/syntax.mdx)

#### Resource Blocks

Hands-on: Try the Terraform: Get Started tutorials.

_Resources_ are the most important element in the Terraform language. Each resource block describes one or more infrastructure objects, such as virtual networks, compute instances, or higher-level components such as DNS records.

#### Resource Syntax

Resource declarations can include a number of advanced features, but only a small subset are required for initial use. More advanced syntax features, such as single resource declarations that produce multiple similar remote objects, are described later in this page.

```hcl
resource "aws_instance" "web" {
  ami           = "ami-a1b2c3d4"
  instance_type = "t2.micro"
}
```

A `resource` block declares a resource of a given type ("aws_instance") with a given local name ("web"). The name is used to refer to this resource from elsewhere in the same Terraform module, but has no significance outside that module's scope.

The resource type and name together serve as an identifier for a given resource and so must be unique within a module.

Within the block body (between `{` and `}`) are the configuration arguments for the resource itself. Most arguments in this section depend on the resource type, and indeed in this example both `ami` and `instance_type` are arguments defined specifically for the `aws_instance` resource type.

Resource names must start with a letter or underscore, and may contain only letters, digits, underscores, and dashes.

#### Resource Types

Each resource is associated with a single _resource type_, which determines the kind of infrastructure object it manages and what arguments and other attributes the resource supports.

#### Providers

Each resource type is implemented by a provider, which is a plugin for Terraform that offers a collection of resource types. A provider usually provides resources to manage a single cloud or on-premises infrastructure platform. Providers are distributed separately from Terraform itself, but Terraform can automatically install most providers when initializing a working directory.

In order to manage resources, a Terraform module must specify which providers it requires. Additionally, most providers need some configuration in order to access their remote APIs, and the root module must provide that configuration.

Provider Requirements, for declaring which providers a module uses.

Provider Configuration, for configuring provider settings.

Terraform usually automatically determines which provider to use based on a resource type's name. (By convention, resource type names start with their provider's preferred local name.) When using multiple configurations of a provider (or non-preferred local provider names), you must use the `provider` meta-argument to manually choose an alternate provider configuration. See the `provider` meta-argument for more details.

#### Resource Arguments

Most of the arguments within the body of a `resource` block are specific to the selected resource type. The resource type's documentation lists which arguments are available and how their values should be formatted.

The values for resource arguments can make full use of expressions and other dynamic Terraform language features.

There are also some _meta-arguments_ that are defined by Terraform itself and apply across all resource types. (See Meta-Arguments below.)

#### Documentation for Resource Types

Every Terraform provider has its own documentation, describing its resource types and their arguments.

Most publicly available providers are distributed on the Terraform Registry, which also hosts their documentation. When viewing a provider's page on the Terraform Registry, you can click the "Documentation" link in the header to browse its documentation. Provider documentation on the registry is versioned, and you can use the dropdown version menu in the header to switch which version's documentation you are viewing.

To browse the publicly available providers and their documentation, see the providers section of the Terraform Registry.

Provider documentation previously existed as part of Terraform's core documentation. Although some provider documentation might still be hosted here, the Terraform Registry is now the main home for all public provider docs.

#### Meta-Arguments

The Terraform language defines several meta-arguments, which can be used with any resource type to change the behavior of resources.

## Variables · Expressions · Types · Behavior

### Variables

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/values/variables.mdx)

#### Input Variables

Hands-on: Try the Customize Terraform Configuration with Variables tutorial.

Input variables let you customize aspects of Terraform modules without altering the module's own source code. This functionality allows you to share modules across different Terraform configurations, making your module composable and reusable.

When you declare variables in the root module of your configuration, you can set their values using CLI options and environment variables. When you declare them in child modules, the calling module should pass values in the `module` block.

For brevity, input variables are often referred to as just "variables" or "Terraform variables" when it is clear from context what sort of variable is being discussed. Other kinds of variables in Terraform include _environment variables_ (set by the shell where Terraform runs) and _expression variables_ (used to indirectly represent a value in an expression).

#### Declaring an Input Variable

The label after the `variable` keyword is a name for the variable, which must be unique among all variables in the same module. This name is used to assign a value to the variable from outside and to reference the variable's value from within the module.

The name of a variable can be any valid identifier _except_ the following: `source`, `version`, `providers`, `count`, `for_each`, `lifecycle`, `depends_on`, `locals`.

These names are reserved for meta-arguments in module configuration blocks, and cannot be declared as variable names.

#### Arguments

`default` - A default value which then makes the variable optional.

`type` - This argument specifies what value types are accepted for the variable.

`description` - This specifies the input variable's documentation.

`validation` - A block to define validation rules, usually in addition to type constraints.

`sensitive` - Limits Terraform UI output when the variable is used in configuration.

`nullable` - Specify if the variable can be `null` within the module.

#### Default values

The variable declaration can also include a `default` argument. If present, the variable is considered to be _optional_ and the default value will be used if no value is set when calling the module or running Terraform. The `default` argument requires a literal value and cannot reference other objects in the configuration.

#### Type Constraints

The `type` argument in a `variable` block allows you to restrict the type of value that will be accepted as the value for a variable. If no type constraint is set then a value of any type is accepted.

While type constraints are optional, we recommend specifying them; they can serve as helpful reminders for users of the module, and they allow Terraform to return a helpful error message if the wrong type is used.

The keyword `any` may be used to indicate that any type is acceptable. For more information on the meaning and behavior of these different types, as well as detailed information about automatic conversion of complex types, see Type Constraints.

If both the `type` and `default` arguments are specified, the given default value must be convertible to the specified type.

#### Input Variable Documentation

Because the input variables of a module are part of its user interface, you can briefly describe the purpose of each variable using the optional `description` argument:

```hcl
variable "image_id" {
  type        = string
  description = "The id of the machine image (AMI) to use for the server."
}
```

The description should concisely explain the purpose of the variable and what kind of value is expected. This description string might be included in documentation about the module, and so it should be written from the perspective of the user of the module rather than its maintainer. For commentary for module maintainers, use comments.

#### Custom Validation Rules

This feature was introduced in Terraform CLI v0.13.0.

You can specify custom validation rules for a particular variable by adding a `validation` block within the corresponding `variable` block. The example below checks whether the AMI ID has the correct syntax.

```hcl
variable "image_id" {
  type        = string
  description = "The id of the machine image (AMI) to use for the server."

  validation {
    condition     = length(var.image_id) > 4 && substr(var.image_id, 0, 4) == "ami-"
    error_message = "The image_id value must be a valid AMI id, starting with \"ami-\"."
  }
}
```

### Expressions · Types

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/expressions/types.mdx)

#### Types and Values

The result of an expression is a _value_. All values have a _type_, which dictates where that value can be used and what transformations can be applied to it.

#### Types

`string`: a sequence of Unicode characters representing some text, like `"hello"`.

`number`: a numeric value. The `number` type can represent both whole numbers like `15` and fractional values like `6.283185`.

`bool`: a boolean value, either `true` or `false`. `bool` values can be used in conditional logic.

`list` (or `tuple`): a sequence of values, like `["us-west-1a", "us-west-1c"]`. Identify elements in a list with consecutive whole numbers, starting with zero.

`set`: a collection of unique values that do not have any secondary identifiers or ordering.

`map` (or `object`): a group of values identified by named labels, like `{name = "Mabel", age = 52}`.

Strings, numbers, and bools are sometimes called _primitive types._ Lists/tuples and maps/objects are sometimes called _complex types,_ _structural types,_ or _collection types._ See Type Constraints for a more detailed description of complex types.

`null`: a value that represents _absence_ or _omission._ If you set an argument of a resource to `null`, Terraform behaves as though you had completely omitted it — it will use the argument's default value if it has one, or raise an error if the argument is mandatory. `null` is most useful in conditional expressions, so you can dynamically omit an argument if a condition isn't met.

#### Literal Expressions

A _literal expression_ is an expression that directly represents a particular constant value. Terraform has a literal expression syntax for each of the value types described above.

#### Strings

Strings are usually represented by a double-quoted sequence of Unicode characters, `"like this"`. There is also a "heredoc" syntax for more complex strings.

String literals are the most complex kind of literal expression in Terraform, and have their own page of documentation. See Strings for information about escape sequences, the heredoc syntax, interpolation, and template directives.

#### Numbers

Numbers are represented by unquoted sequences of digits with or without a decimal point, like `15` or `6.283185`.

#### Bools

Bools are represented by the unquoted symbols `true` and `false`.

#### Null

The null value is represented by the unquoted symbol `null`.

#### Lists/Tuples

Lists/tuples are represented by a pair of square brackets containing a comma-separated sequence of values, like `["a", 15, true]`.

List literals can be split into multiple lines for readability, but always require a comma between values. A comma after the final value is allowed, but not required. Values in a list can be arbitrary expressions.

#### Maps/Objects

Maps/objects are represented by a pair of curly braces containing a series of ` = ` pairs:

```hcl
{
  name = "John"
  age  = 52
}
```

Key/value pairs can be separated by either a comma or a line break.

The values in a map can be arbitrary expressions.

The keys in a map must be strings; they can be left unquoted if they are a valid identifier, but must be quoted otherwise. You can use a non-literal string expression as a key by wrapping it in parentheses, like `(var.business_unit_tag_name) = "SRE"`.

#### Indices and Attributes

Elements of list/tuple and map/object values can be accessed using the square-bracket index notation, like `local.list[3]`. The expression within the brackets must be a whole number for list and tuple values or a string for map and object values.

Map/object attributes with names that are valid identifiers can also be accessed using the dot-separated attribute notation, like `local.object.attrname`. In cases where a map might contain arbitrary user-specified keys, we recommend using only the square-bracket index notation (`local.map["keyname"]`).

#### More About Complex Types

In most situations, lists and tuples behave identically, as do maps and objects. Whenever the distinction isn't relevant, the Terraform documentation uses each pair of terms interchangeably (with a historical preference for "list" and "map").

However, module authors and provider developers should understand the differences between these similar types (and the related `set` type), since they offer different ways to restrict the allowed values for input variables and resource arguments.

### Behavior

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/resources/behavior.mdx)

#### Resource Behavior

A `resource` block declares that you want a particular infrastructure object to exist with the given settings. If you are writing a new configuration for the first time, the resources it defines will exist _only_ in the configuration, and will not yet represent real infrastructure objects in the target platform.

_Applying_ a Terraform configuration is the process of creating, updating, and destroying real infrastructure objects in order to make their settings match the configuration.

#### How Terraform Applies a Configuration

When Terraform creates a new infrastructure object represented by a `resource` block, the identifier for that real object is saved in Terraform's state, allowing it to be updated and destroyed in response to future changes. For resource blocks that already have an associated infrastructure object in the state, Terraform compares the actual configuration of the object with the arguments given in the configuration and, if necessary, updates the object to match the configuration.

_Create_ resources that exist in the configuration but are not associated with a real infrastructure object in the state.

_Destroy_ resources that exist in the state but no longer exist in the configuration.

_Update in-place_ resources whose arguments have changed.

_Destroy and re-create_ resources whose arguments have changed but which cannot be updated in-place due to remote API limitations.

This general behavior applies for all resources, regardless of type. The details of what it means to create, update, or destroy a resource are different for each resource type, but this standard set of verbs is common across them all.

The meta-arguments within `resource` blocks, documented in the sections below, allow some details of this standard resource behavior to be customized on a per-resource basis.

#### Accessing Resource Attributes

Expressions within a Terraform module can access information about resources in the same module, and you can use that information to help configure other resources. Use the `..` syntax to reference a resource attribute in an expression.

In addition to arguments specified in the configuration, resources often provide read-only attributes with information obtained from the remote API; this often includes things that can't be known until the resource is created, like the resource's unique random ID.

Many providers also include data sources, which are a special type of resource used only for looking up information.

For a list of the attributes a resource or data source type provides, consult its documentation; these are generally included in a second list below its list of configurable arguments.

#### Resource Dependencies

Most resources in a configuration don't have any particular relationship, and Terraform can make changes to several unrelated resources in parallel.

However, some resources must be processed after other specific resources; sometimes this is because of how the resource works, and sometimes the resource's configuration just requires information generated by another resource.

Most resource dependencies are handled automatically. Terraform analyses any expressions within a `resource` block to find references to other objects, and treats those references as implicit ordering requirements when creating, updating, or destroying resources. Since most resources with behavioral dependencies on other resources also refer to those resources' data, it's usually not necessary to manually specify dependencies between resources.

However, some dependencies cannot be recognized implicitly in configuration. For example, if Terraform must manage access control policies _and_ take actions that require those policies to be present, there is a hidden dependency between the access policy and a resource whose creation depends on it. In these rare cases, the `depends_on` meta-argument can explicitly specify a dependency.

You can also use the `replace_triggered_by` meta-argument to add dependencies between otherwise independent resources. It forces Terraform to replace the parent resource when there is a change to a referenced resource or resource attribute.

#### Local-only Resources

While most resource types correspond to an infrastructure object type that is managed via a remote network API, there are certain specialized resource types that operate only within Terraform itself, calculating some results and saving those results in the state for future use.

## Strings · References · Requirements

### Strings

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/expressions/strings.mdx)

#### Strings and Templates

String literals are the most complex kind of literal expression in Terraform, and also the most commonly used.

Terraform supports both a quoted syntax and a "heredoc" syntax for strings. Both of these syntaxes support template sequences for interpolating values and manipulating text.

#### Quoted Strings

A quoted string is a series of characters delimited by straight double-quote characters (`"`).

```
"hello"
```

#### Heredoc Strings

Terraform also supports a "heredoc" style of string literal inspired by Unix shell languages, which allows multi-line strings to be expressed more clearly.

```hcl
<<EOT
hello
world
EOT
```

A heredoc marker (`&lt;&lt;` or `&lt;&lt;-` — two less-than signs, with an optional hyphen for indented heredocs)

A delimiter word of your own choosing

The contents of the string, which can span any number of lines

The delimiter word you chose, alone on its own line (with indentation allowed for indented heredocs)

The `&lt;&lt;` marker followed by any identifier at the end of a line introduces the sequence. Terraform then processes the following lines until it finds one that consists entirely of the identifier given in the introducer.

#### Generating JSON or YAML

Don't use "heredoc" strings to generate JSON or YAML. Instead, use the `jsonencode` function or the `yamlencode` function so that Terraform can be responsible for guaranteeing valid JSON or YAML syntax.

```hcl
  example = jsonencode({
    a = 1
    b = "hello"
  })
```

#### Indented Heredocs

The standard heredoc form (shown above) treats all space characters as literal spaces. If you don't want each line to begin with spaces, then each line must be flush with the left margin, which can be awkward for expressions in an indented block:

```hcl
block {
  value = <<EOT
hello
world
EOT
}
```

In this case, Terraform analyses the lines in the sequence to find the one with the smallest number of leading spaces, and then trims that many spaces from the beginning of all of the lines, leading to the following result:

```
hello
  world
```

#### Escape Sequences

Backslash sequences are not interpreted as escapes in a heredoc string expression. Instead, the backslash character is interpreted literally.

#### Interpolation

A `${... }` sequence is an _interpolation,_ which evaluates the expression given between the markers, converts the result to a string if necessary, and then inserts it into the final string:

```hcl
"Hello, ${var.name}!"
```

#### Directives

A `%{... }` sequence is a _directive_, which allows for conditional results and iteration over collections, similar to conditional and `for` expressions.

The following directives are supported:

```hcl
  "Hello, %{ if var.name != "" }${var.name}%{ else }unnamed%{ endif }!"
```

The `else` portion may be omitted, in which case the result is an empty string if the condition expression returns `false`.

```hcl
  <<EOT
  %{ for ip in aws_instance.example[*].private_ip }
  server ${ip}
  %{ endfor }
  EOT
```

The name given immediately after the `for` keyword is used as a temporary variable name which can then be referenced from the nested template.

#### Whitespace Stripping

When using template directives, we recommend always using the "heredoc" string literal form and then formatting the template over multiple lines for readability. Quoted string literals should usually include only interpolation sequences.

### References

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/expressions/references.mdx)

#### References to Named Values

Hands-on: Try the Create Dynamic Expressions tutorial.

Terraform makes several kinds of named values available. Each of these names is an expression that references the associated value. You can use them as standalone expressions, or combine them with other expressions to compute new values.

#### Types of Named Values

Filesystem and workspace info

The sections below explain each kind of named value in detail.

Although many of these names use dot-separated paths that resemble attribute notation for elements of object values, they are not implemented as real objects. This means you must use them exactly as written: you cannot use square-bracket notation to replace the dot-separated paths, and you cannot iterate over the "parent object" of a named entity; for example, you cannot use `aws_instance` in a `for` expression to iterate over every AWS instance resource.

#### Resources

`.` represents a managed resource of the given type and name.

If the resource doesn't use `count` or `for_each`, the reference's value is an object. The resource's attributes are elements of the object, and you can access them using dot or square bracket notation.

If the resource has the `count` argument set, the reference's value is a _list_ of objects representing its instances.

If the resource has the `for_each` argument set, the reference's value is a _map_ of objects representing its instances.

Any named value that does not match another pattern listed below will be interpreted by Terraform as a reference to a managed resource.

#### Input Variables

`var.` is the value of the input variable of the given name.

If the variable has a type constraint (`type` argument) as part of its declaration, Terraform will automatically convert the caller's given value to conform to the type constraint.

For that reason, you can safely assume that a reference using `var.` will always produce a value that conforms to the type constraint, even if the caller provided a value of a different type that was automatically converted.

In particular, note that if you define a variable as being of an object type with particular attributes then only _those specific attributes_ will be available in expressions elsewhere in the module, even if the caller actually passed in a value with additional attributes. You must define in the type constraint all of the attributes you intend to use elsewhere in your module.

#### Local Values

`local.` is the value of the local value of the given name.

Local values can refer to other local values, even within the same `locals` block, as long as you don't introduce circular dependencies.

#### Child Module Outputs

`module.` is an value representing the results of a `module` block.

If the corresponding `module` block does not have either `count` nor `for_each` set then the value will be an object with one attribute for each output value defined in the child module. To access one of the module's output values, use `module..`.

If the corresponding `module` uses `for_each` then the value will be a map of objects whose keys correspond with the keys in the `for_each` expression, and whose values are each objects with one attribute for each output value defined in the child module, each representing one module instance.

If the corresponding module uses `count` then the result is similar to for `for_each` except that the value is a _list_ with the requested number of elements, each one representing one module instance.

#### Data Sources

`data..` is an object representing a data resource of the given data source type and name. If the resource has the `count` argument set, the value is a list of objects representing its instances. If the resource has the `for_each` argument set, the value is a map of objects representing its instances.

#### Filesystem and Workspace Info

`path.module` is the filesystem path of the module where the expression is placed. We do not recommend using `path.module` in write operations because it can produce different behavior depending on whether you use remote or local module sources. Multiple invocations of local modules use the same source directory, overwriting the data in `path.module` during each call. This can lead to race conditions and unexpected results.

### Requirements

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/providers/requirements.mdx)

#### Provider Requirements

Terraform relies on plugins called "providers" to interact with remote systems. Terraform configurations must declare which providers they require, so that Terraform can install and use them. This page documents how to declare providers so Terraform can install them.

Hands-on: Try the Perform CRUD Operations with Providers tutorial.

Additionally, some providers require configuration (like endpoint URLs or cloud regions) before they can be used. The Provider Configuration page documents how to configure settings for providers.

#### Requiring Providers

Each Terraform module must declare which providers it requires, so that Terraform can install and use them. Provider requirements are declared in a `required_providers` block.

A provider requirement consists of a local name, a source location, and a version constraint:

```hcl
terraform {
  required_providers {
    mycloud = {
      source  = "mycorp/mycloud"
      version = "~> 1.0"
    }
  }
}
```

The `required_providers` block must be nested inside the top-level `terraform` block (which can also contain other settings).

`source` - the global source address for the provider you intend to use, such as `hashicorp/aws`.

`version` - a version constraint specifying which subset of available provider versions the module is compatible with.

The `name = { source, version }` syntax for `required_providers` was added in Terraform v0.13. Previous versions of Terraform used a version constraint string instead of an object (like `mycloud = "&gt; 1.0"`), and had no way to specify provider source addresses. If you want to write a module that works with both Terraform v0.12 and v0.13, see v0.12-Compatible Provider Requirements below.

#### Names and Addresses

A unique _source address,_ which is only used when requiring a provider.

A _local name,_ which is used everywhere else in a Terraform module.

Prior to Terraform 0.13, providers only had local names, since Terraform could only automatically download providers distributed by HashiCorp.

#### Local Names

Local names are module-specific, and are assigned when requiring a provider. Local names must be unique per-module.

Users of a provider can choose any local name for it. However, nearly every provider has a _preferred local name,_ which it uses as a prefix for all of its resource types. (For example, resources from `hashicorp/aws` all begin with `aws`, like `aws_instance` or `aws_security_group`.)

Whenever possible, you should use a provider's preferred local name. This makes your configurations easier to understand, and lets you omit the `provider` meta-argument from most of your resources. (If a resource doesn't specify which provider configuration to use, Terraform interprets the first word of the resource type as a local provider name.)

#### Source Addresses

A provider's source address is its global identifier. It also specifies the primary location where Terraform can download it.

Hostname (optional): The hostname of the Terraform registry that distributes the provider. If omitted, this defaults to `registry.terraform.io`, the hostname of the public Terraform Registry.

Namespace: An organizational namespace within the specified registry. For the public Terraform Registry and for Terraform Cloud's private registry, this represents the organization that publishes the provider. This field may have other meanings for other registry hosts.

Type: A short name for the platform or system the provider manages. Must be unique within a particular namespace on a particular registry host.

The type is usually the provider's preferred local name. (There are exceptions; for example, `hashicorp/google-beta` is an alternate release channel for `hashicorp/google`, so its preferred local name is `google`. If in doubt, check the provider's documentation.)

## Providers · Configuration · Conditionals · Type constraints

### Providers · Configuration

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/providers/configuration.mdx)

#### Provider Configuration

Providers allow Terraform to interact with cloud providers, SaaS providers, and other APIs.

Some providers require you to configure them with endpoint URLs, cloud regions, or other settings before Terraform can use them. This page documents how to configure settings for providers.

Additionally, all Terraform configurations must declare which providers they require so that Terraform can install and use them. The Provider Requirements page documents how to declare providers so Terraform can install them.

A provider configuration is created using a `provider` block:

```hcl
provider "google" {
  project = "acme-app"
  region  = "us-central1"
}
```

The name given in the block header (`"google"` in this example) is the local name of the provider to configure. This provider should already be included in a `required_providers` block.

The body of the block (between `{` and `}`) contains configuration arguments for the provider. Most arguments in this section are defined by the provider itself; in this example both `project` and `region` are specific to the `google` provider.

You can use expressions in the values of these configuration arguments, but can only reference values that are known before the configuration is applied. This means you can safely reference input variables, but not attributes exported by resources (with an exception for resource arguments that are specified directly in the configuration).

A provider's documentation should list which configuration arguments it expects. For providers distributed on the Terraform Registry, versioned documentation is available on each provider's page, via the "Documentation" link in the provider's header.

Some providers can use shell environment variables (or other alternate sources, like VM instance profiles) as values for some of their arguments; when available, we recommend using this as a way to keep credentials out of your version-controlled Terraform code.

`alias`, for using the same provider with different configurations for different resources

`version`, which we no longer recommend (use provider requirements instead)

Unlike many other objects in the Terraform language, a `provider` block may be omitted if its contents would otherwise be empty. Terraform assumes an empty default configuration for any provider that is not explicitly configured.

You can optionally define multiple configurations for the same provider, and select which one to use on a per-resource or per-module basis. The primary reason for this is to support multiple regions for a cloud platform; other examples include targeting multiple Docker hosts, multiple Consul hosts, etc.

To create multiple configurations for a given provider, include multiple `provider` blocks with the same provider name. For each additional non-default configuration, use the `alias` meta-argument to provide an extra name segment. For example:

```hcl
# The default provider configuration; resources that begin with `aws_` will use
# it as the default, and it can be referenced as `aws`.
provider "aws" {
  region = "us-east-1"
}

# Additional provider configuration for west coast region; resources can
# reference this as `aws.west`.
provider "aws" {
  alias  = "west"
  region = "us-west-2"
}
```

To declare a configuration alias within a module in order to receive an alternate provider configuration from the parent module, add the `configuration_aliases` argument to that provider's `required_providers` entry. The following example declares both the `mycloud` and `mycloud.alternate` provider configuration names within the containing module:

```hcl
terraform {
  required_providers {
    mycloud = {
      source  = "mycorp/mycloud"
      version = "~> 1.0"
      configuration_aliases = [ mycloud.alternate ]
    }
  }
}
```

#### Default Provider Configurations

A `provider` block without an `alias` argument is the _default_ configuration for that provider. Resources that don't set the `provider` meta-argument will use the default provider configuration that matches the first word of the resource type name. (For example, an `aws_instance` resource uses the default `aws` provider configuration unless otherwise stated.)

If every explicit configuration of a provider has an alias, Terraform uses the implied empty configuration as that provider's default configuration. (If the provider has any required configuration arguments, Terraform will raise an error when resources default to the empty configuration.)

#### Referring to Alternate Provider Configurations

When Terraform needs the name of a provider configuration, it expects a reference of the form `.`. In the example above, `aws.west` would refer to the provider with the `us-west-2` region.

These references are special expressions. Like references to other named entities (for example, `var.image_id`), they aren't strings and don't need to be quoted. But they are only valid in specific meta-arguments of `resource`, `data`, and `module` blocks, and can't be used in arbitrary expressions.

### Conditionals

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/expressions/conditionals.mdx)

#### Conditional Expressions

A _conditional expression_ uses the value of a boolean expression to select one of two values.

#### Syntax

The syntax of a conditional expression is as follows:

```hcl
condition ? true_val : false_val
```

If `condition` is `true` then the result is `true_val`. If `condition` is `false` then the result is `false_val`.

A common use of conditional expressions is to define defaults to replace invalid values:

```
var.a != "" ? var.a : "default-a"
```

If `var.a` is an empty string then the result is `"default-a"`, but otherwise it is the actual value of `var.a`.

#### Conditions

The condition can be any expression that resolves to a boolean value. This will usually be an expression that uses the equality, comparison, or logical operators.

#### Custom Condition Checks

You can create conditions that produce custom error messages for several types of objects in a configuration. For example, you can add a condition to an input variable that checks whether incoming image IDs are formatted properly.

Refer to Custom Condition Checks for details.

#### Result Types

The two result values may be of any type, but they must both be of the _same_ type so that Terraform can determine what type the whole conditional expression will return without knowing the condition value.

If the two result expressions don't produce the same type then Terraform will attempt to find a type that they can both convert to, and make those conversions automatically if so.

Relying on this automatic conversion behavior can be confusing for those who are not familiar with Terraform's conversion rules though, so we recommend being explicit using type conversion functions in any situation where there may be some uncertainty about the expected result type.

### Type constraints

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/expressions/type-constraints.mdx)

Terraform module authors and provider developers can use detailed type constraints to validate user-provided values for their input variables and resource arguments. This requires some additional knowledge about Terraform's type system, but allows you to build a more resilient user interface for your modules and resources.

#### Type Keywords and Constructors

Type constraints are expressed using a mixture of _type keywords_ and function-like constructs called _type constructors._

Type keywords are unquoted symbols that represent a static type.

Type constructors are unquoted symbols followed by a pair of parentheses, which contain an argument that specifies more information about the type. Without its argument, a type constructor does not fully represent a type; instead, it represents a _kind_ of similar types.

Type constraints look like other kinds of Terraform expressions, but are a special syntax. Within the Terraform language, they are only valid in the `type` argument of an input variable.

#### Primitive Types

`string`: a sequence of Unicode characters representing some text, such as `"hello"`.

`number`: a numeric value. The `number` type can represent both whole numbers like `15` and fractional values such as `6.283185`.

`bool`: either `true` or `false`. `bool` values can be used in conditional logic.

#### Conversion of Primitive Types

The Terraform language will automatically convert `number` and `bool` values to `string` values when needed, and vice-versa as long as the string contains a valid representation of a number or boolean value.

#### Complex Types

A _complex_ type is a type that groups multiple values into a single value. Complex types are represented by type constructors, but several of them also have shorthand keyword versions.

There are two categories of complex types: collection types (for grouping similar values), and structural types (for grouping potentially dissimilar values).

#### Collection Types

A _collection_ type allows multiple values of _one_ other type to be grouped together as a single value. The type of value _within_ a collection is called its _element type._ All collection types must have an element type, which is provided as the argument to their constructor.

For example, the type `list(string)` means "list of strings", which is a different type than `list(number)`, a list of numbers. All elements of a collection must always be of the same type.

`list(...)`: a sequence of values identified by consecutive whole numbers starting with zero.

The keyword `list` is a shorthand for `list(any)`, which accepts any element type as long as every element is the same type. This is for compatibility with older configurations; for new code, we recommend using the full form.

`map(...)`: a collection of values where each is identified by a string label.

The keyword `map` is a shorthand for `map(any)`, which accepts any element type as long as every element is the same type. This is for compatibility with older configurations; for new code, we recommend using the full form.

Although colons are valid delimiters between keys and values, `terraform fmt` ignores them. In contrast, `terraform fmt` attempts to vertically align equals signs.

#### Structural Types

A _structural_ type allows multiple values of _several distinct types_ to be grouped together as a single value. Structural types require a _schema_ as an argument, to specify which types are allowed for which elements.

`object(...)`: a collection of named attributes that each have their own type.

The schema for object types is `{ =, =,... }` — a pair of curly braces containing a comma-separated series of ` = ` pairs. Values that match the object type must contain _all_ of the specified keys, and the value for each key must match its specified type. (Values with _additional_ keys can still match an object type, but the extra attributes are discarded during type conversion.)

`tuple(...)`: a sequence of elements identified by consecutive whole numbers starting with zero, where each element has its own type.

## Backends · Configuration

### Backends · Configuration

[Source · hashicorp/terraform](https://github.com/hashicorp/terraform/blob/v1.5.7/website/docs/language/settings/backends/configuration.mdx)

#### Backend Configuration

A backend defines where Terraform stores its state data files.

Terraform uses persisted state data to keep track of the resources it manages. Most non-trivial Terraform configurations either integrate with Terraform Cloud or use a backend to store state remotely. This lets multiple people access the state data and work together on that collection of infrastructure resources.

In Terraform versions before 1.1.0, we classified backends as standard or enhanced. The enhanced label differentiated the `remote` backend, which could both store state and perform Terraform operations. This classification has been removed. Refer to Using Terraform Cloud for details about storing state, executing remote operations, and using Terraform Cloud directly from Terraform.

#### Available Backends

By default, Terraform uses a backend called `local`, which stores state as a local file on disk. You can also configure one of the built-in backends included in this documentation.

Some of these backends act like plain remote disks for state files, while others support locking the state while operations are being performed. This helps prevent conflicts and inconsistencies. The built-in backends listed are the only backends. You cannot load additional backends as plugins.

We removed the `artifactory`, `etcd`, `etcdv3`, `manta`, and `swift` backends in Terraform v1.3. Information about their behavior in older versions is still available in the Terraform v1.2 documentation. For migration paths from these removed backends, refer to Upgrading to Terraform v1.3.

#### Using a Backend Block

You do not need to configure a backend when using Terraform Cloud because Terraform Cloud automatically manages state in the workspaces associated with your configuration. If your configuration includes a `cloud` block, it cannot include a `backend` block.

To configure a backend, add a nested `backend` block within the top-level `terraform` block. The following example configures the `remote` backend.

```hcl
terraform {
  backend "remote" {
    organization = "example_corp"

    workspaces {
      name = "my-app-prod"
    }
  }
}
```

A configuration can only provide one backend block.

A backend block cannot refer to named values (like input variables, locals, or data source attributes).

#### Credentials and Sensitive Data

Backends store state in a remote service, which allows multiple people to access it. Accessing remote state generally requires access credentials, since state data contains extremely sensitive information.

Terraform writes the backend configuration in plain text in two separate files.

The `.terraform/terraform.tfstate` file contains the backend configuration for the current working directory.

All plan files capture the information in `.terraform/terraform.tfstate` at the time the plan was created. This helps ensure Terraform is applying the plan to correct set of infrastructure.

When applying a plan that you previously saved to a file, Terraform uses the backend configuration stored in that file instead of the current backend settings. If that configuration contains time-limited credentials, they may expire before you finish applying the plan. Use environment variables to pass credentials when you need to use different values between the plan and apply steps.

#### Backend Types

The block label of the backend block (`"remote"`, in the example above) indicates which backend type to use. Terraform has a built-in selection of backends, and the configured backend must be available in the version of Terraform you are using.

The arguments used in the block's body are specific to the chosen backend type; they configure where and how the backend will store the configuration's state, and in some cases configure other behavior.

Some backends allow providing access credentials directly as part of the configuration for use in unusual situations, for pragmatic reasons. However, in normal use, we _do not_ recommend including access credentials as part of the backend configuration. Instead, leave those arguments completely unset and provide credentials using the credentials files or environment variables that are conventional for the target system, as described in the documentation for each backend.

Refer to the page for each backend type for full details and that type's configuration arguments.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- hashicorp/terraform contributors — MPL 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
