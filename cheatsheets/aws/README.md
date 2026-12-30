# AWS Cheat Sheet

Use the AWS CLI to check account identity, find running EC2 instances and summarize capacity by instance type.

## AWS commands

Use AWS CLI v2 and an IAM Identity Center profile called lab. Set the profile and region in this terminal first. Verify the account ID against the lab account before writing. Replace example IDs, function names and globally unique bucket names. Storage, log ingestion, compute and transfers can incur charges.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://docs.aws.amazon.com/cli/latest/reference/) · 41 commands

### Identity and region

**Check** · Confirm that the executable on PATH is version 2 before using SSO and newer flags.

```bash
aws --version
```

**Check** · Find configured profiles without opening credential files.

```bash
aws configure list-profiles
```

**Change** · Register a named profile interactively using the start URL and permission set your administrator supplied.

```bash
aws configure sso --profile lab
```

**Change** · Acquire a temporary browser session. Repeat when token refresh fails.

```bash
aws sso login --profile lab
```

**Change** · Apply the lab defaults only to this shell. Explicit command flags can override them.

```bash
export AWS_PROFILE=lab AWS_REGION=us-east-1 AWS_PAGER=""
```

**Check** · Inspect the effective region and credential sources. Check for unexpected environment overrides.

```bash
aws configure list
```

**Check** · Compare the returned account and role ARN with the intended deployment target.

```bash
aws sts get-caller-identity --output table
```

**Check** · Read the optional friendly account alias. An empty list does not indicate authentication failure.

```bash
aws iam list-account-aliases
```

### Compute and network

**Check** · List usable regions before investigating missing resources.

```bash
aws ec2 describe-regions --query 'Regions[].RegionName' --output text
```

**Check** · Flatten reservations into a running-instance inventory by size and zone.

```bash
aws ec2 describe-instances --filters Name=instance-state-name,Values=running --query 'Reservations[].Instances[].[InstanceId,InstanceType,Placement.AvailabilityZone]' --output table
```

**Check** · Separate infrastructure status checks from guest operating system health.

```bash
aws ec2 describe-instance-status --include-all-instances
```

**Check** · Identify address ranges and the default network before selecting subnets.

```bash
aws ec2 describe-vpcs --query 'Vpcs[].[VpcId,CidrBlock,IsDefault]' --output table
```

**Check** · Check subnet placement and available addresses within the chosen VPC.

```bash
aws ec2 describe-subnets --filters Name=vpc-id,Values=vpc-0123456789abcdef0
```

**Check** · Review inbound and outbound rules before diagnosing a connectivity issue.

```bash
aws ec2 describe-security-groups --group-ids sg-0123456789abcdef0
```

**Check** · Find unattached EBS volumes for ownership review. They may hold needed data.

```bash
aws ec2 describe-volumes --filters Name=status,Values=available
```

**Change** · Start a billable snapshot after quiescing writes. Record the returned snapshot ID.

```bash
aws ec2 create-snapshot --volume-id vol-0123456789abcdef0 --description "Lab checkpoint"
```

**Check** · Wait for snapshot completion and check the exit status before relying on the backup.

```bash
aws ec2 wait snapshot-completed --snapshot-ids snap-0123456789abcdef0
```

**Change** · Stop a lab EBS-backed instance after draining traffic. Instance-store data can be lost.

```bash
aws ec2 stop-instances --instance-ids i-0123456789abcdef0
```

**Change** · Restart a stopped instance. Recheck its public address if no Elastic IP is attached.

```bash
aws ec2 start-instances --instance-ids i-0123456789abcdef0
```

**Check** · Wait for instance checks before testing the application endpoint separately.

```bash
aws ec2 wait instance-status-ok --instance-ids i-0123456789abcdef0
```

### S3 storage

**Check** · Discover accessible account buckets and their creation times.

```bash
aws s3 ls
```

**Check** · Resolve the storage region. A null location constraint represents us-east-1.

```bash
aws s3api get-bucket-location --bucket example-lab-assets
```

**Check** · Determine whether an overwrite creates a version that you can restore.

```bash
aws s3api get-bucket-versioning --bucket example-lab-assets
```

**Check** · Read bucket-level controls. Account-level settings may impose additional restrictions.

```bash
aws s3api get-public-access-block --bucket example-lab-assets
```

**Check** · Count objects and total bytes under one prefix. Large inventories require multiple requests.

```bash
aws s3 ls s3://example-lab-assets/reports/ --recursive --summarize
```

**Check** · Preview which local files would upload before making a release.

```bash
aws s3 sync ./dist s3://example-lab-assets/releases/v1/ --dryrun
```

**Change** · Upload changed build files without deleting remote extras. Review the dist directory first.

```bash
aws s3 sync ./dist s3://example-lab-assets/releases/v1/
```

**Check** · Verify content type, length and metadata without downloading the body.

```bash
aws s3api head-object --bucket example-lab-assets --key releases/v1/index.html
```

**Change** · Download a single object into a fresh local path for inspection.

```bash
aws s3 cp s3://example-lab-assets/releases/v1/index.html ./verified-index.html
```

**Remove** · Delete exactly one disposable key. Versioning determines whether recovery is possible.

```bash
aws s3 rm s3://example-lab-assets/scratch/test.txt
```

### Applications and observability

**Check** · Audit runtimes without printing full function configurations.

```bash
aws lambda list-functions --query 'Functions[].[FunctionName,Runtime,LastModified]' --output table
```

**Check** · Check invocation permissions without running the function.

```bash
aws lambda invoke --function-name lab-api --invocation-type DryRun /dev/null
```

**Check** · Correlate recent errors with a deployment. Treat logs as private.

```bash
aws logs tail /aws/lambda/lab-api --since 15m --format short
```

**Check** · Find metric alarms currently breaching thresholds.

```bash
aws cloudwatch describe-alarms --state-value ALARM --query 'MetricAlarms[].AlarmName'
```

**Check** · Get regional cluster ARNs before looking up service health.

```bash
aws ecs list-clusters
```

**Check** · Identify services attached to a particular ECS cluster.

```bash
aws ecs list-services --cluster lab
```

**Check** · List managed Kubernetes clusters in the selected region.

```bash
aws eks list-clusters
```

**Check** · Compare managed database engines and availability states.

```bash
aws rds describe-db-instances --query 'DBInstances[].[DBInstanceIdentifier,Engine,DBInstanceStatus]' --output table
```

**Check** · Send a trusted local template for syntax checking. This does not predict deployment success.

```bash
aws cloudformation validate-template --template-body file://template.yaml
```

**Check** · Inspect recent resource failures and work backward from rollback messages.

```bash
aws cloudformation describe-stack-events --stack-name lab --max-items 15
```

**Change** · Clear cached Identity Center sessions across profiles on this device after the lab.

```bash
aws sso logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `STS` | Confirm caller identity |
| `EC2` | Virtual machines |
| `S3` | Object storage |
| `--query` | Filter results with JMESPath |
| `--profile` | Select a named credential configuration |

## Before you start

Use Python 3 for the local fixture. For the optional live query, configure an AWS CLI v2 profile named lab with read access to EC2. Replace the sample region as needed.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
[["i-demo1","t3.micro"],["i-demo2","t3.small"],["i-demo3","t3.micro"]]
```

### `capacity.py`

```python
import json, sys
from collections import Counter
with open(sys.argv[1]) as f:
    rows = json.load(f)
counts = Counter(size for instance, size in rows)
for size, count in sorted(counts.items()):
    print(size, count)
print("Running instances:", len(rows))
```

## Check the report offline

```bash
python3 capacity.py sample.json
```

Expect two t3.micro instances and one t3.small. Counts describe the fleet mix. Cost also depends on runtime, region, storage and purchase options.

## Export running instances

```bash
export AWS_PROFILE=lab AWS_REGION=us-east-1
aws sts get-caller-identity
aws ec2 describe-instances \
  --filters Name=instance-state-name,Values=running \
  --query 'Reservations[].Instances[].[InstanceId,InstanceType]' \
  --output json > fleet.json
python3 capacity.py fleet.json
```

