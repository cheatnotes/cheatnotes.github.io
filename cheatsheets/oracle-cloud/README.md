# Oracle Cloud Infrastructure Cheat Sheet

List OCI compute instances by compartment and group their lifecycle states in a local report.

## Oracle Cloud Infrastructure commands

Use OCI CLI with an existing DEFAULT profile. Export COMPARTMENT, TENANCY, INSTANCE, VCN and SUBNET as the corresponding OCIDs. Never substitute display names for OCIDs. Confirm region and compartment before any instance action.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://docs.oracle.com/en-us/iaas/tools/oci-cli/latest/oci_cli_docs/) · 32 commands

### Identity and quotas

**Check** · Check the client release before comparing command flags.

```bash
oci --version
```

**Change** · Create a local profile interactively. Protect its signing key and register the public key with your account.

```bash
oci setup config
```

**Check** · Read region names and short keys for configuration.

```bash
oci iam region list
```

**Check** · Distinguish subscribed regions from the full catalog.

```bash
oci iam region-subscription list --tenancy-id "$TENANCY"
```

**Check** · Get tenancy-specific domain names used for placement.

```bash
oci iam availability-domain list -c "$COMPARTMENT"
```

**Check** · Map the compartment hierarchy visible to the caller.

```bash
oci iam compartment list -c "$TENANCY" --compartment-id-in-subtree true --all
```

**Check** · Confirm the compartment name and lifecycle state.

```bash
oci iam compartment get --compartment-id "$COMPARTMENT"
```

**Check** · Review local policies. Parent compartments may grant additional rights.

```bash
oci iam policy list -c "$COMPARTMENT" --all
```

**Check** · Discover service identifiers for quota investigations.

```bash
oci limits service list -c "$TENANCY" --all
```

### Compute and network

**Check** · Fetch all instance pages within one region and compartment.

```bash
oci compute instance list -c "$COMPARTMENT" --all
```

**Check** · Narrow the view to active workloads.

```bash
oci compute instance list -c "$COMPARTMENT" --lifecycle-state RUNNING --output table
```

**Check** · Extract one state string for a readiness check.

```bash
oci compute instance get --instance-id "$INSTANCE" --query 'data."lifecycle-state"' --raw-output
```

**Check** · Find attached network interfaces and private addresses.

```bash
oci compute instance list-vnics --instance-id "$INSTANCE"
```

**Check** · Discover regional image IDs for provisioning.

```bash
oci compute image list -c "$COMPARTMENT" --operating-system "Oracle Linux" --limit 10
```

**Check** · Compare available instance families before resizing.

```bash
oci compute shape list -c "$COMPARTMENT" --all
```

**Check** · Record block device attachments before maintenance.

```bash
oci compute volume-attachment list -c "$COMPARTMENT" --instance-id "$INSTANCE"
```

**Change** · Request an operating system shutdown after draining traffic. Check state before restarting.

```bash
oci compute instance action --instance-id "$INSTANCE" --action SOFTSTOP
```

**Change** · Start a stopped VM and verify application readiness separately.

```bash
oci compute instance action --instance-id "$INSTANCE" --action START
```

**Check** · Identify virtual cloud networks and their address ranges.

```bash
oci network vcn list -c "$COMPARTMENT" --all
```

**Check** · Map subnets within a chosen network.

```bash
oci network subnet list -c "$COMPARTMENT" --vcn-id "$VCN" --all
```

**Check** · Check associated routing, security lists and public IP restrictions.

```bash
oci network subnet get --subnet-id "$SUBNET"
```

**Check** · Inspect next hops for private and public destinations.

```bash
oci network route-table list -c "$COMPARTMENT" --vcn-id "$VCN"
```

**Check** · Review subnet access rules alongside network security groups.

```bash
oci network security-list list -c "$COMPARTMENT" --vcn-id "$VCN"
```

### Object storage and operations

**Check** · Resolve the Object Storage namespace associated with the tenancy.

```bash
oci os ns get
```

**Check** · Discover buckets in this compartment and region.

```bash
oci os bucket list -c "$COMPARTMENT" --all
```

**Check** · Review versioning and retention-related bucket metadata.

```bash
oci os bucket get -bn lab-assets
```

**Check** · List report objects across all result pages.

```bash
oci os object list -bn lab-assets --prefix reports/ --all
```

**Change** · Upload a new key and refuse replacement of existing content.

```bash
oci os object put -bn lab-assets --file report.csv --name reports/test.csv --no-overwrite
```

**Change** · Download a single object into an unused local file.

```bash
oci os object get -bn lab-assets --name reports/test.csv --file received.csv
```

**Remove** · Review the interactive deletion prompt for this test key only.

```bash
oci os object delete -bn lab-assets --name reports/test.csv
```

**Check** · Compare alarm definitions with monitored resources.

```bash
oci monitoring alarm list -c "$COMPARTMENT" --all
```

**Check** · Locate managed Kubernetes clusters and lifecycle states.

```bash
oci ce cluster list -c "$COMPARTMENT" --all
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Tenancy` | Top-level account |
| `Compartment` | Resource grouping |
| `OCID` | Resource identifier |
| `Shape` | Compute configuration |

## Before you start

Use Python 3 or an OCI CLI profile with read access to a sandbox compartment. Set COMPARTMENT_ID to the full compartment OCID.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
{"data":[{"lifecycle-state":"RUNNING"},{"lifecycle-state":"STOPPED"},{"lifecycle-state":"RUNNING"}]}
```

### `states.py`

```python
import json, sys
from collections import Counter
with open(sys.argv[1]) as f:
    rows = json.load(f)["data"]
print(dict(Counter(r["lifecycle-state"] for r in rows)))
```

## Check the fixture

```bash
python3 states.py sample.json
```

The report should contain two running instances and one stopped instance. A stopped VM can retain attached storage.

## Read one compartment

```bash
oci compute instance list --compartment-id "$COMPARTMENT_ID" --all > instances.json
python3 states.py instances.json
oci compute instance list --compartment-id "$COMPARTMENT_ID" \
  --lifecycle-state RUNNING --all --query 'data[].{Name:"display-name",Shape:shape}' --output table
```

The data envelope contains the resource list. Quote hyphenated keys in the query. The command covers one compartment in the selected profile’s region.

## Troubleshooting

**Empty data** — Check the compartment and region. Child compartments require their own queries.

**Invalid identifier** — Use the compartment OCID rather than its display name.

## Further reading

[Oracle Cloud Infrastructure documentation](https://docs.oracle.com/en-us/iaas/tools/oci-cli/latest/oci_cli_docs/cmdref/compute/instance/list.html)


## Practice lab

### An instance appears in one view only

Match tenancy, region and compartment OCID between the console and the inventory. Compare children independently. Then inspect lifecycle state and shape. Preserve the instance OCID throughout the report because a display name may refer to several different machines.

## Pulumi Python resources for Oracle Cloud Infrastructure

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Compartment

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/identity/compartment.py`

**`CompartmentArgs`**

`description` — (Updatable) The description you assign to the compartment during creation. Does not have to be unique, and it's changeable.

`compartment_id` — (Updatable) The OCID of the parent compartment containing the compartment.

`defined_tags` — (Updatable) Defined tags for this resource. Each key is predefined and scoped to a namespace.

`enable_delete` — Defaults to false. If omitted or set to false the provider will implicitly import the compartment if there is a name collision, and will not actually delete the compartment on destroy or removal of the resource declaration. If set to true, the provider will throw an error on a name collision with another compartment, and will attempt to delete the compartment on destroy or removal of the resource declaration.

IMPORTANT Any change to a property that does not support update will force the destruction and recreation of the resource with the new property values

`freeform_tags` — (Updatable) Free-form tags for this resource. Each tag is a simple key-value pair with no predefined name, type, or namespace.

`name` — (Updatable) The name you assign to the compartment during creation. The name must be unique across all compartments in the parent compartment. Avoid entering confidential information.

**`Compartment`**

Creates a new compartment in the specified compartment.

