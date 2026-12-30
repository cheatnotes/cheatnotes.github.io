# OpenTofu Cheat Sheet

Model service ports, produce JSON outputs and compare environments using local state.

## OpenTofu commands

Use tofu in an isolated OpenTofu project. Verify backend access, encryption keys and provider constraints before migration. Never let two engines write the same state concurrently. Keep plan and state files private.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://opentofu.org/docs/cli/commands/) · 34 commands

### Project and migration checks

**Check** · Identify the selected OpenTofu binary.

```bash
tofu version
```

**Check** · Inspect commands available in your release.

```bash
tofu -help
```

**Check** · Check supported backend initialization options.

```bash
tofu init -help
```

**Change** · Install dependencies in a clean validation checkout without a remote backend.

```bash
tofu init -backend=false
```

**Change** · Initialize the configured backend with lab credentials.

```bash
tofu init
```

**Change** · Reuse dependency pins and reject lock changes in CI.

```bash
tofu init -lockfile=readonly
```

**Change** · Re-evaluate allowed provider versions in a review branch.

```bash
tofu init -upgrade
```

**Check** · Compare configured and state provider sources.

```bash
tofu providers
```

**Check** · Inspect installed resource and attribute schemas.

```bash
tofu providers schema -json
```

**Change** · Populate a provider installation mirror in a new directory.

```bash
tofu providers mirror ./mirror
```

**Check** · Verify canonical formatting without edits.

```bash
tofu fmt -recursive -check
```

**Change** · Format the module tree.

```bash
tofu fmt -recursive
```

**Check** · Emit diagnostics for automation.

```bash
tofu validate -json
```

**Check** · Inspect dependency ordering in DOT format.

```bash
tofu graph
```

### Preview and apply

**Check** · List backend workspaces.

```bash
tofu workspace list
```

**Change** · Start a fresh isolated state if supported by your backend.

```bash
tofu workspace new sandbox
```

**Change** · Select the test workspace.

```bash
tofu workspace select sandbox
```

**Check** · Confirm selection before planning.

```bash
tofu workspace show
```

**Check** · Check inputs without interactive prompts.

```bash
tofu plan -input=false -var-file=sandbox.tfvars
```

**Check** · Inspect out-of-band changes after migration.

```bash
tofu plan -refresh-only
```

**Check** · Return two when a valid plan has changes.

```bash
tofu plan -detailed-exitcode
```

**Change** · Save an execution plan under restricted file permissions.

```bash
tofu plan -out=sandbox.plan -lock-timeout=2m
```

**Check** · Check additions, replacements and deletions.

```bash
tofu show sandbox.plan
```

**Change** · Execute the approved plan immediately without another confirmation.

```bash
tofu apply sandbox.plan
```

**Check** · Extract a nonsecret application URL.

```bash
tofu output -raw url
```

**Check** · Preview the removal set before decommissioning.

```bash
tofu plan -destroy
```

### State operations

**Check** · Enumerate tracked addresses.

```bash
tofu state list
```

**Check** · Restrict inspection to a module.

```bash
tofu state list module.network
```

**Check** · Review a tracked bucket binding.

```bash
tofu state show aws_s3_bucket.assets
```

**Change** · Store a private recovery snapshot.

```bash
tofu state pull > before-move.json
```

**Change** · Bind a real lab bucket after adding the resource definition.

```bash
tofu import aws_s3_bucket.assets my-existing-lab-bucket
```

**Change** · Coordinate a state rename with a configuration change.

```bash
tofu state mv aws_s3_bucket.assets aws_s3_bucket.static
```

**Check** · Preview detaching a resource without deleting it.

```bash
tofu state rm -dry-run aws_s3_bucket.static
```

**Remove** · Delete an empty inactive test workspace.

```bash
tofu workspace delete sandbox
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `map(number)` | Named numeric settings |
| `for` | Transform a collection |
| `plan` | Preview changes |
| `output -json` | Machine-readable values |

## Before you start

OpenTofu CLI and Python 3. Use an isolated working directory. No remote provider or credentials are needed.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `main.tf`

```hcl
variable "ports" {
  type    = map(number)
  default = { api = 8080, metrics = 9090 }
  validation {
    condition     = alltrue([for p in values(var.ports) : p >= 1 && p <= 65535 && p == floor(p)])
    error_message = "Use integer ports between 1 and 65535."
  }
}

