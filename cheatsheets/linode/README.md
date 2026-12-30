# Akamai Linode Cheat Sheet

Export Linode inventory with linode-cli and flag machines outside the running state.

## Akamai Linode commands

Use the official linode-cli with a restricted Akamai Cloud account. Numeric examples use 123 for an instance and 456 for a volume. Verify IDs first. A shutdown preserves the allocation and its billing. Treat account and networking output as private.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://github.com/linode/linode-cli) · 32 commands

### Profile and catalog

**Check** · Check the CLI version before comparing generated API operations.

```bash
linode-cli --version
```

**Change** · Set up authentication and default deployment preferences interactively.

```bash
linode-cli configure
```

**Check** · Confirm the current username without printing an API token.

```bash
linode-cli profile view
```

**Check** · Compare region identifiers and capabilities.

```bash
linode-cli regions list
```

**Check** · Read plan IDs and resource limits for provisioning.

```bash
linode-cli linodes types
```

**Check** · Discover image identifiers visible to this account.

```bash
linode-cli images list
```

**Check** · Correlate recent changes with their event status and timestamp.

```bash
linode-cli account events-list
```

**Check** · Look for maintenance notices affecting the deployment window.

```bash
linode-cli account notifications-list
```

### Instances and recovery

**Check** · Find a server ID by its label and verify the region.

```bash
linode-cli linodes list
```

**Check** · Export machine-readable inventory for a local report.

```bash
linode-cli linodes list --json
```

**Check** · Limit table columns when comparing many instances.

```bash
linode-cli linodes list --format id,label,status,region
```

**Check** · Inspect the plan and current operational state.

```bash
linode-cli linodes view 123
```

**Check** · Identify boot configuration IDs before restarting.

```bash
linode-cli linodes configs-list 123
```

**Check** · Map disk labels and sizes to the boot configuration.

```bash
linode-cli linodes disks-list 123
```

**Check** · Determine which separate block volumes are attached.

```bash
linode-cli linodes volumes 123
```

**Check** · Inspect assigned addresses before editing DNS.

```bash
linode-cli linodes ips-list 123
```

**Check** · Retrieve recent usage samples for performance analysis.

```bash
linode-cli linodes stats 123
```

**Check** · Review available recovery points for a backup-enabled instance.

```bash
linode-cli linodes backups-list 123
```

**Change** · Request an orderly stop. Wait for offline status before maintenance.

```bash
linode-cli linodes shutdown 123
```

**Change** · Start an offline instance using its configured boot profile.

```bash
linode-cli linodes boot 123
```

**Change** · Restart a drained instance and monitor account events.

```bash
linode-cli linodes reboot 123
```

**Remove** · Remove a disposable instance after verifying independent backups and associated disks.

```bash
linode-cli linodes delete 123
```

### Storage and DNS

**Check** · Review existing volume IDs, regions and attachments.

```bash
linode-cli volumes list
```

**Check** · Confirm that the selected volume is in the same region as the target.

```bash
linode-cli volumes view 456
```

**Change** · Allocate a billable 20 GB volume and record the returned ID.

```bash
linode-cli volumes create --label lab-data --size 20 --region us-east
```

**Change** · Attach a compatible volume. Inspect the device before mounting and never format existing data.

```bash
linode-cli volumes attach 456 --linode_id 123
```

**Change** · Detach only after stopping writes and unmounting the filesystem.

```bash
linode-cli volumes detach 456
```

**Check** · Locate the zone ID for DNS inspection.

```bash
linode-cli domains list
```

**Check** · Review record names, targets and TTLs for zone 789.

```bash
linode-cli domains records-list 789
```

**Check** · Check managed firewall labels before investigating blocked traffic.

```bash
linode-cli firewalls list
```

**Check** · Inventory managed load balancers and locations.

```bash
linode-cli nodebalancers list
```

**Check** · Find Kubernetes clusters and their current versions.

```bash
linode-cli lke clusters-list
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Region` | Deployment site |
| `Type` | Compute plan |
| `StackScript` | Provisioning script |
| `status` | State field used in this report |

## Before you start

Use Python 3 locally. For the optional live report configure linode-cli for a test project with read access. Keep exported inventory private.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
[
  {
    "label": "api",
    "status": "running"
  },
  {
    "label": "worker",
    "status": "offline"
  }
]
```

### `review.py`

```python
import json, sys
with open(sys.argv[1]) as f:
    rows = json.load(f)
if isinstance(rows, dict):
    rows = rows["instances"]
for row in rows:
    if row.get("status") != "running":
        print(row["label"], row.get("status", "unknown"))
print("Rows checked:", len(rows))
```

## Test the state filter

```bash
python3 review.py sample.json
```

Expect `worker offline` followed by a count of two. Edit the sample to give both machines the expected state and rerun. Only the count should remain.

## Compare the live inventory

```bash
linode-cli regions list
linode-cli linodes list --json > inventory.json
python3 review.py inventory.json
linode-cli linodes list --text --format id,label,region,status
```

The second listing is a tabular export. Use the numeric ID when joining rows to another report because display labels can change.

## Troubleshooting

**Empty report** — Verify the selected project and credentials. Check the returned row count before treating a blank exception list as success.

**Unexpected fields** — Inspect a single record with `python3 -m json.tool inventory.json`. The field names are case-sensitive. Check pagination before using the report as a fleet total.

## Further reading

[Akamai Linode documentation](https://techdocs.akamai.com/cloud-computing/docs/linode-instances-commands)


## Practice lab

### A NodeBalancer drops one backend

Compare backend labels, port numbers and health settings against the current instance list. Check application response time under a small repeatable workload. Separate a failing check from a deliberate drain and verify that remaining machines can accept the expected traffic.

## Pulumi Python resources for Akamai Linode

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Instance · Volume · Node balancer

### Instance

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/instance.py`

**`InstanceArgs`**

`region` — This is the location where the Linode is deployed. Examples are `"us-east"`, `"us-west"`, `"ap-south"`, etc. See all regions here. *Changing `region` will trigger a migration of this Linode. Migration operations are typically long-running operations, so the update timeout should be adjusted accordingly.*.

`authorized_keys` — A list of SSH public keys to deploy for the root user on the newly created Linode. When `image` is provided, at least one of `root_pass`, `authorized_keys`, or `authorized_users` must be specified.

`authorized_users` — A list of Linode usernames. If the usernames have associated SSH keys, the keys will be appended to the `root` user's `/.ssh/authorized_keys` file automatically. When `image` is provided, at least one of `root_pass`, `authorized_keys`, or `authorized_users` must be specified.

`backups_enabled` — If this field is set to true, the created Linode will automatically be enrolled in the Linode Backup service. This will incur an additional charge. The cost for the Backup service is dependent on the Type of Linode deployed.

`boot_config_label` — The Label of the Instance Config that should be used to boot the Linode instance.

`boot_size` — The size of the boot disk in MB for the newly-created Linode. Must be at least 8192 MB. The combined boot_size and swap_size must not exceed the total disk size provided by the instance's plan.

`booted` — If true, then the instance is kept or converted into in a running state. If false, the instance will be shutdown. If unspecified, the Linode's power status will not be managed by the Provider.

`configs` — Configuration profiles define the VM settings and boot behavior of the Linode Instance.

`disk_encryption` — The disk encryption policy for this instance. (`enabled`, `disabled`; default `enabled` in supported regions)

`firewall_id` — The ID of the Firewall to attach to the instance upon creation. *Changing `firewall_id` forces the creation of a new Linode Instance.*

`image` — An Image ID to deploy the Disk from. Official Linode Images start with linode/, while your Images start with private/. See /images

`interface_generation` — Specifies the interface type for the Linode. If set to `linode`, Linode interfaces must be created using a separate resource before this Linode can be booted. (`linode`, `legacy_config`; default is determined by the account `interfaces_for_new_linodes` setting)

`interfaces` — An array of Network Interfaces for this Linode to be created with. If an explicit config or disk is defined, interfaces must be declared in the config block.

