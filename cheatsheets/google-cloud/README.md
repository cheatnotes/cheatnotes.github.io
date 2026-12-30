# Google Cloud Cheat Sheet

Inspect a GCP project, filter Compute Engine VMs and check how running workloads are distributed across zones.

## Google Cloud commands

Use the Google Cloud CLI with a sandbox project. Replace demo-project-123, zone, service and bucket names. CLI authentication and Application Default Credentials are separate. Check billing and IAM before enabling APIs or provisioning resources.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://cloud.google.com/sdk/gcloud/reference) · 42 commands

### Project and credentials

**Check** · Inspect installed components and match the release to your automation environment.

```bash
gcloud version
```

**Change** · Sign in using a trusted browser session for the current user.

```bash
gcloud auth login
```

**Check** · Verify which account carries the active marker before targeting a project.

```bash
gcloud auth list
```

**Check** · Identify the active local configuration and its defaults.

```bash
gcloud config configurations list
```

**Change** · Create and activate isolated settings for the lab. Select your account in this configuration.

```bash
gcloud config configurations create lab
```

**Change** · Select an already authenticated identity for this configuration.

```bash
gcloud config set account user@example.com
```

**Check** · Distinguish the human-readable project name from its ID and numeric identifier.

```bash
gcloud projects list --format='table(projectId,name,projectNumber)'
```

**Change** · Set the project used by commands without an explicit project flag.

```bash
gcloud config set project demo-project-123
```

**Change** · Choose the default region for regional compute resources.

```bash
gcloud config set compute/region us-central1
```

**Change** · Choose a zone that belongs to the selected region.

```bash
gcloud config set compute/zone us-central1-a
```

**Check** · Confirm the active account, project and location settings.

```bash
gcloud config list
```

**Check** · Check whether the required APIs are enabled before diagnosing permission failures.

```bash
gcloud services list --enabled
```

**Change** · Enable Cloud Run on the selected project after approval.

```bash
gcloud services enable run.googleapis.com
```

### Compute and network

**Check** · Show active VMs with short zone and machine type names.

```bash
gcloud compute instances list --filter='status=RUNNING' --format='table(name,zone.basename(),machineType.basename())'
```

**Check** · Read one instance state without exposing metadata or startup scripts.

```bash
gcloud compute instances describe web01 --zone=us-central1-a --format='value(status)'
```

**Check** · Find possible unattached disks. Confirm ownership before any cleanup.

```bash
gcloud compute disks list --filter='-users:*'
```

**Check** · Identify VPC names and subnet selection modes.

```bash
gcloud compute networks list
```

**Check** · Check regional CIDR allocations within the selected network.

```bash
gcloud compute networks subnets list --network=lab
```

**Check** · Inspect candidate network rules and verify target tags and source ranges.

```bash
gcloud compute firewall-rules list --filter='network:lab'
```

**Check** · Identify static addresses and check whether each one is in use.

```bash
gcloud compute addresses list
```

**Change** · Create a billable point-in-time disk snapshot. Coordinate application writes beforehand.

```bash
gcloud compute disks snapshot web01 --zone=us-central1-a --snapshot-names=web01-lab-backup
```

**Check** · Confirm the snapshot reports READY before relying on it.

```bash
gcloud compute snapshots describe web01-lab-backup --format='value(status)'
```

**Change** · Stop a lab VM after draining requests. Check local SSD and IP implications.

```bash
gcloud compute instances stop web01 --zone=us-central1-a
```

**Change** · Resume compute billing and test the service after boot.

```bash
gcloud compute instances start web01 --zone=us-central1-a
```

### Storage and data

**Check** · Discover Cloud Storage buckets belonging to the project.

```bash
gcloud storage buckets list
```

**Check** · Check location, retention and object versioning before writing.

```bash
gcloud storage buckets describe gs://example-lab-assets
```

**Check** · Inventory a prefix. Large recursive listings may incur request charges.

```bash
gcloud storage ls --recursive gs://example-lab-assets/reports/
```

**Check** · Compare local assets and remote objects without copying.

```bash
gcloud storage rsync ./dist gs://example-lab-assets/releases/v1 --recursive --dry-run
```

**Change** · Upload one file without replacing an existing object.

```bash
gcloud storage cp --no-clobber ./report.csv gs://example-lab-assets/reports/report.csv
```

**Check** · Check object generation, checksum and content metadata.

```bash
gcloud storage objects describe gs://example-lab-assets/reports/report.csv
```

**Remove** · Remove one reviewed object. Verify soft deletion and retention settings first.

```bash
gcloud storage rm gs://example-lab-assets/reports/report.csv
```

**Check** · Use the BigQuery companion client to list available datasets.

```bash
bq ls --project_id=demo-project-123
```

**Check** · Estimate bytes processed before running a potentially expensive query.

```bash
bq query --use_legacy_sql=false --dry_run 'SELECT COUNT(*) FROM analytics.events'
```

### Serverless and diagnostics

**Check** · Check Cloud Run service names and endpoints in the intended region.

```bash
gcloud run services list --region=us-central1
```

**Check** · Find a known-good revision and compare creation times before routing traffic.

```bash
gcloud run revisions list --service=web --region=us-central1
```

**Change** · Stage a revision for an existing service without directing production traffic to it.

```bash
gcloud run deploy web --image=us-central1-docker.pkg.dev/demo-project-123/apps/web:v2 --region=us-central1 --no-traffic
```

**Change** · Route all requests to a verified healthy revision after confirming its exact name.

```bash
gcloud run services update-traffic web --region=us-central1 --to-revisions=web-00001-abc=100
```

**Check** · Check GKE locations and control plane status.

```bash
gcloud container clusters list
```

**Check** · Review database engine versions and current instance states.

```bash
gcloud sql instances list
```

**Check** · Collect recent errors with structured context. Redact identifiers before sharing.

```bash
gcloud logging read 'severity>=ERROR' --freshness=1h --limit=25 --format=json
```

**Check** · Compare build results and identify the first failure after a change.

```bash
gcloud builds list --limit=10
```

**Check** · Check secret inventory without accessing secret payloads.

```bash
gcloud secrets list --format='table(name,createTime)'
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Project` | Resource and API scope |
| `Region` | Geographic area |
| `Zone` | Deployment location in a region |
| `--filter` | Select matching resources |
| `--format` | Shape command output |

## Before you start

Use Python 3 for the local report. Live commands use an authenticated gcloud CLI, a project ID and permission to list Compute Engine instances.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `zones.py`

```python
import json, sys
from collections import Counter
with open(sys.argv[1]) as f:
    machines = json.load(f)
zones = Counter(vm["zone"].split("/")[-1] for vm in machines)
for zone, n in sorted(zones.items()):
    print(zone, n)
print("Distinct zones:", len(zones))
```

### `sample.json`

```json
[{"zone":"zones/us-central1-a"},{"zone":"zones/us-central1-b"},{"zone":"zones/us-central1-a"}]
```

## Check distribution

```bash
python3 zones.py sample.json
```

Zone a contains two machines and zone b contains one. This describes placement only. Replication and failover still need separate checks.

## Read the active context

```bash
gcloud auth list --filter=status:ACTIVE
gcloud config get-value project
gcloud projects describe "$PROJECT_ID" --format='value(projectId)'
```

Set `PROJECT_ID` to the lab project. Verify the active principal and project ID before listing resources.

## Compare a table with a JSON export

```bash
gcloud compute instances list --project="$PROJECT_ID" \
  --filter='status=RUNNING' --format='table(name,zone.basename(),status)'
gcloud compute instances list --project="$PROJECT_ID" \
  --filter='status=RUNNING' --format='json(name,zone)' > running.json
python3 zones.py running.json
```

The table shortens zone URLs for display. The script handles either full URLs or short labels. An empty list yields zero distinct zones.

## Troubleshooting

**API unavailable** — Check whether Compute Engine is enabled for the selected project with its owner.

**Unexpected count** — A managed instance group may have resized between requests. Use the same saved JSON for repeatable analysis.

## Further reading

