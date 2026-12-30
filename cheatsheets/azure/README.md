# Microsoft Azure Cheat Sheet

Select an Azure subscription, inventory resources by group and find missing ownership tags with Azure CLI.

## Microsoft Azure commands

Use Azure CLI with a dedicated subscription, a resource group named rg-lab and Bash. Replace the sample subscription ID and storage account names. Management access and storage data access use different roles. VM disks and public addresses can remain billable even when compute stops.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://learn.microsoft.com/en-us/cli/azure/reference-index) · 41 commands

### Account and scope

**Check** · Inspect CLI and extension versions when flags behave differently across machines.

```bash
az version
```

**Change** · Sign in from a terminal using only the device code issued for your own session.

```bash
az login --use-device-code
```

**Check** · Compare tenant IDs, subscriptions and the default marker.

```bash
az account list --output table
```

**Change** · Select the intended subscription by its unique ID to avoid duplicate names.

```bash
az account set --subscription 00000000-0000-0000-0000-000000000000
```

**Check** · Verify identity and tenant before any change.

```bash
az account show --query '{subscription:id,tenant:tenantId,user:user.name}'
```

**Check** · Get canonical location names accepted by resource commands.

```bash
az account list-locations --query '[].name' -o tsv
```

**Check** · Check provider registration when a compute deployment is rejected.

```bash
az provider show -n Microsoft.Compute --query registrationState
```

**Check** · Inventory groups and metadata locations without enumerating every resource.

```bash
az group list --query '[].[name,location]' -o table
```

**Change** · Create a lab management boundary with a purpose tag. Resource regions can differ.

```bash
az group create -n rg-lab -l eastus --tags purpose=training
```

**Check** · Review everything in scope before making group-level changes.

```bash
az resource list -g rg-lab -o table
```

**Check** · Check management locks that may block updates or removal.

```bash
az lock list -g rg-lab -o table
```

### Virtual machines and networking

**Check** · Compare power states and addresses. The detail flag performs extra lookups.

```bash
az vm list -g rg-lab -d -o table
```

**Check** · Distinguish provisioning status from runtime power state.

```bash
az vm get-instance-view -g rg-lab -n web01 --query instanceView.statuses
```

**Check** · Find the host's current NIC addresses after a restart.

```bash
az vm list-ip-addresses -g rg-lab -n web01 -o table
```

**Check** · Inspect regional SKU availability and subscription restrictions.

```bash
az vm list-skus -l eastus --size Standard_B2s --all -o table
```

**Change** · Start the existing VM and resume compute billing. Check application readiness afterward.

```bash
az vm start -g rg-lab -n web01
```

**Change** · Reboot an approved instance after draining traffic.

```bash
az vm restart -g rg-lab -n web01
```

**Change** · Release compute capacity. Temporary storage and dynamic IP assignments can change.

```bash
az vm deallocate -g rg-lab -n web01
```

**Check** · Identify disk sizes and detached volumes for cost review.

```bash
az disk list -g rg-lab --query '[].[name,diskState,diskSizeGb]' -o table
```

**Check** · Identify virtual networks in the selected group.

```bash
az network vnet list -g rg-lab -o table
```

**Check** · Map subnet ranges before connecting a new workload.

```bash
az network vnet subnet list -g rg-lab --vnet-name lab-vnet -o table
```

**Check** · Compare explicit rules with inherited defaults in priority order.

```bash
az network nsg rule list -g rg-lab --nsg-name web-nsg --include-default -o table
```

**Check** · Inspect combined network rules applied to a running VM interface.

```bash
az network nic list-effective-nsg -g rg-lab -n web01-nic
```

### Blob storage and secrets

**Check** · Locate a storage account without requesting its access keys.

```bash
az storage account list -g rg-lab --query '[].[name,kind,location]' -o table
```

**Check** · Use Entra credentials for a data-plane container listing.

```bash
az storage container list --account-name labstore123 --auth-mode login -o table
```

**Check** · Limit inventory to one prefix to reduce unrelated results.

```bash
az storage blob list --account-name labstore123 -c reports --prefix daily/ --auth-mode login -o table
```

**Change** · Upload a new file and reject accidental overwrites.

```bash
az storage blob upload --account-name labstore123 -c reports -n daily/test.csv -f ./test.csv --auth-mode login --overwrite false
```

**Change** · Retrieve the object to an unused filename for verification.

```bash
az storage blob download --account-name labstore123 -c reports -n daily/test.csv -f ./received.csv --auth-mode login
```

**Remove** · Remove the exact test object after checking retention and recovery requirements.

```bash
az storage blob delete --account-name labstore123 -c reports -n daily/test.csv --auth-mode login
```

**Check** · Locate vaults without reading stored secrets.

```bash
az keyvault list -g rg-lab -o table
```

**Check** · Audit secret names using list permission without retrieving their values.

```bash
az keyvault secret list --vault-name lab-vault --query '[].name' -o tsv
```

### Deployment and monitoring

**Check** · Validate a Bicep deployment with the selected subscription and resource group.

```bash
az deployment group validate -g rg-lab -f main.bicep
```

**Check** · Inspect planned creations and replacements before approving a deployment.

```bash
az deployment group what-if -g rg-lab -f main.bicep
```

**Change** · Submit the reviewed template. Check resource costs and deployment parameters first.

```bash
az deployment group create -g rg-lab -f main.bicep -n lab-release
```

**Check** · Read the deployment result in a form suitable for automation.

```bash
az deployment group show -g rg-lab -n lab-release --query properties.provisioningState
```

**Check** · Identify sites and their current state before a release.

```bash
az webapp list -g rg-lab -o table
```

**Check** · Stream enabled application logs until interrupted. Avoid sharing request details.

```bash
az webapp log tail -g rg-lab -n lab-web
```

**Check** · Find managed clusters in the lab resource group.

```bash
az aks list -g rg-lab -o table
```

**Change** · Write cluster access to a separate protected kubeconfig rather than merging the default file.

```bash
az aks get-credentials -g rg-lab -n lab-aks --file ./lab.kubeconfig
```

**Check** · Tie failed control-plane requests to a time window and caller.

```bash
az monitor activity-log list -g rg-lab --offset 2h --status Failed -o table
```

**Change** · End the active local Azure CLI session when work is complete.

```bash
az logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Tenant` | Identity directory |
| `Subscription` | Management and billing scope |
| `Resource group` | Container for related resources |
| `Tags` | Resource metadata |
| `az graph` | Cross-resource queries with the Resource Graph extension |