`ipv4s` — A set of reserved IPv4 addresses to assign to this Linode on creation.

`kernel` — The kernel to deploy with when creating a Linode. Example values are `linode/latest-64bit`, `linode/grub2`, etc. See all kernels here.

`label` — The Linode's label is for display purposes only. If no label is provided for a Linode, a default will be assigned.

`linode_interfaces` — An array of new-generation Linode Interfaces to attach to this Linode at creation. Supports `public`, `vlan`, `vpc`, and `rdma_vpc` interface types. At most one of `public`, `vlan`, `vpc`, or `rdma_vpc` can be specified per interface entry.NOTE: This option may require `interface_generation = "linode"` or depends on your account settings.

`maintenance_policy` — The maintenance policy of this Linode instance. Examples are `"linode/migrate"` and `"linode/power_off_on"`. Defaults to the default maintenance policy of the account.

`migration_type` — The type of migration to use when updating the type or region of a Linode. (`cold`, `warm`; default `cold`)

`network_helper` — Enables the Network Helper feature. The default value is determined by the network_helper setting in the account settings.

`placement_group_externally_managed` — If true, changes to the Linode's assigned Placement Group will be ignored. This is necessary when using this resource in conjunction with the PlacementGroupAssignment resource.

`private_ip` — If true, the created Linode will have private networking enabled, allowing use of the 192.168.128.0/17 network within the Linode's region. It can be enabled on an existing Linode but it can't be disabled.

`resize_disk` — If true, changes in Linode type will attempt to upsize or downsize implicitly created disks. This must be false if explicit disks are defined. *This is an irreversible action as Linode disks cannot be automatically downsized.*

`root_pass` — The password that will be initially assigned to the 'root' user account. When `image` is provided, at least one of `root_pass`, `authorized_keys`, or `authorized_users` must be specified.

`shared_ipv4s` — A set of IPv4 addresses to be shared with the Instance. These IP addresses can be both private and public, but must be in the same region as the instance.

`stackscript_data` — An object containing responses to any User Defined Fields present in the StackScript being deployed to this Linode. Only accepted if 'stackscript_id' is given. The required values depend on the StackScript being deployed. Only valid with the top-level image attribute (implicit disks), not with explicit disks; set this on the disk instead.

`stackscript_id` — The StackScript to deploy to the newly created Linode. If provided, 'image' must also be provided, and must be an Image that is compatible with this StackScript. Only valid with the top-level image attribute (implicit disks), not with explicit disks; set this on the disk instead.

`swap_size` — When deploying from an Image, this field is optional with a Linode API default of 512mb, otherwise it is ignored. This is used to set the swap disk size for the newly-created Linode.

`tags` — A list of tags applied to this object. Tags are case-insensitive and are for organizational purposes only.

`type` — The Linode type defines the pricing, CPU, disk, and RAM specs of the instance. Examples are `"g6-nanode-1"`, `"g6-standard-2"`, `"g6-highmem-16"`, `"g6-dedicated-16"`, etc. See all types here.

`watchdog_enabled` — The watchdog, named Lassie, is a Shutdown Watchdog that monitors your Linode and will reboot it if it powers off unexpectedly. It works by issuing a boot job when your Linode powers off without a shutdown job being responsible. To prevent a loop, Lassie will give up if there have been more than 5 boot jobs issued within 15 minutes.

**`Instance`**

Provides a Linode Instance resource. This can be used to create, modify, and delete Linodes.

When deploying from an image, you can use `authorized_keys` or `authorized_users` instead of `root_pass`. At least one of the three must be provided.

You can add a VPC or VLAN interface directly to a Linode instance resource.

Using explicit Instance Configs and Disks it is possible to create a more elaborate Linode instance. This can be used to provision multiple disks and volumes during Instance creation.

Linodes Instances can be imported using the Linode `id`, e.g.

When importing an instance, all `disk` and `config` values must be represented.

Imported disks must include their `label` value. Any disk that is not precisely represented may be removed resulting in data loss.

Imported configs should include all `devices`, and must include `label`, `kernel`, and the `root_device`. The instance must include a `boot_config_label` referring to the correct configuration profile.

`resource_name` — The name of the resource.

`opts` — Options for the resource.

`args` — The arguments to use to populate this resource's properties.

### Volume

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/volume.py`

**`VolumeArgs`**

`label` — The label of the Linode Volume

`encryption` — Whether Block Storage Disk Encryption is enabled or disabled on this Volume.

`linode_id` — The ID of a Linode Instance where the Volume should be attached.

`region` — The region where this volume will be deployed. Examples are `"us-east"`, `"us-west"`, `"ap-south"`, etc. See all regions here. This field is optional for cloned volumes. *Changing `region` forces the creation of a new Linode Volume.*.

`size` — Size of the Volume in GB.

`source_volume_id` — The ID of a Linode Volume to clone. NOTE: Cloned volumes must be in the same region as the source volume.

**`Volume`**

Provides a Linode Volume resource. This can be used to create, modify, and delete Linodes Block Storage Volumes. Block Storage Volumes are removable storage disks that persist outside the life-cycle of Linode Instances. These volumes can be attached to and detached from Linode instances throughout a region.

Volumes can also be attached using the Linode Instance config device map.

Volumes may also be cloned from existing volumes.

Linodes Volumes can be imported using the Linode Volume `id`, e.g.

### Node balancer

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/node_balancer.py`

**`NodeBalancerArgs`**

`backend_connectivity` — Backend communication mode: `legacy` (private IPv4), `ipv6`, or `vpc`. Requires `api_version = "v4beta"` and may not be available to all users. Changing this value replaces the NodeBalancer. When omitted, the API chooses the mode; it may report `undefined` if no mode, nodes, or VPCs were specified. `undefined` is read-only and cannot be configured.

`client_conn_throttle` — Throttle connections per second (0-20). Set to 0 (default) to disable throttling.

`client_udp_sess_throttle` — Throttle UDP sessions per second (0-20). Set to 0 (default) to disable throttling.

`firewall_id` — ID for the firewall you'd like to use with this NodeBalancer.

`ipv4` — The Public IPv4 address to assign to this NodeBalancer. When provided, the address must be a reserved IPv4 address that is unassigned and owned by the account. *Changing `ipv4` forces the creation of a new Linode NodeBalancer.*

`label` — The label of the Linode NodeBalancer

`region` — The region where this NodeBalancer will be deployed. Examples are `"us-east"`, `"us-west"`, `"ap-south"`, etc. See all regions here. *Changing `region` forces the creation of a new Linode NodeBalancer.*.

`type` — NodeBalancer plan type: `common` (the API default), `premium`, or `enterprise`. Availability depends on the account and region. Changing this value replaces the NodeBalancer.

`vpcs` — A list of VPCs to be assigned to this NodeBalancer.

**`NodeBalancer`**

Provides a Linode NodeBalancer resource. This can be used to create, modify, and delete Linodes NodeBalancers in Linode's managed load balancer service.

Linodes NodeBalancers can be imported using the Linode NodeBalancer `id`, e.g.

## Node balancer config · Node balancer node · Lke cluster

