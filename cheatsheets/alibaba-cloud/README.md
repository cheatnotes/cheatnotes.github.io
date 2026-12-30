# Alibaba Cloud Cheat Sheet

Read ECS inventory, inspect response pagination and compare instance status across a region.

## Alibaba Cloud commands

Use Alibaba Cloud CLI with temporary RAM credentials configured through a supported profile. These RPC examples use Singapore. Replace the ECS, VPC and security group identifiers. List APIs can return partial pages, so check response counts or continuation tokens.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://www.alibabacloud.com/help/en/cli/) · 31 commands

### Identity and regional catalog

**Check** · Check the executable version before selecting authentication modes.

```bash
aliyun version
```

**Check** · Inspect configured profiles and masked identity details in a private terminal.

```bash
aliyun configure list
```

**Change** · Configure temporary credentials interactively. Renew the session when it expires.

```bash
aliyun configure --mode StsToken
```

**Check** · Confirm the account and RAM role that will perform changes.

```bash
aliyun sts GetCallerIdentity
```

**Change** · Set a reusable Bash variable for calls with an explicit RegionId.

```bash
export REGION=ap-southeast-1
```

**Check** · Find ECS regions and endpoints available to the account.

```bash
aliyun ecs DescribeRegions
```

**Check** · Check zone support before choosing a placement.

```bash
aliyun ecs DescribeZones --RegionId "$REGION"
```

**Check** · Read available instance specifications. Check actual zone capacity separately.

```bash
aliyun ecs DescribeInstanceTypes
```

**Check** · Inspect a small page of public system images for provisioning.

```bash
aliyun ecs DescribeImages --RegionId "$REGION" --ImageOwnerAlias system --PageSize 10
```

### ECS operations

**Check** · Read the first page and compare TotalCount with the returned records.

```bash
aliyun ecs DescribeInstances --RegionId "$REGION" --PageSize 20 --PageNumber 1
```

**Check** · Limit inventory to active compute.

```bash
aliyun ecs DescribeInstances --RegionId "$REGION" --Status Running
```

**Check** · Look up candidate IDs by name. Names may not be unique.

```bash
aliyun ecs DescribeInstances --RegionId "$REGION" --InstanceName lab-web
```

**Check** · Check instance states without requesting full configuration.

```bash
aliyun ecs DescribeInstanceStatus --RegionId "$REGION"
```

**Check** · Map attached disks before stopping or resizing.

```bash
aliyun ecs DescribeDisks --RegionId "$REGION" --InstanceId "$INSTANCE_ID"
```

**Check** · Review recent snapshot metadata and completion progress.

```bash
aliyun ecs DescribeSnapshots --RegionId "$REGION" --PageSize 10
```

**Change** · Create a billable snapshot of a quiesced disk and retain its response ID.

```bash
aliyun ecs CreateSnapshot --DiskId "$DISK_ID" --SnapshotName lab-checkpoint --RegionId "$REGION"
```

**Change** · Stop a drained test instance. Billing depends on instance and stop mode.

```bash
aliyun ecs StopInstance --InstanceId "$INSTANCE_ID" --RegionId "$REGION"
```

**Change** · Boot the stopped instance and query its state before testing traffic.

```bash
aliyun ecs StartInstance --InstanceId "$INSTANCE_ID" --RegionId "$REGION"
```

**Change** · Request a maintenance reboot after confirming the correct instance.

```bash
aliyun ecs RebootInstance --InstanceId "$INSTANCE_ID" --RegionId "$REGION"
```

### Network and managed services

**Check** · Review virtual networks and their CIDRs.

```bash
aliyun vpc DescribeVpcs --RegionId "$REGION"
```

**Check** · Check zone-specific subnet capacity for new nodes.

```bash
aliyun vpc DescribeVSwitches --RegionId "$REGION" --VpcId "$VPC_ID"
```

**Check** · Review public address association and billing mode.

```bash
aliyun vpc DescribeEipAddresses --RegionId "$REGION"
```

**Check** · Identify gateways used for outbound connectivity.

```bash
aliyun vpc DescribeNatGateways --RegionId "$REGION"
```

**Check** · Locate routing tables attached to the network.

```bash
aliyun vpc DescribeRouteTableList --RegionId "$REGION" --VpcId "$VPC_ID"
```

**Check** · Match security group names with their IDs.

```bash
aliyun ecs DescribeSecurityGroups --RegionId "$REGION" --VpcId "$VPC_ID"
```

**Check** · Review individual rules and permitted address ranges.

```bash
aliyun ecs DescribeSecurityGroupAttribute --RegionId "$REGION" --SecurityGroupId "$SG_ID"
```

**Check** · Trace private addressing and interface attachment.

```bash
aliyun ecs DescribeNetworkInterfaces --RegionId "$REGION" --InstanceId "$INSTANCE_ID"
```

**Check** · List managed database engines and service states.

```bash
aliyun rds DescribeDBInstances --RegionId "$REGION"
```

**Check** · Identify classic load balancers. Other load balancer families use distinct APIs.

```bash
aliyun slb DescribeLoadBalancers --RegionId "$REGION"
```

**Check** · List hosted DNS zones accessible to your identity.

```bash
aliyun alidns DescribeDomains --PageSize 20
```

**Check** · Check records containing the requested host label before a DNS change.

```bash
aliyun alidns DescribeDomainRecords --DomainName example.com --RRKeyWord www
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `ECS` | Elastic Compute Service |
| `RegionId` | Regional endpoint scope |
| `PageSize` | Requested rows |
| `TotalCount` | Matching instances across pages |

## Before you start

Use Python 3 locally or an Alibaba Cloud CLI profile with permission to describe ECS instances. The example requests one page.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
{"TotalCount":3,"Instances":{"Instance":[{"Status":"Running"},{"Status":"Stopped"}]}}
```

### `page.py`

```python
import json, sys
with open(sys.argv[1]) as f:
    page = json.load(f)
rows = page["Instances"]["Instance"]
print("Running on page:", sum(r["Status"] == "Running" for r in rows))
print("Returned:", len(rows), "Total:", page["TotalCount"])
```

## Check for partial results

```bash
python3 page.py sample.json
```

Only one of the two returned rows is running. The third matching instance is outside the page, so the regional running total is still unknown.

## Compare ECS pages

```bash
aliyun ecs DescribeInstances --RegionId ap-southeast-1 \
  --PageNumber 1 --PageSize 20 > first.json
python3 page.py first.json
aliyun ecs DescribeInstances --RegionId ap-southeast-1 \
  --PageNumber 2 --PageSize 20 > second.json
```

Request the second page only if the total exceeds 20. For a changing fleet, compare instance IDs across pages and record the collection time.

## Troubleshooting

**No matching rows** — Confirm that the selected region contains the instances.

**Totals disagree** — Keep filters identical between requests and check whether instances changed during collection.

## Further reading