## Before you start

Use Python 3 locally. Live queries require Azure CLI, an authenticated session and read access to the target group. Supply your subscription ID and resource group in the shell.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `sample.json`

```json
[{"name":"api","tags":{"owner":"apps"}},{"name":"logs","tags":null},{"name":"cache","tags":{"Owner":"ops"}}]
```

### `owners.py`

```python
import json, sys
with open(sys.argv[1]) as f:
    resources = json.load(f)
for resource in resources:
    tags = resource.get("tags") or {}
    owners = [v for k, v in tags.items() if k.lower() == "owner"]
    if not any(str(v or "").strip() for v in owners):
        print(resource["name"])
```

## Find missing owners

```bash
python3 owners.py sample.json
```

Only logs should print. A missing tag object is handled as an empty map. Mixed-case keys are normalized during comparison.

## Check subscription scope

```bash
az account list --query '[].{Name:name,ID:id}' -o table
az account show --subscription "$SUBSCRIPTION_ID" -o table
az group list --subscription "$SUBSCRIPTION_ID" -o table
```

Choose an ID from the first command. Passing an explicit subscription on each call leaves the default selection unchanged.

## Review resources in one group

```bash
az resource list --subscription "$SUBSCRIPTION_ID" -g "$GROUP" \
  --query '[].{name:name,tags:tags}' -o json > resources.json
python3 owners.py resources.json
az resource list --subscription "$SUBSCRIPTION_ID" -g "$GROUP" \
  --query '[].{Service:type,Region:location}' -o table
```

Compare the missing names with the service list. Check that the resource type supports tags before assigning a remediation task. Group tags do not automatically appear on each child.

## Troubleshooting

**Subscription missing** — Check the tenant with `az account show` and sign in to the intended directory.

**Ambiguous names** — Include the resource ID in the projection for a report that spans multiple groups.

## Further reading

[Microsoft Azure documentation](https://learn.microsoft.com/en-us/cli/azure/resource)


## Practice lab

### A group tag is missing on resources

Export the group and its children separately. Check which resource types support tags and compare key capitalization. Report a missing owner distinctly from an explicitly empty value. Keep the full resource ID so repeated names across groups remain distinguishable.

## Microsoft Azure reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## App service

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/app-service/overview.md)

### App Service overview

Azure App Service is a platform that lets you run web applications, mobile back ends, and RESTful APIs without worrying about managing the underlying infrastructure. Think of it as a powerful web hosting service that takes care of all the heavy lifting for you, so you can focus on creating great applications.

App Service supports a variety of web stacks:.NET, Java (in Java SE, Tomcat, and JBoss flavors), Node.js, Python, and PHP, and can run them on both Windows and Linux. Or, if your app is containerized, you can just deploy it as a custom container.

### App Service Builder (preview)

For an introduction to App Service Builder, see the App Service Builder overview.

App Service Builder public preview is for development and test workloads. It has no financially backed SLA and isn't recommended for production workloads. The standard App Service capabilities and service guarantees that this article describes don't automatically apply to Builder.

Whether you're a student, a small business, a startup, or an enterprise, App Service offers a wide range of features tailored to meet your needs.

### Students

Free access: In addition to the widely available free tier, students can take advantage of the Azure for Students Starter program.

IDE support: Purpose-built deployment tools are available for Visual Studio, Visual Studio Code, IntelliJ, and Eclipse.

Easy to use: Run your apps without needing experience in infrastructure management.

Learning Resources: Plenty of tutorials and guides to help you get started.

### Small businesses and startups

Brand security: Protect your brand and your customers quickly with an App Service domain and a free managed certificate. Or, bring your domain and certificate to App Service.

Cost-effective: Pay only for the resources you use, and scale up or out with your business.

Command-line friendly: Deploy using command line tools you already use, such as Maven, Gradle, Azure Developer CLI, Azure CLI, and Azure PowerShell.

Scalability: Automatically scale your applications based on demand.

Global reach: Deploy your apps in data centers around the world.

Application templates: Choose from an extensive list of application templates in the Azure Marketplace, such as WordPress, Joomla, Django, Node.js and Drupal.

Social sign-in support: Turn-key social sign-in with Google, Facebook, X, and Microsoft accounts.

### Enterprises

CI/CD: Deploy continuously with GitHub Actions, Azure Pipelines, and more. Deploy predictably through staging environments.

High-density hosting savings: Run more applications on fewer VMs with the memory-optimized P*mv3 tiers, and save up to 55% on predictable workloads with Azure savings plans and reserved instances.

Full isolation: Secure ingress and egress with Azure Virtual Network integration, or run fully isolated applications with App Service environments, using dedicated networking and VMs.

Line-of-business: Develop business applications easily with built-in authentication, Microsoft Graph, and connectors to your line-of-business applications.

Reliability: Robust SLA and zone redundancy features help disaster-proof your application.

Security and compliance: ISO, SOC, and PCI compliance meet the strictest requirements of large enterprises.

For information about which Azure compute services best fit your scenario, see Choose an Azure compute service.

### Managed Instance on App Service

Managed Instance adds customization with plan-scoped isolation for legacy or infrastructure-bound web apps requiring Component Object Model (COM), registry access, Windows/Microsoft Installers (MSI), drive mapping, or stricter network boundaries.

Optional startup PowerShell install scripts enable COM, registry, IIS, ACL updates, and MSI execution when an app requires dependency installation or operating system-level feature configuration.

Registry adapters: Plan-level registry key definitions with secret values stored in Azure Key Vault.

Drive letter access: Configure access to SMB/UNC paths for legacy components (map or reference as supported).

RDP (via Azure Bastion): Diagnostics only—script persistent configuration.

Supports: Windows workloads (.NET, Java), COM/registry/MSI, drive mapping, managed identity, VNet integration, MSMQ client, CI/CD, Entra ID auth.

Not supported: Linux, containers, ASE, remote debugging, non-PV4/PMV4 SKUs.

Validate telemetry (Application Insights/logging), certificate automation, and operational processes before production adoption. Persistent changes must be scripted using configuration (install) scripts; Changes made during RDP sessions are not persisted.

### Quick decision guide snapshot

Legacy dependencies (COM, registry, MSI, drive mapping) exist.

Plan-level enforced network isolation needed for a focused set of apps.

Diagnostics RDP access desired.

You need Linux or container support.