output "endpoints" {
  value = { for name, port in var.ports : name => "http://localhost:${port}" }
}
```

## Generate local outputs

```bash
tofu init
tofu validate
tofu plan -out=local.plan
tofu show local.plan
tofu apply local.plan
```

The output map contains two URLs. It describes desired endpoints and starts no processes. Apply only the reviewed local plan.

## Consume the result

```bash
tofu output -json endpoints > endpoints.json
python3 -m json.tool endpoints.json
tofu plan -var='ports={api=8081,metrics=9090}'
```

The second plan should change only the API URL. Supplying a map replaces the entire input, so retain metrics explicitly.

## Troubleshooting

**Unexpected deletion** — Inspect the complete replacement map and any automatic variable files.

**Validation error** — Check for zero, fractional values and ports above 65535. Use `tofu console` to explore expressions.

## Further reading

[OpenTofu documentation](https://opentofu.org/docs/language/values/outputs/)


## Practice lab

### A map override drops an endpoint

Save two named entries in an input map and plan an override with just one entry. Inspect the resulting output. Decide whether callers provide a complete map or a partial overlay, then make merge behavior explicit and test both cases.

## OpenTofu reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Commands · Init · Plan · Apply

### Commands · Init

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/cli/commands/init.mdx)

The `tofu init` command initializes a working directory containing OpenTofu configuration files. This is the first command that should be run after writing a new OpenTofu configuration or cloning an existing one from version control. It is safe to run this command multiple times.

#### Usage

This command performs several different initialization steps in order to prepare the current working directory for use with OpenTofu. More details on these are in the sections below, but in most cases it is not necessary to worry about these individual steps.

This command is always safe to run multiple times, to bring the working directory up to date with changes in the configuration. Though subsequent runs may give errors, this command will never delete your existing configuration or state.

This command requires value assignment for variables used in module sources and backend configuration blocks. Refer to Assigning Values to Root Module Variables for more information.

#### General Options

`-input=true` Ask for input if necessary. If false, will error if input was required.

`-lock=false` Disable locking of state files during state-related operations.

`-lock-timeout=` Override the time OpenTofu will wait to acquire a state lock. The default is `0s` (zero seconds), which causes immediate failure if the lock is already held by another process.

`-no-color` Disable color codes in the command output.

`-upgrade` Opt to upgrade modules and plugins as part of their respective installation steps. See the sections below for more details.

`-json` Produce output in a machine-readable JSON format, suitable for use in text editor integrations and other automated systems. Always disables color.

`-json-into=out.json` - Produces the same output as -json, but redirected to a file. This allows for simultaneous capture of both human readable and machine readable logs.

`-var 'NAME=VALUE'` - Sets a value for a single input variable declared in the root module of the configuration. Use this option multiple times to set more than one variable. Refer to Input Variables on the Command Line for more information.

`-var-file=FILENAME` - Sets values for potentially many input variables declared in the root module of the configuration, using definitions from a "tfvars" file. Use this option multiple times to include values from more than one file.

`-json` - Enables the machine readable JSON UI output. This implies `-input=false`, so the configuration must have no unassigned variable values to continue.

There are several other ways to set values for input variables in the root module, aside from the `-var` and `-var-file` options. Refer to Assigning Values to Root Module Variables for more information.

#### Copy a Source Module

By default, `tofu init` assumes that the working directory already contains a configuration and will attempt to initialize that configuration.

Optionally, init can be run against an empty directory with the `-from-module=MODULE-SOURCE` option, in which case the given module will be copied into the target directory before any other initialization steps are run.

Given a version control source, it can serve as a shorthand for checking out a configuration from version control and then initializing the working directory for it.

If the source refers to an _example_ configuration, it can be copied into a local directory to be used as a basis for a new configuration.

### Plan

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/cli/commands/plan.mdx)

Reads the current state of any already-existing remote objects to make sure that the OpenTofu state is up-to-date.

Compares the current configuration to the prior state and noting any differences.

Proposes a set of change actions that should, if applied, make the remote objects match the configuration.

The `plan` command alone does not actually carry out the proposed changes You can use this command to check whether the proposed changes match what you expected before you apply the changes or share your changes with your team for broader review.

If OpenTofu detects that no changes are needed to resource instances or to root module output values, `tofu plan` will report that no actions need to be taken.

If you are using OpenTofu directly in an interactive terminal and you expect to apply the changes OpenTofu proposes, you can alternatively run `tofu apply` directly. By default, the "apply" command automatically generates a new plan and prompts for you to approve it.

You can use the optional `-out=FILE` option to save the generated plan to a file on disk, which you can later execute by passing the file to `tofu apply` as an extra argument. This two-step workflow is primarily intended for when running OpenTofu in automation.

If you run `tofu plan` without the `-out=FILE` option then it will create a _speculative plan_, which is a description of the effect of the plan but without any intent to actually apply it.

In teams that use a version control and code review workflow for making changes to real infrastructure, developers can use speculative plans to verify the effect of their changes before submitting them for code review. However, it's important to consider that other changes made to the target system in the meantime might cause the final effect of a configuration change to be different than what an earlier speculative plan indicated, so you should always re-check the final non-speculative plan before applying to make sure that it still matches your intent.

#### Usage

The `plan` subcommand looks in the current working directory for the root module configuration.

Planning Modes: There are some special alternative planning modes that you can use for some special situations where your goal is not just to change the remote system to match your configuration.

Planning Options: Alongside the special planning modes, there are also some options you can set in order to customize the planning process for unusual needs.

Resource Targeting is one particular special planning option that has some important caveats associated with it.

Other Options: These change the behavior of the planning command itself, rather than customizing the content of the generated plan.

#### Planning Modes

Destroy mode: creates a plan whose goal is to destroy all remote objects that currently exist, leaving an empty OpenTofu state. It is the same as running `tofu destroy`. Destroy mode can be useful for situations like transient development environments, where the managed objects cease to be useful once the development task is complete.

### Apply

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/cli/commands/apply.mdx)

The `tofu apply` command executes the actions proposed in a OpenTofu plan.

#### Automatic Plan Mode

When you run `tofu apply` without passing a saved plan file, OpenTofu automatically creates a new execution plan as if you had run `tofu plan`, prompts you to approve that plan, and takes the indicated actions. You can use all of the planning modes and planning options to customize how OpenTofu will create the plan.

You can pass the `-auto-approve` option to instruct OpenTofu to apply the plan without asking for confirmation.

If you use `-auto-approve`, we recommend making sure that no one can change your infrastructure outside of your OpenTofu workflow. This minimizes the risk of unpredictable changes and configuration drift.

#### Saved Plan Mode

When you pass a saved plan file to `tofu apply`, OpenTofu takes the actions in the saved plan without prompting you for confirmation. You may want to use this two-step workflow when running OpenTofu in automation.

Use `tofu show` to inspect a saved plan file before applying it.

When using a saved plan, you cannot specify any additional planning modes or options. These options only affect OpenTofu's decisions about which actions to take, and the plan file contains the final results of those decisions.

#### Ephemeral variables

Since ephemeral variables can't be stored in a planfile, any ephemeral variables set during the generation of a planfile from `tofu plan` must also be set when running tofu apply.

For example, if `-var` has been used to provide an ephemeral variable `token` to create the planfile (`tofu plan -var "token=$MY_TOKEN"`), the same argument _must_ be set for the apply command (`tofu apply -var "token=$MY_TOKEN" planfile`). If required ephemeral variables are not provided to the apply command, OpenTofu will exit with a clear message of additional variables that must be specified.

#### Plan Options

Without a saved plan file, `tofu apply` supports all planning modes and planning options available for `tofu plan`.

Planning Modes: These include `-destroy`, which creates a plan to destroy all remote objects, and `-refresh-only`, which creates a plan to update OpenTofu state and root module output values.

Planning Options: These include specifying which resource instances OpenTofu should replace, setting OpenTofu input variables, etc.

#### Apply Options

The following options change how the apply command executes and reports on the apply operation.

`-auto-approve` - Skips interactive approval of plan before applying. This option is ignored when you pass a previously-saved plan file, because OpenTofu considers you passing the plan file as the approval and so will never prompt in that case.

`-input=false` - Disables all of OpenTofu's interactive prompts. Note that this also prevents OpenTofu from prompting for interactive approval of a plan, so OpenTofu will conservatively assume that you do not wish to apply the plan, causing the operation to fail.

`-json` - Enables the machine readable JSON UI output. This implies `-input=false`, so the configuration must have no unassigned variable values to continue. To enable this flag, you must also either enable the `-auto-approve` flag or specify a previously-saved plan.

`-parallelism=n` - Limit the number of concurrent operation as OpenTofu walks the graph. Defaults to 10.

`-var 'foo=bar'` - Set a variable in the OpenTofu configuration. This flag can be set multiple times.

`-var-file=foo` - Set variables in the OpenTofu configuration from a file. If "terraform.tfvars" or any ".auto.tfvars" files are present, they will be automatically loaded.

All planning modes and planning options for `tofu plan` - Customize how OpenTofu will create the plan. Only available when you run `tofu apply` without a saved plan file.

## Purpose · Locals · Syntax

### Purpose

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/state/purpose.mdx)

#### Purpose of OpenTofu State

State is a necessary requirement for OpenTofu to function. It is often asked if it is possible for OpenTofu to work without state, or for OpenTofu to not use state and just inspect real world resources on every run. This page will help explain why OpenTofu state is required.

As you'll see from the reasons below, state is required. And in the scenarios where OpenTofu may be able to get away without state, doing so would require shifting massive amounts of complexity from one place (state) to another place (the replacement concept).

#### Mapping to the Real World

OpenTofu requires some sort of database to map OpenTofu config to the real world. For example, when you have a resource `resource "aws_instance" "foo"` in your configuration, OpenTofu uses this mapping to know that the resource `resource "aws_instance" "foo"` represents a real world object with the instance ID `i-abcd1234` on a remote system.

For some providers like AWS, OpenTofu could theoretically use something like AWS tags. Early prototypes of OpenTofu actually had no state files and used this method. However, we quickly ran into problems. The first major issue was a simple one: not all resources support tags, and not all cloud providers support tags.

Therefore, for mapping configuration to resources in the real world, OpenTofu uses its own state structure.

OpenTofu expects that each remote object is bound to only one resource instance in the configuration. If a remote object is bound to multiple resource instances, the mapping from configuration to the remote object in the state becomes ambiguous, and OpenTofu may behave unexpectedly. OpenTofu can guarantee a one-to-one mapping when it creates objects and records their identities in the state. When importing objects created outside of OpenTofu, you must make sure that each distinct object is imported to only one resource instance.

#### Metadata

Alongside the mappings between resources and remote objects, OpenTofu must also track metadata such as resource dependencies.

OpenTofu typically uses the configuration to determine dependency order. However, when you delete a resource from an OpenTofu configuration, OpenTofu must know how to delete that resource from the remote system. OpenTofu can see that a mapping exists in the state file for a resource not in your configuration and plan to destroy. However, since the configuration no longer exists, the order cannot be determined from the configuration alone.

To ensure correct operation, OpenTofu retains a copy of the most recent set of dependencies within the state. Now OpenTofu can still determine the correct order for destruction from the state when you delete one or more items from the configuration.

One way to avoid this would be for OpenTofu to know a required ordering between resource types. For example, OpenTofu could know that servers must be deleted before the subnets they are a part of. The complexity for this approach quickly explodes, however: in addition to OpenTofu having to understand the ordering semantics of every resource for every _provider_, OpenTofu must also understand the ordering _across providers_.

OpenTofu also stores other metadata for similar reasons, such as a pointer to the provider configuration that was most recently used with the resource in situations where multiple aliased providers are present.

### Locals

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/values/locals.mdx)

#### Local Values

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

#### Ephemerality

Any inclusion of an ephemeral value in an expression will make the local value ephemeral. Some examples:

```
variable "var1" {
  type = string
}

