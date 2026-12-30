# OpenStack Cheat Sheet

Export server inventory with OpenStackClient and flag machines outside the ACTIVE state.

## OpenStack commands

Use python-openstackclient with a protected clouds.yaml lab profile. Services and available operations vary by deployment. Replace web-lab, private, test-image, lab-key and m1.small after checking the catalog. Keep tenant details private.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://docs.openstack.org/python-openstackclient/latest/cli/command-list.html) · 32 commands

### Identity and placement

**Change** · Select the isolated profile for this terminal without copying credentials.

```bash
export OS_CLOUD=lab
```

**Check** · Identify the client and check compatibility with installed plugins.

```bash
openstack --version
```

**Check** · Check authentication while displaying the scoped project ID only.

```bash
openstack token issue -f value -c project_id
```

**Check** · Confirm that compute, networking and storage APIs are advertised.

```bash
openstack catalog list
```

**Check** · Check valid region names where permitted by policy.

```bash
openstack region list
```

**Check** · Review scheduling zones exposed by Nova.

```bash
openstack availability zone list --compute
```

**Check** · Compare project quotas before requesting capacity.

```bash
openstack quota show
```

**Check** · Select a machine size by CPU, RAM and disk requirements.

```bash
openstack flavor list
```

**Check** · Locate images ready for boot.

```bash
openstack image list --status active
```

**Check** · Confirm the SSH key pair belongs to the scoped user.

```bash
openstack keypair list
```

### Server lifecycle

**Check** · Review state, images and network assignments across project servers.

```bash
openstack server list --long
```

**Check** · Narrow investigation to hosts that failed provisioning.

```bash
openstack server list --status ERROR
```

**Change** · Launch a lab instance against approved resources. This consumes project capacity.

```bash
openstack server create --flavor m1.small --image test-image --network private --key-name lab-key --wait web-lab
```

**Check** · Inspect the selected server ID and any reported fault details.

```bash
openstack server show web-lab
```

**Check** · Read recent boot output privately when guest connectivity is unavailable.

```bash
openstack console log show --lines 60 web-lab
```

**Check** · Map network interfaces to Neutron port IDs and fixed addresses.

```bash
openstack port list --server web-lab
```

**Change** · Power off the lab server without releasing its allocation.

```bash
openstack server stop web-lab
```

**Change** · Capture an image after quiescing writes. Check separate volume backup requirements.

```bash
openstack server image create --name lab-checkpoint --wait web-lab
```

**Change** · Resume the guest and verify service health.

```bash
openstack server start web-lab
```

**Change** · Request a graceful reboot during a maintenance window.

```bash
openstack server reboot --soft web-lab
```

**Remove** · Remove the chosen server after checking volume deletion settings and backups.

```bash
openstack server delete --wait web-lab
```

### Networking and volumes

**Check** · Compare private and shared networks.

```bash
openstack network list
```

**Check** · Inspect subnet ranges attached to the intended network.

```bash
openstack subnet list --network private
```

**Check** · Identify routing resources connecting tenant networks.

```bash
openstack router list
```

**Check** · Find unused addresses and check existing port associations.

```bash
openstack floating ip list
```

**Check** · Review ingress and egress behavior for the default group.

```bash
openstack security group rule list default
```

**Check** · Check block storage status, sizes and attachments.

```bash
openstack volume list
```

**Change** · Allocate a ten GiB Cinder volume within project quota.

```bash
openstack volume create --size 10 lab-data
```

**Check** · Wait for available status before attaching the new volume.

```bash
openstack volume show lab-data
```

**Change** · Attach storage to a live instance. Check guest device mapping afterward.

```bash
openstack server add volume web-lab lab-data
```

**Change** · Detach after unmounting the guest filesystem and confirming writes have stopped.

```bash
openstack server remove volume web-lab lab-data
```

**Remove** · Permanently delete an unattached test volume after checking its contents.

```bash
openstack volume delete lab-data
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Nova` | Compute service |
| `Neutron` | Networking service |
| `Cinder` | Block storage |
| `Status` | State field used in this report |

## Before you start

