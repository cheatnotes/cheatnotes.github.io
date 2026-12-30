# Vultr Cheat Sheet

Export instance inventory with vultr-cli and flag machines outside the running state.

## Vultr commands

Use vultr-cli with a restricted account and VULTR_API_KEY provisioned securely in the environment. Set INSTANCE_ID, SNAPSHOT_ID and BLOCK_ID to the actual UUIDs returned by list operations. Billing can continue after stopping an instance.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://github.com/vultr/vultr-cli) · 30 commands

### Account and catalogs

**Check** · Identify the CLI version used by the current shell.

```bash
vultr-cli version
```

**Check** · Review account information privately before approving a purchase.

```bash
vultr-cli account info
```

**Check** · Find a region code and compare available locations.

```bash
vultr-cli regions list
```

**Check** · Check plan IDs, memory, transfer and current pricing.

```bash
vultr-cli plans list
```

**Check** · Choose a supported operating system by numeric ID.

```bash
vultr-cli os list
```

**Check** · Discover marketplace application IDs and deployment options.

```bash
vultr-cli apps list
```

**Check** · Check registered public keys before provisioning a host.

```bash
vultr-cli ssh-key list
```

**Check** · Review custom installer media associated with this account.

```bash
vultr-cli iso list
```

### Compute lifecycle

**Check** · Match workload labels to exact UUIDs before making changes.

```bash
vultr-cli instance list
```

**Check** · Check service state, region and plan for the target.

```bash
vultr-cli instance get "$INSTANCE_ID"
```

**Check** · Review transfer usage when investigating billing or traffic spikes.

```bash
vultr-cli instance bandwidth "$INSTANCE_ID"
```

**Check** · Find the IPv4 addresses assigned to the selected instance.

```bash
vultr-cli instance ipv4 list "$INSTANCE_ID"
```

**Check** · Check whether an IPv6 route should be advertised in DNS.

```bash
vultr-cli instance ipv6 list "$INSTANCE_ID"
```

**Change** · Stop a disposable VM after draining workload activity.

```bash
vultr-cli instance stop "$INSTANCE_ID"
```

**Change** · Start the stopped VM and verify the application endpoint.

```bash
vultr-cli instance start "$INSTANCE_ID"
```

**Change** · Reboot the selected VM during an approved maintenance window.

```bash
vultr-cli instance restart "$INSTANCE_ID"
```

**Check** · Find existing snapshot identifiers and verify their status.

```bash
vultr-cli snapshot list
```

**Check** · Inspect one recovery image before relying on it.

```bash
vultr-cli snapshot get "$SNAPSHOT_ID"
```

**Change** · Create a billable image after quiescing application writes.

```bash
vultr-cli snapshot create --id "$INSTANCE_ID" --description lab-checkpoint
```

**Remove** · Permanently remove a verified lab machine. Check external storage and backups separately.

```bash
vultr-cli instance delete "$INSTANCE_ID"
```

### Volumes and routing

**Check** · Review allocated storage and attachment status.

```bash
vultr-cli block-storage list
```

**Check** · Verify region and capacity before attaching a volume.

```bash
vultr-cli block-storage get "$BLOCK_ID"
```

**Change** · Attach an existing volume to a compatible VM without formatting it.

```bash
vultr-cli block-storage attach "$BLOCK_ID" --instance "$INSTANCE_ID"
```

**Change** · Disconnect the volume only after flushing writes and unmounting it in the guest.

```bash
vultr-cli block-storage detach "$BLOCK_ID"
```

**Check** · Find zones managed in the selected account.

```bash
vultr-cli dns domain list
```

**Check** · Inspect record IDs and TTLs before any DNS migration.

```bash
vultr-cli dns record list example.com
```

**Check** · Locate firewall groups and linked workloads.

```bash
vultr-cli firewall group list
```

**Check** · Inventory load balancers and their public endpoints.

```bash
vultr-cli load-balancer list
```

**Check** · Review address assignments that may survive instance removal.

```bash
vultr-cli reserved-ip list
```

**Check** · Read managed cluster identifiers and provisioning status.

```bash
vultr-cli kubernetes list
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Plan` | Compute size |
| `Region` | Location code |
| `Label` | Display name |
| `power_status` | State field used in this report |

## Before you start

Use Python 3 locally. For the optional live report configure vultr-cli for a test project with read access. Keep exported inventory private.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
{
  "instances": [
    {
      "label": "api",
      "power_status": "running"
    },
    {
      "label": "worker",
      "power_status": "stopped"
    }
  ]
}
```

### `review.py`

```python
import json, sys
with open(sys.argv[1]) as f:
    rows = json.load(f)
if isinstance(rows, dict):
    rows = rows["instances"]
for row in rows:
    if row.get("power_status") != "running":
        print(row["label"], row.get("power_status", "unknown"))