variable "var2" {
  type      = string
  ephemeral = true
}

locals {
  l1 = var.var1 == "" ? "" : var.var1 // => not ephemeral
  l2 = var.var2 // => ephemeral
  l3 = var.var2 == "" ? "" : var.var1 // => ephemeral
}
```

For an in-depth example on how to use ephemeral locals, please refer to this example.

### Syntax

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/modules/syntax.mdx)

#### Module Blocks

A _module_ is a container for multiple resources that are used together.

Every OpenTofu configuration has at least one module, known as its _root module_, which consists of the resources defined in the `.tf` and `.tofu` files in the main working directory.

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

OpenTofu defines a few other meta-arguments that can be used with all modules, including `for_each` and `depends_on`.

#### Source

All modules require a `source` argument, which is a meta-argument defined by OpenTofu. Its value is either the path to a local directory containing the module's configuration files, or a remote module source that OpenTofu should download and use.

The same source address can be specified in multiple `module` blocks to create multiple copies of the resources defined within, possibly with different variable values.

After adding, removing, or modifying `module` blocks, you must re-run `tofu init` to allow OpenTofu the opportunity to adjust the installed modules. By default this command will not upgrade an already-installed module; use the `-upgrade` option to instead upgrade to the newest available version.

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

The `version` argument accepts a version constraint string. OpenTofu will use the newest installed version of the module that meets the constraint; if no acceptable versions are installed, it will download the newest version that meets the constraint.

Version constraints are supported only for modules installed from a module registry, such as the Public OpenTofu Registry or any TACOS (TF Automation and Collaboration Software) private modules registry. Other module sources can provide their own versioning mechanisms within the source string itself, or might not support versions at all. In particular, modules sourced from local file paths do not support `version`; since they're loaded from the same source repository, they always share the same version as their caller.

## Values · Outputs · For · Syntax

### Values · Outputs

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/values/outputs.mdx)

#### Output Values

Output values make information about your infrastructure available on the command line, and can expose information for other OpenTofu configurations to use. Output values are similar to return values in programming languages.

A child module can use outputs to expose a subset of its resource attributes to a parent module.

A root module can use outputs to print certain values in the CLI output after running `tofu apply`.

When using remote state, root module outputs can be accessed by other configurations via a `terraform_remote_state` data source.

Resource instances managed by OpenTofu each export attributes whose values can be used elsewhere in configuration. Output values are a way to expose some of that information to the user of your module.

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

Outputs are only rendered when OpenTofu applies your plan. Running `tofu plan` will not render outputs.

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

OpenTofu will hide values marked as sensitive in the messages from `tofu plan` and `tofu apply`. In the following scenario, our root module has an output declared as sensitive and a module call with a sensitive output, which we then use in a resource attribute.

OpenTofu will still record sensitive values in the state, and so anyone who can access the state data will have access to the sensitive values in cleartext.

### For

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/expressions/for.mdx)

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

A `for` expression alone can only produce either an object value or a tuple value, but OpenTofu's automatic type conversion rules mean that you can typically use the results in locations where lists, maps, and sets are expected.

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

Because `for` expressions can convert from unordered types (maps, objects, sets) to ordered types (lists, tuples), OpenTofu must choose an implied ordering for the elements of an unordered collection.

For maps and objects, OpenTofu sorts the elements by key or attribute name, using lexical sorting.

For sets of strings, OpenTofu sorts the elements by their value, using lexical sorting.

For sets of other types, OpenTofu uses an arbitrary ordering that may change in future versions. We recommend converting the expression result into a set to make it clear elsewhere in the configuration that the result is unordered. You can use the `toset` function to concisely convert a `for` expression result to be of a set type.

```hcl
toset([for e in var.set : e.example])
```

#### Grouping Results

If the result type is an object (using `{` and `}` delimiters) then normally the given key expression must be unique across all elements in the result, or OpenTofu will return an error.

### Syntax · Language

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/resources/syntax.mdx)

#### Resource Blocks

_Resources_ are the most important element in the OpenTofu language. Each resource block describes one or more infrastructure objects, such as virtual networks, compute instances, or higher-level components such as DNS records.

#### Resource Syntax

Resource declarations can include a number of advanced features, but only a small subset are required for initial use. More advanced syntax features, such as single resource declarations that produce multiple similar remote objects, are described later in this page.

```hcl
resource "aws_instance" "web" {
  ami           = "ami-a1b2c3d4"
  instance_type = "t2.micro"
}
```

A `resource` block declares a resource of a given type ("aws_instance") with a given local name ("web"). The name is used to refer to this resource from elsewhere in the same module, but has no significance outside that module's scope.

The resource type and name together serve as an identifier for a given resource and so must be unique within a module.

Within the block body (between `{` and `}`) are the configuration arguments for the resource itself. Most arguments in this section depend on the resource type, and indeed in this example both `ami` and `instance_type` are arguments defined specifically for the `aws_instance` resource type.

Resource names must start with a letter or underscore, and may contain only letters, digits, underscores, and dashes.

#### Resource Types

Each resource is associated with a single _resource type_, which determines the kind of infrastructure object it manages and what arguments and other attributes the resource supports.

#### Providers

Each resource type is implemented by a provider, which is a plugin for OpenTofu that offers a collection of resource types. A provider usually provides resources to manage a single cloud or on-premises infrastructure platform. Providers are distributed separately from OpenTofu itself, but OpenTofu can automatically install most providers when initializing a working directory.

In order to manage resources, a module must specify which providers it requires. Additionally, most providers need some configuration in order to access their remote APIs, and the root module must provide that configuration.

Provider Requirements, for declaring which providers a module uses.

Provider Configuration, for configuring provider settings.

OpenTofu usually automatically determines which provider to use based on a resource type's name. (By convention, resource type names start with their provider's preferred local name.) When using multiple configurations of a provider (or non-preferred local provider names), you must use the `provider` meta-argument to manually choose an alternate provider configuration. See the `provider` meta-argument for more details.

#### Resource Arguments

Most of the arguments within the body of a `resource` block are specific to the selected resource type. The resource type's documentation lists which arguments are available and how their values should be formatted.

The values for resource arguments can make full use of expressions and other dynamic OpenTofu language features.

There are also some _meta-arguments_ that are defined by OpenTofu itself and apply across all resource types. (See Meta-Arguments below.)

#### Documentation for Resource Types

Every provider has its own documentation, describing its resource types and their arguments.

Most publicly available providers are distributed on the Public Terraform Registry, which also hosts their documentation. When viewing a provider's page on the OpenTofu Registry, you can click the "Documentation" link in the header to browse its documentation. Provider documentation on the registry is versioned, and you can use the dropdown version menu in the header to switch which version's documentation you are viewing.

## Encryption · Variables · Expressions · Types

### Encryption

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/state/encryption.mdx)

#### State and Plan Encryption

OpenTofu supports encrypting state and plan files at rest, both for local storage and when using a backend. In addition, you can also use encryption with the `terraform_remote_state` data source. This page explains how to set up encryption and what encryption method is suitable for which use case.

#### General guidance and pitfalls (please read)

When you enable encryption, your state and plan files become unrecoverable without the appropriate encryption key. Please make sure you read this section carefully before enabling encryption.

When you enable encryption, OpenTofu will encrypt state data *at rest*. If an attacker were to gain access to your state file, they should not be able to read it and use the sensitive values (e.g. access keys) contained in the state file.

However, encryption does not protect against data loss (your state file getting damaged) and it also does not protect against replay attack (an attacker using an older state or plan file and tricking you into running it). Additionally, OpenTofu does not and cannot protect the sensitive values in the state file from the person running the `tofu` command.

When you enable encryption, consider who needs access to your state file directly. If you have more than a very small number of people with access needs, you may want to consider running your production `plan` and `apply` runs from a continuous integration system to protect both the encryption key and the sensitive values in your state.

You will also need to decide what kind of key you would like to use based on your security requirements. You can either opt for a static passphrase or you can choose a key management system. If you opt for a key management system, it is imperative to configure automatic key rotation for some encryption methods. This is particularly crucial if the encryption algorithm you choose has the potential to reach a point of 'key saturation', where the maximum safe usage limit of the key is approached, such as AES-GCM. You can find more information about this in the encryption methods section below.

If you use a key management system (AWS KMS, GCP Cloud KMS, Azure Key Vault, or OpenBao), use a separate key for each state file rather than sharing one key across many states. See Key providers for the reasoning.

Finally, before enabling encryption, please exercise your disaster recovery plan and make a temporary backup of your unencrypted state file. Also, make sure you have backups of your keys. Once you enable encryption, OpenTofu cannot read your state file without the correct key.

#### Migrating from an unencrypted state/plan

If you have a pre-existing state file and want to enable encryption, simply enabling encryption is not enough as OpenTofu will refuse to read plain text data. This is a protection mechanism to prevent OpenTofu from reading manipulated, unencrypted data. Please see the initial setup section below for detailed migration instructions.

#### Compatibility guarantee

Research in cryptography can change the state of the art quickly. We will support all key providers and methods as documented for +1 minor version, but may introduce new versions of the same key providers and methods (e.g. `aes_gcm_v2`), or new key providers and methods in any minor version. If we deprecate a key provider or method, you will receive a warning on the console when running `tofu plan` or `tofu apply`. If you receive such a warning, please switch before upgrading to the next version.

### Variables

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/values/variables.mdx)

#### Input Variables

Input variables let you customize aspects of modules without altering the module's own source code. This functionality allows you to share modules across different OpenTofu configurations, making your module composable and reusable.

When you declare variables in the root module of your configuration, you can set their values using CLI options and environment variables. When you declare them in child modules, the calling module should pass values in the `module` block.

For brevity, input variables are often referred to as just "variables" or "OpenTofu variables" when it is clear from context what sort of variable is being discussed. Other kinds of variables in OpenTofu include _environment variables_ (set by the shell where OpenTofu runs) and _expression variables_ (used to indirectly represent a value in an expression).

#### Declaring an Input Variable

The label after the `variable` keyword is a name for the variable, which must be unique among all variables in the same module. This name is used to assign a value to the variable from outside and to reference the variable's value from within the module.

The name of a variable can be any valid identifier _except_ the following: `source`, `version`, `providers`, `count`, `for_each`, `lifecycle`, `depends_on`, `locals`.

These names are reserved for meta-arguments in module configuration blocks, and cannot be declared as variable names.

#### Arguments

`default` - A default value which then makes the variable optional.

`type` - This argument specifies what value types are accepted for the variable.

`description` - This specifies the input variable's documentation.

`validation` - A block to define validation rules, usually in addition to type constraints.

`sensitive` - Limits OpenTofu UI output when the variable is used in configuration.

`ephemeral` - Limits the usage of the variable to ephemeral contexts.

`nullable` - Specify if the variable can be `null` within the module.

`deprecated` - Mark the variable as deprecated to warn callers about migration.

`const` - Value must be constant (evaluated without state).

#### Default values

The variable declaration can also include a `default` argument. If present, the variable is considered to be _optional_ and the default value will be used if no value is set when calling the module or running OpenTofu. The `default` argument requires a literal value and cannot reference other objects in the configuration.

#### Type Constraints

The `type` argument in a `variable` block allows you to restrict the type of value that will be accepted as the value for a variable. If no type constraint is set then a value of any type is accepted.

While type constraints are optional, we recommend specifying them; they can serve as helpful reminders for users of the module, and they allow OpenTofu to return a helpful error message if the wrong type is used.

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

### Expressions · Types

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/expressions/types.mdx)

#### Types and Values

The result of an expression is a _value_. All values have a _type_, which dictates where that value can be used and what transformations can be applied to it.

#### Types

`string`: a sequence of Unicode characters representing some text, like `"hello"`.

`number`: a numeric value. The `number` type can represent both whole numbers like `15` and fractional values like `6.283185`.

`bool`: a boolean value, either `true` or `false`. `bool` values can be used in conditional logic.

`list`: a sequence of values, like `["us-west-1a", "us-west-1c"]`. Elements in a list are identified by consecutive whole numbers, starting with zero.

`set`: a collection of unique values that do not have any secondary identifiers or ordering.

`map`: a group of values identified by named labels, like `{name = "Mabel", age = 52}`.

Strings, numbers, and bools are sometimes called _primitive types._ Lists and sets are forms of tuples. Maps are a form of objects. Tuples and maps are sometimes called _complex types,_ _structural types,_ or _collection types._ See Type Constraints for a more detailed description of complex types.

`null`: a value that represents _absence_ or _omission._ If you set an argument of a resource to `null`, OpenTofu behaves as though you had completely omitted it — it will use the argument's default value if it has one, or raise an error if the argument is mandatory. `null` is most useful in conditional expressions, so you can dynamically omit an argument if a condition isn't met.

#### Literal Expressions

A _literal expression_ is an expression that directly represents a particular constant value. OpenTofu has a literal expression syntax for each of the value types described above.

#### Strings

Strings are usually represented by a double-quoted sequence of Unicode characters, `"like this"`. There is also a "heredoc" syntax for more complex strings.

String literals are the most complex kind of literal expression in OpenTofu, and have their own page of documentation. See Strings for information about escape sequences, the heredoc syntax, interpolation, and template directives.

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

## Behavior · Strings · References

### Behavior

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/resources/behavior.mdx)

#### Resource Behavior

A `resource` block declares that you want a particular infrastructure object to exist with the given settings. If you are writing a new configuration for the first time, the resources it defines will exist _only_ in the configuration, and will not yet represent real infrastructure objects in the target platform.

_Applying_ an OpenTofu configuration is the process of creating, updating, and destroying real infrastructure objects in order to make their settings match the configuration.

#### How OpenTofu Applies a Configuration

When OpenTofu creates a new infrastructure object represented by a `resource` block, the identifier for that real object is saved in OpenTofu's state, allowing it to be updated and destroyed in response to future changes. For resource blocks that already have an associated infrastructure object in the state, OpenTofu compares the actual configuration of the object with the arguments given in the configuration and, if necessary, updates the object to match the configuration.

_Create_ resources that exist in the configuration but are not associated with a real infrastructure object in the state.

_Destroy_ resources that exist in the state but no longer exist in the configuration.

_Forget_ resources that exist in the state but no longer in the configuration and are referenced in a `removed` block within the configuration.

_Update in-place_ resources whose arguments have changed.

_Destroy and re-create_ resources whose arguments have changed but which cannot be updated in-place due to remote API limitations.

This general behavior applies for all resources, regardless of type. The details of what it means to create, update, or destroy a resource are different for each resource type, but this standard set of verbs is common across them all.

The meta-arguments within `resource` blocks, documented in the sections below, allow some details of this standard resource behavior to be customized on a per-resource basis.

#### Accessing Resource Attributes

Expressions within an OpenTofu module can access information about resources in the same module, and you can use that information to help configure other resources. Use the `..` syntax to reference a resource attribute in an expression.

In addition to arguments specified in the configuration, resources often provide read-only attributes with information obtained from the remote API; this often includes things that can't be known until the resource is created, like the resource's unique random ID.

Many providers also include data sources, which are a special type of resource used only for looking up information.

For a list of the attributes a resource or data source type provides, consult its documentation; these are generally included in a second list below its list of configurable arguments.

#### Resource Dependencies

Most resources in a configuration don't have any particular relationship, and OpenTofu can make changes to several unrelated resources in parallel.

However, some resources must be processed after other specific resources; sometimes this is because of how the resource works, and sometimes the resource's configuration just requires information generated by another resource.

Most resource dependencies are handled automatically. OpenTofu analyses any expressions within a `resource` block to find references to other objects, and treats those references as implicit ordering requirements when creating, updating, or destroying resources. Since most resources with behavioral dependencies on other resources also refer to those resources' data, it's usually not necessary to manually specify dependencies between resources.

### Strings

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/expressions/strings.mdx)

#### Strings and Templates

String literals are the most complex kind of literal expression in OpenTofu, and also the most commonly used.

OpenTofu supports both a quoted syntax and a "heredoc" syntax for strings. Both of these syntaxes support template sequences for interpolating values and manipulating text.

#### Quoted Strings

A quoted string is a series of characters delimited by straight double-quote characters (`"`).

