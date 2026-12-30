# Hetzner Cloud Cheat Sheet

Export server inventory with hcloud and flag machines outside the running state.

## Hetzner Cloud commands

Use hcloud with a token scoped to a dedicated Hetzner Cloud project. Replace web-lab and lab-key with your own names. Confirm current server types and location availability before provisioning. A powered-off server still incurs charges.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://github.com/hetznercloud/cli) · 32 commands

### Context and placement

**Check** · Identify the installed CLI build.

```bash
hcloud version
```

**Check** · Find configured projects and the active context.

```bash
hcloud context list
```

**Change** · Create a local context interactively using a project token.

```bash
hcloud context create sandbox
```

**Change** · Select the sandbox before changing any resources.

```bash
hcloud context use sandbox
```

**Check** · Match regional location codes to cities.

```bash
hcloud location list
```

**Check** · Check datacenters and supported placement choices.

```bash
hcloud datacenter list
```

**Check** · Look up valid type names and hardware capacity.

```bash
hcloud server-type list
```

**Check** · Review operating system images without listing private snapshots.

```bash
hcloud image list --type system
```

**Check** · Verify the public key name and fingerprint used for access.

```bash
hcloud ssh-key list
```

**Check** · Check whether servers share an anti-affinity policy.

```bash
hcloud placement-group list
```

### Server operations

**Check** · Map server names to IDs, IP addresses and state.

```bash
hcloud server list
```

**Check** · Return structured inventory for comparison between deployments.

```bash
hcloud server list -o json
```

**Check** · Review disks, location, networking and protection settings.

```bash
hcloud server describe web-lab
```

**Change** · Provision a billable lab server using a compatible type from the catalog.

```bash
hcloud server create --name web-lab --type "$SERVER_TYPE" --image ubuntu-24.04 --location fsn1 --ssh-key lab-key
```

**Change** · Mark the instance for inventory filtering. Check label-based firewall and routing rules first.

```bash
hcloud server add-label web-lab env=lab
```

**Check** · Verify the selector returns the intended machines.

```bash
hcloud server list -l env=lab
```

**Change** · Request an orderly guest shutdown and confirm the state before imaging.

```bash
hcloud server shutdown web-lab
```

**Change** · Create a billable recovery snapshot while writes are stopped.

```bash
hcloud server create-image web-lab --type snapshot --description lab-checkpoint
```

**Check** · Confirm snapshot availability and record its ID.

```bash
hcloud image list --type snapshot
```

**Change** · Bring the stopped server back online after maintenance.

```bash
hcloud server poweron web-lab
```

**Change** · Request a reboot after notifying users and draining application traffic.

```bash
hcloud server reboot web-lab
```

**Remove** · Remove a disposable instance only after confirming recovery and attached storage.

```bash
hcloud server delete web-lab
```

### Network and volumes

**Check** · Check private address ranges before allocating a network.

```bash
hcloud network list
```

**Change** · Define a private network after checking overlap with existing routes.

```bash
hcloud network create --name lab-net --ip-range 10.40.0.0/16
```

**Change** · Reserve a smaller cloud subnet inside the network range.

```bash
hcloud network add-subnet lab-net --type cloud --network-zone eu-central --ip-range 10.40.1.0/24
```

**Change** · Connect a running lab server and verify guest network configuration.

```bash
hcloud server attach-to-network web-lab --network lab-net
```

**Check** · Inspect subnet assignments and connected servers.

```bash
hcloud network describe lab-net
```

**Check** · Review firewall names and attachment counts.

```bash
hcloud firewall list
```

**Check** · Find independently managed primary addresses and association status.

```bash
hcloud primary-ip list
```

**Check** · Check movable addresses during failover planning.

```bash
hcloud floating-ip list
```

**Check** · Review regional traffic entry points.

```bash
hcloud load-balancer list
```

**Check** · Identify persistent volumes that remain after compute cleanup.

```bash
hcloud volume list
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Context` | Project credentials |
| `Location` | Data center area |
| `Label` | Key and value for grouping |
| `status` | State field used in this report |

## Before you start