You want broad runtime flexibility with automatic OS/runtime management and patching.

You require large-scale isolation for many apps rather than deep per-plan OS customization.

Getting started with Azure App Service

## Functions overview

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-functions/functions-overview.md)

Azure Functions is a serverless solution that allows you to build robust apps while using less code, and with less infrastructure and lower costs. Instead of worrying about deploying and maintaining servers, you can use the cloud infrastructure to provide all the up-to-date resources needed to keep your applications running.

You focus on the code that matters most to you, in the most productive language for you, and Azure Functions handles the rest. For a list of supported languages, see Supported languages in Azure Functions.

### Scenarios

Functions provides a comprehensive set of event-driven triggers and bindings that connect your functions to other services without having to write extra code.

The following list includes common integrated scenarios that use Functions.

These scenarios allow you to build event-driven systems using modern architectural patterns.

### Development lifecycle

Code in C#, Java, JavaScript, PowerShell, Python, or Go, or use custom handlers for languages like Rust.

Develop and debug locally with Visual Studio, Visual Studio Code, Maven, and other tools.

Deploy to Azure using CLI, CI/CD pipelines, or your IDE.

Monitor performance and diagnose issues with built-in Azure Monitor and Application Insights integration.

### Hosting options

Functions provides various hosting options for your business needs and application workload.

For a detailed comparison, see Azure Functions hosting options.

### Related content

Get started with Azure Functions

## Bicep

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/bicep/overview.md)

Bicep is Azure's native infrastructure-as-code (IaC) language. You describe the Azure resources you want in a concise, declarative Bicep file, and Azure Resource Manager creates, updates, and orchestrates your resources in the right order every time you deploy.

Bicep is designed from the ground up for Azure. It gives you day-zero access to every Azure resource type and API version, rich editor tooling with type safety and IntelliSense, AI-assisted authoring, reusable modules, and safe, repeatable deployments with no state files to manage. Bicep is free, open source, and fully supported by Microsoft.

### Clean, readable code

Bicep syntax is concise and approachable, so your infrastructure code is easy to write, review, and maintain. You don't need prior programming experience to be productive. Give each resource a symbolic name, reference its properties directly, and use string interpolation, conditions, and loops to express what you need.

Bicep automatically works out that the container depends on the storage account, so you never need to declare dependencies by hand. For more about the language, see Bicep file structure and syntax.

### Day-zero support for all of Azure

Bicep supports every Azure resource type and API version, both preview and generally available, as soon as a resource provider ships it. You don't wait for a provider plugin or tool update before you can use a new Azure service or feature. To explore what you can deploy, see the Bicep resource reference.

### First-class authoring experience

IntelliSense and completions for resource types, API versions, properties, and allowed values.

Type checking and validation, with quick fixes for common problems.

Go to definition, find references, rename, and hover documentation.

A built-in linter that applies best practices and can be customized for your team.

Refactoring tools like extracting parameters, variables, and types, plus Paste JSON as Bicep.

A visualizer that shows your resources and their relationships as a diagram.

A deployment pane to validate, preview, and deploy without leaving the editor.

You can also author Bicep files in Visual Studio with the Bicep extension for Visual Studio, or experiment with expressions interactively in the Bicep console.

### Built for AI-assisted development

Bicep works great with AI coding assistants like GitHub Copilot. The Bicep MCP server gives AI agents accurate, up-to-date context, such as Azure resource type schemas, Bicep best practices, Azure Verified Modules metadata, and compiler diagnostics, so they generate valid, high-quality Bicep code. Because Bicep is concise and strongly typed, it's easy for both people and AI tools to read, and easy to review what an agent produces.

To try it, see Quickstart: Create Bicep files with Visual Studio Code and Bicep MCP server.

### Reuse and share at scale

Modules: Split your infrastructure into composable, reusable units.

Azure Verified Modules: Use Microsoft-owned modules, aligned with the Azure Well-Architected Framework, from the public module registry.

Private module registries and template specs: Publish and version your organization's approved modules.

User-defined types, user-defined functions, and imports: Share strongly typed contracts and logic across files.

Parameters files: Use `.bicepparam` files with full type checking to configure each environment.

### Safe, repeatable deployments

Declarative and idempotent: Describe the desired state once. Deploy the same file as many times as you like, and Resource Manager only changes what's different.

Orchestration built in: Resource Manager deploys interdependent resources in the correct order, and deploys independent resources in parallel so your deployments finish faster.

No state files: Azure is the source of truth for the state of your resources. There's no state file to store, secure, lock, or repair, which makes it easier to collaborate.

Preview before you deploy: Use the what-if operation to see which resources will be created, updated, or deleted, and preflight validation to catch problems before any resources change.

Test changes locally: Use snapshots to confirm that a refactor, including one suggested by AI, doesn't unintentionally change your infrastructure.

### Manage the full lifecycle

Deployment stacks let you manage a group of resources as a single unit. When you remove a resource from your Bicep file, the stack can automatically detach or delete it. You can preview those changes first with what-if for deployment stacks, and deny settings protect managed resources from unwanted changes outside of your IaC workflow.

Bicep also integrates with the rest of your Azure governance and delivery tooling, including Azure Policy, Azure Pipelines, and GitHub Actions.

### Beyond Azure Resource Manager

With Bicep extensions, you can use the same language and tooling to manage resources outside Resource Manager, such as Microsoft Graph objects and Kubernetes resources.

### Free, open source, and supported

Bicep is free to use, with no premium tier. It's developed in the open on GitHub, and it's fully supported through Microsoft Support plans.

### Get started

Install the tools. See Set up Bicep development and deployment environments, or use the VS Code dev container/Codespaces repository for a preconfigured authoring environment.

Create your first Bicep file. Complete Quickstart: Create Bicep files with Visual Studio Code, or try the AI-assisted quickstart with the Bicep MCP server.

Learn the fundamentals. Follow the Fundamentals of Bicep learning path.

Already have Azure resources or ARM JSON templates? You can export Bicep from the Azure portal, decompile ARM JSON templates to Bicep, or follow the migration guide. To see Bicep and its JSON equivalent side by side, use the Bicep Playground.

For more examples, see the Azure Quickstart Templates repository.

### How Bicep works

When you deploy a Bicep file, the Bicep CLI compiles it into an Azure Resource Manager JSON template (ARM template), which Resource Manager then deploys. Bicep is a transparent abstraction over ARM templates: everything you can do in an ARM template, you can do in Bicep, and any resource type, API version, or property that's valid in an ARM template is valid in Bicep. Your existing ARM templates keep working, and you can adopt Bicep at your own pace.