Check the account and ARN before exporting. The server filters by state. The projection flattens reservations into the pairs expected by the script. Keep the live report outside source control.

## Inspect one instance

```bash
aws ec2 describe-instances --instance-ids "$INSTANCE_ID" \
  --query 'Reservations[].Instances[].{Zone:Placement.AvailabilityZone,State:State.Name,Type:InstanceType}' --output table
```

Set `INSTANCE_ID` to an ID from fleet.json. Compare its zone with the region selected above. The report can change between calls if a workload scales.

## Troubleshooting

**Expired credentials** — Renew the lab session through your configured sign-in method. For an SSO profile use `aws sso login --profile lab`.

**No results** — Check the account and region, then inspect the state filter. Stopped instances are excluded from this report.

## Further reading

[AWS documentation](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html)


## Practice lab

### The EC2 report omits a workload

Record the caller account, region and state filter beside each export. Compare instance IDs before comparing totals. Check a stopped instance separately and trace its attached storage. A count of running machines cannot establish total billable usage.

## AWS reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## CLI · filter

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-usage-filter.md)

### Filtering AWS CLI output

The AWS Command Line Interface (AWS CLI) has both server-side and client-side filtering that you can use individually or together to filter your AWS CLI output. Server-side filtering is processed first and returns your output for client-side filtering.

Server-side filtering is supported by the API, and you usually implement it with a `--filter` parameter. The service only returns matching results which can speed up HTTP response times for large data sets.

Client-side filtering is supported by the AWS CLI client using the `--query` parameter. This parameter has capabilities the server-side filtering might not have.

Combining server-side and client-side filtering

### Server-side filtering

`--filter` such as ses and ce.

`--filters` such as ec2, autoscaling, and rds.

Names starting with the word `filter`, for example `--filter-expression` for the command.

For information about whether a specific command has server-side filtering and the filtering rules, see the AWS CLI version 2 reference guide.

### Client-side filtering

The AWS CLI provides built-in JSON-based client-side filtering capabilities with the `--query` parameter. The `--query` parameter is a powerful tool you can use to customize the content and style of your output. The `--query` parameter takes the HTTP response that comes back from the server and filters the results before displaying them. Since the entire HTTP response is sent to the client before filtering, client-side filtering can be slower than server-side filtering for large data-sets.

Querying uses JMESPath syntax to create expressions for filtering your output. To learn JMESPath syntax, see Tutorial on the *JMESPath website*.

Important The output type you specify changes how the `--query` option operates: If you specify `--output text`, the output is paginated *before* the `--query` filter is applied, and the AWS CLI runs the query once on *each page* of the output. Due to this, the query includes the first matching element on each page which can result in unexpected extra output. To additionally filter the output, you can use other command line tools such as `head` or `tail`. If you specify `--output json`, `--output yaml`, or `--output yaml-stream` the output is completely processed as a single, native structure before the `--query` filter is applied. The AWS CLI runs the query only once against the entire structure, producing a filtered result that is then output.

Selecting from a list

Filtering for specific values

Filtering for multiple identifier values

Adding labels to identifier values

### Before you start

When using filter expressions used in these examples, be sure to use the correct quoting rules for your terminal shell.

The following JSON output shows an example of what the `--query` parameter can produce. The output describes three Amazon EBS volumes attached to separate Amazon EC2 instances.

### Identifiers

Identifier are the labels for output values. When creating filters, you use identifiers to narrow down your query results. In the following output example, all identifiers such as `Volumes`, `AvailabilityZone`, and `AttachTime` are highlighted.

### Selecting from a list

To filter through all output from an array, you can use the wildcard notation. Wildcard expressions are expressions used to return elements using the `*` notation.

To view a specific volume in the array by index, you call the array index. For example, the first item in the `Volumes` array has an index of 0, resulting in the `Volumes[0]` query.

```
$ aws ec2 describe-volumes \
    --query 'Volumes[0]'
{
  "AvailabilityZone": "us-west-2a",
  "Attachments": [
    {
      "AttachTime": "2013-09-17T00:55:03.000Z",
      "InstanceId": "i-a071c394",
      "VolumeId": "vol-e11a5288",
      "State": "attached",
      "DeleteOnTermination": true,
      "Device": "/dev/sda1"
    }
  ],
  "VolumeType": "standard",
  "VolumeId": "vol-e11a5288",
  "State": "in-use",
  "SnapshotId": "snap-f23ec1c8",
  "CreateTime": "2013-09-17T00:55:03.000Z",
  "Size": 30
}
```

To view a specific range of volumes by index, use `slice` with the following syntax, where start is the starting array index, stop is the index where the filter stops processing, and step is the skip interval.

```
<arrayName>[<start>:<stop>:<step>]
```

Start – The first index in the list, 0.

Stop – The last index in the list.

Since this example contains default values, you can shorten the slice from `Volumes[0:2:1]` to `Volumes[:2]`.

### Filtering nested data

To narrow the filtering of the `Volumes[*]` for nested values, you use subexpressions by appending a period and your filter criteria.

```
<expression>.<expression>
```

To filter further into the nested values, append the expression for each nested indentifier. The following example lists the `State` for all `Volumes`.

```
$ aws ec2 describe-volumes \
    --query 'Volumes[*].Attachments[*].State'
[
  [
    "attached"
  ],
  [
    "attached"
  ],
  [
    "attached"
  ]
]
```

### Filtering for specific values

To filter for specific values in a list, you use a filter expression as shown in the following syntax.

```
? <expression> <comparator> <expression>]
```

### Piping expressions

This example does this by first creating the array from the following expression.

```
$ aws ec2 describe-volumes \
    --query 'Volumes[*].Attachments[].InstanceId'
"i-a071c394",
  "i-4b41a37c",
  "i-1jd73kv8"
```

And then returns the first element in that array.

```
"i-a071c394"
```

### Filtering for multiple identifier values

To filter for multiple identifiers, you use a multiselect list by using the following syntax:

```
<listName>[].[<expression>, <expression>]
```

To add nested data to the list, you add another multiselect list. The following example expands on the previous example by also filtering for `InstanceId` and `State` in the nested `Attachments` list. This results in the following expression.

### Adding labels to identifier values

To make this output easier to read, use a multiselect hash with the following syntax.

Your identifier label does not need to be the same as the name of the identifier. The following example uses the label `Type` for the `VolumeType` values.

### Functions

The JMESPath syntax contains many functions that you can use for your queries. For information on JMESPath functions, see Built-in Functions on the *JMESPath website*.

## CLI · SSO

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-configure-sso.md)

If your organization uses AWS IAM Identity Center (successor to AWS Single Sign-On) (IAM Identity Center), your users can sign in to Active Directory, a built-in IAM Identity Center directory, or another IdP connected to IAM Identity Center and get mapped to an AWS Identity and Access Management (IAM) role that enables you to run AWS CLI commands. Regardless of which IdP you use, IAM Identity Center abstracts those distinctions away, and they all work with the AWS CLI as described below. For example, you can connect Microsoft Azure AD as described in the blog article The Next Evolution in AWS IAM Identity Center (successor to AWS Single Sign-On).

Configuring a named profile to use IAM Identity Center - How to create and configure profiles that use IAM Identity Center for authentication and mapping to an IAM role for AWS permissions.

Using an IAM Identity Center enabled named profile - how to login to IAM Identity Center from the CLI and use the provided AWS temporary credentials to run AWS CLI commands.

### Configuring a named profile to use IAM Identity Center

You can configure one or more of your AWS CLI named profiles to use a role from IAM Identity Center.

Automatically, using the command `aws configure sso`

Manually, by editing the.aws/config file that stores the named profiles.

### Automatic configuration

You can add an IAM Identity Center enabled profile to your AWS CLI by running the following command, providing your IAM Identity Center start URL and the AWS Region that hosts the Identity Center directory.

```
$ aws configure sso
SSO start URL [None]: [None]: https://my-sso-portal.awsapps.com/start
SSO region [None]:us-east-1
```