print("Rows checked:", len(rows))
```

## Test the state filter

```bash
python3 review.py sample.json
```

Expect `worker stopped` followed by a count of two. Edit the sample to give both machines the expected state and rerun. Only the count should remain.

## Compare the live inventory

```bash
vultr-cli instance list --help
vultr-cli instance list -o json > inventory.json
python3 review.py inventory.json
vultr-cli instance list
```

Power status is distinct from the provisioning status. An active instance can still be stopped. Check the instance ID and power column before recording an outage.

## Troubleshooting

**Empty report** — Verify the selected project and credentials. Check the returned row count before treating a blank exception list as success.

**Unexpected fields** — Inspect a single record with `python3 -m json.tool inventory.json`. The field names are case-sensitive. Check pagination before using the report as a fleet total.

## Further reading

[Vultr documentation](https://docs.vultr.com/reference/vultr-cli/instance)


## Practice lab

### A running instance does not match the inventory

Compare instance ID, region, plan and both provisioning and power state. Check whether the record is a replacement with the old label. Relate reserved addresses and storage by identifier so detached resources remain visible.

## Vultr Terraform provider

Each lookup describes a Terraform data source. A resource describes settings for an object managed by Terraform. Review changes in a plan before applying them.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Docs · Docs / Bare metal plan

### Docs · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/index.html.markdown)

#### Vultr Provider

The Vultr provider is used to interact with the resources supported by Vultr. The provider needs to be configured with the proper credentials before it can be used.

#### Argument Reference

`api_key` - (Required) This is the Vultr API key. This can also be specified with the VULTR_API_KEY shell environment variable.

`rate_limit` - (Optional) Vultr limits API calls to 30 calls per second. This field lets you configure how the rate limit using milliseconds. The default value if this field is omitted is `500 milliseconds` per call.

`retry_limit` - (Optional) This field lets you configure how many retries should be attempted on a failed call. The default value if this field is omitted is `3` retries.

### Account

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/account.html.markdown)

#### vultr_account

Get information about your Vultr account. This data source provides the balance, pending charges, last payment date, and last payment amount for your Vultr account.

#### Example Usage

Get the information for an account:

```hcl
data "vultr_account" "my_account" {}
```

#### Argument Reference

This data source does not take any arguments. It will return the account information associated with the Vultr API key you have set.

#### Attributes Reference

`name` - The name on your Vultr account.

`email` - The email address on your Vultr account.

`acl` - The access control list on your Vultr account.

`balance` - The current balance on your Vultr account.

`pending_charges` - The pending charges on your Vultr account.

`last_payment_date` - The date of the last payment made on your Vultr account.

`last_payment_amount` - The amount of the last payment made on your Vultr account.

### Application

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/application.html.markdown)

#### vultr_application

Get information about applications that can be launched when creating a Vultr VPS.

#### Example Usage

Get the information for an application by `deploy_name`:

```hcl
data "vultr_application" "docker" {
  filter {
    name   = "deploy_name"
    values = ["Docker on CentOS 7 x64"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding applications.

`name` - Attribute name to filter with.

`values` - One or more values filter with.

#### Attributes Reference

`name` - The name of the application.

`deploy_name` - The deploy name of the application.

`short_name` - The short name of the application.

`vendor` - The vendor who authored the application.

`type` - This defines if an application is `one-click` or `marketplace`.

`image_id` - The Marketplace ID for this application.

### Backup

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/backup.html.markdown)

#### vultr_backup

Get information about a Vultr backup. This data source provides a list of backups which contain the description, size, status, and the creation date for your Vultr backup.

#### Example Usage

Get the information for a backup by `description`:

```hcl
data "vultr_backup" "my_backup" {
  filter {
    name = "description"
    values = ["my-backup-description"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding backups.

#### Attributes Reference

`id` - The ID of the backup

`description` - The description of the backup.

`size` - The size of the backup in bytes.

`status` - The status of the backup.

`date_created` - The date the backup was added to your Vultr account.

### Bare metal plan

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/bare_metal_plan.html.markdown)

#### vultr_bare_metal_plan

Get information about a Vultr bare metal server plan.

#### Example Usage

Get the information for a plan by `id`:

```hcl
data "vultr_bare_metal_plan" "my_plan" {
  filter {
    name   = "id"
    values = ["vbm-4c-32gb"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding plans.

#### Attributes Reference

`cpu_count` - The number of CPUs available on the plan.

`cpu_model` - The CPU model of the plan.

`cpu_threads` - The number of CPU threads.

`ram` - The amount of memory available on the plan in MB.

`disk` - The description of the disk(s) on the plan.

`bandwidth` - The bandwidth available on the plan.

`monthly_cost` - The price per month of the plan in USD.

`type` - The type of plan it is.

`locations` - A list of DCIDs (used as `region` in Terraform) where the plan can be deployed.

`disk_count` - The number of disks that this plan offers.

## Bare metal server / DNS domain

### Bare metal server

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/bare_metal_server.html.markdown)

#### vultr_bare_metal_server

Get information about a Vultr bare metal server.

#### Example Usage

Get the information for a server by `label`:

```hcl
data "vultr_bare_metal_server" "my_server" {
  filter {
    name   = "label"
    values = ["my-server-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding servers.

#### Attributes Reference

`os` - The operating system of the server.

`ram` - The amount of memory available on the server in MB.

`disk` - The description of the disk(s) on the server.

`main_ip` - The server's main IP address.

`internal_ip` - The private IP of the server if it is attached to a VPC.

`cpu_count` - The number of CPUs available on the server.

`location` - The location of the server.

`region` - The region ID of the server.

`default_password` - The server's default password.

`date_created` - The date the server was added to your Vultr account.

`status` - The status of the server (active, pending or suspended).

`power_status` - The power status of the server (running or stopped).

`plan` - The server's plan ID.

`v6_networks` - A list of the server's IPv6 networks.

`tags` - A list of tags applied to the server.

`user_scheme` - The scheme used for the default user (linux servers only).

`os_id` - The server's operating system ID.

`app_id` - The server's application ID.

`snapshot_id` - The ID of the Vultr snapshot that the server was restored from.

`vpc_id` - The ID of the VPC which is attached to the bare metal server.

`rescue_mode` - Whether or not the server is currently in rescue mode.

`allowed_bandwidth` - The monthly bandwidth quota in gigabytes.

### Block storage

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/block_storage.html.markdown)

#### vultr_block_storage

Get information about a Vultr block storage subscription.

#### Example Usage

Get the information for a block storage subscription by `label`:

```hcl
data "vultr_block_storage" "my_block_storage" {
  filter {
    name = "label"
    values = ["my-block-storage-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding block storage subscriptions.

#### Attributes Reference

`label` - The label of the block storage subscription.

`cost` - The cost per month of the block storage subscription in USD.

`pending_charges` - Charges due for this block storage subscription at the end of the billing period.

`status` - The status of the block storage subscription.

`size_gb` - The size of the block storage subscription in GB.

`region` - The region ID of the block storage subscription.

`date_created` - The date the block storage subscription was added to your Vultr account.

`mount_id` - An ID associated with the instance, when mounted the ID can be found in /dev/disk/by-id prefixed with virtio.

`block_type` - The type of block storage volume.

`os_id` - The operating system ID for this bootable block device, if applicable.

`snapshot_id` - The snapshot_id from which this block device was cloned.

`bootable` - Whether or not this block device can be used as a bootable volume.

### Container registry

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/container_registry.html.markdown)

#### vultr_container_registry

Get information about a Vultr container registry.

#### Argument Reference

`filter` - (Required) Query parameters for finding the container registry.

#### Attributes Reference

`id` - The container registry ID.

`name` - The name of the container registry.

`public` - Boolean indicating whether or not the requires login credentials.

`urn` - The URN of the container registry.

`storage` - A listing of current storage usage relevant to the container registry.

`root_user` - The user associated with the container registry.

`date_created` - A date-time denoting when the container registry was created.

`repositories` - Listing of the repositories created within the registry and their metadata.

`used` - Amount of storage space used in gigabytes.

`allowed` - Amount of storage space available in gigabytes.

`id` - The ID of the root user.

`username` - The username used to login as the root user.

`password` - The password used to login as the root user.

`date_created` - A date-time of when the root user was created.

`date_modified` - A date-time of when the root user was last modified.

`name` - The name of the repository.

`image` - The image name in the repository.

`description` - A description of the repo, if set.

`date_create` - The date-time when the repository was created.

`date_modified` - The date-time that the repository was last updated.

`pull_count` - A count of the number of pulls against the repository.

`artifact_count` - A count of the artifacts in the repository.

### Database

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/database.html.markdown)

#### vultr_database

Get information about a Vultr database.

#### Example Usage

Get the information for a database by `label`:

```hcl
data "vultr_database" "my_database" {
  filter {
    name   = "label"
    values = ["my-database-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding databases.

#### Attributes Reference

`date_created` - The date the managed database was added to your Vultr account.

`plan` - The managed database's plan ID.

`plan_disk` - The description of the disk(s) on the managed database.

`plan_ram` - The amount of memory available on the managed database in MB.

`plan_vcpus` - The number of virtual CPUs available on the managed database.

`plan_replicas` - The number of standby nodes available on the managed database.

`region` - The region ID of the managed database.

`status` - The current status of the managed database (poweroff, rebuilding, rebalancing, configuring, running).

`label` - The managed database's label.

`tag` - The managed database's tag.

`pending_charges` - Charges due at the end of the billing period.

`database_engine` - The database engine of the managed database.

`database_engine_version` - The database engine version of the managed database.

`vpc_id` - The ID of the VPC Network attached to the Managed Database.

`dbname` - The managed database's default logical database.

`host` - The hostname assigned to the managed database.

`public_host` - The public hostname assigned to the managed database (VPC-attached only).

`port` - The connection port for the managed database.

`sasl_port` - The SASL connection port for the managed database (Kafka engine types only).

`user` - The primary admin user for the managed database.

`password` - The password for the managed database's primary admin user.

`access_key` - The private key to authenticate the default user (Kafka engine types only).

`access_cert` - The certificate to authenticate the default user (Kafka engine types only).

`enable_kafka_rest` - The configuration value for Kafka REST support (Kafka engine types only).

`kafka_rest_uri` - The URI to access the RESTful interface of your Kafka cluster if Kafka REST is enabled (Kafka engine types only).

`enable_schema_registry` - The configuration value for Schema Registry support (Kafka engine types only).

`schema_registry_uri` - The URI to access the Schema Registry service of your Kafka cluster if Schema Registry is enabled (Kafka engine types only).

`enable_kafka_connect` - The configuration value for Kafka Connect support (Kafka engine types only).

`maintenance_dow` - The preferred maintenance day of week for the managed database.

### DNS domain

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/dns_domain.html.markdown)

#### vultr_dns_domain

Get information about a DNS domain associated with your Vultr account.

#### Example Usage

Get the information for a DNS domain:

```hcl
data "vultr_dns_domain" "my_domain" {
  domain = "example.com"
}
```

#### Attributes Reference

`date_created` - The date the DNS domain was added to your Vultr account.

`dns_sec` - The Domain's DNSSEC status

## Firewall group / Instances

### Firewall group

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/firewall_group.html.markdown)

#### vultr_firewall_group

Get information about a firewall group on your Vultr account.

#### Example Usage

Get the information for a firewall group by `description`:

```hcl
data "vultr_firewall_group" "my_fwg" {
  filter {
    name   = "description"
    values = ["fwg-description"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding firewall groups.

#### Attributes Reference

`description` - The description of the firewall group.

`date_created` - The date the firewall group was added to your Vultr account.

`date_modified` - The date the firewall group was last modified.

`rule_count` - The number of rules added to this firewall group.

`max_rule_count` - The maximum number of rules this firewall group can have.

### Inference

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/inference.html.markdown)

#### vultr_inference

Get information about a Vultr Serverless Inference subscription.

#### Example Usage

Get the information for an inference subscription by `label`:

```hcl
data "vultr_inference" "example_inference" {
  filter {
    name   = "label"
    values = ["my_inference_label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding inference subscriptions.

#### Attributes Reference

`date_created` - The date the inference subscription was added to your Vultr account.

`label` - The inference subscription's label.

`api_key` - The inference subscription's API key for accessing the Vultr Inference API.

### Instance

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/instance.html.markdown)

#### vultr_instance

Get information about a Vultr instance.

#### Example Usage

Get the information for a instance by `label`:

```hcl
data "vultr_instance" "my_instance" {
  filter {
    name   = "label"
    values = ["my-instance-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding instances.

#### Attributes Reference

`os` - The operating system of the instance.

`ram` - The amount of memory available on the instance in MB.

`vcpu_count` - The number of virtual CPUs available on the server.

`allowed_bandwidth` - The server's allowed bandwidth usage in GB.

`status` - The status of the server's subscription.

`power_status` - Whether the server is powered on or not.

`server_status` - A more detailed server status (none, locked, installingbooting, isomounting, ok).

`v6_main_ip` - The main IPv6 network address.

`v6_network_size` - The IPv6 network size in bits.

`internal_ip` - The server's internal IP address.

`kvm` - The server's current KVM URL. This URL will change periodically. It is not advised to cache this value.

`tags` - A list of tags applied to the instance.

`firewall_group_id` - The ID of the firewall group applied to this server.

`features` - Array of which features are enabled.

`backups_schedule` - The current configuration for backups

`hostname` - The hostname assigned to the server.

### Instance ipv4

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/instance_ipv4.html.markdown)

#### vultr_reverse_ipv4

Get information about a Vultr instance IPv4.

#### Example Usage

Get the information for an IPv4 address by `instance_id`:

```hcl
data "vultr_instance_ipv4" "my_instance_ipv4" {
  filter {
    name = "ip"
    values = ["123.123.123.123"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding IPv4 address.

`values` - One or more values to filter with.

#### Attributes Reference

`instance_id` - The ID of the instance the IPv4 address.

`ip` - The IPv4 address in canonical format.

`gateway` - The gateway IP address.

`netmask` - The IPv4 netmask in dot-decimal notation.

`reverse` - The reverse DNS information for this IP address.

### Instances

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/instances.html.markdown)

#### vultr_instances

List information for Vultr instances.

#### Example Usage

Get the information for all instances by `status`:

```hcl
data "vultr_instances" "active_instances" {
  filter {
    name   = "status"
    values = ["active"]
  }
}

// Print all labels for instances in the data source
output "instances" {
  value = data.vultr_instances.active_instances.instances[*].label
}
```

#### Attributes Reference

`vpc_ids` - A list of VPC IDs attached to the server.

`vpc_only` - Whether the instance was deployed without public networking.

## Iso private / Kubernetes version

### Iso private

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/iso_private.html.markdown)

#### vultr_iso_private

Get information about an ISO file uploaded to your Vultr account.

#### Example Usage

Get the information for a ISO file by `filename`:

```hcl
data "vultr_iso_private" "my_iso" {
  filter {
    name   = "filename"
    values = ["my-iso-filename"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding ISO files.

#### Attributes Reference

`filename` - The ISO file's filename.

`status` - The status of the ISO file.

`size` - The size of the ISO file in bytes.

`md5sum` - The md5 hash of the ISO file.

`sha512sum` - The sha512 hash of the ISO file.

`date_created` - The date the ISO file was added to your Vultr account.

### Iso public

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/iso_public.html.markdown)

#### vultr_iso_public

Get information about an ISO file offered in the Vultr ISO library.

#### Example Usage

Get the information for a ISO file by `description`:

```hcl
data "vultr_iso_public" "my_iso" {
  filter {
    name   = "description"
    values = ["iso-description"]
  }
}
```

#### Attributes Reference

`name` - The ISO file's name.

`description` - The description of the ISO file.

`md5sum` - The MD5Sum of the ISO file.

### Kubernetes

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/kubernetes.html.markdown)

#### vultr_kubernetes

Get information about a Vultr Kubernetes Engine (VKE) Cluster.

#### Example Usage

Create a new VKE cluster:

```hcl
data "vultr_kubernetes" "my_vke" {
  filter {
    name   = "label"
    values = ["my-lb-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding VKE.

#### Attributes Reference

`id` - The VKE cluster ID.

`label` - The VKE clusters label.

`version` - The current kubernetes version your VKE cluster is running on.

`ha_controlplanes` - Boolean indicating whether or not the cluster has multiple, highly available controlplanes.

`firewall_group_id` - The ID of the firewall group managed by this cluster.

`status` - The overall status of the cluster.

`service_subnet` - IP range that services will run on this cluster.

`cluster_subnet` - IP range that your pods will run on in this cluster.

`endpoint` - Domain for your Kubernetes clusters control plane.

`ip` - IP address of VKE cluster control plane.

`date_created` - Date of VKE cluster creation.

`oidc_issuer_url` - The URL of the OIDC provider that issues authentication tokens.

`oidc_client_id` - The unique identifier assigned to your application by the OIDC provider.

`oidc_username_claim` - The claim in the OIDC token that identifies the end user's username.

`oidc_groups_claim` - The claim in the OIDC token that contains the user's group memberships.

`node_pools` - Contains the default node pool that was deployed.

`date_created` - Date of node pool creation.

`date_updated` - Date of node pool updates.

`label` - Label of node pool.

`node_quantity` - Number of nodes within node pool.

`plan` - Node plan that nodes are using within this node pool.

`status` - Status of node pool.

`tag` - Tag for node pool.

`nodes` - Array that contains information about nodes within this node pool.

`auto_scaler` - Boolean indicating if the auto scaler for the default node pool is active.

`min_nodes` - The minimum number of nodes used by the auto scaler.

`max_nodes` - The maximum number of nodes used by the auto scaler.

`user_data` - The base64 encoded string containing the user data applied to nodes in the node pool.

`vpc_only` - Private-only VPC connectivity for nodes.

`id` - The ID of the label.

`key` - The key defining the label for kubernetes.

`value` - The value of the label for kubernetes.

### Kubernetes kubeconfig

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/kubernetes_kubeconfig.html.markdown)

#### vultr_kubernetes_kubeconfig

Retrieve a kubeconfig from a Vultr Kubernetes Engine (VKE) resource.

#### Example Usage

With an existing kubernetes resource, query for the kubeconfig:

```hcl
data "vultr_kubernetes_kubeconfig" "my_vke_config" {
  cluster_id = resource.vultr_kubernetes.my_vke.id
}
```

#### Argument Reference

`cluster_id` - (Required) The VKE cluster ID from which to pull the kubeconfig.

#### Attributes Reference

`cluster_id` - The VKE cluster ID.

`kube_config` - Base64 encoded Kubeconfig for this VKE cluster.

`cluster_ca_certificate` - The base64 encoded public certificate for the cluster's certificate authority.

`client_key` - The base64 encoded private key used by clients to access the cluster.

`client_certificate` - The base64 encoded public certificate used by clients to access the cluster.

### Kubernetes version

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/kubernetes_version.html.markdown)

#### vultr_kubernetes_version

Get information about the available kubernetes versions.

#### Example Usage

No parameters are required if you just want a list of versions. The version strings are returned in full semantic versioning format:

```hcl
data "vultr_kubernetes_version" "my-k8s-versions" { }

output "my-latest-version" {
  value = data.vultr_kubernetes_version.my-k8s-versions.latest
}
```

If you want to filter on a minor version so that only current or newer versions will return, you may pass a semantic versioning formatted string in to the `filter` parameter:

```hcl
data "vultr_kubernetes_version" "my-k8s-new-versions" { 
  filter = "v1.36"
}
```

#### Argument Reference

`filter` - (Optional) Semantic versioning formatted string which will filter out older k8s versions.

#### Attributes Reference

`available` - A list of all available kubernetes version, or, if filtered, matching or newer versions.

`upgrades` - A list of all newer kubernetes version which are, at least, the next newest minor version or newer. Only present when a filter is provided.

`latest` - The newest available kubernetes version.

## Load balancer / Object storage tier

### Load balancer

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/load_balancer.html.markdown)

#### vultr_load_balancer

Get information about a Vultr load balancer.

#### Example Usage

Get the information for a load balancer by `label`:

```hcl
data "vultr_load_balancer" "my_lb" {
  filter {
    name   = "label"
    values = ["my-lb-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding load balancers.

#### Attributes Reference

`label` - The load balancers label.

`nodes` - The number of nodes for the load balancer.

`balancing_algorithm` - The balancing algorithm for your load balancer.

`proxy_protocol` - Boolean value that indicates if Proxy Protocol is enabled.

`cookie_name` - Name for your given sticky session.

`ssl_redirect` - Boolean value that indicates if HTTP calls will be redirected to HTTPS.

`http_version` - Integer value that indicates if HTTP/2 or HTTP/3 is enabled.

`http_version` - Integer value that indicates if HTTP/2 or HTTP/3 is enabled. Allowed values 2 or 3.

`has_ssl` - Boolean value that indicates if SSL is enabled.

`auto_ssl_domain` - The auto SSL domain configuration for a load balancer. This can be a root domain (example.com) or include a subdomain (sub.example.com).

`attached_instances` - Array of instances that are currently attached to the load balancer.

`status` - Current status for the load balancer

`ipv4` - IPv4 address for your load balancer.

`ipv6` - IPv6 address for your load balancer.

`health_check` - Defines the way load balancers should check for health. The configuration of a `health_check` is listed below.

`forwarding_rules` - Defines the forwarding rules for a load balancer. The configuration of a `forwarding_rules` is listened below.

`protocol` - The protocol used to traffic requests to the load balancer. Possible values are "http", "https", or "tcp".

`path` - The path on the attached instances that the load balancer should check against.

`port` - The assigned port (integer) on the attached instances that the load balancer should check against.

`check_interval` - Time in seconds to perform health check. Default value is 15.

`response_timeout` - Time in seconds to wait for a health check response. Default value is 5.

`unhealthy_threshold` - Number of failed attempts encountered before failover. Default value is 5.

`healthy_threshold` - Number of failed attempts encountered before failover. Default value is 5.

`frontend_protocol` - Protocol on load balancer side. Possible values: "http", "https", "tcp".

`frontend_port` - Port on load balancer side.

`backend_protocol` - Protocol on instance side. Possible values: "http", "https", "tcp".

### Logs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/logs.html.markdown)

#### vultr_logs

Retrieve Vultr API logs

#### Example Usage

Define a unique log set by supplying a name/ID and at least the required arguments:

```hcl
data "vultr_logs" "my_logs" {
  start_time = "2026-02-26T00:00:00Z"
  end_time = "2026-02-27T00:00:00Z"
  log_level = "debug"
  resource_type = "kubernetes"
  resource_id = "6164bc1f-a8bf-40a2-b3e2-b8a8b436a9fd"
}
```

#### Argument Reference

`start_time` - A UTC timestamp for the start of the time period from which to return logs.

Logs with a timestamp equal to, or after `start_time` are included in the response. Expected Format: `yyyy-mm-ddThh:mm:ssZ` (i.e. `2025-06-26T00:00:00Z`) `start_time` and `end_time` may not be more than 30 days and 1 hour apart

`end_time` - A UTC timestamp for the end of the time period from which to return logs.

Only logs with a timestamp before the `end_time` are included in the response. Expected Format: `yyyy-mm-ddThh:mm:ssZ` (i.e. `2025-06-26T00:00:00Z`) `start_time` and `end_time` may not be more than 30 days and 1 hour apart

`log_level` - (Optional) Level with which to filter the logs by (must be one of `info`, `debug`, `warning`, `error`, or `critical`).

`resource_type` - (Optional) Filter the logs by the type of a resource (i.e. `instances`, `kubernetes`, `bare-metals`).

`resource_id` - (Optional) Filter the logs by the UUID of a specific resource.

#### Attributes Reference

`level` - The log level of the result. `resource_id` - The UUID for the resource that was interacted with. Only set if the logged interaction relates to a specific resource with a UUID. `resource_type` - The type of resource that was interacted with. `message` - A message relating to the event that is being logged. `timestamp` - A UTC timestamp of the time at which the log was generated. `user_id` - The UUID for the user who triggered the event that is being logged. `user_name` - The email address of a user who is logging in (if applicable). `ip_address` - The IP address from which the request that generated the log originated. `http_status_code` - The status code returned for and API request (if applicable). `method` - The HTTP request method of the API request being logged (if applicable). `request_path` - The URI path of the API request being logged (if applicable). `request_body` - The request body provided for the API request being logged (if applicable). `query_parameters` - The query string provided for the API request being logged (if applicable).

### Object storage

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/object_storage.html.markdown)

#### vultr_object_storage

Get information about an Object Storage subscription on Vultr.

#### Example Usage

Get the information for an object storage subscription by `label`:

```hcl
data "vultr_object_storage" "s3" {
  filter {
    name   = "label"
    values = ["my-s3"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding operating systems.

#### Attributes Reference

`label` - The label of the object storage subscription.

`cluster_id` - The identifying cluster ID.

`region` - The region ID of the object storage subscription.

`s3_hostname` - The hostname for this subscription.

`status` - Current status of this object storage subscription.

`date_created` - Date of creation for the object storage subscription.

### Object storage cluster

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/object_storage_cluster.html.markdown)

#### vultr_object_storage_cluster

Get information about Object Storage Clusters on Vultr.

#### Example Usage

Get the information for an object storage cluster by `region`:

```hcl
data "vultr_object_storage_cluster" "s3" {
  filter {
    name   = "region"
    values = ["ewr"]
  }
}
```

#### Attributes Reference

`id` - The identifying cluster ID.

`region` - The region ID of the object storage cluster.

`deploy` - The Cluster is eligible for Object Storage deployment. (yes or no)

### Object storage tier

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/object_storage_tier.html.markdown)

#### vultr_object_storage_tier

Get information about Object Storage tiers on Vultr.

#### Example Usage

Get the information for an object storage tier by `slug`:

```hcl
data "vultr_object_storage_tier" "obs-tier" {
  filter {
    name   = "slug"
    values = ["tier_010k_5000m"]
  }
}
```

`slug` values and associated details can be retrieved through this API call.

#### Attributes Reference

`id` - The identifying tier ID.

`slug` - The unique name for the tier.

`price` - The monthly cost for the tier.

`rate_limit_bytes` - The byte-per-second rate limit in the tier.

`rate_limit_operations` - The operations-per-second rate limit in the tier.

`locations` - A list of locations/clusters where the tier is available.

## Oidc discovery / Organization role

### Oidc discovery

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/oidc_discovery.html.markdown)

#### vultr_oidc_discovery

Get OIDC discovery configuration information.

#### Example Usage

Get information about oidc discover based on `provider_id`:.

```hcl
data "vultr_oidc_discovery" "my_oidc" {
  provider_id = "8f10eb02-f6b9-457a-bfa9-10f9ba6847b6"
}
```

#### Argument Reference

`provider_id` (Required) The ID of the provider to retrieve config.

### Organization

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/organization.html.markdown)

#### vultr_organization

Get information about organizations.

#### Example Usage

Get information about organizations based on `name`:.

```hcl
data "vultr_organization" "my_org" {
  filter {
    name = "name"
    type = "my-org"
  }
}
```

#### Attributes Reference

`id` - The ID of the organization.

`name` - The name of the organization.

`type` - The type of organization.

`date_created` - Date of creation for the organization.

### Organization group

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/organization_group.html.markdown)

#### vultr_organization_group

Get information about organization groups.

#### Example Usage

Get information about organization groups based on `name`:.

```hcl
data "vultr_organization_group" "my_group" {
  filter {
    name = "name"
    type = "my-group-name"
  }
}
```

#### Attributes Reference

`id` - The ID of the organization group.

`name` - The name of the organization group.

`description` - A description of the organization group.

`users` - A list of users attached to the organization group.

`roles` - A list of roles attached to the organization group.

`policies` - A list of policies attached to the organization group.

`date_created` - Date of creation for the organization group.

### Organization policy

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/organization_policy.html.markdown)

#### vultr_organization_policy

Get information about organization policies.

#### Example Usage

Get information about organization policies by `name`.

```hcl
data "vultr_organization_policy" "my_policy" {
  filter {
    name = "name"
    type = "my-policy-name"
  }
}
```

#### Attributes Reference

`id` - The ID of the organization policy.

`name` - The name of the organization policy.

`description` - A description of the organization policy.

`is_system_policy` - Whether or not the policy is a system policy.

`groups` - A list of group UUIDs attached to the organization policy.

`users` - A list of user UUIDs attached to the organization policy.

`document` - A block outlining the organization policy document details.

`version` - A version for organization policy document.

`statement` - A list of blocks for the organization policy statements.

`effect` - The effect of the the policy document statement.

`actions` - A list of actions for the policy document statement.

`resources` - A list of applicable resources for the policy document statement.

### Organization role

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/organization_role.html.markdown)

#### vultr_organization_role

Get information about organization roles.

#### Example Usage

Get information about organization roles by `name`:

```hcl
data "vultr_organization_role" "my_role" {
  filter {
    name = "name"
    type = "my-role-name"
  }
}
```

#### Attributes Reference

`id` - The ID of the organization role.

`name` - The name of the organization role.

`description` - A description of the organization role.

`type` - A type for the organization role.

`max_session_duration` - The max session length for the organization role.

`policies` - A list of UUIDs attached to the role.

`groups` - A list of group UUIDs attached to the role.

`date_created` - Date of creation for the organization role.

## Os / Reverse ipv4

### Os

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/os.html.markdown)

#### vultr_os

Get information about operating systems that can be launched when creating a Vultr VPS.

#### Example Usage

Get the information for an operating system by `name`:

```hcl
data "vultr_os" "centos" {
  filter {
    name   = "name"
    values = ["CentOS 7 x64"]
  }
}
```

#### Attributes Reference

`name` - The name of the operating system.

`arch` - The architecture of the operating system.

`family` - The family of the operating system.

### Plan

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/plan.html.markdown)

#### vultr_plan

Get information about a Vultr plan.

```hcl
data "vultr_plan" "my_plan" {
  filter {
    name   = "id"
    values = ["vc2-1c-2gb"]
  }
}
```

#### Attributes Reference

`vcpu_count` - The number of virtual CPUs available on the plan.

`disk` - The amount of disk space in GB available on the plan.

`bandwidth` - The bandwidth available on the plan in GB.

`gpu_vram` - For GPU plans, the VRAM available in the plan.

`gpu_type` - For GPU plans, the GPU card type.

### Region

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/region.html.markdown)

#### vultr_region

Get information about a Vultr region.

#### Example Usage

Get the information for a region by `id`:

```hcl
data "vultr_region" "my_region" {
  filter {
    name   = "id"
    values = ["sea"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding regions.

#### Attributes Reference

`options` - Shows whether options like ddos protection or block storage are available in the region.

`connectivity` - Lists the region's connectivity options, such as `public_ip` and `nat_gateway`.

### Reserved IP

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/reserved_ip.html.markdown)

#### vultr_reserved_ip

Get information about a Vultr reserved IP address.

#### Example Usage

Get the information for a reserved IP by `label`:

```hcl
data "vultr_reserved_ip" "my_reserved_ip" {
  filter {
    name = "label"
    values = ["my-reserved-ip-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding reserved IP addresses.

#### Attributes Reference

`ip_type` - The IP type of the reserved IP.

`subnet` - The subnet of the reserved IP.

`subnet_size` - The subnet size of the reserved IP.

`label` - The label of the reserved IP.

### Reverse ipv4

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/reverse_ipv4.html.markdown)

#### vultr_reverse_ipv4

Get information about a Vultr Reverse IPv4.

#### Example Usage

Get the information for an IPv4 reverse DNS record by `reverse`:

```hcl
data "vultr_reverse_ipv4" "my_reverse_ipv4" {
  filter {
    name = "reverse"
    values = ["host.example.com"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding IPv4 reverse DNS records.

#### Attributes Reference

`ip` - The IPv4 address in canonical format used in the reverse DNS record.

`reverse` - The hostname used in the IPv4 reverse DNS record.

## Reverse ipv6 / User

### Reverse ipv6

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/reverse_ipv6.html.markdown)

#### vultr_reverse_ipv6

Get information about a Vultr Reverse IPv6.

#### Example Usage

Get the information for an IPv6 reverse DNS record by `reverse`:

```hcl
data "vultr_reverse_ipv6" "my_reverse_ipv6" {
  filter {
    name = "reverse"
    values = ["host.example.com"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding IPv6 reverse DNS records.

#### Attributes Reference

`ip` - The IPv6 address in canonical format used in the reverse DNS record.

`reverse` - The hostname used in the IPv6 reverse DNS record.

### Snapshot

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/snapshot.html.markdown)

#### vultr_snapshot

Get information about a Vultr snapshot.

#### Example Usage

Get the information for a snapshot by `description`:

```hcl
data "vultr_snapshot" "my_snapshot" {
  filter {
    name = "description"
    values = ["my-snapshot-description"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding snapshots.

#### Attributes Reference

`id` - The ID for the given snapshot.

`description` - The description of the snapshot.

`size` - The size of the snapshot in bytes.

`status` - The status of the snapshot.

`date_created` - The date the snapshot was added to your Vultr account.

`os_id` - The operating system ID of the snapshot.

`app_id` - The application ID of the snapshot.

### SSH key

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/ssh_key.html.markdown)

#### vultr_ssh_key

Get information about a Vultr SSH key. This data source provides the name, public SSH key, and the creation date for your Vultr SSH key.

#### Example Usage

Get the information for an SSH key by `name`:

```hcl
data "vultr_ssh_key" "my_ssh_key" {
  filter {
    name = "name"
    values = ["my-ssh-key-name"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding SSH keys.

#### Attributes Reference

`id` - The ID of the SSH key.

`name` - The name of the SSH key.

`ssh_key` - The public SSH key.

`date_created` - The date the SSH key was added to your Vultr account.

### Startup script

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/startup_script.html.markdown)

#### vultr_startup_script

Get information about a Vultr startup script. This data source provides the name, script, type, creation date, and the last modification date for your Vultr startup script.

#### Example Usage

Get the information for a startup script by `name`:

```hcl
data "vultr_startup_script" "my_startup_script" {
  filter {
    name = "name"
    values = ["my-startup-script-name"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding startup scripts.

#### Attributes Reference

`name` - The name of the startup script.

`script` - The contents of the startup script base64 encoded.

`type` - The type of the startup script.

`date_created` - The date the startup script was added to your Vultr account.

`date_modified` - The date the startup script was last modified.

### User

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/user.html.markdown)

#### vultr_user

Get information about a Vultr user associated with your account. This data source provides the name, email, access control list, and API status for a Vultr user associated with your account.

#### Example Usage

Get the information for a user by `email`:

```hcl
data "vultr_user" "my_user" {
  filter {
    name = "email"
    values = ["jdoe@example.com"]
  }
}
```

Get the information for a user by `name`:

```hcl
data "vultr_user" "my_user" {
  filter {
    name = "name"
    values = ["John Doe"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding users.

#### Attributes Reference

`name` - The name of the user.

`email` - The email of the user.

`api_enabled` - Whether API is enabled for the user.

`acl` - The access control list for the user.

`groups` - A list of UUIDs of groups attached to this user.

`roles` - A list of UUIDs of roles attached to this user.

`service_user` - Whether the user is a service user.

## Virtual file system storage / Bare metal server

### Virtual file system storage

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/virtual_file_system_storage.html.markdown)

#### vultr_virtual_file_system_storage

Get information about a Vultr virtual file system storage subscription.

#### Example Usage

Get the information for a virtual file system storage subscription by `label`:

```hcl
data "vultr_virtual_file_system_storage" "my_vfs_storage" {
  filter {
    name = "label"
    values = ["my-vfs-storage-label"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding virtual file system storage subscriptions.

#### Attributes Reference

`attached_instances` - A list of instance IDs currently attached to the virtual file system storage.

`attachments` - A list of attachment states for instances currently attached to the virtual file system storage.

`charges` - The current pending charges for the virtual file system storage subscription in USD.

`cost` - The cost per month of the virtual file system storage subscription in USD.

`date_created` - The date the virtual file system storage subscription was added to your Vultr account.

`disk_type` - The underlying disk type used by the virtual file system storage subscription.

`label` - The label of the virtual file system storage subscription.

`region` - The region ID of the virtual file system storage subscription.

`status` - The status of the virtual file system storage subscription.

`size_gb` - The size of the virtual file system storage subscription in GB.

`tags` - A list of tags used on the virtual file system storage subscription.

### VPC

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/vpc.html.markdown)

#### vultr_vpc

Get information about a Vultr VPC.

#### Example Usage

Get the information for a VPC by `description`:

```hcl
data "vultr_vpc" "my_vpc" {
  filter {
    name = "description"
    values = ["my-vpc-description"]
  }
}
```

#### Argument Reference

`filter` - (Required) Query parameters for finding VPCs.

#### Attributes Reference

`v4_subnet` - The IPv4 network address. For example: 10.1.1.0.

`v4_subnet_mask` - The number of bits for the netmask in CIDR notation. Example: 20

`date_created` - The date the VPC was added to your Vultr account.

### Vpn

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/vpn.html.markdown)

#### vultr_vpn

Get information about a Vultr VPN.

#### Example Usage

Query for a VPN via its label:

```hcl
data "vultr_vpn" "my_vpn" {
  filter {
    name = "label"
    values = ["my-vpn-description"]
  }
}
```

#### Argument Reference

`filter` - (Required) The field name and value for which you are querying.

#### Attributes Reference

`id` - ID of the VPN.

`vpc_id` - The ID of an existing VPC with a NAT gateway attached to it.

`nat_gateway_id` - The ID of the NAT gateway.

`protocol` - The protocol used to initialize the VPN. Must be one of: `wireguard`; `openvpn`; `ipsec`.

`subnet` - The IPv4 subnet to be used when creating the VPN.

`subnet_prefix` - The number of bits for the subnet mask. Example: 24

`status` - The current status of the VPN.

`public_key` - The public key used by the VPN.

`charges_pending` - The pending charges for the VPN.

`charges_monthly` - The monthly cost of the VPN.

`date_created` - The date of creation of the VPN.

### Vpn endpoint

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/d/vpn_endpoint.html.markdown)

#### vultr_vpn_endpoint

Get information about a Vultr VPN endpoint.

#### Example Usage

Query for a VPN endpoint via its label:

```hcl
data "vultr_vpn_endpoint" "my_vpn" {
  vpn_id = "e97bdee9-2781-4f31-be03-60fc75f399ae"
  filter {
    name = "label"
    values = ["my-vpn-description"]
  }
}
```

#### Argument Reference

`vpn_id` - (Required) The ID of an existing VPN.

#### Attributes Reference

`id` - ID of the endpoint.

`vpn_id` - The ID of the parent VPN.

`label` - The label of the endpoint.

`pre_shared_key` - A 32 byte, base64 encoded key.

`ip_address` - The IP address of the endpoint.

`subnet` - The subnet of the network `prefix` - The subnet mask of the network

`remote_identifier` - The remote IP address of the endpoint.

`public_key` - The public key for the endpoint, if available.

`private_key` - The private key for the endpoint, if available.

`server_public_key` - The server public key for the endpoint, if available.

`date_created` - The date of creation of the endpoint.

`date_updated` - The date of last modification for the endpoint.

### Bare metal server · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/bare_metal_server.html.markdown)

#### vultr_bare_metal_server

Provides a Vultr bare metal server resource. This can be used to create, read, modify, and delete bare metal servers on your Vultr account.

#### Example Usage

Create a new bare metal server:

```hcl
resource "vultr_bare_metal_server" "my_server" {
	plan = "vbm-4c-32gb"
	region = "ewr"
	os_id = 1743
}
```

Create a new bare metal server with options:

```hcl
resource "vultr_bare_metal_server" "my_server" {
	plan = "vbm-4c-32gb"
	region = "ewr"
	os_id = 1743
	label = "my-server-label"
	tags = ["my-server-tag"]
	hostname = "my-server-hostname"
	user_data = "this is my user data"
	enable_ipv6 = true
	activation_email = false
}
```

#### Argument Reference

`region` - (Required) The ID of the region that the server is to be created in. See List Regions

`plan` - (Required) The ID of the plan that you want the server to subscribe to. See List Plans

`os_id` - (Optional) The ID of the operating system to be installed on the server. See List OS

`app_id` - (Optional) The ID of the Vultr application to be installed on the server. See List Applications

`image_id` - (Optional) The ID of the Vultr marketplace application to be installed on the server. See List Applications Note marketplace applications are denoted by type: `marketplace` and you must use the `image_id` not the id.

`snapshot_id` - (Optional) The ID of the Vultr snapshot that the server will restore for the initial installation. See List Snapshots

`script_id` - (Optional) The ID of the startup script you want added to the server.

`vpc_id` - (Optional) The VPC ID to use when creating the server.

`ssh_key_ids` - (Optional) A list of SSH key IDs to apply to the server on install (only valid for Linux/FreeBSD).

`user_data` - (Optional) Generic data store, which some provisioning tools and cloud operating systems use as a configuration file. It is generally consumed only once after an instance has been launched, but individual needs may vary.

`enable_ipv6` - (Optional) Whether the server has IPv6 networking activated.

`activation_email` - (Optional) Whether an activation email will be sent when the server is ready.

`hostname` - (Optional) The hostname to assign to the server.

`tag` - (Deprecated: use `tags` instead) (Optional) The tag to assign to the server.

`tags` - (Optional) A list of tags to apply to the servier.

`label` - (Optional) A label for the server.

`reserved_ipv4` - (Optional) The ID of the floating IP to use as the main IP of this server. See Reserved IPs

## Block storage · Docs / Database connector

### Block storage · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/block_storage.html.markdown)

#### vultr_block_storage

Provides a Vultr Block Storage resource. This can be used to create, read, modify, and delete Block Storage.

#### Example Usage

Create a new Block Storage

```hcl
resource "vultr_block_storage" "my_blockstorage" {
	label = "vultr-block-storage"
	size_gb = 10
	region = "ewr"
}
```

#### Argument Reference

Updating `block_type` will cause a `force new`.

`size_gb` - (Required) The size of the given block storage.

`region` - (Required) Region in which this block storage will reside in. Refer to the region data source to determine if the desired storage option is available or check the API options.

`label` - (Optional) Label that is given to your block storage.

`block_type` - (Optional) Determines on the type of block storage volume that will be created. Soon to become a required parameter. Options are `high_perf` or `storage_opt`.

`live` - (Optional) Boolean value that will allow attachment of the volume to an instance without a restart. Default is false.

`bootable` - (Optional) Boolean value that will flag a block storage device as bootable.

`os_id` - (Optional) The operating system ID to use for this block storage device if it is bootable.

#### Attributes Reference

`id` - The ID for this block storage.

`size_gb` - The size of the given block storage.

`attached_to_instance` - VPS ID that is attached to this block storage.

`label` - Label that is given to your block storage.

`cost` - The monthly cost of this block storage.

`date_created` - The date this block storage was created.

`status` - Current status of your block storage.

`live` - Flag which will determine if a volume should be attached with a restart or not.

`block_type` - The type of block storage volume. Values are `high_perf` or `storage_opt`.

#### Import

Block Storage can be imported using the Block Storage `ID`, e.g.

```
terraform import vultr_block_storage.my_blockstorage e315835e-d466-4e89-9b4c-dfd8788d7685
```

### Container registry · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/container_registry.html.markdown)

#### vultr_container_registry

Create and update a Vultr container registry.

#### Example Usage

Create a new container registry:

```hcl
resource "vultr_container_registry" "vcr1" {
  name = "examplecontainerregistry"
  region = "sjc"
  plan = "start_up"
  public = false
}
```

The `name` for container registries must be all lowercase and only contain alphanumeric characters.

#### Argument Reference

`name` - (Required) The name for your container registry. Must be lowercase and only alphanumeric characters.

`region` - (Required) The region where your container registry will be deployed. See available regions

`plan` - (Required) The billing plan for the container registry. See available plans

`public` - (Required) Boolean indicating if the container registry should be created with public visibility or if it should require credentials.

#### Attributes Reference

`plan` - The container registry plan.

`region` - The region in which the container registry is deployed.

### Database · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database.html.markdown)

#### vultr_database

Provides a Vultr database resource. This can be used to create, read, modify, and delete managed databases on your Vultr account.

#### Example Usage

Create a new database:

```hcl
resource "vultr_database" "my_database" {
	database_engine = "pg"
	database_engine_version = "15"
    region = "ewr"
    plan = "vultr-dbaas-startup-cc-1-55-2"
    label = "my_database_label"
}
```

Create a new database with options:

```hcl
resource "vultr_database" "my_database" {
	database_engine = "pg"
	database_engine_version = "15"
    region = "ewr"
    plan = "vultr-dbaas-startup-cc-1-55-2"
    label = "my_database_label"
	tag = "some tag"
	cluster_time_zone = "America/New_York"
	maintenance_dow = "sunday"
	maintenance_time = "01:00"
}
```

#### Argument Reference

Updating the database engine will cause a `force new`. This behavior is in place because databases cannot be changed from one type to another, although updating the database engine version is supported when an upgraded version is available.

`region` - (Required) The ID of the region that the managed database is to be created in. See List Regions

`plan` - (Required) The ID of the plan that you want the managed database to subscribe to. See List Managed Database Plans

`database_engine` - (Required) The database engine of the new managed database.

`database_engine_version` - (Required) The database engine version of the new managed database.

`label` - (Required) A label for the managed database.

`vpc_id` - (Optional) The ID of the VPC Network to attach to the Managed Database.

`tag` - (Optional) The tag to assign to the managed database.

`maintenance_dow` - (Optional) The preferred maintenance day of week for the managed database.

`maintenance_time` - (Optional) The preferred maintenance time for the managed database.

`backhour_hour` - (Optional) The preferred hour of the day (UTC) for daily backups to take place (unavailable for Kafka engine types).

`backhour_minute` - (Optional) The preferred minute of the backup hour for daily backups to take place (unavailable for Kafka engine types).

`cluster_time_zone` - (Optional) The configured time zone for the Managed Database in TZ database format (e.g. `UTC`, `America/New_York`, `Europe/London`).

`trusted_ips` - (Optional) A list of allowed IP addresses for the managed database.

`mysql_sql_modes` - (Optional) A list of SQL modes to configure for the managed database (MySQL engine types only - `ALLOW_INVALID_DATES`, `ANSI`, `ANSI_QUOTES`, `ERROR_FOR_DIVISION_BY_ZERO`, `HIGH_NOT_PRECEDENCE`, `IGNORE_SPACE`, `NO_AUTO_VALUE_ON_ZERO`, `NO_DIR_IN_CREATE`, `NO_ENGINE_SUBSTITUTION`, `NO_UNSIGNED_SUBTRACTION`, `NO_ZERO_DATE`, `NO_ZERO_IN_DATE`, `ONLY_FULL_GROUP_BY`, `PIPES_AS_CONCAT`, `REAL_AS_FLOAT`, `STRICT_ALL_TABLES`, `STRICT_TRANS_TABLES`, `TIME_TRUNCATE_FRACTIONAL`, `TRADITIONAL`).

`mysql_require_primary_key` - (Optional) The configuration value for whether primary keys are required on the managed database (MySQL engine types only).

`mysql_slow_query_log` - (Optional) The configuration value for slow query logging on the managed database (MySQL engine types only).

`mysql_long_query_time` - (Optional) The configuration value for the long query time (in seconds) on the managed database (MySQL engine types only).

### Database connection pool

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_connection_pool.html.markdown)

#### vultr_database_connection_pool

Provides a Vultr database connection pool resource. This can be used to create, read, modify, and delete connection pools for a PostgreSQL managed database on your Vultr account.

#### Example Usage

Create a new database connection pool:

```hcl
resource "vultr_database_connection_pool" "my_database_connection_pool" {
	database_id = vultr_database.my_database.id
	name = "my_database_connection_pool_name"
	database = "defaultdb"
	username = "vultradmin"
	mode = "transaction"
	size = 3
}
```

#### Argument Reference

Updating the database ID or name will cause a `force new`. This behavior is in place because a database connection pool cannot be moved from one managed database to another and pool names cannot be updated.

`name` - (Required) The name of the new managed database connection pool.

`database` - (Required) The logical database to use for the new managed database connection pool.

`username` - (Required) The database user to use for the new managed database connection pool.

`mode` - (Required) The mode to configure for the new managed database connection pool (`session`, `transaction`, `statement`).

`size` - (Required) The size of the new managed database connection pool.

#### Attributes Reference

`database_id` - The managed database ID.

`name` - The name of the managed database connection pool.

`database` - The logical database associated with the managed database connection pool.

`username` - The database user associated with the managed database connection pool.

`mode` - The configured mode of the managed database connection pool.

`size` - The size of the managed database connection pool.

### Database connector

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_connector.html.markdown)

#### vultr_database_connector

Provides a Vultr database connector resource. This can be used to create, read, modify, and delete connectors for a managed database on your Vultr account. Note: The managed database must be configured with `enable_kafka_connect = true`.

#### Argument Reference

Updating the database ID, name, or class will cause a `force new`. This behavior is in place because a database connector cannot be moved from one managed database to another and connector names/classes cannot be updated.

`name` - (Required) The name for the new managed database connector.

`class` - (Required) The class for the new managed database connector.

`topics` - (Required) A comma-separated list of topics to use with the new managed database connector.

`config` - (Optional) A JSON string containing the configuration properties you wish to use with the new managed database connector.

#### Attributes Reference

`name` - The name of the managed database connector.

`class` - The class for the managed database connector.

`topics` - A comma-separated list of topics to use with the managed database connector.

`config` - A JSON string containing the configuration properties currently set for the managed database connector.

## Database db / Database user

### Database db

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_db.html.markdown)

#### vultr_database_db

Provides a Vultr database DB resource. This can be used to create, read, and delete logical DBs for a managed database on your Vultr account.

#### Example Usage

Create a new database DB:

```hcl
resource "vultr_database_db" "my_database_db" {
	database_id = vultr_database.my_database.id
	name = "my_database_db"
}
```

#### Argument Reference

Updating the database ID or name will cause a `force new`. This behavior is in place because a database DB canno tbe moved from one managed database to another and logical databases can only be created/destroyed and not updated.

`name` - (Required) The name of the new managed database logical DB.

#### Attributes Reference

`name` - The name of the managed database logical DB.

### Database quota

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_quota.html.markdown)

#### vultr_database_quota

Provides a Vultr database quota resource. This can be used to create, read, modify, and delete quotas for a managed database on your Vultr account.

#### Example Usage

Create a new database quota:

```hcl
resource "vultr_database_quota" "my_database_quota" {
	database_id = vultr_database.my_database.id
	client_id = "my_database_quota"
	consumer_byte_rate = "3"
	producer_byte_rate = "2"
	request_percentage = "120"
	user = "my_database_user"
}
```

#### Argument Reference

Updating the database ID, client ID, or user will cause a `force new`. This behavior is in place because a database quota cannot be moved from one managed database to another and because quotas exist specifically for client ID/user pairs.

`client_id` - (Required) The client ID for the new database quota.

`consumer_byte_rate` - (Required) The consumer byte rate for the new managed database quota.

`producer_byte_rate` - (Required) The producer byte rate for the new managed database quota.

`request_percentage` - (Required) The CPU request percentage for the new managed database quota.

`user` - (Required) The user for the new managed database quota.

#### Attributes Reference

`client_id` - The client ID for the new database quota.

`consumer_byte_rate` - The consumer byte rate for the new managed database quota.

`producer_byte_rate` - The producer byte rate for the new managed database quota.

`request_percentage` - The CPU request percentage for the new managed database quota.

`user` - The user for the new managed database quota.

### Database replica

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_replica.html.markdown)

#### vultr_database_replica

Provides a Vultr database replica resource. This can be used to create, read, modify, and delete managed database read replicas on your Vultr account.

#### Example Usage

Create a new database replica:

```hcl
resource "vultr_database_replica" "my_database_replica" {
	database_id = vultr_database.my_database.id
	region = "sea"
    label = "my_database_replica_label"
	tag = "test tag"
}
```

#### Argument Reference

Updating the database ID will cause a `force new`. This behavior is in place because the parent database cannot be changed without creating a new resource to serve as a read replica for the selected database.

`region` - (Required) The ID of the region that the managed database read replica is to be created in. See List Regions

`label` - (Required) A label for the managed database read replica.

`tag` - (Optional) The tag to assign to the managed database read replica.

#### Attributes Reference

`id` - The ID of the managed database read replica.

`date_created` - The date the managed database read replica was added to your Vultr account.

`plan` - The managed database read replica's plan ID.

`plan_disk` - The description of the disk(s) on the managed database read replica.

`plan_ram` - The amount of memory available on the managed database read replica in MB.

`plan_vcpus` - The number of virtual CPUs available on the managed database read replica.

`plan_replicas` - The number of standby nodes available on the managed database read replica.

`region` - The region ID of the managed database read replica.

`status` - The current status of the managed database read replica (poweroff, rebuilding, rebalancing, configuring, running).

`label` - The managed database read replica's label.

`tag` - The managed database read replica's tag.

`database_engine` - The database engine of the managed database read replica.

`database_engine_version` - The database engine version of the managed database read replica.

`vpc_id` - The ID of the VPC Network attached to the managed database read replica.

`dbname` - The managed database read replica's default logical database.

`host` - The hostname assigned to the managed database read replica.

`public_host` - The public hostname assigned to the managed database read replica (VPC-attached only).

`user` - The primary admin user for the managed database read replica.

`password` - The password for the managed database read replica's primary admin user.

`port` - The connection port for the managed database read replica.

### Database topic

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_topic.html.markdown)

#### vultr_database_topic

Provides a Vultr database topic resource. This can be used to create, read, modify, and delete topics for a managed database on your Vultr account.

#### Example Usage

Create a new database topic:

```hcl
resource "vultr_database_topic" "my_database_topic" {
	database_id = vultr_database.my_database.id
	name = "my_database_topic"
	partitions = "3"
	replication = "2"
	retention_hours = "120"
	retention_bytes = "-1"
}
```

#### Argument Reference

Updating the database ID will cause a `force new`. This behavior is in place because a database topic cannot be moved from one managed database to another.

`name` - (Required) The name for the new managed database topic.

`partitions` - (Required) The number of partitions for the new managed database topic.

`replication` - (Required) The replication factor for the new managed database topic.

`retention_hours` - (Required) The retention hours for the new managed database topic.

`retention_bytes` - (Required) The retention bytes for the new managed database topic.

#### Attributes Reference

`name` - The name of the managed database topic.

`partitions` - The number of partitions for the managed database topic.

`replication` - The replication factor for the managed database topic.

`retention_hours` - The retention hours for the managed database topic.

`retention_bytes` - The retention bytes for the managed database topic.

### Database user

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/database_user.html.markdown)

#### vultr_database_user

Provides a Vultr database user resource. This can be used to create, read, modify, and delete users for a managed database on your Vultr account.

#### Argument Reference

Updating the database ID will cause a `force new`. This behavior is in place because a database user cannot be moved from one managed database to another.

`username` - (Required) The username of the new managed database user.

`password` - (Required) The password of the new managed database user.

`encryption` - (Optional) The encryption type of the new managed database user's password (MySQL engine types only - `caching_sha2_password`, `mysql_native_password`).

`permission` - (Optional) The permission level for the database user (Kafka engine types only - `admin`, `read`, `write`, `readwrite`).

`acl_categories` - (Required) The list of command category rules for this managed database user.

`acl_channels` - (Required) The list of publish/subscribe channel patterns for this managed database user.

`acl_commands` - (Required) The list of individual command rules for this managed database user.

`acl_keys` - (Required) The list of access rules for this managed database user.

#### Attributes Reference

`username` - The username of the managed database user.

`password` - The password of the managed database user.

`encryption` - The encryption type of the managed database user's password (MySQL engine types only).

`permission` - The permission level of the database user (Kafka engine types only).

`acl_categories` - List of command category rules for this managed database user (Valkey engine types only).

`acl_channels` - List of publish/subscribe channel patterns for this managed database user (Valkey engine types only).

`acl_commands` - List of individual command rules for this managed database user (Valkey engine types only).

`acl_keys` - List of access rules for this managed database user (Valkey engine types only).

## DNS domain · Docs / Inference

### DNS domain · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/dns_domain.html.markdown)

#### vultr_dns_domain

Provides a Vultr DNS Domain resource. This can be used to create, read, modify, and delete DNS Domains.

#### Example Usage

Create a new DNS Domain

```hcl
resource "vultr_dns_domain" "my_domain" {
	domain = "domain.com"
	ip = "66.42.94.227"
}
```

#### Argument Reference

`domain` - (Required) Name of domain.

`ip` - (Optional) Instance IP you want associated to domain. If omitted this will create a domain with no records.

`dns_sec` - (Optional) The Domain's DNSSEC status. Valid options are `enabled` or `disabled`. Note `disabled` is default

#### Attributes Reference

`id` - The ID is the name of the domain.

`date_created` - The date the domain was added to your account.

#### Import

DNS Domains can be imported using the Dns Domain `domain`, e.g.

```
terraform import vultr_dns_domain.name domain.com
```

### DNS record

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/dns_record.html.markdown)

#### vultr_dns_record

Provides a Vultr DNS Record resource. This can be used to create, read, modify, and delete DNS Records.

#### Example Usage

Create a new DNS Record

```hcl
resource "vultr_dns_domain" "my_domain" {
	domain = "domain.com"
	ip = "66.42.94.227"
}

resource "vultr_dns_record" "my_record" {
	domain = "${vultr_dns_domain.my_domain.id}"
	name = "www"
	data = "66.42.94.227"
	type = "A"
}
```

#### Argument Reference

`data` - (Required) IP Address of the instance the domain is associated with.

`name` - (Required) Name (subdomain) for this record.

`type` - (Required) Type of record.

`priority` - (Optional) Priority of this record (only required for MX and SRV).

`ttl` - (Optional) The time to live of this record.

#### Attributes Reference

`id` - ID associated with the record.

`data` - IP Address of the instance the domain is associated with.

`name` - Name for this record (Can be subdomain).

`priority` - Priority of this record (only required for MX and SRV).

`ttl` - The time to live of this record.

#### Import

DNS Records can be imported using the Dns Domain `domain` and DNS Record `ID` e.g.

```
terraform import vultr_dns_record.rec domain.com,1a0019bd-7645-4310-81bd-03bc5906940f
```

### Firewall group · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/firewall_group.html.markdown)

#### vultr_firewall_group

Provides a Vultr Firewall Group resource. This can be used to create, read, modify, and delete Firewall Group.

#### Example Usage

Create a new Firewall group

```hcl
resource "vultr_firewall_group" "my_firewallgroup" {
	description = "base firewall"
}
```

#### Argument Reference

`description` - (Optional) Description of the firewall group.

#### Attributes Reference

`id` - ID of the firewall group.

`description` - Description of the firewall group.

`date_created` - The date the firewall group was created.

`date_modified` - The date the firewall group was modified.

`instance_count` - The number of instances that are currently using this firewall group.

`max_rule_count` - The number of max firewall rules this group can have.

`rule_count` - The number of firewall rules this group currently has.

#### Import

Firewall Groups can be imported using the Firewall Group `FIREWALLGROUPID`, e.g.

```
terraform import vultr_firewall_group.my_firewallgroup c342f929
```

### Firewall rule

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/firewall_rule.html.markdown)

#### vultr_firewall_rule

Provides a Vultr Firewall Rule resource. This can be used to create, read, modify, and delete Firewall rules.

#### Example Usage

Create a Firewall Rule

```hcl
resource "vultr_firewall_group" "my_firewallgroup" {
    description = "base firewall"
}

resource "vultr_firewall_rule" "my_firewallrule" {
    firewall_group_id = vultr_firewall_group.my_firewallgroup.id
    protocol = "tcp"
    ip_type = "v4"
    subnet = "0.0.0.0"
    subnet_size = 0
    port = "8090"
    notes = "my firewall rule"
}
```

#### Argument Reference

`protocol` - (Required) The type of protocol for this firewall rule. Possible values (icmp, tcp, udp, gre, esp, ah) Note they must be lowercase

`ip_type` - (Required) The type of ip for this firewall rule. Possible values (v4, v6) Note they must be lowercase

`subnet` - (Required) IP address that you want to define for this firewall rule.

`subnet_size` - (Required) The number of bits for the subnet in CIDR notation. Example: 32.

`port` - (Optional) TCP/UDP only. This field can be a specific port or a colon separated port range.

`notes` - (Optional) A simple note for a given firewall rule

`source` - (Optional) Possible values ("", cloudflare)

#### Attributes Reference

`id` - The given ID for a firewall rule.

`protocol` - The type of protocol for this firewall rule. Possible values (icmp, tcp, udp, gre, esp, ah)

`network` - IP address that is defined for this rule.

`port` - This field can be a specific port or a colon separated port range.

`notes` - A simple note for a given firewall rule

#### Import

Firewall Rules can be imported using the Firewall Group `ID` and Firewall Rule `ID`, e.g.

```
terraform import vultr_firewall_rule.my_rule b6a859c5-b299-49dd-8888-b1abbc517d08,1
```

### Inference · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/inference.html.markdown)

#### vultr_inference

Provides a Vultr Serverless Inference resource. This can be used to create, read, modify, and delete managed inference subscriptions on your Vultr account.

#### Example Usage

Create a new inference subscription:

```hcl
resource "vultr_inference" "my_inference_subscription" {
    label = "my_inference_label"
}
```

#### Argument Reference

`label` - (Required) A label for the inference subscription.

#### Attributes Reference

`id` - The ID of the inference subscription.

#### Import

Inference subscriptions can be imported using the subscription's `ID`, e.g.

```
terraform import vultr_inference.my_inference_subscription b6a859c5-b299-49dd-8888-b1abbc517d08
```

## Instance · Docs / Kubernetes node pools

### Instance · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/instance.html.markdown)

#### vultr_instance

Provides a Vultr instance resource. This can be used to create, read, modify, and delete instances on your Vultr account.

#### Example Usage

Create a new instance:

```hcl
resource "vultr_instance" "my_instance" {
	plan = "vc2-1c-2gb"
	region = "sea"
	os_id = 1743
}
```

Create a new instance with options:

```hcl
resource "vultr_instance" "my_instance" {
	plan = "vc2-1c-2gb"
	region = "sea"
	os_id = 1743
	label = "my-instance-label"
	tags = ["my-instance-tag"]
	hostname = "my-instance-hostname"
	enable_ipv6 = true
	disable_public_ipv4 = true
	backups = "enabled"
	backups_schedule {
	        type = "daily"
	}
	ddos_protection = true
	activation_email = false
}
```

#### Argument Reference

Updating the hostname will cause a `force new`. This behavior is in place to prevent accidental reinstalls. Issuing an update to the hostname on UI or API issues a reinstall of the OS.

`region` - (Required) The ID of the region that the instance is to be created in. See List Regions

`plan` - (Required) The ID of the plan that you want the instance to subscribe to. See List Plans

`iso_id` - (Optional) The ID of the ISO file to be installed on the server. See List ISO

`ipxe_chain_url` - (Optional) The URL location of the iPXE chainloader.

`firewall_group_id` - (Optional) The ID of the firewall group to assign to the server.

`private_network_ids` - (Optional) (Deprecated: use `vpc_ids` instead) A list of private network IDs to be attached to the server.

`vpc_ids` - (Optional) A list of VPC IDs to be attached to the server.

`vpc_only` - (Optional) If enabled, no public IP or NIC will be attached. Requires a `vpc_ids` with a NAT gateway set up.

`backups` - (Optional) Whether automatic backups will be enabled for this server (these have an extra charge associated with them). Values can be enabled or disabled.

`disable_public_ipv4` - (Optional) Whether the server has a public IPv4 address assigned (only possible with `enable_ipv6` set to `true`)

`ddos_protection` - (Optional) Whether DDOS protection will be enabled on the server (there is an additional charge for this).

`tags` - (Optional) A list of tags to apply to the instance.

`reserved_ip_id` - (Optional) ID of the floating IP to use as the main IP of this server.

`backups_schedule` - (Optional) A block that defines the way backups should be scheduled. While this is an optional field if `backups` are `enabled` this field is mandatory. The configuration of a `backups_schedule` is listed below.

`type` - Type of backup schedule Possible values are `daily`, `weekly`, `monthly`, `daily_alt_even`, or `daily_alt_odd`.

`hour` - (Optional) Hour of day to run in UTC.

### Instance ipv4 · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/instance_ipv4.html.markdown)

#### vultr_instance_ipv4

Provides a Vultr instance IPv4 resource. This can be used to create, read, and modify a IPv4 address. instance is rebooted by default.

#### Example Usage

Create a new IPv4 address for a instance:

```hcl
resource "vultr_instance" "my_instance" {
	plan = "vc2-1c-1gb"
	region = "ewr"
	os_id = 167
	enable_ipv6 = true
}

resource "vultr_instance_ipv4" "my_instance_ipv4" {
	instance_id = "${vultr_instance.my_instance.id}"
	reboot = false
}
```

#### Argument Reference

`instance_id` - (Required) The ID of the instance to be assigned the IPv4 address.

`reboot` - (Optional) Default true. Determines whether or not the server is rebooted after adding the IPv4 address.

#### Attributes Reference

`id` - The ID is the IPv4 address in canonical format.

### Iso

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/iso.html.markdown)

#### vultr_iso_private

Provides a Vultr ISO file resource. This can be used to create, read, and delete ISO files on your Vultr account.

#### Argument Reference

`url` - (Required) URL pointing to the ISO file.

#### Attributes Reference

`id` - ID of the ISO.

`url` - URL pointing to the ISO file.

`date_created` - The date the ISO was created.

`size` - The ISO size in bytes.

#### Import

ISOs can be imported using the ISO `ID`, e.g.

```
terraform import vultr_iso_private.my_iso eb807c23-c311-4d35-a77f-e49bfeb2dec5
```

### Kubernetes · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/kubernetes.html.markdown)

#### vultr_kubernetes

The node pool deployed with this resource adds its own `tag` which is then used as an identifier for Terraform to see which node pool is part of this resource. This resource only supports a single node pool. To deploy additional worker nodes you must use `vultr_kubernetes_node_pools`.

#### Argument Reference

`version` - (Required) The version your VKE cluster you want deployed. See Available Version

`label` - (Required) The label for the cluster.

`ha_controlplanes` - (Optional, Default to False) Boolean indicating if the cluster should be created with multiple, highly available controlplanes.

`enable_firewall` - (Optional, Default to False) Boolean indicating if the cluster should be created with a managed firewall.

`vpc_id` - (Optional) The ID of the VPC to use when creating the cluster. If not provided a new VPC will be created instead.

`oidc_issuer_url` - (Optional) The URL of the OIDC provider that issues authentication tokens.

`oidc_client_id` - (Optional) The unique identifier assigned to your application by the OIDC provider.

`oidc_username_claim` - (Optional) The claim in the OIDC token that identifies the end user's username.

`oidc_groups_claim` - (Optional) The claim in the OIDC token that contains the user's group memberships.

`node_quantity` - (Required) The number of nodes in this node pool.

`plan` - (Required) The plan to be used in this node pool. See plans list Note the minimum plan requirements must have at least 1 core and 2 gbs of memory.

`label` - (Required) The label to be used as a prefix for nodes in this node pool.

`auto_scaler` - (Optional, Default to false) Enable the auto scaler for the default node pool.

`min_nodes` - (Optional, Default to 1) The minimum number of nodes to use with the auto scaler.

`max_nodes` - (Optional, Default to 1) The maximum number of nodes to use with the auto scaler.

### Kubernetes node pools

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/kubernetes_node_pools.html.markdown)

#### vultr_kubernetes_node_pools

Deploy additional node pools to an existing Vultr Kubernetes Engine (VKE) cluster.

#### Argument Reference

`tag` - (Optional) A tag that is assigned to this node pool.

`vpc_only` - (Optional, Default to false) Enable private-only VPC connectivity for nodes. If true, nodes can only access the internet via the NAT Gateway attached to the VPC.

#### Attributes Reference

`user_data` - A base64 encoded string containing the user data in use by all nodes in the node pool.

#### Import

Node pool resources are able to be imported into terraform state like other resources, however, since they rely on a kubernetes cluster, the import state requires the UUID of the cluster as well. With that in mind, format the second argument to the `terraform import` command as a space delimited string of UUIDs, the first is the cluster ID, the second is the node pool ID. It will look like this:

```sh
# "clusterID nodePoolID"
terraform import vultr_kubernetes_node_pools.my-k8s-np "7365a98b-5a43-450f-bd27-d768827100e5 ec330340-4f50-4526-858f-a39199f568ac"
```

## Load balancer · Docs / Object storage

### Load balancer · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/load_balancer.html.markdown)

#### Argument Reference

`nodes` - (Optional) The number of nodes to add to the load balancer (1-99). Must be an odd number. Default value is 1.

`label` - (Optional) The load balancer's label.

`balancing_algorithm` - (Optional) The balancing algorithm for your load balancer. Options are `roundrobin` or `leastconn`. Default value is `roundrobin`

`proxy_protocol` - (Optional) Boolean value that indicates if Proxy Protocol is enabled.

`cookie_name` - (Optional) Name for your given sticky session.

`ssl_redirect` - (Optional) Boolean value that indicates if HTTP calls will be redirected to HTTPS.

`http_version` - (Optional) Integer value that indicates if HTTP/2 or HTTP/3 is enabled. Allowed values 2 or 3.

`attached_instances` - (Optional) Array of instances that are currently attached to the load balancer.

`auto_ssl_domain` - (Optional) The auto SSL domain configuration for a load balancer. This can be a root domain (example.com) or include a subdomain (sub.example.com).

`private_key` - (Required) The SSL certificates private key.

`certificate` - (Required) The SSL Certificate.

`chain` - (Optional) The SSL certificate chain.

`protocol` - (Optional) The protocol used to traffic requests to the load balancer. Possible values are `http`, or `tcp`. Default value is `http`.

`path` - (Optional) The path on the attached instances that the load balancer should check against. Default value is `/`

`port` - (Optional) The assigned port (integer) on the attached instances that the load balancer should check against. Default value is `80`.

`check_interval` - (Optional) Time in seconds to perform health check. Default value is 15.

`response_timeout` - (Optional) Time in seconds to wait for a health check response. Default value is 5.

`unhealthy_threshold` - (Optional) Number of failed attempts encountered before failover. Default value is 5.

`healthy_threshold` - (Optional) Number of failed attempts encountered before failover. Default value is 5.

`frontend_protocol` - (Required) Protocol on load balancer side. Possible values: "http", "https", "tcp".

`frontend_port` - (Required) Port on load balancer side.

`backend_protocol` - (Required) Protocol on instance side. Possible values: "http", "https", "tcp".

`backend_port` - (Required) Port on instance side.

### Nat gateway

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/nat_gateway.markdown)

#### vultr_nat_gateway

Provides a Vultr NAT Gateway resource. This can be used to create, read, modify, and delete NAT Gateways for a VPC network on your Vultr account.

#### Example Usage

Create a new NAT Gateway:

```hcl
resource "vultr_nat_gateway" "my_nat_gateway" {
	vpc_id = vultr_vpc.my_vpc.id
	label = "my_nat_gateway"
	tag = "my tag"
}
```

#### Argument Reference

Updating the VPC ID will cause a `force new`. This behavior is in place because a NAT Gateway cannot be moved from one VPC to another. Additionally, a VPC network can only have a single NAT Gateway attached to it.

`label` - (Optional) The label of the new NAT Gateway.

`tag` - (Optional) The tag of the new NAT Gateway.

#### Attributes Reference

`label` - The label of the NAT Gateway.

`tag` - The tag of the NAT Gateway.

`date_created` - The date the NAT Gateway was created.

`status` - The status of the NAT Gateway.

`public_ips` - The public IPv4 addresses of the NAT Gateway.

`public_ips_v6` - The public IPv6 addresses of the NAT Gateway.

`private_ips` - The private IP addresses of the NAT Gateway.

`billing_charges` - The current charges for the NAT Gateway.

`billing_monthly` - The total monthly charges for the NAT Gateway.

#### Import

NAT gateways rely on a VPC ID as well as their own ID. To import we look up the NAT gateway via a composite key formatted like `_` (the two UUIDs separated by an underscore). The import will look like:

```
terraform import vultr_nat_gateway.my_ngw 7ceab21c-e35b-4efb-9e96-6026ff5de5aa_f5dc2455-b748-4a8c-a8ac-5eef9c2ebfb7
```

### Nat gateway firewall rule

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/nat_gateway_firewall_rule.markdown)

#### vultr_nat_gateway_firewall_rule

Provides a Vultr NAT Gateway firewall rule resource. This can be used to create, read, modify, and delete firewall rules for a NAT Gateway on your Vultr account.

#### Example Usage

Create a new firewall rule:

```hcl
resource "vultr_nat_gateway_firewall_rule" "my_firewall_rule" {
	vpc_id = vultr_nat_gateway.my_nat_gateway.vpc_id
	nat_gateway_id = vultr_nat_gateway.my_nat_gateway.id
	protocol = "tcp"
	subnet = "1.2.3.4"
	subnet_size = "24"
	port = "123"
	notes = "my notes"
}
```

#### Argument Reference

Updating any field other than notes will cause a `force new`. This behavior is in place because a firewall rule's main properties cannot be updated after creation, but rules can be added and removed as needed.

NAT Gateway firewall rules depend on corresponding port forwarding rules for the same external port and protocol. Prior to creating a firewall rule, it is recommended to first create the necessary port forwarding rule to go along with it.

`protocol` - (Required) The protocol of the new firewall rule (`tcp`, `udp`).

`subnet` - (Required) The subnet of the new firewall rule.

`subnet_size` - (Required) The subnet size of the new firewall rule.

`port` - (Required) The port or port range of the new firewall rule.

`notes` - (Optional) The notes for the new firewall rule.

#### Attributes Reference

`nat_gateway_id` - The NAT Gateway ID.

`action` - The action of the firewall rule (always `accept`).

`protocol` - The protocol of the firewall rule.

`subnet` - The subnet of the firewall rule.

`subnet_size` - The subnet size of the firewall rule.

`port` - The port of the firewall rule.

`notes` - The notes for the firewall rule.

### Nat gateway port forwarding rule

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/nat_gateway_port_forwarding_rule.markdown)

#### vultr_nat_gateway_port_forwarding_rule

Provides a Vultr NAT Gateway port forwarding rule resource. This can be used to create, read, modify, and delete port forwarding rules for a NAT Gateway on your Vultr account.

#### Example Usage

Create a new port forwarding rule:

```hcl
resource "vultr_nat_gateway_port_forwarding_rule" "my_port_forwarding_rule" {
	vpc_id = vultr_nat_gateway.my_nat_gateway.vpc_id
	nat_gateway_id = vultr_nat_gateway.my_nat_gateway.id
	name = "my_port_forwarding_rule"
	protocol = "tcp"
	internal_port = "321"
	internal_ip = "10.1.2.3"
	external_port = "123"
	enabled = true
	description = "my description"
}
```

#### Argument Reference

Updating the VPC or NAT Gateway ID will cause a `force new`. This behavior is in place because a port forwarding rule cannot be moved from one NAT Gateway to another.

NAT Gateway firewall rules depend on corresponding port forwarding rules for the same external port and protocol. Prior to deleting or changing a port forwarding rule, it is recommended to first remove any related firewall rules that may depend on it.

`name` - (Required) The name of the new port forwarding rule.

`protocol` - (Required) The protocol of the new port forwarding rule (`tcp`, `udp`, `both`).

`internal_port` - (Required) The internal port of the new port forwarding rule.

`internal_ip` - (Required) The internal IP address of the new port forwarding rule.

`external_port` - (Required) The external port of the new port forwarding rule.

`enabled` - (Required) Whether the new port forwarding rule is enabled or disabled.

`description` - (Optional) The description of the new port forwarding rule.

#### Attributes Reference

`name` - The name of the port forwarding rule.

`protocol` - The protocol of the port forwarding rule.

`internal_port` - The internal port of the port forwarding rule.

`internal_ip` - The internal IP address of the port forwarding rule.

`external_port` - The external port of the port forwarding rule.

`enabled` - Whether the port forwarding rule is enabled or disabled.

`description` - The description of the port forwarding rule.

`date_created` - The date the port forwarding rule was created.

`date_updated` - The date the port forwarding rule was last updated.

### Object storage · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/object_storage.html.markdown)

#### vultr_object_storage

Provides a Vultr private object storage resource. This can be used to create, read, update and delete object storage resources on your Vultr account.

#### Example Usage

Create a new object storage subscription.

```hcl
resource "vultr_object_storage" "tf" {
    cluster_id = 9
    tier_id = 4
    label = "vultr-object-storage"

    bucket {
      name = "my-bucket"
      enable_versioning = true
      enable_lock = true
    }
}
```

#### Argument Reference

`tier_id` - (Required) The ID of the tier to deploy the storage under.

`label` - (Optional) The description you want to give your object storage.

NOTE Bucket support in Terraform relies solely on the local Terraform state. If you change these values outside of Terraform it will not detect the state drift. This will be added in a future version.

NOTE Updating any element of a bucket will necessitate destroying and re-creating of the bucket

`name` - (Required) A name for the bucket

`enable_versioning` - (Optional) Whether or not the versioning is enabled in the bucket

`enable_lock` - (Optional) Whether or not object lock is enabled in the bucket

#### Attributes Reference

`id` - The id of the object storage subscription.

#### Import

Object Storage can be imported using the object storage `ID`, e.g.

```
terraform import vultr_object_storage.my_s3 0e04f918-575e-41cb-86f6-d729b354a5a1
```

## Object storage bucket / Organization policy

### Object storage bucket

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/object_storage_bucket.html.markdown)

#### vultr_object_storage_bucket

Provides a Vultr private object storage bucket resource. This can be used to create, read and delete object storage bucket resources on your Vultr account.

#### Example Usage

Create a new object storage bucket subscription.

```hcl
resource "vultr_object_storage_bucket" "obj-bucket" {
    object_storage_id = "0d17ed61-f852-4c26-9e39-aeba6381847d"
    name = "my-bucket"
    enable_versioning = true
    enable_lock = true
}
```

#### Argument Reference

`name` - (Required) The name of the bucket.

#### Attributes Reference

`name` - The name of the bucket.

`enable_versioning` - Whether or not the versioning is enabled in the bucket.

`enable_lock` - Whether or not object lock is enabled in the bucket.

### Oidc issuer

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/oidc_issuer.html.markdown)

#### vultr_oidc_issuer

Provides a Vultr OIDC issuer resource.

#### Example Usage

Create a new external issuer:

```hcl
resource "vultr_oidc_issuer" "my_issuer" {
  source = "external"
  uri = "https://auth.example.com"
  kid = "key-001"
  kty = "RSA"
  n = "xGOr-H7..."
  e = "AQAB"
  alg = "RS256"
  use = "sig"
}
```

Create a new VKE issuer:

```hcl
resource "vultr_oidc_issuer" "my_vke_issuer" {
  source = "external"
  source_id = "a795b8c3-a199-4cf9-a076-fba37a1e0934"
}
```

#### Argument Reference

`source` - (Required) The source of the issuer. Must be either `vke` or `external`.

`source_id` - (Optional) UUID of the VKE to source. Required for `source` of `vke`

`uri` - (Optional) Required for `source` of `external`.

`kid` - (Optional) Required for `source` of `external`.

`kty` - (Optional) Required for `source` of `external`.

`n` - (Optional) Required for `source` of `external`.

`e` - (Optional) Required for `source` of `external`.

`alg` - (Optional) Required for `source` of `external`.

`use` - (Optional) Required for `source` of `external`.

#### Attributes Reference

`id` - The ID of the issuer.

### Organization · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization.html.markdown)

#### vultr_organization

Provides a Vultr organization resource. This can be used to create, read, update and delete an organization resource on your Vultr account.

#### Example Usage

Create a new organization.

```hcl
resource "vultr_organization" "my_org" {
  name = "my-org"
  type = "Personal/Team"
}
```

#### Argument Reference

`name` - (Required) The name of the organization.

`type` - (Required) The type of organization.

#### Import

Organizations can be imported using the `ID`, e.g.

```
terraform import vultr_organization.my_org 0e04f918-575e-41cb-86f6-d729b354a5a1
```

### Organization group · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_group.html.markdown)

#### vultr_organization_group

Provides a Vultr organization group resource. This can be used to create, read, update and delete an organization group resource on your Vultr account.

#### Example Usage

Create a new organization group.

```hcl
resource "vultr_organization_group" "my_group" {
  name = "my-group"
  description = "my group from terraform"
}
```

#### Argument Reference

`name` - (Required) The name of the organization group.

`description` - (Required) A description of the organization group.

#### Attributes Reference

`policies` - NOTE This field is temporarily ignored until the API is fixed. A list of policies attached to the organization group.

#### Import

Organization groups can be imported using the `ID`, e.g.

```
terraform import vultr_organization_group.my_group eedbd991-3630-4edc-924b-1d9c38e82fe0
```

### Organization policy · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_policy.html.markdown)

#### vultr_organization_policy

Provides a Vultr organization policy resource. This can be used to create, read, update and delete an organization policy resource on your Vultr account.

#### Example Usage

Create a new organization policy.

```hcl
resource "vultr_organization_policy" "my_policy" {
  name = "my-policy"
  description = "my policy from terraform"
  is_system_policy = false
  groups = [ "048c1f4d-5201-4a05-8095-f3e30e878983" ]
  users = [ "265189eb-781b-46e2-88bb-9c6b829a8334" ]
  document {
    version = "2012-10-20"
    statement {
      effect = "Allow"
      actions = ["compute.instance.Create"]
      resources = ["*"]
    }
  }
}
```

#### Argument Reference

`name` - (Required) The name of the organization policy.

`description` - (Required) A description of the organization policy.

`is_system_policy` - (Required) Whether or not the policy is a system policy.

`groups` - (Optional) A list of group UUIDs to attach to the organization policy.

`users` - (Optional) A list of user UUIDs to attach to the organization policy.

`document` - (Required) A block outlining the organization policy document details.

`version` - (Required) A version for organization policy document.

`statement` - (Required) A list of blocks for the organization policy statements.

`effect` - (Required) The effect of the the policy document statement.

`actions` - (Required) A list of actions for the policy document statement.

`resources` - (Required) A list of applicable resources for the policy document statement.

#### Import

Organization policies can be imported using the `ID`, e.g.

```
terraform import vultr_organization_policy.my_policy c54db579-15a1-4fcb-9ee0-46e97371ef9b
```

## Organization policy group attachment / Organization role policy attachment

### Organization policy group attachment

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_policy_group_attachment.html.markdown)

#### vultr_organization_policy_group_attachment

Provides a Vultr organization policy group attachment resource. This can be used to attach an organization policy resource to a group resource on your Vultr account.

#### Example Usage

Create a new organization policy group attachment.

```hcl
resource "vultr_organization_policy_group_attachment" "policy-group-attachment" {
  policy_id = "62948e0d-b09d-4d08-9554-3985b635cb17"  
  group_id = "2b72adbd-3f25-4ec8-b067-307a8fa4d8fa"
}
```

#### Argument Reference

`policy_id` - (Required) The ID of the policy.

`group_id` - (Required) The ID of the group.

#### Attributes Reference

`id` - The ID of the policy group attachment (a composite of the policy_id and group_id).

`polciy_id` - The ID of the policy.

`group_id` - The ID of the group.

### Organization policy user attachment

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_policy_user_attachment.html.markdown)

#### vultr_organization_policy_user_attachment

Provides a Vultr organization policy user attachment resource. This can be used to attach an organization policy resource to a user resource on your Vultr account.

#### Example Usage

Create a new organization policy user attachment.

```hcl
resource "vultr_organization_policy_user_attachment" "policy-user-attachment" {
  policy_id = "62948e0d-b09d-4d08-9554-3985b635cb17"  
  user_id = "8aff6ef5-26f9-458b-ae87-2ac06cfe1d4b"
}
```

#### Argument Reference

`user_id` - (Required) The ID of the user.

#### Attributes Reference

`id` - The ID of the policy user attachment (a composite of the policy_id and user_id).

`user_id` - The ID of the user.

### Organization role · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_role.html.markdown)

#### vultr_organization_role

Provides a Vultr organization role resource. This can be used to create, read, update and delete an organization role resource on your Vultr account.

#### Example Usage

Create a new organization role.

```hcl
resource "vultr_organization_role" "my_role" {
  name = "my-role"
  description = "my role from terraform"
  type = "assumable"
  max_session_duration = 3600
}
```

#### Argument Reference

`name` - (Required) The name of the organization role.

`description` - (Required) A description of the organization role.

`type` - (Required) A type for the organization role.

`max_session_duration` - (Required) The max session length for the organization role.

#### Import

Organization roles can be imported using the `ID`, e.g.

```
terraform import vultr_organization_role.my_role 378cbaa3-7e6b-4184-b71f-5d259618d811
```

### Organization role group attachment

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_role_group_attachment.html.markdown)

#### vultr_organization_role_group_attachment

Provides a Vultr organization role group attachment resource. This can be used to attach an organization role resource to a group resource on your Vultr account.

#### Example Usage

Create a new organization role group attachment.

```hcl
resource "vultr_organization_role_group_attachment" "role-group-attachment" {
  role_id = "bf8587f2-72e6-43e5-9ebc-dd6267eb7f4c"  
  group_id = "2b72adbd-3f25-4ec8-b067-307a8fa4d8fa"
}
```

#### Argument Reference

`role_id` - (Required) The ID of the role.

#### Attributes Reference

`id` - The ID of the role group attachment (a composite of the role_id and group_id).

`role_id` - The ID of the role.

### Organization role policy attachment

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_role_policy_attachment.html.markdown)