Unless `enable_delete` is explicitly set to true: * Terraform will not delete compartments on destroy, and * For backwards compatibility, an existing compartment (not including root compartment) with the same name will be automatically imported into the state. Properties of the existing compartment will be updated to what is defined in the new configuration. This can cause a problem if multiple Terraform configurations are using the same compartment, but, for example, specify a different compartment description.

Specify the parent compartment's OCID as the compartment ID in the request object. Remember that the tenancy is simply its parent compartment. For information about OCIDs, see Resource Identifiers.

You must also specify a *name* for the compartment, which must be unique across all compartments in your tenancy. You can use this name or the OCID when writing policies that apply to the compartment.

You must also specify a *description* for the compartment (although it can be an empty string). It does not have to be unique, and you can change it anytime with UpdateCompartment.

Compartments can be imported using the `id`, e.g.

`resource_name` — The name of the resource.

`opts` — Options for the resource.

`args` — The arguments to use to populate this resource's properties.

## Vcn

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/core/vcn.py`

**`VcnArgs`**

`compartment_id` — (Updatable) The OCID of the compartment to contain the VCN.

`byoipv6cidr_details` — The list of BYOIPv6 OCIDs and BYOIPv6 prefixes required to create a VCN that uses BYOIPv6 address ranges.

`cidr_block` — Deprecated. Do *not* set this value. Use `cidr_blocks` instead. Example: `10.0.0.0/16`

`cidr_blocks` — (Updatable) The list of one or more IPv4 CIDR blocks for the VCN that meet the following criteria: * The CIDR blocks must be valid. * They must not overlap with each other or with the on-premises network CIDR block. * The number of CIDR blocks must not exceed the limit of CIDR blocks allowed per VCN. It is an error to set both cidr_block and cidr_blocks. Note: cidr_blocks update must be restricted to one operation at a time (either add/remove or modify one single cidr_block) or the operation will be declined. new cidr_block to be added must be placed at the end of the list. Once you migrate to using `cidr_blocks` from `cidr_block`, you will not be able to switch back. Important: Do *not* specify a value for `cidr_block`. Use this parameter instead.

`display_name` — (Updatable) A user-friendly name. Does not have to be unique, and it's changeable. Avoid entering confidential information.

`dns_label` — A DNS label for the VCN, used in conjunction with the VNIC's hostname and subnet's DNS label to form a fully qualified domain name (FQDN) for each VNIC within this subnet (for example, `bminstance1.subnet123.vcn1.oraclevcn.com`). Not required to be unique, but it's a best practice to set unique DNS labels for VCNs in your tenancy. Must be an alphanumeric string that begins with a letter. The value cannot be changed. You must set this value if you want instances to be able to use hostnames to resolve other instances in the VCN. Otherwise the Internet and VCN Resolver will not work.

`ipv6private_cidr_blocks` — The list of one or more ULA or Private IPv6 CIDR blocks for the vcn that meets the following criteria: * The CIDR blocks must be valid. * Multiple CIDR blocks must not overlap each other or the on-premises network prefix. * The number of CIDR blocks must not exceed the limit of IPv6 prefixes allowed to a VCN.

Do *not* specify a value for `ipv6cidr_block`. Use this parameter instead.

When updating `ipv6private_cidr_blocks`, Terraform can add, remove, or replace multiple IPv6 private CIDR blocks in a single `pulumi up`. You can also mix several list changes together in the same update instead of applying them one at a time.

`is_ipv6enabled` — Whether IPv6 is enabled for the VCN. Default is `false`. If enabled, Oracle will assign the VCN a IPv6 /56 CIDR block. You may skip having Oracle allocate the VCN a IPv6 /56 CIDR block by setting isOracleGuaAllocationEnabled to `false`. For important details about IPv6 addressing in a VCN, see IPv6 Addresses. Example: `true`

`is_oracle_gua_allocation_enabled` — Specifies whether Oracle allocates an IPv6 global unicast address (GUA) prefix to the VCN. By default, Oracle allocates one GUA prefix of /56 size for an IPv6-enabled VCN if this value is not explicitly set to false. When this value is changed from `true` to `false` on an existing VCN, the provider removes that prefix from the existing VCN. Customers must manage `is_oracle_gua_allocation_enabled` exclusively through Terraform. Changing Oracle GUA allocation outside Terraform can cause Terraform state to differ from the VCN configuration in Oracle Cloud Infrastructure and can result in unexpected plans or failed updates.

`security_attributes` — (Updatable) Security Attributes for this resource. This is unique to ZPR, and helps identify which resources are allowed to be accessed by what permission controls. Example: `{"Oracle-DataSecurity-ZPR.MaxEgressCount.value": "42", "Oracle-DataSecurity-ZPR.MaxEgressCount.mode": "audit"}`

**`Vcn`**

The VCN automatically comes with a default route table, default security list, and default set of DHCP options. For managing these resources, see Managing Default VCN Resources

Creates a new Virtual Cloud Network (VCN).

For a CIDR block, Oracle recommends that you use one of the private IP address ranges specified in RFC 1918 (10.0.0.0/8, 172.16/12, and 192.168/16). Example: 172.16.0.0/16. The CIDR blocks can range from /16 to /30.

For the purposes of access control, you must provide the OCID of the compartment where you want the VCN to reside. Consult an Oracle Cloud Infrastructure administrator in your organization if you're not sure which compartment to use. Notice that the VCN doesn't have to be in the same compartment as the subnets or other Networking Service components. For more information about compartments and access control, see Overview of the IAM Service. For information about OCIDs, see Resource Identifiers.

You may optionally specify a *display name* for the VCN, otherwise a default is provided. It does not have to be unique, and you can change it. Avoid entering confidential information.

You can also add a DNS label for the VCN, which is required if you want the instances to use the Interent and VCN Resolver option for DNS in the VCN.

The VCN automatically comes with a default route table, default security list, and default set of DHCP options. The OCID for each is returned in the response. You can't delete these default objects, but you can change their contents (that is, change the route rules, security list rules, and so on).

The VCN and subnets you create are not accessible until you attach an internet gateway or set up a Site-to-Site VPN or FastConnect.

Vcns can be imported using the `id`, e.g.

## Subnet

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/core/subnet.py`

**`SubnetArgs`**

`compartment_id` — (Updatable) The OCID of the compartment to contain the subnet.

`vcn_id` — The OCID of the VCN to contain the subnet.

`availability_domain` — Controls whether the subnet is regional or specific to an availability domain. Oracle recommends creating regional subnets because they're more flexible and make it easier to implement failover across availability domains. Originally, AD-specific subnets were the only kind available to use.

To create a regional subnet, omit this attribute. Then any resources later created in this subnet (such as a Compute instance) can be created in any availability domain in the region.

To instead create an AD-specific subnet, set this attribute to the availability domain you want this subnet to be in. Then any resources later created in this subnet can only be created in that availability domain.

`cidr_block` — (Updatable) The CIDR IP address range of the subnet. The CIDR must maintain the following rules -

a. The CIDR block is valid and correctly formatted. b. The new range is within one of the parent VCN ranges.

`dhcp_options_id` — (Updatable) The OCID of the set of DHCP options the subnet will use. If you don't provide a value, the subnet uses the VCN's default set of DHCP options.

`dns_label` — A DNS label for the subnet, used in conjunction with the VNIC's hostname and VCN's DNS label to form a fully qualified domain name (FQDN) for each VNIC within this subnet (for example, `bminstance1.subnet123.vcn1.oraclevcn.com`). Must be an alphanumeric string that begins with a letter and is unique within the VCN. The value cannot be changed.

This value must be set if you want to use the Internet and VCN Resolver to resolve the hostnames of instances in the subnet. It can only be set if the VCN itself was created with a DNS label.

`ipv4cidr_blocks` — The list of all IPv4 CIDR blocks for the subnet that meets the following criteria: * Ipv4 CIDR blocks must be valid. * Multiple Ipv4 CIDR blocks must not overlap each other or the on-premises network CIDR block. * The number of prefixes must not exceed the limit of IPv4 prefixes allowed to a subnet.