The AWS CLI attempts to open your default browser and begin the login process for your IAM Identity Center account.

```
SSO authorization page has automatically been opened in your default browser.
Follow the instructions in the browser to complete this authorization request.
```

If the AWS CLI cannot open the browser, the following message appears with instructions on how to manually start the login process.

```
Using a browser, open the following URL:
 
https://my-sso-portal.awsapps.com/verify

and enter the following code:
QCFK-N451
```

IAM Identity Center uses the code to associate the IAM Identity Center session with your current AWS CLI session. The IAM Identity Center browser page prompts you to sign in with your IAM Identity Center credentials. This enables the AWS CLI (through the permissions associated with your IAM Identity Center) to retrieve and display the AWS accounts and roles that you are authorized to use with IAM Identity Center.

Next, the AWS CLI displays the AWS accounts available for you to use. If you are authorized to use only one account, the AWS CLI selects that account for you automatically and skips the prompt. The AWS accounts that are available for you to use are determined by your user configuration in IAM Identity Center.

```
There are 2 AWS accounts available to you.
> DeveloperAccount, developer-account-admin@example.com (123456789011) 
  ProductionAccount, production-account-admin@example.com (123456789022)
```

Use the arrow keys to select the account you want to use with this profile. The "&gt;" character on the left points to the current choice. Press ENTER to make your selection.

Next, the AWS CLI confirms your account choice, and displays the IAM roles that are available to you in the selected account. If the selected account lists only one role, the AWS CLI selects that role for you automatically and skips the prompt. The roles that are available for you to use are determined by your user configuration in IAM Identity Center.

```
Using the account ID 123456789011
There are 2 roles available to you.
> ReadOnly
  FullAccess
```

As before, use the arrow keys to select the IAM role you want to use with this profile. The "&gt;" character on the left points to the current choice. Press to make your selection.

The AWS CLI confirms your role selection.

```
Using the role name "ReadOnly"
```

Now you can finish the configuration of your profile, by specifying the default output format, the default AWS Region to send commands to, and providing a name for the profile so you can reference this profile from among all those defined on the local computer. In the following example, the user enters a default Region, default output format, and the name of the profile. You can alternatively press  to select any default values that are shown between the square brackets. The suggested profile name is the account ID number followed by an underscore followed by the role name.

```
CLI default client Region [None]: us-west-2<ENTER>
CLI default output format [None]: json<ENTER>
CLI profile name [123456789011_ReadOnly]: my-dev-profile<ENTER>
```

Note If you specify `default` as the profile name, this profile becomes the one used whenever you run an AWS CLI command and do not specify a profile name.

A final message describes the completed profile configuration.

To use this profile, specify the profile name using --profile, as shown:

```
aws s3 ls --profile my-dev-profile
```

At this point, you have a profile that you can use to request temporary credentials. You must use the `aws sso login` command to actually request and retrieve the temporary credentials needed to run commands. For instructions, see Using an IAM Identity Center enabled named profile.

Note You can also run an AWS CLI command using the specified profile. If you are not currently logged in to the AWS access portal, it starts the login process for you automatically, just as if you had manually ran the command `aws sso login` command.

### Manual configuration

To manually add IAM Identity Center support to a named profile, you must add the following keys and values to the profile definition in the file `/.aws/config` (Linux or macOS) or `%USERPROFILE%/.aws/config` (Windows).

Open your invitation email, the AWS access portal URL is listed.

Open the AWS IAM Identity Center (successor to AWS Single Sign-On) console at The AWS access portal URL is listed in your settings.

sso_region The AWS Region that contains the AWS access portal host. This is separate from, and can be a different Region than the default CLI `region` parameter.

## CLI · skeleton

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-usage-skeleton.md)

### AWS CLI skeletons and input files

Most of the AWS Command Line Interface (AWS CLI) commands accept all parameter inputs from a file. These templates can be generated using the `generate-cli-skeleton` option.

About AWS CLI skeletons and input files

Generating a command skeleton

### About AWS CLI skeletons and input files

Most of the AWS Command Line Interface (AWS CLI) commands support the ability to accept all parameter inputs from a file using the `--cli-input-json` and `--cli-input-yaml` parameters.

Those same commands helpfully provide the `--generate-cli-skeleton` parameter to generate a file in either JSON or YAML format with all of the parameters that you can edit and fill in. Then you can run the command with the relevant `--cli-input-json` or `--cli-input-yaml` parameter and point to the filled-in file.

The output includes a `Synopsis` section that shows the parameters that the specified command supports.

The `--generate-cli-skeleton` parameter causes the command not to run, but instead to generate and display a parameter template that you can customize and use as input on a later command. The generated template includes all of the parameters that the command supports.

`input` – The generated template includes all input parameters formatted as JSON. This is the default value.

`yaml-input` – The generated template includes all input parameters formatted as YAML.

`output` – The generated template includes all output parameters formatted as JSON. You can't currently request the output parameters as YAML.

Because the AWS CLI is essentially a "wrapper" around the service's API, the skeleton file expects you to reference all parameters by their underlying API parameter names. This is likely different from the AWS CLI parameter name. For example, an AWS CLI parameter named `user-name` might map to the AWS service's API parameter named `UserName` (notice the altered capitalization and missing dash). We recommend that you use the `--generate-cli-skeleton` option to generate the template with the "correct" parameter names to avoid errors. You can also reference the API Reference Guide for the service to see the expected parameter names. You can delete any parameters from the template that are not required and for which you don't want to supply a value.

For example, if you run the following command, it generates the parameter template for the Amazon Elastic Compute Cloud (Amazon EC2) command run-instances.

### Generating a command skeleton

To generate and use a parameter skeleton file

Run the command with the `--generate-cli-skeleton` parameter to produce either JSON or YAML and direct the output to a file to save it.

```
   $ aws ec2 run-instances --generate-cli-skeleton input > ec2runinst.json
```

Open the parameter skeleton file in your text editor and remove any of the parameters that you don't need. For example, you might strip the template down to the following. Be sure that the file is still valid JSON or YAML after you remove the elements you don't need.

```
   {
       "DryRun": true,
       "ImageId": "",
       "KeyName": "",
       "SecurityGroups": [
           ""
       ],
       "InstanceType": "",
       "Monitoring": {
           "Enabled": true
       }
   }
```

In this example, we leave the `DryRun` parameter set to `true` to use the Amazon EC2 dry run feature. This feature lets you safely test the command without actually creating or modifying any resources.

Fill in the remaining values with values appropriate for your scenario. In this example, we provide the instance type, key name, security group, and identifier of the Amazon Machine Image (AMI) to use. This example assumes the default AWS Region. The AMI `ami-dfc39aef` is a 64-bit Amazon Linux image hosted in the `us-west-2` Region. If you use a different Region, you must find the correct AMI ID to use.

```
   {
       "DryRun": true,
       "ImageId": "ami-dfc39aef",
       "KeyName": "mykey",
       "SecurityGroups": [
           "my-sg"
       ],
       "InstanceType": "t2.micro",
       "Monitoring": {
           "Enabled": true
       }
   }
```

Run the command with the completed parameters by passing the completed template file to either the `--cli-input-json` or --`cli-input-yaml` parameter by using the `file://` prefix. The AWS CLI interprets the path to be relative to your current working directory, so in the following example that displays only the file name with no path, it looks for the file directly in the current working directory.

```
   $ aws ec2 run-instances --cli-input-json file://ec2runinst.json
```

The dry run error indicates that the JSON or YAML is formed correctly and that the parameter values are valid. If other issues are reported in the output, fix them and repeat the previous step until the "Request would have succeeded" message is displayed.

Now you can set the DryRun parameter to false to disable dry run.

```
   {
       "DryRun": false,
       "ImageId": "ami-dfc39aef",
       "KeyName": "mykey",
       "SecurityGroups": [
           "my-sg"
       ],
       "InstanceType": "t2.micro",
       "Monitoring": {
           "Enabled": true
       }
   }
```