```
"hello"
```

#### Heredoc Strings

OpenTofu also supports a "heredoc" style of string literal inspired by Unix shell languages, which allows multi-line strings to be expressed more clearly.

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

The `&lt;&lt;` marker followed by any identifier at the end of a line introduces the sequence. OpenTofu then processes the following lines until it finds one that consists entirely of the identifier given in the introducer.

#### Generating JSON or YAML

Don't use "heredoc" strings to generate JSON or YAML. Instead, use the `jsonencode` function or the `yamlencode` function so that OpenTofu can be responsible for guaranteeing valid JSON or YAML syntax.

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

In this case, OpenTofu analyses the lines in the sequence to find the one with the smallest number of leading spaces, and then trims that many spaces from the beginning of all of the lines, leading to the following result:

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

### References

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/expressions/references.mdx)

#### References to Named Values

OpenTofu makes several kinds of named values available. Each of these names is an expression that references the associated value. You can use them as standalone expressions, or combine them with other expressions to compute new values.

#### Types of Named Values

Filesystem and workspace info

The sections below explain each kind of named value in detail.

Although many of these names use dot-separated paths that resemble attribute notation for elements of object values, they are not implemented as real objects. This means you must use them exactly as written: you cannot use square-bracket notation to replace the dot-separated paths, and you cannot iterate over the "parent object" of a named entity; for example, you cannot use `aws_instance` in a `for` expression to iterate over every AWS instance resource.