[Alibaba Cloud documentation](https://www.alibabacloud.com/help/en/ecs/developer-reference/api-ecs-2014-05-26-describeinstances)


## Practice lab

### An ECS page looks like the whole region

Compare the number of records returned with TotalCount. Iterate until all pages have been considered and check for repeated instance IDs. Record the query time and explain how scaling during pagination can change the result.

## Pulumi Python resources for Alibaba Cloud

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Bucket

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/oss/bucket.py`

**`BucketArgs`**

`access_monitor` — A access monitor status of a bucket. See `access_monitor` below.

`acl` — The canned ACL to apply. Can be "private", "public-read" and "public-read-write". This property has been deprecated since 1.220.0, please use the resource `oss.BucketAcl` instead.

`bucket` — The name of the bucket. If omitted, Terraform will assign a random and unique name.

`cors_rules` — A rule of Cross-Origin Resource Sharing. The items of core rule are no more than 10 for every OSS bucket. See `cors_rule` below.

`force_destroy` — A boolean that indicates all objects should be deleted from the bucket so that the bucket can be destroyed without error. These objects are not recoverable. Defaults to "false".

`lifecycle_rule_allow_same_action_overlap` — A boolean that indicates lifecycle rules allow prefix overlap.

`lifecycle_rules` — A configuration of object lifecycle management. See `lifecycle_rule` below.

`logging` — A Settings of bucket logging. See `logging` below.

`logging_isenable` — The flag of using logging enable container. Defaults true.

`policy` — Json format text of bucket policy bucket policy management. This property has been deprecated since 1.220.0, please use the resource `oss.BucketPolicy` instead.

`redundancy_type` — The redundancy type to enable. Can be "LRS", and "ZRS". Defaults to "LRS".

`referer_config` — The configuration of referer. This property has been deprecated since 1.220.0, please use the resource `oss.BucketReferer` instead. See `referer_config` below.

`resource_group_id` — The ID of the resource group to which the bucket belongs.

`server_side_encryption_rule` — A configuration of server-side encryption. See `server_side_encryption_rule` below.

`storage_class` — The storage class to apply. Can be "Standard", "IA", "Archive", "ColdArchive" and "DeepColdArchive". Defaults to "Standard". "ColdArchive" is available since 1.203.0. "DeepColdArchive" is available since 1.209.0.

`tags` — A mapping of tags to assign to the bucket. The items are no more than 10 for a bucket.

`transfer_acceleration` — A transfer acceleration status of a bucket. See `transfer_acceleration` below.

`versioning` — A state of versioning. See `versioning` below.

`website` — A website configuration. See `website` below.

**`Bucket`**

Provides a resource to create a oss bucket and set its attribution.

The bucket namespace is shared by all users of the OSS system. Please set bucket name as unique as possible.

When using standalone sub-resources (e.g., `oss.BucketPolicy`, `oss.BucketLogging`, `oss.BucketCors`, `oss.BucketWebsite`, `oss.BucketVersioning`, `oss.BucketReferer`, `oss.BucketServerSideEncryption`, `oss.BucketTransferAcceleration`, `oss.BucketAcl`) alongside `oss.Bucket`, you must add a `lifecycle` block with `ignore_changes` for the corresponding attribute on `oss.Bucket`. This prevents Terraform from detecting spurious diffs caused by the same configuration being managed by both the bucket resource and the standalone sub-resource. Without `ignore_changes`, Terraform may attempt to revert changes made by the sub-resource on every apply, causing unexpected behavior.

When managing bucket configurations through standalone sub-resources such as `oss.BucketPolicy`, `oss.BucketLogging`, or `oss.BucketCors`, you must use a `lifecycle` block with `ignore_changes` on the `oss.Bucket` to prevent Terraform from detecting configuration drift. The sub-resource manages the corresponding attribute independently, so without `ignore_changes`, Terraform will see the attribute value differ from the bucket's inline configuration and attempt to revert it on every plan/apply.

You only need to include the attributes in `ignore_changes` that correspond to the sub-resources you are actually using. For example, if you only use `oss.BucketPolicy`, you only need `ignore_changes = [policy]`.

Set bucket server-side encryption rule

Set bucket redundancy type

Set bucket accelerate configuration

Set bucket resource group id

📚 Need more examples? VIEW MORE EXAMPLES

OSS bucket can be imported using the bucket name, e.g.

`resource_name` — The name of the resource.

`opts` — Options for the resource.

`args` — The arguments to use to populate this resource's properties.

## Bucket object

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/oss/bucket_object.py`

**`BucketObjectArgs`**

`key` — The name of the object once it is in the bucket.

`acl` — The canned ACL to apply. Defaults to `private`.

`cache_control` — Specifies caching behavior along the request/reply chain. Read RFC2616 Cache-Control for further details.

`content` — The literal content being uploaded to the bucket.

`content_disposition` — Specifies presentational information for the object. Read RFC2616 Content-Disposition for further details.

`content_encoding` — Specifies what content encodings have been applied to the object and thus what decoding mechanisms must be applied to obtain the media-type referenced by the Content-Type header field. Read RFC2616 Content-Encoding for further details.

`content_md5` — The MD5 digest of the content for OSS data-integrity verification. Accepts a 32-character hex MD5 digest (as produced by Terraform's `md5()` and `filemd5()` functions; the provider converts it to base64), or a base64-encoded MD5 digest (RFC 1864, 16 bytes). Values that are neither a valid hex MD5 digest nor valid base64 are rejected by the provider. Read MD5 for the computing method.

`content_type` — A standard MIME type describing the format of the object data, e.g. application/octet-stream. All Valid MIME Types are valid for this input.

`expires` — Specifies expire date for the the request/response. Read RFC2616 Expires for further details.

`kms_key_id` — Specifies the primary key managed by KMS. This parameter is valid when the value of `server_side_encryption` is set to KMS.

`object_worm_mode` — The retention mode of the object worm policy. Valid value: `COMPLIANCE`. Must be set together with `object_worm_retain_until_date`. The bucket must have object worm enabled. Note: The parameter is immutable after resource creation. Updating `object_worm_retain_until_date` calls `PutObjectRetention` and does not re-upload the object.

`object_worm_retain_until_date` — The UTC time at which the object retention expires, in ISO8601 format with millisecond precision (for example `2026-09-30T00:00:00.000Z`). Must be set together with `object_worm_mode`.

Either `source` or `content` must be provided to specify the bucket content. These two arguments are mutually-exclusive.

`server_side_encryption` — Specifies server-side encryption of the object in OSS. Valid values are `AES256`, `KMS`. Default value is `AES256`.

`source` — The path to the source file being uploaded to the bucket.

**`BucketObject`**

Provides a resource to put a object(content or file) to a oss bucket.

## Load balancer

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/slb/load_balancer.py`

**`LoadBalancerArgs`**

`address` — Specify the IP address of the private network for the SLB instance, which must be in the destination CIDR block of the correspond ing switch.

`address_ip_version` — The IP version of the SLB instance to be created, which can be set to ipv4 or ipv6. Default to "ipv4". Now, only internet instance support ipv6 address.

`address_type` — The network type of the SLB instance. Valid values: ["internet", "intranet"]. If load balancer launched in VPC, this value must be "intranet". - internet: After an Internet SLB instance is created, the system allocates a public IP address so that the instance can forward requests from the Internet. - intranet: After an intranet SLB instance is created, the system allocates an intranet IP address so that the instance can only forward intranet requests.

`bandwidth` — Valid value is between 1 and 1000, If argument "internet_charge_type" is "paybytraffic", then this value will be ignore.

`delete_protection` — Whether enable the deletion protection or not. on: Enable deletion protection. off: Disable deletion protection. Default to off. Only postpaid instance support this function.

`instance_charge_type` — The billing method of the load balancer. Valid values are "PrePaid" and "PostPaid". Default to "PostPaid".

`internet_charge_type` — Valid values are `PayByBandwidth`, `PayByTraffic`. If this value is "PayByBandwidth", then argument "internet" must be "true". Default is "PayByTraffic". If load balancer launched in VPC, this value must be "PayByTraffic". Before version 1.10.1, the valid values are "paybybandwidth" and "paybytraffic".

`load_balancer_name` — The name of the SLB. This name must be unique within your AliCloud account, can have a maximum of 80 characters, must contain only alphanumeric characters or hyphens, such as "-","/",".","_", and must not begin or end with a hyphen. If not specified, Terraform will autogenerate a name beginning with `tf-lb`.

`load_balancer_spec` — The specification of the Server Load Balancer instance. Default to empty string indicating it is "Shared-Performance" instance. Launching "Performance-guaranteed" instance, it must be specified. Valid values: `slb.s1.small`, `slb.s2.small`, `slb.s2.medium`.

`master_zone_id` — The primary zone ID of the SLB instance. If not specified, the system will be randomly assigned. You can query the primary and standby zones in a region by calling the DescribeZone API.

`modification_protection_reason` — The reason of modification protection. It's effective when `modification_protection_status` is `ConsoleProtection`.

`modification_protection_status` — The status of modification protection. Valid values: `ConsoleProtection` and `NonProtection`. Default value: `NonProtection`.

`name` — Field `name` has been deprecated from provider version 1.123.1 New field `load_balancer_name` instead.

`payment_type` — The billing method of the load balancer. Valid values are `PayAsYouGo` and `Subscription`. Default to `PayAsYouGo`.

`period` — The duration that you will buy the resource, in month. It is valid when `instance_charge_type` is `PrePaid`. Valid values: [1-9, 12, 24, 36]. &gt; NOTE: The attribute `period` is only used to create Subscription instance or modify the PayAsYouGo instance to Subscription. Once effect, it will not be modified that means running `pulumi up` will not effect the resource.

`resource_group_id` — The Id of resource group which the SLB belongs.

`slave_zone_id` — The standby zone ID of the SLB instance. If not specified, the system will be randomly assigned. You can query the primary and standby zones in a region by calling the DescribeZone API.

`specification` — The specification of the Server Load Balancer instance. Default to empty string indicating it is "Shared-Performance" instance. Launching "Performance-guaranteed" instance, it is must be specified and it valid values are: "slb.s1.small", "slb.s2.small", "slb.s2.medium", "slb.s3.small", "slb.s3.medium", "slb.s3.large" and "slb.s4.large".

`status` — The status of slb load balancer. Valid values: `active` and `inactice`. The system default value is `active`.

A "Shared-Performance" instance can be changed to "Performance-guaranteed", but the change is irreversible.

To change a "Shared-Performance" instance to a "Performance-guaranteed" instance, the SLB will have a short probability of business interruption (10 seconds-30 seconds). Advise to change it during the business downturn, or migrate business to other SLB Instances by using GSLB before changing.

Currently, the alibaba cloud international account does not support creating a PrePaid SLB instance.

`tags` — A mapping of tags to assign to the resource. The `tags` can have a maximum of 10 tag for every load balancer instance.

`vswitch_id` — The vSwitch ID to launch in. If `address_type` is internet, it will be ignore.

**`LoadBalancer`**

DEPRECATED: This resource has been renamed to slb.ApplicationLoadBalancer from version 1.123.1.

Provides an Application Load Balancer resource.

At present, to avoid some unnecessary regulation confusion, SLB can not support alicloud international account to create "paybybandwidth" instance.

The supported specifications vary by region. Currently not all regions support guaranteed-performance instances.

Load balancer can be imported using the id, e.g.

## Instance

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/rds/instance.py`

**`InstanceArgs`**

`engine` — Database type. Value options: MySQL, SQLServer, PostgreSQL, MariaDB.

When the 'engine_version' changes, it can be used as the target database version for the large version upgrade of RDS for MySQL instance.

`Note` — There is extra 5 GB storage for SQL Server Instance, and it is not in specified `instance_storage`.

`instance_type` — DB Instance type. For details, see Instance type table. - To create a serverless instance, please pass the following values: - MySQL basic: mysql.n2.serverless.1c - MySQL high availability: mysql.n2.serverless.2c - SQLServer high availability: mssql.mem2.serverless.s2 - PostgreSQL basic: pg.n2.serverless.1c

When `storage_auto_scale="Enable"`, do not perform `instance_storage` check. when `storage_auto_scale="Disable"`, if the instance itself `instance_storage`has changed. You need to manually revise the `instance_storage` in the template value. When `payment_type="Serverless"` and when modifying, do not perform `instance_storage` check. Otherwise, check.

`acl` — The method that is used to verify the identities of clients. This parameter is supported only when the instance runs PostgreSQL with standard or enhanced SSDs. In addition, this parameter is available only when the public key of the CA that issues client certificates is enabled. Valid values: - cert - perfer - verify-ca - verify-full (supported only when the instance runs PostgreSQL 12 or later)

`auto_renew` — Whether to renewal a DB instance automatically or not. It is valid when instance_charge_type is `PrePaid`. Default to `false`.

`auto_renew_period` — Auto-renewal period of an instance, in the unit of the month. It is valid when instance_charge_type is `PrePaid`. Valid value:[112], Default to 1.

`auto_upgrade_minor_version` — The upgrade method to use. Valid values: - Auto: Instances are automatically upgraded to a higher minor version. - Manual: Instances are forcibly upgraded to a higher minor version when the current version is unpublished.

`babelfish_configs` — The configuration of an ApsaraDB RDS for PostgreSQL instance for which Babelfish is enabled. See `babelfish_config` below.

This parameter takes effect only when you create an ApsaraDB RDS for PostgreSQL instance.

`babelfish_port` — The TDS port of the instance for which Babelfish is enabled.

This parameter applies only to ApsaraDB RDS for PostgreSQL instances.

`bursting_enabled` — Specifies whether to enable the I/O burst feature of general ESSDs. Valid values: - true - false

`ca_type` — The type of the server certificate. This parameter is supported only when the instance runs PostgreSQL or MySQL with standard or enhanced SSDs. If you set the SSLEnabled parameter to 1, the default value of this parameter is aliyun. NOTE: From version 1.231.0, `ca_type` start support `MySQL` engine. Value range: - aliyun: a cloud certificate - custom: a custom certificate

`category` — The RDS edition of the instance. If you want to create a serverless instance, you must use this value. Valid values: * Basic: Basic Edition. * HighAvailability: High-availability Edition. * AlwaysOn: Cluster Edition. * Finance: Enterprise Edition. * cluster: MySQL Cluster Edition. (Available since v1.202.0) * serverless_basic: RDS Serverless Basic Edition. This edition is available only for instances that run MySQL and PostgreSQL. (Available since v1.200.0) * serverless_standard: RDS Serverless Basic Edition. This edition is available only for instances that run MySQL and PostgreSQL. (Available since v1.204.0) * serverless_ha: RDS Serverless High-availability Edition for SQL Server. (Available since v1.204.0)

`client_ca_cert` — The public key of the CA that issues client certificates. This parameter is supported only when the instance runs PostgreSQL with standard or enhanced SSDs. If you set the ClientCAEbabled parameter to 1, you must also specify this parameter.

`client_ca_enabled` — Specifies whether to enable the public key of the CA that issues client certificates. This parameter is supported only when the instance runs PostgreSQL with standard or enhanced SSDs. Valid values: - 1: enables the public key - 0: disables the public key

`client_cert_revocation_list` — The CRL that contains revoked client certificates. This parameter is supported only when the instance runs PostgreSQL with standard or enhanced SSDs. If you set the ClientCrlEnabled parameter to 1, you must also specify this parameter.

`client_crl_enabled` — Specifies whether to enable a certificate revocation list (CRL) that contains revoked client certificates. This parameter is supported only when the instance runs PostgreSQL with standard or enhanced SSDs. In addition, this parameter is available only when the public key of the CA that issues client certificates is enabled. Valid values: - 1: enables the CRL - 0: disables the CRL

`cold_data_enabled` — High performance cloud disk data archiving function switch.Example value: - true: Enable high-performance cloud disk data archiving function. - false: Disable high-performance cloud disk data archiving function.

`collation` — The character set collation of the instance. By default, the system does not modify the character set collation of the instance. Valid values: - `Chinese_PRC_CI_AS` - `Chinese_PRC_CS_AS` - `Chinese_PRC_BIN` - `Latin1_General_CI_AS` - `Latin1_General_CS_AS` - `SQL_Latin1_General_CP1_CI_AS` - `SQL_Latin1_General_CP1_CS_AS` - `Japanese_CI_AS` - `Japanese_CS_AS` - `Chinese_Taiwan_Stroke_CI_AS` - `Chinese_Taiwan_Stroke_CS_AS`

The default character set collation of the instance is Chinese_PRC_CI_AS. You must specify one of the Collation and Timezone parameters.

`collect_stat_mode` — Specify the point in time at which the system collects the statistics of the instance. - Before: The system collects the statistics of the instance before the switchover to ensure service stability. If the instance contains a large amount of data, the upgrade may require a long period of time. - After: The system collects the statistics of the instance after the switchover to accelerate the upgrade. After the upgrade, if you access tables for which no statistics are generated, the query plans may be inaccurate, and your database service may be unavailable during peak hours.

This parameter is required when performing a major version upgrade (`engine_version` changes), because RDS for PostgreSQL only supports local upgrade. The value Before specifies that the system collects the statistics of the instance before the instance starts to process read and write requests, and the value After specifies that the system collects the statistics of the instance after the instance starts to process read and write requests.

`db_instance_ip_array_attribute` — The attribute of the IP address whitelist. By default, this parameter is empty.

The IP address whitelists that have the hidden attribute are not displayed in the ApsaraDB RDS console. These IP address whitelists are used to access Alibaba Cloud services, such as Data Transmission Service (DTS).

`db_instance_ip_array_name` — The name of the IP address whitelist. Default value: Default.

A maximum of 200 IP address whitelists can be configured for each instance.

`db_instance_storage_type` — The storage type of the instance. Serverless instance, only `cloud_essd` can be selected. Valid values: - local_ssd: specifies to use local SSDs. This value is recommended. - cloud_ssd: specifies to use standard SSDs. - cloud_essd: specifies to use enhanced SSDs (ESSDs). - cloud_essd2: specifies to use enhanced SSDs (ESSDs). - cloud_essd3: specifies to use enhanced SSDs (ESSDs). - general_essd: general essd.

`db_is_ignore_case` — Specifies whether table names on the instance are case-sensitive. Valid values: `true`, `false`.

`db_param_group_id` — Parameter template ID. Only MySQL and PostgreSQL support this parameter. If this parameter is not specified, the default parameter template is used. You can also customize a parameter template and use it here.

`db_time_zone` — The time zone of the instance. This parameter takes effect only when you set the `Engine` parameter to MySQL or PostgreSQL. - If you set the `Engine` parameter to MySQL. - This time zone of the instance is in UTC. Valid values: -12:59 to +13:00. - You can specify this parameter when the instance is equipped with local SSDs. For example, you can specify the time zone to Asia/Hong_Kong. For more information about time zones, see Time zones. - If you set the `Engine` parameter to PostgreSQL. - This time zone of the instance is not in UTC. For more information about time zones, see Time zones. - You can specify this parameter only when the instance is equipped with standard SSDs or ESSDs.

You can specify the time zone when you create a primary instance. You cannot specify the time zone when you create a read-only instance. Read-only instances inherit the time zone of their primary instance. If you do not specify this parameter, the system assigns the default time zone of the region where the instance resides.

`deletion_protection` — The switch of delete protection. Valid values: - true: delete protect. - false: no delete protect.

`deletion_protection` is valid only when attribute `instance_charge_type` is set to `Postpaid` or `Serverless`, supported engine type: `MySQL`, `PostgreSQL`, `MariaDB`, `MSSQL`.

`direction` — The instance configuration type. Valid values: ["Up", "Down", "TempUpgrade", "Serverless"]

`effective_time` — The method to update the engine version and change. Default value: Immediate. Valid values: - Immediate: The change immediately takes effect. - MaintainTime: The change takes effect during the specified maintenance window.

`encryption_key` — The key id of the KMS. Used for encrypting a disk if not null. Only for PostgreSQL, MySQL and SQLServer. When the instance is PostgreSQL, this parameter can be used to enable, modify, and disable cloud disk encryption.Value range: - ServiceKey: Enable disk encryption using the service-managed key (Default Service CMK) automatically generated by Alibaba Cloud RDS. - : Use a custom key to enable cloud disk encryption or change the current key. For example: 494c98ce-f2b5-48ab-96ab-36c986b6. - disabled: Turn off cloud disk encryption. &gt; NOTE: This parameter is available when the instance runs MySQL.

`force` — Specifies whether to enable forcible switching. Valid values: - Yes - No

`force_delete` — Used to forcibly delete a `PrePaid` (Subscription) RDS instance. When set to `true`, the instance is converted to `PostPaid` before deletion, which settles the remaining subscription period. Default to `false`. It only takes effect when `instance_charge_type` is `Prepaid`.

`force_encryption` — Specifies whether to enable the forceful SSL encryption feature. This parameter is supported only for ApsaraDB RDS for MySQL and SQL Server instances. Valid values: - 1: enables the feature. - 0: disables the feature.

`force_restart` — Set it to true to make some parameter efficient when modifying them. Default to false.

`fresh_white_list_readins` — The read-only instances to which you want to synchronize the IP address whitelist. * If the instance is attached with a read-only instance, you can use this parameter to synchronize the IP address whitelist to the read-only instance. If the instance is attached with multiple read-only instances, the read-only instances must be separated by commas (,). * If the instance is not attached with a read-only instance, this parameter is empty.

`ha_config` — The primary/secondary switchover mode of the instance. Default value: Auto. Valid values: - Auto: The system automatically switches over services from the primary to secondary instances in the event of a fault. - Manual: You must manually switch over services from the primary to secondary instances in the event of a fault.

`instance_charge_type` — Valid values are `Prepaid`, `Postpaid`, `Serverless`, Default to `Postpaid`. Currently, the resource only supports PostPaid to PrePaid.

`instance_name` — The name of DB instance. It a string of 2 to 256 characters.

`maintain_time` — Maintainable time period format of the instance: HH:MMZ-HH:MMZ (UTC time)

`manual_ha_time` — The time after when you want to enable automatic primary/secondary switchover. At most, you can set this parameter to 23:59:59 seven days later. Specify the time in the ISO 8601 standard in the yyyy-MM-ddTHH:mm:ssZ format. The time must be in UTC.

This parameter only takes effect when the HAConfig parameter is set to Manual.

`modify_mode` — The method that is used to modify the IP address whitelist. Default value: Cover. Valid values: - Cover: Use the value of the SecurityIps parameter to overwrite the existing entries in the IP address whitelist. - Append: Add the IP addresses and CIDR blocks that are specified in the SecurityIps parameter to the IP address whitelist. - Delete: Delete IP addresses and CIDR blocks that are specified in the SecurityIps parameter from the IP address whitelist. You must retain at least one IP address or CIDR block.

`monitoring_period` — The monitoring frequency in seconds. Valid values are 5, 10, 60, 300. Defaults to 300.

`node_id` — The globally unique identifier (GUID) of the secondary instance. You can call the DescribeDBInstanceHAConfig operation to query the GUID of the secondary instance.

`optimized_writes` — Write optimization function switch. supported engine type: `MySQL`. Valid values: - optimized: Enable - none: Disable

`parameters` — Set of parameters needs to be set after DB instance was launched. Available parameters can refer to the latest docs View database parameter templates. See `parameters` below.

The system will use `520` or `532` connections from `max_connections` depending on your instance type.

`period` — The duration that you will buy DB instance (in month). It is valid when instance_charge_type is `PrePaid`. Valid values: [19], 12, 24, 36. &gt; NOTE: The attribute `period` is only used to create Subscription instance or modify the PayAsYouGo instance to Subscription. Once effect, it will not be modified that means running `pulumi up` will not effect the resource.

`pg_bouncer_enabled` — Modify the PgBouncer feature of the RDS PostgreSQL instance. Valid values: - true: enable. - false: disable.

`pg_hba_confs` — The configuration of AD domain. See `pg_hba_conf` below.

`port` — The private port of the database service. If you want to update public port, please use resource rds.Connection port.

`private_ip_address` — The private IP address of the instance. The private IP address must be within the Classless Inter-Domain Routing (CIDR) block of the vSwitch that is specified by the VSwitchId parameter.

`recovery_model` — Enable the Simple Recovery Model for an RDS SQL Server Instance.The Simple Recovery Model feature is only supported by the Basic Series of RDS SQL Server instances. Once this feature is enabled, it cannot be disabled.Valid values: - simple: Enable Simple Recovery. &gt; NOTE: If you set this parameter to Manual, you must specify the ManualHATime parameter.

`released_keep_policy` — The policy based on which ApsaraDB RDS retains archived backup files after the instance is released. Valid values: - None: No archived backup files are retained. - Lastest: Only the last archived backup file is retained. - All: All the archived backup files are retained.

This parameter is supported only when the instance runs the MySQL database engine.

`replication_acl` — The method that is used to verify the replication permission. This parameter is supported only when the instance runs PostgreSQL with standard or enhanced SSDs. In addition, this parameter is available only when the public key of the CA that issues client certificates is enabled. Valid values: - cert - perfer - verify-ca - verify-full (supported only when the instance runs PostgreSQL 12 or later)

`resource_group_id` — The ID of resource group which the DB instance belongs.

`role_arn` — The Alibaba Cloud Resource Name (ARN) of the RAM role.

`security_group_id` — It has been deprecated from 1.69.0 and use `security_group_ids` instead.

`security_ip_mode` — Valid values are `normal`, `safety`, Default to `normal`. support `safety` switch to high security access mode.

`security_ip_type` — The type of IP address in the IP address whitelist.

`security_ips` — List of IP addresses allowed to access all databases of an instance. The list contains up to 1,000 IP addresses, separated by commas. Supported formats include 0.0.0.0/0, 10.23.12.24 (IP), and 10.23.12.24/24 (Classless Inter-Domain Routing (CIDR) mode. /24 represents the length of the prefix in an IP address. The range of the prefix length is [1,32]).

`server_cert` — The content of the server certificate. This parameter is supported only when the instance runs PostgreSQL or MySQL with standard or enhanced SSDs. If you set the CAType parameter to custom, you must also specify this parameter. NOTE: From version 1.231.0, `server_cert` start support `MySQL` engine.

`server_key` — The private key of the server certificate. This parameter is supported only when the instance runs PostgreSQL or MySQL with standard or enhanced SSDs. If you set the CAType parameter to custom, you must also specify this parameter. NOTE: From version 1.231.0, `server_key` start support `MySQL` engine.

`serverless_configs` — The settings of the serverless instance. This parameter is required when you create a serverless instance. This parameter takes effect only when you create an ApsaraDB RDS for Serverless instance. See `serverless_config` below.

`sql_collector_config_value` — The sql collector keep time of the instance. Valid values are `30`, `180`, `365`, `1095`, `1825`, Default to `30`. &gt; NOTE: This parameter takes effect when sql_collector_status is set to Enabled and does not take effect when sql_collector_status is set to Disabled.

`sql_collector_status` — The sql collector status of the instance. Valid values are `Enabled`, `Disabled`, Default to `Disabled`.

`ssl_action` — Actions performed on SSL functions. Valid values: `Open`: turn on SSL encryption; `Close`: turn off SSL encryption; `Update`: update SSL certificate. See more engine and engineVersion limitation.

The attribute `ssl_action` will be ignored when setting `instance_charge_type = "Serverless"` for SQLServer, PostgreSQL or MariaDB.

`ssl_certificate` — The custom certificate. - Public endpoint: oss-.aliyuncs.com::. - Internal endpoint: oss--internal.aliyuncs.com::.

`ssl_connection_string` — The internal or public endpoint for which the server certificate needs to be created or updated.

`ssl_password` — The password of the certificate.

`storage_auto_scale` — Automatic storage space expansion switch. Valid values: - Enable - Disable

This parameter only takes effect when the StorageAutoScale parameter is set to Enable.

`storage_threshold` — The threshold in percentage based on which an automatic storage expansion is triggered. If the available storage reaches the threshold, ApsaraDB RDS increases the storage capacity of the instance. Valid values: [10, 20, 30, 40, 50].

This parameter only takes effect when the StorageAutoScale parameter is set to Enable. The value must be greater than or equal to the total size of the current storage space of the instance.

`storage_upper_bound` — The upper limit of the total storage space for automatic expansion of the storage space, that is, automatic expansion will not cause the total storage space of the instance to exceed this value. Unit: GB. The value must be ≥0.

Because of data backup and migration, change DB instance type and storage would cost 1520 minutes. Please make full preparation before changing them.

`switch_time` — The specific point in time when you want to perform the update. Specify the time in the ISO 8601 standard in the yyyy-MM-ddTHH:mm:ssZ format. It is valid only when `target_minor_version` is changed. The time must be in UTC.

This parameter takes effect only when you set the UpgradeTime parameter to SpecifyTime.

tags · A mapping of tags to assign to the resource. - Key: It can be up to 64 characters in length. It cannot begin with aliyun, acs:, aliyun, or  It cannot be a null string. - Value: It can be up to 128 characters in length. It cannot begin with aliyun, acs:,  or  It can be a null string.

From 1.63.0, the tag key and value are case sensitive. Before that, they are not case sensitive.

`target_minor_version` — The minor engine version to which you want to update the instance. If you do not specify this parameter, the instance is updated to the latest minor engine version. You must specify the minor engine version in one of the following formats: - PostgreSQL: rds_postgres_00_. Example: rds_postgres_1200_20200830. - MySQL: _. Examples: rds_20200229, xcluster_20200229, and xcluster80_20200229. The following RDS editions are supported: - rds: The instance runs RDS Basic or High-availability Edition. - xcluster: The instance runs MySQL 5.7 on RDS Enterprise Edition. - xcluster80: The instance runs MySQL 8.0 on RDS Enterprise Edition. - SQLServer:. Example: 15.0.4073.23.

For more information about minor engine versions, see Release notes of minor AliPG versions, Release notes of minor AliSQL versions, and Release notes of minor engine versions of ApsaraDB RDS for SQL Server.

`tcp_connection_type` — The availability check method of the instance. Valid values: - SHORT: Alibaba Cloud uses short-lived connections to check the availability of the instance. - LONG: Alibaba Cloud uses persistent connections to check the availability of the instance.

`tde_certificate` — The file that contains the certificate..

`tde_db_name` — The name of the database for which you want to enable TDE. You can specify up to 50 database names in a single request. If you specify multiple database names, separate the database names with commas (,).

This parameter is available and must be specified only when the instance runs SQL Server 2019 SE or an Enterprise Edition of SQL Server.

`tde_encryption_key` — The ID of the custom key.

`tde_password` — The password of the certificate.

`tde_private_key` — The file that contains the private key of the certificate..

`tde_status` — The TDE(Transparent Data Encryption) status. After TDE is turned on, it cannot be turned off. See more engine and engineVersion limitation.

When creating an instance and enabling disk encryption, the value of encryption_key can only be a Key ID; it cannot be a ServiceKey. After the instance is created, you can manage the disk encryption using: ServiceKey, Key ID, or disabled.

`template_id_lists` — Whitelist Template ID List.

`time_zone` — The time zone of the instance. By default, the system does not modify the time zone.

## Kubernetes

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/cs/kubernetes.py`

**`KubernetesArgs`**

`master_instance_types` — The instance type of master node. Specify one type for single AZ Cluster, three types for MultiAZ Cluster.

`master_vswitch_ids` — The vswitches used by master, you can specific 3 or 5 vswitches because of the amount of masters. Detailed below.

`addons` — The addon you want to install in cluster. See `addons` below. Only works for Create Operation, use resource cs_kubernetes_addon to manage addons if cluster is created.

`client_cert` — From version 1.248.0, new DataSource `cs_get_cluster_credential` is recommended to manage cluster's kubeconfig, you can also save the certificate_authority.client_cert attribute content of new DataSource `cs_get_cluster_credential` to an appropriate path(like /.kube/client-cert.pem) for replace it.

`client_key` — From version 1.248.0, new DataSource `cs_get_cluster_credential` is recommended to manage cluster's kubeconfig, you can also save the certificate_authority.client_key attribute content of new DataSource `cs_get_cluster_credential` to an appropriate path(like /.kube/client-key.pem) for replace it.

`cluster_ca_cert` — From version 1.248.0, new DataSource `cs_get_cluster_credential` is recommended to manage cluster's kubeconfig, you can also save the certificate_authority.cluster_cert attribute content of new DataSource `cs_get_cluster_credential` to an appropriate path(like /.kube/cluster-ca-cert.pem) for replace it.

`cluster_domain` — Cluster local domain name, Default to `cluster.local`. A domain name consists of one or more sections separated by a decimal point (.), each of which is up to 63 characters long, and can be lowercase, numerals, and underscores (-), and must be lowercase or numerals at the beginning and end.

`custom_san` — Customize the certificate SAN, multiple IP or domain names are separated by English commas (,).

`delete_options` — Delete options, only work for deleting resource. Make sure you have run `pulumi up` to make the configuration applied. See `delete_options` below.

`deletion_protection` — Whether to enable cluster deletion protection.

`enable_ssh` — Enable login to the node through SSH. Default to `false`.

`image_id` — Custom Image support. Must be based on AliyunLinux or AliyunLinux3.

`install_cloud_monitor` — Install cloud monitor agent on ECS. Default to `true`.

`is_enterprise_security_group` — Enable to create advanced security group. default: false. See Advanced security group. Only works for Create Operation.

`key_name` — The keypair of ssh login cluster node, you have to create it first. You have to specify one of `password` `key_name` `kms_encrypted_password` fields.

`kms_encrypted_password` — An KMS encrypts password used to a cs kubernetes. You have to specify one of `password` `key_name` `kms_encrypted_password` fields.

`kms_encryption_context` — An KMS encryption context used to decrypt `kms_encrypted_password` before creating or updating a cs kubernetes with `kms_encrypted_password`. See Encryption Context. It is valid when `kms_encrypted_password` is set.

`load_balancer_spec` — The cluster api server load balancer instance specification. For more information on how to select a LB instance specification, see SLB instance overview. Only works for Create Operation. The spec will not take effect because the charge of the load balancer has been changed to PayByCLCU.

`master_auto_renew` — Enable master payment auto-renew, defaults to false.

`master_auto_renew_period` — Master payment auto-renew period, it can be one of {1, 2, 3, 6, 12}.

`master_disk_category` — The system disk category of master node. Its valid value are `cloud_ssd`, `cloud_essd` and `cloud_efficiency`. Default to `cloud_efficiency`.

`master_disk_performance_level` — Master node system disk performance level. When `master_disk_category` values `cloud_essd`, the optional values are `PL0`, `PL1`, `PL2` or `PL3`, but the specific performance level is related to the disk capacity.

`master_disk_size` — The system disk size of master node. Its valid value range [20500] in GB. Default to 20.

`master_disk_snapshot_policy_id` — Master node system disk auto snapshot policy.

`master_instance_charge_type` — Master payment type. or `PostPaid` or `PrePaid`, defaults to `PostPaid`. If value is `PrePaid`, the files `master_period`, `master_period_unit`, `master_auto_renew` and `master_auto_renew_period` are required.

`master_period` — Master payment period.Its valid value is one of {1, 2, 3, 6, 12, 24, 36, 48, 60}.

`master_period_unit` — Master payment period unit, the valid value is `Month`.

`name` — The kubernetes cluster's name. It is unique in one Alicloud account.

`name_prefix` — The kubernetes cluster name's prefix. It is conflict with `name`. If it is specified, terraform will using it to build the only cluster name. Default to "Terraform-Creation".

`new_nat_gateway` — Whether to create a new nat gateway while creating kubernetes cluster. Default to true. Then openapi in Alibaba Cloud are not all on intranet, So turn this option on is a good choice. Your cluster nodes and applications will have public network access. If there is a NAT gateway in the selected VPC, ACK will use this gateway by default; if there is no NAT gateway in the selected VPC, ACK will create a new NAT gateway for you and automatically configure SNAT rules. Only works for Create Operation.

`node_cidr_mask` — The node cidr block to specific how many pods can run on single node. 24-28 is allowed. 24 means 2^(32-24)-1=255 and the node can run at most 255 pods. default: 24

`node_name_mode` — Each node name consists of a prefix, an IP substring, and a suffix, the input format is `customized,,IPSubStringLen,`. For example "customized,aliyun.com-,5,-test", if the node IP address is 192.168.59.176, the prefix is aliyun.com-, IP substring length is 5, and the suffix is -test, the node name will be aliyun.com-59176-test.

`os_type` — The operating system of the nodes that run pods, its valid value is either `Linux` or `Windows`. Default to `Linux`.

`password` — The password of ssh login cluster node. You have to specify one of `password` `key_name` `kms_encrypted_password` fields.

`platform` — The architecture of the nodes that run pods, its valid value `AliyunLinux`, `AliyunLinux3`. Default to `AliyunLinux3`.

`pod_cidr` — [Flannel Specific] The CIDR block for the pod network when using Flannel.

`pod_vswitch_ids` — [Terway Specific] The vswitches for the pod network when using Terway. It is recommended that `pod_vswitch_ids` is not belong to `worker_vswitch_ids` and `master_vswitch_ids` but must be in same availability zones. Only works for Create Operation.

`proxy_mode` — kube-proxy proxy mode. Default: `ipvs`. Options: `iptables`, `ipvs`, `nftables`.

`resource_group_id` — The ID of the resource group,by default these cloud resources are automatically assigned to the default resource group.

`retain_resources` — Resources that are automatically created during cluster creation, including NAT gateways, SNAT rules, SLB instances, and RAM Role, will be deleted. Resources that are manually created after you create the cluster, such as SLB instances for Services, will also be deleted. If you need to retain resources, please configure with `retain_resources`. There are several aspects to pay attention to when using `retain_resources` to retain resources. After configuring `retain_resources` into the terraform configuration manifest file, you first need to run `pulumi up`.Then execute `terraform destroy`.

`runtimes` — A list of runtime containers. If you select another container runtime, see How do I select between Docker and Sandboxed-Container. See `runtime` below.

`security_group_id` — The ID of the security group to which the ECS instances in the cluster belong. If it is not specified, a new Security group will be built.

service_account_issuer · The issuer of the Service Account token for Service Account Token Volume Projection, corresponds to the iss field in the token payload. Set this to " to enable the Token Volume Projection feature (requires specifying api_audiences as well). From cluster version 1.22+, Service Account Token Volume Projection will be enabled by default.

`service_cidr` — The CIDR block for the service network. It cannot be duplicated with the VPC CIDR and CIDR used by Kubernetes cluster in VPC, cannot be modified after creation.

`skip_set_certificate_authority` — Configure whether to save certificate authority data for your cluster to attribute `certificate_authority`.For cluster security, recommended configuration as `true`. Will be removed with attribute certificate_authority removed.

`slb_internet_enabled` — Whether to create internet load balancer for API Server. Default to true. Only works for Create Operation.

If you want to use `Terway` as CNI network plugin, You need to specify the `pod_vswitch_ids` field and addons with `terway-eniip`. If you want to use `Flannel` as CNI network plugin, You need to specify the `pod_cidr` field and addons with `flannel`.

`tags` — Default nil, A map of tags assigned to the kubernetes cluster and work nodes.

`timezone` — When you create a cluster, set the time zones for the Master and Worker nodes. You can only change the managed node time zone if you create a cluster. Once the cluster is created, you can only change the time zone of the Worker node.

`user_ca` — The path of customized CA cert, you can use this CA to sign client certs to connect your cluster.

`version` — Desired Kubernetes version. If you do not specify a value, the latest available version at resource creation is used and no upgrades will occur except you set a higher version number. The value must be configured and increased to upgrade the version when desired. Downgrades are not supported by ACK.

**`Kubernetes`**

DEPRECATION NOTICE: This resource has been deprecated since v1.276.0 and will be removed in a future release.

This resource will help you to manage a Kubernetes Cluster in Alibaba Cloud Kubernetes Service, see What is kubernetes.

From August 21, 2024, Container Service for Kubernetes (ACK) discontinues the creation of ACK dedicated clusters, see Product announcement for more details.

Kubernetes cluster only supports VPC network and it can access internet while creating kubernetes cluster. A Nat Gateway and configuring a SNAT for it can ensure one VPC network access internet. If there is no nat gateway in the VPC, you can set `new_nat_gateway` to "true" to create one automatically.

Each kubernetes cluster contains 3 master nodes and those number cannot be changed at now.

Creating kubernetes cluster need to install several packages and it will cost about 15 minutes. Please be patient.

From version 1.9.4, the provider supports to download kube config, client certificate, client key and cluster ca certificate after creating cluster successfully, and you can put them into the specified location, like '/.kube/config'.

From version 1.16.0, the provider supports Multiple Availability Zones Kubernetes Cluster. To create a cluster of this kind, you must specify 3 or 5 items in `master_vswitch_ids` and `master_instance_types`.

From version 1.20.0, the provider supports disabling internet load balancer for API Server by setting `false` to `slb_internet_enabled`.

If you want to manage Kubernetes, you can use Kubernetes Provider.

You need to activate several other products and confirm Authorization Policy used by Container Service before using this resource. Please refer to the `Authorization management` and `Cluster management` sections in the Document Center.

From version 1.75.0, Some parameters have been removed from resource,You can check them below and re-import the cluster if necessary.

From version 1.177.0+, `exclude_autoscaler_nodes`,`worker_number`,`worker_vswitch_ids`,`worker_instance_types`,`worker_instance_charge_type`,`worker_period`,`worker_period_unit`,`worker_auto_renew`,`worker_auto_renew_period`,`worker_disk_category`,`worker_disk_size`,`worker_data_disks`,`node_port_range`,`cpu_policy`,`user_data`,`taints`,`worker_disk_performance_level`,`worker_disk_snapshot_policy_id` are deprecated. We Suggest you using resource `cs.NodePool` to manage your cluster worker nodes.

From version 1.212.0, `exclude_autoscaler_nodes`,`worker_number`,`worker_vswitch_ids`,`worker_instance_types`,`worker_instance_charge_type`,`worker_period`,`worker_period_unit`,`worker_auto_renew`,`worker_auto_renew_period`,`worker_disk_category`,`worker_disk_size`,`worker_data_disks`,`node_port_range`,`cpu_policy`,`user_data`,`taints`,`worker_disk_performance_level`,`worker_disk_snapshot_policy_id`,`kube_config`,`availability_zone` are removed. Please use resource `cs.NodePool` to manage your cluster worker nodes.

Kubernetes cluster can be imported using the id, e.g. Then complete the main.tf accords to the result of `pulumi preview`.

## Instance · Pulumi alicloud

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/ecs/instance.py`

**`InstanceArgs`**

`allocate_public_ip` — Field `allocate_public_ip` has been deprecated from provider version 1.7.0. Setting `internet_max_bandwidth_out` larger than 0 will allocate public ip for instance.

`auto_release_time` — The automatic release time of the `PostPaid` instance. The time follows the ISO 8601 standard and is in UTC time. Format: yyyy-MM-ddTHH:mm:ssZ. It must be at least half an hour later than the current time and less than 3 years since the current time. Setting it to null can cancel automatic release feature, and the ECS instance will not be released automatically.

`auto_renew_period` — Auto renewal period of an instance, in the unit of month. It is valid when `instance_charge_type` is `PrePaid`. Default to 1. Valid value: - [1, 2, 3, 6, 12] when `period_unit` in "Month" - [1, 2, 3] when `period_unit` in "Week"

`availability_zone` — The Zone to start the instance in. It is ignored and will be computed when set `vswitch_id`.

`cpu_options` — The options of cpu. See `cpu_options` below.

`credit_specification` — Performance mode of the t5 burstable instance. Valid values: 'Standard', 'Unlimited'. &gt; NOTE: `credit_specification` is only supported by burstable instance families (e.g. `t5`, `t6`). For an existing or imported instance whose instance type does not support credit specification, this field is empty in the state and configuring it does not take effect; no change will be applied, which avoids the `Credit.NotFound` error from the API.

`data_disks` — The list of data disks created with instance. Note: The parameter is immutable after resource creation. This resource only configures these disks during instance creation; it does not update or refresh the inline disk settings. See `data_disks` below.

`dedicated_host_id` — The ID of the dedicated host on which to create the instance. If you set the DedicatedHostId parameter, the `spot_strategy` and `spot_price_limit` parameters cannot be set. This is because preemptible instances cannot be created on dedicated hosts.

`deletion_protection` — Whether enable the deletion protection or not. It does not work when the instance is spot. Default value: `false`.

`deployment_set_id` — The ID of the deployment set to which to deploy the instance. NOTE: From version 1.176.0, instance's deploymentSetId can be removed when 'deployment_set_id' = "".

`description` — Description of the instance, This description can have a string of 2 to 256 characters, It cannot begin with http:// or Default value is null.

`dry_run` — Specifies whether to send a dry-run request. Default to false. - true: Only a dry-run request is sent and no instance is created. The system checks whether the required parameters are set, and validates the request format, service permissions, and available ECS instances. If the validation fails, the corresponding error code is returned. If the validation succeeds, the `DryRunOperation` error code is returned. - false: A request is sent. If the validation succeeds, the instance is created.

`enable_high_density_mode` — Specifies whether to enable the high density mode for the instance. Valid values: `true`, `false`.

Modifying `enable_high_density_mode` requires the instance to be stopped.

`enable_jumbo_frame` — Specifies whether to enable the Jumbo Frames feature for the instance. Valid values: `true`, `false`.

`enable_network_encryption` — Specifies whether to enable network encryption for the instance. Valid values: `true`, `false`.

VPC traffic encryption is currently in private preview. To use this feature, submit a ticket to request access.

`force_delete` — If it is true, the `PrePaid` instance will be change to `PostPaid` and then deleted forcibly. However, because of changing instance charge type has CPU core count quota limitation, so strongly recommand that "Don't modify instance charge type frequentlly in one month".

`host_name` — Host name of the ECS, which is a string of at least two characters. “hostname” cannot start or end with “.” or “-“. In addition, two or more consecutive “.” or “-“ symbols are not allowed. On Windows, the host name can contain a maximum of 15 characters, which can be a combination of uppercase/lowercase letters, numerals, and “-“. The host name cannot contain dots (“.”) or contain only numeric characters. When it is changed, the instance will reboot to make the change take effect. On other OSs such as Linux, the host name can contain a maximum of 64 characters, which can be segments separated by dots (“.”), where each segment can contain uppercase/lowercase letters, numerals, or “_“. When it is changed, the instance will reboot to make the change take effect.

`hpc_cluster_id` — The ID of the Elastic High Performance Computing (E-HPC) cluster to which to assign the instance.

`http_endpoint` — Specifies whether to enable the access channel for instance metadata. Valid values: `enabled`, `disabled`. Default value: `enabled`.

`http_put_response_hop_limit` — NOTE:: This parameter is not available for use yet. The HTTP PUT response hop limit for accessing instance metadata. Valid values: 1 to 64. Default value: 1.

`http_tokens` — Specifies whether to forcefully use the security-enhanced mode (IMDSv2) to access instance metadata. Default value: optional. Valid values: - optional: does not forcefully use the security-enhanced mode (IMDSv2). - required: forcefully uses the security-enhanced mode (IMDSv2). After you set this parameter to required, you cannot access instance metadata in normal mode.

`image_options` — The options of images. Note: The parameter is immutable after resource creation. See `image_options` below.

`include_data_disks` — Whether to change instance disks charge type when changing instance charge type.

`instance_charge_type` — Valid values are `PrePaid`, `PostPaid`. NOTE: From version 1.243.0, the default value `PostPaid` will be removed. NOTE: Since 1.9.6, it can be changed each other between `PostPaid` and `PrePaid`. However, since some limitation about CPU core count in one month, there strongly recommends that `Don't change instance_charge_type frequentlly in one month`.

`instance_metadata_tags` — Specifies whether to expose the tags of the instance in the instance metadata. Valid values: `enabled`, `disabled`. Default value: `disabled`.

`instance_name` — The name of the ECS. This instance_name can have a string of 2 to 128 characters, must contain only alphanumeric characters or hyphens, such as "-",".","_", and must not begin with a hyphen, and must not begin with http:// or NOTE: From version 1.243.0, the default value `ECS-Instance` will be removed.

`instance_type` — The type of instance to start. When it is changed, the instance will reboot to make the change take effect. If you do not use `launch_template_id` or `launch_template_name` to specify a launch template, you must specify `instance_type`.

`internet_charge_type` — Internet charge type of the instance, Valid values are `PayByBandwidth`, `PayByTraffic`. At present, 'PrePaid' instance cannot change the value to "PayByBandwidth" from "PayByTraffic". NOTE: From version 1.243.0, the default value `PayByTraffic` will be removed.

`internet_max_bandwidth_in` — Maximum incoming bandwidth from the public network, measured in Mbps (Mega bit per second). Value range: [1, 200]. If this value is not specified, then automatically sets it to 200 Mbps.

`internet_max_bandwidth_out` — Maximum outgoing bandwidth to the public network, measured in Mbps (Mega bit per second). Value range: [0, 100]. NOTE: From version 1.243.0, the default value `0` will be removed.

`ipv6_address_count` — The number of IPv6 addresses to randomly generate for the primary ENI. Valid values: 1 to 10. NOTE: You cannot specify both the `ipv6_addresses` and `ipv6_address_count` parameters.

`ipv6_addresses` — A list of IPv6 address to be assigned to the primary ENI. Support up to 10. NOTE: From version 1.241.0, `ipv6_addresses` can be modified.

`is_outdated` — Whether to use outdated instance type. Note: The parameter is immutable after resource creation. It only controls the I/O optimization option sent when creating the instance.

`key_name` — The name of key pair that can login ECS instance successfully without password. If it is specified, the password would be invalid. NOTE: From version 1.268.0, `key_name` can be modified. If you want to use `key_name`, We recommend you to use the resource alicloud_ecs_key_pair_attachment. &gt; NOTE: When modifying `key_name`, if the instance status is `Running`, the ECS instance will be rebooted; If the instance status is `Stopped`, the ECS instance status will be changed to `Running`.

`kms_encrypted_password` — An KMS encrypts password used to an instance. If the `password` is filled in, this field will be ignored. When it is changed, the instance will reboot to make the change take effect.

`kms_encryption_context` — An KMS encryption context used to decrypt `kms_encrypted_password` before creating or updating an instance with `kms_encrypted_password`. See Encryption Context. It is valid when `kms_encrypted_password` is set. When it is changed, the instance will reboot to make the change take effect.

`launch_template_id` — The ID of the launch template. For more information, see DescribeLaunchTemplates.To use a launch template to create an instance, you must use the `launch_template_id` or `launch_template_name` parameter to specify the launch template.

`launch_template_name` — The name of the launch template.

`launch_template_version` — The version of the launch template. If you set `launch_template_id` or `launch_template_name` parameter but do not set the version number of the launch template, the default template version is used.

`maintenance_action` — The maintenance action. Valid values: `Stop`, `AutoRecover` and `AutoRedeploy`. * `Stop` : stops the instance. * `AutoRecover` : automatically recovers the instance. * `AutoRedeploy` : fails the instance over, which may cause damage to the data disks attached to the instance.

`maintenance_notify` — Specifies whether to send an event notification before instance shutdown. Valid values: `true`, `false`. Default value: `false`.

`maintenance_time` — The time of maintenance. See `maintenance_time` below.

`network_card_index` — The index of the network card for Primary ENI.

`network_interface_id` — The ID of the Primary ENI.

From version 1.284.0, `network_interface_id` can be set.

`network_interface_traffic_mode` — The communication mode of the Primary ENI. Default value: `Standard`. Valid values: - `Standard`: Uses the TCP communication mode. - `HighPerformance`: Uses the remote direct memory access (RDMA) communication mode with Elastic RDMA Interface (ERI) enabled.

`network_interfaces` — The list of network interfaces created with instance. Note: The parameter is immutable after resource creation. See `network_interfaces` below.

`operator_type` — The operation type. It is valid when `instance_charge_type` is `PrePaid`. Default value: `upgrade`. Valid values: `upgrade`, `downgrade`. NOTE: When the new instance type specified by the `instance_type` parameter has lower specifications than the current instance type, you must set `operator_type` to `downgrade`.

`password` — Password to an instance is a string of 8 to 30 characters. It must contain uppercase/lowercase letters and numerals, but cannot contain special symbols. When it is changed, the instance will reboot to make the change take effect.

`period` — The duration that you will buy the resource, in month. It is valid and required when `instance_charge_type` is `PrePaid`. Valid values: - [1-9, 12, 24, 36, 48, 60] when `period_unit` in "Month" - [1-3] when `period_unit` in "Week"

The attribute `period` is only used to create Subscription instance or modify the PayAsYouGo instance to Subscription. Once effect, it will not be modified that means running `pulumi up` will not effect the resource.

`period_unit` — The duration unit that you will buy the resource. It is valid when `instance_charge_type` is 'PrePaid'. Valid value: ["Week", "Month"]. Default to "Month".

`private_ip` — Instance private IP address can be specified when you creating new instance. It is valid when `vswitch_id` is specified. When it is changed, the instance will reboot to make the change take effect.

`private_pool_options_id` — The ID of the private pool.

`private_pool_options_match_criteria` — The type of the private pool. Default value: `None`. Valid values: - `Open`: Open private pool. - `Target`: Specified private pool. NOTE: If `private_pool_options_match_criteria` is set to `Target`, `private_pool_options_id` is required. - `None`: No private pool. The capacity in private pools is not used.

`queue_pair_number` — The number of queues supported by the ERI.

`renewal_status` — Whether to renew an ECS instance automatically or not. It is valid when `instance_charge_type` is `PrePaid`. Default to "Normal". Valid values: - `AutoRenewal`: Enable auto renewal. - `Normal`: Disable auto renewal. - `NotRenewal`: No renewal any longer. After you specify this value, Alibaba Cloud stop sending notification of instance expiry, and only gives a brief reminder on the third day before the instance expiry.

`resource_group_id` — The Id of resource group which the instance belongs.

`role_name` — The name of the Resource Access Management (RAM) role. NOTE: From version 1.250.0, If you want to use `role_name`, We recommend you to use the resource alicloud_ecs_ram_role_attachment. Field `role_name` has been deprecated from provider version 1.275.0. New resource ecs.RamRoleAttachment instead. From version 1.276.0, `role_name` can be modified.

System disk category `cloud` has been outdated and it only can be used none I/O Optimized ECS instances. Recommend `cloud_efficiency` and `cloud_ssd` disk.

From version 1.5.0, instance's charge type can be changed to `PrePaid` by specifying `period` and `period_unit`, but it is irreversible.

From version 1.5.0, instance's private IP address can be specified when creating VPC network instance.

From version 1.5.0, instance's vswitch and private IP can be changed in the same availability zone. When they are changed, the instance will reboot to make the change take effect.

From version 1.7.0, setting "internet_max_bandwidth_out" larger than 0 can allocate a public IP for an instance. Setting "internet_max_bandwidth_out" to 0 can release allocated public IP for VPC instance(For Classic instnace, its public IP cannot be release once it allocated, even thougth its bandwidth out is 0). However, at present, 'PrePaid' instance cannot narrow its max bandwidth out when its 'internet_charge_type' is "PayByBandwidth".

From version 1.7.0, instance's type can be changed. When it is changed, the instance will reboot to make the change take effect.

`secondary_private_ip_address_count` — The number of private IP addresses to be automatically assigned from within the CIDR block of the vswitch. NOTE: To assign secondary private IP addresses, you must specify `secondary_private_ips` or `secondary_private_ip_address_count` but not both.

`secondary_private_ips` — A list of Secondary private IP addresses which is selected from within the CIDR block of the vSwitch.

`security_enhancement_strategy` — The security enhancement strategy. - Active: Enable security enhancement strategy, it only works on system images. - Deactive: Disable security enhancement strategy, it works on all images.

The ECS API does not return `security_enhancement_strategy`, so the provider cannot read it back into the state. For an imported instance (or an instance created without this field), the state value is empty; in this case, configuring or changing `security_enhancement_strategy` is ignored and will not force the instance to be recreated.

`security_groups` — A list of security group ids to associate with.

If you do not use `launch_template_id` or `launch_template_name` to specify a launch template, you must specify `security_groups`.

`source_dest_check` — Specifies whether to enable the source and destination IP address check feature. We recommend that you enable the feature to improve network security. Valid values: `true`, `false`.

`spot_duration` — The retention time of the preemptive instance in hours. Valid values: `0`, `1`, `2`, `3`, `4`, `5`, `6`. Retention duration 26 is under invitation test, please submit a work order if you need to open. If the value is `0`, the mode is no protection period. Default value is `1`. Note: The parameter is immutable after resource creation. This resource sends it only when creating the instance.

`spot_interruption_behavior` — The interruption mode of the spot instance. Default value: `Terminate`. Valid values: - `Terminate`: The instance is released. - `Stop`: The instance is stopped in economical mode.

`spot_price_limit` — The hourly price threshold of a instance, and it takes effect only when parameter 'spot_strategy' is 'SpotWithPriceLimit'. Three decimals is allowed at most.

`spot_strategy` — The spot strategy of a Pay-As-You-Go instance, and it takes effect only when parameter `instance_charge_type` is 'PostPaid'. Value range: - NoSpot: A regular Pay-As-You-Go instance. - SpotWithPriceLimit: A price threshold for a spot instance - SpotAsPriceGo: A price that is based on the highest Pay-As-You-Go instance

Default to NoSpot. Note: Currently, the spot instance only supports domestic site account.

`status` — The instance status. Valid values: ["Running", "Stopped"]. You can control the instance start and stop through this parameter. Default to `Running`.

stopped_mode · The stop mode of the pay-as-you-go instance. Valid values: StopCharging,KeepCharging, Not-applicable. Default value: If the prerequisites required for enabling the economical mode are met, and you have enabled this mode in the ECS console, the default value is StopCharging. For more information, see "Enable the economical mode" in Economical mode. Otherwise, the default value is KeepCharging. Note: Not-applicable: Economical mode is not applicable to the instance. * KeepCharging: standard mode. Billing of the instance continues after the instance is stopped, and resources are retained for the instance. * StopCharging: economical mode. Billing of some resources of the instance stops after the instance is stopped. When the instance is stopped, its resources such as vCPUs, memory, and public IP address are released. You may be unable to restart the instance if some types of resources are out of stock in the current region.

`system_disk_auto_snapshot_policy_id` — The ID of the automatic snapshot policy applied to the system disk. NOTE: If you want to use `system_disk_auto_snapshot_policy_id`, We recommend you to use the resource alicloud_ecs_auto_snapshot_policy_attachment.

`system_disk_category` — Valid values are `ephemeral_ssd`, `cloud_efficiency`, `cloud_ssd`, `cloud_essd`, `cloud`, `cloud_auto`, `cloud_essd_entry`. only is used to some none I/O optimized instance. Valid values `cloud_auto` Available since v1.184.0.

`system_disk_encrypt_algorithm` — The algorithm to be used to encrypt the system disk. Valid values are `aes-256`, `sm4-128`. Default value is `aes-256`.

`system_disk_encrypted` — Specifies whether to encrypt the system disk. Valid values: `true`,`false`. Default value: `false`.

`system_disk_kms_key_id` — The ID of the Key Management Service (KMS) key to be used for the system disk.

`system_disk_provisioned_iops` — The provisioned read/write IOPS of the ESSD AutoPL disk to use as the system disk.

`system_disk_storage_cluster_id` — The ID of the dedicated block storage cluster. If you want to use disks in a dedicated block storage cluster as system disks when you create instances, you must specify this parameter.

`tags` — A mapping of tags to assign to the resource. - Key: It can be up to `128` characters in length. It cannot begin with "aliyun", "acs:", " or " It cannot be a null string. - Value: It can be up to `128` characters in length. It cannot begin with "aliyun", "acs:", " or " It can be a null string.

`user_data` — User-defined data to customize the startup behaviors of an ECS instance and to pass data into an ECS instance. It supports to setting a base64-encoded value, and it is the recommended usage. From version 1.60.0, it can be updated in-place. If updated, the instance will reboot to make the change take effect.

`Note` — Not all changes will take effect, and it depends on cloud-init module type.

`volume_tags` — A mapping of tags to assign to the devices created by the instance at launch time. - Key: It can be up to `128` characters in length. It cannot begin with "aliyun", "acs:", " or " It cannot be a null string. - Value: It can be up to `128` characters in length. It cannot begin with "aliyun", "acs:", " or " It can be a null string.

`vpc_id` — The ID of the VPC.

`vswitch_id` — The virtual switch ID to launch in VPC. This parameter must be set unless you can create classic network instances. When it is changed, the instance will reboot to make the change take effect.

**`Instance`**

Provides a ECS instance resource.

From version v1.213.0, you can specify `launch_template_id` and `launch_template_version` to use a launch template. This eliminates the need to configure a large number of parameters every time you create instances.

You can use the existing ecs-instance module to create several ECS instances one-click.

Instance can be imported using the id, e.g.

## Disk

[Source · pulumi-alicloud 4.0.2](https://pypi.org/project/pulumi-alicloud/4.0.2/)

Module file · `pulumi_alicloud/ecs/disk.py`

**`DiskArgs`**

`category` — Category of the disk. Valid values are `cloud`, `cloud_efficiency`, `cloud_ssd`, `cloud_essd`, `cloud_essd_entry`. Default is `cloud_efficiency`.

`delete_auto_snapshot` — Indicates whether the automatic snapshot is deleted when the disk is released. Default value: false.

`delete_with_instance` — Indicates whether the disk is released together with the instance: Default value: false.

`description` — Description of the disk. This description can have a string of 2 to 256 characters, It cannot begin with http:// or Default value is null.

`enable_auto_snapshot` — Indicates whether to apply a created automatic snapshot policy to the disk. Default value: false.

`encrypted` — If true, the disk will be encrypted, conflict with `snapshot_id`.

`kms_key_id` — The ID of the KMS key corresponding to the data disk, The specified parameter `Encrypted` must be `true` when KmsKeyId is not empty.

`name` — Name of the ECS disk. This name can have a string of 2 to 128 characters, must contain only alphanumeric characters or hyphens, such as "-",".","_", and must not begin or end with a hyphen, and must not begin with http:// or Default value is null.

`performance_level` — Specifies the performance level of an ESSD when you create the ESSD. Default value: `PL1`. Valid values: * `PL1`: A single ESSD delivers up to 50,000 random read/write IOPS. * `PL2`: A single ESSD delivers up to 100,000 random read/write IOPS. * `PL3`: A single ESSD delivers up to 1,000,000 random read/write IOPS.

`resource_group_id` — The Id of resource group which the disk belongs. &gt; NOTE: Disk category `cloud` has been outdated and it only can be used none I/O Optimized ECS instances. Recommend `cloud_efficiency` and `cloud_ssd` disk.

`size` — The size of the disk in GiBs. When resize the disk, the new size must be greater than the former value, or you would get an error `InvalidDiskSize.TooSmall`.

`snapshot_id` — A snapshot to base the disk off of. If the disk size required by snapshot is greater than `size`, the `size` will be ignored, conflict with `encrypted`.

`tags` — A mapping of tags to assign to the resource.

**`Disk`**

Provides a ECS disk resource.

DEPRECATED: This resource has been renamed to ecs.EcsDisk from version 1.122.0.

One of `size` or `snapshot_id` is required when specifying an ECS disk. If all of them be specified, `size` must more than the size of snapshot which `snapshot_id` represents. Currently, `ecs.Disk` doesn't resize disk.

Cloud disk can be imported using the id, e.g.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pulumi-alicloud 4.0.2 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