Bicep is purpose-built for declaring infrastructure. It isn't a general-purpose programming language for writing applications, so a Bicep file describes the resources you want, rather than a sequence of commands to create them.

Replaces bracketed expressions like `[parameters('location')]` with direct references, function calls, and string interpolation.

Uses symbolic names to reference resources, and infers `dependsOn` for you.

Lets you declare parameters, variables, and outputs anywhere in the file, instead of in fixed sections.

### JSON

For a full comparison, see Comparing JSON and Bicep for templates.

### Contribute to Bicep

Code and ideas. Suggest features, report issues, or contribute pull requests to the language and tooling.

Modules. Contribute to Azure Verified Modules.

Snippets. Add your favorite snippet to the Visual Studio Code extension.

Examples. Contribute example Bicep files to the Azure Quickstart Templates repository.

Documentation. Bicep's documentation is open to contributions.

### Related content

Quickstart: Create Bicep files with Visual Studio Code

Best practices for Bicep

Frequently asked questions for Bicep

## Templates

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/templates/overview.md)

With the move to the cloud, many teams adopted agile development methods. These teams iterate quickly. They need to repeatedly deploy their solutions to the cloud, and know their infrastructure is in a reliable state. As infrastructure became part of the iterative process, the division between operations and development disappeared. Teams need to manage infrastructure and application code through a unified process.

To meet these challenges, automate deployments and use the practice of infrastructure as code. In code, you define the infrastructure that needs to be deployed. The infrastructure code is part of your project. Just like application code, store the infrastructure code in a source repository and version it. Anyone on your team can run the code and deploy similar environments.

To implement infrastructure as code for your Azure solutions, use Azure Resource Manager templates (ARM templates). The template is a JavaScript Object Notation (JSON) file that defines the infrastructure and configuration for your project. The template uses declarative syntax, which lets you state what you intend to deploy without having to write the sequence of programming commands to create it. In the template, you specify the resources to deploy and the properties for those resources. You can also specify in which resource group those resources are deployed.

We introduced a new language named Bicep that offers the same capabilities as ARM templates but with a syntax that's easier to use. Each Bicep file is automatically converted to an ARM template during deployment. If you're considering infrastructure as code options, we recommend looking at Bicep.

Declarative syntax: ARM templates allow you to create and deploy an entire Azure infrastructure declaratively. For example, you can deploy not only virtual machines, but also the network infrastructure, storage systems, and any other resources you need.

Repeatable results: Repeatedly deploy your infrastructure throughout the development lifecycle and have confidence your resources are deployed in a consistent manner. Templates are idempotent, which means you can deploy the same template many times and get the same resource types in the same state. You can develop one template that represents the desired state, rather than developing lots of separate templates to represent updates. For example, the following file creates a storage account. If you deploy this template and the storage account with the specified properties already exists, no changes are made.

```json
  {
    "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
    "contentVersion": "1.0.0.0",
    "parameters": {
      "location": {
        "type": "string",
        "defaultValue": "[resourceGroup().location]"
      }
    },
    "resources": [
      {
        "type": "Microsoft.Storage/storageAccounts",
        "apiVersion": "2025-06-01",
        "name": "mystorageaccount",
        "location": "[parameters('location')]",
        "sku": {
          "name": "Standard_LRS"
        },
        "kind": "StorageV2"
      }
    ]
  }
```

Orchestration: You don't have to worry about the complexities of ordering operations. Resource Manager orchestrates the deployment of interdependent resources so they're created in the correct order. When possible, Resource Manager deploys resources in parallel, so your deployments finish faster than serial deployments. You deploy the template through one command, rather than through multiple imperative commands.

Modular files: You can break your templates into smaller, reusable components and link them together at deployment time. You can also nest one template inside another template.

Create any Azure resource: You can immediately use new Azure services and features in templates. As soon as a resource provider introduces new resources, you can deploy those resources through templates. You don't have to wait for tools or modules to be updated before using the new services.

Extensibility: With deployment scripts, you can add PowerShell or Bash scripts to your templates. The deployment scripts extend your ability to set up resources during deployment. You can include a script in the template or store it in an external source and reference it in the template. With deployment scripts, you can complete your end-to-end environment setup in a single ARM template.

Testing: To ensure your template follows recommended guidelines, test it with the ARM template tool kit (arm-ttk). This test kit is a PowerShell script that you can download from GitHub. The tool kit makes it easier for you to develop expertise using the template language.

Preview changes: Use the what-if operation to preview changes before deploying the template. With what-if, you see which resources to create, update, or delete, and any resource properties to change. The what-if operation checks the current state of your environment and eliminates the need to manage state.

Built-in validation: Your template is deployed only after passing validation. Resource Manager checks the template before starting the deployment to make sure it succeeds. Your deployment is less likely to stop in a half-finished state.

Tracked deployments: In the Azure portal, you can review the deployment history and get information about the template deployment. You can see the template that was deployed, the parameter values passed in, and any output values. Other infrastructure as code services aren't tracked through the portal.

Policy as code: Azure Policy is a policy as code framework to automate governance. If you're using Azure policies, policy remediation is done on noncompliant resources when deployed through templates.

Deployment Blueprints: You can take advantage of Blueprints provided by Microsoft to meet regulatory and compliance standards. These blueprints include prebuilt templates for various architectures.

CI/CD integration: You can integrate templates into your continuous integration and continuous deployment (CI/CD) tools. This integration automates your release pipelines for fast and reliable application and infrastructure updates. By using Azure DevOps and Resource Manager template task, you can use Azure Pipelines to continuously build and deploy ARM template projects. To learn more, see VS project with pipelines and Tutorial: Continuous integration of Azure Resource Manager templates with Azure Pipelines.

Exportable code: You can get a template for an existing resource group by either exporting the current state of the resource group or viewing the template used for a particular deployment. Viewing the exported template is a helpful way to learn about the template syntax.

Authoring tools: You can author templates with Visual Studio Code and Visual Studio.

### Template file

Within your template, you can write template expressions that extend the capabilities of JSON. These expressions use the functions that Resource Manager provides.

Parameters - Provide values during deployment that you customize for different environments when using the same template.

Variables - Define values that you reuse in your templates. You can construct them from parameter values.

User-defined functions - Create customized functions that simplify your template.