Run the command, and `run-instances` actually launches an Amazon EC2 instance and displays the details generated by the successful launch. The format of the output is controlled by the `--output` parameter, separately from the format of your input parameter template.

```
   $ aws ec2 run-instances --cli-input-json file://ec2runinst.json --output json
```

## CLI · files

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-configure-files.md)

### Configuration and credential file settings

You can save your frequently used configuration settings and credentials in files that are maintained by the AWS CLI.

The files are divided into `profiles`. By default, the AWS CLI uses the settings found in the profile named `default`. To use alternate settings, you can create and reference additional profiles.

You can override an individual setting by either setting one of the supported environment variables, or by using a command line parameter.

Where are configuration settings stored?

Set and view configuration settings

The AWS CLI stores sensitive credential information that you specify with `aws configure` in a local file named `credentials`, in a folder named `.aws` in your home directory. The less sensitive configuration options that you specify with `aws configure` are stored in a local file named `config`, also stored in the `.aws` folder in your home directory.

Storing credentials in the config file You can keep all of your profile settings in a single file as the AWS CLI can read credentials from the `config` file. If there are credentials in both files for a profile sharing the same name, the keys in the credentials file take precedence. These files are also used by the various language software development kits (SDKs). If you use one of the SDKs in addition to the AWS CLI, confirm if the credentials should be stored in their own file.

Where you find your home directory location varies based on the operating system, but is referred to using the environment variables `%UserProfile%` in Windows and `$HOME` or `` (tilde) in Unix-based systems. You can specify a non-default location for the files by setting the `AWS_CONFIG_FILE` and `AWS_SHARED_CREDENTIALS_FILE` environment variables to another local path. See Environment variables to configure the AWS CLI for details.

For example, the files generated by the AWS CLI for a default profile configured with `aws configure` looks similar to the following.

```
[default]
aws_access_key_id=AKIAIOSFODNN7EXAMPLE
aws_secret_access_key=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

For file examples with multiple named profiles, see Named profiles for the AWS CLI.

When you use a shared profile that specifies an AWS Identity and Access Management (IAM) role, the AWS CLI calls the AWS STS `AssumeRole` operation to retrieve temporary credentials. These credentials are then stored (in `/.aws/cli/cache`). Subsequent AWS CLI commands use the cached temporary credentials until they expire, and at that point the AWS CLI automatically refreshes the credentials.

### Set and view configuration settings

There are several ways to view and set your configuration settings in the files.

`Credentials` and `config` file View and edit your settings by directly editing the `config` and `credentials` files in a text editor. For more information see Where are configuration settings stored? To remove a setting, delete the corresponding setting in your `config` and `credentials` files.

`aws configure set` You can set any credentials or configuration settings using `aws configure set`. Specify the profile that you want to view or modify with the `--profile` setting. For example, the following command sets the `region` in the profile named `integ`.

```
$ aws configure set region us-west-2 --profile integ
```

To remove a setting, use an empty string as the value, or manually delete the setting in your `config` and `credentials` files in a text editor.

```
$ aws configure set cli_pager "" --profile integ
```

You can retrieve any credentials or configuration settings you've set using `aws configure get`. Specify the profile that you want to view or modify with the `--profile` setting. For example, the following command retrieves the `region` setting in the profile named `integ`.

```
$ aws configure get region --profile integ
us-west-2
```

If the output is empty, the setting is not explicitly set and uses the default value.

Secret access key During initial key pair creation, once you close the Download.csv file dialog box, you cannot access your secret access key after you close the dialog box. If you need a `.csv` file, you'll need to create one yourself with the required headers and your stored key pair information. If you do not have access to your key pair information, you need to create a new key pair.

```
$ aws configure import --csv file://credentials.csv
```

To list all configuration data, use the `aws configure list` command. This command displays the AWS CLI name of all settings you've configured, their values, and where the configuration was retrieved from.

To list all your profile names, use the `aws configure list-profiles` command.

```
$ aws configure list-profiles
default
test
```

### Supported config file settings

The following settings are supported in the `config` file. The values listed in the specified (or default) profile are used unless they are overridden by the presence of an environment variable with the same name, or a command line option with the same name.

### Global settings

`aws_access_key_id` * Specifies the AWS access key used as part of the credentials to authenticate the command request. Although this can be stored in the `config` file, we recommend that you store this in the `credentials` file. Can be overridden by the `AWS_ACCESS_KEY_ID` environment variable. You can't specify the access key ID as a command line option.

```
aws_access_key_id = AKIAIOSFODNN7EXAMPLE
```

`aws_secret_access_key`* Specifies the AWS secret key used as part of the credentials to authenticate the command request. Although this can be stored in the `config` file, we recommend that you store this in the `credentials` file. Can be overridden by the `AWS_SECRET_ACCESS_KEY` environment variable. You can't specify the secret access key as a command line option.

```
aws_secret_access_key = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

`aws_session_token`* Specifies an AWS session token. A session token is required only if you manually specify temporary security credentials. Although this can be stored in the `config` file, we recommend that you store this in the `credentials` file. Can be overridden by the `AWS_SESSION_TOKEN` environment variable. You can't specify the session token as a command line option.

`ca_bundle`* Specifies a CA certificate bundle (a file with the `.pem` extension) that is used to verify SSL certificates. Can be overridden by the `AWS_CA_BUNDLE` environment variable or the `--ca-bundle` command line option.

`on` uses the full auto-prompt mode each time you attempt to run an `aws` command. This includes pressing ENTER after both a complete command or incomplete command.

## CLI · pagination

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-usage-pagination.md)

### Using AWS CLI pagination options

This topic describes the different ways to paginate output from the AWS Command Line Interface (AWS CLI).

There are primarily two ways to control pagination from the AWS CLI.

Using server-side pagination parameters.

Using your default output client-side paging program.

Server-side pagination parameters process first and any output is sent to client-side pagination.

### Server-side pagination

For commands that can return a large list of items, the AWS Command Line Interface (AWS CLI) has multiple options to control the number of items included in the output when the AWS CLI calls a service's API to populate the list.

By default, the AWS CLI uses a page size determined by the individual service and retrieves all available items. For example, Amazon S3 has a default page size of 1000. If you run `aws s3api list-objects` on an Amazon S3 bucket that contains 3,500 objects, the AWS CLI automatically makes four calls to Amazon S3, handling the service-specific pagination logic for you in the background and returning all 3,500 objects in the final output.

### How to use the --no-paginate parameter

The `--no-paginate` option disables following pagination tokens on the client side. When using a command, by default the AWS CLI automatically makes multiple calls to return all possible results to create pagination. One call for each page. Disabling pagination has the AWS CLI only call once for the first page of command results.

For example, if you run `aws s3api list-objects` on an Amazon S3 bucket that contains 3,500 objects, the AWS CLI only makes the first call to Amazon S3, returning only the first 1,000 objects in the final output.

### How to use the --page-size parameter

If you see issues when running list commands on a large number of resources, the default page size might be too high. This can cause calls to AWS services to exceed the maximum allowed time and generate a "timed out" error. You can use the `--page-size` option to specify that the AWS CLI request a smaller number of items from each call to the AWS service. The AWS CLI still retrieves the full list, but performs a larger number of service API calls in the background and retrieves a smaller number of items with each call. This gives the individual calls a better chance of succeeding without a timeout. Changing the page size doesn't affect the output; it affects only the number of API calls that need to be made to generate the output.

### How to use the --max-items parameter

To include fewer items at a time in the AWS CLI output, use the `--max-items` option. The AWS CLI still handles pagination with the service as described previously, but prints out only the number of items at a time that you specify.

### How to use the --starting-token parameter

Note The parameter `--starting-token` cannot be null or empty. If the previous command does not return a `NextToken` value, there are no more items to return and you do not need to call the command again.

The specified AWS service might not return items in the same order each time you call. If you specify different values for `--page-size` and `--max-items`, you can get unexpected results with missing or duplicated items. To prevent this, use the same number for `--page-size` and `--max-items` to sync the AWS CLI pagination with the pagination of the underlying service. You can also retrieve the whole list and perform any necessary paging operations locally.