#### Resources

`.` represents a managed resource of the given type and name.

If the resource doesn't use `count` or `for_each`, the reference's value is an object. The resource's attributes are elements of the object, and you can access them using dot or square bracket notation.

If the resource has the `count` argument set, the reference's value is a _list_ of objects representing its instances.

If the resource has the `for_each` argument set, the reference's value is a _map_ of objects representing its instances.

Any named value that does not match another pattern listed below will be interpreted by OpenTofu as a reference to a managed resource.

#### Input Variables

`var.` is the value of the input variable of the given name.

If the variable has a type constraint (`type` argument) as part of its declaration, OpenTofu will automatically convert the caller's given value to conform to the type constraint.

For that reason, you can safely assume that a reference using `var.` will always produce a value that conforms to the type constraint, even if the caller provided a value of a different type that was automatically converted.

In particular, note that if you define a variable as being of an object type with particular attributes then only _those specific attributes_ will be available in expressions elsewhere in the module, even if the caller actually passed in a value with additional attributes. You must define in the type constraint all of the attributes you intend to use elsewhere in your module.

#### Local Values

`local.` is the value of the local value of the given name.

Local values can refer to other local values, even within the same `locals` block, as long as you don't introduce circular dependencies.

#### Child Module Outputs

`module.` is an value representing the results of a `module` block.