### Node balancer config

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/node_balancer_config.py`

**`NodeBalancerConfigArgs`**

`nodebalancer_id` — The ID of the NodeBalancer to access.

`algorithm` — What algorithm this NodeBalancer should use for routing traffic to backends. (`roundrobin`, `leastconn`, `source`)

`check` — The type of check to perform against backends to ensure they are serving requests. This is used to determine if backends are up or down. If none no check is performed. connection requires only a connection to the backend to succeed. http and http_body rely on the backend serving HTTP, and that the response returned matches what is expected. (`none`, `connection`, `http`, `http_body`)

`check_attempts` — How many times to attempt a check before considering a backend to be down. (1-30)

`check_body` — This value must be present in the response body of the check in order for it to pass. If this value is not present in the response body of a check request, the backend is considered to be down

`check_interval` — How often, in seconds, to check that backends are up and serving requests.

`check_passive` — If true, any response from this backend with a 5xx status code will be enough for it to be considered unhealthy and taken out of rotation.

`check_path` — The URL path to check on each backend. If the backend does not respond to this request it is considered to be down.

`check_timeout` — How long, in seconds, to wait for a check attempt before considering it failed. (1-30)

`cipher_suite` — What ciphers to use for SSL connections served by this NodeBalancer. `legacy` is considered insecure and should only be used if necessary.

`port` — The TCP port this Config is for. These values must be unique across configs on a single NodeBalancer (you can't have two configs for port 80, for example). While some ports imply some protocols, no enforcement is done and you may configure your NodeBalancer however is useful to you. For example, while port 443 is generally used for HTTPS, you do not need SSL configured to have a NodeBalancer listening on port 443. (Defaults to 80)

`protocol` — The protocol this port is configured to serve. If this is set to https you must include an ssl_cert and an ssl_key. (`http`, `https`, `tcp`) (Defaults to `http`)

`proxy_protocol` — The version of ProxyProtocol to use for the underlying NodeBalancer. This requires protocol to be `tcp`. (`none`, `v1`, `v2`) (Defaults to `none`)

ssl_cert · The certificate this port is serving. This is not returned. If set, this field will come back as . Please use the ssl_commonname and ssl_fingerprint to identify the certificate.

ssl_key · The private key corresponding to this port's certificate. This is not returned. If set, this field will come back as . Please use the ssl_commonname and ssl_fingerprint to identify the certificate.

`stickiness` — Controls how session stickiness is handled on this port. (`none`, `table`, `http_cookie`)

`udp_check_port` — Specifies the port on the backend node used for active health checks, which may differ from the port serving traffic. Defaults to 80.

**`NodeBalancerConfig`**

Provides a Linode NodeBalancer Config resource. This can be used to create, modify, and delete Linodes NodeBalancer Configs.

NodeBalancer Configs can be imported using the NodeBalancer `nodebalancer_id` followed by the NodeBalancer Config `id` separated by a comma, e.g.

### Node balancer node

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/node_balancer_node.py`

**`NodeBalancerNodeArgs`**

`address` — The backend IP address and port (`IPv4:PORT` or `[IPv6]:PORT`). IPv4 backends use private IP addresses. IPv6 backends require `backend_connectivity = "ipv6"` on the NodeBalancer.

`config_id` — The ID of the NodeBalancerConfig to access.

`label` — The label of the Linode NodeBalancer Node. This is for display purposes only.

`mode` — The mode this NodeBalancer should use when sending traffic to this backend. If set to `accept` this backend is accepting traffic. If set to `reject` this backend will not receive traffic. If set to `drain` this backend will not receive new traffic, but connections already pinned to it will continue to be routed to it. (`accept`, `reject`, `drain`, `backup`)

`subnet_id` — The ID of the related VPC subnet. This is only set for VPC nodes. NOTE: VPC-attached NodeBalancers may not currently be available to all users and may require the `api_version` provider argument must be set to `v4beta`.

`weight` — Used when picking a backend to serve a request and is not pinned to a single backend yet. Nodes with a higher weight will receive more traffic. (1-255).

**`NodeBalancerNode`**

Provides a Linode NodeBalancer Node resource. This can be used to create, modify, and delete Linodes NodeBalancer Nodes.

NodeBalancer Nodes can be imported using the NodeBalancer `nodebalancer_id` followed by the NodeBalancer Config `config_id` followed by the NodeBalancer Node `id`, separated by a comma, e.g.

### Lke cluster

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/lke_cluster.py`

**`LkeClusterArgs`**

`k8s_version` — The desired Kubernetes version for this Kubernetes cluster in the format of `major.minor` (e.g. `1.21`), and the latest supported patch version will be deployed.

`label` — This Kubernetes cluster's unique label.

`region` — This Kubernetes cluster's location.

`apl_enabled` — Enables the App Platform Layer

`control_plane` — Defines settings for the Kubernetes Control Plane.

`external_pool_tags` — A set of node pool tags to ignore when planning and applying this cluster. This prevents externally managed node pools from being deleted or unintentionally updated on subsequent applies. See Externally Managed Node Pools for more details.

`stack_type` — The networking stack type of the Kubernetes cluster.

`subnet_id` — The ID of the VPC subnet to use for the Kubernetes cluster. This subnet must be dual stack (IPv4 and IPv6 should both be enabled). NOTE: This field may not be available for all users and is only accepted and populated when api_version is set to `v4beta`.

`tags` — An array of tags applied to the Kubernetes cluster. Tags are case-insensitive and are for organizational purposes only.

`tier` — The desired Kubernetes tier. NOTE: This field may not be available to all users and is only accepted and populated when api_version is set to `v4beta`.

`vpc_id` — The ID of the VPC to use for the Kubernetes cluster. If `vpc_id` is set without `subnet_id`, the API allocates a workload subnet for the cluster from the `10.0.0.0/8` range of the VPC: a `/13` for the default `native` routing mode, or a `/19` when `networking[0].routing_mode` is `vxlan`. In this case the VPC's IPv4 ranges must include `10.0.0.0/8`, otherwise the cluster creation is rejected. A VPC created without custom `ipv4` ranges already includes `10.0.0.0/8`. This requirement does not apply when `subnet_id` is set.

**`LkeCluster`**

Manages an LKE cluster.

Due to limitations in the provider there are some minor caveats that may cause unexpected behavior when updating nested `pool` blocks in this resource. Primarily, the order of `pool` blocks is significant because the ID of each pool is resolved from the Terraform state.

By default, the `LkeCluster` resource will account for all node pools under the corresponding cluster, meaning any node pools created externally or managed by other resources will be removed on subsequent applies.

To signal the provider to ignore externally managed node pools, the `external_pool_tags` attribute can be defined with tags matching a tag on an externally managed node pool.

LKE Clusters can be imported using the `id`, e.g.

## Object storage bucket · Object storage object · Database mysql v2

### Object storage bucket

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/object_storage_bucket.py`

**`ObjectStorageBucketArgs`**

`label` — The label of the Linode Object Storage Bucket.

`region` — The region of the Linode Object Storage Bucket.

`access_key` — The access key to authenticate with. If not specified with the resource, its value can be * configured by `obj_access_key` in the provider configuration; * or, generated implicitly at apply-time if `obj_use_temp_keys` at provider-level is set.

`acl` — The Access Control Level of the bucket using a canned ACL string. See all ACL strings in the Linode API v4 documentation.

`cert` — The cert used by this Object Storage Bucket.

`cors_enabled` — If true, the bucket will have CORS enabled for all origins. Not supported by E2/E3 endpoints.

`endpoint_type` — The type of `s3_endpoint` available to the user in this region. See Endpoint types for more information.

`lifecycle_rules` — Lifecycle rules to be applied to the bucket.

`s3_endpoint` — The user's s3 endpoint URL, based on the `endpoint_type` and `region`.

`secret_key` — The secret key to authenticate with. If not specified with the resource, its value can be * configured by `obj_secret_key` in the provider configuration; * or, generated implicitly at apply-time if `obj_use_temp_keys` at provider-level is set.

`versioning` — Whether to enable versioning. Once you version-enable a bucket, it can never return to an unversioned state. You can, however, suspend versioning on that bucket. (Requires `access_key` and `secret_key`)

**`ObjectStorageBucket`**

Provides a Linode Object Storage Bucket resource. This can be used to create, modify, and delete Linodes Object Storage Buckets.

Creating an Object Storage Bucket with Lifecycle rules using provider-level object credentials

Linodes Object Storage Buckets can be imported using the resource `id` which is made of `region:label`, e.g.