#### vultr_organization_role_policy_attachment

Provides a Vultr organization role policy attachment resource. This can be used to attach an organization role resource to a policy resource on your Vultr account.

#### Example Usage

Create a new organization role policy attachment.

```hcl
resource "vultr_organization_role_policy_attachment" "role-policy-attachment" {
  role_id = "02883b84-9237-4abe-9572-db0cea335508"  
  policy_id = "1de3d445-c439-40e1-826e-12a445571d20"
}
```

#### Attributes Reference

`id` - The ID of the role policy attachment (a composite of the role_id and policy_id).

`policy_id` - The ID of the policy.

## Organization role session / Reverse ipv6

### Organization role session

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_role_session.html.markdown)

#### vultr_organization_role_session

Provides a Vultr organization role session resource. This can be used to create, read, update and delete an organization role session resource on your Vultr account.

#### Example Usage

Create a new organization role session.

```hcl
resource "vultr_organization_role_session" "sss" {
  user = "4f86871e-fa75-4fb8-8960-fe4bac4e498c"
  role = "2c536798-6472-4907-b901-8b0c50c9789f"
  session_name = "my-terraform-session"
  duration = 2300
  ip_address = "10.0.0.1"
}
```

#### Argument Reference

`user` - (Required) A UUID of a user.