If the corresponding `module` block does not have either `count` nor `for_each` set then the value will be an object with one attribute for each output value defined in the child module. To access one of the module's output values, use `module..`.

If the corresponding `module` uses `for_each` then the value will be a map of objects whose keys correspond with the keys in the `for_each` expression, and whose values are each objects with one attribute for each output value defined in the child module, each representing one module instance.

## Requirements · Providers · Configuration · Conditionals

### Requirements

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/providers/requirements.mdx)

#### Provider Requirements

OpenTofu relies on plugins called "providers" to interact with remote systems. OpenTofu configurations must declare which providers they require, so that OpenTofu can install and use them. This page documents how to declare providers so OpenTofu can install them.

Additionally, some providers require configuration (like endpoint URLs or cloud regions) before they can be used. The Provider Configuration page documents how to configure settings for providers.

#### Requiring Providers

Each module must declare which providers it requires, so that OpenTofu can install and use them. Provider requirements are declared in a `required_providers` block.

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

#### Names and Addresses

A unique _source address,_ which is only used when requiring a provider.

A _local name,_ which is used everywhere else in a module.

#### Local Names

Local names are module-specific, and are assigned when requiring a provider. Local names must be unique per-module.

Users of a provider can choose any local name for it. However, nearly every provider has a _preferred local name,_ which it uses as a prefix for all of its resource types. (For example, resources from `hashicorp/aws` all begin with `aws`, like `aws_instance` or `aws_security_group`.)