### Client-side pager

AWS CLI version 2 provides the use of a client-side pager program for output. By default, this feature returns all output through your operating system’s default pager program.

Using the `cli_pager` setting in the `config` file in the `default` or named profile.

Using the `AWS_PAGER` environment variable.

Using the `PAGER` environment variable.

Use the `--no-cli-pager` command line option to disable the pager for a single command use.

Set the `cli_pager` setting or `AWS_PAGER` variable to an empty string.

### How to use the cli_pager setting

You can save your frequently used configuration settings and credentials in files that are maintained by the AWS CLI. Settings in a name profile take precedence over settings in the `default` profile.

### How to use the --no-cli-pager option

To disable the use of a pager on a single command, use the `--no-cli-pager` option.

### How to use pager flags

You can specify flags to use automatically with your paging program. Flags are dependent on the paging program you use. The below examples are for the typical defaults of `less` and `more`.

If you do not specify otherwise, the pager AWS CLI version 2 uses by default is `less`. If you don't have the `LESS` environment variable set, the AWS CLI version 2 uses the `FRX` flags. You can combine flags by specifying them when setting the AWS CLI pager.

If you don't want any of the `FRX` flags, you can negate them. The following example negates the `F` flag to create a final `RX` flag.

```
$ export AWS_PAGER="less -+F"
```

If you do not specify otherwise, the pager AWS CLI version 2 uses by default is `more` with no additional flags.

## CLI · parameters

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-usage-parameters.md)

### Specifying parameter values for the AWS CLI

You can surround strings that do not contain any space characters with quotation marks or not. However, you must use quotation marks around strings that include one or more space characters. For more information about using quotation marks around complex parameters, see Using quotation marks with strings in the AWS CLI.

Common AWS CLI parameter types

Using quotation marks with strings in the AWS CLI

Loading AWS CLI parameters from a file

AWS CLI skeletons and input files

Using shorthand syntax with the AWS CLI

## CLI · envvars

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-configure-envvars.md)

### Environment variables to configure the AWS CLI

Environment variables provide another way to specify configuration options and credentials, and can be useful for scripting or temporarily setting a named profile as the default.

If you specify an option by using one of the environment variables described in this topic, it overrides any value loaded from a profile in the configuration file.

If you specify an option by using a parameter on the AWS CLI command line, it overrides any value from either the corresponding environment variable or a profile in the configuration file.

How to set environment variables

AWS CLI supported environment variables

### How to set environment variables

Setting the environment variable changes the value used until the end of your shell session, or until you set the variable to a different value. You can make the variables persistent across future sessions by setting them in your shell's startup script.

To set for all sessions

```
C:\> setx AWS_ACCESS_KEY_ID AKIAIOSFODNN7EXAMPLE
C:\> setx AWS_SECRET_ACCESS_KEY wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
C:\> setx AWS_DEFAULT_REGION us-west-2
```

Using to set an environment variable changes the value used in both the current command prompt session and all command prompt sessions that you create after running the command. It does *not* affect other command shells that are already running at the time you run the command.

To set for current session only

Using `set` to set an environment variable changes the value used until the end of the current command prompt session, or until you set the variable to a different value.

```
C:\> set AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
C:\> set AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
C:\> set AWS_DEFAULT_REGION=us-west-2
```

If you set an environment variable at the PowerShell prompt as shown in the previous examples, it saves the value for only the duration of the current session. To make the environment variable setting persistent across all PowerShell and Command Prompt sessions, store it by using the System application in Control Panel. Alternatively, you can set the variable for all future PowerShell sessions by adding it to your PowerShell profile. See the PowerShell documentation

### AWS CLI supported environment variables

The AWS CLI supports the following environment variables.

`AWS_ACCESS_KEY_ID` Specifies an AWS access key associated with an IAM user or role. If defined, this environment variable overrides the value for the profile setting `aws_access_key_id`. You can't specify the access key ID by using a command line option.

`AWS_CA_BUNDLE` Specifies the path to a certificate bundle to use for HTTPS certificate validation. If defined, this environment variable overrides the value for the profile setting `ca_bundle`. You can override this environment variable by using the `--ca-bundle` command line parameter.

`AWS_CLI_AUTO_PROMPT` Enables the auto-prompt for the AWS CLI version 2. There are two settings that can be used:

```
  aws_cli_auto_prompt=on
```

If defined, this environment variable overrides the value for the `cli_auto_prompt` profile setting. You can override this environment variable by using the `--cli-auto-prompt` and `--no-cli-auto-prompt` command line parameters. For information on the AWS CLI version 2 auto-prompt feature, see Having the AWS CLI prompt you for commands.

`AWS_CLI_FILE_ENCODING` Specifies the encoding used for text files. By default encoding matches your locale. To set encoding different from the locale, use the `aws_cli_file_encoding` environment variable. For example, if you use Windows with default encoding `CP1252`, setting `aws_cli_file_encoding=UTF-8` sets the CLI to open text files using `UTF-8`.

`AWS_CONFIG_FILE` Specifies the location of the file that the AWS CLI uses to store configuration profiles. The default path is `/.aws/config`. You can't specify this value in a named profile setting or by using a command line parameter.

`AWS_DATA_PATH` A list of additional directories to check outside of the built-in search path of `/.aws/models` when loading AWS CLI data. Setting this environment variable indicates additional directories to check first before falling back to the built-in search path. Multiple entries should be separated with the `os.pathsep` character, which is `:` on Linux or macOS and `;` on Windows.

`AWS_DEFAULT_OUTPUT` Specifies the output format to use. If defined, this environment variable overrides the value for the profile setting `output`. You can override this environment variable by using the `--output` command line parameter.

`AWS_DEFAULT_REGION` Specifies the AWS Region to send the request to. If defined, this environment variable overrides the value for the profile setting `region` and. You can override this environment variable by using the `--region` command line parameter and the AWS SDK compatible `AWS_REGION` environment variable.

`AWS_EC2_METADATA_DISABLED` Disables the use of the Amazon EC2 instance metadata service (IMDS). If set to true, user credentials or configuration (like the Region) are not requested from IMDS.

`AWS_MAX_ATTEMPTS` Specifies a value of maximum retry attempts the AWS CLI retry handler uses, where the initial call counts toward the value that you provide. For more information on retries, see AWS CLI retries. If defined, this environment variable overrides the value for the profiles setting `max_attempts`.

`AWS_METADATA_SERVICE_NUM_ATTEMPTS` When attempting to retrieve credentials on an Amazon EC2 instance that has been configured with an IAM role, the AWS CLI attempts to retrieve credentials once from the instance metadata service before stopping. If you know your commands will run on an Amazon EC2 instance, you can increase this value to make AWS CLI retry multiple times before giving up.

`AWS_METADATA_SERVICE_TIMEOUT` The number of seconds before a connection to the instance metadata service should time out. When attempting to retrieve credentials on an Amazon EC2 instance that is configured with an IAM role, a connection to the instance metadata service times out after 1 second by default. If you know you're running on an Amazon EC2 instance with an IAM role configured, you can increase this value if needed.

`AWS_PAGER` Specifies the pager program used for output. By default, AWS CLI version 2 returns all output through your operating system’s default pager program. To disable all use of an external paging program, set the variable to an empty string. If defined, this environment variable overrides the value for the profile setting `cli_pager`.

`AWS_PROFILE` Specifies the name of the AWS CLI profile with the credentials and options to use. This can be the name of a profile stored in a `credentials` or `config` file, or the value `default` to use the default profile. If defined, this environment variable overrides the behavior of using the profile named `[default]` in the configuration file. You can override this environment variable by using the `--profile` command line parameter.

## CLI · output format

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-usage-output-format.md)

### Setting the AWS CLI output format

`table` – The output is formatted as a table using the characters +\|- to form the cell borders. It typically presents the information in a "human-friendly" format that is much easier to read than the others, but not as programmatically useful.

### How to select the output format

