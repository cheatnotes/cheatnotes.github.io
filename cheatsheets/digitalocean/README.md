# DigitalOcean Cheat Sheet

Export Droplet inventory with doctl and flag machines outside the active state.

## DigitalOcean commands

Use doctl with a restricted token and a lab context. Set DROPLET_ID to a numeric Droplet ID, and replace example database, app and cluster IDs. Powering off a Droplet does not stop its billing.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://docs.digitalocean.com/reference/doctl/) · 32 commands

### Account and planning

**Check** · Confirm the client build before troubleshooting unsupported options.

```bash
doctl version
```

**Change** · Create a named account context through the interactive token prompt.

```bash
doctl auth init --context lab
```

**Check** · See available contexts and the active selection.

```bash
doctl auth list
```

**Change** · Switch future calls to the lab token.

```bash
doctl auth switch --context lab
```

**Check** · Confirm the account and current limits.

```bash
doctl account get
```

**Check** · Map project names to IDs before checking assignments.

```bash
doctl projects list
```

**Check** · Check enabled regions and supported features.

```bash
doctl compute region list
```

**Check** · Compare memory, transfer allowances and advertised compute costs.

```bash
doctl compute size list
```

**Check** · Find distribution slugs accepted by Droplet creation.

```bash
doctl compute image list-distribution
```

**Check** · Confirm registered key fingerprints before provisioning.

```bash
doctl compute ssh-key list
```

### Droplet lifecycle

**Check** · Get a concise inventory and select a target ID.

```bash
doctl compute droplet list --format ID,Name,Region,Status
```

**Check** · Check placement and current configuration.

```bash
doctl compute droplet get "$DROPLET_ID"
```

**Change** · Create a billable lab Droplet using a registered public key after checking slug availability.

```bash
doctl compute droplet create lab-web --region nyc3 --size s-1vcpu-1gb --image ubuntu-24-04-x64 --ssh-keys "$KEY_ID" --wait
```

**Check** · Review pending and historical instance actions before retrying.

```bash
doctl compute droplet actions "$DROPLET_ID"
```

**Change** · Ask the guest to shut down cleanly and verify power state.

```bash
doctl compute droplet-action shutdown "$DROPLET_ID"
```

**Change** · Capture a stopped Droplet for a consistent billable recovery image.

```bash
doctl compute droplet-action snapshot "$DROPLET_ID" --snapshot-name lab-backup
```

**Check** · Confirm the new snapshot appears before continuing.

```bash
doctl compute snapshot list
```

**Change** · Boot the selected Droplet after maintenance.

```bash
doctl compute droplet-action power-on "$DROPLET_ID"
```

**Change** · Restart a running lab instance with an expected interruption.

```bash
doctl compute droplet-action reboot "$DROPLET_ID"
```

**Remove** · Remove a disposable Droplet after verifying backups. Review separate volumes and addresses afterward.

```bash
doctl compute droplet delete "$DROPLET_ID"
```

### Network and platform

**Check** · Inspect private network ranges and default VPCs.

```bash
doctl vpcs list
```

**Check** · Identify cloud firewall rules and linked resources.

```bash
doctl compute firewall list
```

**Check** · Locate load balancers and their forwarding endpoints.

```bash
doctl compute load-balancer list
```

**Check** · Find reserved addresses that may remain chargeable.

```bash
doctl compute reserved-ip list
```

**Check** · Review attached storage independently of Droplet status.

```bash
doctl compute volume list
```

**Check** · Identify DNS zones hosted in this account.

```bash
doctl compute domain list
```

**Check** · Check existing record IDs and TTLs before editing.

```bash
doctl compute domain records list example.com
```

**Check** · Compare cluster engines, regions and status.

```bash
doctl databases list
```

**Check** · Discover managed clusters and versions.

```bash
doctl kubernetes cluster list
```

**Check** · Review worker sizes and replica counts.

```bash
doctl kubernetes cluster node-pool list "$CLUSTER_ID"
```

**Check** · Find an App Platform application ID.

```bash
doctl apps list
```

**Check** · Identify the last successful release before retrying a failed build.

```bash
doctl apps list-deployments "$APP_ID"
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Spaces` | Object storage |
| `VPC` | Private network |
| `Snapshot` | Point-in-time disk image |
| `status` | State field used in this report |

## Before you start