### Object storage object

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/object_storage_object.py`

**`ObjectStorageObjectArgs`**

`key` — They name of the object once it is in the bucket.

`access_key` — The REQUIRED access key to authenticate with. If it's not specified with the resource, you must provide its value by * configuring the `obj_access_key` in the provider configuration; * or, opting-in generating it implicitly at apply-time using `obj_use_temp_keys` at provider-level.

`acl` — The canned ACL to apply. (`private`, `public-read`, `authenticated-read`, `public-read-write`, `custom`) (defaults to `private`).

`cache_control` — Specifies caching behavior along the request/reply chain Read w3c cache_control for further details.

`content` — Literal string value to use as the object content, which will be uploaded as UTF-8-encoded text.

`content_base64` — Base64-encoded data that will be decoded and uploaded as raw bytes for the object content. This allows safely uploading non-UTF8 binary data, but is recommended only for small content such as the result of the `gzipbase64` function with small text strings. For larger objects, use `source` to stream the content from a disk file.

`content_disposition` — Specifies presentational information for the object. Read w3c content_disposition for further information.

`content_encoding` — Specifies what content encodings have been applied to the object and thus what decoding mechanisms must be applied to obtain the media-type referenced by the Content-Type header field. Read w3c content encoding for further information.

`content_language` — The language the content is in e.g. en-US or en-GB.

`content_type` — A standard MIME type describing the format of the object data, e.g. application/octet-stream. All Valid MIME Types are valid for this input.

`endpoint` — Used with the s3 client to make bucket changes and will be computed automatically if left blank, override for testing/debug purposes.

`force_destroy` — Allow the object to be deleted regardless of any legal hold or object lock (defaults to `false`).

`metadata` — A map of keys/values to provision metadata.

`secret_key` — The REQUIRED secret key to authenticate with. If it's not specified with the resource, you must provide its value by * configuring the `obj_secret_key` in the provider configuration; * or, opting-in generating it implicitly at apply-time using `obj_use_temp_keys` at provider-level.

`source` — The path to a file that will be read and uploaded as raw bytes for the object content. The path must either be relative to the root module or absolute.

`website_redirect` — Specifies a target URL for website redirect.

**`ObjectStorageObject`**

Provides a Linode Object Storage Object resource. This can be used to create, modify, and delete Linodes Object Storage Objects for Buckets.

### Database mysql v2

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/database_mysql_v2.py`

**`DatabaseMysqlV2Args`**

`engine_id` — The Managed Database engine in engine/version format. (e.g. `mysql`)

`label` — A unique, user-defined string referring to the Managed Database.

`region` — The region to use for the Managed Database.

`type` — The Linode Instance type used for the nodes of the Managed Database.

`allow_lists` — A list of IP addresses that can access the Managed Database. Each item can be a single IP address or a range in CIDR format. Use `DatabaseAccessControls` to manage your allow list separately.

`cluster_size` — The number of Linode Instance nodes deployed to the Managed Database. (default `1`)

`engine_config_binlog_retention_period` — The minimum amount of time in seconds to keep binlog entries before deletion. This may be extended for services that require binlog entries for longer than the default, for example if using the MySQL Debezium Kafka connector.

`engine_config_mysql_connect_timeout` — The number of seconds that the mysqld server waits for a connect packet before responding with "Bad handshake".

`engine_config_mysql_default_time_zone` — Default server time zone as an offset from UTC (from -12:00 to +12:00), a time zone name, or `SYSTEM` to use the MySQL server default.

`engine_config_mysql_group_concat_max_len` — The maximum permitted result length in bytes for the `GROUP_CONCAT()` function.

`engine_config_mysql_information_schema_stats_expiry` — The time, in seconds, before cached statistics expire.

`engine_config_mysql_innodb_change_buffer_max_size` — Maximum size for the InnoDB change buffer, as a percentage of the total size of the buffer pool. Default is 25.

`engine_config_mysql_innodb_flush_neighbors` — Specifies whether flushing a page from the InnoDB buffer pool also flushes other dirty pages in the same extent (default is 1): 0 - dirty pages in the same extent are not flushed, 1 - flush contiguous dirty pages in the same extent, 2 - flush dirty pages in the same extent.

`engine_config_mysql_innodb_ft_min_token_size` — Minimum length of words that are stored in an InnoDB FULLTEXT index. Changing this parameter will lead to a restart of the MySQL service.

`engine_config_mysql_innodb_ft_server_stopword_table` — This option is used to specify your own InnoDB FULLTEXT index stopword list for all InnoDB tables. This field is nullable.

`engine_config_mysql_innodb_lock_wait_timeout` — The length of time in seconds an InnoDB transaction waits for a row lock before giving up. Default is 120.

`engine_config_mysql_innodb_log_buffer_size` — The size in bytes of the buffer that InnoDB uses to write to the log files on disk.

`engine_config_mysql_innodb_online_alter_log_max_size` — The upper limit in bytes on the size of the temporary log files used during online DDL operations for InnoDB tables.

`engine_config_mysql_innodb_read_io_threads` — The number of I/O threads for read operations in InnoDB. Default is 4. Changing this parameter will lead to a restart of the MySQL service.

`engine_config_mysql_innodb_rollback_on_timeout` — When enabled, a transaction timeout causes InnoDB to abort and roll back the entire transaction. Changing this parameter will lead to a restart of the MySQL service.

`engine_config_mysql_innodb_thread_concurrency` — Defines the maximum number of threads permitted inside of InnoDB. Default is 0 (infinite concurrency - no limit).

`engine_config_mysql_innodb_write_io_threads` — The number of I/O threads for write operations in InnoDB. Default is 4. Changing this parameter will lead to a restart of the MySQL service.

`engine_config_mysql_interactive_timeout` — The number of seconds the server waits for activity on an interactive connection before closing it.

`engine_config_mysql_internal_tmp_mem_storage_engine` — The storage engine for in-memory internal temporary tables.

`engine_config_mysql_max_allowed_packet` — Size of the largest message in bytes that can be received by the server. Default is 67108864 (64M).

`engine_config_mysql_max_heap_table_size` — Limits the size of internal in-memory tables. Also set tmp_table_size. Default is 16777216 (16M).

`engine_config_mysql_net_buffer_length` — Start sizes of connection buffer and result buffer. Default is 16384 (16K). Changing this parameter will lead to a restart of the MySQL service.

`engine_config_mysql_net_read_timeout` — The number of seconds to wait for more data from a connection before aborting the read.

`engine_config_mysql_net_write_timeout` — The number of seconds to wait for a block to be written to a connection before aborting the write.

`engine_config_mysql_sort_buffer_size` — Sort buffer size in bytes for ORDER BY optimization. Default is 262144 (256K).

`engine_config_mysql_sql_mode` — Global SQL mode. Set to empty to use MySQL server defaults. When creating a new service and not setting this field Aiven default SQL mode (strict, SQL standard compliant) will be assigned. (default `ANSI,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION,NO_ZERO_DATE,NO_ZERO_IN_DATE,STRICT_ALL_TABLES`)

`engine_config_mysql_sql_require_primary_key` — Require primary key to be defined for new tables or old tables modified with ALTER TABLE and fail if missing. It is recommended to always have primary keys because various functionality may break if any large table is missing them. (default `true`)

`engine_config_mysql_tmp_table_size` — Limits the size of internal in-memory tables. Also set max_heap_table_size. Default is 16777216 (16M).

`engine_config_mysql_wait_timeout` — The number of seconds the server waits for activity on a noninteractive connection before closing it.

`fork_restore_time` — The database timestamp from which it was restored.

`fork_source` — The ID of the database that was forked from.

`private_network` — Restricts access to this database using a virtual private cloud (VPC) that you've configured in the region where the database will live.

`suspended` — Whether this Managed Database should be suspended.

`updates` — Configuration settings for automated patch update maintenance for the Managed Database.

**`DatabaseMysqlV2`**

Provides a Linode MySQL Database resource. This can be used to create, modify, and delete Linode MySQL Databases.

Please keep in mind that Managed Databases can take up to half an hour to provision.

_NOTE:_ The name of the default database in the returned database cluster is `defaultdb`.

Linode MySQL Databases can be imported using the `id`, e.g.