Using the `output` option in a named profile in the `config` file – The following example sets the default output format to `text`.

```
  [default]
  output=text
```

Using the `AWS_DEFAULT_OUTPUT` environment variable – The following output sets the format to `table` for the commands in this command line session until the variable is changed or the session ends. Using this environment variable overrides any value set in the `config` file.

```
  $ export AWS_DEFAULT_OUTPUT="table"
```

Using the `--output` option on the command line – The following example sets the output of only this one command to `json`. Using this option on the command overrides any currently set environment variable or the value in the `config` file.

```
  $ aws swf list-domains --registration-status REGISTERED --output json
```

### JSON output format

JSON is the default output format of the AWS CLI. Most programming languages can easily decode JSON strings using built-in functions or with publicly available libraries. You can combine JSON output with the --query option in powerful ways to filter and format the AWS CLI JSON-formatted output.

The following is an example of JSON output.

```
$ aws iam list-users --output json
```

### YAML output format

YAML is a good choice for handling the output programmatically with services and tools that emit or consume YAML-formatted strings, such as AWS CloudFormation with its support for YAML-formatted templates.

The following is an example of YAML output.

```
$ aws iam list-users --output yaml
```

### YAML stream output format

The `yaml-stream` format takes advantage of the YAML format while providing more responsive/faster viewing of large data sets by streaming the data to you. You can start viewing and using YAML data before the entire query downloads.

The following is an example of `yaml-stream` output.

```
$ aws iam list-users --output yaml-stream
```

The following is an example of `yaml-stream` output in conjunction with using the `--page-size` parameter to paginate the streamed YAML content.

```
$ aws iam list-users --output yaml-stream --page-size 2
```

### Text output format

The `text` format organizes the AWS CLI output into tab-delimited lines. It works well with traditional Unix text tools such as `grep`, `sed`, and `awk`, and the text processing performed by PowerShell.

The `text` output format follows the basic structure shown below. The columns are sorted alphabetically by the corresponding key names of the underlying JSON object.

```
IDENTIFIER  sorted-column1 sorted-column2
IDENTIFIER2 sorted-column1 sorted-column2
```

The following is an example of `text` output. Each field is tab separated from the others, with an extra tab where there is an empty field.

The fourth column is the `PasswordLastUsed` field, and is empty for the last two entries because those users never sign in to the AWS Management Console.

Important *We strongly recommend that if you specify `text` output, you also always use the `--query` option to ensure consistent behavior*. This is because the text format alphabetically orders output columns by the key name of the underlying JSON object returned by the AWS service, and similar resources might not have the same key names. For example, the JSON representation of a Linux-based Amazon EC2 instance might have elements that are not present in the JSON representation of a Windows-based instance, or vice versa. Also, resources might have key-value elements added or removed in future updates, altering the column ordering. This is where `--query` augments the functionality of the `text` output to provide you with complete control over the output format. In the following example, the command specifies which elements to display and *defines the ordering* of the columns with the list notation `[key1, key2,...]`. This gives you full confidence that the correct key values are always displayed in the expected column. Finally, notice how the AWS CLI outputs None as the value for keys that don't exist.

The `text` output can also be useful in PowerShell. Because the columns in `text` output are tab delimited, you can easily split the output into an array by using PowerShell's `t` delimiter. The following command displays the value of the third column (`InstanceId`) if the first column (`AvailabilityZone`) matches the string `us-west-2a`.

Notice that although the previous example does show how to use the `--query` parameter to parse the underlying JSON objects and pull out the desired column, PowerShell has its own ability to handle JSON, if cross-platform compatibility isn't a concern. Instead of handling the output as text, as most command shells require, PowerShell lets you use the `ConvertFrom-JSON` cmdlet to produce a hierarchically structured object. You can then directly access the member you want from that object.

### Table output format

The `table` format produces human-readable representations of complex AWS CLI output in a tabular form.

You can combine the `--query` option with the `table` format to display a set of elements preselected from the raw output. Notice the output differences between dictionary and list notations: in the first example, column names are ordered alphabetically, and in the second example, unnamed columns are ordered as defined by the user.

## Getting started version

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/getting-started-version.md)

### Installing past releases of the AWS CLI version 2

This topic describes how to install the past releases of the AWS Command Line Interface version 2 (AWS CLI) on supported operating systems. For information on the AWS CLI version 2 releases, see the AWS CLI version 2 Changelog on GitHub.

### Installation requirements

You know which release of the AWS CLI version 2 you'd like to install. For a list of versions, see the AWS CLI version 2 Changelog on *GitHub*.

You must be able to extract or "unzip" the downloaded package. If your operating system doesn't have the built-in `unzip` command, use an equivalent.

The AWS CLI version 2 uses `glibc`, `groff`, and `less`. These are included by default in most major distributions of Linux.

We support the AWS CLI version 2 on 64-bit versions of recent distributions of CentOS, Fedora, Ubuntu, Amazon Linux 1, Amazon Linux 2 and Linux ARM.

Because AWS doesn't maintain third-party repositories, we can’t guarantee that they contain the latest version of the AWS CLI.

### Installation instructions

We provide the steps in one easy to copy and paste group based on whether you use 64-bit Linux or Linux ARM. See the descriptions of each line in the steps that follow.

To specify a version, append a hyphen and the version number to the filename. For this example the filename for version *2.0.30* would be `awscli-exe-linux-x86_64-2.0.30.zip` resulting in the following command:

```
$ curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64-2.0.30.zip" -o "awscliv2.zip"
```

For a list of versions, see the AWS CLI version 2 Changelog on *GitHub*.

To specify a version, append a hyphen and the version number to the filename. For this example the filename for version *2.0.30* would be `awscli-exe-linux-aarch64-2.0.30.zip` resulting in the following command:

```
$ curl "https://awscli.amazonaws.com/awscli-exe-linux-aarch64-2.0.30.zip" -o "awscliv2.zip"
```

Use the `curl` command – The `-o` option specifies the file name that the downloaded package is written to. The options on the following example command write the downloaded file to the current directory with the local name `awscliv2.zip`.

Downloading from the URL –

In your browser, download your specific version of the AWS CLI by appending a hyphen and the version number to the filename.

```
     https://awscli.amazonaws.com/awscli-exe-linux-x86_64-version.number.zip
```

For this example the filename for version *2.0.30* would be `awscli-exe-linux-aarch64-2.0.30.zip` resulting in the following link: awscli-exe-linux-aarch64-2.0.30.zip

```
     https://awscli.amazonaws.com/awscli-exe-linux-aarch64-version.number.zip
```

(Optional) Verifying the integrity of your downloaded zip file

If you chose to manually download the AWS CLI installer package `.zip` in the above steps, you can use the following steps to verify the signatures by using the `GnuPG` tool.

The AWS CLI installer package `.zip` files are cryptographically signed using PGP signatures. If there is any damage or alteration of the files, this verification fails and you should not proceed with installation.

Download and install the `gpg` command using your package manager.

To create the public key file, create a text file and paste in the following text.

For reference, the following are the details of the public key.

```
      Key ID:           A6310ACC4672
      Type:             RSA
      Size:             4096/4096
      Created:          2019-09-18
      Expires:          2023-09-17
      User ID:          AWS CLI Team <aws-cli@amazon.com>
      Key fingerprint:  FB5D B77F D5C1 18B8 0511  ADA8 A631 0ACC 4672 475C
```

Download the AWS CLI signature file for the package you downloaded. It has the same path and name as the `.zip` file it corresponds to, but has the extension `.sig`. In the following examples, we save it to the current directory as a file named `awscliv2.sig`.

For the latest version of the AWS CLI, use the following command block:

```
      $ curl -o awscliv2.sig https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip.sig
```

For a specific version of the AWS CLI, append a hyphen and the version number to the filename. For this example the filename for version *2.0.30* would be `awscli-exe-linux-x86_64-2.0.30.zip.sig` resulting in the following command:

```
      $ curl -o awscliv2.sig https://awscli.amazonaws.com/awscli-exe-linux-x86_64-2.0.30.zip.sig
```