Whenever possible, you should use a provider's preferred local name. This makes your configurations easier to understand, and lets you omit the `provider` meta-argument from most of your resources. (If a resource doesn't specify which provider configuration to use, OpenTofu interprets the first word of the resource type as a local provider name.)

#### Source Addresses

A provider's source address is its global identifier. It also specifies the primary location where OpenTofu can download it.

Hostname (optional): The hostname of the registry that distributes the provider. If omitted, this defaults to `registry.opentofu.org`.

Namespace: An organizational namespace within the specified registry. In most cases this represents the organization that publishes the provider. This field may have other meanings for other registry hosts.

Type: A short name for the platform or system the provider manages. Must be unique within a particular namespace on a particular registry host.

The type is usually the provider's preferred local name. (There are exceptions; for example, `hashicorp/google-beta` is an alternate release channel for `hashicorp/google`, so its preferred local name is `google`. If in doubt, check the provider's documentation.)

For example, the official HTTP provider belongs to the `hashicorp` namespace on `registry.opentofu.org`, so its source address is `registry.opentofu.org/hashicorp/http` or, more commonly, just `hashicorp/http`.

The source address with all three components given explicitly is called the provider's _fully-qualified address_. You will see fully-qualified address in various outputs, like error messages, but in most cases a simplified display version is used. This display version omits the source host when it is the public registry, so you may see the shortened version `"hashicorp/random"` instead of `"registry.opentofu.org/hashicorp/random"`.

### Providers · Configuration

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/providers/configuration.mdx)

#### Provider Configuration

Providers allow OpenTofu to interact with cloud providers, SaaS providers, and other APIs.

Some providers require you to configure them with endpoint URLs, cloud regions, or other settings before OpenTofu can use them. This page documents how to configure settings for providers.

Additionally, all OpenTofu configurations must declare which providers they require so that OpenTofu can install and use them. The Provider Requirements page documents how to declare providers so OpenTofu can install them.

A provider configuration is defined using a `provider` block:

```hcl
provider "google" {
  project = "acme-app"
  region  = "us-central1"
}
```

The name given in the block header (`"google"` in this example) is the local name of the provider to configure. Each module has its own namespace of provider local names, defined in its `required_providers` block.

The body of the block (between `{` and `}`) contains configuration arguments for the provider. Most arguments in this section are defined by the provider itself; in this example both `project` and `region` are specific to the `google` provider.

You can use expressions in the values of these configuration arguments, but can only refer to values that are known before the configuration is applied. This means you can safely reference input variables, but not attributes exported by resources unless they are defined directly in the configuration or documented as being available during the planning phase.

You can use ephemeral values to configure a provider. These can come from multiple places, such as variables, outputs or ephemeral resources. A provider configuration example is included in the ephemeral documentation.

A provider's documentation should list which configuration arguments it expects. For providers distributed on the Public OpenTofu Registry, versioned documentation is available on each provider's page, via the "Documentation" link in the provider's header.

Some providers can use shell environment variables (or other alternate sources, like VM instance profiles) as values for some of their arguments; when available, we recommend using this as a way to keep credentials out of your version-controlled OpenTofu code.

`alias`, for defining additional configurations for the same provider

`for_each`, for defining multiple dynamic instances of a provider configuration

`version`, which we no longer recommend (use provider requirements instead)