Resources - Specify the resources to deploy.

Outputs - Return values from the deployed resources.

### Template deployment process

When you deploy a template, Resource Manager converts the template into REST API operations. For example, when Resource Manager receives a template with the following resource definition:

```json
"resources": [
  {
    "type": "Microsoft.Storage/storageAccounts",
    "apiVersion": "2025-06-01",
    "name": "mystorageaccount",
    "location": "centralus",
    "sku": {
      "name": "Standard_LRS"
    },
    "kind": "StorageV2"
  },
]
```

It converts the definition to the following REST API operation, which it sends to the Microsoft.Storage resource provider:

```http
PUT
https://management.azure.com/subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Storage/storageAccounts/mystorageaccount?api-version=2022-09-01
REQUEST BODY
{
  "location": "centralus",
  "sku": {
    "name": "Standard_LRS"
  },
  "kind": "StorageV2",
  "properties": {}
}
```

Notice that the apiVersion you set in the template for the resource is used as the API version for the REST operation. You can repeatedly deploy the template and have confidence it continues to work. By using the same API version, you don't have to worry about breaking changes that might be introduced in later versions.

Button in GitHub repository

### Template design

Define templates and resource groups based on how you want to manage your solution. For example, you can deploy your three-tier application through a single template to a single resource group.

You don't have to define your entire infrastructure in a single template. Often, it makes sense to divide your deployment requirements into a set of targeted, purpose-specific templates. You can easily reuse these templates for different solutions. To deploy a particular solution, create a main template that links all the required templates. The following image shows how to deploy a three-tier solution through a parent template that includes three nested templates.

If you envision your tiers having separate lifecycles, you can deploy your three tiers to separate resource groups. The resources can still be linked to resources in other resource groups.

For information about nested templates, see Using linked templates with Azure Resource Manager.

### Share templates

After creating your template, you might want to share it with other users in your organization. Template specs enable you to store a template as a resource type. Use role-based access control to manage access to the template spec. Users with read access to the template spec can deploy it, but not change the template.

This approach means you can safely share templates that meet your organization's standards.

For a step-by-step tutorial that guides you through the process of creating a template, see Tutorial: Create and deploy your first ARM template.

To learn about ARM templates through a guided set of Learn modules, see Deploy and manage resources in Azure by using ARM templates.

For information about the properties in template files, see Understand the structure and syntax of ARM templates.

To learn about exporting templates, see Quickstart: Create and deploy ARM templates by using the Azure portal.

For answers to common questions, see Frequently asked questions about ARM templates.

## Management

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/management/overview.md)

Azure Resource Manager is the deployment and management service for Azure. It provides a management layer that helps you to create, update, and delete resources in your Azure account. You use management features like access control, locks, and tags to secure and organize your resources after deployment.

### Consistent management layer

When you send a request through any of the Azure APIs, tools, or SDKs, Resource Manager receives the request. It authenticates and authorizes the request before forwarding it to the appropriate Azure service. Because all requests are handled through the same API, you see consistent results and capabilities in all the different tools.

All capabilities that are available in the Azure portal are also available through PowerShell, the Azure CLI, REST APIs, and client SDKs. When APIs introduce new functionality, this reflects in the portal within 180 days of initial release.

Resource Manager will stop supporting protocols older than TLS 1.2 on March 1, 2025.

### Terminology

resource - A manageable item that's available through Azure. Examples of resources include virtual machines, storage accounts, web apps, databases, and virtual networks. Resource groups, subscriptions, management groups, and tags are also resources.

resource group - A container that holds related resources for an Azure solution. The resource group includes those resources that you want to manage as a group. You decide which resources belong in a resource group based on what makes the most sense for your organization. See What is a resource group?

resource provider - A service that supplies Azure resources. For example, a common resource provider is `Microsoft.Compute`, which supplies the virtual machine resource. `Microsoft.Storage` is another common resource provider. See Azure resource providers and types.

declarative syntax - Syntax that lets you state, "Here's what I intend to create," without having to write the sequence of programming commands to create it. ARM templates and Bicep files are examples of declarative syntax. In those files, you define the properties for the infrastructure to deploy to Azure.

ARM template - A JavaScript Object Notation (JSON) file that defines one or more resources to deploy to a resource group, subscription, management group, or tenant. Use the template to deploy the resources consistently and repeatedly. See What are ARM templates? for an overview of how to deploy templates.

Bicep file - A file for declaratively deploying Azure resources. Bicep is a language that was designed to provide the best authoring experience for infrastructure-as-code solutions in Azure. See What is Bicep? to learn more about Bicep.

extension resource - A resource that adds to another resource's capabilities. For example, a role assignment is an extension resource. You apply a role assignment to any other resource to specify access. See Extension resources.

For more Azure terminology definitions, see Azure fundamental concepts.

### The benefits of using Resource Manager

Manage your infrastructure through declarative templates rather than scripts.

Deploy, manage, and monitor all the resources for your solution as a group, rather than handling these resources individually.

Redeploy your solution throughout the development lifecycle and have confidence your resources are deployed in a consistent state.

Define the dependencies between resources so they're deployed in the correct order.

Apply access control to all services because Azure role-based access control (Azure RBAC) is natively integrated into the management platform.

Apply tags to resources to logically organize all the resources in your subscription.

Clarify your organization's billing by viewing costs for a group of resources that share the same tag.

### Understand scope

You apply management settings at any of these levels of scope. The level you select determines how widely the setting is applied. Lower levels inherit settings from higher levels. For example, when you apply a policy to the subscription, the policy is applied to all resource groups and resources in your subscription. When you apply a policy on the resource group, that policy is applied to the resource group and all its resources. However, another resource group doesn't have that policy assignment.

You can deploy templates to tenants, management groups, subscriptions, or resource groups.

A resource group is a container that you use to manage related resources for an Azure solution. Using a resource group can help you to coordinate changes between resources that are related. For example, you can deploy an update to the resource group and have confidence that the resources are updated in a coordinated operation. Or, when you're finished with the solution, you can delete the resource group and know that all of the resources are deleted.

All resources in your resource group should share the same lifecycle. You deploy, update, and delete them together. For example, a server is one resource. If it needs to exist on a different deployment cycle, it should be in another resource group.

Each resource can exist in only one resource group.

You can add or remove a resource to a resource group at any time.

You can move a resource from one resource group to another group.

The resources in a resource group can be located in different regions than the resource group, but we recommend that you use the same location. See What location should I use for my resource group?