For a specific version of the AWS CLI, append a hyphen and the version number to the filename. For this example the filename for version *2.0.30* would be `awscli-exe-linux-aarch64-2.0.30.zip.sig` resulting in the following command:

```
      $ curl -o awscliv2.sig https://awscli.amazonaws.com/awscli-exe-linux-aarch64-2.0.30.zip.sig
```

Verify the signature, passing both the downloaded `.sig` and `.zip` file names as parameters to the `gpg` command.

The output should look similar to the following.

Important The warning in the output is expected and doesn't indicate a problem. It occurs because there isn't a chain of trust between your personal PGP key (if you have one) and the AWS CLI PGP key.

Unzip the installer. If your Linux distribution doesn't have a built-in `unzip` command, use an equivalent to unzip it. The following example command unzips the package and creates a directory named `aws` under the current directory.

Run the install program. The installation command uses a file named `install` in the newly unzipped `aws` directory. By default, the files are all installed to `/usr/local/aws-cli`, and a symbolic link is created in `/usr/local/bin`. The command includes `sudo` to grant write permissions to those directories.

Ensure that the paths you provide to the `-i` and `-b` parameters contain no volume name or directory names that contain any space characters or other white space characters. If there is a space, the installation fails.

The default value is `/usr/local/aws-cli`.

`--bin-dir` or `-b` – This option specifies that the main `aws` program in the install directory is symbolically linked to the file `aws` in the specified path. You must have write permissions to the specified directory. Creating a symlink to a directory that is already in your path eliminates the need to add the install directory to the user's `$PATH` variable.

The default value is `/usr/local/bin`.

Note To update your current installation of the AWS CLI version 2 to a newer version, add your existing symlink and installer information to construct the `install` command with the `--update` parameter.

To locate the existing symlink and installation directory, use the following steps: Use the `which` command to find your symlink. This gives you the path to use with the `--bin-dir` parameter.

Use the `ls` command to find the directory that your symlink points to. This gives you the path to use with the `--install-dir` parameter.

## CLI · troubleshooting

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-chap-troubleshooting.md)

### Troubleshooting AWS CLI errors

This section covers common errors and troubleshooting steps to follow to resolve your issue. We suggest following the general troubleshooting first.

General troubleshooting to try first

Check your AWS CLI command formatting

Confirm that you're running a recent version of the AWS CLI

Enable and review the AWS CLI command history logs

Confirm that your AWS CLI is configured

Command not found errors

The "`aws --version`" command returns a different version than you installed

The "`aws --version`" command returns a version after uninstalling the AWS CLI

Invalid credentials and key errors

Signature does not match errors

### General troubleshooting to try first

If you receive an error or encounter an issue with the AWS CLI, we suggest the following general tips to help you troubleshoot.

### Check your AWS CLI command formatting

Check your command for spelling and formatting errors.

Confirm all quotes and escaping appropriate for your terminal is correct in your command.

Generate an AWS CLI skeleton to confirm your command structure.

For JSON, see the additional troubleshooting for JSON values. If you're having issues with your terminal processing JSON formatting, we suggest skipping past the terminal's quoting rules by using Blobs to pass JSON data directly to the AWS CLI.

If you receive an error that indicates that a command doesn't exist, or that it doesn't recognize a parameter that the AWS CLI version 2 reference guide says is available, first confirm that your command is correctly formatted. If the formatting is correct, then we recommend that you upgrade to the most recent version of the AWS CLI. Updated versions of the AWS CLI are released almost every business day. New AWS services, features, and parameters are introduced in those new versions of the AWS CLI. The only way to get access to those new services, features, or parameters is to upgrade to a version that was released after that element was first introduced.

How you update your version of the AWS CLI depends on how you originally installed it as described in Installing or updating the latest version of the AWS CLI.

If you used one of the bundled installers, you might need to remove the existing installation before you download and install the latest version for your operating system.

### Use the --debug option

When the AWS CLI reports an error that you don't immediately understand, or produces results that you don't expect, you can get more detail about the error by running the command again with the `--debug` option. With this option, the AWS CLI outputs details about every step it takes to process your command. The details in the output can help you to determine when the error occurs and provides clues about where it started.

You can send the output to a text file for later review, or to send to AWS Support when asked for it.

Parsing the provided parameters

Constructing the request sent to AWS servers

The contents of the request sent to AWS

The contents of the raw response

Here's an example of a command run with and without the `--debug` option.

```
$ aws iam list-groups --profile MyTestProfile
{
    "Groups": [
        {
            "Path": "/",
            "GroupName": "MyTestGroup",
            "GroupId": "AGPA0123456789EXAMPLE",
            "Arn": "arn:aws:iam::123456789012:group/MyTestGroup",
            "CreateDate": "2019-08-12T19:34:04Z"
        }
    ]
}
```

### Enable and review the AWS CLI command history logs

You can enable the AWS CLI command history logs using the `cli_history` file setting. After enabling this setting, the AWS CLI records the history of `aws` commands.

You can this list your history using the `aws history list` command, and use the resulting command_ids in the `aws history show` command for details.

API calls made to botocore

You can use this information to confirm paramater data and API calls are behaving in the way you expect, and can then deduce at what step in the process your command is failing.

### Confirm that your AWS CLI is configured

Various errors can occur if your `config` and `credentials` files or your IAM user or roles are not configured correctly. For more information on resolving errors with `config` and `credentials` files or your IAM user or roles, see Access denied errors and Invalid credentials and key errors.

### Command not found errors

This error means that the operating system can't find the AWS CLI command. The installation might be incomplete or requires updating.

Possible cause: You're trying to use an AWS CLI feature newer than your installed version, or have incorrect formatting *Example error text:*

```
$ aws s3 copy
usage: aws [options] <command> <subcommand> [<subcommand> ...] [parameters]
To see help text, you can run:

  aws help
  aws <command> help
  aws <command> <subcommand> help
aws: error: argument subcommand: Invalid choice, valid choices are:

ls                                       | website                                 
cp                                       | mv                                      
....
```

Various errors can occur if your command is formatted incorrectly or you are using an earlier version from before the feature was released. For more information on resolving errors around these two issues, see Check your AWS CLI command formatting and Confirm that you're running a recent version of the AWS CLI. Back to top

Possible cause: The terminal needs to be restarted after installation *Example error text:*

```
$ aws --version
command not found: aws
```

If the `aws` command cannot be found after first installing or updating the AWS CLI, you might need to restart your terminal for it to recognize any `PATH` updates. Back to top

Possible cause: The AWS CLI did not fully install *Example error text:*

If the `aws` command cannot be found after first installing or updating the AWS CLI, it might not have been fully installed. Try reinstalling by following the steps for your platform in Installing or updating the latest version of the AWS CLI. Back to top

## CLI · S3 commands

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-services-s3-commands.md)

### Using high-level (s3) commands with the AWS CLI

This topic describes some of the commands you can use to manage Amazon S3 buckets and objects using the commands in the AWS CLI. For commands not covered in this topic and additional command examples, see the commands in the *AWS CLI Reference*.

The high-level `aws s3` commands simplify managing Amazon S3 objects. These commands enable you to manage the contents of Amazon S3 within itself and with local directories.

List buckets and objects

Frequently used options for s3 commands

### Prerequisites

AWS CLI installed, see Installing or updating the latest version of the AWS CLI for more information.

AWS CLI configured, see Configuration basics for more information. The profile that you use must have permissions that allow the AWS operations performed by the examples.

Bucket – A top-level Amazon S3 folder.

Prefix – An Amazon S3 folder in a bucket.

Object – Any item that's hosted in an Amazon S3 bucket.

### Before you start

This section describes a few things to note before you use `aws s3` commands.

### Large object uploads

When you use `aws s3` commands to upload large objects to an Amazon S3 bucket, the AWS CLI automatically performs a multipart upload. You can't resume a failed upload when using these `aws s3` commands.