`ipv6cidr_block` — (Updatable) Use this to enable IPv6 addressing for this subnet. The VCN must be enabled for IPv6. You can't change this subnet characteristic later. All subnets are /64 in size. The subnet portion of the IPv6 address is the fourth hextet from the left (1111 in the following example).

For important details about IPv6 addressing in a VCN, see IPv6 Addresses.

`ipv6cidr_blocks` — (Updatable) The list of all IPv6 prefixes (Oracle allocated IPv6 GUA, ULA or private IPv6 prefixes, BYOIPv6 prefixes) for the subnet that meets the following criteria: * The prefixes must be valid. * Multiple prefixes must not overlap each other or the on-premises network prefix. * The number of prefixes must not exceed the limit of IPv6 prefixes allowed to a subnet.

When updating subnet IPv6 prefixes, the provider can apply the full requested IPv6 change set in a single pulumi up. This includes adding, removing, or replacing multiple entries in `ipv6cidr_blocks` in one operation. A single pulumi up can also replace `ipv6cidr_block` with a different IPv6 prefix.

`prohibit_internet_ingress` — Whether to disallow ingress internet traffic to VNICs within this subnet. Defaults to false.

For IPv6, if `prohibitInternetIngress` is set to `true`, internet access is not allowed for any IPv6s assigned to VNICs in the subnet. Otherwise, ingress internet traffic is allowed by default.

`prohibitPublicIpOnVnic` will be set to the value of `prohibitInternetIngress` to dictate IPv4 behavior in this subnet. Only one or the other flag should be specified.