`role` - (Required) A UUID of a role.

`session_name` - (Required) A name for the session.

`duration` - (Required) The duration of the session.

`ip_address` - (Required) An IP for the session.

#### Attributes Reference

`id` - The ID of the session.

`token` - The token for the session.

`user` - The UUID of the session user.

`role` - The UUID of the session role.

`session_name` - The name of the session.

`duration` - The duration of the session.

`ip_address` - An IP for the session.

`conditions_met` - A list of conditions met for the session.

`remaining_duration` - The remaining duration of the session.

`auth_method` - The auth method of the session.

`source_ip` - The source IP of the session.

`date_assumed` - The date that the session was assumed.

`date_expires` - The date that the session expires.

#### Import

Organization role sessions can be imported using the `ID`, e.g.

```
terraform import vultr_organization_role_session.my_session 9423eca6-0ecc-442b-a63c-d088722d6322
```

### Organization role trust

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/organization_role_trust.html.markdown)

#### vultr_organization_role_trust

Provides a Vultr organization role trust resource. This can be used to create, read, update and delete an organization role trust resource on your Vultr account.

#### Example Usage

Create a new organization role trust.

```hcl
resource "vultr_organization_role_trust" "rot" {
  role_id = "de2e3d3b-c86f-402e-932f-368fe21c29df"
  user_id = "3b37fef9-3fb7-4803-94f6-ceace63b1b90"
  type = "TemporaryAssumption"
  hour_start = 9
  hour_end = 17
  ip_range = ["10.0.0.0/8", "192.168.0.1/16"]
  date_expires = "2025-12-31T05:00:00+00:00"
}
```