[Google Cloud documentation](https://cloud.google.com/sdk/gcloud/reference/compute/instances/list)


## Practice lab

### Zone counts hide a single point of failure

Group the saved VM list by service and zone together. Confirm that each critical service spans the intended locations. Check where its state is stored and how traffic would move. A second VM in another zone helps only if the service can use it.

## Pulumi Python resources for Google Cloud

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Instance

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/compute/instance.py`

**`InstanceArgs`**

`boot_disk` — The boot disk for the instance. Structure is documented below.

`machine_type` — The machine type to create.

If you want to update this value (resize the VM) after initial creation, you must set `allow_stopping_for_update` to `true`.

Custom machine types can be formatted as `custom-NUMBER_OF_CPUS-AMOUNT_OF_MEMORY_MB`, e.g. `custom-6-20480` for 6 vCPU and 20GB of RAM. Because of current API limitations some custom machine types may get converted to different machine types (such as an equivalent standard type) and cause non-empty plans in your configuration. Use `lifecycle.ignore_changes` on `machine_type` in these cases.

There is a limit of 6.5 GB per CPU unless you add extended memory. You must do this explicitly by adding the suffix `-ext`, e.g. `custom-2-15360-ext` for 2 vCPU and 15 GB of memory.

`network_interfaces` — Networks to attach to the instance. This can be specified multiple times. Structure is documented below.

`advanced_machine_features` — Configure Nested Virtualisation and Simultaneous Hyper Threading on this VM. Structure is documented below

`allow_stopping_for_update` — If true, allows this provider to stop the instance to update its properties. If you try to update a property that requires stopping the instance without setting this field, the update will fail.

`attached_disks` — Additional disks to attach to the instance. Can be repeated multiple times for multiple disks. Structure is documented below.

`can_ip_forward` — Whether to allow sending and receiving of packets with non-matching source or destination IPs. This defaults to false.

`confidential_instance_config` — Enable Confidential Mode on this VM. Structure is documented below

`deletion_policy` — Whether Terraform will be prevented from destroying the resource. Defaults to "DELETE". When a 'terraform destroy' or 'pulumi up' would delete the resource, the command will fail if this field is set to "PREVENT" in Terraform state. When set to "ABANDON", the command will remove the resource from Terraform management without updating or deleting the resource in the API. When set to "DELETE", deleting the resource is allowed.

`deletion_protection` — Enable deletion protection on this instance. Defaults to false. Note: you must disable deletion protection before removing the resource (e.g., via `pulumi destroy`), or the instance cannot be deleted and the provider run will not complete successfully.

`description` — A brief description of this resource.

`desired_status` — Desired status of the instance. Either `"RUNNING"`, `"SUSPENDED"` or `"TERMINATED"`.

`enable_display` — Enable Virtual Displays on this instance. Note: `allow_stopping_for_update` must be set to true or your instance must have a `desired_status` of `TERMINATED` in order to update this field.

`erase_windows_vss_signature` — Beta Specifies whether the disks restored from source snapshots or source machine image should erase Windows specific VSS signature.

`guest_accelerators` — List of the type and count of accelerator cards attached to the instance. Structure documented below. Note: GPU accelerators can only be used with `on_host_maintenance` option set to TERMINATE.

`hostname` — A custom hostname for the instance. Must be a fully qualified DNS name and RFC-1035-valid. Valid format is a series of labels 1-63 characters long matching the regular expression `a-z`, concatenated with periods. The entire hostname must not exceed 253 characters. Changing this forces a new resource to be created.

`instance_encryption_key` — Configuration for data encryption on the instance with encryption keys. Structure is documented below.

`key_revocation_action_type` — Action to be taken when a customer's encryption key is revoked. Supports `STOP` and `NONE`, with `NONE` being the default.

`labels` — A map of key/value label pairs to assign to the instance. Note: This field is non-authoritative, and will only manage the labels present in your configuration. Please refer to the field 'effective_labels' for all of the labels present on the resource.

`metadata` — Metadata key/value pairs to make available from within the instance. Ssh keys attached in the Cloud Console will be removed. Add them to your config in order to keep them attached to your instance. A list of predefined metadata keys (e.g. ssh-keys) can be found here

Depending on the OS you choose for your instance, some metadata keys have special functionality. Most linux-based images will run the content of `metadata.startup-script` in a shell on every boot. At a minimum, Debian, CentOS, RHEL, SLES, Container-Optimized OS, and Ubuntu images support this key. Windows instances require other keys depending on the format of the script and the time you would like it to run - see this table. For the convenience of the users of `metadata.startup-script`, we provide a special attribute, `metadata_startup_script`, which is documented below.

`metadata_startup_script` — An alternative to using the startup-script metadata key, except this one forces the instance to be recreated (thus re-running the script) if it is changed. This replaces the startup-script metadata key on the created instance and thus the two mechanisms are not allowed to be used simultaneously. Users are free to use either mechanism - the only distinction is that this separate attribute will cause a recreate on modification. On import, `metadata_startup_script` will not be set - if you choose to specify it you will see a diff immediately after import causing a destroy/recreate operation. If importing an instance and specifying this value is desired, you will need to modify your state file.

`min_cpu_platform` — Specifies a minimum CPU platform for the VM instance. Applicable values are the friendly names of CPU platforms, such as `Intel Haswell` or `Intel Skylake`. See the complete list here. Note: `allow_stopping_for_update` must be set to true or your instance must have a `desired_status` of `TERMINATED` in order to update this field.

## Network

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/compute/network.py`

**`NetworkArgs`**

`auto_create_subnetworks` — When set to `true`, the network is created in "auto subnet mode" and it will create a subnet for each region automatically across the `10.128.0.0/9` address range. When set to `false`, the network is created in "custom subnet mode" so the user can explicitly connect subnetwork resources.

`bgp_always_compare_med` — Enables/disables the comparison of MED across routes with different Neighbor ASNs. This value can only be set if the --bgp-best-path-selection-mode is STANDARD

`bgp_best_path_selection_mode` — The BGP best selection algorithm to be employed. MODE can be LEGACY or STANDARD. Possible values are: `LEGACY`, `STANDARD`.

`bgp_inter_region_cost` — Choice of the behavior of inter-regional cost and MED in the BPS algorithm. Possible values are: `DEFAULT`, `ADD_COST_TO_MED`.

`delete_bgp_always_compare_med` — If set to `true`, the `bgp_always_compare_med` field will be cleared. If set to `false` (the default), `bgp_always_compare_med` will be set to the value specified in the configuration.

`delete_default_routes_on_create` — If set to `true`, default routes (`0.0.0.0/0`) will be deleted immediately after network creation. Defaults to `false`.

`description` — An optional description of this resource. The resource must be recreated to modify this field.

`enable_ula_internal_ipv6` — Enable ULA internal ipv6 on this network. Enabling this feature will assign a /48 from google defined ULA prefix fd20::/20.

`internal_ipv6_range` — When enabling ula internal ipv6, caller optionally can specify the /48 range they want from the google defined ULA prefix fd20::/20. The input must be a valid /48 ULA IPv6 address and must be within the fd20::/20. Operation will fail if the speficied /48 is already in used by another resource. If the field is not speficied, then a /48 range will be randomly allocated from fd20::/20 and returned via this field.

`mtu` — Maximum Transmission Unit in bytes. The default value is 1460 bytes. The minimum value for this field is 1300 and the maximum value is 8896 bytes (jumbo frames). Note that packets larger than 1500 bytes (standard Ethernet) can be subject to TCP-MSS clamping or dropped with an ICMP `Fragmentation-Needed` message if the packets are routed to the Internet or other VPCs with varying MTUs.

`name` — Name of the resource. Provided by the client when the resource is created. The name must be 1-63 characters long, and comply with RFC1035. Specifically, the name must be 1-63 characters long and match the regular expression `a-z?` which means the first character must be a lowercase letter, and all following characters must be a dash, lowercase letter, or digit, except the last character, which cannot be a dash.

`network_firewall_policy_enforcement_order` — Set the order that Firewall Rules and Firewall Policies are evaluated. Default value is `AFTER_CLASSIC_FIREWALL`. Possible values are: `BEFORE_CLASSIC_FIREWALL`, `AFTER_CLASSIC_FIREWALL`.

`params` — Additional params passed with the request, but not persisted as part of resource payload Structure is documented below.

`routing_mode` — The network-wide routing mode to use. If set to `REGIONAL`, this network's cloud routers will only advertise routes with subnetworks of this network in the same region as the router. If set to `GLOBAL`, this network's cloud routers will advertise routes with all subnetworks of this network, across regions. Possible values are: `REGIONAL`, `GLOBAL`.

**`Network`**

Manages a VPC network or legacy network resource on GCP.

## Subnetwork

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/compute/subnetwork.py`

**`SubnetworkArgs`**

`network` — The network this subnet belongs to. Only networks that are in the distributed mode can have subnetworks.

`allow_subnet_cidr_routes_overlap` — Typically packets destined to IPs within the subnetwork range that do not match existing resources are dropped and prevented from leaving the VPC. Setting this field to true will allow these packets to match dynamic routes injected via BGP even if their destinations match existing subnet ranges.

`description` — An optional description of this resource. Provide this property when you create the resource. This field can be set only at resource creation time.

`external_ipv6_prefix` — The range of external IPv6 addresses that are owned by this subnetwork. It's immutable and can only be specified during creation or the first time the subnet is updated into IPV4_IPV6 dual stack. Changing this field at any other time forces recreation of the subnetwork.

`internal_ipv6_prefix` — The internal IPv6 address range that is assigned to this subnetwork.

`ip_cidr_range` — The range of internal addresses that are owned by this subnetwork. Provide this property when you create the subnetwork. For example, 10.0.0.0/8 or 192.168.0.0/16. Ranges must be unique and non-overlapping within a network. Only IPv4 is supported. Field is optional when `reserved_internal_range` is defined, otherwise required.

`ipv6_access_type` — The access type of IPv6 address this subnet holds. It's immutable and can only be specified during creation or the first time the subnet is updated into IPV4_IPV6 dual stack. If the ipv6_type is EXTERNAL then this subnet cannot enable direct path. Changing this field at any other time forces recreation of the subnetwork. Possible values are: `EXTERNAL`, `INTERNAL`.

`log_config` — This field denotes the VPC flow logging options for this subnetwork. If logging is enabled, logs are exported to Cloud Logging. Flow logging isn't supported if the subnet `purpose` field is set to subnetwork is `REGIONAL_MANAGED_PROXY` or `GLOBAL_MANAGED_PROXY`. Structure is documented below.

`name` — The name of the resource, provided by the client when initially creating the resource. The name must be 1-63 characters long, and comply with RFC1035. Specifically, the name must be 1-63 characters long and match the regular expression `a-z?` which means the first character must be a lowercase letter, and all following characters must be a dash, lowercase letter, or digit, except the last character, which cannot be a dash.

`private_ip_google_access` — When enabled, VMs in this subnetwork without external IP addresses can access Google APIs and services by using Private Google Access.

`private_ipv6_google_access` — The private IPv6 google access type for the VMs in this subnet.

`purpose` — The purpose of the resource. This field can be either `PRIVATE`, `REGIONAL_MANAGED_PROXY`, `GLOBAL_MANAGED_PROXY`, `PRIVATE_SERVICE_CONNECT`, `PEER_MIGRATION`, `PRIVATE_NAT`(Beta) or `CUSTOM_HARDWARE_LINK`(Beta). A subnet with purpose set to `REGIONAL_MANAGED_PROXY` is a user-created subnetwork that is reserved for regional Envoy-based load balancers. A subnetwork in a given region with purpose set to `GLOBAL_MANAGED_PROXY` is a proxy-only subnet and is shared between all the cross-regional Envoy-based load balancers. A subnetwork with purpose set to `PRIVATE_SERVICE_CONNECT` reserves the subnet for hosting a Private Service Connect published service. A subnetwork with purpose set to `PEER_MIGRATION` is a user created subnetwork that is reserved for migrating resources from one peered network to another. A subnetwork with purpose set to `PRIVATE_NAT` is used as source range for Private NAT gateways. A subnetwork with purpose set to `CUSTOM_HARDWARE_LINK` is used by Custom Hardware Link. Note that `REGIONAL_MANAGED_PROXY` is the preferred setting for all regional Envoy load balancers. If unspecified, the purpose defaults to `PRIVATE`.

`region` — The GCP region for this subnetwork.

`resolve_subnet_mask` — 'Configures subnet mask resolution for this subnetwork.' Possible values are: `ARP_ALL_RANGES`, `ARP_PRIMARY_RANGE`, `ARP_BROADCAST_PRIMARY_RANGE`, `ARP_BROADCAST_PRIMARY_RANGE_WITH_LEARNING`.

`role` — The role of subnetwork. Currently, this field is only used when `purpose` is `REGIONAL_MANAGED_PROXY` or `GLOBAL_MANAGED_PROXY`. The value can be set to `ACTIVE` or `BACKUP`. An `ACTIVE` subnetwork is one that is currently being used for Envoy-based load balancers in a region. A `BACKUP` subnetwork is one that is ready to be promoted to `ACTIVE` or is currently draining. Possible values are: `ACTIVE`, `BACKUP`.

`secondary_ip_ranges` — An array of configurations for secondary IP ranges for VM instances contained in this subnetwork. The primary IP of such VM must belong to the primary ipCidrRange of the subnetwork. The alias IPs may belong to either primary or secondary ranges. Structure is documented below.

`send_secondary_ip_range_if_empty` — Controls the removal behavior of secondary_ip_range. When false, removing secondary_ip_range from config will not produce a diff as the provider will default to the API's value. When true, the provider will treat removing secondary_ip_range as sending an empty list of secondary IP ranges to the API. Defaults to false.

`stack_type` — The stack type for this subnet to identify whether the IPv6 feature is enabled or not. If not specified IPV4_ONLY will be used. Possible values are: `IPV4_ONLY`, `IPV4_IPV6`, `IPV6_ONLY`.

**`Subnetwork`**

A VPC network is a virtual version of the traditional physical networks that exist within and between physical data centers. A VPC network provides connectivity for your Compute Engine virtual machine (VM) instances, Container Engine containers, App Engine Flex services, and other network-related resources.

Each GCP project contains one or more VPC networks. Each VPC network is a global entity spanning all GCP regions. This global VPC network allows VM instances and other resources to communicate with each other via internal, private IP addresses.

Each VPC network is subdivided into subnets, and each subnet is contained within a single region. You can have more than one subnet in a region for a given VPC network. Each subnet has a contiguous private RFC1918 IP space. You create instances, containers, and the like in these subnets. When you create an instance, you must create it in a subnet, and the instance draws its internal IP address from that subnet.

## Address

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/compute/address.py`

**`AddressArgs`**

`address` — The static external IP address represented by this resource. The IP address must be inside the specified subnetwork, if any. Set by the API if undefined.

`address_type` — The type of address to reserve.

`Note` — if you set this argument's value as `INTERNAL` you need to leave the `network_tier` argument unset in that resource block. Default value is `EXTERNAL`. Possible values are: `INTERNAL`, `EXTERNAL`.

`description` — An optional description of this resource.

`ip_version` — The IP Version that will be used by this address. The default value is `IPV4`. Possible values are: `IPV4`, `IPV6`.

`ipv6_endpoint_type` — The endpoint type of this address, which should be VM or NETLB. This is used for deciding which type of endpoint this address can be used after the external IPv6 address reservation. Possible values are: `VM`, `NETLB`.

`labels` — Labels to apply to this address. A list of key-&gt;value pairs.

This field is non-authoritative, and will only manage the labels present in your configuration. Please refer to the field `effective_labels` for all of the labels present on the resource.

`name` — Name of the resource. The name must be 1-63 characters long, and comply with RFC1035. Specifically, the name must be 1-63 characters long and match the regular expression `a-z?` which means the first character must be a lowercase letter, and all following characters must be a dash, lowercase letter, or digit, except the last character, which cannot be a dash.

`network` — The URL of the network in which to reserve the address. This field can only be used with INTERNAL type with the VPC_PEERING and IPSEC_INTERCONNECT purposes.

`network_tier` — The networking tier used for configuring this address. If this field is not specified, it is assumed to be PREMIUM. This argument should not be used when configuring Internal addresses, because network tier cannot be set for internal traffic; it's always Premium. Possible values are: `PREMIUM`, `STANDARD`.

`prefix_length` — The prefix length if the resource represents an IP range.

`purpose` — The purpose of this resource, which can be one of the following values. * GCE_ENDPOINT for addresses that are used by VM instances, alias IP ranges, load balancers, and similar resources. * SHARED_LOADBALANCER_VIP for an address that can be used by multiple internal load balancers. * VPC_PEERING for addresses that are reserved for VPC peer networks. * IPSEC_INTERCONNECT for addresses created from a private IP range that are reserved for a VLAN attachment in an HA VPN over Cloud Interconnect configuration. These addresses are regional resources. * PRIVATE_SERVICE_CONNECT for a private network address that is used to configure Private Service Connect. Only global internal addresses can use this purpose. * SYSTEM_MANAGED for regional internal IP address that is reserved and managed internally. It can not be assigned to compute resources such as VM and internal load balancer. This should only be set when using an Internal address.

`region` — The Region in which the created address should reside. If it is not provided, the provider region is used.

`subnetwork` — The URL of the subnetwork in which to reserve the address. If an IP address is specified, it must be within the subnetwork's IP range. This field can only be used with INTERNAL type with GCE_ENDPOINT/DNS_RESOLVER purposes, or with EXTERNAL type IPv6 addresses when `ipv6_endpoint_type` is `VM` or `NETLB`.

**`Address`**

Represents an Address resource.

Each virtual machine instance has an ephemeral internal IP address and, optionally, an external IP address. To communicate between instances on the same network, you can use an instance's internal IP address. To communicate with the Internet and instances outside of the same network, you must specify the instance's external IP address.

Internal IP addresses are ephemeral and only belong to an instance for the lifetime of the instance; if the instance is deleted and recreated, the instance is assigned a new internal IP address, either by Compute Engine or by you. External IP addresses can be either ephemeral or static.

## Region disk

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/compute/region_disk.py`

**`RegionDiskArgs`**

`access_mode` — The access mode of the disk. For example: * READ_WRITE_SINGLE: The default AccessMode, means the disk can be attached to single instance in RW mode. * READ_WRITE_MANY: The AccessMode means the disk can be attached to multiple instances in RW mode. * READ_ONLY_SINGLE: The AccessMode means the disk can be attached to multiple instances in RO mode. The AccessMode is only valid for Hyperdisk disk types.

`async_primary_disk` — A nested object resource. Structure is documented below.

`create_snapshot_before_destroy` — If set to true, a snapshot of the disk will be created before it is destroyed. If your disk is encrypted with customer managed encryption keys these will be reused for the snapshot creation. The name of the snapshot by default will be ` -YYYYMMDD-HHmm`

`create_snapshot_before_destroy_prefix` — This will set a custom name prefix for the snapshot that's created when the disk is deleted.

`description` — An optional description of this resource. Provide this property when you create the resource.

`disk_encryption_key` — Encrypts the disk using a customer-supplied encryption key. After you encrypt a disk with a customer-supplied key, you must provide the same key if you use the disk later (e.g. to create a disk snapshot or an image, or to attach the disk to a virtual machine). Customer-supplied encryption keys do not protect access to metadata of the disk. If you do not provide an encryption key when creating the disk, then the disk will be encrypted using an automatically generated key and you do not need to provide a key to use the disk later. &gt;NOTE `kms_key_name` can be added or changed in place. Removing it fails at plan time. Other changes to this block recreate the disk. Structure is documented below.

`erase_windows_vss_signature` — (Optional, Beta) Specifies whether the disk restored from a source snapshot should erase Windows specific VSS signature.

`guest_os_features` — A list of features to enable on the guest operating system. Applicable only for bootable disks. Structure is documented below.

`interface` — (Optional, Beta, Deprecated) Specifies the disk interface to use for attaching this disk, which is either SCSI or NVME. The default is SCSI.

`interface` is deprecated and will be removed in a future major release. This field is no longer used and can be safely removed from your configurations; disk interfaces are automatically determined on attachment.

`labels` — Labels to apply to this disk. A list of key-&gt;value pairs.

`licenses` — Any applicable license URI.

`physical_block_size_bytes` — Physical block size of the persistent disk, in bytes. If not present in a request, a default value is used. Currently supported sizes are 4096 and 16384, other sizes may be added in the future. If an unsupported value is requested, the error message will list the supported values for the caller's project.

`provisioned_iops` — Indicates how many IOPS to provision for the disk. This sets the number of I/O operations per second that the disk can handle. Values must be between 10,000 and 120,000.

`provisioned_throughput` — Indicates how much throughput to provision for the disk. This sets the number of throughput mb per second that the disk can handle. Values must be greater than or equal to 1.

`region` — A reference to the region where the disk resides.

`size` — Size of the persistent disk, specified in GB. You can specify this field when creating a persistent disk using the sourceImage or sourceSnapshot parameter, or specify it alone to create an empty persistent disk. If you specify this field along with sourceImage or sourceSnapshot, the value of sizeGb must not be less than the size of the sourceImage or the size of the snapshot.

snapshot · The source snapshot used to create this disk. You can provide this as a partial or full URL to the resource. For example, the following are valid values: *  * projects/project/global/snapshots/snapshot * global/snapshots/snapshot

`source_image_encryption_key` — The customer-supplied encryption key of the source image. Required if the source image is protected by a customer-supplied encryption key. Structure is documented below.

`source_snapshot_encryption_key` — The customer-supplied encryption key of the source snapshot. Required if the source snapshot is protected by a customer-supplied encryption key. Structure is documented below.

`type` — URL of the disk type resource describing which disk type to use to create the disk. Provide this when creating the disk.

**`RegionDisk`**

Persistent disks are durable storage devices that function similarly to the physical disks in a desktop or a server. Compute Engine manages the hardware behind these devices to ensure data redundancy and optimize performance for you. Persistent disks are available as either standard hard disk drives (HDD) or solid-state drives (SSD).

Persistent disks are located independently from your virtual machine instances, so you can detach or move persistent disks to keep your data even after you delete your instances. Persistent disk performance scales automatically with size, so you can resize your existing persistent disks or add more persistent disks to an instance to meet your performance and storage space requirements.

Add a persistent disk to your instance when you need reliable and affordable storage with consistent performance characteristics.

All arguments marked as write-only values will not be stored in the state: `disk_encryption_key.raw_key_wo`, `disk_encryption_key.rsa_encrypted_key_wo`.

## Bucket

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/storage/bucket.py`

**`BucketArgs`**

`autoclass` — The bucket's Autoclass configuration. Structure is documented below.

`cors` — The bucket's Cross-Origin Resource Sharing (CORS) configuration. Multiple blocks of this type are permitted. Structure is documented below.

`custom_placement_config` — The bucket's custom location configuration, which specifies the individual regions that comprise a dual-region bucket. If the bucket is designated a single or multi-region, the parameters are empty. Structure is documented below.

`default_event_based_hold` — Whether or not to automatically apply an eventBasedHold to new objects added to the bucket.

`enable_object_retention` — Enables object retention on a storage bucket.

`encryption` — The bucket's encryption configuration. Structure is documented below.

`force_destroy` — When true, before deleting a bucket, delete all objects within the bucket, or Anywhere Caches caching data for that bucket. Otherwise, buckets with objects/caches will fail. Anywhere Cache requires additional permissions to interact with and will be assumed not present when the provider is not permissioned, attempting to delete the bucket anyways. This may result in the objects in the bucket getting destroyed but not the bucket itself if there is a cache in use with the bucket. Force deletion may take a long time to delete buckets with lots of objects or with any Anywhere Caches (80m+).

`hierarchical_namespace` — The bucket's hierarchical namespace policy, which defines the bucket capability to handle folders in logical structure. Structure is documented below. To use this configuration, `uniform_bucket_level_access` must be enabled on bucket.

`ip_filter` — The bucket IP filtering configuration. Specifies the network sources that can access the bucket, as well as its underlying objects. Structure is documented below.

`labels` — A map of key/value label pairs to assign to the bucket.

`lifecycle_rules` — The bucket's Lifecycle Rules configuration. Multiple blocks of this type are permitted. Structure is documented below.

`logging` — The bucket's Access & Storage Logs configuration. Structure is documented below.

`name` — The name of the bucket. Bucket names must be in lowercase and no more than 63 characters long. You can find the complete list of bucket naming rules here.

`public_access_prevention` — Prevents public access to a bucket. Acceptable values are "inherited" or "enforced". If "inherited", the bucket uses public access prevention only if the bucket is subject to the public access prevention organization policy constraint. Defaults to "inherited".

`requester_pays` — Enables Requester Pays on a storage bucket.

`retention_policy` — Configuration of the bucket's data retention policy for how long objects in the bucket should be retained. Structure is documented below.

`rpo` — The recovery point objective for cross-region replication of the bucket. Applicable only for dual and multi-region buckets. `"DEFAULT"` sets default replication. `"ASYNC_TURBO"` value enables turbo replication, valid for dual-region buckets only. See Turbo Replication for more information. If rpo is not specified at bucket creation, it defaults to `"DEFAULT"` for dual and multi-region buckets. NOTE If used with single-region bucket, It will throw an error.

`soft_delete_policy` — The bucket's soft delete policy, which defines the period of time that soft-deleted objects will be retained, and cannot be permanently deleted. If the block is not provided, Server side value will be kept which means removal of block won't generate any terraform change. Structure is documented below.

`storage_class` — The Storage Class of the new bucket. Supported values include: `STANDARD`, `MULTI_REGIONAL`, `REGIONAL`, `NEARLINE`, `COLDLINE`, `ARCHIVE`.

`uniform_bucket_level_access` — Enables Uniform bucket-level access access to a bucket.

`versioning` — The bucket's Versioning configuration. Structure is documented below.

`website` — Configuration if the bucket acts as a website. Structure is documented below.

**`Bucket`**

Creates a new bucket in Google cloud storage service (GCS). Once a bucket has been created, its location can't be changed.

If the project id is not set on the resource or in the provider block it will be dynamically determined which will require enabling the compute api.

## Bucket object

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/storage/bucket_object.py`

**`BucketObjectArgs`**

`bucket` — The name of the containing bucket.

`cache_control` — Cache-Control directive to specify caching behavior of object data. If omitted and object is accessible to all anonymous users, the default will be public, max-age=3600

`content` — Data as `string` to be uploaded. Must be defined if `source` is not. Note: The `content` field is marked as sensitive.

`content_disposition` — Content-Disposition of the object data.

`content_encoding` — Content-Encoding of the object data.

`content_language` — Content-Language of the object data.

`content_type` — Content-Type of the object data. Defaults to "application/octet-stream" or "text/plain; charset=utf-8".

`contexts` — Contexts attached to an object, in key-value pairs.

`customer_encryption` — Enables object encryption with Customer-Supplied Encryption Key (CSEK). Google documentation about CSEK. Structure is documented below.

`detect_md5hash` — Detect changes to local file or changes made outside of Terraform to the file stored on the server. MD5 hash of the data, encoded using base64. This field is not present for composite objects.

For dynamically populated files or objects, `detect_md5hash` cannot track or detect changes and will not trigger updates to the objects in the bucket. Please use `source_md5hash` instead.

`event_based_hold` — Whether an object is under event-based hold. Event-based hold is a way to retain objects until an event occurs, which is signified by the hold's release (i.e. this value is set to false). After being released (set to false), such objects will be subject to bucket-level retention (if any).

`force_empty_content_type` — When set to true, it ensure the object's Content-Type is empty.

`kms_key_name` — The resource name of the Cloud KMS key that will be used to encrypt the object.

`metadata` — User-provided metadata, in key/value pairs.

`name` — The name of the object. If you're interpolating the name of this object, see `output_name` instead.

`retention` — The object retention settings for the object. The retention settings allow an object to be retained until a provided date. Structure is documented below.

`source` — A path to the data you want to upload. Must be defined if `content` is not.

`source_md5hash` — User-provided md5hash to trigger replacement of object in storage bucket, Must be Base 64 MD5 hash of the object data. The usual way to set this is filemd5("file.zip"), where "file.zip" is the local filename

`storage_class` — The StorageClass of the new bucket object. Supported values include: `MULTI_REGIONAL`, `REGIONAL`, `NEARLINE`, `COLDLINE`, `ARCHIVE`. If not provided, this defaults to the bucket's default storage class or to a standard class.

`temporary_hold` — Whether an object is under temporary hold. While this flag is set to true, the object is protected against deletion and overwrites.

**`BucketObject`**

Creates a new object inside an existing bucket in Google cloud storage service (GCS). ACLs can be applied using the `storage.ObjectACL` resource.

This resource does not support import.

## Service

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/cloudrunv2/service.py`

**`ServiceArgs`**

`location` — The location of the cloud run service

`template` — The template used to create revisions for this Service. Structure is documented below.

`annotations` — Unstructured key value map that may be set by external tools to store and arbitrary metadata. They are not queryable and should be preserved when modifying objects. Cloud Run API v2 does not support annotations with `run.googleapis.com`, `cloud.googleapis.com`, `serving.knative.dev`, or `autoscaling.knative.dev` namespaces, and they will be rejected in new resources. All system annotations in v1 now have a corresponding field in v2 Service. This field follows Kubernetes annotations' namespacing, limits, and rules. Note: This field is non-authoritative, and will only manage the annotations present in your configuration. Please refer to the field `effective_annotations` for all of the annotations present on the resource.

`binary_authorization` — Settings for the Binary Authorization feature. Structure is documented below.

`build_config` — Configuration for building a Cloud Run function. Structure is documented below.

`client` — Arbitrary identifier for the API client.

`client_version` — Arbitrary version identifier for the API client.

`default_uri_disabled` — Disables public resolution of the default URI of this service.

`deletion_protection` — Whether Terraform will be prevented from destroying the service. Defaults to true. When a`terraform destroy` or `pulumi up` would delete the service, the command will fail if this field is not set to false in Terraform state. When the field is set to true or unset in Terraform state, a `pulumi up` or `terraform destroy` that would delete the service will fail. When the field is set to false, deleting the service is allowed.

`description` — User-provided description of the Service. This field currently has a 512-character limit.

`functional_type` — (Optional, Beta) The functional type of the Service. Declares the primary purpose of the workload so that it can be registered with Agent Platform. Once set, this field cannot be changed or unset. A Service with `FUNCTIONAL_TYPE_AGENT` must also set `template.workload_identity_config.identity_type` to `IDENTITY_TYPE_AGENT_IDENTITY`. Possible values are: `FUNCTIONAL_TYPE_AGENT`, `FUNCTIONAL_TYPE_MCP_SERVER`.

`iap_enabled` — Used to enable/disable IAP for the cloud-run service.

`ingress` — Provides the ingress settings for this Service. On output, returns the currently observed ingress settings, or INGRESS_TRAFFIC_UNSPECIFIED if no revision is active. Possible values are: `INGRESS_TRAFFIC_ALL`, `INGRESS_TRAFFIC_INTERNAL_ONLY`, `INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER`.

`invoker_iam_disabled` — Disables IAM permission check for run.routes.invoke for callers of this service. For more information, visit

`labels` — Unstructured key value map that can be used to organize and categorize objects. User-provided labels are shared with Google's billing system, so they can be used to filter, or break down billing charges by team, component, environment, state, etc. For more information, visit or Cloud Run API v2 does not support labels with `run.googleapis.com`, `cloud.googleapis.com`, `serving.knative.dev`, or `autoscaling.knative.dev` namespaces, and they will be rejected. All system labels in v1 now have a corresponding field in v2 Service. Note: This field is non-authoritative, and will only manage the labels present in your configuration. Please refer to the field `effective_labels` for all of the labels present on the resource.

`launch_stage` — The launch stage as defined by Google Cloud Platform Launch Stages. Cloud Run supports ALPHA, BETA, and GA. If no value is specified, GA is assumed. Set the launch stage to a preview stage on input to allow use of preview features in that stage. On read (or output), describes whether the resource uses preview features. For example, if ALPHA is provided as input, but only BETA and GA-level features are used, this field will be BETA on output. Possible values are: `UNIMPLEMENTED`, `PRELAUNCH`, `EARLY_ACCESS`, `ALPHA`, `BETA`, `GA`, `DEPRECATED`.

`multi_region_settings` — Settings for creating a Multi-Region Service. Make sure to use region = 'global' when using them. For more information, visit Structure is documented below.

`name` — Name of the Service.

`scaling` — Scaling settings that apply to the whole service Structure is documented below.

`ssh_enabled` — Enables SSH access to the Service.

`traffics` — Specifies how to distribute traffic over a collection of Revisions belonging to the Service. If traffic is empty or not provided, defaults to 100% traffic to the latest Ready Revision. Structure is documented below.

**`Service`**

Service acts as a top-level container that manages a set of configurations and revision templates which implement a network service. Service exists to provide a singular abstraction which can be access controlled, reasoned about, and which encapsulates software lifecycle decisions such as rollout policy and team resource ownership.

## Cluster

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/container/cluster.py`

**`ClusterArgs`**

`addons_config` — The configuration for addons supported by GKE. Structure is documented below.

`allow_net_admin` — Enable NET_ADMIN for the cluster. Defaults to `false`. This field should only be enabled for Autopilot clusters (`enable_autopilot` set to `true`).

`anonymous_authentication_config` — Configuration for anonymous authentication restrictions. Structure is documented below.

`authenticator_groups_config` — Configuration for the Google Groups for GKE feature. Structure is documented below.

`autopilot_cluster_policy_config` — Per-cluster configuration of Autopilot cluster policies in GKE clusters. This field can only be configured in non Autopilot clusters. Structure is documented below.

`autopilot_privileged_admissions` — The customer allowlist Cloud Storage paths for the cluster. These paths are used with the `--autopilot-privileged-admission` flag to authorize privileged workloads in Autopilot clusters. See the Cluster API's PrivilegedAdmissionConfig documentation for more details.

`binary_authorization` — Configuration options for the Binary Authorization feature. Structure is documented below.

`cluster_autoscaling` — Per-cluster configuration of Node Auto-Provisioning with Cluster Autoscaler to automatically adjust the size of the cluster and create/delete node pools based on the current needs of the cluster's workload. See the guide to using Node Auto-Provisioning for more details. Structure is documented below.

`cluster_ipv4_cidr` — The IP address range of the Kubernetes pods in this cluster in CIDR notation (e.g. `10.96.0.0/14`). Leave blank to have one automatically chosen or specify a `/14` block in `10.0.0.0/8`. This field will default a new cluster to routes-based, where `ip_allocation_policy` is not defined.

`confidential_nodes` — Configuration for Confidential Nodes feature. Structure is documented below documented below.

`control_plane_endpoints_config` — Configuration for all of the cluster's control plane endpoints. Structure is documented below.

`cost_management_config` — Configuration for the Cost Allocation feature. Structure is documented below.

`database_encryption` — Structure is documented below.

`datapath_provider` — The desired datapath provider for this cluster. This is set to `LEGACY_DATAPATH` by default, which uses the IPTables-based kube-proxy implementation. Set to `ADVANCED_DATAPATH` to enable Dataplane v2.

`dataplane_optimization_mode` — The dataplane optimization mode for the cluster. Possible values: `SCALE_OPTIMIZED`.

`default_max_pods_per_node` — The default maximum number of pods per node in this cluster. This doesn't work on "routes-based" clusters, clusters that don't have IP Aliasing enabled. See the official documentation for more information.

`default_snat_status` — GKE SNAT DefaultSnatStatus contains the desired state of whether default sNAT should be disabled on the cluster, API doc. Structure is documented below

`deletion_policy` — (Optional) Whether Terraform will be prevented from destroying the resource. Defaults to "DELETE". When a 'terraform destroy' or 'pulumi up' would delete the resource, the command will fail if this field is set to "PREVENT" in Terraform state. When set to "ABANDON", the command will remove the resource from Terraform management without updating or deleting the resource in the API. When set to "DELETE", deleting the resource is allowed.

`deletion_protection` — Whether Terraform will be prevented from destroying the cluster. Deleting this cluster via `terraform destroy` or `pulumi up` will only succeed if this field is `false` in the Terraform state.

`description` — Description of the cluster.

`desired_emulated_version` — The desired emulated version for the cluster. Used to complete a rollback-safe upgrade after a soak period. Must be in major.minor format (e.g., "1.31"). To complete the upgrade declaratively, set this field to the target minor version. Removing this field from your configuration will not trigger completion.

`disable_l4_lb_firewall_reconciliation` — Disable L4 load balancer VPC firewalls to enable firewall policies.

`dns_config` — Configuration for Using Cloud DNS for GKE. Structure is documented below.

`enable_autopilot` — Enable Autopilot for this cluster. Defaults to `false`. Note that when this option is enabled, certain features of Standard GKE are not available. See the official documentation for available features.

`enable_cilium_clusterwide_network_policy` — Whether CiliumClusterWideNetworkPolicy is enabled on this cluster. Defaults to false.

`enable_fqdn_network_policy` — Whether FQDN Network Policy is enabled on this cluster. Users who enable this feature for existing Standard clusters must restart the GKE Dataplane V2 `anetd` DaemonSet after enabling it. See the Enable FQDN Network Policy in an existing cluster for more information.

`enable_intranode_visibility` — Whether Intra-node visibility is enabled for this cluster. This makes same node pod to pod traffic visible for VPC network.

`enable_k8s_beta_apis` — Configuration for Kubernetes Beta APIs. Structure is documented below.

`enable_kubernetes_alpha` — Whether to enable Kubernetes Alpha features for this cluster. Note that when this option is enabled, the cluster cannot be upgraded and will be automatically deleted after 30 days.

`enable_l4_ilb_subsetting` — Whether L4ILB Subsetting is enabled for this cluster.

`enable_legacy_abac` — Whether the ABAC authorizer is enabled for this cluster. When enabled, identities in the system, including service accounts, nodes, and controllers, will have statically granted permissions beyond those provided by the RBAC configuration or IAM. Defaults to `false`

`enable_multi_networking` — Whether multi-networking is enabled for this cluster.

`enable_shielded_nodes` — Enable Shielded Nodes features on all nodes in this cluster. Defaults to `true`.

`enable_tpu` — Whether to enable Cloud TPU resources in this cluster. See the official documentation.

`fleet` — Fleet configuration for the cluster. Structure is documented below.

`gateway_api_config` — Configuration for GKE Gateway API controller. Structure is documented below.

`gke_auto_upgrade_config` — Configuration options for the auto-upgrade patch type feature, which provide more control over the speed of automatic upgrades of your GKE clusters. Structure is documented below.

`identity_service_config` ·. Structure is documented below.

`ignore_node_count_changes` — Whether to ignore external changes (drift) to the GKE node count (e.g. from GKE autoscaling). Setting this to `true` skips querying Compute Engine Instance Group Managers (IGMs) to determine the current node count on read, which can save API quota and speed up plans on large clusters. Unlike Terraform core's `lifecycle { ignore_changes = [node_count] }`, this allows configuration-driven scaling updates in your HCL while still ignoring runtime autoscaling drift.

## Database instance

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/sql/database_instance.py`

**`DatabaseInstanceArgs`**

`database_version` — The MySQL, PostgreSQL or SQL Server version to use. Supported values include `MYSQL_5_6`, `MYSQL_5_7`, `MYSQL_8_0`, `MYSQL_8_4`, `POSTGRES_9_6`,`POSTGRES_10`, `POSTGRES_11`, `POSTGRES_12`, `POSTGRES_13`, `POSTGRES_14`, `POSTGRES_15`, `POSTGRES_16`, `POSTGRES_17`, `POSTGRES_18`, `SQLSERVER_2022_STANDARD`, `SQLSERVER_2022_ENTERPRISE`, `SQLSERVER_2022_EXPRESS`, `SQLSERVER_2022_WEB`, `SQLSERVER_2025_STANDARD`, `SQLSERVER_2025_ENTERPRISE`, `SQLSERVER_2025_EXPRESS`, `SQLSERVER_2025_WEB`. Database Version Policies includes an up-to-date reference of supported versions.

`backupdr_backup` — The backupdr_backup needed to restore the database to a backup run. This field will cause the provider to trigger the database to restore from the backup run indicated. The configuration is detailed below. NOTE: Restoring from a backup is an imperative action and not recommended via this provider. Adding or modifying this block during resource creation/update will trigger the restore action after the resource is created/updated.

`blue_green_deployment` — The configuration for a Cloud SQL Blue-Green Deployment on this instance. The configuration is detailed below. &gt; WARNING: Because `blue_green_deployment` is authoritatively managed by Terraform on the primary instance resource, if a Blue-Green Deployment is created on this instance outside of Terraform (for example, via `gcloud` or the Cloud Console) and the `blue_green_deployment` block is not present in your Terraform configuration, running `pulumi up` will delete the out-of-band Blue-Green Deployment along with its green target instance.

`clone` — The context needed to create this instance as a clone of another instance. When this field is set during resource creation, this provider will attempt to clone another instance as indicated in the context. The configuration is detailed below.

`database_center_integration` — The Database Center integration control. Supported values include `ENABLED` and `DISABLED`.

`deletion_protection` — Whether or not to allow the provider to destroy the instance. Unless this field is set to false in state, a `destroy` or `update` command that deletes the instance will fail. Defaults to `true`.

This flag only protects instances from deletion within Pulumi. To protect your instances from accidental deletion across all surfaces (API, gcloud, Cloud Console and Pulumi), use the API flag `settings.deletion_protection_enabled`.

`encryption_confidential_mode` — Enables Confidential Mode on Hyperdisk storage for enhanced security. Only supported on C4A instances.

`encryption_key_name` — The full path to the encryption key used for the CMEK disk encryption. Setting up disk encryption currently requires manual steps outside of this provider. The provided key must be in the same region as the SQL instance. In order to use this feature, a special kind of service account must be created and granted permission on this key. This step can currently only be done manually, please see this step. That service account needs the `Cloud KMS &gt; Cloud KMS CryptoKey Encrypter/Decrypter` role on your key - please see this step.

`enforce_new_sql_network_architecture` — Whether to enforce the new SQL network architecture. By default, new Cloud SQL instances created in projects created after August 2021 use the new network architecture. This follows the gcloud pattern where the flag is an irreversible opt-in. See official documentation for more details.

`final_backup_description` — The description of final backup. Only set this field when `final_backup_config.enabled` is true.

`include_replicas_for_major_version_upgrade` — When this parameter is set to `true`, Cloud SQL instances can perform in-place major version upgrades of read replicas along with the primary instance when `database_version` is updated. This is an input-only field that is not persisted in the API and only takes effect during a major version upgrade.

`instance_type` — The type of the instance. See API reference for SqlInstanceType for supported values.

`maintenance_version` — The current software version on the instance. This attribute can not be set during creation. Refer to `available_maintenance_versions` attribute to see what `maintenance_version` are available for upgrade. When this attribute gets updated, it will cause an instance restart. Setting a `maintenance_version` value that is older than the current one on the instance will be ignored.

`master_instance_name` — The name of the existing instance that will act as the master in the replication setup. Note, this requires the master to have `binary_log_enabled` set, as well as existing backups.

`name` — The name of the instance. If the name is left blank, the provider will randomly generate one when the instance is first created. This is done because after a name is used, it cannot be reused for up to one week.

`node_count` — For a read pool instance, the number of nodes in the read pool. For read pools with auto scaling enabled, this field is read only.

`point_in_time_restore_context` — The point_in_time_restore_context needed for performing a point-in-time recovery of an instance managed by Google Cloud Backup and Disaster Recovery. This field will cause Terraform to trigger the database to restore to a point in time indicated. The configuration is detailed below. NOTE: Restoring from a backup is an imperative action and not recommended via this provider. Adding or modifying this block during resource creation/update will trigger the restore action after the resource is created/updated.

`region` — The region the instance will sit in. If a region is not provided in the resource definition, the provider region will be used instead.

`replica_configuration` — The configuration for replication. The configuration is detailed below.

`replica_names` — List of replica names. Can be updated.

`replication_cluster` — A primary instance and disaster recovery replica pair. Applicable to MySQL and PostgreSQL. This field can be set if the primary has psa_write_endpoint set or both the primary and replica are created.

`restore_backup_context` — The context needed to restore the database to a backup run. This field will cause the provider to trigger the database to restore from the backup run indicated. The configuration is detailed below. NOTE: Restoring from a backup is an imperative action and not recommended via this provider. Adding or modifying this block during resource creation/update will trigger the restore action after the resource is created/updated.

## Topic

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/pubsub/topic.py`

**`TopicArgs`**

`ingestion_data_source_settings` — Settings for ingestion from a data source into this topic. Structure is documented below.

`kms_key_name` — The resource name of the Cloud KMS CryptoKey to be used to protect access to messages published on this topic. Your project's PubSub service account (`service- @gcp-sa-pubsub.iam.gserviceaccount.com`) must have `roles/cloudkms.cryptoKeyEncrypterDecrypter` to use this feature. The expected format is `projects/*/locations/*/keyRings/*/cryptoKeys/*`

`labels` — A set of key/value label pairs to assign to this Topic.

`message_retention_duration` — Indicates the minimum duration to retain a message after it is published to the topic. If this field is set, messages published to the topic in the last messageRetentionDuration are always available to subscribers. For instance, it allows any attached subscription to seek to a timestamp that is up to messageRetentionDuration in the past. If this field is not set, message retention is controlled by settings on individual subscriptions. The rotation period has the format of a decimal number, followed by the letter `s` (seconds). Cannot be more than 31 days or less than 10 minutes.

`message_storage_policy` — Policy constraining the set of Google Cloud Platform regions where messages published to the topic may be stored. If not present, then no constraints are in effect. Structure is documented below.

`message_transforms` — Transforms to be applied to messages published to the topic. Transforms are applied in the order specified. Structure is documented below.

`name` — Name of the topic.

`schema_settings` — Settings for validating messages published against a schema. Structure is documented below.

**`Topic`**

A named resource to which messages are sent by publishers.

You can retrieve the email of the Google Managed Pub/Sub Service Account used for forwarding by using the `projects.ServiceIdentity` resource.

## Subscription

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/pubsub/subscription.py`

**`SubscriptionArgs`**

`ack_deadline_seconds` — This value is the maximum time after a subscriber receives a message before the subscriber should acknowledge the message. After message delivery but before the ack deadline expires and before the message is acknowledged, it is an outstanding message and will not be delivered again during that time (on a best-effort basis). For pull subscriptions, this value is used as the initial value for the ack deadline. To override this value for a given message, call subscriptions.modifyAckDeadline with the corresponding ackId if using pull. The minimum custom deadline you can specify is 10 seconds. The maximum custom deadline you can specify is 600 seconds (10 minutes). If this parameter is 0, a default value of 10 seconds is used. For push delivery, this value is also used to set the request timeout for the call to the push endpoint. If the subscriber never acknowledges the message, the Pub/Sub system will eventually redeliver the message.

`bigquery_config` — If delivery to BigQuery is used with this subscription, this field is used to configure it. Only one of pushConfig, bigqueryConfig, cloudStorageConfig, or bigtableConfig can be set. If none of them are set, then the subscriber will pull and ack messages using API methods. Structure is documented below.

`bigtable_config` — If delivery to Bigtable is used with this subscription, this field is used to configure it. Only one of pushConfig, bigqueryConfig, cloudStorageConfig, or bigtableConfig can be set. If none of them are set, then the subscriber will pull and ack messages using API methods. Structure is documented below.

`cloud_storage_config` — If delivery to Cloud Storage is used with this subscription, this field is used to configure it. Only one of pushConfig, bigqueryConfig, cloudStorageConfig, or bigtableConfig can be set. If none of them are set, then the subscriber will pull and ack messages using API methods. Structure is documented below.

`enable_exactly_once_delivery` — If `true`, Pub/Sub provides the following guarantees for the delivery of a message with a given value of messageId on this Subscriptions': - The message sent to a subscriber is guaranteed not to be resent before the message's acknowledgement deadline expires. - An acknowledged message will not be resent to a subscriber. Note that subscribers may still receive multiple copies of a message when `enable_exactly_once_delivery` is true if the message was published multiple times by a publisher client. These copies are considered distinct by Pub/Sub and have distinct messageId values

`enable_message_ordering` — If `true`, messages published with the same orderingKey in PubsubMessage will be delivered to the subscribers in the order in which they are received by the Pub/Sub system. Otherwise, they may be delivered in any order.

`expiration_policy` — A policy that specifies the conditions for this subscription's expiration. A subscription is considered active as long as any connected subscriber is successfully consuming messages from the subscription or is issuing operations on the subscription. If expirationPolicy is not set, a default policy with ttl of 31 days will be used. If it is set but ttl is "", the resource never expires. The minimum allowed value for expirationPolicy.ttl is 1 day. Structure is documented below.

`filter` — The subscription only delivers the messages that match the filter. Pub/Sub automatically acknowledges the messages that don't match the filter. You can filter messages by their attributes. The maximum length of a filter is 256 bytes. After creating the subscription, you can't modify the filter.

`labels` — A set of key/value label pairs to assign to this Subscription.

`message_retention_duration` — How long to retain unacknowledged messages in the subscription's backlog, from the moment a message is published. If retain_acked_messages is true, then this also configures the retention of acknowledged messages, and thus configures how far back in time a subscriptions.seek can be done. Defaults to 7 days. Cannot be more than 31 days (`"2678400s"`) or less than 10 minutes (`"600s"`). A duration in seconds with up to nine fractional digits, terminated by 's'. Example: `"600.5s"`.

`name` — Name of the subscription.

`push_config` — If push delivery is used with this subscription, this field is used to configure it. An empty pushConfig signifies that the subscriber will pull and ack messages using API methods. Structure is documented below.

`retain_acked_messages` — Indicates whether to retain acknowledged messages. If `true`, then messages are not expunged from the subscription's backlog, even if they are acknowledged, until they fall out of the messageRetentionDuration window.

`retry_policy` — A policy that specifies how Pub/Sub retries message delivery for this subscription. If not set, the default retry policy is applied. This generally implies that messages will be retried as soon as possible for healthy subscribers. RetryPolicy will be triggered on NACKs or acknowledgement deadline exceeded events for a given message Structure is documented below.

**`Subscription`**

A named resource representing the stream of messages from a single, specific topic, to be delivered to the subscribing application.

## Dataset

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/bigquery/dataset.py`

**`DatasetArgs`**

`dataset_id` — A unique ID for this dataset, without the project name. The ID must contain only letters (a-z, A-Z), numbers (0-9), or underscores (_). The maximum length is 1,024 characters.

`accesses` — An array of objects that define dataset access for one or more entities. Structure is documented below.

`default_collation` — Defines the default collation specification of future tables created in the dataset. If a table is created in this dataset without table-level default collation, then the table inherits the dataset default collation, which is applied to the string fields that do not have explicit collation specified. A change to this field affects only tables created afterwards, and does not alter the existing tables. The following values are supported: - 'und:ci': undetermined locale, case insensitive. - '': empty string. Default to case-sensitive behavior.

`default_encryption_configuration` — The default encryption key for all tables in the dataset. Once this property is set, all newly-created partitioned tables in the dataset will have encryption key set to this value, unless table creation request (or query) overrides the key. Structure is documented below.

`default_partition_expiration_ms` — The default partition expiration for all partitioned tables in the dataset, in milliseconds. Once this property is set, all newly-created partitioned tables in the dataset will have an `expirationMs` property in the `timePartitioning` settings set to this value, and changing the value will only affect new tables, not existing ones. The storage in a partition will have an expiration time of its partition time plus this value. Setting this property overrides the use of `defaultTableExpirationMs` for partitioned tables: only one of `defaultTableExpirationMs` and `defaultPartitionExpirationMs` will be used for any new partitioned table. If you provide an explicit `timePartitioning.expirationMs` when creating or updating a partitioned table, that value takes precedence over the default partition expiration time indicated by this property.

`default_rounding_mode` — Defines the default rounding mode specification of new tables created within this dataset. During table creation, if this field is specified, the table within this dataset will inherit the default rounding mode of the dataset. Setting the default rounding mode on a table overrides this specification. Existing tables in the dataset are unaffected. If columns are defined during that table creation, they will immediately inherit the table's default rounding mode, unless otherwise specified. Possible values are: `ROUND_HALF_AWAY_FROM_ZERO`, `ROUND_HALF_EVEN`.

`default_table_expiration_ms` — The default lifetime of all tables in the dataset, in milliseconds. The minimum value is 3600000 milliseconds (one hour). Once this property is set, all newly-created tables in the dataset will have an `expirationTime` property set to the creation time plus the value in this property, and changing the value will only affect new tables, not existing ones. When the `expirationTime` for a given table is reached, that table will be deleted automatically. If a table's `expirationTime` is modified or removed before the table expires, or if you provide an explicit `expirationTime` when creating a table, that value takes precedence over the default expiration time indicated by this property.

`delete_contents_on_destroy` — If set to `true`, delete all the tables in the dataset when destroying the resource; otherwise, destroying the resource will fail if tables are present.

`description` — A user-friendly description of the dataset

`external_catalog_dataset_options` — Options defining open source compatible datasets living in the BigQuery catalog. Contains metadata of open source database, schema or namespace represented by the current dataset. Structure is documented below.

`external_dataset_reference` — Information about the external metadata storage where the dataset is defined. Structure is documented below.

`friendly_name` — A descriptive name for the dataset

`is_case_insensitive` — TRUE if the dataset and its table names are case-insensitive, otherwise FALSE. By default, this is FALSE, which means the dataset and its table names are case-sensitive. This field does not affect routine references.

`labels` — The labels associated with this dataset. You can use these to organize and group your datasets.

`location` — The geographic location where the dataset should reside. See official docs. There are two types of locations, regional or multi-regional. A regional location is a specific geographic place, such as Tokyo, and a multi-regional location is a large geographic area, such as the United States, that contains at least two geographic places. The default value is multi-regional location `US`. Changing this forces a new resource to be created.

`max_time_travel_hours` — Defines the time travel window in hours. The value can be from 48 to 168 hours (2 to 7 days).

`resource_tags` — The tags attached to this table. Tag keys are globally unique. Tag key is expected to be in the namespaced format, for example "123456789012/environment" where 123456789012 is the ID of the parent organization or project resource for this tag key. Tag value is expected to be the short name, for example "Production". See Tag definitions for more details.

`storage_billing_model` — Specifies the storage billing model for the dataset. Set this flag value to LOGICAL to use logical bytes for storage billing, or to PHYSICAL to use physical bytes instead. LOGICAL is the default if this flag isn't specified.

**`Dataset`**

Datasets allow you to organize and control access to your tables.

You must specify the role field using the legacy format `OWNER` instead of `roles/bigquery.dataOwner`. The API does accept both formats but it will always return the legacy format which results in Terraform showing permanent diff on each plan and apply operation.

## Table

[Source · pulumi-gcp 10.6.0](https://pypi.org/project/pulumi-gcp/10.6.0/)

Module file · `pulumi_gcp/bigquery/table.py`

**`TableArgs`**

`dataset_id` — The dataset ID to create the table in. Changing this forces a new resource to be created.

`table_id` — A unique ID for the resource. Changing this forces a new resource to be created.

`biglake_configuration` — Specifies the configuration of a BigLake managed table. Structure is documented below

`clusterings` — Specifies column names to use for data clustering. Up to four top-level columns are allowed, and should be specified in descending priority order.

`deletion_protection` — Whether or not to allow the provider to destroy the instance. Unless this field is set to false in state, a `=destroy` or `=update` that would delete the instance will fail.

`encryption_configuration` — Specifies how the table should be encrypted. If left blank, the table will be encrypted with a Google-managed key; that process is transparent to the user. Structure is documented below.

`expiration_time` — The time when this table expires, in milliseconds since the epoch. If not present, the table will persist indefinitely. Expired tables will be deleted and their storage reclaimed.

`external_catalog_table_options` — Options defining open source compatible table. Structure is documented below.

`external_data_configuration` — Describes the data format, location, and other properties of a table stored outside of BigQuery. By defining these properties, the data source can then be queried as if it were a standard BigQuery table. Structure is documented below.

`friendly_name` — A descriptive name for the table.

`ignore_auto_generated_schema` — If true, Terraform will prevent columns added by the server(e.g. hive partitioned columns) in schema from showing diff.

`ignore_schema_changes` — A list of fields which would act non-authoritative for each column in schema. NOTE: Right now only `dataPolicies` field is supported(others might be supported in the future). It means that any `dataPolicies` updated outside terraform will be ignored if this option is used. If there is no policy in config for a column but there are in live state, the policy will persist. If the policy in config is updated, it will override the policy in the live state. Other fields like `description` for a column will keep behaving as they are(authoritatively).

`labels` — A mapping of labels to assign to the resource.

`materialized_view` — If specified, configures this table as a materialized view. Structure is documented below.

`max_staleness` — The maximum staleness of data that could be returned when the table (or stale MV) is queried. Staleness encoded as a string encoding of SQL IntervalValue type.

`range_partitioning` — If specified, configures range-based partitioning for this table. Structure is documented below.

`require_partition_filter` — If set to true, queries over this table require a partition filter that can be used for partition elimination to be specified.

`schema` — A JSON schema for the table.

Because this field expects a JSON string, any changes to the string will create a diff, even if the JSON itself hasn't changed. If the API returns a different value for the same schema, e.g. it switched the order of values or replaced a field data type (`STRUCT` with `RECORD`, `DECIMAL` with `NUMERIC`, etc.), we currently cannot suppress the recurring diff this causes. As a workaround, we recommend using the schema as returned by the API.

If you use `external_data_configuration` documented below and do not set `external_data_configuration.connection_id`, schemas must be specified with `external_data_configuration.schema`. Otherwise, schemas must be specified with this top-level field.

`schema_foreign_type_info` — Specifies metadata of the foreign data type definition in field schema. Structure is documented below.

`table_constraints` — Defines the primary key and foreign keys. Structure is documented below.

`table_metadata_view` — Specifies the view that determines which table information is returned. By default, basic table information and storage statistics (`STORAGE_STATS`) are returned. Possible values are `TABLE_METADATA_VIEW_UNSPECIFIED`, `BASIC`, `STORAGE_STATS`, and `FULL`.

`table_replication_info` — Replication info of a table created using "AS REPLICA" DDL like: `CREATE MATERIALIZED VIEW mv1 AS REPLICA OF src_mv`. Structure is documented below.

`time_partitioning` — If specified, configures time-based partitioning for this table. Structure is documented below.

`view` — If specified, configures this table as a view. Structure is documented below.

**`Table`**

Creates a table resource in a dataset for Google BigQuery.

On newer versions of the provider, you must explicitly set `deletion_protection=false` (and run `pulumi update` to write the field to state) in order to destroy an instance. It is recommended to not set this field (or set it to true) until you're ready to destroy.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi-gcp 10.6.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