A resource group can be used to scope access control for administrative actions. You can use Azure policies, roles, or resource locks to manage a resource group.

You can apply tags to a resource group. The resources in the resource group don't inherit those tags.

A resource can connect to resources in other resource groups. This scenario is common when the two resources are related but don't share the same lifecycle. For example, you can have a web app that connects to a database in a different resource group.

When you delete a resource group, all resources in the resource group are also deleted. For information about how Resource Manager orchestrates those deletions, see Azure Resource Manager resource group and resource deletion.

You can deploy up to 800 instances of a resource type in each resource group. Some resource types are exempt from the 800 instance limit.

Some resources can exist outside of a resource group. These resources are deployed to the subscription, management group, or tenant. Only specific resource types are supported at these scopes.

To create a resource group, use the Azure portal, PowerShell, the Azure CLI, or an ARM template.

When you create a resource group, you need to provide a location for that resource group. You might wonder why a resource group needs a location and why the resource group location matters if resources can have locations outside of a resource group.

The resource group stores metadata about resources. When you specify a location for the resource group, you're also specifying where that metadata is stored. For compliance reasons, you might need to ensure that your data is stored in a particular region.

Routing control plane operations that target resources in the resource group through the resource group's location helps the resource group remain in a consistent state. When you select a resource group location, select a location close to where your control operations originate - typically the location closest to you. This routing requirement applies only to ARM control plane operations (such as creating, updating, or deleting resources via the Azure Resource Manager API). It doesn't affect data plane requests sent directly to your resource endpoints, such as HTTP requests to a web app or read/write operations to a storage account.

Resource Manager can use availability zones, a backup region, or both to provide resilience for request processing. In regions where Resource Manager uses availability zones, it can reroute request processing away from an affected zone. Many Azure regions also have a designated Resource Manager backup region. If a resource group's region has a backup region and is temporarily unavailable, Resource Manager automatically reroutes request processing to the backup region. This failover is transparent. You use the same API endpoints without any changes. A backup region can serve more than one primary region, and Resource Manager backup assignments can differ from Azure region pairs.

The successful completion of an operation also depends on the backing store used by the management feature or resource type and on the target resource provider. Some Resource Manager backing stores replicate control-plane metadata across regions, but cross-region replication behavior varies. Operations that depend on a backing store without cross-region replication might remain unavailable until the backing store or source region recovers.

Resource Manager failover covers only ARM control plane operations routed through the resource group. It doesn't cover data plane access to the resources themselves. Data plane access to resources deployed into unavailable regions is affected regardless of where its resource group is located. To reduce the impact of regional outages, locate your resources and resource group in the same region. See the Azure Resource Graph table and resource type reference list to view the resources and metadata that Resource Manager manages.

For guidance on building reliable solutions in Azure, see the Azure service reliability guides.

### Resiliency of Resource Manager

Distribute across regions. Many Azure regions have a designated Resource Manager backup region. If a resource group's region has a backup region and becomes unavailable, Resource Manager can reroute request processing to the backup region.

Use availability zones for resilience in many Azure regions. If a zone becomes unavailable in one of these regions, Resource Manager can reroute request processing to another zone or region. Some regions use both availability zones and a backup region.

Do not depend on one logical datacenter.

Are not taken down for maintenance activities.

Resource Manager stores control-plane metadata in multiple backing stores. Depending on the management feature or resource type, a store might replicate metadata across availability zones, regions, or both.

This resiliency applies to the Resource Manager portion of a control plane operation. After Resource Manager forwards a request, the operation also depends on the target resource provider and resource.

Using the global endpoint `management.azure.com` is recommended for Azure Resource Manager routing because it enables DNS-based traffic distribution, automatic failover, and optimal routing to the closest or healthiest region, which improves latency and reliability for users worldwide. Global endpoints typically result in faster response times, as users are directed to the nearest available region, reducing network hops and delays.

### Resolve concurrent operations

Concurrent resource updates can cause unexpected results. When two or more operations try to update the same resource at the same time, Resource Manager detects the conflict, allows only one operation to complete successfully, blocks the other operations, and returns an error. This resolution ensures that your updates are conclusive and reliable. You know the status of your resources and avoid any inconsistency or data loss.

For example, if you have two requests (A and B) that try to update the same resource at the same time and request A finishes before request B, then request A succeeds and request B fails. Request B returns the 409 error. After getting that error code, you can get the updated status of the resource and determine if you want to send request B again.

To learn about limits that are applied across Azure services, see Azure subscription and service limits, quotas, and constraints.

To learn about moving resources, see Move resources to new resource group or subscription.

To learn about tagging resources, see Use tags to organize your Azure resources and management hierarchy.

To learn about locking resources, see Lock your Azure resources to protect your infrastructure.

## Tag resources CLI

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/management/tag-resources-cli.md)

### Apply tags

Azure CLI offers two commands to apply tags: az tag create and az tag update. You need to have the Azure CLI 2.10.0 version or later. You can check your version with `az version`. To update or install it, see Install the Azure CLI.

The `az tag create` replaces all tags on the resource, resource group, or subscription. When you call the command, pass the resource ID of the entity you want to tag.

When the command completes, notice that the resource has two tags.

```output
"properties": {
  "tags": {
    "Dept": "Finance",
    "Status": "Normal"
  }
},
```

If you run the command again, but this time with different tags, notice that the earlier tags disappear.

```azurecli-interactive
az tag create --resource-id $resource --tags Team=Compliance Environment=Production
```

To add tags to a resource that already has tags, use `az tag update`. Set the `--operation` parameter to `Merge`.

```azurecli-interactive
az tag update --resource-id $resource --operation Merge --tags Dept=Finance Status=Normal
```

Notice that the existing tags grow with the addition of the two new tags.

```output
"properties": {
  "tags": {
    "Dept": "Finance",
    "Environment": "Production",
    "Status": "Normal",
    "Team": "Compliance"
  }
},
```

Each tag name can have only one value. If you provide a new value for a tag, the new tag replaces the old value, even if you use the merge operation. The following example changes the `Status` tag from _Normal_ to _Green_.

```azurecli-interactive
az tag update --resource-id $resource --operation Merge --tags Status=Green
```

When you set the `--operation` parameter to `Replace`, the new set of tags replaces the existing tags.

```azurecli-interactive
az tag update --resource-id $resource --operation Replace --tags Project=ECommerce CostCenter=00123 Team=Web
```