Unlike many other objects in the OpenTofu language, a `provider` block may be omitted if its contents would otherwise be empty. OpenTofu assumes an empty default configuration for any provider that is not explicitly configured.

You can optionally define multiple configurations for the same provider, and select which one to use on a per-resource or per-module basis. The primary reason for this is to support multiple regions for a cloud platform; other examples include targeting multiple Docker hosts, multiple Consul hosts, etc.

To create multiple configurations for a given provider, include multiple `provider` blocks with the same provider name. For each additional non-default configuration, use the `alias` meta-argument to provide an extra name segment. A provider configuration with an alias is called an _alternate provider configuration_. For example:

```hcl
# The default provider configuration; resources that begin with `aws_` will use
# it as the default, and it can be referenced as `aws`.
provider "aws" {
  region = "us-east-1"
}

# Alternate provider configuration for west coast region; resources can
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

### Conditionals

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/expressions/conditionals.mdx)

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

The two result values may be of any type, but they must both be of the _same_ type so that OpenTofu can determine what type the whole conditional expression will return without knowing the condition value.

If the two result expressions don't produce the same type then OpenTofu will attempt to find a type that they can both convert to, and make those conversions automatically if so.

Relying on this automatic conversion behavior can be confusing for those who are not familiar with OpenTofu's conversion rules though, so we recommend being explicit using type conversion functions in any situation where there may be some uncertainty about the expected result type.

## Type constraints · Backends · Configuration

### Type constraints

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/expressions/type-constraints.mdx)

OpenTofu module authors and provider developers can use detailed type constraints to validate user-provided values for their input variables and resource arguments. This requires some additional knowledge about OpenTofu's type system, but allows you to build a more resilient user interface for your modules and resources.

#### Type Keywords and Constructors

Type constraints are expressed using a mixture of _type keywords_ and function-like constructs called _type constructors._

Type keywords are unquoted symbols that represent a static type.

Type constructors are unquoted symbols followed by a pair of parentheses, which contain an argument that specifies more information about the type. Without its argument, a type constructor does not fully represent a type; instead, it represents a _kind_ of similar types.

Type constraints look like other kinds of OpenTofu expressions, but are a special syntax. Within the OpenTofu language, they are only valid in the `type` argument of an input variable.

#### Primitive Types

`string`: a sequence of Unicode characters representing some text, such as `"hello"`.

`number`: a numeric value. The `number` type can represent both whole numbers like `15` and fractional values such as `6.283185`.

`bool`: either `true` or `false`. `bool` values can be used in conditional logic.

#### Conversion of Primitive Types

The OpenTofu language will automatically convert `number` and `bool` values to `string` values when needed, and vice-versa as long as the string contains a valid representation of a number or boolean value.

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

Although colons are valid delimiters between keys and values, `tofu fmt` ignores them. In contrast, `tofu fmt` attempts to vertically align equals signs.

#### Structural Types

A _structural_ type allows multiple values of _several distinct types_ to be grouped together as a single value. Structural types require a _schema_ as an argument, to specify which types are allowed for which elements.

### Backends · Configuration

[Source · opentofu/opentofu](https://github.com/opentofu/opentofu/blob/main/website/docs/language/settings/backends/configuration.mdx)

#### Backend Configuration

A backend defines where OpenTofu stores its state data files.

OpenTofu uses persisted state data to keep track of the resources it manages. Most non-trivial OpenTofu configurations either integrate with TACOS (TF Automation and Collaboration Software) or use a backend to store state remotely. This lets multiple people access the state data and work together on that collection of infrastructure resources.

#### Available Backends

By default, OpenTofu uses a backend called `local`, which stores state as a local file on disk. You can also configure one of the built-in backends included in this documentation.

Some of these backends act like plain remote disks for state files, while others support locking the state while operations are being performed. This helps prevent conflicts and inconsistencies. The built-in backends listed are the only backends. You cannot load additional backends as plugins.

#### Using a Backend Block

You do not need to configure a backend when using TACOS (TF Automation and Collaboration Software) because it automatically manages state in the workspaces associated with your configuration. If your configuration includes a `cloud` block, it cannot include a `backend` block.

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

A backend block cannot refer to values in the state or locals derived from the state (data source attributes).

#### Credentials and Sensitive Data

Backends store state in a remote service, which allows multiple people to access it. Accessing remote state generally requires access credentials, since state data contains extremely sensitive information.

We recommend using environment variables to supply credentials and other sensitive data. If you use `-backend-config` or hardcode these values directly in your configuration, OpenTofu will include these values in both the `.terraform` subdirectory and in plan files. This can leak sensitive credentials.

OpenTofu writes the backend configuration in plain text in two separate files.

The `.terraform/terraform.tfstate` file contains the backend configuration for the current working directory.

All plan files capture the information in `.terraform/terraform.tfstate` at the time the plan was created. This helps ensure OpenTofu is applying the plan to correct set of infrastructure.

When applying a plan that you previously saved to a file, OpenTofu uses the backend configuration stored in that file instead of the current backend settings. If that configuration contains time-limited credentials, they may expire before you finish applying the plan. Use environment variables to pass credentials when you need to use different values between the plan and apply steps.

#### Backend Types

The block label of the backend block (`"remote"`, in the example above) indicates which backend type to use. OpenTofu has a built-in selection of backends, and the configured backend must be available in the version of OpenTofu you are using.

The arguments used in the block's body are specific to the chosen backend type; they configure where and how the backend will store the configuration's state, and in some cases configure other behavior.

Some backends allow providing access credentials directly as part of the configuration for use in unusual situations, for pragmatic reasons. However, in normal use, we _do not_ recommend including access credentials as part of the backend configuration. Instead, leave those arguments completely unset and provide credentials using the credentials files or environment variables that are conventional for the target system, as described in the documentation for each backend.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- opentofu/opentofu contributors — MPL 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