## Domain · Domain record · Stack script

### Domain

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/domain.py`

**`DomainArgs`**

`domain` — The domain this Domain represents. These must be unique in our system; you cannot have two Domains representing the same domain.

`type` — If this Domain represents the authoritative source of information for the domain it describes, or if it is a read-only copy of a master (also called a slave).

`axfr_ips` — The list of IPs that may perform a zone transfer for this Domain. This is potentially dangerous, and should be set to an empty list unless you intend to use it.

`description` — A description for this Domain. This is for display purposes only.

`expire_sec` — The amount of time in seconds that may pass before this Domain is no longer authoritative. Valid values are 0, 30, 120, 300, 3600, 7200, 14400, 28800, 57600, 86400, 172800, 345600, 604800, 1209600, and 2419200 - any other value will be rounded to the nearest valid value.

`master_ips` — The IP addresses representing the master DNS for this Domain.

`refresh_sec` — The amount of time in seconds before this Domain should be refreshed. Valid values are 0, 30, 120, 300, 3600, 7200, 14400, 28800, 57600, 86400, 172800, 345600, 604800, 1209600, and 2419200 - any other value will be rounded to the nearest valid value.

`retry_sec` — The interval, in seconds, at which a failed refresh should be retried. Valid values are 0, 30, 120, 300, 3600, 7200, 14400, 28800, 57600, 86400, 172800, 345600, 604800, 1209600, and 2419200 - any other value will be rounded to the nearest valid value.

`soa_email` — Start of Authority email address. This is required for master Domains.

`status` — Used to control whether this Domain is currently being rendered (defaults to "active").

`ttl_sec` — 'Time to Live' - the amount of time in seconds that this Domain's records may be cached by resolvers or other domain servers. Valid values are 0, 30, 120, 300, 3600, 7200, 14400, 28800, 57600, 86400, 172800, 345600, 604800, 1209600, and 2419200 - any other value will be rounded to the nearest valid value.

**`Domain`**

Provides a Linode Domain resource. This can be used to create, modify, and delete Linode Domains through Linode's managed DNS service.

Linodes Domains can be imported using the Linode Domain `id`, e.g.

### Domain record

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/domain_record.py`

**`DomainRecordArgs`**

`domain_id` — The ID of the Domain to access. *Changing `domain_id` forces the creation of a new Linode Domain Record.*.

`record_type` — The type of Record this is in the DNS system. For example, A records associate a domain name with an IPv4 address, and AAAA records associate a domain name with an IPv6 address. See all supported record types here. *Changing `record_type` forces the creation of a new Linode Domain Record.*.

`name` — The name of this Record. Setting this is invalid for `SRV` records as it is generated by the API. This field's actual usage depends on the type of record this represents. For A and AAAA records, this is the subdomain being associated with an IP address.

`priority` — The priority of the target host. Lower values are preferred.

`protocol` — The protocol this Record's service communicates with. Only valid for SRV records.

`service` — The service this Record identified. Only valid for SRV records.

`tag` — The tag portion of a CAA record. It is invalid to set this on other record types.

`ttl_sec` — 'Time to Live' - the amount of time in seconds that this Domain's records may be cached by resolvers or other domain servers. Valid values are 30, 120, 300, 3600, 7200, 14400, 28800, 57600, 86400, 172800, 345600, 604800, 1209600, and 2419200 - any other value will be rounded to the nearest valid value.

`weight` — The relative weight of this Record. Higher values are preferred.

**`DomainRecord`**

Provides a Linode Domain Record resource. This can be used to create, modify, and delete Linodes Domain Records.

Linodes Domain Records can be imported using the Linode Domain `id` followed by the Domain Record `id` separated by a comma, e.g.

### Stack script

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/stack_script.py`

**`StackScriptArgs`**

`description` — A description for the StackScript.

`images` — A set of Image IDs representing the Images that this StackScript is compatible for deploying with. `any/all` indicates that all available image distributions, including private images, are accepted. Currently private image IDs are not supported.

`label` — The StackScript's label is for display purposes only.

`script` — The script to execute when provisioning a new Linode with this StackScript.

`is_public` — This determines whether other users can use your StackScript. Once a StackScript is made public, it cannot be made private. *Changing `is_public` forces the creation of a new StackScript*

`rev_note` — This field allows you to add notes for the set of revisions made to this StackScript.

**`StackScript`**

Provides a Linode StackScript resource. This can be used to create, modify, and delete Linode StackScripts. StackScripts are private or public managed scripts which run within an instance during startup. StackScripts can include variables whose values are specified when the Instance is created.

Linodes StackScripts can be imported using the Linode StackScript `id`, e.g.

## VPC · VPC subnet · Firewall

### VPC

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/vpc.py`

**`VpcArgs`**

`label` — The label of the VPC. This field can only contain ASCII letters, digits and dashes.

`region` — The region of the VPC.

`description` — The user-defined description of this VPC.

`ipv4s` — The IPv4 configuration of this VPC.

`ipv6s` — The IPv6 configuration of this VPC.

`vpc_type` — The type of the VPC. Can be either `regular` or `rdma`. Defaults to `regular`. The `rdma` type creates an RDMA VPC and may not be available to all users. Changing this value forces the creation of a new VPC.

**`Vpc`**

Manages a Linode VPC.

Please refer to VpcSubnet to manage the subnets under a Linode VPC.

Limited Availability IPv6 VPCs may not currently be available to all users.

Configures a single IPv6 range under this VPC.

Limited Availability Custom VPC IPv4 Ranges may not currently be available to all users.

Configures a single IPv4 range under this VPC. Unlike IPv6, IPv4 ranges can be updated in-place without requiring resource replacement.

### VPC subnet

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/vpc_subnet.py`

**`VpcSubnetInitArgs`**

`label` — The label of the VPC. Only contains ASCII letters, digits and dashes.

`vpc_id` — The id of the parent VPC for this VPC subnet.

`ipv6s` — The IPv6 ranges of this subnet.

`natgateway_id` — The ID of the NAT Gateway to assign to this VPC subnet. Setting this field assigns the NAT Gateway. Omitting it, or setting it to `null`, unassigns any NAT Gateway from the subnet.

**`VpcSubnet`**

Manages a Linode VPC subnet.

Linode Virtual Private Cloud (VPC) Subnet can be imported using the `vpc_id` followed by the subnet `id` separated by a comma, e.g.

### Firewall

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/firewall.py`

**`FirewallArgs`**

`inbound_policy` — The default behavior for inbound traffic. This setting can be overridden by updating the inbound.action property of the Firewall Rule. (`ACCEPT`, `DROP`)

`label` — This Firewall's unique label.

`outbound_policy` — The default behavior for outbound traffic. This setting can be overridden by updating the outbound.action property for an individual Firewall Rule. (`ACCEPT`, `DROP`)

`disabled` — If `true`, the Firewall's rules are not enforced (defaults to `false`).

`inbounds` — A firewall rule that specifies what inbound network traffic is allowed.

`outbounds` — A firewall rule that specifies what outbound network traffic is allowed.

`tags` — A list of tags applied to the Kubernetes cluster. Tags are case-insensitive and are for organizational purposes only.

**`Firewall`**

Manages a Linode Firewall.

Firewalls can be imported using the `id`, e.g.

## Instance config · Instance disk · Instance IP