If the multipart upload fails due to a timeout, or if you manually canceled in the AWS CLI, the AWS CLI stops the upload and cleans up any files that were created. This process can take several minutes.

If the multipart upload or cleanup process is canceled by a kill command or system failure, the created files remain in the Amazon S3 bucket. To clean up the multipart upload, use the s3api abort-multipart-upload command.

### File properties and tags in multipart copies

When you use the AWS CLI version 1 version of commands in the `aws s3` namespace to copy a file from one Amazon S3 bucket location to another Amazon S3 bucket location, and that operation uses multipart copy, no file properties from the source object are copied to the destination object.

By default, the AWS CLI version 2 commands in the `s3` namespace that perform multipart copies transfers all tags and the following set of properties from the source to the destination copy: `content-type`, `content-language`, `content-encoding`, `content-disposition`, `cache-control`, `expires`, and `metadata`.

This can result in additional AWS API calls to the Amazon S3 endpoint that would not have been made if you used AWS CLI version 1. These can include: `HeadObject`, `GetObjectTagging`, and `PutObjectTagging`.

default – The default value. Specifies that the copy includes all tags attached to the source object and the properties encompassed by the `--metadata-directive` parameter used for non-multipart copies: `content-type`, `content-language`, `content-encoding`, `content-disposition`, `cache-control`, `expires`, and `metadata`.

metadata-directive – Specifies that the copy includes only the properties that are encompassed by the `--metadata-directive` parameter used for non-multipart copies. It doesn't copy any tags.

none – Specifies that the copy includes none of the properties from the source object.

### Create a bucket

Use the command to make a bucket. Bucket names must be *globally* unique (unique across all of Amazon S3) and should be DNS compliant.

Bucket names can contain lowercase letters, numbers, hyphens, and periods. Bucket names can start and end only with a letter or number, and cannot contain a period next to a hyphen or another period.

```
$ aws s3 mb <target> [--options]
```

### List buckets and objects

To list your buckets, folders, or objects, use the command. Using the command without a target or options lists all buckets.

```
$ aws s3 ls <target> [--options]
```

For a few common options to use with this command, and examples, see Frequently used options for s3 commands. For a complete list of available options, see in the *AWS CLI Command Reference*.

### s3 ls examples

The following command lists all objects and prefixes in a bucket. In this example output, the prefix `example/` has one file named `MyFile1.txt`.

```
$ aws s3 ls s3://bucket-name
                           PRE example/
2018-12-04 19:05:48          3 MyFile1.txt
```

You can filter the output to a specific prefix by including it in the command. The following command lists the objects in *bucket-name/example/* (that is, objects in *bucket-name* filtered by the prefix *example/*).

```
$ aws s3 ls s3://bucket-name/example/
2018-12-06 18:59:32          3 MyFile1.txt
```

### Delete buckets

To delete a bucket, use the command.

```
$ aws s3 rb <target> [--options]
```

### s3 rb examples

By default, the bucket must be empty for the operation to succeed. To remove a bucket that's not empty, you need to include the `--force` option. If you're using a versioned bucket that contains previously deleted—but retained—objects, this command does *not* allow you to remove the bucket. You must first remove all of the content.

### Delete objects

To delete objects in a bucket or your local directory, use the command.

```
$ aws s3 rm  <target> [--options]
```

For a few common options to use with this command, and examples, see Frequently used options for s3 commands. For a complete list of options, see in the *AWS CLI Command Reference*.

### Move objects

Use the command to move objects from a bucket or a local directory.

```
$ aws s3 mv <source> <target> [--options]
```

### Copy objects

Use the command to copy objects from a bucket or a local directory.

```
$ aws s3 cp <source> <target> [--options]
```

You can use the dash parameter for file streaming to standard input (`stdin`) or standard output (`stdout`).

Warning If you're using PowerShell, the shell might alter the encoding of a CRLF or add a CRLF to piped input or output, or redirected output.

The `s3 cp` command uses the following syntax to upload a file stream from `stdin` to a specified bucket.

The `s3 cp` command uses the following syntax to download an Amazon S3 file stream for `stdout`.

For a few common options to use with this command, and examples, see Frequently used options for s3 commands. For the complete list of options, see in the *AWS CLI Command Reference*.

### Sync objects

The command synchronizes the contents of a bucket and a directory, or the contents of two buckets. Typically, `s3 sync` copies missing or outdated files or objects between the source and target. However, you can also supply the `--delete` option to remove files or objects from the target that are not present in the source.

## CLI · EC2 instances

[Source · awsdocs/aws-cli-user-guide](https://github.com/awsdocs/aws-cli-user-guide/blob/main/doc_source/cli-services-ec2-instances.md)

### Launching, listing, and terminating Amazon EC2 instances

You can use the AWS Command Line Interface (AWS CLI) to launch, list, and terminate Amazon Elastic Compute Cloud (Amazon EC2) instances. If you launch an instance that isn't within the AWS Free Tier, you are billed after you launch the instance and charged for the time that the instance is running, even if it remains idle.

Note For additional command examples, see the AWS CLI reference guide.

Add a block device to your instance

Add a tag to your instance

Connect to your instance

### Prerequisites

Install and configure the AWS CLI.

Set your IAM permissions to allow for Amazon EC2 access. For more information about IAM permissions for Amazon EC2, see IAM policies for Amazon EC2 in the *Amazon EC2 User Guide for Linux Instances*.

Create a key pair and a security group.

Select an Amazon Machine Image (AMI) and note the AMI ID.

### Launch your instance

To launch an Amazon EC2 instance using the AMI you selected, use the `aws ec2 run-instances` command. You can launch the instance into a virtual private cloud (VPC).

Initially, your instance appears in the `pending` state, but changes to the `running` state after a few minutes.

### Add a block device to your instance

Each instance that you launch has an associated root device volume. You can use block device mapping to specify additional Amazon Elastic Block Store (Amazon EBS) volumes or instance store volumes to attach to an instance when it's launched.

To add a block device to your instance, specify the `--block-device-mappings` option when you use `run-instances`.

### Add a tag to your instance

A tag is a label that you assign to an AWS resource. It enables you to add metadata to your resources that you can use for a variety of purposes.

### Connect to your instance

When your instance is running, you can connect to it and use it just as you'd use a computer sitting in front of you.

### List your instances

The following command lists all your instances.

```
$ aws ec2 describe-instances
```

The following command filters the list to only your `t2.micro` instances and outputs only the `InstanceId` values for each match.

```
$ aws ec2 describe-instances --filters "Name=instance-type,Values=t2.micro" --query "Reservations[].Instances[].InstanceId"
[
    "i-05e998023d9c69f9a"
]
```

The following command lists any of your instances that have the tag Name=MyInstance.

```
$ aws ec2 describe-instances --filters "Name=tag:Name,Values=MyInstance"
```

The following command lists your instances that were launched using any of the following AMIs: `ami-x0123456`, `ami-y0123456`, and `ami-z0123456`.

```
$ aws ec2 describe-instances --filters "Name=image-id,Values=ami-x0123456,ami-y0123456,ami-z0123456"
```

### Terminate your instance

Terminating an instance deletes it. You can't reconnect to an instance after you've terminated it.

As soon as the state of the instance changes to `shutting-down` or `terminated`, you stop incurring charges for that instance. If you want to reconnect to an instance later, use stop-instances instead of `terminate-instances`.

To delete an instance, you use the command `aws ec2 terminate-instances` to delete it.

```
$ aws ec2 terminate-instances --instance-ids i-5203422c
{
    "TerminatingInstances": [
        {
            "InstanceId": "i-5203422c",
            "CurrentState": {
                "Code": 32,
                "Name": "shutting-down"
            },
            "PreviousState": {
                "Code": 16,
                "Name": "running"
            }
        }
    ]
}
```

Amazon Elastic Compute Cloud Documentation

To view and contribute to AWS SDK and AWS CLI code examples, see the AWS Code Examples Repository on *GitHub*.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- awsdocs/aws-cli-user-guide contributors — CC BY-SA 4.0

The adapted guide extracts are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