Only the new tags remain on the resource.

```output
"properties": {
  "tags": {
    "CostCenter": "00123",
    "Project": "ECommerce",
    "Team": "Web"
  }
},
```

The same commands also work with resource groups or subscriptions. Pass them in the identifier of the resource group or subscription you want to tag.

To add a new set of tags to a resource group, use:

```azurecli-interactive
group=$(az group show -n demoGroup --query id --output tsv)
az tag create --resource-id $group --tags Dept=Finance Status=Normal
```

### List tags

To get the tags for a resource, resource group, or subscription, use the az tag list command and pass the resource ID of the entity.

### Remove tags

To remove specific tags, use `az tag update` and set `--operation` to `Delete`. Pass the resource ID of the tags you want to delete.

You've removed the specified tags.

To remove all tags, use the az tag delete command.

### Handling spaces

If your tag names or values include spaces, enclose them in quotation marks.

Not all resource types support tags. To determine if you can apply a tag to a resource type, see Tag support for Azure resources.

For recommendations on how to implement a tagging strategy, see Resource naming and tagging decision guide.

For tag recommendations and limitations, see Use tags to organize your Azure resources and management hierarchy.

## Manage resources CLI

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/management/manage-resources-cli.md)

### Manage Azure resources by using Azure CLI

Learn how to use Azure CLI with Azure Resource Manager to manage your Azure resources. For managing resource groups, see Manage Azure resource groups by using Azure CLI.

### Deploy resources to an existing resource group

You can deploy Azure resources directly by using Azure CLI, or deploy a Resource Manager template to create Azure resources.

### Deploy a resource

The following script creates a storage account.

```azurecli-interactive
echo "Enter the Resource Group name:" &&
read resourceGroupName &&
echo "Enter the location (i.e. centralus):" &&
read location &&
echo "Enter the storage account name:" &&
read storageAccountName &&
az storage account create --resource-group $resourceGroupName --name $storageAccountName --location $location --sku Standard_LRS --kind StorageV2 &&
az storage account show --resource-group $resourceGroupName --name $storageAccountName 
```

### Deploy a template

The following script creates a Quickstart template to create a storage account.

```azurecli-interactive
echo "Enter the Resource Group name:" &&
read resourceGroupName &&
echo "Enter the location (i.e. centralus):" &&
read location &&
az deployment group create --resource-group $resourceGroupName --template-uri "https://raw.githubusercontent.com/Azure/azure-quickstart-templates/master/quickstarts/microsoft.storage/storage-account-create/azuredeploy.json"
```

### Deploy a resource group and resources

You can create a resource group and deploy resources to the group.

### Deploy resources to multiple subscriptions or resource groups

Typically, you deploy all the resources in your template to a single resource group. However, there are scenarios where you want to deploy a set of resources together but place them in different resource groups or subscriptions.

### Delete resources

The following script shows how to delete a storage account.

### Move resources

The following script shows how to remove a storage account from one resource group to another resource group.

```azurecli-interactive
echo "Enter the source Resource Group name:" &&
read srcResourceGroupName &&
echo "Enter the destination Resource Group name:" &&
read destResourceGroupName &&
echo "Enter the storage account name:" &&
read storageAccountName &&
storageAccount=$(az resource show --resource-group $srcResourceGroupName --name $storageAccountName --resource-type Microsoft.Storage/storageAccounts --query id --output tsv) &&
az resource move --destination-group $destResourceGroupName --ids $storageAccount
```

### Lock resources

Locking prevents other users in your organization from accidentally deleting or modifying critical resources, such as Azure subscription, resource group, or resource.

The following script locks a storage account so the account can't be deleted.

```azurecli-interactive
echo "Enter the Resource Group name:" &&
read resourceGroupName &&
echo "Enter the storage account name:" &&
read storageAccountName &&
az lock create --name LockSite --lock-type CanNotDelete --resource-group $resourceGroupName --resource-name $storageAccountName --resource-type Microsoft.Storage/storageAccounts 
```

The following script gets all locks for a storage account:

```azurecli-interactive
echo "Enter the Resource Group name:" &&
read resourceGroupName &&
echo "Enter the storage account name:" &&
read storageAccountName &&
az lock list --resource-group $resourceGroupName --resource-name $storageAccountName --resource-type Microsoft.Storage/storageAccounts --parent ""
```

### Tag resources

Tagging helps you organize your resource group and resources logically. For information, see Using tags to organize your Azure resources.

### Manage access to resources

Azure role-based access control (Azure RBAC) is the way that you manage access to resources in Azure.

To learn Azure Resource Manager, see Azure Resource Manager overview.

To learn the Resource Manager template syntax, see Understand the structure and syntax of Azure Resource Manager templates.

To learn how to develop templates, see the step-by-step tutorials.

To view the Azure Resource Manager template schemas, see template reference.

## Manage resource groups CLI

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/management/manage-resource-groups-cli.md)

### Manage Azure resource groups by using Azure CLI

Learn how to use Azure CLI with Azure Resource Manager to manage your Azure resource groups.

### Prerequisites

Azure CLI.

An authenticated account. After installing Azure CLI, sign in for the first time.

### What is a resource group

A resource group is a container that holds related resources for an Azure solution. The resource group can include all the resources for the solution, or only those resources that you want to manage as a group. You decide how to add resources to resource groups based on what makes the most sense for your organization. Generally, add resources that share the same lifecycle to the same resource group so you can easily deploy, update, and delete them as a group.

The resource group stores metadata about the resources. When you specify a location for the resource group, you're specifying where that metadata is stored. For compliance reasons, you might need to ensure that your data is stored in a particular region.

### Create resource groups

To create a resource group, use az group create.

```azurecli-interactive
az group create --name demoResourceGroup --location westus
```

### List resource groups

To list the resource groups in your subscription, use az group list.

```azurecli-interactive
az group list
```

To get one resource group, use az group show.

```azurecli-interactive
az group show --name exampleGroup
```

### Delete resource groups

To delete a resource group, use az group delete.

### Deploy resources

You can deploy Azure resources by using Azure CLI, or by deploying an Azure Resource Manager (ARM) template or Bicep file.

### Deploy resources by using an ARM template or Bicep file

To deploy an ARM template or Bicep file, use az deployment group create.

```azurecli-interactive
az deployment group create --resource-group exampleGroup --template-file storage.bicep
```

### Lock resource groups