### Instance config

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/instance_config.py`

**`InstanceConfigInitArgs`**

`label` — The Config’s label for display purposes only.

`linode_id` — The ID of the Linode to create this configuration profile under.

`booted` — If true, the Linode will be booted into this config. If another config is booted, the Linode will be rebooted into this config. If false, the Linode will be shutdown only if it is currently booted into this config. If undefined, the config will alter the boot status of the Linode.

`comments` — Optional field for arbitrary User comments on this Config.

`device` — Blocks for device disks in a Linode's configuration profile.

`devices` — A dictionary of device disks to use as a device map in a Linode's configuration profile.

`helpers` — Helpers enabled when booting to this Linode Config.

`interfaces` — An array of Network Interfaces to add to this Linode's Configuration Profile.

`kernel` — A Kernel ID to boot a Linode with. Default is `linode/latest-64bit`. Examples are `linode/latest-64bit`, `linode/grub2`, `linode/direct-disk`, etc. See all kernels here. Note that this is a paginated API endpoint (docs).

`memory_limit` — The memory limit of the Config. Defaults to the total ram of the Linode.

`root_device` — The root device to boot. (default `/dev/sda`)

`run_level` — Defines the state of your Linode after booting. (`default`, `single`, `binbash`)

`virt_mode` — Controls the virtualization mode. (`paravirt`, `fullvirt`)

**`InstanceConfig`**

Provides a Linode Instance Config resource. This can be used to create, modify, and delete Linode Instance Configs.

NOTICE: If a VPC interface is defined in your `InstanceConfig` resource and the config is currently booted with the Linode, then the Linode is required to be powered off during the update operation. The Terraform provider will try to implicitly shutdown you Linode instance during the update and restart it when it's finished. Unless you explicitly config the `booted` attribute in the resource or explicitly set `skip_implicit_reboots` to `false` in the Terraform provider config.

Changes to a config that is currently booted will trigger a reboot, in order to skip this explicitly set `skip_implicit_reboots` to `true` in the Terraform provider config.

Deleting a config will shut down the attached instance if the config is in use.

Instance Configs can be imported using the `linode_id` followed by the Instance Config `id` separated by a comma, e.g.

### Instance disk

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/instance_disk.py`

**`InstanceDiskInitArgs`**

`label` — The Disk's label for display purposes only.

`linode_id` — The ID of the Linode to create this Disk under.

`size` — The size of the Disk in MB. NOTE: Resizing a disk will trigger a Linode reboot.

`authorized_keys` — A list of public SSH keys that will be automatically appended to the root user's /.ssh/authorized_keys file when deploying from an Image. When `image` is provided, at least one of `root_pass`, `authorized_keys`, or `authorized_users` must be specified. (Requires `image`)

`authorized_users` — A list of usernames. If the usernames have associated SSH keys, the keys will be appended to the root user's /.ssh/authorized_keys file. When `image` is provided, at least one of `root_pass`, `authorized_keys`, or `authorized_users` must be specified. (Requires `image`)

`filesystem` — The filesystem of this disk. (`raw`, `swap`, `ext3`, `ext4`, `initrd`)

`image` — An Image ID to deploy the Linode Disk from.

`root_pass` — The root user's password on a newly-created Linode Disk when deploying from an Image. When `image` is provided, at least one of `root_pass`, `authorized_keys`, or `authorized_users` must be specified. (Requires `image`)

`stackscript_data` — An object containing responses to any User Defined Fields present in the StackScript being deployed to this Disk. Only accepted if `stackscript_id` is given. (Requires `image`)

`stackscript_id` — A StackScript ID that will cause the referenced StackScript to be run during deployment of this Disk. (Requires `image`)

**`InstanceDisk`**

Provides a Linode Instance Disk resource. This can be used to create, modify, and delete Linode Instance Disks.

Deleting a disk will shut down the attached instance if the instance is booted. If the disk was not in use by the booted configuration profile, the instance will be automatically rebooted.

Instance Disks can be imported using the `linode_id` followed by the Instance Disk `id` separated by a comma, e.g.

### Instance IP

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/instance_ip.py`

**`InstanceIpArgs`**

`apply_immediately` — If true, the instance will be rebooted to update network interfaces.

`public` — Whether the IPv4 address is public or private. Defaults to true.

`rdns` — The reverse DNS assigned to this address.

**`InstanceIp`**

Manages a Linode instance IP.

NOTICE: You may need to contact support to increase your instance IP limit before you can allocate additional IPs.

NOTICE: This resource will reboot the specified instance following IP allocation.

## Lke node pool · Object storage key · Firewall device

### Lke node pool

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/lke_node_pool.py`

**`LkeNodePoolArgs`**

`cluster_id` — ID of the LKE Cluster where to create the current Node Pool.

`type` — A Linode Type for all nodes in the Node Pool. See all node types here.

`disk_encryption` — The disk encryption policy for nodes in this pool.

`firewall_id` — The ID of the firewall to associate with this node pool. If not provided, default firewall will be associated.

`isolation_public_ipv4` — Whether nodes in this pool should have public IPv4 addresses. This is only available for LKE Enterprise clusters and may not be available to all customers. Changing this value replaces the pool.

`isolation_public_ipv6` — Whether nodes in this pool should have public IPv6 addresses. This is only available for LKE Enterprise clusters and may not be available to all customers. Changing this value replaces the pool.

`k8s_version` — The k8s version of the nodes in this node pool. For LKE enterprise only and may not currently available to all users even under v4beta.

`label` — A label for the Node Pool. If not provided, it defaults to empty string.

`labels` — A map attribute containing key-value pairs to be added as labels to nodes in the node pool. Labels help classify your nodes and to easily select subsets of objects. To learn more, review Add Labels and Taints to your LKE Node Pools.

`networking` — Networking configuration for the node pool. Immutable after creation — changing this block forces pool replacement. Requires api_version = "v4beta" and tier = "enterprise" on the cluster.

`node_count` — The number of nodes in the Node Pool. If undefined with an autoscaler the initial node count will equal the autoscaler minimum.

`tags` — An array of tags applied to the Node Pool. Tags can be used to flag node pools as externally managed, see Externally Managed Node Pools for more details.

`taints` — Kubernetes taints to add to node pool nodes. Taints help control how pods are scheduled onto nodes, specifically allowing them to repel certain pods.

`update_strategy` — The strategy for updating the node pool k8s version. For LKE enterprise only and may not currently available to all users even under v4beta.

**`LkeNodePool`**

Manages an LKE Node Pool.

Notice To prevent LKE node pools managed by this resource from being recreated by the LkeCluster resource, the cluster's external_pool_tags attribute must match the tags attribute of this resource. Please review the Externally Managed Node Pools section for more information.

Replace the VPC and subnet variables with IDs for existing resources in the cluster's region. The first interface must be the cluster VPC interface; add RDMA VPC interfaces after it. RDMA-capable plans and RDMA VPC subnets may not be available in every region or account.

LKE Node Pools can be imported using the `cluster_id,id`, e.g.

### Object storage key

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/object_storage_key.py`

**`ObjectStorageKeyArgs`**

`label` — The label given to this key. For display purposes only.

`bucket_accesses` — Defines this key as a Limited Access Key. Limited Access Keys restrict this Object Storage key’s access to only the bucket(s) declared in this array and define their bucket-level permissions. Not providing this block will not limit this Object Storage Key. Set elements can't be referenced by index; use a `for` expression or `tolist(...)` to access them.

`key_class` — The storage class this key works with, `E` or `IA` (Infrequent Access). When omitted, the API infers the class from the key's regions and buckets. Without Infrequent Access API access, the API ignores `key_class`. One key holds one class, so every region on the key must support that class: for a configuration mixing IA regions with other regions on one key and omitting `key_class`, the API answers with an unexpected error (HTTP 500), which the provider retries, so the apply stalls instead of failing with a clear message. Use a separate key for each class. *Changing `key_class` forces the creation of a new Object Storage Key.*

`regions` — A set of regions where the key will grant access to create buckets.

**`ObjectStorageKey`**

Provides a Linode Object Storage Key resource. This can be used to create, modify, and delete Linodes Object Storage Keys.

### Firewall device

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/firewall_device.py`

**`FirewallDeviceInitArgs`**

`entity_id` — The unique ID of the entity to attach.

`firewall_id` — The unique ID of the target Firewall.

`entity_type` — The type of the entity to attach. (default: `linode`)

**`FirewallDevice`**

Manages a Linode Firewall Device.

NOTICE: Attaching a Linode Firewall Device to a `Firewall` resource with user-defined `linodes` may cause device conflicts.