#### Argument Reference

`role_id` - (Required) A UUID of a role.

`user_id` - (Optional) A UUID of a user.

`type` - (Required) The type of role trust.

`hour_start` - (Required) The hour that the role trust begins.

`hour_end` - (Required) The hour that the role trust ends.

`ip_range` - (Required) A list of IP ranges allowed for the role trust.

`date_expires` - (Required) ISO 8601 date time stamp indicating when to expire the role trust.

#### Attributes Reference

`id` - The ID of the role trust.

`role_id` - A UUID of a role.

`user_id` - A UUID of a user.

`type` - The type of role trust.

`hour_start` - The hour that the role trust begins.

`hour_end` - The hour that the role trust ends.

`ip_range` - A list of IP ranges allowed for the role trust.

`date_expires` - The date the role trust expires.

`date_created` - The date the role trust was created.

### Reserved IP · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/reserved_ip.html.markdown)

#### vultr_reserved_ip

Provides a Vultr reserved IP resource. This can be used to create, read, modify, and delete reserved IP addresses on your Vultr account.

#### Example Usage

Create a new reserved IP:

```hcl
resource "vultr_reserved_ip" "my_reserved_ip" {
	label = "my-reserved-ip"
	region = "sea"
	ip_type = "v4"
}
```

Attach a reserved IP to a instance:

```hcl
resource "vultr_reserved_ip" "my_reserved_ip" {
	label = "my-reserved-ip"
	region = "sea"
	ip_type = "v4"
	instance_id = "b9cc6fad-70b1-40ee-ab6a-4d622858962f"
}
```

#### Argument Reference

`ip_type` - (Required) The type of reserved IP that you want. Either "v4" or "v6".

`label` - (Optional) The label you want to give your reserved IP.

#### Attributes Reference

`id` - ID of the reserved IP.

`ip_type` - The reserved IP's type.

`label` - The reserved IP's label.

`subnet` - The reserved IP's subnet.

`subnet_size` - The reserved IP's subnet size.

#### Import

Reserved IPs can be imported using the reserved IP `ID`, e.g.

```
terraform import vultr_reserved_ip.my_reserved_ip b9cc6fad-70b1-40ee-ab6a-4d622858962f
```

### Reverse ipv4 · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/reverse_ipv4.html.markdown)

#### vultr_reverse_ipv4

Provides a Vultr Reverse IPv4 resource. This can be used to create, read, and modify reverse DNS records for IPv4 addresses. Upon success, DNS changes may take 6-12 hours to become active.

#### Example Usage

Create a new reverse DNS record for an IPv4 address:

```hcl
resource "vultr_instance" "my_instance" {
	plan = "vc2-1c-2gb"
	region = "ewr"
	os_id = 477
	enable_ipv6 = true
}

resource "vultr_reverse_ipv4" "my_reverse_ipv4" {
	instance_id = "${vultr_instance.my_instance.id}"
	ip = "${vultr_instance.my_instance.main_ip}"
	reverse = "host.example.com"
}
```