Use Python 3 locally. For the optional live report configure doctl for a test project with read access. Keep exported inventory private.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
[
  {
    "name": "api",
    "status": "active"
  },
  {
    "name": "worker",
    "status": "off"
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
    if row.get("status") != "active":
        print(row["name"], row.get("status", "unknown"))
print("Rows checked:", len(rows))
```

## Test the state filter

```bash
python3 review.py sample.json
```

Expect `worker off` followed by a count of two. Edit the sample to give both machines the expected state and rerun. Only the count should remain.

## Compare the live inventory

```bash
doctl auth list
doctl compute droplet list --output json > inventory.json
python3 review.py inventory.json
doctl compute droplet list --format ID,Name,Status,Region
```

A Droplet can be powered off while storage and reserved resources remain allocated. Compare the region and ID before grouping similarly named machines.

## Troubleshooting

**Empty report** — Verify the selected project and credentials. Check the returned row count before treating a blank exception list as success.

**Unexpected fields** — Inspect a single record with `python3 -m json.tool inventory.json`. The field names are case-sensitive. Check pagination before using the report as a fleet total.

## Further reading

[DigitalOcean documentation](https://docs.digitalocean.com/reference/doctl/reference/compute/droplet/list/)


## Practice lab

### A Droplet is healthy but a request fails

Trace a request from the load balancer to the backend port. Check health path, network membership and the address where the application listens. Compare a local health check with one through the load balancer before resizing the Droplet.

## Pulumi Python resources for DigitalOcean

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Droplet · VPC · Volume

### Droplet

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/droplet.py`

**`DropletArgs`**

`image` — The Droplet image ID or slug. This could be either image ID or droplet snapshot ID. You can find image IDs and slugs using the DigitalOcean API.

`size` — The unique slug that identifies the type of Droplet. You may list the available slugs using the DigitalOcean API.

`backup_policy` — An object specifying the backup policy for the Droplet. If omitted and `backups` is `true`, the backup plan will default to daily.

`backups` — Boolean controlling if backups are made. Defaults to false.

`droplet_agent` — A boolean indicating whether to install the DigitalOcean agent used for providing access to the Droplet web console in the control panel. By default, the agent is installed on new Droplets but installation errors (i.e. OS not supported) are ignored. To prevent it from being installed, set to `false`. To make installation errors fatal, explicitly set it to `true`.

`gpu_partition_mode` — The partition mode for a GPU Droplet. Omit to create a full GPU (equivalent to `PARTITION_MODE_SPX_NPS1`). Valid values are `PARTITION_MODE_SPX_NPS1` and `PARTITION_MODE_DPX_NPS2`. Only supported on GPU sizes that advertise the mode in their `supported_partition_modes` (see the `get_sizes` data source). Changing this forces a new resource to be created.

If you use `volume_ids` on a Droplet, Terraform will assume management over the full set volumes for the instance, and treat additional volumes as a drift. For this reason, `volume_ids` must not be mixed with external `VolumeAttachment` resources for a given instance.

Read-back of `gpu_partition_mode` on an existing Droplet is not yet available from the DigitalOcean API. The value is only returned when the Droplet is created, so this provider preserves the configured value rather than refreshing it.

`graceful_shutdown` — A boolean indicating whether the droplet should be gracefully shut down before it is deleted.

`ipv6` — Boolean controlling if IPv6 is enabled. Defaults to false. Once enabled for a Droplet, IPv6 can not be disabled. When enabling IPv6 on an existing Droplet, additional OS-level configuration is required.

`monitoring` — Boolean controlling whether monitoring agent is installed. Defaults to false. If set to `true`, you can configure monitor alert policies monitor alert resource

`private_networking` — Deprecated Boolean controlling if private networking is enabled. This parameter has been deprecated. Use `vpc_uuid` instead to specify a VPC network for the Droplet. If no `vpc_uuid` is provided, the Droplet will be placed in your account's default VPC for the region.

`public_networking` — A boolean indicating whether to enables public networking for the Droplet or not. By default, this is always enabled on new droplets. But, by explicitly setting it to false, you can create a droplet with public networking entirely disabled.

`region` — The region where the Droplet will be created.

`resize_disk` — Boolean controlling whether to increase the disk size when resizing a Droplet. It defaults to `true`. When set to `false`, only the Droplet's RAM and CPU will be resized. Increasing a Droplet's disk size is a permanent change. Increasing only RAM and CPU is reversible.

`ssh_keys` — A list of SSH key IDs or fingerprints to enable in the format `[12345, 123456]`. To retrieve this info, use the DigitalOcean API or CLI (`doctl compute ssh-key list`). Once a Droplet is created keys can not be added or removed via this provider. Modifying this field will prompt you to destroy and recreate the Droplet.

`tags` — A list of the tags to be applied to this Droplet.

`user_data` — A string of the desired User Data provided during Droplet creation. Changing this forces a new resource to be created.

`volume_ids` — A list of the IDs of each block storage volume to be attached to the Droplet.

`vpc_uuid` — The ID of the VPC where the Droplet will be located.

**`Droplet`**

Provides a DigitalOcean Droplet resource. This can be used to create, modify, and delete Droplets. Droplets also support provisioning.

Droplets can be imported using the Droplet `id`, e.g.

`resource_name` — The name of the resource.

`opts` — Options for the resource.

`args` — The arguments to use to populate this resource's properties.

### VPC

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/vpc.py`

**`VpcArgs`**

`region` — The DigitalOcean region slug for the VPC's location.

`description` — A free-form text field up to a limit of 255 characters to describe the VPC.

`ip_range` — The range of IP addresses for the VPC in CIDR notation. Network ranges cannot overlap with other networks in the same account and must be in range of private addresses as defined in RFC1918. It may not be larger than `/16` or smaller than `/24`.

`name` — A name for the VPC. Must be unique and contain alphanumeric characters, dashes, and periods only.

**`Vpc`**

Provides a DigitalOcean VPC resource.

VPCs are virtual networks containing resources that can communicate with each other in full isolation, using private IP addresses.

A VPC can be imported using its `id`, e.g.

### Volume

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/volume.py`

**`VolumeArgs`**

`size` — The size of the block storage volume in GiB. If updated, can only be expanded.

`description` — A free-form text field up to a limit of 1024 bytes to describe a block storage volume.

`filesystem_type` — Filesystem type (`xfs` or `ext4`) for the block storage volume.

`initial_filesystem_label` — Initial filesystem label for the block storage volume.

`initial_filesystem_type` — Initial filesystem type (`xfs` or `ext4`) for the block storage volume.

`name` — A name for the block storage volume. Must be lowercase and be composed only of numbers, letters and "-", up to a limit of 64 characters. The name must begin with a letter.

`snapshot_id` — The ID of an existing volume snapshot from which the new volume will be created. If supplied, the region and size will be limited on creation to that of the referenced snapshot

`tags` — A list of the tags to be applied to this Volume.

**`Volume`**

Provides a DigitalOcean Block Storage volume which can be attached to a Droplet in order to provide expanded storage.

You can also create a volume from an existing snapshot.

Volumes can be imported using the `volume id`, e.g.

## Volume attachment · Floating IP · Load balancer

### Volume attachment

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/volume_attachment.py`

**`VolumeAttachmentArgs`**

`volume_id` — ID of the Volume to be attached to the Droplet.

**`VolumeAttachment`**

Manages attaching a Volume to a Droplet.

Volumes can be attached either directly on the `Droplet` resource, or using the `VolumeAttachment` resource - but the two cannot be used together. If both are used against the same Droplet, the volume attachments will constantly drift.

### Floating IP

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/floating_ip.py`

**`FloatingIpArgs`**

`ip_address` — The IP Address of the resource

**`FloatingIp`**

Deprecated: DigitalOcean Floating IPs have been renamed reserved IPs. This resource will be removed in a future release. Please use `ReservedIp` instead.

Provides a DigitalOcean Floating IP to represent a publicly-accessible static IP addresses that can be mapped to one of your Droplets.

Floating IPs can be assigned to a Droplet either directly on the `FloatingIp` resource by setting a `droplet_id` or using the `FloatingIpAssignment` resource, but the two cannot be used together.

Floating IPs can be imported using the `ip`, e.g.

### Load balancer

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/load_balancer.py`

**`LoadBalancerArgs`**

`algorithm` — Deprecated This field has been deprecated. You can no longer specify an algorithm for load balancers. or `least_connections`. The default value is `round_robin`.

`disable_lets_encrypt_dns_records` — A boolean value indicating whether to disable automatic DNS record creation for Let's Encrypt certificates that are added to the load balancer. Default value is `false`.

`domains` — A list of `domains` required to ingress traffic to a Global Load Balancer. The `domains` block is documented below.

`droplet_ids` — A list of the IDs of each droplet to be attached to the Load Balancer.

`droplet_tag` — The name of a Droplet tag corresponding to Droplets to be assigned to the Load Balancer.

`enable_backend_keepalive` — A boolean value indicating whether HTTP keepalive connections are maintained to target Droplets. Default value is `false`.

`enable_proxy_protocol` — A boolean value indicating whether PROXY Protocol should be used to pass information from connecting client requests to the backend service. Default value is `false`.

`firewall` — A block containing rules for allowing/denying traffic to the Load Balancer. The `firewall` block is documented below. Only 1 firewall is allowed.

`forwarding_rules` — A list of `forwarding_rule` to be assigned to the Load Balancer. The `forwarding_rule` block is documented below.

`glb_settings` — A block containing `glb_settings` required to define target rules for a Global Load Balancer. The `glb_settings` block is documented below.

`healthcheck` — A `healthcheck` block to be assigned to the Load Balancer. The `healthcheck` block is documented below. Only 1 healthcheck is allowed.

`http_idle_timeout_seconds` — Specifies the idle timeout for HTTPS connections on the load balancer in seconds.

`ip` — The ip of the Load Balancer

`name` — The Load Balancer name

`network` — The type of network the Load Balancer is accessible from. It must be either of `INTERNAL` or `EXTERNAL`. Defaults to `EXTERNAL`.

`network_stack` — The network stack determines the allocation of ipv4/ipv6 addresses to the load balancer. It must be either of `IPV4` or `DUALSTACK`. Defaults to `IPV4`.

`project_id` — The ID of the project that the load balancer is associated with. If no ID is provided at creation, the load balancer associates with the user's default project.

`redirect_http_to_https` — A boolean value indicating whether HTTP requests to the Load Balancer on port 80 will be redirected to HTTPS on port 443. Default value is `false`.

`size` — The size of the Load Balancer. It must be either `lb-small`, `lb-medium`, or `lb-large`. Defaults to `lb-small`. Only one of `size` or `size_unit` may be provided.

`size_unit` — The size of the Load Balancer. It must be in the range (1, 200). Defaults to `1`. Only one of `size` or `size_unit` may be provided.

`sticky_sessions` — A `sticky_sessions` block to be assigned to the Load Balancer. The `sticky_sessions` block is documented below. Only 1 sticky_sessions block is allowed.

`subnet_uuid` — The ID of the VPC subnet where the load balancer will be located. Must be a valid subnet in the specified VPC. Requires that `vpc_uuid` is also set.

`target_load_balancer_ids` — A list of Load Balancer IDs to be attached behind a Global Load Balancer.

`tls_cipher_policy` — The tls cipher policy controls the cipher suites to be used by the load balancer. It must be either of `DEFAULT` or `STRONG`. Defaults to `DEFAULT`.

`type` — The type of the Load Balancer. It must be either of `REGIONAL`, `REGIONAL_NETWORK`, or `GLOBAL`. Defaults to `REGIONAL`.

`vpc_uuid` — The ID of the VPC where the load balancer will be located.

**`LoadBalancer`**

Provides a DigitalOcean Load Balancer resource. This can be used to create, modify, and delete Load Balancers.

When managing certificates attached to the load balancer, make sure to add the `create_before_destroy` lifecycle property in order to ensure the certificate is correctly updated when changed. The order of operations will then be: `Create new certificate` &gt; `Update loadbalancer with new certificate` -&gt; `Delete old certificate`. When doing so, you must also change the name of the certificate, as there cannot be multiple certificates with the same name in an account.

Load Balancers can be imported using the `id`, e.g.

## Spaces bucket · Spaces bucket object · Kubernetes cluster

### Spaces bucket

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/spaces_bucket.py`

**`SpacesBucketArgs`**

`acl` — Canned ACL applied on bucket creation: `private` or `public-read` (Defaults to `private`)

`cors_rules` — A rule of Cross-Origin Resource Sharing (documented below).

`force_destroy` — Unless `true`, the bucket will only be destroyed if empty (Defaults to `false`)

`lifecycle_rules` — A configuration of object lifecycle management (documented below).

`name` — The name of the bucket

`region` — The region where the bucket resides (Defaults to `nyc3`)

`versioning` — A state of versioning (documented below)

**`SpacesBucket`**

Provides a bucket resource for Spaces, DigitalOcean's object storage product.

The Spaces API was designed to be interoperable with Amazon's AWS S3 API. This allows users to interact with the service while using the tools they already know. Spaces mirrors S3's authentication framework and requests to Spaces require a key pair similar to Amazon's Access ID and Secret Key.

### Spaces bucket object

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/spaces_bucket_object.py`

**`SpacesBucketObjectArgs`**

`key` — The name of the object once it is in the bucket.

`acl` — The canned ACL to apply. DigitalOcean supports "private" and "public-read". (Defaults to "private".)

`cache_control` — Specifies caching behavior along the request/reply chain Read w3c cache_control for further details.

`content` — Literal string value to use as the object content, which will be uploaded as UTF-8-encoded text.

`content_base64` — Base64-encoded data that will be decoded and uploaded as raw bytes for the object content. This allows safely uploading non-UTF8 binary data, but is recommended only for small content such as the result of the `gzipbase64` function with small text strings. For larger objects, use `source` to stream the content from a disk file.

`content_disposition` — Specifies presentational information for the object. Read w3c content_disposition for further information.

`content_encoding` — Specifies what content encodings have been applied to the object and thus what decoding mechanisms must be applied to obtain the media-type referenced by the Content-Type header field. Read w3c content encoding for further information.

`content_language` — The language the content is in e.g. en-US or en-GB.

`content_type` — A standard MIME type describing the format of the object data, e.g. application/octet-stream. All Valid MIME Types are valid for this input.

`force_destroy` — Allow the object to be deleted by removing any legal hold on any object version. Default is `false`. This value should be set to `true` only if the bucket has S3 object lock enabled.

If no content is provided through `source`, `content` or `content_base64`, then the object will be empty.

Terraform ignores all leading `/`s in the object's `key` and treats multiple `/`s in the rest of the object's `key` as a single `/`, so values of `/index.html` and `index.html` correspond to the same S3 object as do `first//second///third//` and `first/second/third/`.

`metadata` — A mapping of keys/values to provision metadata (will be automatically prefixed by `x-amz-meta-`, note that only lowercase label are currently supported by the AWS Go API).

`source` — The path to a file that will be read and uploaded as raw bytes for the object content.

`website_redirect` — Specifies a target URL for website redirect.

**`SpacesBucketObject`**

Provides a bucket object resource for Spaces, DigitalOcean's object storage product. The `SpacesBucketObject` resource allows Terraform to upload content to Spaces.

Importing this resource is not supported.

### Kubernetes cluster

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/kubernetes_cluster.py`

**`KubernetesClusterArgs`**

`region` — The slug identifier for the region where the Kubernetes cluster will be created.

`version` — The slug identifier for the version of Kubernetes used for the cluster. Use doctl to find the available versions `doctl kubernetes options versions`. (Note: A cluster may only be upgraded to newer versions in-place. If the version is decreased, a new resource will be created.)

`amd_gpu_device_metrics_exporter_plugin` — Block containing options for the AMD GPU device metrics exporter component. If not specified, the component will not be installed in the cluster.

`amd_gpu_device_plugin` — Block containing options for the AMD GPU device plugin component. If not specified, the component will be enabled by default for clusters with AMD GPU nodes. Mutually exclusive with `amd_gpu_dra_driver`.

`amd_gpu_dra_driver` — Block containing options for the AMD GPU DRA driver component. Mutually exclusive with `amd_gpu_device_plugin`.

`auto_upgrade` — A boolean value indicating whether the cluster will be automatically upgraded to new patch releases during its maintenance window.

`cluster_autoscaler_configurations` — Block containing options for cluster auto-scaling. For more information.

`cluster_subnet` — The range of IP addresses in the overlay network of the Kubernetes cluster.

`control_plane_firewall` — A block representing the cluster's control plane firewall

`coredns_autoscaler` — Block containing options for the CoreDNS Autoscaler component, which scales CoreDNS replicas in proportion to the cluster's size. Default: true (for 1.36.0 and later)

`destroy_all_associated_resources` — Use with caution. When set to true, all associated DigitalOcean resources created via the Kubernetes API (load balancers, volumes, and volume snapshots) will be destroyed along with the cluster when it is destroyed.

`gpu_operator_ready` — Enable/disable launching GPU nodes in the cluster with images without GPU drivers, allowing GPU operators to manage drivers. Mutually exclusive with other GPU-related cluster options, such as `nvidia_gpu_dra_driver` and `amd_gpu_dra_driver`. Default: false

`ha` — Enable/disable the high availability control plane for a cluster. Once enabled for a cluster, high availability cannot be disabled. Default: true (for 1.36.0 and later)

`insights` — Block containing the Insights telemetry the cluster opts in to. This can only be set when the cluster is created and is not returned by the API, so changes made after creation (or after importing the cluster) are ignored.

`isolated_workers` — Enable/disable isolated worker nodes for the cluster. When enabled, each worker node runs on dedicated hardware. This can only be set at creation time. The cluster's VPC must have a NAT gateway attached. Default: false

`kubeconfig_expire_seconds` — The duration in seconds that the returned Kubernetes credentials will be valid. If not set or 0, the credentials will have a 7 day expiry.

`maintenance_policy` — A block representing the cluster's maintenance window. Updates will be applied within this window. If not specified, a default maintenance window will be chosen. `auto_upgrade` must be set to `true` for this to have an effect.

`max_pods_per_node` — The maximum number of pods per worker node. Supported values are `110`, `220` and `450`. This can only be set at creation time; changing it forces a new cluster to be created. Default: 110

`name` — A name for the Kubernetes cluster.

`nfs_csi_plugin` — Block containing options for the NFS CSI driver plugin component. If not specified, the NFS CSI plugin will not be installed in the cluster.

`nvidia_gpu_device_plugin` — Block containing options for the NVIDIA GPU device plugin component. If not specified, the component will be enabled by default for clusters with NVIDIA GPU nodes. Mutually exclusive with `nvidia_gpu_dra_driver`.

`nvidia_gpu_dra_driver` — Block containing options for the NVIDIA GPU DRA driver component. Mutually exclusive with `nvidia_gpu_device_plugin`.

`p2p_oci_registry_plugin` — Block containing options for the Peer-to-peer OCI registry plugin component. If not specified, the p2p-oci-registry-plugin component will not be installed in the cluster.

`rdma_shared_device_plugin` — Block containing options for the RDMA Shared Device Plugin (k8s-rdma-shared-dev-plugin) component. If not specified, the component will be enabled by default for clusters with GPU nodes connected to a dedicated high-speed networking fabric.

`registry_integration` — Enables or disables the DigitalOcean container registry integration for the cluster. This requires that a container registry has first been created for the account. Default: false

`routing_agent` — Block containing options for the routing-agent component. If not specified, the routing-agent component will not be installed in the cluster.

`service_subnet` — The range of assignable IP addresses for services running in the Kubernetes cluster.

`skip_kube_config` — When `true`, `kube_config` is not fetched or stored in state. Turning it on does not remove credentials from earlier state snapshots. Default: `false`

`ssos` — Block containing Single Sign-On (SSO) configuration for the cluster using OpenID Connect (OIDC).

`surge_upgrade` — Enable/disable surge upgrades for a cluster. Default: true

`tags` — A list of tag names to be applied to the Kubernetes cluster.

`vpc_uuid` — The ID of the VPC where the Kubernetes cluster will be located.

`worker_subnet_uuid` — The ID of the VPC subnet for placing worker nodes. Must be a valid subnet in the cluster VPC. Requires that `vpc_uuid` is also set.

**`KubernetesCluster`**

Provides a DigitalOcean Kubernetes cluster resource. This can be used to create, delete, and modify clusters.

Note that, currently, each node pool must always have at least one node and when using autoscaling the min_nodes must be greater than or equal to 1. &gt; Autoscaling to zero (`min_nodes=0`) is in private preview and not available for public use.

Note that a data source is used to supply the version. This is needed to prevent configuration diff whenever a cluster is upgraded.

The cluster's kubeconfig is exported as an attribute allowing you to use it with the Kubernetes Terraform provider.

When using interpolation to pass credentials from a `KubernetesCluster` resource to the Kubernetes provider, the cluster resource generally should not be created in the same Terraform module where Kubernetes provider resources are also used. This can lead to unpredictable errors which are hard to debug and diagnose. The root issue lies with the order in which Terraform itself evaluates the provider blocks vs. actual resources.

When using the Kubernetes provider with a cluster created in a separate Terraform module or configuration, use the `KubernetesCluster` data-source to access the cluster's credentials. See here for a full example.

Another method to ensure that the Kubernetes provider is receiving valid credentials is to use an exec plugin. In order to use use this approach, the DigitalOcean CLI (`doctl`) must be present. `doctl` will renew the token if needed before initializing the provider.

Before importing a Kubernetes cluster, the cluster's default node pool must be tagged with the `terraform:default-node-pool` tag. The provider will automatically add this tag if the cluster only has a single node pool. Clusters with more than one node pool, however, will require that you manually add the `terraform:default-node-pool` tag to the node pool that you intend to be the default node pool.

Then the Kubernetes cluster and its default node pool can be imported using the cluster's `id`, e.g.

Additional node pools must be imported separately as `KubernetesCluster` resources, e.g.

## Kubernetes node pool · Database cluster · App

### Kubernetes node pool

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/kubernetes_node_pool.py`

**`KubernetesNodePoolArgs`**

`cluster_id` — The ID of the Kubernetes cluster to which the node pool is associated.

`size` — The slug identifier for the type of Droplet to be used as workers in the node pool.

`auto_scale` — Enable auto-scaling of the number of nodes in the node pool within the given min/max range.

`gpu_partition_mode` — The AMD GPU partition mode to use for nodes in this pool. Valid values are `AMD_PARTITION_MODE_SPX_NPS1` and `AMD_PARTITION_MODE_DPX_NPS2`. This can only be set when the pool is created.

This resource supports customized create timeouts. The default timeout is 30 minutes.

`labels` — A map of key/value pairs to apply to nodes in the pool. The labels are exposed in the Kubernetes API as labels in the metadata of the corresponding Node resources.

`name` — A name for the node pool.

`node_count` — The number of Droplet instances in the node pool. If auto-scaling is enabled, this should only be set if the desired result is to explicitly reset the number of nodes to this value. If auto-scaling is enabled, and the node count is outside of the given min/max range, it will use the min nodes value.

`taints` — A list of taints applied to all nodes in the pool.

**`KubernetesNodePool`**

Provides a DigitalOcean Kubernetes node pool resource. While the default node pool must be defined in the `KubernetesCluster` resource, this resource can be used to add additional ones to a cluster.

If you are importing an existing Kubernetes cluster with a single node pool, just import the cluster. Additional node pools can be imported by using their `id`, e.g.

`Note` — If the node pool has the `terraform:default-node-pool` tag, then it is a default node pool for an existing cluster. The provider will refuse to import the node pool in that case because the node pool is managed by the `KubernetesCluster` resource and not by this `KubernetesNodePool` resource.

### Database cluster

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/database_cluster.py`

**`DatabaseClusterArgs`**

`engine` — Database engine used by the cluster (ex. `pg` for PostgreSQL, `mysql` for MySQL, `valkey` for Valkey, `mongodb` for MongoDB, or `kafka` for Kafka).

`node_count` — Number of nodes that will be included in the cluster. For `kafka` clusters, this must be 3.

`region` — DigitalOcean region where the cluster will reside.

`size` — Database Droplet size associated with the cluster (ex. `db-s-1vcpu-1gb`). See the DigitalOcean API for a list of valid size slugs.

`eviction_policy` — A string specifying the eviction policy for a Valkey cluster. Valid values are: `noeviction`, `allkeys_lru`, `allkeys_random`, `volatile_lru`, `volatile_random`, or `volatile_ttl`.

`maintenance_windows` — Defines when the automatic maintenance should be performed for the database cluster.

`name` — The name of the database cluster.

`private_network_uuid` — The ID of the VPC where the database cluster will be located.

`project_id` — The ID of the project that the database cluster is assigned to. If excluded when creating a new database cluster, it will be assigned to your default project.

`skip_credentials` — When true, passwords and connection URIs are not stored in state.

`sql_mode` — A comma separated string specifying the SQL modes for a MySQL cluster.

`storage_autoscale` — Storage autoscaling configuration for the database cluster.

`storage_size_mib` — Defines the disk size, in MiB, allocated to the cluster. This can be adjusted on MySQL and PostgreSQL clusters based on predefined ranges for each slug/droplet size.

`tags` — A list of tag names to be applied to the database cluster.

`version` — Engine version used by the cluster (ex. `14` for PostgreSQL 14). When this value is changed, a call to the Upgrade major Version for a Database API operation is made with the new version.

**`DatabaseCluster`**

Provides a DigitalOcean database cluster resource.

Database clusters can be imported using the `id` returned from DigitalOcean, e.g.

### App

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/app.py`

**`AppArgs`**

`dedicated_ips` — The dedicated egress IP addresses associated with the app.

`deployment_per_page` — (Optional) Controls how many deployments are requested per API page when listing deployments during create/update waits. Defaults to `20`. Reduce this value (for example `5`) if you experience API timeouts when listing deployments.

A spec can contain multiple components.

`spec` — A DigitalOcean App spec describing the app.

**`App`**

Provides a DigitalOcean App resource.

To create an app, provide a DigitalOcean app spec specifying the app's components.

An app can be imported using its `id`, e.g.

## Project · Domain · CDN

### Project

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/project.py`

**`ProjectArgs`**

`description` — the description of the project

`is_default` — a boolean indicating whether or not the project is the default project. (Default: "false")

`name` — The name of the Project

`purpose` — the purpose of the project, (Default: "Web Application")

`resources` — a list of uniform resource names (URNs) for the resources associated with the project

**`Project`**

Provides a DigitalOcean Project resource.

Projects allow you to organize your resources into groups that fit the way you work. You can group resources (like Droplets, Spaces, Load Balancers, domains, and Floating IPs) in ways that align with the applications you host on DigitalOcean.

A Terraform managed project cannot be set as a default project.

Projects can be imported using the `id` returned from DigitalOcean, e.g.

### Domain

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/domain.py`

**`DomainArgs`**

`name` — The name of the domain

`ip_address` — The IP address of the domain. If specified, this IP is used to created an initial A record for the domain.

**`Domain`**

Provides a DigitalOcean domain resource.

Domains can be imported using the `domain name`, e.g.

### CDN

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/cdn.py`

**`CdnArgs`**

`origin` — The fully qualified domain name, (FQDN) for a Space.

`certificate_id` — Deprecated The ID of a DigitalOcean managed TLS certificate used for SSL when a custom subdomain is provided.

`certificate_name` — The unique name of a DigitalOcean managed TLS certificate used for SSL when a custom subdomain is provided.

`custom_domain` — The fully qualified domain name (FQDN) of the custom subdomain used with the CDN Endpoint.

`ttl` — The time to live for the CDN Endpoint, in seconds. Default is 3600 seconds.

**`Cdn`**

Provides a DigitalOcean CDN Endpoint resource for use with Spaces.

CDN Endpoints can be imported using the CDN `id`, e.g.

## Firewall · Database replica · Database user

### Firewall

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/firewall.py`

**`FirewallArgs`**

`droplet_ids` — The list of the IDs of the Droplets assigned to the Firewall (max. 10). If you want to assign more droplets to the Firewall, add Tags to them and use the `tags` argument below.

`inbound_rules` — The inbound access rule block for the Firewall. The `inbound_rule` block is documented below.

`outbound_rules` — The outbound access rule block for the Firewall. The `outbound_rule` block is documented below.

`tags` — The names of the Tags assigned to the Firewall (max. 5).

**`Firewall`**

Provides a DigitalOcean Cloud Firewall resource. This can be used to create, modify, and delete Firewalls.

Firewalls can be imported using the firewall `id`, e.g.

### Database replica

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/database_replica.py`

**`DatabaseReplicaArgs`**

`cluster_id` — The ID of the original source database cluster.

`name` — The name for the database replica.

`private_network_uuid` — The ID of the VPC where the database replica will be located.

`region` — DigitalOcean region where the replica will reside.

`size` — Database Droplet size associated with the replica (ex. `db-s-1vcpu-1gb`). Note that when resizing an existing replica, its size can only be increased. Decreasing its size is not supported.

`skip_credentials` — When `true`, `password`, `uri`, and `private_uri` are not stored in state. Turning this on does not remove credentials from earlier state snapshots. Default: `false`

`tags` — A list of tag names to be applied to the database replica.

**`DatabaseReplica`**

Provides a DigitalOcean database replica resource.

### Database user

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/database_user.py`

**`DatabaseUserArgs`**

`mysql_auth_plugin` — The authentication method to use for connections to the MySQL user account. The valid values are `mysql_native_password` or `caching_sha2_password` (this is the default).

`name` — The name for the database user.

`settings` — Contains optional settings for the user. The `settings` block is documented below.

`skip_credentials` — When `true`, `password`, `access_cert`, and `access_key` are not stored in state. MongoDB only returns the password at creation, so it cannot be read back later. Turning this on does not remove credentials from earlier state snapshots. Default: `false`

**`DatabaseUser`**

Provides a DigitalOcean database user resource. When creating a new database cluster, a default admin user with name `doadmin` will be created. Then, this resource can be used to provide additional normal users inside the cluster.

Any new users created will always have `normal` role, only the default user that comes with database cluster creation has `primary` role. Additional permissions must be managed manually.

This resource stores the generated database user `password` in the Terraform state unless `skip_credentials` is `true`. Use the `DatabaseUser` ephemeral resource to read credentials without storing them.

MongoDB user passwords are only available when the user is created. An existing MongoDB user that is imported will not have its `password` attribute exported. Recreate the user if it is necessary to access the password with Terraform.

## Database firewall · Pulumi digitalocean · Inputs · Volume snapshot

### Database firewall

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/database_firewall.py`

**`DatabaseFirewallArgs`**

`cluster_id` — The ID of the target database cluster.

**`DatabaseFirewall`**

Provides a DigitalOcean database firewall resource allowing you to restrict connections to your database to trusted sources. You may limit connections to specific Droplets, Kubernetes clusters, or IP addresses.

### Pulumi digitalocean · Inputs

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/_inputs.py`

**`ActionGatewayConnectionAuthorizationArgs`**

`connect_url` — (Sensitive) The URL the account holder opens to authorize the provider. Share it only with the intended account holder.

`expires_at` — When the authorization link expires.

`status` — The status of the authorization.

`verification_code` — (Sensitive) The code the account holder confirms during authorization.

**`ActionGatewayConnectionVpcArgs`**

`destinations` — One or more private hosts the connection's calls may reach.

`vpc_uuid` — The UUID of a VPC owned by your team.

`region` — The region of the connection's VPC.

**`ActionGatewayConnectionVpcDestinationArgs`**

`host` — A host name or IP address that resolves only to private addresses.

`allowed_ip_cidrs` — CIDR ranges that every address the host resolves to must fall within.

**`ActionGatewayEndpointInsightsArgs`**

`logs` — Whether the endpoint's logs are sent to Insights. Your team can require this to be on for every endpoint; turning it off is then refused.

`metrics` — Whether the endpoint's metrics are sent to Insights.

`traces` — Whether the endpoint's traces are sent to Insights.

Each signal is optional and computed, so an omitted signal keeps the value the endpoint already stores instead of resetting it.

**`ActionGatewayEndpointVersionArgs`**

`actor_id` — The actor the version's tool calls act as. It must contain 1 to 64 characters from `[A-Za-z0-9._-]`. No operation changes an endpoint's actor, so changing this forces a new endpoint.

`config` — A JSON object of options Gateway applies to the version, such as `preloadTools`, `customInstructions`, or `outputViews`. It is validated as JSON, normalized for comparison, and stored as supplied.

`id` — The ID of the head version, `.v`.

`network` — A VPC the version's tool calls are routed through. See Network below.

`pinned_tools` — The tools and toolbelts the head version enables, each pinned by the API as `@` or `toolbelt:@`. Empty when every tool is enabled.

`policy` — The tool permission policy. Omitting it asks before every call. See Policy below.

`promoted_from_version_number` — The version number the head was promoted from, when it was created by a promotion rather than a publish.

`tools` — The tools and toolbelts the version enables, each optionally pinned as `@` or `toolbelt:@`. Omit the argument to enable every tool, and set an empty list to enable none. The API distinguishes the two, and so does this resource.

`version_number` — The number of the head version.

**`ActionGatewayEndpointVersionPolicyArgs`**

`default_action` — The action for calls that no rule matches: `allow`, `ask`, or `deny`. Empty means `ask`.

**`ActionGatewayEndpointVersionPolicyRuleArgs`**

`tool` — A tool slug, optionally pinned as `@`, or `toolbelt:@`.

`match` — Argument values a call must match for the rule to apply, keyed by argument name.

**`ActionGatewayMcpServerDiscoveredToolArgs`**

`description` — The description shown on the server's catalog card, at most 1024 characters.

`enabled` — Whether the tool is enabled.

`name` — The tool's name on the server.

`quarantine_reason` — Why the tool is quarantined.

`quarantined` — Whether the tool is quarantined.

`tool_slug` — The tool's catalog slug, used in `enabled_tools`.

**`AgentPlatformAgentAgentGuardrailArgs`**

`agent_uuid` — Agent UUID for the Guardrail

`created_at` — Created At timestamp for the Guardrail

`default_response` — Default response for the Guardrail

`description` — Description of the Guardrail

`is_attached` — Indicates if the Guardrail is attached

`is_default` — Indicates if the Guardrail is default

`priority` — Priority of the Guardrail

`type` — Type of the Guardrail

`updated_at` — Updated At timestamp for the Guardrail

**`AgentPlatformAgentAnthropicApiKeyArgs`**

`created_at` — Timestamp when the API Key was created

`created_by` — Created By user ID for the API Key

`deleted_at` — Deleted At timestamp for the API Key

`name` — Name of the API Key

`updated_at` — Updated At timestamp for the API Key

**`AgentPlatformAgentApiKeyInfoArgs`**

`secret_key` — Updated At timestamp for the API Key

**`AgentPlatformAgentChatbotArgs`**

`button_background_color` — Background color for the chatbot button

`logo` — Logo for the chatbot

`name` — Name of the chatbot

`primary_color` — Primary color for the chatbot

`secondary_color` — Secondary color for the chatbot

`starting_message` — Starting message for the chatbot

**`AgentPlatformAgentChildAgentArgs`**

`instruction` — Instruction for the Agent

`model_uuid` — Model UUID of the Agent

`name` — Name of the Agent

`project_id` — Project ID of the Agent

`region` — Region where the Agent is deployed

`agent_id` — ID of the child agent

`anthropic_api_keys` — Anthropic API Key information

`api_key_infos` — List of API Key Infos

`api_keys` — List of API Keys

`chatbot_identifiers` — List of Chatbot Identifiers

`deployments` — List of API Key Infos

`description` — Description for the Agent

**`AgentPlatformAgentChildAgentDeploymentArgs`**

`status` — Status of the Deployment

`updated_at` — Updated At timestamp for the Agent

`url` — Url of the Deployment

`visibility` — Visibility of the Deployment

**`AgentPlatformAgentFunctionArgs`**

`created_at` — Created At timestamp for the Function

`description` — Description of the Function

`guardrail_uuid` — Guardrail UUID for the Function

**`AgentPlatformAgentKnowledgeBaseArgs`**

`added_to_agent_at` — Timestamp when the Knowledge Base was added to the Agent

`created_at` — Created At timestamp for the Knowledge Base

`database_id` — Database ID of the Knowledge Base

`embedding_model_uuid` — Embedding model UUID for the Knowledge Base

`is_public` — Indicates if the Knowledge Base is public

`last_indexing_job` — Last indexing job for the Knowledge Base

`name` — Name of the Knowledge Base

`project_id` — Project ID of the Knowledge Base

`region` — Region of the Knowledge Base

`updated_at` — Timestamp when the Knowledge Base was updated

`user_id` — User ID of the Knowledge Base

`uuid` — UUID of the Knowledge Base

**`AgentPlatformAgentKnowledgeBaseLastIndexingJobArgs`**

`completed_datasources` — Number of completed datasources in the last indexing job

`created_at` — Created At timestamp for the last indexing job

`data_source_uuids` — Datasource UUIDs for the last indexing job

`finished_at` — Timestamp when the last indexing job finished

`knowledge_base_uuid` — UUID of the Knowledge Base for the last indexing job

`phase` — Phase of the last indexing job

`started_at` — Timestamp when the last indexing job started

`tokens` — Number of tokens processed in the last indexing job

`total_datasources` — Total number of datasources in the last indexing job

`updated_at` — Timestamp when the last indexing job updated

`uuid` — UUID of the last indexing job

**`AgentPlatformAgentModelArgs`**

`agreements` — Agreement information for the model

`inference_name` — Inference name of the model

`inference_version` — Infernce version of the model

`is_foundational` — Indicates if the Model Base is foundational

`parent_uuid` — Parent UUID of the Model

`provider` — Provider of the Model

`upload_complete` — Indicates if the Model upload is complete

`url` — URL of the Model

`usecases` — List of Usecases for the Model

`versions` — URL of the Model

**`AgentPlatformAgentModelAgreementArgs`**

`description` — Description of the agreement

`name` — Name of the agreement

`url` — URL of the agreement

`uuid` — UUID of the agreement

**`AgentPlatformAgentModelVersionArgs`**

`major` — Major version of the model

`minor` — Minor version of the model

`patch` — Patch version of the model

**`AgentPlatformAgentTemplateArgs`**

`description` — Description of the Agent Template

`k` — K value for the Agent Template

`knowledge_bases` — List of Knowledge Bases

`models` — Model of the Agent Template

`name` — Name of the Agent Template

`top_p` — Top P sampling parameter

`updated_at` — Updated At timestamp for the Agent Template

`uuid` — uuid of the Agent Template

**`AgentPlatformCustomModelActiveDeploymentArgs`**

`created_at` — Timestamp when the deployment was created.

`endpoints` — Endpoint URLs exposed by the deployment.

`id` — ID of the dedicated inference deployment.

`name` — Name of the dedicated inference deployment.

`region_slug` — Region slug of the dedicated inference deployment.

`state` — Current state of the deployment.

`updated_at` — Timestamp when the deployment was last updated.

**`AgentPlatformCustomModelActiveDeploymentEndpointArgs`**

`public_endpoint_fqdn` — Public endpoint FQDN, if enabled.

**`AgentPlatformCustomModelSourceRefArgs`**

`access_type` — Access type for the source repository. One of ACCESS_TYPE_PUBLIC, ACCESS_TYPE_PRIVATE, ACCESS_TYPE_GATED.

`bucket` — Spaces bucket name for SOURCE_TYPE_SPACES_BUCKET sources.

`commit_sha` — Commit SHA to pin for the import. If omitted, the API resolves and returns the SHA actually imported.

`hf_token` — HuggingFace token used to access ACCESS_TYPE_PRIVATE or ACCESS_TYPE_GATED repositories. The API never returns it, but it is stored in state; use hf_token_wo to avoid that.

`hf_token_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. HuggingFace token used to access ACCESS_TYPE_PRIVATE or ACCESS_TYPE_GATED repositories, as a write-only argument that is never stored in state. Requires Terraform 1.11 or later.

`prefix` — Key prefix inside the source bucket.

`region` — Region of the source bucket.

`repo_id` — Repository identifier (e.g. the HuggingFace repo). Required for SOURCE_TYPE_HUGGINGFACE sources.

**`AgentPlatformKnowledgeBaseDataSourceArgs`**

`file_upload_data_sources` — File upload data source configuration

`last_indexing_jobs` — Last indexing job for the data source

`spaces_data_sources` — Spaces data source configuration

`web_crawler_data_sources` — Web crawler data source configuration

**`AgentPlatformKnowledgeBaseDataSourceFileUploadDataSourceArgs`**

`original_file_name` — The original name of the uploaded file

`size_in_bytes` — The size of the file in bytes

`stored_object_key` — The stored object key for the file

**`AgentPlatformKnowledgeBaseDataSourceSpacesDataSourceArgs`**

`bucket_name` — The name of the Spaces bucket

`item_path` — The path to the item in the bucket

`region` — The region of the Spaces bucket

**`AgentPlatformKnowledgeBaseDataSourceWebCrawlerDataSourceArgs`**

`base_url` — The base URL to crawl

`crawling_option` — Options for specifying how URLs found on pages should be handled. - UNKNOWN: Default unknown value - SCOPED: Only include the base URL. - PATH: Crawl the base URL and linked pages within the URL path. - DOMAIN: Crawl the base URL and linked pages within the same domain. - SUBDOMAINS: Crawl the base URL and linked pages for any subdomain.

`embed_media` — Whether to embed media content

**`AppDedicatedIpArgs`**

`id` — The ID of the app.

`ip` — The IP address of the dedicated egress IP.

`status` — The status of the dedicated egress IP: 'UNKNOWN', 'ASSIGNING', 'ASSIGNED', or 'REMOVED'

**`AppSpecArgs`**

`name` — The name of the component.

`alerts` — Describes an alert policy for the component.

`disable_edge_cache` — A boolean indicating whether to disable the edge cache for this app. Default: `false`. Available only for non-static sites. Requires custom domains and applies to all the domains of the app.

`disable_email_obfuscation` — A boolean indicating whether to disable email obfuscation for this app. Default: `false`. Requires custom domains and applies to all the domains of the app.

`domain_names` — Describes a domain where the application will be made available.

`egresses` — Specification for app egress configurations.

`enhanced_threat_control_enabled` — A boolean, when set to `true`, enables enhanced analyzing of incoming traffic to prevent layer 7 DDoS attacks. Default: `false`. Requires custom domains and applies to all the domains of the app.

`envs` — Describes an environment variable made available to an app competent.

`features` — A list of the features applied to the app. The default buildpack can be overridden here. List of available buildpacks can be found using the doctl CLI

`ingress` — Specification for component routing, rewrites, and redirects.

`maintenance` — Specification to configure maintenance settings for the app, such as maintenance mode and archiving the app.

`region` — The slug for the DigitalOcean data center region hosting the app.

`secret_envs` — Describes a secret environment variable whose value is never stored in the Terraform state. It is sent to App Platform as a `SECRET` variable. Requires Terraform 1.11 or later.

**`AppSpecAlertArgs`**

`rule` — The type of the alert to configure. Component app alert policies can be: `CPU_UTILIZATION`, `MEM_UTILIZATION`, or `RESTART_COUNT`.

`destinations` — Specification for alert destination.

`disabled` — Determines whether or not the alert is disabled (default: `false`).

**`AppSpecAlertDestinationsArgs`**

`emails` — Determines which emails receive alerts. The emails must be team members. If not set, the team's email is used by default.

`slack_webhooks` — Determines which slack channels or users receive alerts.

**`AppSpecAlertDestinationsSlackWebhookArgs`**

`url` — The Slack webhook URL.

**`AppSpecDatabaseArgs`**

`cluster_name` — The name of the underlying DigitalOcean DBaaS cluster. This is required for production databases. For dev databases, if `cluster_name` is not set, a new cluster will be provisioned.

`db_name` — The name of the MySQL or PostgreSQL database to configure.

`db_user` — The name of the MySQL or PostgreSQL user to configure.

`engine` — The database engine to use (`MYSQL`, `PG`, `REDIS`, `MONGODB`, `KAFKA`, or `OPENSEARCH`).

`production` — Whether this is a production or dev database.

`version` — The version of the database engine.

**`AppSpecDomainNameArgs`**

`name` — The hostname for the domain.

`type` — The domain type, which can be one of the following: - `DEFAULT`: The default.ondigitalocean.app domain assigned to this app. - `PRIMARY`: The primary domain for this app that is displayed as the default in the control panel, used in bindable environment variables, and any other places that reference an app's live URL. Only one domain may be set as primary. - `ALIAS`: A non-primary domain.

`wildcard` — A boolean indicating whether the domain includes all sub-domains, in addition to the given domain.

`zone` — If the domain uses DigitalOcean DNS and you would like App Platform to automatically manage it for you, set this to the name of the domain on your account.

**`AppSpecEgressArgs`**

`type` — The app egress type: `AUTOASSIGN`, `DEDICATED_IP`

**`AppSpecEnvArgs`**

`key` — The name of the environment variable.

`scope` — The visibility scope of the environment variable. One of `RUN_TIME`, `BUILD_TIME`, or `RUN_AND_BUILD_TIME` (default).

`type` — The type of the environment variable, `GENERAL` or `SECRET`.

`value` — The value of the environment variable. Stored in the Terraform state, also for `SECRET` variables; use `secret_env` to avoid that.

**`AppSpecFunctionArgs`**

`bitbucket` — A GitHub repo to use as the component's source. DigitalOcean App Platform must have access to the repository. Only one of `git`, `github`, `bitbucket`, `gitlab`, or `image` may be set.

`cors` — The CORS policies of the app.

`git` — A Git repo to use as the component's source. The repository must be able to be cloned without authentication. Only one of `git`, `github` or `gitlab` may be set.

`github` — A GitHub repo to use as the component's source. DigitalOcean App Platform must have access to the repository. Only one of `git`, `github`, `gitlab`, or `image` may be set.

`gitlab` — A Gitlab repo to use as the component's source. DigitalOcean App Platform must have access to the repository. Only one of `git`, `github`, `gitlab`, or `image` may be set.

`log_destinations` — Describes a log forwarding destination.

`routes` — An HTTP paths that should be routed to this component.

`source_dir` — An optional path to the working directory to use for the build.

**`AppSpecFunctionAlertArgs`**

`operator` — The operator to use. This is either of `GREATER_THAN` or `LESS_THAN`.

`value` — The threshold for the type of the warning.

`window` — The time before alerts should be triggered. This is may be one of: `FIVE_MINUTES`, `TEN_MINUTES`, `THIRTY_MINUTES`, `ONE_HOUR`.

**`AppSpecFunctionBitbucketArgs`**

`branch` — The name of the branch to use.

`deploy_on_push` — Whether to automatically deploy new commits made to the repo.

`repo` — The name of the repo in the format `owner/repo`.

**`AppSpecFunctionCorsArgs`**

`allow_credentials` — Whether browsers should expose the response to the client-side JavaScript code when the request’s credentials mode is `include`. This configures the Access-Control-Allow-Credentials header.

`allow_headers` — The set of allowed HTTP request headers. This configures the Access-Control-Allow-Headers header.

`allow_methods` — The set of allowed HTTP methods. This configures the Access-Control-Allow-Methods header.

`allow_origins` — The set of allowed CORS origins. This configures the Access-Control-Allow-Origin header.

`expose_headers` — The set of HTTP response headers that browsers are allowed to access. This configures the Access-Control-Expose-Headers header.

`max_age` — An optional duration specifying how long browsers can cache the results of a preflight request. This configures the Access-Control-Max-Age header. Example: `5h30m`.

**`AppSpecFunctionGitArgs`**

`repo_clone_url` — The clone URL of the repo.

**`AppSpecFunctionLogDestinationArgs`**

`name` — Name of the log destination. Minimum length: 2. Maximum length: 42.

**`AppSpecFunctionLogDestinationDatadogArgs`**

`api_key` — Datadog API key. Stored in the Terraform state; use `api_key_wo` to avoid that. One of `api_key` or `api_key_wo` is required.

`api_key_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. Datadog API key, as a write-only argument that is never stored in the Terraform state. Requires Terraform 1.11 or later and `api_key_wo_version`. Conflicts with `api_key`.

`api_key_wo_version` — An integer version of `api_key_wo`. Terraform cannot detect changes to write-only values, so change this value to send a new one.

`endpoint` — Datadog HTTP log intake endpoint.

**`AppSpecFunctionLogDestinationLogtailArgs`**

`token` — Logtail token. Stored in the Terraform state; use `token_wo` to avoid that. One of `token` or `token_wo` is required.

`token_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. Logtail token, as a write-only argument that is never stored in the Terraform state. Requires Terraform 1.11 or later and `token_wo_version`. Conflicts with `token`.

`token_wo_version` — An integer version of `token_wo`. Terraform cannot detect changes to write-only values, so change this value to send a new one.

**`AppSpecFunctionLogDestinationOpenSearchBasicAuthArgs`**

`password` — Password for basic authentication. This value is stored in state; use `password_wo` to avoid that.

`password_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. Password for basic authentication as a write-only argument that is never stored in state. Requires Terraform 1.11 or later.

`password_wo_version` — Version of `password_wo`. Required with it; change this value to send a new value.

`user` — user for basic authentication.

**`AppSpecFunctionRouteArgs`**

`path` — Paths must start with `/` and must be unique within the app.

`preserve_path_prefix` — An optional flag to preserve the path that is forwarded to the backend service.

**`AppSpecFunctionSecretEnvArgs`**

`key` — The name of the environment variable. It can't also be set in `env`.

`value_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. The value of the environment variable, as a write-only argument that is never stored in the Terraform state.

`value_wo_version` — An integer version of `value_wo`. Terraform cannot detect changes to write-only values, so change this value to send a new one.

**`AppSpecIngressArgs`**

`rules` — Rules for configuring HTTP ingress for component routes, CORS, rewrites, and redirects.

**`AppSpecIngressRuleArgs`**

`component` — The component to route to. Only one of `component` or `redirect` may be set.

`match` — The match configuration for the rule

`redirect` — The redirect configuration for the rule. Only one of `component` or `redirect` may be set.

**`AppSpecIngressRuleComponentArgs`**

`preserve_path_prefix` — An optional boolean flag to preserve the path that is forwarded to the backend service. By default, the HTTP request path will be trimmed from the left when forwarded to the component.

`rewrite` — An optional field that will rewrite the path of the component to be what is specified here. This is mutually exclusive with `preserve_path_prefix`.

**`AppSpecIngressRuleCorsAllowOriginsArgs`**

`exact` — The `Access-Control-Allow-Origin` header will be set to the client's origin only if the client's origin exactly matches the value you provide.

`prefix` — The `Access-Control-Allow-Origin` header will be set to the client's origin if the beginning of the client's origin matches the value you provide.

`regex` — The `Access-Control-Allow-Origin` header will be set to the client's origin if the client’s origin matches the regex you provide, in RE2 style syntax.

**`AppSpecIngressRuleMatchArgs`**

`authority` — The authority (domain) to match on.

`path` — The path to match on.

**`AppSpecIngressRuleRedirectArgs`**

`authority` — The authority/host to redirect to. This can be a hostname or IP address.

`redirect_code` — The redirect code to use. Supported values are `300`, `301`, `302`, `303`, `304`, `307`, `308`.

`scheme` — The scheme to redirect to. Supported values are `http` or `https`

**`AppSpecJobArgs`**

`build_command` — An optional build command to run while building this component from source.

`dockerfile_path` — The path to a Dockerfile relative to the root of the repo. If set, overrides usage of buildpacks.

`environment_slug` — An environment slug describing the type of this app.

`image` — An image to use as the component's source. Only one of `git`, `github`, `gitlab`, or `image` may be set.

`insights` — Insights configuration for the component.

`instance_size_slug` — The instance size to use for this component. This determines the plan (basic or professional) and the available CPU and memory. The list of available instance sizes can be found with the API or using the doctl CLI (`doctl apps tier instance-size list`). Default: `basic-xxs`

`kind` — The type of job and when it will be run during the deployment process. It may be one of: - `UNSPECIFIED`: Default job type, will auto-complete to POST_DEPLOY kind. - `PRE_DEPLOY`: Indicates a job that runs before an app deployment. - `POST_DEPLOY`: Indicates a job that runs after an app deployment. - `FAILED_DEPLOY`: Indicates a job that runs after a component fails to deploy.

`run_command` — An optional run command to override the component's default.

`termination` — Contains a component's termination parameters.

**`AppSpecJobImageArgs`**

`registry_type` — The registry type. One of `DOCR` (DigitalOcean container registry) or `DOCKER_HUB`.

`deploy_on_pushes` — Configures automatically deploying images pushed to DOCR.

`digest` — The image digest. Cannot be specified if `tag` is provided.

`registry` — The registry name. Must be left empty for the `DOCR` registry type. Required for the `DOCKER_HUB` registry type.

`registry_credentials` — The credentials required to access a private Docker Hub or GitHub registry, in the following syntax `:`.

`tag` — The repository tag. Defaults to `latest` if not provided.

**`AppSpecJobImageDeployOnPushArgs`**

`enabled` — Whether to automatically deploy images pushed to DOCR.

**`AppSpecJobInsightsArgs`**

`logs` — Runtime logs shipped to Insights.

**`AppSpecJobInsightsLogsArgs`**

`enabled` — Whether runtime logs are collected for the component.

**`AppSpecJobTerminationArgs`**

`grace_period_seconds` — The number of seconds to wait between sending a TERM signal to a container and issuing a KILL which causes immediate shutdown. Default: 120, Minimum 1, Maximum 600.

**`AppSpecMaintenanceArgs`**

`archive` — Indicates whether the app should be archived. Setting this to true implies that enabled is set to true.

`enabled` — Indicates whether maintenance mode should be enabled for the app.

`offline_page_url` — A custom offline page to display when maintenance mode is enabled or the app is archived.

**`AppSpecServiceArgs`**

`autoscaling` — Configuration for automatically scaling this component based on metrics.

`health_check` — A health check to determine the availability of this component.

`http_port` — The internal port on which this service's run command will listen.

`internal_ports` — A list of ports on which this service will listen for internal traffic.

`liveness_health_check` — A liveness health check to determine if the worker should be restarted. Workers do not accept inbound traffic, so only HTTP liveness probes are supported (TCP is not).

**`AppSpecServiceAutoscalingArgs`**

`max_instance_count` — The maximum amount of instances for this component. Must be more than min_instance_count.

`metrics` — The metrics that the component is scaled on.

`min_instance_count` — The minimum amount of instances for this component. Must be less than max_instance_count.

**`AppSpecServiceAutoscalingMetricsArgs`**

`cpu` — Settings for scaling the component based on CPU utilization.

**`AppSpecServiceAutoscalingMetricsCpuArgs`**

`percent` — The average target CPU utilization for the component.

**`AppSpecServiceHealthCheckArgs`**

`failure_threshold` — The number of failed health checks before considered unhealthy.

`http_path` — The route path used for the HTTP health check ping.

`initial_delay_seconds` — The number of seconds to wait before beginning health checks.

`period_seconds` — The number of seconds to wait between health checks.

`port` — The health check will be performed on this port instead of component's HTTP port.

`success_threshold` — The number of successful health checks before considered healthy.

`timeout_seconds` — The number of seconds after which the check times out.

**`AppSpecServiceLivenessHealthCheckArgs`**

`port` — The port on which the health check will be performed.

**`AppSpecServiceTerminationArgs`**

`drain_seconds` — The number of seconds to wait between selecting a container instance for termination and issuing the TERM signal. Selecting a container instance for termination begins an asynchronous drain of new requests on upstream load-balancers. Default: 15 seconds, Minimum 1, Maximum 110.

**`AppSpecStaticSiteArgs`**

`catchall_document` — The name of the document to use as the fallback for any requests to documents that are not found when serving this static site.

`error_document` — The name of the error document to use when serving this static site.

`index_document` — The name of the index document to use when serving this static site.

`output_dir` — An optional path to where the built assets will be located, relative to the build context. If not set, App Platform will automatically scan for these directory names: `_static`, `dist`, `public`.

**`AppSpecVpcArgs`**

`id` — The ID of the VPC.

**`DatabaseClusterBackupRestoreArgs`**

`database_name` — The name of an existing database cluster from which the backup will be restored.

`backup_created_at` — The timestamp of an existing database cluster backup in ISO8601 combined date and time format. The most recent backup will be used if excluded.

**`DatabaseClusterMaintenanceWindowArgs`**

`day` — The day of the week on which to apply maintenance updates. May be one of `monday` through `sunday`.

`hour` — The hour in UTC at which maintenance updates will be applied as a string in 24 hour format, e.g. `13:00`.

**`DatabaseClusterStorageAutoscaleArgs`**

`enabled` — Whether storage autoscaling is enabled for the cluster.

`increment_gib` — The amount of storage, in GiB, to add when autoscaling is triggered.

`threshold_percent` — The storage utilization percentage at which autoscaling is triggered.

**`DatabaseFirewallRuleArgs`**

`type` — The type of resource that the firewall rule allows to access the database cluster. The possible values are: `droplet`, `k8s`, `ip_addr`, `tag`, or `app`.

`value` — The ID of the specific resource, the name of a tag applied to a group of resources, or the IP address that the firewall rule allows to access the database cluster.

`created_at` — The date and time when the firewall rule was created.

`uuid` — A unique identifier for the firewall rule.

**`DatabaseKafkaTopicConfigArgs`**

`cleanup_policy` — The topic cleanup policy that describes whether messages should be deleted, compacted, or both when retention policies are violated. This may be one of "delete", "compact", or "compact_delete".

`compression_type` — The topic compression codecs used for a given topic. This may be one of "uncompressed", "gzip", "snappy", "lz4", "producer", "zstd". "uncompressed" indicates that there is no compression and "producer" retains the original compression codec set by the producer.

`delete_retention_ms` — The amount of time, in ms, that deleted records are retained.

`file_delete_delay_ms` — The amount of time, in ms, to wait before deleting a topic log segment from the filesystem.

`flush_messages` — The number of messages accumulated on a topic partition before they are flushed to disk.

`flush_ms` — The maximum time, in ms, that a topic is kept in memory before being flushed to disk.

`index_interval_bytes` — The interval, in bytes, in which entries are added to the offset index.

`max_compaction_lag_ms` — The maximum time, in ms, that a particular message will remain uncompacted. This will not apply if the `compression_type` is set to "uncompressed" or it is set to `producer` and the producer is not using compression.

`max_message_bytes` — The maximum size, in bytes, of a message.

`message_down_conversion_enable` — Determines whether down-conversion of message formats for consumers is enabled.

`message_format_version` — The version of the inter-broker protocol that will be used. This may be one of "0.8.0", "0.8.1", "0.8.2", "0.9.0", "0.10.0", "0.10.0-IV0", "0.10.0-IV1", "0.10.1", "0.10.1-IV0", "0.10.1-IV1", "0.10.1-IV2", "0.10.2", "0.10.2-IV0", "0.11.0", "0.11.0-IV0", "0.11.0-IV1", "0.11.0-IV2", "1.0", "1.0-IV0", "1.1", "1.1-IV0", "2.0", "2.0-IV0", "2.0-IV1", "2.1", "2.1-IV0", "2.1-IV1", "2.1-IV2", "2.2", "2.2-IV0", "2.2-IV1", "2.3", "2.3-IV0", "2.3-IV1", "2.4", "2.4-IV0", "2.4-IV1", "2.5", "2.5-IV0", "2.6", "2.6-IV0", "2.7", "2.7-IV0", "2.7-IV1", "2.7-IV2", "2.8", "2.8-IV0", "2.8-IV1", "3.0", "3.0-IV0", "3.0-IV1", "3.1", "3.1-IV0", "3.2", "3.2-IV0", "3.3", "3.3-IV0", "3.3-IV1", "3.3-IV2", "3.3-IV3", "3.4", "3.4-IV0", "3.5", "3.5-IV0", "3.5-IV1", "3.5-IV2", "3.6", "3.6-IV0", "3.6-IV1", "3.6-IV2".

`message_timestamp_difference_max_ms` — The maximum difference, in ms, between the timestamp specific in a message and when the broker receives the message.

`message_timestamp_type` — Specifies which timestamp to use for the message. This may be one of "create_time" or "log_append_time".

`min_cleanable_dirty_ratio` — A scale between 0.0 and 1.0 which controls the frequency of the compactor. Larger values mean more frequent compactions. This is often paired with `max_compaction_lag_ms` to control the compactor frequency.

`min_insync_replicas` — The number of replicas that must acknowledge a write before it is considered successful. -1 is a special setting to indicate that all nodes must ack a message before a write is considered successful. Default is 1, indicating at least 1 replica must acknowledge a write to be considered successful.

`preallocate` — Determines whether to preallocate a file on disk when creating a new log segment within a topic.

`retention_bytes` — The maximum size, in bytes, of a topic before messages are deleted. -1 is a special setting indicating that this setting has no limit.

`retention_ms` — The maximum time, in ms, that a topic log file is retained before deleting it. -1 is a special setting indicating that this setting has no limit.

`segment_bytes` — The maximum size, in bytes, of a single topic log file.

`segment_index_bytes` — The maximum size, in bytes, of the offset index.

`segment_jitter_ms` — The maximum time, in ms, subtracted from the scheduled segment disk flush time to avoid the thundering herd problem for segment flushing.

`segment_ms` — The maximum time, in ms, before the topic log will flush to disk.

**`DatabaseOnlineMigrationSourceArgs`**

`db_name` — The name of the default database

`host` — The FQDN pointing to the database cluster's current primary node.

`port` — The port on which the database cluster is listening.

`username` — The default user for the database.

`password` — The password for the source database user. This value is stored in the Terraform state. Exactly one of `password` or `password_wo` must be set.

`password_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. The password for the source database user as a write-only argument. It is never stored in the Terraform state. It is still recorded in plan files as part of the configuration snapshot, so treat plan files as sensitive. Requires Terraform 1.11 or later and must be used with `password_wo_version`.

`password_wo_version` — An integer version of `password_wo`. Terraform cannot detect changes to write-only values, so change this value to update the password.

**`DatabaseUserSettingAclArgs`**

`permission` — The permission level applied to the ACL. This includes "admin", "consume", "produce", and "produceconsume". "admin" allows for producing and consuming as well as add/delete/update permission for topics. "consume" allows only for reading topic messages. "produce" allows only for writing topic messages. "produceconsume" allows for both reading and writing topic messages.

`topic` — A regex for matching the topic(s) that this ACL should apply to. The regex can assume one of 3 patterns: "*", "*", or "". "*" is a special value indicating a wildcard that matches on all topics. "*" defines a regex that matches all topics with the prefix. "" performs an exact match on a topic name and only applies to that topic.

`id` — An identifier for the ACL, this will be automatically assigned when you create an ACL entry

**`DedicatedInferenceModelDeploymentArgs`**

`model_provider` — The provider of the model (e.g. `digitalocean`, `huggingface`).

`model_slug` — The slug identifier for the model to deploy.

`model_id` — The unique ID of the model.

`provider_model_id` — The provider-specific model ID. Required when model_provider is 'hugging_face', optional for 'modelcatalog'.

**`DedicatedInferenceModelDeploymentAcceleratorArgs`**

`accelerator_slug` — The slug identifier for the GPU accelerator type.

`scale` — The number of accelerator units to allocate. Must be at least 1.

**`DropletAutoscaleConfigArgs`**

`cooldown_minutes` — The cooldown duration between scaling events for the Droplet Autoscale pool.

`max_instances` — The maximum number of instances to maintain in the Droplet Autoscale pool.

`min_instances` — The minimum number of instances to maintain in the Droplet Autoscale pool.

`target_cpu_utilization` — The target average CPU load (in range `[0, 1]`) to maintain in the Droplet Autoscale pool.

`target_memory_utilization` — The target average Memory load (in range `[0, 1]`) to maintain in the Droplet Autoscale pool.

`target_number_instances` — The static number of instances to maintain in the pool Droplet Autoscale pool. This argument cannot be used with any other config options.

**`DropletAutoscaleDropletTemplateArgs`**

`image` — Image slug of the Droplet Autoscale pool underlying resource(s).

`region` — Region slug of the Droplet Autoscale pool underlying resource(s).

`size` — Size slug of the Droplet Autoscale pool underlying resource(s).

`ssh_keys` — SSH fingerprints to add to the Droplet Autoscale pool underlying resource(s).

`ipv6` — Boolean flag to enable IPv6 networking on the Droplet Autoscale pool underlying resource(s).

`project_id` — Project UUID to create the Droplet Autoscale pool underlying resource(s).

`tags` — List of tags to add to the Droplet Autoscale pool underlying resource(s).

`user_data` — Custom user data that can be added to the Droplet Autoscale pool underlying resource(s). This can be a cloud init script that user may configure to setup their application workload. Stored in the Terraform state; use `user_data_wo` to avoid that.

`user_data_wo` — NOTE: This field is write-only and its value will not be updated in state as part of read operations. The user data, as a write-only argument that is never stored in the Terraform state. Requires Terraform 1.11 or later and `user_data_wo_version`. Conflicts with `user_data`.

### Volume snapshot

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/volume_snapshot.py`

**`VolumeSnapshotArgs`**

`volume_id` — The ID of the volume from which the volume snapshot originated.

`name` — A name for the volume snapshot.

`tags` — A list of the tags to be applied to this volume snapshot.

**`VolumeSnapshot`**

Provides a DigitalOcean Volume Snapshot which can be used to create a snapshot from an existing volume.

Volume Snapshots can be imported using the `snapshot id`, e.g.

## Spaces bucket CORS configuration · Get droplets · Get droplet

### Spaces bucket CORS configuration

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/spaces_bucket_cors_configuration.py`

**`SpacesBucketCorsConfigurationArgs`**

`bucket` — The name of the bucket to which to apply the CORS configuration.

`region` — The region where the bucket resides.

**`SpacesBucketCorsConfiguration`**

Provides a CORS configuration resource for Spaces, DigitalOcean's object storage product. The `SpacesBucketCorsConfiguration` resource allows Terraform to to attach CORS configuration to Spaces.

### Get droplets

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/get_droplets.py`

**`GetDropletsResult`**

A collection of values returned by getDroplets.

**`get_droplets`**

Get information on Droplets for use in other resources, with the ability to filter and sort the results. If no filters are specified, all Droplets will be returned.

This data source is useful if the Droplets in question are not managed by Terraform or you need to utilize any of the Droplets' data.

By default, only non-GPU Droplets are returned. To list only GPU Droplets, set the `gpus` attribute to `true`.

`Note` — You can use the `Droplet` data source to obtain metadata about a single Droplet if you already know the `id`, unique `name`, or unique `tag` to retrieve.

Use the `filter` block with a `key` string and `values` list to filter images.

`filters` — Filter the results. The `filter` block is documented below.

`gpus` — A boolean value specifying whether or not to list GPU Droplets

`sorts` — Sort the results. The `sort` block is documented below.

### Get droplet

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/get_droplet.py`

**`GetDropletResult`**

A collection of values returned by getDroplet.

**`get_droplet`**

Get information on a Droplet for use in other resources. This data source provides all of the Droplet's properties as configured on your DigitalOcean account. This is useful if the Droplet in question is not managed by Terraform or you need to utilize any of the Droplet's data.

This data source returns a single Droplet. When specifying a `tag`, an error is triggered if more than one Droplet is found.

`gpu` — A boolean value specifying whether or not to search GPU Droplets

`id` — The ID of the Droplet

`name` — The name of the Droplet.

`tag` — A tag applied to the Droplet.

## Get kubernetes cluster

### Get kubernetes cluster

[Source · pulumi-digitalocean 4.90.0](https://pypi.org/project/pulumi-digitalocean/4.90.0/)

Module file · `pulumi_digitalocean/get_kubernetes_cluster.py`

**`GetKubernetesClusterResult`**

A collection of values returned by getKubernetesCluster.

**`get_kubernetes_cluster`**

Retrieves information about a DigitalOcean Kubernetes cluster for use in other resources. This data source provides all of the cluster's properties as configured on your DigitalOcean account. This is useful if the cluster in question is not managed by Terraform.

`name` — The name of Kubernetes cluster.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi-digitalocean 4.90.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