Firewall Device can be imported using the `firewall_id` followed by the Firewall Device `id` separated by a comma, e.g.

## Firewall settings · Get instances · Get instance networking

### Firewall settings

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/firewall_settings.py`

**`FirewallSettingsArgs`**

`default_firewall_ids` — A map of default firewall IDs for various interfaces. Referenced directly (e.g. `default_firewall_ids.linode`).

**`FirewallSettings`**

Manages Linode account-level firewall settings. Resetting default firewall IDs to null is not available to all customers and unsupported in this resource.

### Get instances

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/get_instances.py`

**`GetInstancesResult`**

A collection of values returned by getInstances.

**`get_instances`**

Provides information about Linode instances that match a set of filters.

`order` — The order in which results should be returned. (`asc`, `desc`; default `desc`)

`order_by` — The attribute to order the results by. (`id`, `image`, `label`, `region`, `lke_cluster_id`)

### Get instance networking

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/get_instance_networking.py`

**`GetInstanceNetworkingResult`**

A collection of values returned by getInstanceNetworking.

**`get_instance_networking`**

Provides details about the networking configuration of an Instance.

`linode_id` — The Linode instance's ID.

## Get volumes · Get VPC · Pulumi linode · Inputs

### Get volumes

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/get_volumes.py`

**`GetVolumesResult`**

A collection of values returned by getVolumes.

**`get_volumes`**

Provides information about Linode volumes that match a set of filters.

`order_by` — The attribute to order the results by. See the Filterable Fields section for a list of valid fields.

### Get VPC

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/get_vpc.py`

**`GetVpcResult`**

A collection of values returned by getVpc.

**`get_vpc`**

Provides information about a Linode VPC.

Contains information about a single IPv6 allocation under this VPC.

Contains information about a single IPv4 range under this VPC.

The `subnets` list in this resource requires an additional refresh after the initial apply before newly created subnets appear because all subnets are created as resources after the vpc resource is created. To list all subnets under a VPC with immediate availability after apply, use the get_vpc_subnets data source with Terraform `depends_on`.

`id` — The unique id of this VPC.

### Pulumi linode · Inputs

[Source · pulumi-linode 6.11.0](https://pypi.org/project/pulumi-linode/6.11.0/)

Module file · `pulumi_linode/_inputs.py`

**`DatabaseAccessControlsTimeoutsArgs`**

`create` — Used when creating the access controls (until the database update has finished)

`delete` — Used when deleting the access controls (until the database update has finished)

`update` — Used when updating the access controls (until the database update has finished)

**`DatabaseMysqlV2PrivateNetworkArgs`**

`subnet_id` — The ID of the VPC subnet to restrict access to this database using.

`vpc_id` — The ID of the virtual private cloud (VPC) to restrict access to this database using.

`public_access` — Set to `true` to allow clients outside of the VPC to connect to the database using a public IP address.

**`DatabaseMysqlV2TimeoutsArgs`**

`create` — A string that can be parsed as a duration consisting of numbers and unit suffixes, such as "30s" or "2h45m". Valid time units are "s" (seconds), "m" (minutes), "h" (hours).

`delete` — A string that can be parsed as a duration consisting of numbers and unit suffixes, such as "30s" or "2h45m". Valid time units are "s" (seconds), "m" (minutes), "h" (hours). Setting a timeout for a Delete operation is only applicable if changes are saved into state before the destroy operation occurs.

`update` — A string that can be parsed as a duration consisting of numbers and unit suffixes, such as "30s" or "2h45m". Valid time units are "s" (seconds), "m" (minutes), "h" (hours).

**`DatabaseMysqlV2UpdatesArgs`**

`day_of_week` — The numeric reference for the day of the week to perform maintenance. 1 is Monday, 2 is Tuesday, through to 7 which is Sunday.

`duration` — The maximum maintenance window time in hours. Currently can only be 4.

`frequency` — How frequently maintenance occurs. Currently can only be weekly.

`hour_of_day` — How frequently maintenance occurs. Currently can only be weekly.

**`FirewallDeviceArgs`**

`entity_id` — The ID of the underlying entity this device references (i.e. the Linode's ID).

`id` — The ID of the Firewall Device.

`type` — The type of Firewall Device.

`url` — The URL of the underlying entity this device references.

**`FirewallInboundArgs`**

`action` — Controls whether traffic is accepted or dropped by this rule (`ACCEPT`, `DROP`). Overrides the Firewall’s inbound_policy if this is an inbound rule, or the outbound_policy if this is an outbound rule.

`label` — Used to identify this rule. For display purposes only.

`protocol` — The network protocol this rule controls. Accepted values are `ALL`, `TCP`, `UDP`, `ICMP`, `IPENCAP`, or a protocol number from `0` to `255`.

`description` — Used to describe this rule. For display purposes only.

`ipv4s` — A list of IPv4 addresses or networks. Must be in IP/mask (CIDR) format.

`ipv6s` — A list of IPv6 addresses or networks. Must be in IP/mask (CIDR) format.

`ports` — A string representation of ports and/or port ranges (i.e. "443" or "80-90, 91").

**`FirewallOutboundArgs`**

`action` — Controls whether traffic is accepted or dropped by this rule. Overrides the Firewall's inbound_policy if this is an inbound rule, or the outbound_policy if this is an outbound rule.

**`FirewallSettingsDefaultFirewallIdsArgs`**

`linode` — The Linode's default firewall.

`nodebalancer` — The NodeBalancer's default firewall.

`public_interface` — The public interface's default firewall.

`vpc_interface` — The VPC interface's default firewall.

**`IamUserEntityAccessArgs`**

`id` — The unique ID for the entity.

`roles` — A list of the roles for this entity and specific user.

`type` — The type of product for the entity. (eg. Volume)

**`ImageImageSharingArgs`**

`shared_by` — (Nested Attribute) Details about who the image is shared by. Referenced directly (e.g. `shared_by.sharegroup_id`).

`shared_with` — (Nested Attribute) Details about who the image is shared with. Referenced directly (e.g. `shared_with.sharegroup_count`).

**`ImageImageSharingSharedByArgs`**

`sharegroup_id` — The sharegroup_id from the im_ImageShare row.

`sharegroup_label` — The label from the associated im_ImageShareGroup row.

`sharegroup_uuid` — The sharegroup_uuid from the im_ImageShare row.

`source_image_id` — The image id of the base image (will only be shown to producers, will be null for consumers).

**`ImageImageSharingSharedWithArgs`**

`sharegroup_list_url` — The GET api url to view the sharegroups in which the image is shared.

**`ImageReplicationArgs`**

`region` — The region of the image. See all regions here.

`status` — The status of an image replica.

**`ImageTimeoutsArgs`**

`create` — Used when creating the instance image (until the instance is available)

**`InstanceAlertsArgs`**

`cpu` — The percentage of CPU usage required to trigger an alert. If the average CPU usage over two hours exceeds this value, we'll send you an alert. If this is set to 0, the alert is disabled.

`io` — The amount of disk IO operation per second required to trigger an alert. If the average disk IO over two hours exceeds this value, we'll send you an alert. If set to 0, this alert is disabled.

`network_in` — The amount of incoming traffic, in Mbit/s, required to trigger an alert. If the average incoming traffic over two hours exceeds this value, we'll send you an alert. If this is set to 0 (zero), the alert is disabled.

`network_out` — The amount of outbound traffic, in Mbit/s, required to trigger an alert. If the average outbound traffic over two hours exceeds this value, we'll send you an alert. If this is set to 0 (zero), the alert is disabled.

`system_alerts` — A list of system alerts associated with current instance.

`transfer_quota` — The percentage of network transfer that may be used before an alert is triggered. When this value is exceeded, we'll alert you. If this is set to 0 (zero), the alert is disabled.

`user_alerts` — A list of user alerts associated with current instance.

**`InstanceBackupArgs`**

`available` — Whether this Backup is available for restoration.

`enabled` — If this Linode has the Backup service enabled.

`schedules` — (Read-Only Object List) The backup schedule. Referenced with an index (e.g. `backups[0].schedule[0].day`).

**`InstanceBackupScheduleArgs`**

`day` — The day of the week that your Linode's weekly Backup is taken. If not set manually, a day will be chosen for you. Backups are taken every day, but backups taken on this day are preferred when selecting backups to retain for a longer period. If not set manually, then when backups are initially enabled, this may come back as "Scheduling" until the day is automatically selected.

`window` — The window ('W0'-'W22') in which your backups will be taken, in UTC. A backups window is a two-hour span of time in which the backup may occur. For example, 'W10' indicates that your backups should be taken between 10:00 and 12:00. If you do not choose a backup window, one will be selected for you automatically. If not set manually, when backups are initially enabled this may come back as Scheduling until the window is automatically selected.

**`InstanceConfigArgs`**

`devices` — Device sda-sdbl can be either a Disk or Volume identified by disk_label or volume_id. Only one type per slot allowed.

`id` — The ID of the Placement Group.

`interfaces` — An array of Network Interfaces for this Linode’s Configuration Profile.

`kernel` — A Kernel ID to boot a Linode with. Default is based on image choice. (examples: linode/latest-64bit, linode/grub2, linode/direct-disk)

`memory_limit` — Defaults to the total RAM of the Linode

`root_device` — The root device to boot. The corresponding disk must be attached.

`run_level` — Defines the state of your Linode after booting. Defaults to default.

`virt_mode` — Controls the virtualization mode. Defaults to paravirt.

**`InstanceConfigDeviceArgs`**

`device_name` — The device slot identifier (for example, sda, sdb) to map a disk or volume into

`disk_id` — The Disk ID to map to this disk slot

`volume_id` — The Block Storage volume ID to map to this disk slot

**`InstanceConfigDevicesArgs`**

`sdaa` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdab` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdac` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdad` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdae` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdaf` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdag` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdah` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdai` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdaj` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdak` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdal` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdam` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdan` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdao` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdap` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdaq` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdar` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdas` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdat` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdau` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdav` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdaw` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdax` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sday` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdaz` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdb` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdba` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbb` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbc` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbd` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbe` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbf` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbg` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbh` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbi` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbj` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbk` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdbl` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdc` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdd` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sde` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdf` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdg` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdh` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdi` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdj` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdk` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdl` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdm` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdn` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdo` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdp` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdq` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdr` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sds` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdt` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdu` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdv` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdw` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdx` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdy` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