#### Argument Reference

`ip` - (Required) The IPv4 address used in the reverse DNS record.

`reverse` - (Required) The hostname used in the IPv4 reverse DNS record.

### Reverse ipv6 · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/reverse_ipv6.html.markdown)

#### vultr_reverse_ipv6

Provides a Vultr Reverse IPv6 resource. This can be used to create, read, modify, and delete reverse DNS records for IPv6 addresses. Upon success, DNS changes may take 6-12 hours to become active.

#### Example Usage

Create a new reverse DNS record for an IPv6 address:

```hcl
resource "vultr_instance" "my_server" {
	plan = "vc2-1c-1gb"
	region = "ewr"
	os_id = 167
	enable_ipv6 = true
}

resource "vultr_reverse_ipv6" "my_reverse_ipv6" {
	instance_id = "${vultr_instance.my_server.id}"
	ip = "${vultr_instance.my_server.v6_main_ip}"
	reverse = "host.example.com"
}
```

#### Argument Reference

`ip` - (Required) The IPv6 address used in the reverse DNS record. Valid IPv6 address, stored as fully-expanded format.

`reverse` - (Required) The hostname used in the IPv6 reverse DNS record.

#### Attributes Reference

`id` - The ID is the IPv6 address in full-expanded format.

`ip` - The IPv6 address in fully-expanded format used in the reverse DNS record.