Use Python 3 locally. For the optional live report configure OpenStackClient for a test project with read access. Keep exported inventory private.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
[
  {
    "Name": "api",
    "Status": "ACTIVE"
  },
  {
    "Name": "worker",
    "Status": "SHUTOFF"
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
    if row.get("Status") != "ACTIVE":
        print(row["Name"], row.get("Status", "unknown"))
print("Rows checked:", len(rows))
```

## Test the state filter

```bash
python3 review.py sample.json
```

Expect `worker SHUTOFF` followed by a count of two. Edit the sample to give both machines the expected state and rerun. Only the count should remain.

## Compare the live inventory

```bash
openstack region list
openstack server list -f json -c Name -c Status > inventory.json
python3 review.py inventory.json
openstack server list --status ACTIVE
```

The second command applies a status filter in the current project. Compare it with the local list of exceptions. A server in BUILD may simply be starting.

## Troubleshooting

**Empty report** — Verify the selected project and credentials. Check the returned row count before treating a blank exception list as success.

**Unexpected fields** — Inspect a single record with `python3 -m json.tool inventory.json`. The field names are case-sensitive. Check pagination before using the report as a fleet total.

## Further reading

[OpenStack documentation](https://docs.openstack.org/python-openstackclient/latest/cli/command-objects/server.html)


## Practice lab

### A VM is active but unreachable

Follow the instance to its Neutron port, subnet and router. Compare fixed and floating addresses and verify the expected network attachment. Check the guest listener and route before assuming the compute service failed. Keep project and region constant across queries.

## Pulumi Python resources for OpenStack

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Instance

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/compute/instance.py`

**`InstanceArgs`**

`admin_pass` — The administrative password to assign to the server. Changing this changes the root password on the existing server.

`availability_zone` — The availability zone in which to create the server. Conflicts with `availability_zone_hints`. Changing this creates a new server.

`availability_zone_hints` — The availability zone in which to create the server. This argument is preferred to `availability_zone`, when scheduling the server on a particular host or node. Conflicts with `availability_zone`. Changing this creates a new server.

`config_drive` — Whether to attach a config drive to the instance. A config drive is a small read-only disk that Nova attaches at boot to deliver instance metadata. Defaults to `false`, in which case the guest fetches metadata from the network metadata service at `169.254.169.254`. Changing this creates a new server.

`flavor_id` — The flavor ID of the desired flavor for the server. Changing this resizes the existing server.

`flavor_name` — The name of the desired flavor for the server. Changing this resizes the existing server.

`force_delete` — Whether to force the OpenStack instance to be forcefully deleted. This is useful for environments that have reclaim / soft deletion enabled.

`hypervisor_hostname` — Specifies the exact hypervisor hostname on which to create the instance. When provided, this parameter is included in the request to Nova, directing the scheduler to launch the instance on the specified host. Note: This option requires administrative privileges and a Nova microversion of 2.74 or later. Conflicts with `personality`. Changing this value forces a new instance to be created.

`image_id` — (Optional; Required if `image_name` is empty and not booting from a volume. Do not specify if booting from a volume.) The image ID of the desired image for the server. Changing this rebuilds the existing server.

`image_name` — (Optional; Required if `image_id` is empty and not booting from a volume. Do not specify if booting from a volume.) The name of the desired image for the server. Changing this rebuilds the existing server.

`key_pair` — The name of a key pair to put on the server. The key pair must already be created and associated with the tenant's account. Changing this creates a new server.

`metadata` — Metadata key/value pairs to make available from within the instance. Changing this updates the existing server metadata.

`name` — A unique name for the resource.

`networks` — An array of one or more networks to attach to the instance. The network object structure is documented below. Changing this creates a new server.

`personalities` — Customize the personality of an instance by defining one or more files and their contents. The personality structure is described below. Conflicts with `hypervisor_hostname`. Changing this rebuilds the existing server.

`power_state` — Provide the VM state. Only 'active', 'shutoff', 'paused' and 'shelved_offloaded' are supported values. *Note*: If the initial power_state is the shutoff or paused the VM will be stopped immediately after build and the provisioners like remote-exec or files are not supported.

`region` — The region in which to create the server instance. If omitted, the `region` argument of the provider is used. Changing this creates a new server.

`scheduler_hints` — Provide the Nova scheduler with hints on how the instance should be launched. The available hints are described below.

`security_groups` — An array of one or more security group names to associate with the server. Changing this results in adding/removing security groups from the existing server. *Note*: When attaching the instance to networks using Ports, place the security groups on the Port and not the instance. *Note*: Names should be used and not ids, as ids trigger unnecessary updates.

`stop_before_destroy` — Whether to try stop instance gracefully before destroying it, thus giving chance for guest OS daemons to stop correctly. If instance doesn't stop within timeout, it will be destroyed anyway.

`tags` — A set of string tags for the instance. Changing this updates the existing instance tags.

`user_data` — The user data to provide when launching the instance. Changing this creates a new server.

`vendor_options` — Map of additional vendor-specific options. Supported options are described below.

**`Instance`**

Manages a V2 VM instance resource within OpenStack.

All arguments including the instance admin password will be stored in the raw state as plain-text.

`user_data` can come from a variety of sources: inline, read in from the `file` function, or the `template_cloudinit_config` resource.

It's possible to specify multiple `block_device` entries to create an instance with multiple ephemeral (local) disks. In order to create multiple ephemeral disks, the sum of the total amount of ephemeral space must be less than or equal to what the chosen flavor supports.

When referencing a security group resource in an instance resource, always use the *name* of the security group. If you specify the ID of the security group, Terraform will remove and reapply the security group upon each call. This is because the OpenStack Compute API returns the names of the associated security groups and not their IDs.

Importing instances can be tricky, since the nova api does not offer all information provided at creation time for later retrieval. Network interface attachment order, and number and sizes of ephemeral disks are examples of this.

Assume you want to import an instance with one ephemeral root disk, and one network interface.

The importer cannot read the emphemeral disk configuration of an instance, so just specify image_id as in the configuration of the basic instance example.

Nova returns the network interfaces grouped by network, thus not in creation order. That means that if you have multiple network interfaces you must take care of the order of networks in your configuration.

As example we want to import an instance with one ephemeral root disk, and 3 network interfaces.

In the above configuration the networks are out of order compared to what nova and thus the import code returns, which means the plan will not be empty after import.

So either with care check the plan and modify configuration, or read the network order in the state file after import and modify your configuration accordingly.

We have an instance with two block storage volumes, one bootable and one non-bootable. Note that we only configure the bootable device as block_device. The other volumes can be specified as `blockstorage.Volume`

`resource_name` — The name of the resource.

`opts` — Options for the resource.

`args` — The arguments to use to populate this resource's properties.

## Keypair

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/compute/keypair.py`

**`KeypairArgs`**

`name` — A unique name for the keypair. Changing this creates a new keypair.

`public_key` — A pregenerated OpenSSH-formatted public key. Changing this creates a new keypair. If a public key is not specified, then a public/private key pair will be automatically generated. If a pair is created, then destroying this resource means you will lose access to that keypair forever.

`region` — The region in which to obtain the V2 Compute client. Keypairs are associated with accounts, but a Compute client is needed to create one. If omitted, the `region` argument of the provider is used. Changing this creates a new keypair.

`user_id` — This allows administrative users to operate key-pairs of specified user ID. For this feature your need to have openstack microversion 2.10 (Liberty) or later.

`value_specs` — Map of additional options.

**`Keypair`**

Manages a V2 keypair resource within OpenStack.

Important Security Notice The private key generated by this resource will be stored *unencrypted* in your Terraform state file. Use of this resource for production deployments is *not* recommended. Instead, generate a private key file outside of Terraform and distribute it securely to the system where Terraform will be run.

Keypairs can be imported using the `name`, e.g.

## Network

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/networking/network.py`

**`NetworkArgs`**

`admin_state_up` — The administrative state of the network. Acceptable values are "true" and "false". Changing this value updates the state of the existing network.

`availability_zone_hints` — An availability zone is used to make network resources highly available. Used for resources with high availability so that they are scheduled on different availability zones. Changing this creates a new network.

`description` — Human-readable description of the network. Changing this updates the name of the existing network.

`dns_domain` — The network DNS domain. Available, when Neutron DNS extension is enabled. The `dns_domain` of a network in conjunction with the `dns_name` attribute of its ports will be published in an external DNS service when Neutron is configured to integrate with such a service.

`external` — Specifies whether the network resource has the external routing facility. Valid values are true and false. If not set, the value reported by Neutron is used (false for new networks). Changing this updates the external attribute of the existing network. Don't set this when sharing the network as external with specific projects using an `access_as_external` `networking.RbacPolicyV2`, see the note there.

`mtu` — The network MTU. Available for read-only, when Neutron `net-mtu` extension is enabled. Available for the modification, when Neutron `net-mtu-writable` extension is enabled.

`name` — The name of the network. Changing this updates the name of the existing network.

`port_security_enabled` — Whether to explicitly enable or disable port security on the network. Port Security is usually enabled by default, so omitting this argument will usually result in a value of "true". Setting this explicitly to `false` will disable port security. Valid values are `true` and `false`.

`qos_policy_id` — Reference to the associated QoS policy.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create a Neutron network. If omitted, the `region` argument of the provider is used. Changing this creates a new network.

`segments` — An array of one or more provider segment objects.

`Note` — most Networking plug-ins (e.g. ML2 Plugin) and drivers do not support updating any provider related segments attributes. Check your plug-in whether it supports updating.

`shared` — Specifies whether the network resource can be accessed by any tenant or not. Changing this updates the sharing capabilities of the existing network.

`tags` — A set of string tags for the network.

`tenant_id` — The owner of the network. Required if admin wants to create a network for another tenant. Changing this creates a new network.

`transparent_vlan` — Specifies whether the network resource has the VLAN transparent attribute set. Valid values are true and false. Defaults to false. Changing this updates the `transparent_vlan` attribute of the existing network.

**`Network`**

Manages a V2 Neutron network resource within OpenStack.

Networks can be imported using the `id`, e.g.

## Subnet

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/networking/subnet.py`

**`SubnetArgs`**

`network_id` — The UUID of the parent network. Changing this creates a new subnet.

`allocation_pools` — A block declaring the start and end range of the IP addresses available for use with DHCP in this subnet. Multiple `allocation_pool` blocks can be declared, providing the subnet with more than one range of IP addresses to use with DHCP. However, each IP range must be from the same CIDR that the subnet is part of. The `allocation_pool` block is documented below.

`cidr` — CIDR representing IP range for this subnet, based on IP version. You can omit this option if you are creating a subnet from a subnet pool.

`description` — Human-readable description of the subnet. Changing this updates the name of the existing subnet.

`dns_nameservers` — An array of DNS name server names used by hosts in this subnet. Changing this updates the DNS name servers for the existing subnet.

`dns_publish_fixed_ip` — Whether to publish DNS records for IPs from this subnet. Defaults is false.

`enable_dhcp` — The administrative state of the network. Acceptable values are "true" and "false". Changing this value enables or disables the DHCP capabilities of the existing subnet. Defaults to true.

`gateway_ip` — Default gateway used by devices in this subnet. Leaving this blank and not setting `no_gateway` will cause a default gateway of `.1` to be used. Changing this updates the gateway IP of the existing subnet.

`ip_version` — IP version, either 4 (default) or 6. Changing this creates a new subnet.

`ipv6_address_mode` — The IPv6 address mode. Valid values are `dhcpv6-stateful`, `dhcpv6-stateless`, or `slaac`.

`ipv6_ra_mode` — The IPv6 Router Advertisement mode. Valid values are `dhcpv6-stateful`, `dhcpv6-stateless`, or `slaac`.

`name` — The name of the subnet. Changing this updates the name of the existing subnet.

`no_gateway` — Do not set a gateway IP on this subnet. Changing this removes or adds a default gateway IP of the existing subnet.

`prefix_length` — The prefix length to use when creating a subnet from a subnet pool. The default subnet pool prefix length that was defined when creating the subnet pool will be used if not provided. Changing this creates a new subnet.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create a Neutron subnet. If omitted, the `region` argument of the provider is used. Changing this creates a new subnet.

`segment_id` — The segment ID of the subnet. This is used to specify which segment the subnet belongs to when using Neutron's routed provider networks. Available when neutron segment extension is enabled.

`service_types` — An array of service types used by the subnet. Changing this updates the service types for the existing subnet.

`subnetpool_id` — The ID of the subnetpool associated with the subnet.

`tags` — A set of string tags for the subnet.

`tenant_id` — The owner of the subnet. Required if admin wants to create a subnet for another tenant. Changing this creates a new subnet.

**`Subnet`**

Manages a V2 Neutron subnet resource within OpenStack.

Subnets can be imported using the `id`, e.g.

## Port

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/networking/port.py`

**`PortArgs`**

`network_id` — The ID of the network to attach the port to. Changing this creates a new port.

`admin_state_up` — Administrative up/down status for the port (must be `true` or `false` if provided). Changing this updates the `admin_state_up` of an existing port.

`allowed_address_pairs` — An IP/MAC Address pair of additional IP addresses that can be active on this port. The structure is described below.

`binding` — The port binding allows to specify binding information for the port. The structure is described below.

`description` — Human-readable description of the port. Changing this updates the `description` of an existing port.

`device_id` — The ID of the device attached to the port. Changing this creates a new port.

`device_owner` — The device owner of the port. Changing this creates a new port.

`dns_name` — The port DNS name. Available, when Neutron DNS extension is enabled.

`extra_dhcp_options` — An extra DHCP option that needs to be configured on the port. The structure is described below. Can be specified multiple times.

`fixed_ips` — An array of desired IPs for this port. The structure is described below.

`mac_address` — Specify a specific MAC address for the port. Changing this creates a new port. Neutron rejects MAC changes on a bound port (`PortBound`), and the default policy limits `update_port:mac_address` to the admin and network-owner manager roles. Use `compute.InterfaceAttach` to replace the port without recreating the instance.

`name` — A unique name for the port. Changing this updates the `name` of an existing port.

`no_fixed_ip` — Create a port with no fixed IP address. This will also remove any fixed IPs previously set on a port. `true` is the only valid value for this argument.

`no_security_groups` — If set to `true`, then no security groups are applied to the port. If set to `false` and no `security_group_ids` are specified, then the port will yield to the default behavior of the Networking service, which is to usually apply the "default" security group.

`port_security_enabled` — Whether to explicitly enable or disable port security on the port. Port Security is usually enabled by default, so omitting argument will usually result in a value of `true`. Setting this explicitly to `false` will disable port security. In order to disable port security, the port must not have any security groups. Valid values are `true` and `false`.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create a port. If omitted, the `region` argument of the provider is used. Changing this creates a new port.

`security_group_ids` — A list of security group IDs to apply to the port. The security groups must be specified by ID and not name (as opposed to how they are configured with the Compute Instance).

`tags` — A set of string tags for the port.

`tenant_id` — The owner of the port. Required if admin wants to create a port for another tenant. Changing this creates a new port.

**`Port`**

Manages a V2 port resource within OpenStack.

Ports do not get an IP if the network they are attached to does not have a subnet. If you create the subnet resource in the same run as the port, make sure to use `fixed_ip.subnet_id` or `depends_on` to enforce the subnet resource creation before the port creation is triggered.

There are some notes to consider when connecting Instances to networks using Ports. Please see the `compute.Instance` documentation for further documentation.

Ports can be imported using the `id`, e.g.

## Router

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/networking/router.py`

**`RouterArgs`**

`admin_state_up` — Administrative up/down status for the router (must be "true" or "false" if provided). Changing this updates the `admin_state_up` of an existing router.

`availability_zone_hints` — An availability zone is used to make network resources highly available. Used for resources with high availability so that they are scheduled on different availability zones. Changing this creates a new router.

`description` — Human-readable description for the router.

`distributed` — Indicates whether or not to create a distributed router. The default policy setting in Neutron restricts usage of this property to administrative users only.

`enable_snat` — Enable Source NAT for the router. Valid values are "true" or "false". An `external_network_id` has to be set in order to set this property. Changing this updates the `enable_snat` of the router. Setting this value requires an ext-gw-mode extension to be enabled in OpenStack Neutron.

`external_fixed_ips` — An external fixed IP for the router. This can be repeated. The structure is described below. An `external_network_id` has to be set in order to set this property. Changing this updates the external fixed IPs of the router.

`external_network_id` — The network UUID of an external gateway for the router. A router with an external gateway is required if any compute instances or load balancers will be using floating IPs. Changing this updates the external gateway of the router.

`external_qos_policy_id` — The QoS policy UUID that will be applied on the external gateway for the router. Changing this updates the external gateway of the router.

`external_subnet_ids` — A list of external subnet IDs to try over each to obtain a fixed IP for the router. If a subnet ID in a list has exhausted floating IP pool, the next subnet ID will be tried. This argument is used only during the router creation and allows to set only one external fixed IP. Conflicts with an `external_fixed_ip` argument.

`flavor_id` — The flavor ID to use for the router. Changing this creates a new router.

`name` — A unique name for the router. Changing this updates the `name` of an existing router.

`region` — The region in which to obtain the V2 networking client. A networking client is needed to create a router. If omitted, the `region` argument of the provider is used. Changing this creates a new router.

`tags` — A set of string tags for the router.

`tenant_id` — The owner of the router. Required if admin wants to create a router for another tenant. Changing this creates a new router.

`value_specs` — Map of additional driver-specific options.

**`Router`**

Manages a V2 router resource within OpenStack.

Routers can be imported using the `id`, e.g.

## Floating IP

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/networking/floating_ip.py`

**`FloatingIpArgs`**

`address` — The actual/specific floating IP to obtain. By default, non-admin users are not able to specify a floating IP, so you must either be an admin user or have had a custom policy or role applied to your OpenStack user or project.

`description` — Human-readable description for the floating IP.

`dns_domain` — The floating IP DNS domain. Available, when Neutron DNS extension is enabled. The data in this attribute will be published in an external DNS service when Neutron is configured to integrate with such a service. Changing this creates a new floating IP.

`dns_name` — The floating IP DNS name. Available, when Neutron DNS extension is enabled. The data in this attribute will be published in an external DNS service when Neutron is configured to integrate with such a service. Changing this creates a new floating IP.

`fixed_ip` — Fixed IP of the port to associate with this floating IP. Required if the port has multiple fixed IPs.

`pool` — The name of the pool from which to obtain the floating IP. Changing this creates a new floating IP.

`port_id` — ID of an existing port with at least one IP address to associate with this floating IP.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create a floating IP that can be used with another networking resource, such as a load balancer. If omitted, the `region` argument of the provider is used. Changing this creates a new floating IP (which may or may not have a different address).

`subnet_id` — The subnet ID of the floating IP pool. Specify this if the floating IP network has multiple subnets.

`subnet_ids` — A list of external subnet IDs to try over each to allocate a floating IP address. If a subnet ID in a list has exhausted floating IP pool, the next subnet ID will be tried. This argument is used only during the resource creation. Conflicts with a `subnet_id` argument.

`tags` — A set of string tags for the floating IP.

`tenant_id` — The target tenant ID in which to allocate the floating IP, if you specify this together with a port_id, make sure the target port belongs to the same tenant. Changing this creates a new floating IP (which may or may not have a different address)

**`FloatingIp`**

Manages a V2 floating IP resource within OpenStack Neutron (networking) that can be used for load balancers. These are similar to Nova (compute) floating IP resources, but only compute floating IPs can be used with compute instances.

If one of the subnets in a list has an exhausted pool, terraform will try the next subnet ID from the list.

Floating IPs can be imported using the `id`, e.g.

## Volume

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/blockstorage/volume.py`

**`VolumeArgs`**

`size` — The size of the volume to create (in gigabytes).

`availability_zone` — The availability zone for the volume. Changing this creates a new volume.

`backup_id` — The backup ID from which to create the volume. Conflicts with `snapshot_id`, `source_vol_id`, `image_id`. Changing this creates a new volume. Requires microversion &gt;= 3.47.

`description` — A description of the volume. Changing this updates the volume's description.

`enable_online_resize` — When this option is set it allows extending attached volumes. Note: updating size of an attached volume requires Cinder support for version 3.42 and a compatible storage driver.

`image_id` — The image ID from which to create the volume. Conflicts with `snapshot_id`, `source_vol_id`, `backup_id`. Changing this creates a new volume.

`metadata` — Metadata key/value pairs to associate with the volume. Changing this updates the existing volume metadata.

`name` — A unique name for the volume. Changing this updates the volume's name.

`region` — The region in which to create the volume. If omitted, the `region` argument of the provider is used. Changing this creates a new volume.

`scheduler_hints` — Provide the Cinder scheduler with hints on where to instantiate a volume in the OpenStack cloud. The available hints are described below.

`snapshot_id` — The snapshot ID from which to create the volume. Conflicts with `source_vol_id`, `image_id`, `backup_id`. Changing this creates a new volume.

`source_replica` — The volume ID to replicate with.

`source_vol_id` — The volume ID from which to create the volume. Conflicts with `snapshot_id`, `image_id`, `backup_id`. Changing this creates a new volume.

`volume_retype_policy` — Migration policy when changing `volume_type`. `"never"` *(default)* prevents migration to another storage backend, while `"on-demand"` allows migration if needed. Applicable only when updating `volume_type`.

`volume_type` — The type of volume to create or update. Changing this will attempt an in-place retype operation; migration depends on `volume_retype_policy`.

**`Volume`**

Manages a V3 volume resource within OpenStack.

Volumes can be imported using the `id`, e.g.

## Volume attach

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/compute/volume_attach.py`

**`VolumeAttachArgs`**

`volume_id` — The ID of the Volume to attach to an Instance.

`device` — The device of the volume attachment (ex: `/dev/vdc`). _NOTE_: Being able to specify a device is dependent upon the hypervisor in use. There is a chance that the device specified in Terraform will not be the same device the hypervisor chose. If this happens, Terraform will wish to update the device upon subsequent applying which will cause the volume to be detached and reattached indefinitely. Please use with caution.

`multiattach` — Enable attachment of multiattach-capable volumes.

`region` — The region in which to obtain the V2 Compute client. A Compute client is needed to create a volume attachment. If omitted, the `region` argument of the provider is used. Changing this creates a new volume attachment.

`tag` — Add a device role tag that is applied to the volume when attaching it to the VM. Changing this creates a new volume attachment with the new tag. Requires microversion &gt;= 2.49.

**`VolumeAttach`**

Attaches a Block Storage Volume to an Instance using the OpenStack Compute (Nova) v2 API.

Multiattach Volumes are dependent upon your OpenStack cloud and not all clouds support multiattach. Multiattach volumes require a volume_type that has multiattach enabled.

It is recommended to use `depends_on` for the attach resources to enforce the volume attachments to happen one at a time.

Volume Attachments can be imported using the Instance ID and Volume ID separated by a slash, e.g.

## Container

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/objectstorage/container.py`

**`ContainerArgs`**

`container_read` — Sets an access control list (ACL) that grants read access. This header can contain a comma-delimited list of users that can read the container (allows the GET method for all objects in the container). Changing this updates the access control list read access.

`container_sync_key` — The secret key for container synchronization. Changing this updates container synchronization.

`container_sync_to` — The destination for container synchronization. Changing this updates container synchronization.

`container_write` — Sets an ACL that grants write access. Changing this updates the access control list write access.

`content_type` — The MIME type for the container. Changing this updates the MIME type.

`force_destroy` — A boolean that indicates all objects should be deleted from the container so that the container can be destroyed without error. These objects are not recoverable.

`metadata` — Custom key/value pairs to associate with the container. Changing this updates the existing container metadata.

`name` — A unique name for the container. Changing this creates a new container.

`region` — The region in which to create the container. If omitted, the `region` argument of the provider is used. Changing this creates a new container.

`storage_class` — The storage class to be used for the container. Changing this creates a new container. This option is only available in Ceph RGW Swift API implementation.

`storage_policy` — The storage policy to be used for the container. Changing this creates a new container.

`versioning` — A boolean that can enable or disable object versioning. The default value is `false`. To use this feature, your Swift version must be 2.24 or higher (as described in the OpenStack Swift Ussuri release notes), and a cloud administrator must have set the `allow_object_versioning = true` configuration option in Swift. If you cannot set this versioning type, you may want to consider using `versioning_legacy` instead.

`versioning_legacy` — Enable legacy object versioning. The structure is described below.

**`Container`**

Manages a V1 container resource within OpenStack.

So you'll have to `pulumi preview` and `pulumi up` after the import to fix those missing attributes.

## Load balancer

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/loadbalancer/load_balancer.py`

**`LoadBalancerArgs`**

`admin_state_up` — The administrative state of the Loadbalancer. A valid value is true (UP) or false (DOWN).

`availability_zone` — The availability zone of the Loadbalancer. Changing this creates a new loadbalancer. Available only for Octavia minor version 2.14 or later.

`description` — Human-readable description for the Loadbalancer.

`flavor_id` — The UUID of a flavor. Changing this creates a new loadbalancer.

`loadbalancer_provider` — The name of the provider. Changing this creates a new loadbalancer.

`name` — Human-readable name for the Loadbalancer. Does not have to be unique.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create an LB member. If omitted, the `region` argument of the provider is used. Changing this creates a new LB member.

`security_group_ids` — A list of security group IDs to apply to the loadbalancer. The security groups must be specified by ID and not name (as opposed to how they are configured with the Compute Instance).

`security_group_ids` modifies the Neutron VIP port directly. With the `amphora` provider the VIP port is unbound and traffic reaches the amphora through its VRRP port, so these security groups may not filter traffic. Use `vip_sg_ids` instead.

`tags` — A list of simple strings assigned to the loadbalancer. Available only for Octavia minor version 2.5 or later.

`tenant_id` — Required for admins. The UUID of the tenant who owns the Loadbalancer. Only administrative users can specify a tenant UUID other than their own. Changing this creates a new loadbalancer.

`vip_address` — The ip address of the load balancer. Changing this creates a new loadbalancer.

`vip_network_id` — The network on which to allocate the Loadbalancer's address. A tenant can only create Loadbalancers on networks authorized by policy (e.g. networks that belong to them or networks that are shared). Changing this creates a new loadbalancer. Exactly one of `vip_subnet_id`, `vip_network_id` or `vip_port_id` has to be defined.

`vip_port_id` — The port UUID that the loadbalancer will use. Changing this creates a new loadbalancer. Exactly one of `vip_subnet_id`, `vip_network_id` or `vip_port_id` has to be defined.

`vip_qos_policy_id` — The ID of the QoS Policy which will be applied to the Virtual IP (VIP).

`vip_sg_ids` — A list of security group IDs that Octavia applies to the load balancer's VIP. Setting an empty list removes the custom security groups. Available only for Octavia minor version 2.29 or later.

The security groups must explicitly allow traffic to the listener ports. According to Octavia, `vip_sg_ids` is incompatible with the `allowed_cidrs` argument of `loadbalancer.Listener`, and is not supported with SR-IOV VIPs or by some provider drivers.

`vip_subnet_id` — The subnet on which to allocate the Loadbalancer's address. A tenant can only create Loadbalancers on networks authorized by policy (e.g. networks that belong to them or networks that are shared). Changing this creates a new loadbalancer. Exactly one of `vip_subnet_id`, `vip_network_id` or `vip_port_id` has to be defined.

**`LoadBalancer`**

Manages a V2 loadbalancer resource within OpenStack.

This resource has attributes that depend on octavia minor versions. Please ensure your Openstack cloud supports the required minor version.

## Pool

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/loadbalancer/pool.py`

**`PoolArgs`**

`lb_method` — The load balancing algorithm to distribute traffic to the pool's members. Must be one of ROUND_ROBIN, LEAST_CONNECTIONS, SOURCE_IP, or SOURCE_IP_PORT.

`protocol` — The protocol - can either be TCP, HTTP, HTTPS, PROXY, UDP, PROXYV2 (Octavia minor version &gt;= 2.22) or SCTP (Octavia minor version &gt;= 2.23). Changing this creates a new pool.

`admin_state_up` — The administrative state of the pool. A valid value is true (UP) or false (DOWN).

`alpn_protocols` — A list of ALPN protocols. Available protocols: `http/1.0`, `http/1.1`, `h2`. Supported only in Octavia minor version &gt;= 2.24.

`ca_tls_container_ref` — The reference of the key manager service secret containing a PEM format CA certificate bundle for `tls_enabled` pools. Supported only in Octavia minor version &gt;= 2.8.

`crl_container_ref` — The reference of the key manager service secret containing a PEM format CA revocation list file for `tls_enabled` pools. Supported only in Octavia minor version &gt;= 2.8.

`description` — Human-readable description for the pool.

`listener_id` — The Listener on which the members of the pool will be associated with. Changing this creates a new pool. Note: One of LoadbalancerID or ListenerID must be provided.

`loadbalancer_id` — The load balancer on which to provision this pool. Changing this creates a new pool. Note: One of LoadbalancerID or ListenerID must be provided.

`name` — Human-readable name for the pool.

`persistence` — Omit this field to prevent session persistence. Indicates whether connections in the same session will be processed by the same Pool member or not. Changing this creates a new pool.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create a pool. If omitted, the `region` argument of the provider is used. Changing this creates a new pool.

`tenant_id` — Required for admins. The UUID of the tenant who owns the pool. Only administrative users can specify a tenant UUID other than their own. Changing this creates a new pool.

`tls_ciphers` — List of ciphers in OpenSSL format (colon-separated). See &lt; for more information. Supported only in Octavia minor version &gt;= 2.15.

`tls_container_ref` — The reference to the key manager service secret containing a PKCS12 format certificate/key bundle for `tls_enabled` pools for TLS client authentication to the member servers. Supported only in Octavia minor version &gt;= 2.8.

`tls_enabled` — When true connections to backend member servers will use TLS encryption. Default is false. Supported only in Octavia minor version &gt;= 2.8.

`tls_versions` — A list of TLS protocol versions. Available

`versions` — `TLSv1`, `TLSv1.1`, `TLSv1.2`, `TLSv1.3`. Supported only in Octavia minor version &gt;= 2.17.

**`Pool`**

Manages a V2 pool resource within OpenStack.

## Listener

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/loadbalancer/listener.py`

**`ListenerArgs`**

`loadbalancer_id` — The load balancer on which to provision this Listener. Changing this creates a new Listener.

`protocol` — The protocol can be either `TCP`, `HTTP`, `HTTPS`, `TERMINATED_HTTPS`, `UDP`, `SCTP` (supported only in Octavia minor version \&gt;= 2.23), or `PROMETHEUS` (supported only in Octavia minor version &gt;= 2.25). Changing this creates a new Listener.

`protocol_port` — The port on which to listen for client traffic. * Changing this creates a new Listener.

`admin_state_up` — The administrative state of the Listener. A valid value is true (UP) or false (DOWN).

`allowed_cidrs` — A list of CIDR blocks that are permitted to connect to this listener, denying all other source addresses. If not present, defaults to allow all.

`alpn_protocols` — A list of ALPN protocols. Available protocols: `http/1.0`, `http/1.1`, `h2`. Supported only in Octavia minor version &gt;= 2.20.

`client_authentication` — The TLS client authentication mode. Available options: `NONE`, `OPTIONAL` or `MANDATORY`. Requires `TERMINATED_HTTPS` listener protocol and the `client_ca_tls_container_ref`. Supported only in Octavia minor version &gt;= 2.8.

`client_ca_tls_container_ref` — The ref of the key manager service secret containing a PEM format client CA certificate bundle for `TERMINATED_HTTPS` listeners. Required if `client_authentication` is `OPTIONAL` or `MANDATORY`. Supported only in Octavia minor version &gt;= 2.8.

`client_crl_container_ref` — The URI of the key manager service secret containing a PEM format CA revocation list file for `TERMINATED_HTTPS` listeners. Supported only in Octavia minor version &gt;= 2.8.

`connection_limit` — The maximum number of connections allowed for the Listener.

`default_pool_id` — The ID of the default pool with which the Listener is associated.

`default_tls_container_ref` — A reference to a Barbican Secrets container that stores TLS information. This is required when the protocol is `TERMINATED_HTTPS`.

`description` — Human-readable description for the Listener.

`hsts_include_subdomains` — Defines whether the includeSubDomains directive should be added to the Strict-Transport-Security HTTP response header. This requires setting the `hsts_max_age` option as well in order to become effective. Requires `TERMINATED_HTTPS` listener protocol. Supported only in Octavia minor version &gt;= 2.27.

`hsts_max_age` — The value of the max_age directive for the Strict-Transport-Security HTTP response header. Setting this enables HTTP Strict Transport Security (HSTS) for the TLS-terminated listener. Requires `TERMINATED_HTTPS` listener protocol. Supported only in Octavia minor version &gt;= 2.27.

`hsts_preload` — Defines whether the preload directive should be added to the Strict-Transport-Security HTTP response header. This requires setting the `hsts_max_age` option as well in order to become effective. Requires `TERMINATED_HTTPS` listener protocol. Supported only in Octavia minor version &gt;= 2.27.

`insert_headers` — The list of key value pairs representing headers to insert into the request before it is sent to the backend members. Changing this updates the headers of the existing listener.

`name` — Human-readable name for the Listener. Does not have to be unique.

`region` — The region in which to obtain the V2 Networking client. A Networking client is needed to create a listener. If omitted, the `region` argument of the provider is used. Changing this creates a new Listener.

`sni_container_refs` — A list of references to Barbican Secrets containers that store SNI information.

`tags` — A list of simple strings assigned to the pool. Available for Octavia minor version 2.5 or later.

`tenant_id` — Required for admins. The UUID of the tenant who owns the Listener. Only administrative users can specify a tenant UUID other than their own. Changing this creates a new Listener.

`timeout_client_data` — The client inactivity timeout in milliseconds.

`timeout_member_connect` — The member connection timeout in milliseconds.

`timeout_member_data` — The member inactivity timeout in milliseconds.

`timeout_tcp_inspect` — The time in milliseconds, to wait for additional TCP packets for content inspection.

**`Listener`**

Manages a V2 listener resource within OpenStack.

## Image

[Source · pulumi-openstack 5.7.0](https://pypi.org/project/pulumi-openstack/5.7.0/)

Module file · `pulumi_openstack/images/image.py`

**`ImageArgs`**

`container_format` — The container format. Must be one of "bare", "ovf", "aki", "ari", "ami", "ova", "docker", "compressed".

`disk_format` — The disk format. Must be one of "raw", "vhd", "vhdx", "vmdk", "vdi", "iso", "ploop", "qcow2", "aki", "ari", "ami"

`decompress` — If true, this provider will decompress downloaded image before uploading it to OpenStack. Decompression algorithm is chosen by checking "Content-Type" or `Content-Disposition` header to detect the filename extension. Supported algorithms are: gzip, bzip2, xz and zst. Defaults to false. Changing this creates a new Image.

`hidden` — If true, image will be hidden from public list. Defaults to false.

`image_cache_path` — This is the directory where the images will be downloaded. Images will be stored with a filename corresponding to the url's md5 hash. Defaults to "$HOME/.terraform/image_cache"

`image_id` — Unique ID (valid UUID) of image to create. Changing this creates a new image.

`image_source_password` — The password of basic auth to download `image_source_url`.

`image_source_url` — This is the url of the raw image. If `web_download` is not used, then the image will be downloaded in the `image_cache_path` before being uploaded to Glance. Conflicts with `local_file_path`.

`image_source_username` — The username of basic auth to download `image_source_url`.

`local_file_path` — This is the filepath of the raw image file that will be uploaded to Glance. Conflicts with `image_source_url` and `web_download`.

`min_disk_gb` — Amount of disk space (in GB) required to boot image. Defaults to 0.

`min_ram_mb` — Amount of ram (in MB) required to boot image. Defauts to 0.

`name` — The name of the image.

`properties` — A map of key/value pairs to set freeform information about an image. See the "Notes" section for further information about properties.

`protected` — If true, image will not be deletable. Defaults to false.

`region` — The region in which to obtain the V2 Glance client. A Glance client is needed to create an Image that can be used with a compute instance. If omitted, the `region` argument of the provider is used. Changing this creates a new Image.

`tags` — The tags of the image. It must be a list of strings. At this time, it is not possible to delete all tags of an image.

`verify_checksum` — If false, the checksum will not be verified once the image is finished uploading. Conflicts with `web_download`. Defaults to true when not using `web_download`.

`visibility` — The visibility of the image. Must be one of "public", "private", "community", or "shared". The ability to set the visibility depends upon the configuration of the OpenStack cloud.

**`Image`**

Manages a V2 Image resource within OpenStack Glance.

All arguments including the source image URL password will be stored in the raw state as plain-text.

This resource supports the ability to add properties to a resource during creation as well as add, update, and delete properties during an update of this resource.

Newer versions of OpenStack are adding some read-only properties to each image. These properties start with the prefix `os_`. If these properties are detected, this resource will automatically reconcile these with the user-provided properties.

In addition, the `direct_url` and `stores` properties are also automatically reconciled if the Image Service set it.

Images can be imported using the `id`, e.g.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi-openstack 5.7.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