Use Python 3 locally. For the optional live report configure hcloud for a test project with read access. Keep exported inventory private.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
[
  {
    "name": "api",
    "status": "running"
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
    if row.get("status") != "running":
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
hcloud context list
hcloud server list -o json > inventory.json
python3 review.py inventory.json
hcloud server list -l env=lab
```

The label selector returns only servers tagged env=lab. Compare it with the unfiltered report to locate resources outside the lab label.

## Troubleshooting

**Empty report** — Verify the selected project and credentials. Check the returned row count before treating a blank exception list as success.

**Unexpected fields** — Inspect a single record with `python3 -m json.tool inventory.json`. The field names are case-sensitive. Check pagination before using the report as a fleet total.

## Further reading

[Hetzner Cloud documentation](https://github.com/hetznercloud/cli)


## Practice lab

### A private address is unreachable

Compare the network address range, subnet, network zone and assigned server address. Check the route on each endpoint. Verify the return path and distinguish the public primary address from the private attachment before changing any network configuration.

## Hetzner Cloud reference

These notes compare resource settings available through Terraform, Pulumi and the Python SDK. Each section names its interface.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Terraform · Docs · Docs / Terraform · Firewall lookup

### Terraform · Docs · Docs

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/index.md)

#### Hetzner Cloud Provider

The Hetzner Cloud (hcloud) provider is used to interact with the resources supported by Hetzner Cloud. The provider needs to be configured with the proper credentials before it can be used.

#### Argument Reference

`token` - (Required, string) This is the Hetzner Cloud API Token, can also be specified with the `HCLOUD_TOKEN` environment variable.

endpoint - (Optional, string) Hetzner Cloud API endpoint, can be used to override the default API Endpoint

endpoint_hetzner - (Optional, string) Hetzner API endpoint, can be used to override the default API Endpoint

`poll_interval` - (Optional, string) Configures the interval in which actions are polled by the client. Default `500ms`. Increase this interval if you run into rate limiting errors.

`poll_function` - (Optional, string) Configures the type of function to be used during the polling. Valid values are `constant` and `exponential`. Default `exponential`.

#### Delete Protection

The Hetzner Cloud API allows to protect resources from deletion by putting a "lock" on them. This can also be configured through Terraform through the `delete_protection` argument on resources that support it.

Please note, that this does not protect deletion from Terraform itself, as the Provider will lift the lock in that case. If you also want to protect your resources from deletion by Terraform, you can use the `prevent_destroy` lifecycle attribute.

#### Experimental features

Experimental features are published as part of our regular releases (e.g. a product public beta). During an experimental phase, breaking changes on those features may occur within minor releases.

The stability of experimental features is not related to the stability of its upstream API.

Experimental features have different levels of maturity (e.g. experimental, alpha, beta) based on the maturity of the upstream API.

While experimental features will be announced in the release notes, you can also find whether a resource, datasource or function is experimental in its documentation:

```markdown
Experimental: $PRODUCT is $MATURITY, breaking changes may occur within minor releases. See https://docs.hetzner.cloud/changelog#$SLUG for more details.
```

### Terraform · Certificate lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/certificate.md)

#### hcloud_certificate

Provides details about a specific Hetzner Cloud Certificate.

```terraform
data "hcloud_certificate" "sample_certificate_1" {
  name = "sample-certificate-1"
}

data "hcloud_certificate" "sample_certificate_2" {
  id = "4711"
}
```

#### Argument Reference

`id` - ID of the certificate.

`name` - Name of the certificate.

`with_selector` - (Optional, string) Label selector

#### Attribute Reference

`id` - (int) Unique ID of the certificate.

`name` - (string) Name of the Certificate.

`certificate` - (string) PEM encoded TLS certificate.

`labels` - (map) User-defined labels (key-value pairs) assigned to the certificate.

`domain_names` - (list) Domains and subdomains covered by the certificate.

`fingerprint` - (string) Fingerprint of the certificate.

`created` - (string) Point in time when the Certificate was created at Hetzner Cloud (in ISO-8601 format).

`not_valid_before` - (string) Point in time when the Certificate becomes valid (in ISO-8601 format).

`not_valid_after` - (string) Point in time when the Certificate stops being valid (in ISO-8601 format).

### Terraform · Datacenter lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/datacenter.md)

#### hcloud_datacenter (Data Source)

Provides details about a specific Hetzner Cloud Datacenter.

Use this resource to get detailed information about a specific Datacenter.

#### Optional

`id` (Number) ID of the Datacenter.

`name` (String) Name of the Datacenter.

#### Read-Only

`available_server_type_ids` (List of Number, Deprecated) List of currently available Server Types in the Datacenter.

`description` (String) Description of the Datacenter.

`location` (Map of String) Location of the Datacenter. See the Hetzner Docs

`supported_server_type_ids` (List of Number, Deprecated) List of supported Server Types in the Datacenter.

### Terraform · Datacenters lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/datacenters.md)

#### hcloud_datacenters (Data Source)

Provides a list of available Hetzner Cloud Datacenters.

This resource may be useful to create highly available infrastructure, distributed across several Datacenters.

#### Read-Only

`datacenter_ids` (List of String, Deprecated)

`descriptions` (List of String, Deprecated)

`id` (String) The ID of this resource.

`names` (List of String, Deprecated)

### Terraform · Firewall lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/firewall.md)

#### hcloud_firewall

Provides details about a specific Hetzner Cloud Firewall.

```terraform
data "hcloud_firewall" "sample_firewall_1" {
  name = "sample-firewall-1"
}

data "hcloud_firewall" "sample_firewall_2" {
  id = "4711"
}
```

#### Argument Reference

`id` - ID of the firewall.

`name` - Name of the firewall.

`most_recent` - (Optional, bool) Return most recent firewall if multiple are found.

#### Attribute Reference

`id` - (int) Unique ID of the Firewall.

`name` - (string) Name of the Firewall.

`rule` - (string) Configuration of a Rule from this Firewall.

`labels` - (map) User-defined labels (key-value pairs)

`apply_to` - Configuration of the Applied Resources

`direction` - (Required, string) Direction of the Firewall Rule. `in`, `out`

`protocol` - (Required, string) Protocol of the Firewall Rule. `tcp`, `icmp`, `udp`, `gre`, `esp`

`port` - (Required, string) Port of the Firewall Rule. Required when `protocol` is `tcp` or `udp`

`source_ips` - (Required, List) List of CIDRs that are allowed within this Firewall Rule (when `direction` is `in`)

`destination_ips` - (Required, List) List of CIDRs that are allowed within this Firewall Rule (when `direction` is `out`)

`description` - (Optional, string) Description of the firewall rule

`label_selector` - (string) Label Selector to select servers the firewall is applied to. Empty if a server is directly referenced

`server` - (int) ID of a server where the firewall is applied to. `0` if applied to a label_selector

## Terraform · Firewalls lookup / Terraform · Inference model lookup

### Terraform · Firewalls lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/firewalls.md)

#### hcloud_firewalls

Provides details about multiple Hetzner Cloud Firewall.

#### Argument Reference

`most_recent` - (Optional, bool) Sorts list by date.

#### Attribute Reference

`firewalls` - (list) List of all matching firewalls. See `data.hcloud_firewall` for schema.

### Terraform · Floating IP lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/floating_ip.md)

#### hcloud_floating_ip (Data Source)

Provides details about a Hetzner Cloud Floating IP.

#### Optional

`id` (Number) ID of the Floating IP.

`ip_address` (String) IP address of the Floating IP.

`name` (String) Name of the Floating IP.

`selector` (String, Deprecated) Filter results using a Label Selector.

`with_selector` (String) Filter results using a Label Selector.

#### Read-Only

`delete_protection` (Boolean) Whether delete protection is enabled.

`description` (String) Description of the Floating IP.

`home_location` (String) Name of the Location for the Floating IP (routing is optimized for that location). Optional if `server_id` attribute is passed. See the Hetzner Docs

`ip_network` (String) IP network of the Floating IP for IPv6 addresses. Only set if `type` is `ipv6`.

`labels` (Map of String) User-defined labels (key-value pairs) for the resource.

`server_id` (Number) ID of the Server the Floating IP should be assigned to. Optional if `home_location` attribute is passed.

`type` (String) Type of the Floating IP (`ipv4` or `ipv6`).

### Terraform · Image lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/image.md)

#### hcloud_image (Data Source)

Provides details about a Hetzner Cloud Image.

It is recommended to always provide the image architecture (using ''with_architecture'').

#### Optional

`id` (Number) ID of the Image.

`include_deprecated` (Boolean) Include deprecated images.

`most_recent` (Boolean) Sort results by created date, and return the most recent result.

`name` (String) Name of the Image, only present when the type is `system`.

`with_architecture` (String) Filter results by architecture, for example `x86` (default) or `arm`.

`with_status` (Set of String) Filter results by statuses, for example `creating` or `available`.

#### Read-Only

`architecture` (String) CPU architecture compatible with the Image.

`created` (String) Point in time when the Image was created (in RFC3339 format).

`deprecated` (String, Deprecated) Point in time when the Image was marked as deprecated (in RFC3339 format).

`deprecation_announced` (String) Date of the Image deprecation announcement.

`description` (String) Description of the Image.

`is_deprecated` (Boolean) Whether the Image is deprecated.

`os_flavor` (String) Flavor of the operating system contained in the Image.

`os_version` (String) Version of the operating system contained in the Image.

`rapid_deploy` (Boolean) Whether the Image is optimized for a rapid deployment.

`type` (String) Type of the Image, for example `system`, `backup` or `snapshot`.

`unavailable_after` (String) Date of the Image removal. After this date, the Image cannot be used anymore.

### Terraform · Images lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/images.md)

#### hcloud_images (Data Source)

Provides a list of Hetzner Storage Images.

#### Optional

`most_recent` (Boolean) Sort results by created date.

`with_architecture` (Set of String) Filter results by architecture, for example `x86` or `arm`.

### Terraform · Inference model lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/inference_model.md)

#### hcloud_inference_model (Data Source)

Provides details about a Hetzner Inference Model.

Experimental: Support for the Inference API is experimental, breaking changes may occur within minor releases. See for more details.

#### Optional

`id` (Number) ID of the Inference Model.

`name` (String) Name of the Inference Model.

#### Read-Only

`category` (String) Category of the Inference Model.

`context_size` (Number) Context window of the Inference Model in tokens.

`deprecation_announced` (String) Date of the Inference Model deprecation announcement.

`description` (String) Display name of the Inference Model.

`is_deprecated` (Boolean) Whether the Inference Model is deprecated.

`parameter_size` (String) Parameter size of the Inference Model.

`quantization` (String) Quantization of the Inference Model.

`tasks` (List of String) Tasks of the Inference Model.

`unavailable_after` (String) Date of the Inference Model removal. After this date, the Inference Model cannot be used anymore.

## Terraform · Inference token lookup / Terraform · Load balancers lookup

### Terraform · Inference token lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/inference_token.md)

#### hcloud_inference_token (Data Source)

Provides details about a Hetzner Inference Token.

The Inference Token per-model usage details are not supported in this provider.

#### Optional

`id` (Number) ID of the Inference Token.

`name` (String) Name of the Inference Token.

#### Read-Only

`inference_token_type` (String) Name of the Inference Token Type.

`key_prefix` (String) Prefix of the Inference Token key.

#### Nested Schema for cost_cap

`net` (String) Amount without VAT as a decimal string.

### Terraform · Inference token type lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/inference_token_type.md)

#### hcloud_inference_token_type (Data Source)

Provides details about a Hetzner Inference Token Type.

#### Optional

`id` (Number) ID of the Inference Token Type.

`name` (String) Name of the Inference Token Type.

#### Read-Only

`available` (Boolean) Whether Inference Tokens of this type can currently be created.

`deprecation_announced` (String) Date of the Inference Token Type deprecation announcement.

`description` (String) Description of the Inference Token Type.

`is_deprecated` (Boolean) Whether the Inference Token Type is deprecated.

`kind` (String) How an Inference Token of this type is billed.

`unavailable_after` (String) Date of the Inference Token Type removal. After this date, the Inference Token Type cannot be used anymore.

### Terraform · Load balancer lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/load_balancer.md)

#### hcloud_load_balancer

Provides details about a specific Hetzner Cloud Load Balancer.

#### Argument Reference

`id` - ID of the Load Balancer.

`name` - Name of the Load Balancer.

`with_selector` - Label Selector.

#### Attributes Reference

`id` - (int) Unique ID of the Load Balancer.

`load_balancer_type` - (string) Name of the Type of the Load Balancer.

`name` - (string) Name of the Load Balancer.

`location` - (string) Name of the location the Load Balancer is in. See the Hetzner Docs

`ipv4` - (string) IPv4 Address of the Load Balancer.

`ipv4_id` - (Optional, string) ID of the Primary IPv4 of the Load Balancer.

`ipv6` - (string) IPv4 Address of the Load Balancer.

`ipv6_id` - (Optional, string) ID of the Primary IPv6 of the Load Balancer.

`algorithm` - (Optional) Configuration of the algorithm the Load Balancer use.

`target` - (list) List of targets of the Load Balancer.

`service` - (list) List of services a Load Balancer provides.

`delete_protection` - (bool) Whether delete protection is enabled.

`type` - (string) Type of the Load Balancer Algorithm. `round_robin` or `least_connection`

`type` - (string) Type of the target. `server` or `label_selector`

`server_id` - (int) ID of the server which should be a target for this Load Balancer.

`label_selector` - (string) Label Selector to add a group of resources based on the label.

`protocol` - (string) Protocol of the service. `http`, `https` or `tcp`

`listen_port` - (int) Port the service listen on. Can be everything between `1` and `65535`. Must be unique per Load Balancer.

`destination_port` - (int) Port the service connects to the targets on. Can be everything between `1` and `65535`.

`http` - (list) List of http configurations when `protocol` is `http` or `https`.

`health_check` - (list) List of http configurations when `protocol` is `http` or `https`.

`sticky_sessions` - (string) Determine if sticky sessions are enabled or not.

`cookie_name` - (string) Name of the cookie for sticky session.

`cookie_lifetime` - (int) Lifetime of the cookie for sticky session (in seconds).

`certificates` - (list[int]) List of IDs from certificates which the Load Balancer has.

`redirect_http` - (string) Determine if all requests from port 80 should be redirected to port 443.

`protocol` - (string) Protocol the health check uses. `http`, `https` or `tcp`

`port` - (int) Port the health check tries to connect to. Can be everything between `1` and `65535`.

### Terraform · Load balancer type lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/load_balancer_type.md)

#### hcloud_load_balancer_type (Data Source)

Provides details about a specific Hetzner Cloud Load Balancer Type.

Use this resource to get detailed information about a specific Load Balancer Type.

#### Optional

`id` (Number) ID of the Load Balancer Type.

`name` (String) Name of the Load Balancer Type.

#### Read-Only

`deprecation_announced` (String) Date of the Load Balancer Type deprecation announcement.

`description` (String) Description of the Load Balancer Type.

`is_deprecated` (Boolean) Whether the Load Balancer Type is deprecated.

`max_assigned_certificates` (Number) Maximum number of certificates that can be assigned for the Load Balancer of this type.

`max_connections` (Number) Maximum number of simultaneous open connections for the Load Balancer of this type.

`max_services` (Number) Maximum number of services for the Load Balancer of this type.

`max_targets` (Number) Maximum number of targets for the Load Balancer of this type.

`unavailable_after` (String) Date of the Load Balancer Type removal. After this date, the Load Balancer Type cannot be used anymore.

### Terraform · Load balancers lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/load_balancers.md)

#### hcloud_load_balancer

Provides details about multiple Hetzner Cloud Load Balancers.

#### Attributes Reference

`load_balancers` - (list) List of all matching load balancers. See `data.hcloud_load_balancer` for schema.

## Terraform · Location lookup / Terraform · Placement group lookup

### Terraform · Location lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/location.md)

#### hcloud_location (Data Source)

Provides details about a specific Hetzner Cloud Location.

Use this resource to get detailed information about a specific Location.

#### Optional

`id` (Number) ID of the Location.

`name` (String) Name of the Location.

#### Read-Only

`city` (String) Name of the closest city to the Location. City name and optionally state in short form.

`country` (String) Country the Location resides in. ISO 3166-1 alpha-2 code of the country.

`description` (String) Description of the Location.

`latitude` (Number) Latitude of the city closest to the Location.

`longitude` (Number) Longitude of the city closest to the Location.

### Terraform · Locations lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/locations.md)

#### hcloud_locations (Data Source)

Provides a list of available Hetzner Cloud Locations.

This resource may be useful to create highly available infrastructure, distributed across several locations.

#### Read-Only

`location_ids` (List of String, Deprecated)

### Terraform · Network lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/network.md)

Provides details about a Hetzner Cloud network. This resource is useful if you want to use a non-terraform managed network.

#### Argument Reference

`id` - ID of the Network.

`name` - Name of the Network.

#### Attributes Reference

`id` - Unique ID of the Network.

`ip_range` - IPv4 prefix of the Network.

`expose_routes_to_vswitch` - (bool) Indicates if the routes from this network should be exposed to the vSwitch connection. The exposing only takes effect if a vSwitch connection is active.

### Terraform · Network members lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/network_members.md)

#### hcloud_network_members (Data Source)

Provides a list of Hetzner Cloud Network Members.

#### Optional

`with_status` (Set of String) Filter members by status. May be used multiple times.

`with_subnet` (Set of String) Filter members by subnet. May be used multiple times.

`with_type` (Set of String) Filter members by type. May be used multiple times.

#### Nested Schema for members

`alias_ips` (Set of String) Additional IP addresses of the Resource within the Network.

`id` (Number) ID of the Resource attached to the Network.

`ip` (String) IP address of the Resource within the Network.

`status` (String) Status of the Resource within the Network.

`type` (String) Type of the Resource attached to the Network.

### Terraform · Placement group lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/placement_group.md)

#### hcloud_placement_group

Provides details about a specific Hetzner Cloud Placement Group.

```terraform
data "hcloud_placement_group" "sample_placement_group_1" {
  name = "sample-placement-group-1"
}

data "hcloud_placement_group" "sample_placement_group_2" {
  id = "4711"
}
```

#### Argument Reference

`id` - ID of the placement group.

`name` - Name of the placement group.

`most_recent` - (Optional, bool) Return most recent placement group if multiple are found.

#### Attribute Reference

`id` - (int) Unique ID of the Placement Group.

`name` - (string) Name of the Placement Group.

`type` - (string) Type of the Placement Group.

## Terraform · Placement groups lookup / Terraform · Servers lookup

### Terraform · Placement groups lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/placement_groups.md)

#### hcloud_placement_groups

Provides details about multiple Hetzner Cloud Placement Groups.

#### Attribute Reference

`placement_groups` - (list) List of all matching placement groups. See `data.hcloud_placement_group` for schema.

### Terraform · Primary IP lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/primary_ip.md)

#### hcloud_primary_ip (Data Source)

Provides details about a Hetzner Cloud Primary IP.

#### datacenter attribute

The `datacenter` attribute is marked for removal since `v1.67.0`, you must use the `location` attribute instead.

#### Optional

`id` (Number) ID of the Primary IP.

`ip_address` (String) IP address of the Primary IP.

`name` (String) Name of the Primary IP.

#### Read-Only

`auto_delete` (Boolean) Whether auto delete is enabled.

`datacenter` (String, Deprecated) Name of the Datacenter of the Primary IP.

`ip_network` (String) IP network of the Primary IP for IPv6 addresses. Only set if `type` is `ipv6`.

`location` (String) Name of the Location of the Primary IP.

`type` (String) Type of the Primary IP (`ipv4` or `ipv6`).

### Terraform · Server lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/server.md)

Provides details about a Hetzner Cloud Server. This resource is useful if you want to use a non-terraform managed server.

#### Argument Reference

`id` - ID of the server.

`name` - Name of the server.

`with_status` - (Optional, list) List only servers with the specified status, could contain `initializing`, `starting`, `running`, `stopping`, `off`, `deleting`, `rebuilding`, `migrating`, `unknown`.

#### Attributes Reference

`id` - (int) Unique ID of the server.

`name` - (string) Name of the server.

`server_type` - (string) Name of the server type.

`image` - (string) Name or ID of the image the server was created from.

`location` - (string) The location name. See the Hetzner Docs

`datacenter` - (string, deprecated) The datacenter name. See the Hetzner Docs

`backup_window` - (string) The backup window of the server, if enabled.

`backups` - (bool) Whether backups are enabled.

`iso` - (string) ID or Name of the mounted ISO image. Architecture of ISO must equal the server (type) architecture.

`ipv6_address` - (string) The first IPv6 address of the assigned network.

`status` - (string) The status of the server.

`rebuild_protection` - (bool) Whether rebuild protection is enabled.

`primary_disk_size` - (int) The size of the primary disk in GB.

`network_id` - (int) The unique identifier for the network.

`ip` - (string) The server's IP address within the network.

`alias_ips` - (list) A list of alias IP addresses assigned to the server in the network.

`mac_address` - (string) The MAC address associated with the server's private network interface.

### Terraform · Server type lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/server_type.md)

#### hcloud_server_type (Data Source)

Provides details about a specific Hetzner Cloud Server Type.

Use this resource to get detailed information about specific Server Type.

#### Optional

`id` (Number) ID of the Server Type.

`name` (String) Name of the Server Type.

#### Read-Only

`architecture` (String) Architecture of the cpu for a Server of this type.

`category` (String) Category of the Server Type.

`cores` (Number) Number of cpu cores for a Server of this type.

`cpu_type` (String) Type of cpu for a Server of this type.

`deprecation_announced` (String, Deprecated) Date of the Server Type deprecation announcement.

`description` (String) Description of the Server Type.

`disk` (Number) Disk size in GB for a Server of this type.

`is_deprecated` (Boolean, Deprecated) Whether the Server Type is deprecated.

`memory` (Number) Memory in GB for a Server of this type.

`storage_type` (String) Type of boot drive for a Server of this type.

`unavailable_after` (String, Deprecated) Date of the Server Type removal. After this date, the Server Type cannot be used anymore.

#### Nested Schema for locations

`available` (Boolean) Whether the Server Type is temporarily unavailable in this Location.

`deprecation_announced` (String) Date of the Server Type deprecation announcement.

`is_deprecated` (Boolean) Whether the Server Type is deprecated.

`recommended` (Boolean) Whether the Server Type is recommended in this Location.

`unavailable_after` (String) Date of the Server Type removal. After this date, the Server Type cannot be used anymore.

### Terraform · Servers lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/servers.md)

Provides details about multiple Hetzner Cloud Servers. This resource is useful if you want to use non-terraform managed servers.

#### Attributes Reference

`servers` - (list) List of all matching servers. See `data.hcloud_server` for schema.

## Terraform · SSH key lookup / Terraform · Storage box type lookup

### Terraform · SSH key lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/ssh_key.md)

#### hcloud_ssh_key (Data Source)

Provides details about a specific Hetzner Cloud SSH Key.

This resource is useful if you want to use a non-terraform managed SSH Key.

#### Optional

`fingerprint` (String) Fingerprint of the SSH Key.

`id` (Number) ID of the SSH Key.

`name` (String) Name of the SSH Key.

#### Read-Only

`public_key` (String) Public key of the SSH Key pair.

### Terraform · Storage box lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/storage_box.md)

#### hcloud_storage_box (Data Source)

Provides details about a Hetzner Storage Box.

#### Optional

`id` (Number) ID of the Storage Box.

`name` (String) Name of the Storage Box.

#### Read-Only

`location` (String) Name of the Location.

`server` (String) FQDN of the Storage Box.

`storage_box_type` (String) Name of the Storage Box Type.

`system` (String) Host system of the Storage Box.

`username` (String) Primary username of the Storage Box.

#### Nested Schema for access_settings

`reachable_externally` (Boolean) Whether access from outside the Hetzner network is allowed.

`samba_enabled` (Boolean) Whether the Samba subsystem is enabled.

`ssh_enabled` (Boolean) Whether the SSH subsystem is enabled.

`webdav_enabled` (Boolean) Whether the WebDAV subsystem is enabled.

`zfs_enabled` (Boolean) Whether the ZFS snapshot folder is visible.

#### Nested Schema for snapshot_plan

`day_of_month` (Number) Day of the month when the Snapshot Plan is executed. Null means every day.

`day_of_week` (Number) Day of the week when the Snapshot Plan is executed. Starts at 0 for Sunday til 6 for Saturday. Note that this differs from the API, which uses 1 (Monday) through 7 (Sunday). Null means every day.

`hour` (Number) Hour when the Snapshot Plan is executed (UTC).

`max_snapshots` (Number) Maximum amount of Snapshots that will be created by this Snapshot Plan. Older Snapshots will be deleted.

`minute` (Number) Minute when the Snapshot Plan is executed (UTC).

### Terraform · Storage box snapshot lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/storage_box_snapshot.md)

#### hcloud_storage_box_snapshot (Data Source)

Provides details about a Hetzner Storage Box Snapshot.

#### Required

`storage_box_id` (Number) ID of the Storage Box.

#### Optional

`id` (Number) ID of the Storage Box Snapshot.

`name` (String) Name of the Storage Box Snapshot.

#### Read-Only

`description` (String) Description of the Storage Box Snapshot.

`is_automatic` (Boolean) Whether the Storage Box Snapshot was created automatically.

#### Nested Schema for stats

`size` (Number) Current storage requirements of the Snapshot in bytes.

`size_filesystem` (Number) Size of the compressed file system contained in the Snapshot in bytes.

### Terraform · Storage box subaccount lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/storage_box_subaccount.md)

#### hcloud_storage_box_subaccount (Data Source)

Provides details about a Hetzner Storage Box Subaccount.

#### Optional

`id` (Number) ID of the Storage Box Subaccount.

`name` (String) Name of the Storage Box Subaccount.

`username` (String) Username of the Storage Box Subaccount.

#### Read-Only

`description` (String) Description of the Storage Box Subaccount.

`home_directory` (String) Home directory of the Storage Box Subaccount.

`server` (String) FQDN of the Storage Box Subaccount.

#### Nested Schema for access_settings

`readonly` (Boolean) Whether the Subaccount is read-only.

### Terraform · Storage box type lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/storage_box_type.md)

#### hcloud_storage_box_type (Data Source)

Provides details about a Hetzner Storage Box Type.

#### Optional

`id` (Number) ID of the Storage Box Type.

`name` (String) Name of the Storage Box Type.

#### Read-Only

`automatic_snapshot_limit` (Number) Maximum number of snapshots created automatically by a snapshot plan.

`deprecation_announced` (String) Date of the Storage Box Type deprecation announcement.

`description` (String) Description of the Storage Box Type.

`is_deprecated` (Boolean) Whether the Storage Box Type is deprecated.

`size` (Number) Available storage in bytes.

`snapshot_limit` (Number) Maximum number of allowed manual snapshots.

`subaccounts_limit` (Number) Maximum number of subaccounts.

`unavailable_after` (String) Date of the Storage Box Type removal. After this date, the Storage Box Type cannot be used anymore.

## Terraform · Volume lookup / Terraform · Multiple projects

### Terraform · Volume lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/volume.md)

Provides details about a Hetzner Cloud volume. This resource is useful if you want to use a non-terraform managed volume.

#### Argument Reference

`id` - ID of the volume.

`name` - Name of the volume.

`with_status` - (Optional, list) List only volumes with the specified status, could contain `creating` or `available`.

#### Attributes Reference

`id` - (int) Unique ID of the volume.

`name` - (string) Name of the volume.

`size` - (int) Size of the volume.

`linux_device` - (string) Device path on the file system for the Volume.

### Terraform · Zone lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/zone.md)

#### hcloud_zone (Data Source)

Provides details about a Hetzner Cloud Zone.

For Internationalized domain names (IDN), see the `provider::hcloud::idna` function.

#### Optional

`id` (Number) ID of the Zone.

`name` (String) Name of the Zone.

#### Read-Only

`mode` (String) Mode of the Zone.

`registrar` (String) Registrar of the Zone.

`ttl` (Number) Default Time To Live (TTL) of the Zone.

#### Nested Schema for authoritative_nameservers

`assigned` (List of String) Authoritative Hetzner nameservers assigned to the Zone.

#### Nested Schema for primary_nameservers

`address` (String) Public IPv4 or IPv6 address of the primary nameserver.

`port` (Number) Port of the primary nameserver.

`tsig_algorithm` (String) Transaction signature (TSIG) algorithm used to generate the TSIG key.

`tsig_key` (String, Sensitive) Transaction signature (TSIG) key

### Terraform · Zone rrset lookup

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/data-sources/zone_rrset.md)

#### hcloud_zone_rrset (Data Source)

Provides details about a Hetzner Cloud Zone Resource Record Set (RRSet).

#### Required

`zone` (String) ID or Name of the parent Zone.

#### Optional

`id` (String) ID of the Zone RRSet.

`name` (String) Name of the Zone RRSet.

`type` (String) Type of the Zone RRSet.

#### Read-Only

`change_protection` (Boolean) Whether change protection is enabled.

`ttl` (Number) Time To Live (TTL) of the Zone RRSet.

#### Nested Schema for records

`comment` (String) Comment of the record.

`value` (String) Value of the record.

### Terraform · Idna

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/functions/idna.md)

Converts a Internationalized Domain Name (IDN) to ASCII using Punycode.

The conversion is defined by Golang's IDNA package. See for more details.

#### Arguments

`domain` (String) Domain to convert.

### Terraform · Multiple projects

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/guides/multiple-projects.md)

#### Manage resources across multiple Hetzner projects

In some scenarios, it is useful to manage you Hetzner Cloud resources across multiple projects.

## Terraform · S3 object storage / Terraform · Floating IP assignment

### Terraform · S3 object storage

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/guides/s3-object-storage.md)

#### Use Hetzner Object Storage (S3)

As of today, there's no native Hetzner Cloud API to manage the S3 buckets and credentials. Therefore, the only supported method for managing the resources of a Hetzner Object Storage is via third-party providers.

We provide an example workflow for creating buckets in the Hetzner documentation.

### Terraform · Firewall

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/firewall.md)

#### hcloud_firewall

Provides a Hetzner Cloud Firewall to represent a Firewall in the Hetzner Cloud.

#### Argument Reference

`name` - (Optional, string) Name of the Firewall.

`labels` - (Optional, map) User-defined labels (key-value pairs) should be created with.

`rule` - (Optional) Configuration of a Rule from this Firewall.

`direction` - (Required, string) Direction of the Firewall Rule. `in`

`port` - (Required, string) Port of the Firewall Rule. Required when `protocol` is `tcp` or `udp`. You can use `any` to allow all ports for the specific protocol. Port ranges are also possible: `80-85` allows all ports between 80 and 85.

`source_ips` - (Required, List) List of IPs or CIDRs that are allowed within this Firewall Rule (when `direction` is `in`)

`destination_ips` - (Required, List) List of IPs or CIDRs that are allowed within this Firewall Rule (when `direction` is `out`)

`label_selector` - (Optional, string) Label Selector to select servers the firewall should be applied to (only one of `server` and `label_selector`can be applied in one block)

`server` - (Optional, int) ID of the server you want to apply the firewall to (only one of `server` and `label_selector`can be applied in one block)

#### Attributes Reference

`rule` - Configuration of a Rule from this Firewall.

#### Import

Firewalls can be imported using its `id`:

```shell
terraform import hcloud_firewall.example "$FIREWALL_ID"
```

### Terraform · Firewall attachment

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/firewall_attachment.md)

#### hcloud_firewall_attachment

Attaches resource to a Hetzner Cloud Firewall.

_Note_: only one `hcloud_firewall_attachment` per Firewall is allowed. Any resources that should be attached to that Firewall need to be specified in that `hcloud_firewall_attachment`.

#### Ensure a server is attached to a Firewall on first boot

The `firewall_ids` property of the `hcloud_server` resource ensures that a server is attached to the specified Firewalls before its first boot. This is not the case when using the `hcloud_firewall_attachment` resource to attach servers to a Firewall. In some scenarios this may pose a security risk.

The following workaround ensures that a server is attached to a Firewall _before_ it first boots. However, the workaround requires two Firewalls. Additionally the server resource definition needs to ignore any remote changes to the `hcloud_server.firewall_ids` property. This is done using the `ignore_remote_firewall_ids` property of `hcloud_server`.

#### Argument Reference

`server_ids` - (Optional, List) List of Server IDs to attach to the firewall.

`label_selectors` - (Optional, List) List of label selectors used to select resources to attach to the firewall.

#### Attribute Reference

`id` (int) - Unique ID representing this `hcloud_firewall_attachment`.

`server_ids` (List) - List of Server IDs attached to the Firewall.

`label_selectors` (List) - List of label selectors attached to the Firewall.

#### Import

Firewall Attachments can be imported using the `id` of the firewall:

```shell
terraform import hcloud_firewall_attachment.example "$FIREWALL_ID"
```

### Terraform · Floating IP

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/floating_ip.md)

#### hcloud_floating_ip (Resource)

Provides a Hetzner Cloud Floating IP resource.

#### Optional

`server_id` (Number) ID of the Server the Floating IP should be assigned to. Optional if the `home_location` attribute is passed.

#### Read-Only

`id` (String) ID of the Floating IP.

#### Import

In Terraform v1.5.0 and later, the `import` block can be used with the `id` attribute, for example:

```terraform
import {
  to = hcloud_floating_ip.example
  id = "$FLOATING_IP_ID"
}
```

The `terraform import` command can be used, for example:

```shell
terraform import hcloud_floating_ip.example "$FLOATING_IP_ID"
```

### Terraform · Floating IP assignment

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/floating_ip_assignment.md)

#### hcloud_floating_ip_assignment (Resource)

Provides a Hetzner Cloud Floating IP Assignment resource.

#### Required

`floating_ip_id` (Number) ID of the Floating IP.

#### Read-Only

`id` (String) ID of the Floating IP Assignment.

```terraform
import {
  to = hcloud_floating_ip_assignment.example
  id = "$FLOATING_IP_ID"
}
```

## Terraform · Inference token / Terraform · Load balancer target

### Terraform · Inference token

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/inference_token.md)

#### hcloud_inference_token (Resource)

Provides a Hetzner Inference Token resource.

This can be used to create, modify, and delete Inference Tokens.

If the Inference Token resource was imported, the key value will be null because it is only returned by the API during creation.

#### Read-Only

`key` (String, Sensitive) Key of the Inference Token.

```terraform
import {
  to = hcloud_inference_token.example
  id = "$INFERENCE_TOKEN_ID"
}

import {
  to = hcloud_inference_token.example
  id = "$INFERENCE_TOKEN_NAME"
}
```

### Terraform · Load balancer

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/load_balancer.md)

#### hcloud_load_balancer

Provides a Hetzner Cloud Load Balancer to represent a Load Balancer in the Hetzner Cloud.

#### Argument Reference

`name` - (Required, string) Name of the Load Balancer.

`load_balancer_type` - (Required, string) Type of the Load Balancer.

`location` - (Optional, string) The location name of the Load Balancer. Require when no network_zone is set. See the Hetzner Docs

`network_zone` - (Optional, string) The Network Zone of the Load Balancer. Require when no location is set.

`delete_protection` - (Optional, bool) Enable or disable delete protection. See "Delete Protection" in the Provider Docs for details.

`ipv4_id` - (Optional, string) ID of the Primary IPv4 for the Load Balancer.

`ipv6_id` - (Optional, string) ID of the Primary IPv6 for the Load Balancer.

`type` - (Required, string) Type of the Load Balancer Algorithm. `round_robin` or `least_connections`

#### Attributes Reference

`ipv6` - (string) IPv6 Address of the Load Balancer.

`type` - (string) Type of the Load Balancer Algorithm. `round_robin` or `least_connections`

#### Import

Load Balancers can be imported using its `id`:

```shell
terraform import hcloud_load_balancer.example "$LOAD_BALANCER_ID"
```

### Terraform · Load balancer network

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/load_balancer_network.md)

#### hcloud_load_balancer_network (Resource)

Manage the attachment of a Load Balancer in a Network in the Hetzner Cloud.

#### Required

`load_balancer_id` (Number) ID of the Load Balancer.

#### Optional

`enable_public_interface` (Boolean) Wether the Load Balancer public interface is enabled. Default is `true`.

`ip` (String) IP to assign to the Load Balancer.

`network_id` (Number) ID of the Network to attach the Load Balancer to. Using `subnet_id` is preferred. Required if `subnet_id` is not set. If `subnet_id` or `ip` are not set, the Load Balancer will be attached to the last subnet (ordered by `ip_range`).

`subnet_id` (String) ID of the Subnet to attach the Load Balancer to. Required if `network_id` is not set.

```terraform
import {
  id = "${hcloud_load_balancer.example.id}-${hcloud_network.example.id}"
  to = hcloud_load_balancer_network.attachment
}
```

### Terraform · Load balancer service

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/load_balancer_service.md)

#### hcloud_load_balancer_service

Define services for Hetzner Cloud Load Balancers.

#### TLS Termination and Passthrough

TLS termination — set `protocol = "https"` and attach one or more `certificates`. The Load Balancer terminates the TLS connection, so it can inspect and modify HTTP traffic (sticky sessions, HTTP-to-HTTPS redirects, HTTP health checks, etc.).

```terraform
  resource "hcloud_load_balancer_service" "tls_termination" {
    load_balancer_id = hcloud_load_balancer.load_balancer.id
    protocol         = "https"
    listen_port      = 443
    destination_port = 80

    http {
      certificates = [hcloud_managed_certificate.cert.id]
    }
  }
```

TLS passthrough — set `protocol = "tcp"` and forward the TLS port (usually `443`). The Load Balancer forwards the raw TCP stream to the targets, which terminate TLS themselves. No `certificates` are configured on the Load Balancer, and HTTP-level features are unavailable because the traffic stays encrypted.

```terraform
  resource "hcloud_load_balancer_service" "tls_passthrough" {
    load_balancer_id = hcloud_load_balancer.load_balancer.id
    protocol         = "tcp"
    listen_port      = 443
    destination_port = 443
  }
```

#### Argument Reference

`protocol` - (Required, string) Protocol of the service. `http`, `https` or `tcp`

`listen_port` - (Optional, int) Port the service listen on, required if protocol is `tcp`. Can be everything between `1` and `65535`. Must be unique per Load Balancer.

`destination_port` - (Optional, int) Port the service connects to the targets on, required if protocol is `tcp`. Can be everything between `1` and `65535`.

`proxyprotocol` - (Optional, bool) Enable proxyprotocol.

`http` - (Optional, block) HTTP configuration when `protocol` is `http` or `https`.

`health_check` - (Optional, block) Health Check configuration when `protocol` is `http` or `https`.

`sticky_sessions` - (Optional, bool) Enable sticky sessions

`cookie_name` - (Optional, string) Name of the cookie for sticky session. Default: `HCLBSTICKY`

`cookie_lifetime` - (Optional, int) Lifetime of the cookie for sticky session (in seconds). Default: `300`

`certificates` - (Optional, list[int]) List of IDs from certificates which the Load Balancer has.

`redirect_http` - (Optional, bool) Redirect HTTP to HTTPS traffic. Only supported for services with `protocol` `https` using the default HTTP port `80`.

`timeout_idle` - (Optional, int) Idle timeout for HTTP connections in seconds. Must be between `30` and `300`.

`protocol` - (Required, string) Protocol the health check uses. `http` or `tcp`

`port` - (Required, int) Port the health check tries to connect to, required if protocol is `tcp`. Can be everything between `1` and `65535`. Must be unique per Load Balancer.

`interval` - (Required, int) Interval how often the health check will be performed, in seconds.

`timeout` - (Required, int) Timeout when a health check try will be canceled if there is no response, in seconds.

### Terraform · Load balancer target

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/load_balancer_target.md)

#### hcloud_load_balancer_target

Adds a target to a Hetzner Cloud Load Balancer.

#### Argument Reference

`type` - (Required, string) Type of the target. Possible values `server`, `label_selector`, `ip`.

`load_balancer_id` - (Required, int) ID of the Load Balancer to which the target gets attached.

`server_id` - (Optional, int) ID of the server which should be a target for this Load Balancer. Required if `type` is `server`

`label_selector` - (Optional, string) Label Selector selecting targets for this Load Balancer. Required if `type` is `label_selector`.

`ip` - (Optional, string) IP address for an IP Target. Required if `type` is `ip`.

`use_private_ip` - (Optional, bool) use the private IP to connect to Load Balancer targets. Only allowed if type is `server` or `label_selector`.

#### Attributes Reference

`type` - (string) Type of the target. `server`

`label_selector` - (string) Label Selector selecting targets for this Load Balancer.

`ip` - (string) IP address of an IP Target.

`use_private_ip` - (bool) use the private IP to connect to Load Balancer targets.

#### Import

`server`: server id, for example: `123`

`label_selector`: label selector, for example: `foo=bar`

`ip`: ip address, for example: `203.0.113.123`

```shell
terraform import hcloud_load_balancer_target.server "${LOAD_BALANCER_ID}__server__${SERVER_ID}"
terraform import hcloud_load_balancer_target.label "${LOAD_BALANCER_ID}__label_selector__${LABEL_SELECTOR}"
terraform import hcloud_load_balancer_target.ip "${LOAD_BALANCER_ID}__ip__${IP}"
```

## Terraform · Managed certificate / Terraform · Placement group

### Terraform · Managed certificate

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/managed_certificate.md)

#### hcloud_managed_certificate

Obtain a Hetzner Cloud managed TLS certificate.

#### Import

Managed certificates can be imported using their `id`:

```shell
terraform import hcloud_managed_certificate.example "$CERTIFICATE_ID"
```

#### Argument Reference

`name` - (Required, string) Name of the Certificate.

`domain_names` - (Required, list) Domain names for which a certificate should be obtained.

`labels` - (Optional, map) User-defined labels (key-value pairs) the certificate should be created with.

### Terraform · Network

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/network.md)

#### hcloud_network

Provides a Hetzner Cloud Network to represent a Network in the Hetzner Cloud.

#### Argument Reference

`name` - (Required, string) Name of the Network to create (must be unique per project).

`ip_range` - (Required, string) IP Range of the whole Network which must span all included subnets and route destinations. Must be one of the private ipv4 ranges of RFC1918.

`expose_routes_to_vswitch` - (Optional, bool) Enable or disable exposing the routes to the vSwitch connection. The exposing only takes effect if a vSwitch connection is active.

#### Attributes Reference

`id` - (int) Unique ID of the network.

`name` - (string) Name of the network.

`ip_range` - (string) IPv4 Prefix of the whole Network.

#### Import

Networks can be imported using its `id`:

```shell
terraform import hcloud_network.example "$NETWORK_ID"
```

### Terraform · Network route

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/network_route.md)

#### hcloud_network_route

Provides a Hetzner Cloud Network Route to represent a Network route in the Hetzner Cloud.

#### Argument Reference

`destination` - (Required, string) Destination network or host of this route. Must be a subnet of the ip_range of the Network. Must not overlap with an existing ip_range in any subnets or with any destinations in other routes or with the first ip of the networks ip_range or with 172.31.1.1.

`gateway` - (Required, string) Gateway for the route. Cannot be the first ip of the networks ip_range and also cannot be 172.31.1.1 as this IP is being used as a gateway for the public network interface of servers.

#### Attributes Reference

`id` - (int) Unique ID of the Network route.

`network_id` - (int) ID of the Network.

`destination` - (string) Destination of this route.

`gateway` - (string) Gateway of the route.

#### Import

Network Route entries can be imported using a compound ID with the following format: `-`

```shell
terraform import hcloud_network_route.example "$NETWORK_ID-$DESTINATION"
```

### Terraform · Network subnet

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/network_subnet.md)

#### hcloud_network_subnet

Provides a Hetzner Cloud Network Subnet to represent a Subnet in the Hetzner Cloud.

#### Argument Reference

`type` - (Required, string) Type of subnet. `server`, `cloud` or `vswitch`

`ip_range` - (Required, string) Range to allocate IPs from. Must be a subnet of the ip_range of the Network and must not overlap with any other subnets or with any destinations in routes.

`network_zone` - (Required, string) Name of network zone.

`vswitch_id` - (Optional, int) ID of the vswitch, Required if type is `vswitch`

#### Attributes Reference

`id` - (string) ID of the Network subnet.

`type` - (string) Type of subnet.

`ip_range` - (string) Range to allocate IPs from.

`network_zone` - (string) Name of network zone.

`vswitch_id` - (int) ID of the vswitch, when type is `vswitch`.

#### Import

Network Subnet entries can be imported using a compound ID with the following format: `-`

```shell
terraform import hcloud_network_subnet.example "$NETWORK_ID-$IP_RANGE"
```

### Terraform · Placement group

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/placement_group.md)

#### hcloud_placement_group

Provides a Hetzner Cloud Placement Group to represent a Placement Group in the Hetzner Cloud.

#### Argument Reference

`name` - (Optional, string) Name of the Placement Group.

`type` - (Required, string) Type of the Placement Group.

#### Import

Placement Groups can be imported using its `id`:

```shell
terraform import hcloud_placement_group.example "$PLACEMENT_GROUP_ID"
```

## Terraform · Primary IP / Terraform · Snapshot

### Terraform · Primary IP

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/primary_ip.md)

#### hcloud_primary_ip (Resource)

Provides a Hetzner Cloud Primary IP resource.

#### Optional

`auto_delete` (Boolean) Whether auto delete is enabled. Setting `auto_delete` to `true` is not recommended, because if a server assigned to the managed ip is deleted, it will also delete the primary IP which will break the terraform state.

`datacenter` (String, Deprecated) Name of the Datacenter for the Primary IP. See the Hetzner Docs

`location` (String) Name of the Location for the Primary IP. See the Hetzner Docs

```terraform
import {
  to = hcloud_primary_ip.example
  id = "$PRIMARY_IP_ID"
}
```

### Terraform · Rdns

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/rdns.md)

#### hcloud_rdns (Resource)

Provides Hetzner Cloud reverse DNS (rDNS) entries for Servers, Primary IPs, Floating IPs or Load Balancers.

#### Required

`ip_address` (String) IP address that should point to `dns_ptr`.

#### Read-Only

`id` (String) ID of the Reverse DNS entry. Formatted like `$RESOURCE_PREFIX-$RESOURCE_ID-$IP_ADDRESS`, where `$RESOURCE_PREFIX` is `s` for Servers, `p` for Primary IPs, `f` for Floating IPs and `l` for Load Balancers.

```terraform
import {
  to = hcloud_rdns.example
  id = "$RESOURCE_PREFIX-$RESOURCE_ID-$IP_ADDRESS"

  # A Server with id 132022102 and ip 203.0.113.10
  # id = "s-132022102-203.0.113.10"

  # A Primary IP with id 582026301 and ip 2001:db8::1
  # id = "p-582026301-2001:db8::1"

  # A Floating IP with id 912300308 and ip 2001:db8::1
  # id = "f-912300308-2001:db8::1"

  # A Load Balancer with id 747590326 and ip 203.0.113.25
  # id = "l-747590326-203.0.113.25"
}
```

### Terraform · Server

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/server.md)

#### hcloud_server

Provides an Hetzner Cloud server resource. This can be used to create, modify, and delete servers. Servers also support provisioning.

#### Primary IPs

When creating a server without linking at least one ´primary_ip´, it automatically creates & assigns two (ipv4 & ipv6). With the public_net block, you can enable or link primary ips. If you don't define this block, two primary ips (ipv4, ipv6) will be created and assigned to the server automatically.

#### Argument Reference

`name` - (Required, string) Name of the server to create (must be unique per project and a valid hostname as per RFC 1123).

`server_type` - (Required, string) Name of the server type this server should be created with.

`image` - (Required, string) Name or ID of the image the server is created from. Note the `image` property is only required when using the resource to create servers. As the Hetzner Cloud API may return servers without an image ID set it is not marked as required in the Terraform Provider itself. Thus, users will get an error from the underlying client library if they forget to set the property and try to create a server.

`location` - (Optional, string) The location name to create the server in. See the Hetzner Docs

`datacenter` - (Optional, string, deprecated) The datacenter name to create the server in. See the Hetzner Docs

`user_data` - (Optional, string) Cloud-Init user data to use during server creation. This field is limited to 32KiB.

`ssh_keys` - (Optional, list) SSH key IDs or names which should be injected into the server at creation time. Once the server is created, you can not update the list of SSH Keys. If you do change this, you will be prompted to destroy and recreate the server. You can avoid this by setting lifecycle.ignore_changes to `[ ssh_keys ]`.

`public_net` - (Optional, block) In this block you can either enable / disable ipv4 and ipv6 or link existing primary IPs (checkout the examples). If this block is not defined, two primary (ipv4 & ipv6) ips getting auto generated.

`keep_disk` - (Optional, bool) If true, do not upgrade the disk. This allows downgrading the server type later.

### Terraform · Server network

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/server_network.md)

#### hcloud_server_network (Resource)

Manage the attachment of a Server in a Network in the Hetzner Cloud.

#### Required

`server_id` (Number) ID of the Server.

#### Optional

`alias_ips` (Set of String) Additional IPs to assign to the Server.

`ip` (String) IP to assign to the Server.

`network_id` (Number) ID of the Network to attach the Server to. Using `subnet_id` is preferred. Required if `subnet_id` is not set. If `subnet_id` or `ip` are not set, the Server will be attached to the last subnet (ordered by `ip_range`).

`subnet_id` (String) ID of the Subnet to attach the Server to. Required if `network_id` is not set.

#### Read-Only

`mac_address` (String) MAC address of the Server on the Network.

```shell
terraform import hcloud_server_network.example "$SERVER_ID-$NETWORK_ID"
```

### Terraform · Snapshot

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/snapshot.md)

#### hcloud_snapshot

Provides a Hetzner Cloud snapshot to represent an image with type snapshot in the Hetzner Cloud. This resource makes it easy to create a snapshot of your server.

#### Argument Reference

`server_id` - (Required, int) Server to the snapshot should be created from.

`description` - (Optional, string) Description of the snapshot.

#### Attributes Reference

`id` - (int) Unique ID of the snapshot.

`server_id` - (int) Server the snapshot was created from.

`description` - (string) Description of the snapshot.

#### Import

Snapshots can be imported using its image `id`:

```shell
terraform import hcloud_snapshot.example "$IMAGE_ID"
```

## Terraform · SSH key / Terraform · Volume

### Terraform · SSH key

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/ssh_key.md)

#### hcloud_ssh_key (Resource)

Provides a Hetzner Cloud SSH Key resource to manage SSH Keys for server access.

#### Required

`public_key` (String) Public key of the SSH Key pair. If this is a file, it can be read using the `file` interpolation function.

#### Read-Only

`fingerprint` (String) Fingerprint of the SSH public key.

`id` (String) ID of the SSH Key.

```terraform
import {
  to = hcloud_ssh_key.main
  id = "$SSH_KEY_ID"
}
```

### Terraform · Storage box

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/storage_box.md)

#### hcloud_storage_box (Resource)

Provides a Hetzner Storage Box resource.

#### Required

`password` (String, Sensitive) Password of the Storage Box.

#### Optional

`delete_protection` (Boolean) Prevent the Storage Box from being accidentally deleted outside of Terraform.

`ssh_keys` (Set of String) SSH public keys in OpenSSH format to inject into the Storage Box. It is not possible to update the SSH Keys through the API, so changing this attribute forces a replace of the Storage Box.

```terraform
import {
  to = hcloud_storage_box.example
  id = "$STORAGE_BOX_ID"
}
```

### Terraform · Storage box subaccount

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/storage_box_subaccount.md)

#### hcloud_storage_box_subaccount (Resource)

Provides a Hetzner Storage Box Subaccount resource.

#### Required

`home_directory` (String) Home directory of the Storage Box Subaccount. The directory will be created if it doesn't exist yet. Must not include a leading slash (`/`).

#### Optional

`description` (String) A description of the Storage Box Subaccount.

```terraform
import {
  to = hcloud_storage_box_subaccount.example
  id = "$STORAGE_BOX_ID/$STORAGE_BOX_SUBACCOUNT_ID"
}
```

### Terraform · Uploaded certificate

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/uploaded_certificate.md)

#### hcloud_uploaded_certificate

Upload a TLS certificate to Hetzner Cloud.

#### Argument Reference

`private_key` - (Required, string) PEM encoded private key belonging to the certificate.

`certificate` - (Required, string) PEM encoded TLS certificate.

#### Import

Uploaded certificates can be imported using their `id`:

```shell
terraform import hcloud_uploaded_certificate.example "$CERTIFICATE_ID"
```

### Terraform · Volume

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/volume.md)

#### hcloud_volume

Provides a Hetzner Cloud volume resource to manage volumes.

#### Argument Reference

`name` - (Required, string) Name of the volume to create (must be unique per project).

`size` - (Required, int) Size of the volume (in GB).

`labels` - (Optional, map) User-defined labels (key-value pairs).

`server_id` - (Optional, int) Server to attach the Volume to, not allowed if location argument is passed.

`location` - (Optional, string) The location name of the volume to create, not allowed if server_id argument is passed. See the Hetzner Docs

`automount` - (Optional, bool) Automount the volume upon attaching it (server_id must be provided).

`format` - (Optional, string) Format volume after creation. `xfs` or `ext4`

When you want to attach multiple volumes to a server, please use the `hcloud_volume_attachment` resource and the `location` argument instead of the `server_id` argument.

#### Import

Volumes can be imported using their `id`:

```shell
terraform import hcloud_volume.example "$VOLUME_ID"
```

## Terraform · Volume attachment / Pulumi · Network

### Terraform · Volume attachment

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/volume_attachment.md)

#### hcloud_volume_attachment

Provides a Hetzner Cloud Volume attachment to attach a Volume to a Hetzner Cloud Server. Deleting a Volume Attachment will detach the Volume from the Server.

#### Argument Reference

`volume_id` - (Required, int) ID of the Volume.

`automount` - (Optional, bool) Automount the volume upon attaching it.

#### Attributes Reference

`id` - (int) Unique ID of the Volume Attachment.

`volume_id` - (int) ID of the Volume.

#### Import

Volume Attachments can be imported using the `volume_id`:

```shell
terraform import hcloud_volume_attachment.example "$VOLUME_ID"
```

### Terraform · Zone record

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/zone_record.md)

#### hcloud_zone_record (Resource)

Provides a Hetzner Cloud Zone Record resource.

This can be used to create, modify, and delete Zone Records.

Managing the TTL, labels and protection level for the Zone Record Set that the Record belongs to is not possible.

Importing this resource is only supported using an identity.

#### Required

`name` (String) Name of the Zone Record.

`type` (String) Type of the Zone Record.

`value` (String) Value of the Zone Record.

#### Optional

`comment` (String) Comment of the Zone Record.

#### Import

In Terraform v1.12.0 and later, the `import` block can be used with the `identity` attribute, for example:

### Terraform · Zone rrset

[Source · hetznercloud/terraform-provider-hcloud](https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/zone_rrset.md)

#### hcloud_zone_rrset (Resource)

Provides a Hetzner Cloud Zone Resource Record Set (RRSet) resource.

This can be used to create, modify, and delete Zone RRSets.

The format of TXT records must consist of one or many quoted strings of 255 characters.

A helper function to format TXT record is available at `provider::hcloud::txt_record`. See the examples for more details.

remove the RRSet from the state, instead of deleting it.

set the SOA record SERIAL value to 0 before saving it to the state, as this value is automatically incremented by the API and would cause issues otherwise.

```terraform
import {
  to = hcloud_zone_rrset.example
  id = "$ZONE_ID_OR_NAME/$RRSET_NAME/$RRSET_TYPE"
}

import {
  to = hcloud_zone_rrset.example
  id = "$ZONE_ID_OR_NAME/$RRSET_ID"
}
```

### Pulumi · Server

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/server.py`

**`ServerArgs`**

`server_type` — Name of the server type this server should be created with.

`allow_deprecated_images` — Unused attribute, consider removing it from your configuration.

`backups` — Enable or disable backups.

`datacenter` — The datacenter name to create the server in. See the Hetzner Docs

`delete_protection` — Enable or disable delete protection (Needs to be the same as `rebuild_protection`). See "Delete Protection" in the Provider Docs for details.

`firewall_ids` — Firewall IDs the server should be attached to on creation.

`ignore_remote_firewall_ids` — Ignores any updates to the `firewall_ids` argument which were received from the server. This should not be used in normal cases. See the documentation of the `FirewallAttachment` resource for a reason to use this argument.

`image` — Name or ID of the image the server is created from. Note the `image` property is only required when using the resource to create servers. As the Hetzner Cloud API may return servers without an image ID set it is not marked as required in the Terraform Provider itself. Thus, users will get an error from the underlying client library if they forget to set the property and try to create a server.

`iso` — ID or Name of an ISO image to mount.

`keep_disk` — If true, do not upgrade the disk. This allows downgrading the server type later.

`labels` — User-defined labels (key-value pairs) should be created with.

`location` — The location name to create the server in. See the Hetzner Docs

`name` — Name of the server to create (must be unique per project and a valid hostname as per RFC 1123).

`networks` — Network the server should be attached to on creation. (Can be specified multiple times)

`placement_group_id` — Placement Group ID the server added to on creation.

`public_nets` — In this block you can either enable / disable ipv4 and ipv6 or link existing primary IPs (checkout the examples). If this block is not defined, two primary (ipv4 & ipv6) ips getting auto generated.

`rebuild_protection` — Enable or disable rebuild protection (Needs to be the same as `delete_protection`).

`rescue` — Enable and boot in to the specified rescue system. This enables simple installation of custom operating systems. `linux64` or `linux32`

### Pulumi · Network

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/network.py`

**`NetworkArgs`**

`ip_range` — IP Range of the whole Network which must span all included subnets and route destinations. Must be one of the private ipv4 ranges of RFC1918.

`delete_protection` — Enable or disable delete protection. See "Delete Protection" in the Provider Docs for details.

`expose_routes_to_vswitch` — Enable or disable exposing the routes to the vSwitch connection. The exposing only takes effect if a vSwitch connection is active.

`name` — Name of the Network to create (must be unique per project).

## Pulumi · Network subnet / Pulumi · Primary IP

### Pulumi · Network subnet

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/network_subnet.py`

**`NetworkSubnetArgs`**

`ip_range` — Range to allocate IPs from. Must be a subnet of the ip_range of the Network and must not overlap with any other subnets or with any destinations in routes.

`network_zone` — Name of network zone.

`type` — Type of subnet. `server`, `cloud` or `vswitch`

`vswitch_id` — ID of the vswitch, Required if type is `vswitch`

### Pulumi · Server network

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/server_network.py`

**`ServerNetworkInitArgs`**

`server_id` — ID of the Server.

`alias_ips` — Additional IPs to assign to the Server.

`ip` — IP to assign to the Server.

`network_id` — ID of the Network to attach the Server to. Using `subnet_id` is preferred. Required if `subnet_id` is not set. If `subnet_id` or `ip` are not set, the Server will be attached to the last subnet (ordered by `ip_range`).

`subnet_id` — ID of the Subnet to attach the Server to. Required if `network_id` is not set.

### Pulumi · Volume

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/volume.py`

**`VolumeArgs`**

`size` — Size of the volume (in GB).

`automount` — Automount the volume upon attaching it (server_id must be provided).

When you want to attach multiple volumes to a server, please use the `VolumeAttachment` resource and the `location` argument instead of the `server_id` argument.

`format` — Format volume after creation. `xfs` or `ext4`

`labels` — User-defined labels (key-value pairs).

`location` — The location name of the volume to create, not allowed if server_id argument is passed. See the Hetzner Docs

`name` — Name of the volume to create (must be unique per project).

`server_id` — Server to attach the Volume to, not allowed if location argument is passed.

### Pulumi · Floating IP

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/floating_ip.py`

**`FloatingIpArgs`**

`type` — Type of the Floating IP (`ipv4` or `ipv6`).

`delete_protection` — Whether delete protection is enabled.

`description` — Description of the Floating IP.

`home_location` — Name of the Location for the Floating IP (routing is optimized for that location). Optional if `server_id` attribute is passed. See the Hetzner Docs

`labels` — User-defined labels (key-value pairs) for the resource.

`name` — Name of the Floating IP.

`server_id` — ID of the Server the Floating IP should be assigned to. Optional if the `home_location` attribute is passed.

### Pulumi · Primary IP

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/primary_ip.py`

**`PrimaryIpArgs`**

`type` — Type of the Primary IP (`ipv4` or `ipv6`).

`auto_delete` — Whether auto delete is enabled. Setting `auto_delete` to `true` is not recommended, because if a server assigned to the managed ip is deleted, it will also delete the primary IP which will break the terraform state.

`datacenter` — Name of the Datacenter for the Primary IP. See the Hetzner Docs

`location` — Name of the Location for the Primary IP. See the Hetzner Docs

`name` — Name of the Primary IP.

## Pulumi · Load balancer / Pulumi · Load balancer network

### Pulumi · Load balancer

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/load_balancer.py`

**`LoadBalancerArgs`**

`load_balancer_type` — Type of the Load Balancer.

`algorithm` — Configuration of the algorithm the Load Balancer use.

`ipv4_id` — ID of the Primary IPv4 for the Load Balancer.

`ipv6_id` — ID of the Primary IPv6 for the Load Balancer.

`location` — The location name of the Load Balancer. Require when no network_zone is set. See the Hetzner Docs

`network_zone` — The Network Zone of the Load Balancer. Require when no location is set.

### Pulumi · Load balancer service

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/load_balancer_service.py`

**`LoadBalancerServiceArgs`**

`protocol` — Protocol of the service. `http`, `https` or `tcp`

`destination_port` — Port the service connects to the targets on, required if protocol is `tcp`. Can be everything between `1` and `65535`.

`health_check` — Health Check configuration when `protocol` is `http` or `https`.

`http` — HTTP configuration when `protocol` is `http` or `https`.

`listen_port` — Port the service listen on, required if protocol is `tcp`. Can be everything between `1` and `65535`. Must be unique per Load Balancer.

### Pulumi · Load balancer target

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/load_balancer_target.py`

**`LoadBalancerTargetInitArgs`**

`load_balancer_id` — ID of the Load Balancer to which the target gets attached.

`type` — Type of the target. Possible values `server`, `label_selector`, `ip`.

`ip` — IP address for an IP Target. Required if `type` is `ip`.

`label_selector` — Label Selector selecting targets for this Load Balancer. Required if `type` is `label_selector`.

`server_id` — ID of the server which should be a target for this Load Balancer. Required if `type` is `server`

`use_private_ip` — use the private IP to connect to Load Balancer targets. Only allowed if type is `server` or `label_selector`.

### Pulumi · Network route

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/network_route.py`

**`NetworkRouteArgs`**

`destination` — Destination network or host of this route. Must be a subnet of the ip_range of the Network. Must not overlap with an existing ip_range in any subnets or with any destinations in other routes or with the first ip of the networks ip_range or with 172.31.1.1.

`gateway` — Gateway for the route. Cannot be the first ip of the networks ip_range and also cannot be 172.31.1.1 as this IP is being used as a gateway for the public network interface of servers.

### Pulumi · Load balancer network

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/load_balancer_network.py`

**`LoadBalancerNetworkArgs`**

`load_balancer_id` — ID of the Load Balancer.

`enable_public_interface` — Wether the Load Balancer public interface is enabled. Default is `true`.

`ip` — IP to assign to the Load Balancer.

`network_id` — ID of the Network to attach the Load Balancer to. Using `subnet_id` is preferred. Required if `subnet_id` is not set. If `subnet_id` or `ip` are not set, the Load Balancer will be attached to the last subnet (ordered by `ip_range`).

`subnet_id` — ID of the Subnet to attach the Load Balancer to. Required if `network_id` is not set.

## Pulumi · Zone / Pulumi · Get image

### Pulumi · Zone

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/zone.py`

**`ZoneArgs`**

`mode` — Mode of the Zone.

`name` — Name of the Zone.

`primary_nameservers` — Primary nameservers of the Zone. Forbidden when mode is primary and required when mode is secondary.

`ttl` — Default Time To Live (TTL) of the Zone.

### Pulumi · Zone rrset

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/zone_rrset.py`

**`ZoneRrsetArgs`**

`records` — Records of the Zone RRSet.

`type` — Type of the Zone RRSet.

`zone` — ID or Name of the parent Zone.

`change_protection` — Whether change protection is enabled.

`name` — Name of the Zone RRSet.

`ttl` — Time To Live (TTL) of the Zone RRSet.

### Pulumi · Storage box

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/storage_box.py`

**`StorageBoxArgs`**

`location` — Name of the Location.

`password` — Password of the Storage Box.

`storage_box_type` — Name of the Storage Box Type.

`access_settings` — Access settings of the Storage Box.

`delete_protection` — Prevent the Storage Box from being accidentally deleted outside of Terraform.

`name` — Name of the Storage Box.

`snapshot_plan` — Details of the active snapshot plan.

`ssh_keys` — SSH public keys in OpenSSH format to inject into the Storage Box. It is not possible to update the SSH Keys through the API, so changing this attribute forces a replace of the Storage Box.

### Pulumi · Managed certificate

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/managed_certificate.py`

**`ManagedCertificateArgs`**

`domain_names` — Domain names for which a certificate should be obtained.

`labels` — User-defined labels (key-value pairs) the certificate should be created with.

### Pulumi · Get image

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/get_image.py`

**`GetImageResult`**

A collection of values returned by getImage.

**`get_image`**

`id` — ID of the Image.

`most_recent` — Sort results by created date, and return the most recent result.

`name` — Name of the Image, only present when the type is `system`.

`selector` — Filter results using a Label Selector.

`with_architecture` — Filter results by architecture, for example `x86` (default) or `arm`.

`with_selector` — Filter results using a Label Selector.

`with_statuses` — Filter results by statuses, for example `creating` or `available`.

## Pulumi · Get images / Python · Networks · Client

### Pulumi · Get images

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/get_images.py`

**`GetImagesResult`**

A collection of values returned by getImages.

**`get_images`**

`most_recent` — Sort results by created date.

`with_architectures` — Filter results by architecture, for example `x86` or `arm`.

### Pulumi · Get datacenter

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/get_datacenter.py`

**`GetDatacenterResult`**

A collection of values returned by getDatacenter.

**`get_datacenter`**

The `get_datacenter` data source is deprecated, and will be removed after 1 Oct. 2026. After this date, requests to the datacenters API endpoints will return `HTTP 410 Gone`. Please use the `get_location` data source instead. See the changelog for more details.

`id` — ID of the Datacenter.

`name` — Name of the Datacenter.

### Pulumi · Pulumi hcloud · Inputs

[Source · pulumi-hcloud 1.45.0](https://pypi.org/project/pulumi-hcloud/1.45.0/)

Module file · `pulumi_hcloud/_inputs.py`

**`FirewallApplyToArgs`**

`label_selector` — Label Selector to select servers the firewall should be applied to (only one of `server` and `label_selector`can be applied in one block)

`server` — ID of the server you want to apply the firewall to (only one of `server` and `label_selector`can be applied in one block)

**`FirewallRuleArgs`**

`direction` — Direction of the Firewall Rule. `in`

`protocol` — Protocol of the Firewall Rule. `tcp`, `icmp`, `udp`, `gre`, `esp`

`description` — Description of the firewall rule

`destination_ips` — List of IPs or CIDRs that are allowed within this Firewall Rule (when `direction` is `out`)

`port` — Port of the Firewall Rule. Required when `protocol` is `tcp` or `udp`. You can use `any` to allow all ports for the specific protocol. Port ranges are also possible: `80-85` allows all ports between 80 and 85.

`source_ips` — List of IPs or CIDRs that are allowed within this Firewall Rule (when `direction` is `in`)

**`InferenceTokenCostCapArgs`**

`net` — Amount without VAT as a decimal string.

**`LoadBalancerAlgorithmArgs`**

`type` — Type of the Load Balancer Algorithm. `round_robin` or `least_connections`

**`LoadBalancerServiceHealthCheckArgs`**

`interval` — Interval how often the health check will be performed, in seconds.

`port` — Port the health check tries to connect to, required if protocol is `tcp`. Can be everything between `1` and `65535`. Must be unique per Load Balancer.

`protocol` — Protocol the health check uses. `http` or `tcp`

`retries` — Number of tries a health check will be performed until a target will be listed as `unhealthy`.

`timeout` — Timeout when a health check try will be canceled if there is no response, in seconds.

`http` — HTTP configuration. Required if `protocol` is `http`.

**`LoadBalancerServiceHealthCheckHttpArgs`**

`domain` — Domain we try to access when performing the Health Check.

`path` — Path we try to access when performing the Health Check.

`response` — Response we expect to be included in the Target response when a Health Check was performed.

`status_codes` — We expect that the target answers with these status codes. If not the target is marked as `unhealthy`.

`tls` — Enable TLS certificate checking.

**`LoadBalancerServiceHttpArgs`**

`certificates` — List of IDs from certificates which the Load Balancer has.

`cookie_lifetime` — Lifetime of the cookie for sticky session (in seconds). Default: `300`

`cookie_name` — Name of the cookie for sticky session. Default: `HCLBSTICKY`

`redirect_http` — Redirect HTTP to HTTPS traffic. Only supported for services with `protocol` `https` using the default HTTP port `80`.

### Python · Servers · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/servers/client.py`

**`BoundServer.get_actions_list`**

Returns a paginated list of Actions for a Server.

`status` — Filter the Actions by status.

`sort` — Sort Actions by field and direction.

`page` — Page number to get.

`per_page` — Maximum number of Actions returned per page.

**`BoundServer.get_actions`**

Returns all Actions for a Server.

**`BoundServer.update`**

Updates a server. You can update a server’s name and a server’s labels.

`name` — str (optional) New name to set

`labels` — Dict[str, str] (optional) User-defined labels (key-value pairs)

**`BoundServer.get_metrics`**

Get Metrics for a Server.

`type` — Type of metrics to get.

`start` — Start of period to get Metrics for (in ISO-8601 format).

`end` — End of period to get Metrics for (in ISO-8601 format).

`step` — Resolution of results in seconds.

**`BoundServer.power_off`**

Cuts power to the server. This forcefully stops it without giving the server operating system time to gracefully stop

**`BoundServer.power_on`**

Starts a server by turning its power on.

**`BoundServer.reboot`**

Reboots a server gracefully by sending an ACPI request.

**`BoundServer.reset`**

Cuts power to a server and starts it again.

**`BoundServer.shutdown`**

Shuts down a server gracefully by sending an ACPI shutdown request.

**`BoundServer.reset_password`**

Resets the root password. Only works for Linux systems that are running the qemu guest agent.

**`BoundServer.enable_rescue`**

Enable the Hetzner Rescue System for this server.

`type` — str Type of rescue system to boot (default: linux64)

`ssh_keys` — List[str] Array of SSH key IDs which should be injected into the rescue system. Only available for types: linux64 and linux32.

**`BoundServer.disable_rescue`**

Disables the Hetzner Rescue System for a server.

**`BoundServer.create_image`**

Creates an image (snapshot) from a server by copying the contents of its disks.

`description` — str (optional) Description of the image. If you do not set this we auto-generate one for you.

`type` — str (optional) Type of image to create (default: snapshot)

`labels` — Dict[str, str] User-defined labels (key-value pairs)

**`BoundServer.rebuild`**

Rebuilds a server overwriting its disk with the content of an image, thereby destroying all data on the target server.

`image` — Image to use for the rebuilt server

`user_data` — Cloud-Init user data to use during Server rebuild (optional)

**`BoundServer.change_type`**

Changes the type (Cores, RAM and disk sizes) of a server.

### Python · Networks · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/networks/client.py`

**`BoundNetwork.update`**

Updates a network. You can update a network’s name and a networks’s labels.

`expose_routes_to_vswitch` — Optional[bool] Indicates if the routes from this network should be exposed to the vSwitch connection. The exposing only takes effect if a vSwitch connection is active.

**`BoundNetwork.get_member_list`**

Returns a paginated list of Members for the Network.

`type` — Filter the Members by type.

`status` — Filter the Members by status.

`sort` — Sort Members by field and direction.

`per_page` — Maximum number of Members returned per page.

**`BoundNetwork.get_member_all`**

Returns all of Members for the Network.

**`BoundNetwork.get_actions_list`**

Returns a paginated list of Actions for a Network.

**`BoundNetwork.get_actions`**

Returns all Actions for a Network.

**`BoundNetwork.add_subnet`**

Adds a subnet entry to a network.

`subnet` — NetworkSubnet The NetworkSubnet you want to add to the Network

**`BoundNetwork.add_route`**

Adds a route entry to a network.

`route` — NetworkRoute The NetworkRoute you want to add to the Network

**`BoundNetwork.change_ip_range`**

Changes the IP range of a network.

`ip_range` — str The new prefix for the whole network.

**`BoundNetwork.change_protection`**

Changes the protection configuration of a network.

`delete` — boolean If True, prevents the network from being deleted

**`NetworksClient.get_by_id`**

Get a specific network

**`NetworksClient.get_list`**

Get a list of networks from this account

`name` — str (optional) Can be used to filter networks by their name.

`label_selector` — str (optional) Can be used to filter networks by labels. The response will only contain networks matching the label selector.

**`NetworksClient.get_all`**

Get all networks from this account

**`NetworksClient.get_by_name`**

Get network by name

`name` — str Used to get network by name.

**`NetworksClient.create`**

Creates a network with range ip_range.

`name` — str Name of the network

`ip_range` — str IP range of the whole network which must span all included subnets and route destinations

`subnets` — List[NetworkSubnet ] Array of subnets allocated

`routes` — List[NetworkRoute ] Array of routes set in this network

**`NetworksClient.update`**

Updates a network. You can update a network’s name and a network’s labels.

**`NetworksClient.get_member_list`**

Returns a paginated list of Members for a Network.

**`NetworksClient.get_member_all`**

Returns all of Members for a Network.

## Python · Load balancers · Client / Python · Floating ips · Client

### Python · Load balancers · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/load_balancers/client.py`

**`BoundLoadBalancer.update`**

Updates a Load Balancer. You can update a Load Balancers name and a Load Balancers labels.

**`BoundLoadBalancer.get_metrics`**

Get Metrics for a LoadBalancer.

**`BoundLoadBalancer.get_actions_list`**

Returns a paginated list of Actions for a Load Balancer.

**`BoundLoadBalancer.get_actions`**

Returns all Actions for a Load Balancer.

**`BoundLoadBalancer.add_service`**

Adds a service to a Load Balancer.

`service` — LoadBalancerService The LoadBalancerService you want to add to the Load Balancer

**`BoundLoadBalancer.update_service`**

Updates a service of an Load Balancer.

`service` — LoadBalancerService The LoadBalancerService you want to update

**`BoundLoadBalancer.add_target`**

Adds a target to a Load Balancer.

`target` — LoadBalancerTarget The LoadBalancerTarget you want to add to the Load Balancer

**`BoundLoadBalancer.change_algorithm`**

Changes the algorithm used by the Load Balancer

`algorithm` — LoadBalancerAlgorithm The LoadBalancerAlgorithm you want to use

**`BoundLoadBalancer.change_dns_ptr`**

Changes the hostname that will appear when getting the hostname belonging to the public IPs (IPv4 and IPv6) of this Load Balancer.

`dns_ptr` — str Hostname to set as a reverse DNS PTR entry, will reset to original default value if `None`

**`BoundLoadBalancer.change_protection`**

Changes the protection configuration of a Load Balancer.

`delete` — boolean If True, prevents the Load Balancer from being deleted

**`BoundLoadBalancer.attach_to_network`**

Attaches a Load Balancer to a Network

`ip` — str IP to request to be assigned to this Load Balancer

**`BoundLoadBalancer.detach_from_network`**

Detaches a Load Balancer from a Network.

**`BoundLoadBalancer.enable_public_interface`**

Enables the public interface of a Load Balancer.

**`BoundLoadBalancer.disable_public_interface`**

Disables the public interface of a Load Balancer.

**`BoundLoadBalancer.change_type`**

Changes the type of a Load Balancer.

**`LoadBalancersClient.get_by_id`**

Get a specific Load Balancer

**`LoadBalancersClient.get_list`**

Get a list of Load Balancers from this account

`name` — str (optional) Can be used to filter Load Balancers by their name.

`label_selector` — str (optional) Can be used to filter Load Balancers by labels. The response will only contain Load Balancers matching the label selector.

**`LoadBalancersClient.get_all`**

Get all Load Balancers from this account

**`LoadBalancersClient.get_by_name`**

Get Load Balancer by name

`name` — str Used to get Load Balancer by name.

**`LoadBalancersClient.create`**

Creates a Load Balancer.

`name` — str Name of the Load Balancer

`load_balancer_type` — LoadBalancerType Type of the Load Balancer

`location` — Location Location of the Load Balancer

`network_zone` — str Network Zone of the Load Balancer

### Python · Volumes · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/volumes/client.py`

**`BoundVolume.get_actions_list`**

Returns a paginated list of Actions for a Volume.

**`BoundVolume.get_actions`**

Returns all Actions for a Volume.

**`BoundVolume.update`**

Updates the volume properties.

`name` — str (optional) New volume name

**`BoundVolume.attach`**

Attaches a volume to a server. Works only if the server is in the same location as the volume.

**`BoundVolume.detach`**

Detaches a volume from the server it’s attached to. You may attach it to a server again at a later time.

**`BoundVolume.resize`**

Changes the size of a volume. Note that downsizing a volume is not possible.

`size` — int New volume size in GB (must be greater than current size)

**`BoundVolume.change_protection`**

Changes the protection configuration of a volume.

`delete` — boolean If True, prevents the volume from being deleted

**`VolumesClient.get_by_id`**

Get a specific volume by its id

**`VolumesClient.get_list`**

Get a list of volumes from this account

`name` — str (optional) Can be used to filter volumes by their name.

`label_selector` — str (optional) Can be used to filter volumes by labels. The response will only contain volumes matching the label selector.

`status` — List[str] (optional) Can be used to filter volumes by their status. The response will only contain volumes matching the status.

**`VolumesClient.get_all`**

Get all volumes from this account

`label_selector` — Can be used to filter volumes by labels. The response will only contain volumes matching the label selector.

**`VolumesClient.get_by_name`**

Get volume by name

`name` — str Used to get volume by name.

**`VolumesClient.create`**

Creates a new volume attached to a server.

`size` — int Size of the volume in GB

`name` — str Name of the volume

`format` — str (optional) Format volume after creation. One of: xfs, ext4

### Python · Images · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/images/client.py`

**`BoundImage.get_actions_list`**

Returns a paginated list of Actions for a Image.

**`BoundImage.get_actions`**

Returns all Actions for a Image.

**`BoundImage.update`**

Updates the Image. You may change the description, convert a Backup image to a Snapshot Image or change the image labels.

`description` — str (optional) New description of Image

**`BoundImage.change_protection`**

Changes the protection configuration of the image. Can only be used on snapshots.

`delete` — bool If true, prevents the snapshot from being deleted

**`ImagesClient.get_by_id`**

Get a specific Image

**`ImagesClient.get_list`**

`name` — str (optional) Can be used to filter images by their name.

`bound_to` — List[str] (optional) Server Id linked to the image. Only available for images of type backup

`status` — List[str] (optional) Can be used to filter images by their status. The response will only contain images matching the status.

`Choices` — id id:asc id:desc name name:asc name:desc created created:asc created:desc

`include_deprecated` — bool (optional) Include deprecated images in the response. Default: False

**`ImagesClient.get_all`**

`Choices` — id name created (You can add one of ":asc", ":desc" to modify sort order. ( ":asc" is default))

**`ImagesClient.get_by_name`**

`name` — str Used to get image by name.

**`ImagesClient.get_by_name_and_architecture`**

`name` — str Used to identify the image.

`architecture` — str Used to identify the image.

`include_deprecated` — bool (optional) Include deprecated images. Default: False

### Python · Zones · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/zones/client.py`

**`BoundZone.export_zonefile`**

Returns a generated Zone file in BIND (RFC 1034/1035) format.

**`BoundZone.get_actions_list`**

Returns a paginated list of Actions for a Zone.

**`BoundZone.get_actions`**

Returns all Actions for a Zone.

**`BoundZone.import_zonefile`**

Imports a zone file, replacing all resource record sets (ZoneRRSet).

`zonefile` — Zone file to import.

**`BoundZone.change_protection`**

Changes the protection of the Zone.

`delete` — Prevents the Zone from being deleted.

**`BoundZone.change_ttl`**

Changes the TTL of the Zone.

**`BoundZone.change_primary_nameservers`**

Changes the primary nameservers of the Zone.

`primary_nameservers` — Primary nameservers of the Zone.

**`BoundZone.get_rrset`**

Returns a single ZoneRRSet from the Zone.

`name` — Name of the RRSet.

`type` — Type of the RRSet.

**`BoundZone.get_rrset_list`**

Returns all ZoneRRSet in the Zone for a specific page.

`name` — Filter resources by their name. The response will only contain the resources matching exactly the specified name.

`type` — Filter resources by their type. The response will only contain the resources matching exactly the specified type.

`label_selector` — Filter resources by labels. The response will only contain resources matching the label selector.

`sort` — Sort resources by field and direction.

`page` — Page number to return.

`per_page` — Maximum number of entries returned per page.

**`BoundZone.get_rrset_all`**

Returns all ZoneRRSet in the Zone.

**`BoundZone.create_rrset`**

Creates a ZoneRRSet in the Zone.

`ttl` — Time To Live (TTL) of the RRSet.

`records` — Records of the RRSet.

**`BoundZone.change_rrset_protection`**

Changes the protection of a ZoneRRSet.

`change` — Prevent the Zone from being changed (deletion and updates).

**`BoundZone.change_rrset_ttl`**

Changes the TTL of a ZoneRRSet.

`change` — Time To Live (TTL) of the RRSet.

**`BoundZone.add_rrset_records`**

Adds records to a ZoneRRSet.

`records` — Records to add to the RRSet.

**`BoundZone.update_rrset_records`**

Updates records in a ZoneRRSet.

`records` — Records to update in the RRSet.

**`BoundZone.set_rrset_records`**

Sets the records of a ZoneRRSet.

`records` — Records to set in the RRSet.

**`BoundZoneRRSet.change_rrset_protection`**

Changes the protection of the ZoneRRSet.

**`BoundZoneRRSet.change_rrset_ttl`**

Changes the TTL of the ZoneRRSet.

**`BoundZoneRRSet.add_rrset_records`**

Adds records to the ZoneRRSet.

**`BoundZoneRRSet.set_rrset_records`**

Sets the records of the ZoneRRSet.

**`ZonesClient`**

ZoneClient is a client for the Zone (DNS) API.

**`ZonesClient.get`**

Returns a single Zone.

`id_or_name` — ID or Name of the Zone.

**`ZonesClient.get_list`**

Returns a list of Zone for a specific page.

`mode` — Filter resources by their mode. The response will only contain the resources matching exactly the specified mode.

### Python · Floating ips · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/floating_ips/client.py`

**`BoundFloatingIP.get_actions_list`**

Returns a paginated list of Actions for a Floating IP.

**`BoundFloatingIP.get_actions`**

Returns all Actions for a Floating IP.

**`BoundFloatingIP.update`**

Updates the description or labels of a Floating IP.

`description` — str (optional) New Description to set

**`BoundFloatingIP.change_protection`**

Changes the protection configuration of the Floating IP.

`delete` — boolean If true, prevents the Floating IP from being deleted

**`BoundFloatingIP.assign`**

Assigns a Floating IP to a server.

**`BoundFloatingIP.unassign`**

Unassigns a Floating IP, resulting in it being unreachable. You may assign it to a server again at a later time.

**`BoundFloatingIP.change_dns_ptr`**

Changes the hostname that will appear when getting the hostname belonging to this Floating IP.

**`FloatingIPsClient.get_by_id`**

Returns a specific Floating IP object.

**`FloatingIPsClient.get_list`**

Get a list of floating ips from this account

`label_selector` — str (optional) Can be used to filter Floating IPs by labels. The response will only contain Floating IPs matching the label selector.able values.

**`FloatingIPsClient.get_all`**

Get all floating ips from this account

**`FloatingIPsClient.get_by_name`**

Get Floating IP by name

`name` — str Used to get Floating IP by name.

**`FloatingIPsClient.create`**

Creates a new Floating IP assigned to a server.

`type` — str Floating IP type Choices: ipv4, ipv6

## Python · Certificates · Client / Python · Hcloud · Client

### Python · Certificates · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/certificates/client.py`

**`BoundCertificate.get_actions_list`**

Returns a paginated list of Actions for a Certificate.

**`BoundCertificate.get_actions`**

Returns all Actions for a Certificate.

**`BoundCertificate.update`**

Updates an certificate. You can update an certificate name and the certificate labels.

**`BoundCertificate.retry_issuance`**

Retry a failed Certificate issuance or renewal.

**`CertificatesClient.get_by_id`**

Get a specific certificate by its ID.

**`CertificatesClient.get_list`**

Get a list of certificates

`name` — str (optional) Can be used to filter certificates by their name.

`label_selector` — str (optional) Can be used to filter certificates by labels. The response will only contain certificates matching the label selector.

**`CertificatesClient.get_by_name`**

Get certificate by name

`name` — str Used to get certificate by name.

**`CertificatesClient.create`**

Creates a new Certificate with the given name, certificate and private_key. This methods allows only creating custom uploaded certificates. If you want to create a managed certificate use hcloud.certificates.client.CertificatesClient.create_managed

`certificate` — str Certificate and chain in PEM format, in order so that each record directly certifies the one preceding

`private_key` — str Certificate key in PEM format

**`CertificatesClient.create_managed`**

Creates a new managed Certificate with the given name and domain names. This methods allows only creating managed certificates for domains that are using the Hetzner DNS service. If you want to create a custom uploaded certificate use hcloud.certificates.client.CertificatesClient.create

`domain_names` — List[str] Domains and subdomains that should be contained in the Certificate

**`CertificatesClient.update`**

Updates a Certificate. You can update a certificate name and labels.

**`CertificatesClient.retry_issuance`**

Returns all action objects for a Certificate.

### Python · Actions · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/actions/client.py`

**`BoundAction.wait_until_finished`**

Wait until the specific action has status=finished.

`max_retries` — int Specify how many retries will be performed before an ActionTimeoutException will be raised.

**`ResourceActionsClient.get_by_id`**

Returns a specific Action by its ID.

`id` — ID of the Action.

**`ResourceActionsClient.get_list`**

Returns a paginated list of Actions.

**`ActionsClient.get_list`**

`Use` — e.g. using hcloud.certificates.client.CertificatesClient.actions.

Starting 1 October 2023, it will no longer be available.

### Python · Hcloud · Client

[Source · hcloud 2.28.0](https://pypi.org/project/hcloud/2.28.0/)

Module file · `hcloud/_client.py`

**`constant_backoff_function`**

Return a backoff function, implementing a constant backoff.

`interval` — Constant interval to return.

**`exponential_backoff_function`**

Return a backoff function, implementing a truncated exponential backoff with optional full jitter.

`base` — Base for the exponential backoff algorithm.

`multiplier` — Multiplier for the exponential backoff algorithm.

`cap` — Value at which the interval is truncated.

`jitter` — Whether to add jitter.

**`Client`**

Client for the Hetzner Cloud API.

The Client.request method will retry failed requests that match certain criteria. The default retry interval is defined by an exponential backoff algorithm truncated to 60s with jitter. The default maximal number of retries is 5.

Changes to the retry policy might occur between releases, and will not be considered breaking changes.

Create a new Client instance

`token` — Hetzner Cloud API token

`api_endpoint` — Hetzner Cloud API endpoint

`poll_interval` — Interval in seconds to use when polling actions from the API. You may pass a function to compute a custom poll interval.

`poll_max_retries` — Max retries before timeout when polling actions from the API.

`timeout` — Requests timeout in seconds

**`Client.request`**

Perform a request to the Hetzner Cloud API.

`method` — Method to perform the request.

`url` — URL to perform the request.

**`ClientBase.request`**

Perform a request to the provided URL.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- hetznercloud/terraform-provider-hcloud contributors — MPL 2.0
- pulumi-hcloud 1.45.0 contributors — Apache 2.0
- hcloud 2.28.0 contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