`sdz` — Device can be either a Disk or Volume identified by disk_id or volume_id. Only one type per slot allowed.

**`InstanceConfigDevicesSdaArgs`**

`disk_id` — The Disk ID to map to this `device` slot

`volume_id` — The Volume ID to map to this `device` slot.

**`InstanceConfigHelperArgs`**

`devtmpfs_automount` — Populates the /dev directory early during boot without udev. (default `true`)

`distro` — Helps maintain correct inittab/upstart console device. (default `true`)

`modules_dep` — Creates a modules dependency file for the Kernel you run. (default `true`)

`network` — Automatically configures static networking. (default `true`)

`updatedb_disabled` — Disables updatedb cron job to avoid disk thrashing. (default `true`)

**`InstanceConfigHelpersArgs`**

`devtmpfs_automount` — Populates the /dev directory early during boot without udev. Defaults to false.

`distro` — Controls the behavior of the Linode Config's Distribution Helper setting.

`modules_dep` — Creates a modules dependency file for the Kernel you run.

`network` — Controls the behavior of the Linode Config's Network Helper setting, used to automatically configure additional IP addresses assigned to this instance.

`updatedb_disabled` — Disables updatedb cron job to avoid disk thrashing.

**`InstanceConfigInterfaceArgs`**

`purpose` — The type of interface. (`public`, `vlan`, `vpc`)

`active` — Whether this interface is currently booted and active.

`id` — The ID of the interface.

`ip_ranges` — IPv4 CIDR VPC Subnet ranges that are routed to this Interface. IPv6 ranges are also available to select participants in the Beta program.

`ipam_address` — This Network Interface’s private IP address in Classless Inter-Domain Routing (CIDR) notation. (e.g. `10.0.0.1/24`) This field is only allowed for interfaces with the `vlan` purpose.

`ipv4` — The IPv4 configuration of the VPC interface.This attribute is only allowed for VPC interfaces.

`ipv6` — The IPv6 configuration of the VPC interface. This attribute is only allowed for VPC interfaces.

`label` — The name of the VLAN to join. This field is only allowed and required for interfaces with the `vlan` purpose.

`primary` — Whether the interface is the primary interface that should have the default route for this Linode. This field is only allowed for interfaces with the `public` or `vpc` purpose.

`subnet_id` — The name of the VPC Subnet to join. This field is only allowed and required for interfaces with the `vpc` purpose.

**`InstanceConfigInterfaceIpv4Args`**

`nat11` — The public IP that will be used for the one-to-one NAT purpose. If this is `any`, the public IPv4 address assigned to this Linode is used on this interface and will be 1:1 NATted with the VPC IPv4 address.

`vpc` — The IP from the VPC subnet to use for this interface. A random address will be assigned if this is not specified in a VPC interface.

**`InstanceConfigInterfaceIpv6Args`**

`is_public` — If true, connections from the interface to IPv6 addresses outside the VPC, and connections from IPv6 addresses outside the VPC to the interface will be permitted. (Default: `false`)

`ranges` — A prefix to add to this interface, or `auto` for a new IPv6 prefix to be automatically allocated.

`slaacs` — An array of SLAAC prefixes to use for this interface.

**`InstanceConfigInterfaceIpv6RangeArgs`**

`assigned_range` — The value of `range` computed by the API. This is necessary when needing to access the range implicitly allocated using `auto`.

`range` — A prefix to add to this interface, or `auto` for a new IPv6 prefix to be automatically allocated.

**`InstanceConfigInterfaceIpv6SlaacArgs`**

`address` — The SLAAC address chosen for this interface.

`range` — A SLAAC prefix to add to this interface, or `auto` for a new IPv6 prefix to be automatically allocated.

**`InstanceDiskArgs`**

`size` — The size of the Disk in MB.

`authorized_keys` — A list of SSH public keys to deploy for the root user on the newly created Linode. Only accepted if 'image' is provided.

`authorized_users` — A list of Linode usernames. If the usernames have associated SSH keys, the keys will be appended to the `root` user's `/.ssh/authorized_keys` file automatically. Only accepted if 'image' is provided.

`filesystem` — The Disk filesystem can be one of: raw, swap, ext3, ext4, initrd (max 32mb)

`image` — An Image ID to deploy the Disk from. Official Linode Images start with linode/, while your Images start with private/.

`read_only` — If true, this Disk is read-only.

`root_pass` — The password that will be initialially assigned to the 'root' user account.

`stackscript_data` — An object containing responses to any User Defined Fields present in the StackScript being deployed to this Linode. Only accepted if 'stackscript_id' is given. The required values depend on the StackScript being deployed.

`stackscript_id` — The StackScript to deploy to the newly created Linode. If provided, 'image' must also be provided, and must be an Image that is compatible with this StackScript.

**`InstanceInterfaceArgs`**

`ipv4` — A set of reserved IPv4 addresses to assign to this Linode on creation.

`ipv6` — This Linode's IPv6 SLAAC addresses. This address is specific to a Linode, and may not be shared. The prefix (`/128`) is included in this attribute.

**`InstanceIpVpcNat11Args`**

`address` — The VPC IPv4 address this address is NATted with.

`subnet_id` — The ID of the VPC subnet containing the NATted address.

`vpc_id` — The ID of the VPC containing the NATted address.

**`InstanceLinodeInterfaceArgs`**

`default_route` — Default route configuration for the interface.

`firewall_id` — The ID of an enabled firewall to attach to this interface. Not allowed for VLAN interfaces.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi-linode 6.11.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