## Snapshot · Docs / User

### Snapshot · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/snapshot.html.markdown)

#### vultr_snapshot

Provides a Vultr Snapshot resource. This can be used to create, read, modify, and delete Snapshot.

#### Example Usage

Create a new Snapshot

```hcl
resource "vultr_instance" "my_instance" {
    label = "my_instance"
    region = "ewr"
    plan = 201
    os_id = 167
}
resource "vultr_snapshot" "my_snapshot" {
    instance_id       = "${vultr_instance.my_instance.id}"
    description  = "my instances snapshot"
}
```

#### Argument Reference

`instance_id` - (Required) ID of a given instance that you want to create a snapshot from.

`description` - (Optional) The description for the given snapshot.

Snapshots often exceed the default timeout built in to all create requests in the provider. In order to customize that, you may specify a custome value in a `timeouts` block of the resource definition

`timeouts` - (Optional) The create timeout value can be manually set

```hcl
resource "vultr_snapshot" "sn" {
  instance_id = resource.vultr_instance.test-inst.id
  description = "terraform timeout test"

  timeouts {
    create = "60m"
  }
}
```

#### Attributes Reference

`instance_id` - The ID of the instance that the snapshot was created from.

`description` - The description for the given snapshot.

`date_created` - The date the snapshot was created.

`status` - The status for the given snapshot.

`os_id` - The os id which the snapshot is associated with.

`app_id` - The app id which the snapshot is associated with.

#### Import

Snapshots can be imported using the Snapshot `ID`, e.g.

```
terraform import vultr_snapshot_url.my_snapshot 283941e8-0783-410e-9540-71c86b833992
```

### Snapshot from URL

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/snapshot_from_url.html.markdown)

#### vultr_snapshot_from_url

Provides a Vultr Snapshots from URL resource. This can be used to create, read, modify, and delete Snapshots from URL.

#### Example Usage

Create a new Snapshots from URL

```hcl
resource "vultr_snapshot_from_url" "my_snapshot" {
	url = "http://dl-cdn.alpinelinux.org/alpine/v3.9/releases/x86_64/alpine-virt-3.9.1-x86_64.iso"
	use_uefi = true
}
```

#### Argument Reference

`url` - (Required) URL of the given resource you want to create a snapshot from.

`use_uefi` - (Optional) Whether or not to use UEFI when creating the snapshot.

#### Attributes Reference

`url` - The url from where the raw image was used to create the snapshot.

#### Import

Snapshots from Url can be imported using the Snapshot `ID`, e.g.

```
terraform import vultr_snapshot_from_url.my_snapshot e60dc0a2-9313-4bab-bffc-57ffe33d99f6
```

### SSH key · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/ssh_key.html.markdown)

#### vultr_ssh_key

Provides a Vultr SSH key resource. This can be used to create, read, modify, and delete SSH keys.

#### Argument Reference

`name` - (Required) The name/label of the SSH key.

`ssh_key` - (Required) The public SSH key.

#### Attributes Reference

`name` - The name/label of the SSH key.

#### Import

SSH keys can be imported using the SSH key `ID`, e.g.

```
terraform import vultr_ssh_key.my_key 6b0876a7-f709-41ba-aed8-abed9d38ae45
```

### Startup script · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/startup_script.html.markdown)

#### vultr_startup_script

Provides a Vultr Startup Script resource. This can be used to create, read, modify, and delete Startup Scripts.

#### Example Usage

Create a new Startup Script

```hcl
resource "vultr_startup_script" "my_script" {
    name = "echo_path"
    script = "ZWNobyAkUEFUSAo="
}
```

#### Argument Reference

`name` - (Required) Name of the given script.

`script` - (Required) Contents of the startup script base64 encoded.

`type` - (Optional) Type of startup script. Possible values are boot or pxe - default is boot.

#### Attributes Reference

`id` - ID of the script.

`name` - Name of the given script.

`date_created` - Date the script was created.

`date_modified` - Date the script was last modified.

`type` - The type of startup script this is.

#### Import

Startup Scripts can be imported using the Startup Scripts `ID`, e.g.

```
terraform import vultr_startup_script.my_script ff8f36a8-eb86-4b8d-8667-b9d5459b6390
```

### User · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/user.html.markdown)

#### vultr_user

Provides a Vultr User resource. This can be used to create, read, modify, and delete Users.

#### Example Usage

Create a new User without any ACLs

Create a new User with all ACLs

#### Argument Reference

`name` - (Required) Name for this user.

`email` - (Required) Email for this user.

`password` - (Required) Password for this user.

`api_enabled` - (Optional) Whether API is enabled for the user. Default behavior is set to enabled.

`acl` - (Optional) The access control list for the user.

`groups` - (Optional) A list of UUIDs of groups which should be attached to this user.

`roles` - (Optional) A list of UUIDs of roles which should be attached to this user.

`service_user` - (Optional) Whether the user is a service user.

#### Attributes Reference

`id` - ID associated with the user.

`name` - Name for this user.

`email` - Email for this user.

#### Import

Users can be imported using the User `ID`, e.g.

```
terraform import vultr_user.myuser 1345fef0-8ed3-4a66-bd8c-822a7b7bd05a
```

## Virtual file system storage · Docs / Vpn endpoint

### Virtual file system storage · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/virtual_file_system_storage.html.markdown)

#### vultr_virtual_file_system_storage

Provides a Vultr virtual file system storage resource. This can be used to create, read, modify and delete a virtual file system storage.

#### Example Usage

Define a virtual file system storage resource:

```hcl
resource "vultr_virtual_file_system_storage" "my_vfs_storage" {
  label = "vultr-vfs-storage"
  size_gb = 10
  region = "ewr"
  tags = ["terraform", "important"]
}
```

#### Argument Reference

Updating `tags` will cause a `force new`.

`size_gb` - (Required) The size of the given virtual file system storage subscription.

`region` - (Required) The region in which this virtual file system storage will reside.

`label` - (Required) The label to give to the virtual file system storage subscription.

`tags` - (Optional) A list of tags to be used on the virtual file system storage subscription.

`attached_instances` - (Optional) A list of UUIDs to attach to the virtual file system storage subscription.

`disk_type` - (Optional) The underlying disk type to use for the virtual file system storage. Default is `nvme`.

#### Import

Virtual file system storage can be imported using the `ID`, e.g.

```
terraform import vultr_virtual_file_system_storage.my_vfs_storage 79210a84-bc58-494f-8dd1-953685654f7f
```

### VPC · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/vpc.html.markdown)

#### vultr_vpc

Provides a Vultr VPC resource. This can be used to create, read, and delete VPCs on your Vultr account.

#### Example Usage

Create a new VPC with an automatically generated CIDR block:

```hcl
resource "vultr_vpc" "my_vpc" {
	description = "my vpc"
	region = "ewr"
}
```

Create a new VPC with a specified CIDR block:

```hcl
resource "vultr_vpc" "my_vpc" {
	description = "my private vpc"
	region = "ewr"
	v4_subnet  = "10.0.0.0"
	v4_subnet_mask = 24
}
```

#### Argument Reference

`description` - (Optional) The description you want to give your VPC.

`v4_subnet` - (Optional) The IPv4 subnet to be used when attaching instances to this VPC.

`v4_subnet_mask` - The number of bits for the netmask in CIDR notation. Example: 32

#### Attributes Reference

`id` - ID of the VPC.

`description` - The description of the VPC.

`v4_subnet` - The IPv4 subnet used when attaching instances to this VPC.

`date_created` - The date that the VPC was added to your Vultr account.

#### Import

VPCs can be imported using the VPC `ID`, e.g.

```
terraform import vultr_vpc.my_vpc 0e04f918-575e-41cb-86f6-d729b354a5a1
```

### Vpn · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/vpn.html.markdown)

#### vultr_vpn

Provides a Vultr VPN resource. This can be used to manage a VPN on your Vultr account.

#### Example Usage

A VPC with a NAT gateway is required for this resource. So to create a new VPN:

```hcl
resource "vultr_vpc" "my-vpc" {
  region      = "ewr"
  description = "my-vpc"
}

resource "vultr_nat_gateway" "my-nat" {
  vpc_id = resource.vultr_vpc.my-vpc.id
  label = "my-nat-gw"
}

resource "vultr_vpn" "my-vpn" {
  vpc_id = resource.vultr_vpc.my-vpc.id
  nat_gateway_id = resource.vultr_nat_gateway.my-nat.id
  label = "my-vpn"
  protocol = "openvpn"
  subnet = "10.2.0.0"
  subnet_prefix = 16
}
```

#### Argument Reference

`vpc_id` - (Required) The ID of an existing VPC with a NAT gateway attached to it.

`nat_gateway_id` - (Required) The ID of the NAT gateway.

`protocol` - (Required) The protocol used to initialize the VPN. Must be one of: `wireguard`; `openvpn`; `ipsec`.

`subnet` - (Optional) The IPv4 subnet to be used when creating the VPN.

`subnet_prefix` - (Optional) The number of bits for the subnet mask. Example: 24

#### Import

VPNs can be imported using the VPN `ID`, e.g.

```
terraform import vultr_vpn.my_vpn 00e5401d-8673-46a7-86bf-c7fb5fa3b96b
```

### Vpn endpoint · Docs

[Source · vultr/terraform-provider-vultr](https://github.com/vultr/terraform-provider-vultr/blob/master/website/docs/r/vpn_endpoint.html.markdown)

#### vultr_vpn_endpoint

Provides a Vultr VPN endpoint resource. This can be used to manage endpoints on a VPN.

#### Argument Reference

`label` - (Required) The label of the endpoint.

`pre_shared_key` - (Optional) A 32 byte, base64 encoded key.

`ip_address` - (Required, if using an `ipsec` VPN) The IP address of the endpoint.

#### Import

VPN endpoints rely on a VPN ID as well as their own ID. To import we look up the endpoint via a composite key formatted like `_` (the two IDs separated by an underscore). The import will look like:

```
terraform import vultr_vpn_endpoint.my_endpoint e97bdee9-2781-4f31-be03-60fc75f399ae_f3a3bfcc-1ce4-400c-b61c-3ae1dfd0a570
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- vultr/terraform-provider-vultr contributors — MPL 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