Locking prevents other users in your organization from accidentally deleting or modifying critical resources.

To prevent a resource group and its resources from being deleted, use az lock create.

```azurecli-interactive
az lock create --name LockGroup --lock-type CanNotDelete --resource-group exampleGroup
```

To get the locks for a resource group, use az lock list.

```azurecli-interactive
az lock list --resource-group exampleGroup
```

To delete a lock, use az lock delete.

### Tag resource groups

You can apply tags to resource groups and resources to logically organize your assets. For information, see Using tags to organize your Azure resources.

### Export resource groups to templates

To assist with creating ARM templates, you can export a template from existing resources.

### Manage access to resource groups

To manage access to a resource group, use Azure role-based access control (Azure RBAC).

To manage Azure resources, see Manage Azure resources by using Azure CLI.

## Azure subscription service limits

[Source · MicrosoftDocs/azure-docs](https://github.com/MicrosoftDocs/azure-docs/blob/main/articles/azure-resource-manager/management/azure-subscription-service-limits.md)

### Azure subscription and service limits, quotas, and constraints

This document lists some of the most common Microsoft Azure limits, which are also sometimes called quotas.

The Azure pricing page provides details for specific services; for example, Windows Virtual Machines.

You can also use the Azure pricing calculator to estimate your costs.

### How to manage limits

Some services have adjustable limits. &gt; &gt; When the limit can be adjusted, the tables include Default limit and Maximum limit headers. The limit can be raised above the default limit but not above the maximum limit. Some services with adjustable limits use different headers with information about adjusting the limit. &gt; &gt; When a service doesn't have adjustable limits, the following tables use the header Limit without any additional information about adjusting the limit. In those cases, the default and the maximum limits are the same. &gt; &gt; If you want to raise the limit or quota above the default limit, open an online customer support request at no charge. &gt; &gt; The terms *soft limit* and *hard limit* are often used informally to describe the current, adjustable limit (soft limit) and the maximum limit (hard limit). If a limit isn't adjustable, there won't be a soft limit but only a hard limit.

Free Azure trial subscriptions aren't eligible for limit or quota increases. If you have this type of subscription, you can upgrade to a Pay-as-you-go one.

Some limits are managed at a regional level. You decide what your quotas must be for your workload in any one region, and then request that amount for each region into which you want to deploy.

To request a quota increase with support for vCPUs, you decide how many vCPUs to use in which regions.

You then request an increase in vCPU quotas for the amounts and regions that you want.

If you need to use 30 vCPUs in West Europe to run your application there, you specifically request 30 vCPUs in West Europe.

Your vCPU quota doesn't increase in any other region; only West Europe has the 30-vCPU quota.

### Azure management group limits

The following limits apply to Azure management groups.

### Azure subscription limits

The following limits apply when you use Azure Resource Manager and Azure resource groups.

1You can apply up to 50 tags directly to a subscription. Within the subscription, each resource or resource group is also limited to 50 tags. However, the subscription can contain an unlimited number of tags that are dispersed across resources and resource groups.

2Resource Manager returns a list of tag name and values in the subscription only when the number of unique tags is 80,000 or less. A unique tag is defined by the combination of resource ID, tag name, and tag value. For example, two resources with the same tag name and value would be calculated as two unique tags. You still can find a resource by tag when the number exceeds 80,000.

3Deployments are automatically deleted from the history as you near the limit.

Note that subscription IDs must be non-empty GUIDs.

### Azure API Management limits

Resource limits in API Management classic and v2 tiers

Resource limits in API Management workspaces

Resource limits in developer portal in API Management v2 tiers

### Limits - API Management classic and v2 tiers

The following limits are introduced starting March 2026. Services in the classic tiers that surpass the revised limits are allowed to keep their existing capacity.

### Azure AI Search limits

Free: Multitenant service that's shared with other Azure subscribers and helps with evaluations and small development projects

Basic: Provides dedicated computing resources for production workloads at a smaller scale and with up to three replicas for highly available query workloads

Standard: Includes S1, S2, S3, and S3 High Density; is for larger production workloads; multiple levels exist within the Standard tier for you to choose a resource configuration that best matches your workload profile

Limits per search service

### Azure Chaos Studio limits

For Chaos Studio Workspaces, see Chaos Studio Workspaces limitations. For Experiments (classic), see Service limits for Experiments (classic).

### Azure Load Testing limits

For Azure Load Testing limits, see Service limits in Azure Load Testing.

### Azure Monitor limits

For Azure Monitor limits, see Azure Monitor service limits.

### Azure RBAC limits

The following limits apply to Azure role-based access control (Azure RBAC).

### Azure Storage limits

Standard storage account limits

Azure Storage resource provider limits

Azure Blob Storage limits

Azure Queue storage limits

Azure Table storage limits

### Classic deployment model limits

The following limits apply if you use a classic deployment model instead of the Azure Resource Manager deployment model.

### Azure Container Registry limits

The following table details the features and limits of the Basic, Standard, and Premium Azure Container Registry service tiers.

### Azure Digital Twins limits

Some areas of this service have adjustable limits, and others do not. The following tables use the *Adjustable?* column to represent this condition. When the limit can be adjusted, the *Adjustable?* value is *Yes*.

### Azure Media Services v2 (legacy)

For limits specific to Media Services v2 (legacy), see [Media Services v2 (legacy)]

### Azure Application Gateway limits

The following table applies to v1, v2, Standard, and WAF SKUs unless otherwise stated. !INCLUDE [application-gateway-limits]

### Azure VPN Gateway limits

Unless stated otherwise, the following limits apply to Azure VPN Gateway resources and virtual network gateways.

### Azure SQL Database limits

Overview of Azure SQL Managed Instance resource limits

Resource limits for single databases using the vCore purchasing model

Resource limits for elastic pools using the vCore purchasing model

The maximum number of private endpoints per Azure SQL Database logical server is 250.

### Azure disk encryption sets

Each region and subscription supports up to 5,000 disk encryption sets. Contact Azure support to increase the quota.

### Azure Compute Gallery limits

100 compute galleries per subscription and per region

1,000 image definitions per subscription and per region

10,000 image versions per subscription and per region

### Managed Run Command limit

The maximum allowed Managed Run Commands is currently limited to 25.

Understand Azure Limits and Increases

Sizes for virtual machines in Azure

Sizes for Cloud Services (classic)

Naming rules and restrictions for Azure resources

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- MicrosoftDocs/azure-docs contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