`prohibit_public_ip_on_vnic` — Whether VNICs within this subnet can have public IP addresses. Defaults to false, which means VNICs created in this subnet will automatically be assigned public IP addresses unless specified otherwise during instance launch or VNIC creation (with the `assignPublicIp` flag in CreateVnicDetails). If `prohibitPublicIpOnVnic` is set to true, VNICs created in this subnet cannot have public IP addresses (that is, it's a private subnet).

If you intend to use an IPv6 prefix, you should use the flag `prohibitInternetIngress` to specify ingress internet traffic behavior of the subnet.

`route_table_id` — (Updatable) The OCID of the route table the subnet will use. If you don't provide a value, the subnet uses the VCN's default route table.

`security_list_ids` — (Updatable) The OCIDs of the security list or lists the subnet will use. If you don't provide a value, the subnet uses the VCN's default security list. Remember that security lists are associated *with the subnet*, but the rules are applied to the individual VNICs in the subnet.

**`Subnet`**

Creates a new subnet in the specified VCN. You can't change the size of the subnet after creation, so it's important to think about the size of subnets you need before creating them. For more information, see VCNs and Subnets. For information on the number of subnets you can have in a VCN, see Service Limits.

For the purposes of access control, you must provide the OCID of the compartment where you want the subnet to reside. Notice that the subnet doesn't have to be in the same compartment as the VCN, route tables, or other Networking Service components. If you're not sure which compartment to use, put the subnet in the same compartment as the VCN. For more information about compartments and access control, see Overview of the IAM Service. For information about OCIDs, see Resource Identifiers.

You may optionally associate a route table with the subnet. If you don't, the subnet will use the VCN's default route table.

You may optionally associate a security list with the subnet. If you don't, the subnet will use the VCN's default security list.

You may optionally associate a set of DHCP options with the subnet. If you don't, the subnet will use the VCN's default set.

You may optionally specify a *display name* for the subnet, otherwise a default is provided. It does not have to be unique, and you can change it. Avoid entering confidential information.

You can also add a DNS label for the subnet, which is required if you want the Internet and VCN Resolver to resolve hostnames for instances in the subnet.

Subnets can be imported using the `id`, e.g.

## Instance

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/core/instance.py`

**`InstanceArgs`**

`availability_domain` — The availability domain of the instance. Example: `Uocm:PHX-AD-1`

`compartment_id` — (Updatable) The OCID of the compartment.

`agent_config` — (Updatable) Configuration options for the Oracle Cloud Agent software running on the instance.

`async_` — Whether Terraform creates and destroys the resource asynchronously. The default value is false. * If `async` is true, all the creation and deletion of instances are asynchronous * If `async` is false, all the creation and deletion of instances are synchronous as normal behavior

Please follow this guideline Terraform support asynchronous operation for more detail of this advanced option.

`availability_config` — (Updatable) Options for VM migration during infrastructure maintenance events and for defining the availability of a VM instance after a maintenance event that impacts the underlying hardware.

`capacity_reservation_id` — (Updatable) The OCID of the compute capacity reservation this instance is launched under. You can opt out of all default reservations by specifying an empty string as input for this field.

`cluster_placement_group_id` — The OCID of the cluster placement group of the instance.

`create_vnic_details` — (Updatable) Contains properties for a VNIC. You use this object when creating the primary VNIC during instance launch or when creating a secondary VNIC.

`dedicated_vm_host_id` — (Updatable) The OCID of the dedicated virtual machine host to place the instance on.

`extended_metadata` — (Updatable) Additional metadata key/value pairs that you provide. They serve the same purpose and functionality as fields in the `metadata` object.

They are distinguished from `metadata` fields in that these can be nested JSON objects (whereas `metadata` fields are string/string maps only).

The combined size of the `metadata` and `extendedMetadata` objects can be a maximum of 32,000 bytes.

`fault_domain` — (Updatable) A fault domain is a grouping of hardware and infrastructure within an availability domain. Each availability domain contains three fault domains. Fault domains let you distribute your instances so that they are not on the same physical hardware within a single availability domain. A hardware failure or Compute hardware maintenance that affects one fault domain does not affect instances in other fault domains.

If you do not specify the fault domain, the system selects one for you.

To get a list of fault domains, use the ListFaultDomains operation in the Identity and Access Management Service API.

`hostname_label` — Deprecated. Instead use `hostnameLabel` in CreateVnicDetails. If you provide both, the values must match.

`image` — Deprecated. Use `sourceDetails` with InstanceSourceViaImageDetails source type instead. If you specify values for both, the values must match.

`instance_configuration_id` — The OCID of the Instance Configuration containing instance launch details. Any other fields supplied in this instance launch request will override the details stored in the Instance Configuration for this instance launch.

`instance_options` — (Updatable) Optional mutable instance options

`ipxe_script` — This is an advanced option.

When a bare metal or virtual machine instance boots, the iPXE firmware that runs on the instance is configured to run an iPXE script to continue the boot process.

If you want more control over the boot process, you can provide your own custom iPXE script that will run when the instance boots. Be aware that the same iPXE script will run every time an instance boots, not only after the initial LaunchInstance call.

The default iPXE script connects to the instance's local boot volume over iSCSI and performs a network boot. If you use a custom iPXE script and want to network-boot from the instance's local boot volume over iSCSI the same way as the default iPXE script, use the following iSCSI IP address: 169.254.0.2, and boot volume IQN: iqn.2015-02.oracle.boot.

If your instance boot volume attachment type is paravirtualized, the boot volume is attached to the instance through virtio-scsi and no iPXE script is used. If your instance boot volume attachment type is paravirtualized and you use custom iPXE to network boot into your instance, the primary boot volume is attached as a data volume through virtio-scsi drive.

`is_ai_enterprise_enabled` — (Updatable) Whether to enable AI enterprise on the instance.

`is_local_nvme_data_loss_acknowledged` — (Updatable) Acknowledges permanent loss of all local NVMe data during diagnostic reboot migration of a supported DenseIO VM. Defaults to `false`. Applies only to `state = "DIAGNOSTICREBOOT"`. DenseIO requests with false or omitted acknowledgement are rejected. Back up required data before setting this to `true`. Other migration eligibility and service availability checks still apply.

`is_pv_encryption_in_transit_enabled` — Whether to enable in-transit encryption for the data volume's paravirtualized attachment. The default value is false. Use this field only during create. To update use `is_pv_encryption_in_transit_enabled` under `launch_options` instead.

`launch_options` — (Updatable) Options for tuning the compatibility and performance of VM shapes. The values that you specify override any default values.

`launch_volume_attachments` — Volume attachments to create as part of the launch instance operation.

This property is used for initial instance provisioning only. Updates to this property will not be supported. To update volume attachments, user should use `Core.VolumeAttachment`. To update volume details, user should use `Core.Volume`

`licensing_configs` — (Updatable) List of licensing configurations associated with target launch values.

`metadata` — (Updatable) Custom metadata key/value pairs that you provide, such as the SSH public key required to connect to the instance.

A metadata service runs on every launched instance. The service is an HTTP endpoint listening on 169.254.169.254. You can use the service to: * Provide information to Cloud-Init to be used for various system initialization tasks. * Get information about the instance, including the custom metadata that you provide when you launch the instance.

"user_data" - Provide your own base64-encoded data to be used by Cloud-Init to run custom scripts or provide custom Cloud-Init configuration. For information about how to take advantage of user data, see the Cloud-Init Documentation.

Getting Metadata on the Instance

`` curl -H "Authorization: Bearer Oracle" curl -H "Authorization: Bearer Oracle" curl -H "Authorization: Bearer Oracle" ``

You'll get back a response that includes all the instance information; only the metadata information; or the metadata information for the specified key name, respectively.

`placement_constraint_details` — Generic placement details field which is overloaded with bare metal host id or host group id based on the resource we are targeting to launch.

`platform_config` — (Updatable) The platform configuration requested for the instance.

If you provide the parameter, the instance is created with the platform configuration that you specify. For any values that you omit, the instance uses the default configuration values for the `shape` that you specify. If you don't provide the parameter, the default values for the `shape` are used.

Each shape only supports certain configurable values. If the values that you provide are not valid for the specified `shape`, an error is returned.

`preemptible_instance_config` — Configuration options for preemptible instances.

`preserve_boot_volume` — (Optional) Whether to preserve the boot volume that was used to launch the preemptible instance when the instance is terminated. Defaults to false if not specified.

`security_attributes` — (Updatable) Security attributes are labels for a resource that can be referenced in a Zero Trust Packet Routing (ZPR) policy to control access to ZPR-supported resources. Example: `{"Oracle-DataSecurity-ZPR.MaxEgressCount.value": "42", "Oracle-DataSecurity-ZPR.MaxEgressCount.mode": "audit"}`

`shape` — (Updatable) The shape of an instance. The shape determines the number of CPUs, amount of memory, and other resources allocated to the instance.

You can enumerate all available shapes by calling ListShapes.

`shape_config` — (Updatable) The shape configuration requested for the instance.

If the parameter is provided, the instance is created with the resources that you specify. If some properties are missing or the entire parameter is not provided, the instance is created with the default configuration values for the `shape` that you specify.

`state` — (Updatable) Selects `RUNNING` (START), `STOPPED` (STOP), or `DIAGNOSTICREBOOT` (diagnostic reboot).

`subnet_id` — Deprecated. Instead use `subnetId` in CreateVnicDetails. At least one of them is required; if you provide both, the values must match.

**`Instance`**

Creates a new instance in the specified compartment and the specified availability domain. For general information about instances, see Overview of the Compute Service.

For information about access control and compartments, see Overview of the IAM Service.

For information about availability domains, see Regions and Availability Domains. To get a list of availability domains, use the `ListAvailabilityDomains` operation in the Identity and Access Management Service API.

All Oracle Cloud Infrastructure resources, including instances, get an Oracle-assigned, unique ID called an Oracle Cloud Identifier (OCID). When you create a resource, you can find its OCID in the response. You can also retrieve a resource's OCID by using a List API operation on that resource type, or by viewing the resource in the Console.

To launch an instance using an image or a boot volume use the `sourceDetails` parameter in LaunchInstanceDetails.

When you launch an instance, it is automatically attached to a virtual network interface card (VNIC), called the *primary VNIC*. The VNIC has a private IP address from the subnet's CIDR. You can either assign a private IP address of your choice or let Oracle automatically assign one. You can choose whether the instance has a public IP address. To retrieve the addresses, use the ListVnicAttachments operation to get the VNIC ID for the instance, and then call GetVnic with the VNIC ID.

You can later add secondary VNICs to an instance.

To launch an instance from a Marketplace image listing, you must provide the image ID of the listing resource version that you want, but you also must subscribe to the listing before you try to launch the instance. To subscribe to the listing, use the GetAppCatalogListingAgreements operation to get the signature for the terms of use agreement for the desired listing resource version. Then, call CreateAppCatalogSubscription with the signature. To get the image ID for the LaunchInstance operation, call GetAppCatalogListingResourceVersion.

When launching an instance, you may provide the `securityAttributes` parameter in LaunchInstanceDetails to manage security attributes via the instance, or in the embedded CreateVnicDetails to manage security attributes via the VNIC directly, but not both. Providing `securityAttributes` in both locations will return a 400 Bad Request response.

To determine whether capacity is available for a specific shape before you create an instance, use the CreateComputeCapacityReport operation.

Instances can be imported using the `id`, e.g.

## Volume

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/core/volume.py`

**`VolumeArgs`**

`availability_domain` — The availability domain of the volume. Omissible for cloning a volume. The new volume will be created in the availability domain of the source volume. Example: `Uocm:PHX-AD-1`

`compartment_id` — (Updatable) The OCID of the compartment that contains the volume.

`autotune_policies` — (Updatable) The list of autotune policies to be enabled for this volume.

`backup_policy_id` — If provided, specifies the ID of the volume backup policy to assign to the newly created volume. If omitted, no policy will be assigned. This field is deprecated. Use the `core_get_volume_backup_policy_assignments` instead to assign a backup policy to a volume.

`block_volume_replicas` — (Updatable) The list of block volume replicas to be enabled for this volume in the specified destination availability domains.

`cluster_placement_group_id` — The clusterPlacementGroup Id of the volume for volume placement.

`is_auto_tune_enabled` — (Updatable) Specifies whether the auto-tune performance is enabled for this volume. This field is deprecated. Use the `DetachedVolumeAutotunePolicy` instead to enable the volume for detached autotune.

`is_reservations_enabled` — (Updatable) Reservations-enabled is a boolean field that allows to enable PR (Persistent Reservation) on a volume.

`kms_key_id` — (Updatable) The OCID of the Vault service key to assign as the master encryption key for the volume.

`size_in_gbs` — (Updatable) The size of the volume in GBs.

`size_in_mbs` — The size of the volume in MBs. The value must be a multiple of 1024. This field is deprecated. Use sizeInGBs instead.

`source_details` — Specifies the volume source details for a new Block volume. The volume source is either another Block volume in the same Availability Domain or a Block volume backup. This is an optional field. If not specified or set to null, the new Block volume will be empty. When specified, the new Block volume will contain data from the source volume or backup.

`volume_backup_id` — The OCID of the volume backup from which the data should be restored on the newly created volume. This field is deprecated. Use the sourceDetails field instead to specify the backup for the volume.

`vpus_per_gb` — (Updatable) The number of volume performance units (VPUs) that will be applied to this volume per GB, representing the Block Volume service's elastic performance options. See Block Volume Performance Levels for more information.

`xrc_kms_key_id` — The OCID of the Vault service key which is the master encryption key for the block volume cross region backups, which will be used in the destination region to encrypt the backup's encryption keys.

**`Volume`**

Creates a new volume in the specified compartment. Volumes can be created in sizes ranging from 50 GB (51200 MB) to 32 TB (33554432 MB), in 1 GB (1024 MB) increments. By default, volumes are 1 TB (1048576 MB). For general information about block volumes, see Overview of Block Volume Service.

A volume and instance can be in separate compartments but must be in the same availability domain. For information about access control and compartments, see Overview of the IAM Service. For information about availability domains, see Regions and Availability Domains. To get a list of availability domains, use the `ListAvailabilityDomains` operation in the Identity and Access Management Service API.

You may optionally specify a *display name* for the volume, which is simply a friendly name or description. It does not have to be unique, and you can change it. Avoid entering confidential information.

Volumes can be imported using the `id`, e.g.

## Volume attachment

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/core/volume_attachment.py`

**`VolumeAttachmentArgs`**

`attachment_type` — The type of volume. The only supported values are "iscsi", "paravirtualized", "nvme" and "service_determined".

`instance_id` — The OCID of the instance.

`volume_id` — The OCID of the volume.

`compartment_id` — The OCID of the compartment.

`device` — The device name. To retrieve a list of devices for a given instance, see ListInstanceDevices.

`display_name` — A user-friendly name. Does not have to be unique, and it's changeable. Avoid entering confidential information.

`encryption_in_transit_type` — Refer the top-level definition of encryptionInTransitType. The default value is NONE.

`is_agent_auto_iscsi_login_enabled` — Whether to enable Oracle Cloud Agent to perform the iSCSI login and logout commands after the volume attach or detach operations for non multipath-enabled iSCSI attachments.

`is_pv_encryption_in_transit_enabled` — Whether to enable in-transit encryption for the data volume's paravirtualized attachment. The default value is false.

`is_read_only` — Whether the attachment was created in read-only mode.

`is_shareable` — Whether the attachment should be created in shareable mode. If an attachment is created in shareable mode, then other instances can attach the same volume, provided that they also create their attachments in shareable mode. Only certain volume types can be attached in shareable mode. Defaults to false if not specified.

`use_chap` — Whether to use CHAP authentication for the volume attachment. Defaults to false.

**`VolumeAttachment`**

Attaches the specified storage volume to the specified instance.

VolumeAttachments can be imported using the `id`, e.g.

## Route table

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/core/route_table.py`

**`RouteTableArgs`**

`compartment_id` — (Updatable) The OCID of the compartment to contain the route table.

`route_rules` — (Updatable) The collection of rules used for routing destination IPs to network devices.

**`RouteTable`**

Creates a new route table for the specified VCN. In the request you must also include at least one route rule for the new route table. For information on the number of rules you can have in a route table, see Service Limits. For general information about route tables in your VCN and the types of targets you can use in route rules, see Route Tables.

For the purposes of access control, you must provide the OCID of the compartment where you want the route table to reside. Notice that the route table doesn't have to be in the same compartment as the VCN, subnets, or other Networking Service components. If you're not sure which compartment to use, put the route table in the same compartment as the VCN. For more information about compartments and access control, see Overview of the IAM Service. For information about OCIDs, see Resource Identifiers.

You may optionally specify a *display name* for the route table, otherwise a default is provided. It does not have to be unique, and you can change it. Avoid entering confidential information.

RouteTables can be imported using the `id`, e.g.

## Bucket

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/objectstorage/bucket.py`

**`BucketArgs`**

`compartment_id` — (Updatable) The ID of the compartment in which to create the bucket.

`namespace` — The Object Storage namespace used for the request.

`access_type` — (Updatable) The type of public access enabled on this bucket. A bucket is set to `NoPublicAccess` by default, which only allows an authenticated caller to access the bucket and its contents. When `ObjectRead` is enabled on the bucket, public access is allowed for the `GetObject`, `HeadObject`, and `ListObjects` operations. When `ObjectReadWithoutList` is enabled on the bucket, public access is allowed for the `GetObject` and `HeadObject` operations.

`auto_tiering` — (Updatable) Set the auto tiering status on the bucket. By default, a bucket is created with auto tiering `Disabled`. Use this option to enable auto tiering during bucket creation. Objects in a bucket with auto tiering set to `InfrequentAccess` are transitioned automatically between the 'Standard' and 'InfrequentAccess' tiers based on the access pattern of the objects.

`bucket_scope` — (Updatable) Scope in which the bucket is unique. Default value is NAMESPACE. Bucket scope as NAMESPACE means that the bucket is unique only in the owning namespace/tenancy. Other tenancies can have a bucket with same name in their namespace. Bucket scope as REGION means that the bucket is regionally unique. No other tenancy can have a bucket with same name and scope REGION.

`is_bucket_key_enabled` — (Updatable) Specifies whether Object Storage should use intermediate cached Bucket Encryption Keys with server-side encryption using KMS (SSE-KMS) for new objects in the bucket. This reduces calls to Oracle Cloud Infrastructure Vault Key Management Service (KMS). Existing objects are not affected.

`kms_key_id` — (Updatable) The OCID of a master encryption key used to call the Key Management service to generate a data encryption key or to encrypt or decrypt a data encryption key.

`metadata` — (Updatable) Arbitrary string, up to 4KB, of keys and values for user-defined metadata.

`name` — The name of the bucket. Valid characters are uppercase or lowercase letters, numbers, hyphens, underscores, and periods. Bucket names must be unique within an Object Storage namespace. Avoid entering confidential information. example: Example: my-new-bucket1

`object_events_enabled` — (Updatable) Whether or not events are emitted for object state changes in this bucket. By default, `objectEventsEnabled` is set to `false`. Set `objectEventsEnabled` to `true` to emit events for object state changes.

`retention_rules` — (Updatable) Creates a new retention rule in the specified bucket. The new rule will take effect typically within 30 seconds. Note that a maximum of 100 rules are supported on a bucket.

`storage_tier` — The type of storage tier of this bucket. A bucket is set to 'Standard' tier by default, which means the bucket will be put in the standard storage tier. When 'Archive' tier type is set explicitly, the bucket is put in the Archive Storage tier. The 'storageTier' property is immutable after bucket is created.

`versioning` — (Updatable) Set the versioning status on the bucket. By default, a bucket is created with versioning `Disabled`. Use this option to enable versioning during bucket creation. Objects in a version enabled bucket are protected from overwrites and deletions. Previous versions of the same object will be available in the bucket. Allowed Create values: Enabled, Disabled. Allowed Update values: Enabled, Suspended.

**`Bucket`**

Creates a bucket in the given namespace with a bucket name and optional user-defined metadata. Avoid entering confidential information in bucket names.

Buckets can be imported using the `id`, e.g.

## Load balancer

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/loadbalancer/load_balancer.py`

**`LoadBalancerArgs`**

`compartment_id` — (Updatable) The OCID of the compartment in which to create the load balancer.

`display_name` — (Updatable) A user-friendly name. It does not have to be unique, and it is changeable. Avoid entering confidential information. Example: `example_load_balancer`

`shape` — (Updatable) A template that determines the total pre-provisioned bandwidth (ingress plus egress). To get a list of available shapes, use the ListShapes operation. Example: `flexible` NOTE: After May 2023, Fixed shapes - 10Mbps, 100Mbps, 400Mbps, 8000Mbps would be deprecated and only shape allowed would be `Flexible` *Note: When updating shape for a load balancer, all existing connections to the load balancer will be reset during the update process. Also `10Mbps-Micro` shape cannot be updated to any other shape nor can any other shape be updated to `10Mbps-Micro`.

`subnet_ids` — An array of subnet OCIDs.

`ip_mode` — IPv6 is currently supported only in the Government Cloud. Whether the load balancer has an IPv4 or IPv6 IP address.

If "IPV4", the service assigns an IPv4 address and the load balancer supports IPv4 traffic.

If "IPV6", the service assigns an IPv6 address and the load balancer supports IPv6 traffic.

`ipv6subnet_cidr` — (Updatable) Applies to IPV6 LB creation only.

Used to disambiguate which subnet prefix should be used to create an IPv6 LB.

`is_delete_protection_enabled` — (Updatable) Whether or not the load balancer has delete protection enabled.

If "true", the loadbalancer will be protected against deletion if configured to accept traffic.

If "false", the loadbalancer will not be protected against deletion.

Delete protection will not be enabled unless a value of "true" is provided. Example: `true`

`is_private` — Whether the load balancer has a VCN-local (private) IP address.

If "true", the service assigns a private IP address to the load balancer.

If "false", the service assigns a public IP address to the load balancer.

A public load balancer is accessible from the internet, depending on your VCN's security list rules.

`is_request_id_enabled` — (Updatable) Whether or not the load balancer has the Request Id feature enabled for HTTP listeners.

If "true", the load balancer will attach a unique request id header to every request passed through from the load balancer to load balancer backends. This same request id header also will be added to the response the lb received from the backend handling the request before the load balancer returns the response to the requestor. The name of the unique request id header is set the by value of requestIdHeader.

If "false", the loadbalancer not add this unique request id header to either the request passed through to the load balancer backends nor to the reponse returned to the user.

New load balancers have the Request Id feature disabled unless isRequestIdEnabled is set to true.

`network_security_group_ids` — (Updatable) An array of NSG OCIDs associated with this load balancer.

During the load balancer's creation, the service adds the new load balancer to the specified NSGs.

The benefits of using NSGs with the load balancer include: * NSGs define network security rules to govern ingress and egress traffic for the load balancer. * The network security rules of other resources can reference the NSGs associated with the load balancer to ensure access.

`request_id_header` — (Updatable) If isRequestIdEnabled is true then this field contains the name of the header field that contains the unique request id that is attached to every request from the load balancer to the load balancer backends and to every response from the load balancer.

If a request to the load balancer already contains a header with same name as specified in requestIdHeader then the load balancer will not change the value of that field.

If isRequestIdEnabled is false then this field is ignored.

If this field is not set or is set to "" then this field defaults to X-Request-Id

Notes: * Unless the header name is "" it must start with "X-" prefix. * Setting the header name to "" will set it to the default: X-Request-Id.

`reserved_ips` — (Updatable) An array of reserved Ips. Pre-created public or private IP that will be used as the IP of this load balancer. This reserved IP will not be deleted when load balancer is deleted. This ip should not be already mapped to any other resource.

`shape_details` — (Updatable) The configuration details to create load balancer using Flexible shape. This is required only if shapeName is `Flexible`.

**`LoadBalancer`**

Creates a new load balancer in the specified compartment. For general information about load balancers, see Overview of the Load Balancing Service.

For the purposes of access control, you must provide the OCID of the compartment where you want the load balancer to reside. Notice that the load balancer doesn't have to be in the same compartment as the VCN or backend set. If you're not sure which compartment to use, put the load balancer in the same compartment as the VCN. For information about access control and compartments, see Overview of the IAM Service.

You must specify a display name for the load balancer. It does not have to be unique, and you can change it.

All Oracle Cloud Infrastructure resources, including load balancers, get an Oracle-assigned, unique ID called an Oracle Cloud Identifier (OCID). When you create a resource, you can find its OCID in the response. You can also retrieve a resource's OCID by using a List API operation on that resource type, or by viewing the resource in the Console. Fore more information, see Resource Identifiers.

When you create a load balancer, the system assigns an IP address. To get the IP address, use the GetLoadBalancer operation.

LoadBalancers can be imported using the `id`, e.g.

## Cluster

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/containerengine/cluster.py`

**`ClusterArgs`**

`compartment_id` — The OCID of the compartment in which to create the cluster.

`kubernetes_version` — (Updatable) The version of Kubernetes to install into the cluster masters.

`vcn_id` — The OCID of the virtual cloud network (VCN) in which to create the cluster.

`cluster_pod_network_options` — Available CNIs and network options for existing and new node pools of the cluster

`endpoint_config` — The network configuration for access to the Cluster control plane.

`image_policy_config` — (Updatable) The image verification policy for signature validation. Once a policy is created and enabled with one or more kms keys, the policy will ensure all images deployed has been signed with the key(s) attached to the policy.

`kms_key_id` — The OCID of the KMS key to be used as the master encryption key for Kubernetes secret encryption. When used, `kubernetesVersion` must be at least `v1.13.0`.

`name` — (Updatable) The name of the cluster. Avoid entering confidential information.

`options` — (Updatable) Optional attributes for the cluster.

`type` — (Updatable) Type of cluster

**`Cluster`**

Create a new cluster.

Clusters can be imported using the `id`, e.g.

## Autonomous database

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/database/autonomous_database.py`

**`AutonomousDatabaseArgs`**

`compartment_id` — (Updatable) The OCID of the compartment of the Autonomous AI Database.

`db_name` — The database name. The name must begin with an alphabetic character and can contain a maximum of 30 alphanumeric characters. Special characters are not permitted. The database name must be unique in the tenancy. It is required in all cases except when creating a cross-region Autonomous Data Guard standby instance or a cross-region disaster recovery standby instance.

`admin_password` — (Updatable) The password must be between 12 and 30 characters long, and must contain at least 1 uppercase, 1 lowercase, and 1 numeric character. It cannot contain the double quote symbol (") or the username "admin", regardless of casing. The password is mandatory if source value is "BACKUP_FROM_ID", "BACKUP_FROM_TIMESTAMP", "DATABASE" or "NONE".

`are_primary_whitelisted_ips_used` — (Updatable) This field will be null if the Autonomous AI Database is not Data Guard enabled or Access Control is disabled. It's value would be `TRUE` if Autonomous AI Database is Data Guard enabled and Access Control is enabled and if the Autonomous AI Database uses primary IP access control list (ACL) for standby. It's value would be `FALSE` if Autonomous AI Database is Data Guard enabled and Access Control is enabled and if the Autonomous AI Database uses different IP access control list (ACL) for standby compared to primary.

`auto_refresh_frequency_in_seconds` — (Updatable) The frequency a refreshable clone is refreshed after auto-refresh is enabled. The minimum is 1 hour. The maximum is 7 days. The date and time that auto-refresh is enabled is controlled by the `timeOfAutoRefreshStart` parameter.

`auto_refresh_point_lag_in_seconds` — (Updatable) The time, in seconds, the data of the refreshable clone lags the primary database at the point of refresh. The minimum is 0 minutes (0 mins means refresh to the latest available timestamp). The maximum is 7 days. The lag time increases after refreshing until the next data refresh happens.

`autonomous_container_database_id` — The Autonomous Container Database OCID. Used only by Autonomous AI Database on Dedicated Exadata Infrastructure.

`autonomous_database_backup_id` — The OCID of the source Autonomous AI Database Backup that you will clone to create a new Autonomous AI Database.

`autonomous_database_id` — The OCID of the source Autonomous AI Database that you will clone to create a new Autonomous AI Database.

`autonomous_database_maintenance_window` — (Updatable) Autonomous AI Database maintenance window. The maintenance window can be configured during database creation. To change the maintenance window of an existing Autonomous AI Database Serverless instance, clone the database and specify the maintenance window for the new cloned instance.

`autonomous_maintenance_schedule_type` — (Updatable) The maintenance schedule type of the Autonomous AI Database Serverless. An EARLY maintenance schedule follows a schedule applying patches prior to the REGULAR schedule. A REGULAR maintenance schedule follows the normal cycle

`availability_domain` — (Updatable) The Autonomous Database Serverless instance's availability domain.

`backup_retention_period_in_days` — (Updatable) Retention period, in days, for long-term backups

`byol_compute_count_limit` — (Updatable) The maximum number of CPUs allowed with a Bring Your Own License (BYOL), including those used for auto-scaling, disaster recovery, tools, etc. Any CPU usage above this limit is considered as License Included and billed.

`character_set` — The character set for the Autonomous AI Database. The default is AL32UTF8. Allowed values for an Autonomous AI Database Serverless instance as as returned by List Autonomous AI Database Character Sets

`clone_table_space_lists` — A list of the source Autonomous AI Database's table space number(s) used to create this partial clone from the backup.

`clone_type` — The Autonomous AI Database clone type. * `FULL` - This option creates a new database that includes all source database data. * `METADATA` - This option creates a new database that includes the source database schema and select metadata, but not the source database data.

`compute_count` — (Updatable) The compute amount (CPUs) available to the database. Minimum and maximum values depend on the compute model and whether the database is an Autonomous AI Database Serverless instance or an Autonomous AI Database on Dedicated Exadata Infrastructure. The 'ECPU' compute model requires a minimum value of one, for databases in the elastic resource pool and minimum value of two, otherwise. Required when using the `computeModel` parameter. When using `cpuCoreCount` parameter, it is an error to specify computeCount to a non-null value. Providing `computeModel` and `computeCount` is the preferred method for both OCPU and ECPU.

`compute_model` — (Updatable) The compute model of the Autonomous AI Database. This is required if using the `computeCount` parameter. If using `cpuCoreCount` then it is an error to specify `computeModel` to a non-null value. ECPU compute model is the recommended model and OCPU compute model is legacy.

`cpu_core_count` — (Updatable) The number of CPU cores to be made available to the database. For Autonomous AI Databases on dedicated Exadata infrastructure, the maximum number of cores is determined by the infrastructure shape. See Characteristics of Infrastructure Shapes for shape details.

This parameter cannot be used with the `ocpuCount` parameter. This input is ignored for Always Free resources.

`data_safe_status` — (Updatable) Status of the Data Safe registration for this Autonomous Database. Could be REGISTERED or NOT_REGISTERED.

`data_storage_size_in_gb` — (Updatable) The size, in gigabytes, of the data volume that will be created and attached to the database. This storage can later be scaled up if needed. The maximum storage value is determined by the infrastructure shape. See Characteristics of Infrastructure Shapes for shape details.

Notes * This parameter is only supported for dedicated Exadata infrastructure. * This parameter cannot be used with the `dataStorageSizeInTBs` parameter.

`data_storage_size_in_tbs` — (Updatable) The size, in terabytes, of the data volume that will be created and attached to the database. This storage can later be scaled up if needed. For Autonomous AI Databases on dedicated Exadata infrastructure, the maximum storage value is determined by the infrastructure shape. See Characteristics of Infrastructure Shapes for shape details. A full Exadata service is allocated when the Autonomous AI Database size is set to the upper limit (384 TB).

This parameter cannot be used with the `dataStorageSizeInGBs` parameter. This input is ignored for Always Free resources.

`database_edition` — (Updatable) The Oracle AI Database Edition that applies to the Autonomous AI Databases. This parameter accepts options `STANDARD_EDITION` and `ENTERPRISE_EDITION`.

`database_management_status` — Status of Database Management for this Autonomous AI Database.

`db_tools_details` — (Updatable) The list of database tools details.

This cannot be updated in parallel with any of the following: licenseModel, dbEdition, cpuCoreCount, computeCount, computeModel, whitelistedIps, isMTLSConnectionRequired, openMode, permissionLevel, dbWorkload, privateEndpointLabel, nsgIds, dbVersion, isRefreshable, dbName, scheduledOperations, isLocalDataGuardEnabled, or isFreeTier.

`db_version` — (Updatable) A valid Oracle AI Database version for Autonomous AI Database. When you specify 23ai for dbversion, the system will provision a 23ai database, but the UI will display it as 26ai. When you specify 26ai for dbversion, the system will provision and display a 26ai database as expected. For new databases, it is recommended to use either 19c or 26ai.

Note Starting December 2026, 23ai will not be supported as a valid value for this parameter. `db_workload` AJD is only supported for `db_version` `19c` and above.

`db_workload` — (Updatable) The Autonomous AI Database workload type. The following values are valid: * OLTP - indicates an Autonomous AI Transaction Processing database * DW - indicates an Autonomous AI Lakehouse database * AJD - indicates an Autonomous AI JSON Database * APEX - indicates an Autonomous AI Database with the Oracle APEX Application Development workload type. * LH - indicates an Oracle Autonomous AI Lakehouse database * VEC - indicates an Autonomous AI Vector Database

Note Starting December 2026, DW will not be supported as a valid value for this parameter. When creating an Autonomous AI Database, if this parameter is not specified, the default value is `OLTP`.

This cannot be updated in parallel with any of the following: licenseModel, dbEdition, cpuCoreCount, computeCount, computeModel, adminPassword, whitelistedIps, isMTLSConnectionRequired, privateEndpointLabel, nsgIds, dbVersion, isRefreshable, dbName, scheduledOperations, dbToolsDetails, isLocalDataGuardEnabled, or isFreeTier.

`db_workload` can only be updated from AJD to OLTP, from a free OLTP database to AJD, or from VEC to OLTP. A Developer Tier or Always Free VEC database can be upgraded to a paid VEC database, or upgraded and converted to a paid OLTP database in one update. Paid VEC databases require the `LICENSE_INCLUDED` license model; `BRING_YOUR_OWN_LICENSE` is not supported.

`disaster_recovery_type` — Indicates the disaster recovery (DR) type of the standby Autonomous AI Database Serverless instance. Autonomous Data Guard (ADG) DR type provides business critical DR with a faster recovery time objective (RTO) during failover or switchover. Backup-based DR type provides lower cost DR with a slower RTO during failover or switchover.

`display_name` — (Updatable) The user-friendly name for the Autonomous AI Database. The name does not have to be unique.

`encryption_key` — (Updatable) Details of the Autonomous AI Database encryption key.

`in_memory_percentage` — (Updatable) The percentage of the System Global Area(SGA) assigned to In-Memory tables in Autonomous AI Database. This property is applicable only to Autonomous AI Databases on the Exadata Cloud@Customer platform.

`is_access_control_enabled` — (Updatable) Indicates if the database-level access control is enabled. If disabled, database access is defined by the network security rules. If enabled, database access is restricted to the IP addresses defined by the rules specified with the `whitelistedIps` property. While specifying `whitelistedIps` rules is optional, if database-level access control is enabled and no rules are specified, the database will become inaccessible. The rules can be added later using the `UpdateAutonomousDatabase` API operation or edit option in console. When creating a database clone, the desired access control setting should be specified. By default, database-level access control will be disabled for the clone.

This property is applicable only to Autonomous AI Databases on the Exadata Cloud@Customer platform. For Autonomous AI Database Serverless instances, `whitelistedIps` is used.

`is_auto_scaling_enabled` — (Updatable) Indicates if auto scaling is enabled for the Autonomous AI Database CPU core count. The default value is `TRUE`.

`is_auto_scaling_for_storage_enabled` — (Updatable) Indicates if auto scaling is enabled for the Autonomous AI Database storage. The default value is `FALSE`.

`is_backup_retention_locked` — (Updatable) True if the Autonomous AI Database is backup retention locked.

`is_data_guard_enabled` — (Updatable) Deprecated. Indicates whether the Autonomous AI Database has local (in-region) Data Guard enabled. Not applicable to cross-region Autonomous Data Guard associations, or to Autonomous AI Databases using dedicated Exadata infrastructure or Exadata Cloud@Customer infrastructure.

`is_dedicated` — True if the database is on dedicated Exadata infrastructure.

`is_dev_tier` — (Updatable) Autonomous AI Database for Developers are fixed-shape Autonomous AI Databases that developers can use to build and test new applications. On Serverless, these are low-cost and billed per instance, on Dedicated and Cloud@Customer there is no additional cost to create Developer databases. Developer databases come with limited resources and is not intended for large-scale testing and production deployments. When you need more compute or storage resources, you may upgrade to a full paid production database.

`is_free_tier` — (Updatable) Indicates if this is an Always Free resource. The default value is false. Note that Always Free Autonomous AI Databases have 1 CPU and 20GB of memory. For Always Free databases, memory and CPU cannot be scaled.

This cannot be updated in parallel with any of the following: licenseModel, dbEdition, cpuCoreCount, computeCount, computeModel, adminPassword, whitelistedIps, isMTLSConnectionRequired, openMode, permissionLevel, privateEndpointLabel, nsgIds, dbVersion, isRefreshable, dbName, scheduledOperations, dbToolsDetails, or isLocalDataGuardEnabled When `db_workload` is `AJD` it cannot be `true`.

`is_local_data_guard_enabled` — (Updatable) Indicates whether the Autonomous AI Database has local (in-region) Data Guard enabled. Not applicable to cross-region Autonomous Data Guard associations, or to Autonomous AI Databases using dedicated Exadata infrastructure or Exadata Cloud@Customer infrastructure.

`is_mtls_connection_required` — (Updatable) Specifies if the Autonomous AI Database requires mTLS connections.

This may not be updated in parallel with any of the following: licenseModel, databaseEdition, cpuCoreCount, computeCount, dataStorageSizeInTBs, whitelistedIps, openMode, permissionLevel, db-workload, privateEndpointLabel, nsgIds, customerContacts, dbVersion, scheduledOperations, dbToolsDetails, isLocalDataGuardEnabled, or isFreeTier.

Service Change: The default value of the isMTLSConnectionRequired attribute will change from true to false on July 1, 2023 in the following APIs: * CreateAutonomousDatabase * GetAutonomousDatabase * UpdateAutonomousDatabase Details: Prior to the July 1, 2023 change, the isMTLSConnectionRequired attribute default value was true. This applies to Autonomous AI Database Serverless. Does this impact me? If you use or maintain custom scripts or Terraform scripts referencing the CreateAutonomousDatabase, GetAutonomousDatabase, or UpdateAutonomousDatabase APIs, you want to check, and possibly modify, the scripts for the changed default value of the attribute. Should you choose not to leave your scripts unchanged, the API calls containing this attribute will continue to work, but the default value will switch from true to false. How do I make this change? Using either Oracle Cloud Infrastructure SDKs or command line tools, update your custom scripts to explicitly set the isMTLSConnectionRequired attribute to true.

## Alarm

[Source · pulumi-oci 6.0.0](https://pypi.org/project/pulumi-oci/6.0.0/)

Module file · `pulumi_oci/monitoring/alarm.py`

**`AlarmArgs`**

`compartment_id` — (Updatable) The OCID of the compartment containing the alarm.

`destinations` — (Updatable) A list of destinations for alarm notifications. Each destination is represented by the OCID of a related resource, such as a topic. Supported destination services: Notifications, Streaming. Limit: One destination per supported destination service.

`display_name` — (Updatable) A user-friendly name for the alarm. It does not have to be unique, and it's changeable. Avoid entering confidential information.

This value determines the title of each alarm notification.

`is_enabled` — (Updatable) Whether the alarm is enabled. Example: `true`

`metric_compartment_id` — (Updatable) The OCID of the compartment containing the metric being evaluated by the alarm.

`namespace` — (Updatable) The source service or application emitting the metric that is evaluated by the alarm. Example: `oci_computeagent`

`query` — (Updatable) The Monitoring Query Language (MQL) expression to evaluate for the alarm. The Alarms feature of the Monitoring service interprets results for each returned time series as Boolean values, where zero represents false and a non-zero value represents true. A true value means that the trigger rule condition has been met. The query must specify a metric, statistic, interval, and trigger rule (threshold or absence). Supported values for interval depend on the specified time range. More interval values are supported for smaller time ranges. You can optionally specify dimensions and grouping functions. Also, you can customize the absence detection period. Supported grouping functions: `grouping()`, `groupBy()`. For information about writing MQL expressions, see Editing the MQL Expression for a Query. For details about MQL, see Monitoring Query Language (MQL) Reference. For available dimensions, review the metric definition for the supported service. See Supported Services.

CpuUtilization[1m]{availabilityDomain="cumS:PHX-AD-1"}.groupBy(availabilityDomain).percentile(0.9) &gt; 85

CpuUtilization[1m]{availabilityDomain="cumS:PHX-AD-1"}.absent()

`severity` — (Updatable) The perceived type of response required when the alarm is in the "FIRING" state. Example: `CRITICAL`

`alarm_summary` — (Updatable) Customizable alarm summary (`alarmSummary` alarm message parameter). Optionally include dynamic variables. The alarm summary appears within the body of the alarm message and in responses to ListAlarmStatus GetAlarmHistory and RetrieveDimensionStates.

`body` — (Updatable) The human-readable content of the delivered alarm notification. Optionally include dynamic variables. Oracle recommends providing guidance to operators for resolving the alarm condition. Consider adding links to standard runbook practices. Avoid entering confidential information. Example: `High CPU usage alert. Follow runbook instructions for resolution.`

`defined_tags` — (Updatable) Usage of predefined tag keys. These predefined keys are scoped to namespaces. Example: `{"Operations.CostCenter": "42"}`

`evaluation_slack_duration` — (Updatable) Customizable slack period to wait for metric ingestion before evaluating the alarm. Specify a string in ISO 8601 format (`PT10M` for ten minutes or `PT1H` for one hour). Minimum: PT3M. Maximum: PT2H. Default: PT3M.

`freeform_tags` — (Updatable) Simple key-value pair that is applied without any predefined name, type or scope. Exists for cross-compatibility only. Example: `{"Department": "Finance"}`

`is_notifications_per_metric_dimension_enabled` — (Updatable) When set to `true`, splits alarm notifications per metric stream. When set to `false`, groups alarm notifications across metric streams. Example: `true`

`message_format` — (Updatable) The format to use for alarm notifications. The formats are: * `RAW` - Raw JSON blob. Default value. When the `destinations` attribute specifies `Streaming`, all alarm notifications use this format. * `PRETTY_JSON`: JSON with new lines and indents. Available when the `destinations` attribute specifies `Notifications` only. * `ONS_OPTIMIZED`: Simplified, user-friendly layout. Available when the `destinations` attribute specifies `Notifications` only. Applies to Email subscription types only.

`metric_compartment_id_in_subtree` — (Updatable) When true, the alarm evaluates metrics from all compartments and subcompartments. The parameter can only be set to true when metricCompartmentId is the tenancy OCID (the tenancy is the root compartment). A true value requires the user to have tenancy-level permissions. If this requirement is not met, then the call is rejected. When false, the alarm evaluates metrics from only the compartment specified in metricCompartmentId. Default is false. Example: `true`

`notification_title` — (Updatable) Customizable notification title (`title` alarm message parameter). Optionally include dynamic variables. The notification title appears as the subject line in a formatted email message and as the title in a Slack message.

`notification_version` — (Updatable) The version of the alarm notification to be delivered. Allowed value: `1.X` The value must start with a number (up to four digits), followed by a period and an uppercase X.

`overrides` — (Updatable) A set of overrides that control evaluations of the alarm.

Each override can specify values for query, severity, body, and pending duration. When an alarm contains overrides, the Monitoring service evaluates each override in order, beginning with the first override in the array (index position `0`), and then evaluates the alarm's base values (`ruleName` value of `BASE`).

`pending_duration` — (Updatable) The period of time that the condition defined in the alarm must persist before the alarm state changes from "OK" to "FIRING". For example, a value of 5 minutes means that the alarm must persist in breaching the condition for five minutes before the alarm updates its state to "FIRING".

The duration is specified as a string in ISO 8601 format (`PT10M` for ten minutes or `PT1H` for one hour). Minimum: PT1M. Maximum: PT1H. Default: PT1M.

Under the default value of PT1M, the first evaluation that breaches the alarm updates the state to "FIRING".

The alarm updates its status to "OK" when the breaching condition has been clear for the most recent minute.

`repeat_notification_duration` — (Updatable) The frequency for re-submitting alarm notifications, if the alarm keeps firing without interruption. Format defined by ISO 8601. For example, `PT4H` indicates four hours. Minimum: PT1M. Maximum: P30D.

Default value: null (notifications are not re-submitted).

`resolution` — (Updatable) The time between calculated aggregation windows for the alarm. Supported value: `1m`

`resource_group` — (Updatable) Resource group that you want to match. A null value returns only metric data that has no resource groups. The alarm retrieves metric data associated with the specified resource group only. Only one resource group can be applied per metric. A valid resourceGroup value starts with an alphabetical character and includes only alphanumeric characters, periods (.), underscores (_), hyphens (-), and dollar signs ($). Avoid entering confidential information. Example: `frontend-fleet`

`rule_name` — (Updatable) Identifier of the alarm's base values for alarm evaluation, for use when the alarm contains overrides. Default value is `BASE`. For information about alarm overrides, see AlarmOverride.

`suppression` — (Updatable) The configuration details for suppressing an alarm.

**`Alarm`**

Creates a new alarm in the specified compartment.

This call is subject to a Monitoring limit that applies to the total number of requests across all alarm operations. Monitoring might throttle this call to reject an otherwise valid request when the total rate of alarm operations exceeds 10 requests, or transactions, per second (TPS) for a given tenancy.

Alarms can be imported using the `id`, e.g.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi-oci 6.0.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
