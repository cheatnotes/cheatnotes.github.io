# n8n Cheat Sheet

Validate model classifications in an n8n Code node, preserve item links and route uncertain answers to review.

Use the JavaScript Code node in Run Once for All Items mode. Each input item should contain a label and numeric confidence. The companion Node.js test provides sample inputs without needing an n8n account.

## n8n commands

Use the self-hosted n8n server CLI v2 with a disposable local instance. Commands run under the server identity. Workflow files may contain private sample data. Use Node for local checks or paste the JavaScript into a Code node set to Run Once for All Items.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://docs.n8n.io/hosting/cli-commands/) · 31 commands

### Prepare the workspace

**Check** · Use a Node.js version supported by your installed n8n release.

```bash
node --version
```

**Check** · Check which package manager will resolve the self-hosted CLI.

```bash
npm --version
```

**Check** · Look up supported runtime versions before installing.

```bash
npm view n8n engines
```

**Check** · Check the published package version against your deployment plan.

```bash
npm view n8n version
```

**Change** · Install the self-hosted CLI in a user-owned Node environment after reviewing the selected release.

```bash
npm install -g n8n
```

**Check** · Confirm which n8n release the shell resolves.

```bash
n8n --version
```

**Check** · Inspect commands supported by the installed server package.

```bash
n8n --help
```

**Check** · Locate the installed package without listing the whole dependency tree.

```bash
npm list -g n8n --depth=0
```

**Check** · Identify PATH conflicts between local and global installations.

```bash
command -v n8n
```

**Change** · Restrict newly created workflow exports in this Bash session to the owner.

```bash
umask 077
```

### Run the three included examples

**Check** · Check syntax before running the normalize.js example. This does not execute application logic.

```bash
node --check normalize.js
```

**Check** · Normalize incoming items. The local fixture produces a lowercase label and an index linking it to the first input.

```bash
node normalize.js
```

**Check** · Check syntax before running the route.js example. This does not execute application logic.

```bash
node --check route.js
```

**Check** · Route uncertain predictions. The first sample is accepted and the second goes to review.

```bash
node route.js
```

**Check** · Check syntax before running the dedupe.js example. This does not execute application logic.

```bash
node --check dedupe.js
```

**Check** · Deduplicate within a batch. Only the first occurrence of each nonempty ID remains.

```bash
node dedupe.js
```

### Local operation

**Change** · Start the editor on loopback using the default database configuration.

```bash
N8N_LISTEN_ADDRESS=127.0.0.1 n8n start
```

**Change** · Use an alternate port for a separate lab session.

```bash
N8N_LISTEN_ADDRESS=127.0.0.1 N8N_PORT=5680 n8n start
```

**Check** · Check liveness of the default local editor process.

```bash
curl -fsS http://127.0.0.1:5678/healthz
```

**Check** · Verify that the service is ready to handle requests.

```bash
curl -fsS http://127.0.0.1:5678/healthz/readiness
```

**Check** · Identify workflows in the selected instance before exporting.

```bash
n8n list:workflow
```

**Change** · Execute a reviewed test workflow once. Its external actions can be real.

```bash
n8n execute --id "$WORKFLOW_ID"
```

### Versions and backups

**Change** · Save one current workflow definition in a private directory.

```bash
n8n export:workflow --id="$WORKFLOW_ID" --output=workflow.json
```

**Change** · Capture the active version separately from draft changes.

```bash
n8n export:workflow --id="$WORKFLOW_ID" --published --output=published.json
```

**Change** · Retrieve one historical version for comparison.

```bash
n8n export:workflow --id="$WORKFLOW_ID" --version="$VERSION_ID" --output=prior.json
```

**Change** · Export workflow definitions into separate files for a controlled restore test.

```bash
n8n export:workflow --backup --output=backups/
```

**Change** · Import a reviewed definition into a disposable instance. A matching ID can overwrite existing work.

```bash
n8n import:workflow --input=workflow.json
```

**Change** · Restore a reviewed directory of exports in an isolated environment.

```bash
n8n import:workflow --separate --input=backups/
```

**Change** · Publish the reviewed draft. Check connected triggers and credentials first.

```bash
n8n publish:workflow --id="$WORKFLOW_ID"
```

**Change** · Activate a specific historical version after validating its integrations.

```bash
n8n publish:workflow --id="$WORKFLOW_ID" --versionId="$VERSION_ID"
```

**Change** · Stop future production triggers for one workflow during maintenance.

```bash
n8n unpublish:workflow --id="$WORKFLOW_ID"
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

### 1. Normalize incoming items

Run this file with Node.js or paste it into an n8n Code node in Run Once for All Items mode. The fallback supplies a test item when $input is absent. Keep pairedItem so downstream expressions can trace each result.

Save as normalize.js and run node normalize.js.

```javascript
const local = typeof $input === "undefined";
const items = local ? [{json: {label: " Billing "}}] : $input.all();
const result = items.map(({json}, i) => ({
  json: {...json, label: String(json.label ?? "").trim().toLowerCase()},
  pairedItem: {item: i}
}));
if (local) console.log(JSON.stringify(result));
return result;
```

> **Expected result** · The local fixture produces a lowercase label and an index linking it to the first input.

### 2. Route uncertain predictions

Check the type, range and finiteness of each confidence score before assigning a destination. Invalid and missing scores go to review. Follow this Code node with a Switch node on the route field.

Save as route.js and run node route.js.

```javascript
const local = typeof $input === "undefined";
const source = local ? [{json:{score:0.93}}, {json:{score:null}}] : $input.all();
const output = source.map(({json}, i) => {
  const s = json.score;
  const ok = Number.isFinite(s) && s >= 0.85 && s <= 1;
  return {json: {...json, route: ok ? "accept" : "review"},
          pairedItem: {item:i}};
});
if (local) console.log(output.map(x => x.json.route));
return output;
```

> **Expected result** · The first sample is accepted and the second goes to review.

### 3. Deduplicate within a batch

A Set tracks IDs for the current execution only. Use persistent storage for cross-execution idempotency. Preserve the original input index when dropping duplicates.

Save as dedupe.js and run node dedupe.js.

```javascript
const local = typeof $input === "undefined";
const rows = local ? ["A", "A", "B"].map(id => ({json:{id}})) : $input.all();
const seen = new Set();
const output = [];
rows.forEach(({json}, index) => {
  const id = String(json.id ?? "").trim();
  if (!id || seen.has(id)) return;
  seen.add(id);
  output.push({json, pairedItem:{item:index}});
});
if (local) console.log(output.map(x => x.json.id));
return output;
```

> **Expected result** · Only the first occurrence of each nonempty ID remains.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `$input.all()` | Read every incoming item |
| `json` | Item payload |
| `pairedItem` | Link output to source |
| `Code node` | Transform workflow data |
| `IF node` | Branch on a condition |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Run the local checks from that folder.

## Worked example

### `route.js`

```javascript
const allowed = new Set(["billing", "support"]);
return $input.all().map((item, index) => {
  const {label, confidence} = item.json;
  const valid = allowed.has(label) &&
    Number.isFinite(confidence) &&
    confidence >= 0 && confidence <= 1;
  const route = valid && confidence >= 0.8 ? label : "review";
  return {
    json: {route, valid, sourceId: item.json.id ?? index},
    pairedItem: {item: index}
  };
});
```

Paste the entire file into the Code node. Its top-level return belongs to the workflow runtime. Connect an IF node and compare the expression `{{ $json.route }}` with review. Keep external actions disconnected while testing.

## Verify the result

### `check.js`

```javascript
const fs = require("node:fs");
const assert = require("node:assert/strict");
const code = fs.readFileSync("route.js", "utf8");
const route = new Function("$input", code);
const rows = [
  {label:"billing", confidence:0.8},
  {label:"support", confidence:0.6},
  {label:"other", confidence:1},
  {label:"billing", confidence:"0.9"}
];
const output = route({all: () => rows.map(json => ({json}))});
assert.deepEqual(output.map(x => x.json.route),
                 ["billing", "review", "review", "review"]);
assert.equal(output[3].pairedItem.item, 3);
console.log(output.map(x => x.json));
```

```bash
node check.js
```

Run this test with Node.js 20 or newer using only the included local source. A low score can be valid and still require review. A quoted number is deliberately rejected.

## Practice exercise

Add a reason field distinguishing malformed input from low confidence. Test the boundary at 0.8 and a score above 1.

## Troubleshooting

**One output instead of many** — Check the Code node mode and return the complete array.

**Broken item references** — When filtering or sorting, preserve the original input index in pairedItem before reordering.

## Official documentation

[n8n reference](https://docs.n8n.io/code/code-node/)


## Practice lab

### A result is paired with the wrong ticket

Feed the workflow three records with distinct IDs. Filter one out and sort the remaining two by confidence. Verify the source ID and paired item index on both paths. Test malformed model output independently of a low but valid score.

## Workflow design and evaluation

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Getworkflowstaticdata · Pagination · Define custom variables

### Getworkflowstaticdata

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/getworkflowstaticdata.md)

#### getWorkflowStaticData(type)

This gives access to the static workflow data.

For persisting data between executions, consider data tables. They work in test executions and don't require a Code node. Refer to Use a data table instead.

Static data isn't available when testing workflows. The workflow must be published and called by a trigger or webhook to save static data.

This feature may behave unreliably under high-frequency workflow executions.

You can save data directly in the workflow. This data should be small.

As an example: you can save a timestamp of the last item processed from an RSS feed or database. It will always return an object. Properties can then read, delete or set on that object. When the workflow execution succeeds, n8n checks automatically if the data has changed and saves it, if necessary.

There are two types of static data, global and node. Global static data is the same in the whole workflow. Every node in the workflow can access it. The node static data is unique to the node. Only the node that set it can retrieve it again.

You can only use static data in the JavaScript Code node. The Python Code node doesn't provide it.

#### Use a data table instead

Data tables store data inside n8n without a Code node, and they keep their data when you test a workflow.

Add a Data Table node at the start of your workflow, using the Get row operation to read the stored value.

Reference the value in later nodes with an expression, such as ` `.

Add a second Data Table node at the end of your workflow, using the Upsert row operation to write the new value.

Unlike static data, you can't read data table values directly in an expression or in the Code node. Read the row with a Data Table node first, then reference that node's output.

### Pagination

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/code-in-n8n/cookbook/http-request-node/pagination.md)

#### Pagination in the HTTP Request node

The HTTP Request node supports pagination. This page provides some example configurations, including using the HTTP node variables.

Refer to HTTP Request

#### Enable pagination

In the HTTP Request node, select Add Option &gt; Pagination.

#### Use a URL from the response to get the next page using $response

Set Pagination Mode to Response Contains Next URL. n8n displays the parameters for this option.

#### Get the next page by number using $pageCount

Set Pagination Mode to Update a Parameter in Each Request.

Set Type to Query.

Enter the Name of the query parameter. This depends on your API and is usually described in its documentation. For example, some APIs use a query parameter named `page` to set the page. So Name would be `page`.

Hover over Value and toggle Expression on.

`$pageCount` is the number of pages the HTTP Request node has fetched. It starts at zero. Most API pagination counts from one (the first page is page one). This means that adding `+1` to `$pageCount` means the node fetches page one on its first loop, page two on its second, and so on.

#### Navigate pagination through body parameters

Set the HTTP Request Method to POST

Select Body in the Type parameter.

Enter the Name of the body parameter. This depends on the API you're using. `page` is a common key name.

#### Set the page size in the query

Select Send Query Parameters in main node parameters (this is the parameters you see when you first open the node, not the settings within options).

Enter the Name of the query parameter. This depends on your API. For example, a lot of APIs use a query parameter named `limit` to set page size. So Name would be `limit`.

### Define custom variables

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/code-in-n8n/define-custom-variables.md)

#### Custom variables

Only instance owners and admins can create variables.

Custom variables are read-only variables that you can use to store and reuse values in n8n workflows.

Variable scope and availability

Global variables are available to everyone on your n8n instance, across all projects.

Project-scoped variables are available from n8n 1.118.0. Previous versions only support global variables accessible from the left side menu.

#### Create variables

You can access the Variables tab from either the overview page or a specific project.

On the Variables tab, select Add Variable.

Enter a Key and Value. The maximum key length is 50 characters, and the maximum value length is 1000 characters. n8n limits the characters you can use in the key and value to lowercase and uppercase letters, numbers, and underscores (`A-Z`, `a-z`, `0-9`, `_`).

Global: The variable is available across all projects in the n8n instance.

Project: The variable is available only within a specific project (you can select which project).

When creating from a project page, the scope is automatically set to that project.

Select Save. The variable is now available for use in workflows according to its scope.

#### Edit and delete variables

On the Variables tab, hover over the variable you want to change.

Select Edit or Delete.

#### Use variables in workflows

You can access variables in the Code node and in expressions :

```javascript
// Access a variable
$vars.<variable-name>
```

All variables are strings.

During workflow execution, n8n replaces the variables with the variable value. If the variable has no value, n8n treats its value as `undefined`. Workflows don't automatically fail in this case.

When a project-scoped variable has the same key as a global variable, the project-scoped variable value takes precedence and overrides the global variable value within that project's workflows.

Variables are read-only. You must use the UI to change the values. If you need to set and access custom data within your workflow, use Workflow static data.

## Convert to sub workflows · Loop · Langchain in n8n

### Convert to sub workflows

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/flow-logic/convert-to-sub-workflows.md)

#### Sub-workflow conversion

Sub-workflow conversion is available from n8n 1.97.0.

Use sub-workflow conversion to refactor your workflows into reusable parts, as part of your workflow's flow logic. Expressions referencing other nodes are automatically updated and added as parameters in the Execute Workflow Trigger node.

#### Selecting nodes for a sub-workflow

To convert part of a workflow to a sub-workflow, you must select the nodes in the original workflow that you want to convert.

Must not include trigger nodes.

Only a single node in the selection can have incoming connections from nodes *outside* of the selection.

That node can have multiple incoming connections, but only a single input *branch* (which means it can't be a Merge node for example).

That node can't have incoming connections from other nodes in the selection.

Only a single node in the selection can have outgoing connections to nodes *outside* of the selection.

That node can have multiple outgoing connections, but only a single output branch (it can't be an If node for example).

That node can't have outgoing connections to other nodes in the selection.

The selection must include all nodes between the input and output nodes.

#### How to convert part of a workflow to a sub-workflow

Select the desired nodes on the canvas. Right-click the canvas background and select Convert to sub-workflow.

#### Things to keep in mind

You must set type constraints for input and output manually: By default, sub-workflow input and output allow all types. You can set expected types in sub-workflow's Execute Sub-workflow Trigger node and Edit Fields (set) node (labeled as Return and only included if the sub-workflow has outputs).

Limited support for AI nodes: When dealing with sub-nodes like AI tools, you must select them all and may need to duplicate any nodes shared with other AI Agents before conversion.

### Loop

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/flow-logic/loop.md)

#### Looping in n8n

Looping is useful when you want to process multiple items or perform an action repeatedly, such as sending a message to every contact in your address book. n8n handles this repetitive processing automatically, meaning you don't need to specifically build loops into your workflows. There are some nodes where this isn't true.

Looping is one part of n8n's flow logic, alongside splitting and merging data streams, and waiting between executions.

#### Using loops in n8n

n8n nodes take any number of items as input, process these items, and output the results. You can think of each item as a single data point, or a single row in the output table of a node.

Connect the Slack node to the Customer Datastore node.

You would receive five messages: one for each item.

This is how you can process multiple items without having to explicitly connect nodes in a loop.

#### Executing nodes once

For situations where you don't want a node to process all received items, for example sending a Slack message only to the first customer, you can do so by toggling the Execute Once parameter in the Settings tab of that node This setting is helpful when the incoming data contains multiple items and you want to only process the first one.

#### Creating loops

n8n typically handles the iteration for all incoming items. However, there are certain scenarios where you will have to create a loop to iterate through all items. Refer to Node exceptions for a list of nodes that don't automatically iterate over all incoming items.

#### Loop until a condition is met

To create a loop in an n8n workflow, connect the output of one node to the input of a previous node. Add an IF node to check when to stop the loop.

### Langchain in n8n

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/integrate-ai/langchain-in-n8n.md)

n8n's AI nodes use LangChain's JavaScript framework. Each node is configurable: choose your own agent, LLM, memory, and other components. You can connect any other n8n node to your LangChain nodes as normal, so you can combine LangChain logic with any other data source or service n8n supports.

#### How LangChain concepts map to n8n nodes

n8n represents most LangChain concepts as cluster nodes: a root node that defines the cluster's main functionality, with one or more sub-nodes attached to extend it.

Memory sub-nodes only attach to the AI Agent root node. Unlike LangChain, none of n8n's chain nodes support memory, so they can't reference earlier messages in a conversation. If your workflow needs to do that, use an agent instead of a chain.

The examples above aren't exhaustive. For the full, up-to-date list of nodes in each category, browse the root nodes and sub-nodes libraries. n8n also provides the Chat Trigger node to start a workflow from a chat message, and the LangChain Code node, which lets you write LangChain JavaScript code directly for functionality that doesn't have a dedicated n8n node yet.

#### Use LangSmith with a self-hosted n8n instance

LangSmith is a developer platform from the LangChain team. Connect a self-hosted n8n instance to LangSmith to record and monitor n8n executions, the same way you'd trace a LangChain application.

It isn't available on n8n Cloud.

Log in to LangSmith and get your API key.

LangSmith creates a project named default after n8n sends its first trace, unless you set `LANGCHAIN_PROJECT` to a different name. Every trace then goes to that project instead. Traces can arrive with a short delay, because `LANGCHAIN_CALLBACKS_BACKGROUND` uploads them asynchronously by default. Set it to `false` for synchronous uploads when you're debugging.

## Fix common issues · Run quick evaluations · Understand why to test

### Fix common issues

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues.md)

#### Combining multiple triggers

If you have another trigger in the workflow already, you have two potential starting points: that trigger and the evaluation trigger. To make sure your workflow works as expected no matter which trigger executes, you will need to merge these branches together.

Logic to merge two trigger branches together so that they have the same data format and can be referenced from a single node.

Execute the other trigger.

Open it and navigate to the JSON view of its output pane.

Insert an Edit Fields (Set) node after the evaluation trigger and connect them together.

Change its mode to JSON.

Paste your data into the 'JSON' field, removing the `[` and `]` on the first and last lines.

Switch the field type to Expression.

Map in the data from the trigger by dragging it from the input pane.

For strings, make sure to replace the entire value (including the quotes) and add `.toJsonString()` to the end of the expression.

Merge the branches using a 'No-op' node: Insert a No-op node and wire both the other trigger and the Set node up to it. The 'No-op' node just outputs whatever input it receives.

Reference the 'No-op' node outputs in the rest of the workflow: Since both paths will flow through this node with the same format, you can be sure that your input data will always be there.

#### Avoiding evaluation breaking the chat

n8n's internal chat reads the output data of the last executed node in the workflow. After adding an evaluation node with the 'set outputs' operation, this data may not be in the expected format, or even contain the chat response.

The solution is to add an extra branch coming out of your agent. Lower branches execute later in n8n, which means any node you attach to this branch will execute last. You can use a no-op node here since it only needs to pass the agent output through.

### Run quick evaluations

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations.md)

#### Light evaluations

Self-hosted: Registered Community, Business, Enterprise

When building your workflow, you often want to test it with a handful of examples to get a sense of how it performs and make improvements. At this stage of workflow development, looking over workflow outputs for each example is often enough. The benefits of setting up more formal scoring or metrics don't yet justify the effort.

Light evaluation allows you to run the examples in a test dataset through your workflow one-by-one, writing the outputs back to your dataset. You can then examine those outputs next to each other, and visually compare them to the expected outputs (if you have them).

#### How it works

Credentials for Google Sheets

Evaluations use data tables or Google Sheets to store the test dataset. To use Google Sheets as a dataset source, configure a Google Sheets credential.

Light evaluations take place in the 'Editor' tab of your workflow, although you’ll find instructions on how to set it up in the 'Evaluations' tab.

Wire the dataset up to the workflow

Write workflow outputs back to dataset

The following explanation will use a sample workflow that assigns a category and priority to incoming support tickets.

#### 1. Create a dataset

(Optional) The expected or correct workflow output

Leave the actual output column or columns blank, since you'll be filling them during the evaluation.

#### Insert an evaluation trigger to pull in your dataset

Each time the evaluation trigger runs, it will output a single item representing one row of your dataset.

Clicking the 'Evaluate all' button to the left of the evaluation trigger will run your workflow multiple times in sequence, once for each row in your dataset. This is a special behavior of the evaluation trigger.

### Understand why to test

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test.md)

Evaluation is a crucial technique for checking that your AI workflow is reliable. It can be the difference between a flaky proof of concept and a solid production workflow. It's important both in the building phase and after deploying to production.

The foundation of evaluation is running a test dataset through your workflow. This dataset contains multiple test cases. Each test case contains a sample input for your workflow, and often includes the expected output(s) too.

Test your workflow over a range of inputs so you know how it performs on edge cases

Make changes with confidence without inadvertently making things worse elsewhere

Compare performance across different models or prompts

AI models are fundamentally different than code. Code is deterministic and you can reason about it. This is difficult to do with LLMs, since they're black boxes. Instead, you must *measure* LLM output by running data through them and observing the output.

You can only build confidence that your model performs reliably after you have run it over multiple inputs that accurately reflect all the edge cases that it will have to deal with in production.

#### Light evaluation (pre-deployment)

Building a clean, comprehensive dataset is hard. In the initial building phase, it often makes sense to generate just a handful of examples. These can be enough to iterate the workflow to a releasable state (or a proof of concept). You can visually compare the results to get a sense of the workflow's quality, without setting up formal metrics.

#### Metric-based evaluation (post-deployment)

Once you deploy your workflow, it's easier to build a bigger, more representative dataset from production executions. When you discover a bug, you can add the input that caused it to the dataset. When fixing the bug, it's important to run the whole dataset over the workflow again as a regression test to check that the fix hasn't inadvertently made something else worse.

## Retrieve relevant context / Configure workflow settings

### Retrieve relevant context

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/integrate-ai/understand-ai-components/retrieve-relevant-context.md)

#### RAG in n8n

RAG (Retrieval-Augmented Generation) in n8n grounds AI answers in your own data: you insert documents into a vector store, then query it from an AI agent or directly.

#### What is RAG

Retrieval-Augmented Generation (RAG) is a technique that improves AI responses by combining language models with external data sources. Instead of relying solely on the model's internal training data, RAG systems retrieve relevant documents to ground responses in up-to-date, domain-specific, or proprietary knowledge. RAG workflows typically rely on vector stores to manage and search this external data efficiently.

A vector store is a special database designed to store and search high-dimensional vectors: numerical representations of text, images, or other data. When you upload a document, the vector store splits it into chunks and converts each chunk into a vector using an embedding model.

You can query these vectors using similarity searches, which construct results based on *semantic meaning*, rather than keyword matches. This makes vector stores a powerful foundation for RAG and other AI systems that need to retrieve and reason over large sets of knowledge.

#### How to use RAG in n8n

Start with a RAG template

👉 Try out RAG in n8n with the RAG Starter Template. The template includes two ready-made workflows: one for uploading files and one for querying them.

#### Inserting data into your vector store

Add the nodes needed to fetch your source data.

Insert a Vector Store node (e.g. the Simple Vector Store) and choose the Insert Documents operation.

Select an embedding model, which converts your text into vector embeddings. Consult the FAQ

Character Text Splitter: splits by character length.

Recursive Character Text Splitter: recursively splits by Markdown, HTML, code blocks or simple characters (recommended for most use cases).

### Store and search data with vectors

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors.md)

A vector database is a type of database that stores data as high-dimensional vectors, which are mathematical representations of features or attributes. (source)

This enables fast and accurate similarity searches. With a vector database, instead of using conventional database queries, you can search for relevant data based on semantic and contextual meaning.

#### A simplified example

A vector database could store the sentence "n8n is a source-available automation tool that you can self-host", but instead of storing it as text, the vector database stores an array of dimensions (numbers between 0 and 1) that represent its features. This doesn't mean turning each letter in the sentence into a number. Instead, the vectors in the vector database describe the sentence.

This example is very simplified

In practice, vectors are far more complex. A vector can range in size from tens to thousands of dimensions. The dimensions don't have a one-to-one relationship to a single feature, so you can't translate individual dimensions directly into single concepts. This example gives an approximate mental model, not a true technical understanding.

#### Demonstrating the power of similarity search

Qdrant provides vector search demos to help users understand the power of vector databases. The food discovery demo shows how a vector store can help match pictures based on visual similarities.

This demo uses data from Delivery Service. Users may like or dislike the photo of a dish, and the app will recommend more similar meals based on how they look. It's also possible to choose to view results from the restaurants within the delivery radius. (source)

For full technical details, refer to the Qdrant demo-food-discovery GitHub repository.

#### Embeddings, retrievers, text splitters, and document loaders

Document loaders and text splitters: document loaders pull in documents and data, and prepare them for embedding. Document loaders can use text splitters to break documents into chunks.

### Configure workflow settings

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/manage-workflows/configure-workflow-settings.md)

You can customize workflow behavior for individual workflows using workflow settings.

#### Access workflow settings

Select the Workflow menu in the upper-right corner.

Select Settings. n8n opens the Workflow settings modal.

#### Execution order

v1 (recommended) executes each branch in turn, completing one branch before starting another. n8n orders the branches based on their position on the canvas, from topmost to bottommost. If two branches are at the same height, the leftmost branch executes first.

v0 (legacy) executes the first node of each branch, then the second node of each branch, and so on.

#### Error Workflow (to notify when this one errors)

Select a workflow to trigger if the current workflow fails. See error workflows for more details.

#### This workflow can be called by

Choose which other workflows can call this workflow.

#### Timezone

Sets the timezone for this workflow. The timezone setting is important for the Schedule Trigger node.

Set a n8n Cloud instance timezone

Configure the timezone for self-hosted instances

If you don't configure the workflow or instance timezone, n8n defaults to the EDT (New York) timezone.

#### Save failed production executions

Whether n8n should save failed executions for published workflows.

#### Save successful production executions

Whether n8n should save successful executions for published workflows.

#### Save manual executions

Whether n8n should save executions for workflows started by the user in the editor.

#### Save execution progress

Whether n8n should save execution data for each node.

If set to Save, the workflow resumes from where it stopped in case of an error. This may increase latency.

#### Timeout Workflow

Whether n8n should cancel the current workflow execution after a certain amount of time elapses.

When enabled, the Timeout After option appears. Here, you can set the time (in hours, minutes, and seconds) after which the workflow should timeout. For n8n Cloud users, n8n enforces a maximum available timeout for each plan.

#### Redact production execution data

Controls whether n8n redacts execution data from production (non-manually triggered) executions. When set to Redact, n8n hides the input and output data of each node and replaces it with a redacted indicator.

## Favorite items · Share with others · Workflow reviews

### Favorite items

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/manage-workflows/favorite-items.md)

You can favorite workflows, folders, projects, and data tables to pin them for quick access. Favoriting an item adds it to a Favorites section in the left menu, so you don't have to search or browse for the items you use most.

Favorites are personal to each user. Favoriting an item doesn't change who can view or edit it, and doesn't affect other users' favorites.

#### Favorite an item

To favorite an item, select its three-dot menu, then select Favorite. To remove it from your favorites, select the same three-dot menu, then select Unfavorite.

Workflows: Next to a workflow on the Workflows list, or in the top header while the workflow is open.

Folders: Next to a folder on the Workflows list.

Data tables: Next to a data table on the Data tables list.

Projects: Next to a project on the Workflows list. Team projects also have a star icon in the project header, which you can select instead.

Star icon only appears for team projects

The star icon in the project header only appears when you open a team project. To favorite your personal project, use its three-dot menu instead.

#### View your favorites

n8n lists your favorites in a Favorites section in the left menu, grouped by item type: projects, folders, workflows, then data tables. Select an item to open it, or select x next to an item to remove it from your favorites without opening it.

The Favorites section only appears in the left menu after you favorite at least one item. There's no dedicated favorites page, and currently no way to search, sort, or filter within the list.

#### Limits

You can favorite up to 200 items in total. If you reach this limit, remove an existing favorite before you add a new one.

n8n automatically removes a favorite when someone deletes the underlying item. If you lose access to a favorited item, for example if someone removes you from its project, it stops appearing in your favorites list until you regain access.

### Share with others

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/manage-workflows/share-with-others.md)

#### Workflow sharing

Workflow sharing gives other users of your instance editor access to a workflow with least privilege: editors can't share or delete it, or edit nodes using unshared credentials.

Workflow sharing allows you to share workflows between users of the same n8n instance.

Users can share workflows they created. Instance owners, and users with the admin role, can view and share all workflows in the instance. Refer to Instance roles

#### Share a workflow

Open the workflow you want to share.

In Add users, find and select the users you want to share with.

This is intended behavior, and it means that the workflow is shared with everyone inside that specific project. Instead of adding the user directly to the workflow, you need to add the user to the project in which the workflow is located.

#### View shared workflows

Workflows shared with you.

If you log in as the instance owner or admin: all workflows in the instance.

Other projects: all workflows in the project.

#### Workflow roles and permissions

There are two workflow roles: creator and editor. The creator is the user who created the workflow. Editors are other users with access to the workflow.

You can't change the workflow owner, except when deleting the user.

Workflow sharing allows editors to use all credentials used in the workflow. This includes credentials that aren't explicitly shared with them using credential sharing.

#### Node editing restrictions with unshared credentials

Sharing in n8n works on the principle of least privilege. This means that if a user shares a workflow with you, but they don't share their credentials, you can't edit the nodes within the workflow that use those credentials. You can view and run the workflow, and edit nodes that don't use unshared credentials.

### Workflow reviews

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/manage-workflows/workflow-reviews.md)

Workflow reviews are available from n8n 2.37.0. An instance admin must enable the feature in Instance settings &gt; Policies.

Workflow reviews are in Preview and may change before general availability. Avoid relying on them in production workflows.

Workflow reviews let your team approve a specific workflow version before it's published. From the Publish menu, choose Submit for review instead of publishing directly, and assign a reviewer. On approval, n8n publishes that version automatically.

Reviews are optional after you enable the feature, unless an admin requires them for the instance or the project (see Require reviews). Where reviews are optional, you can still publish directly unless that workflow already has an open review.

n8n doesn't send email or other external notifications when you assign a reviewer or when a reviewer requests changes. Check Inbox in the left menu for requests that need your attention.

#### How reviews work

A review is tied to one saved version of a workflow, the *pinned version*. You can keep editing while a review is open. New saves create newer versions and don't change the pinned version until someone submits those changes to the review.

#### What a review covers

A review covers the contents of one workflow: its nodes and connections, as captured in the pinned saved version. The visual diff and the approval only apply to those contents.

Workflow settings, such as the timezone, error workflow, and execution order.

Credentials the workflow uses.

Sub-workflows the workflow calls. Each sub-workflow is its own workflow with its own review, if any.

#### Review statuses

Waiting for review: the pinned version is waiting for a decision. n8n blocks publishing.

Changes requested: the reviewer asked for updates. n8n keeps publishing blocked until someone submits a newer version (the review returns to Waiting for review) and someone approves that version.

## Create and edit credentials · Save and publish workflows · Understand executions

### Create and edit credentials

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/create-and-edit-credentials.md)

Credentials are securely stored authentication information used to connect n8n workflows to external services such as APIs, or databases.

On n8n Cloud, supported AI models and services don't need a credential at all: select Use Gateway credits on the node to run it with Gateway credits instead of your own API key.

#### Create a credential

Select the Create button in the upper-left corner of the side menu. Select credential.

If your n8n instance supports projects, you'll also need to choose whether to create the credential inside your personal space or a specific project you have access to. If you're using the community version, you'll create the credential inside your personal space.

Using the Create button in the upper-right corner from either the Overview page or a specific project. Select Credential.

If you're doing this from the Overview page, you'll create the credential inside your personal space. If you're doing this from inside a project, you'll create the credential inside that specific project.

You can also create new credential in the credential drop down when editing a node on the workflow editor.

Once in the credential modal, enter the details required by your service. Refer to your service's page in the credentials library for guidance.

When you save a credential, n8n tests it to confirm it works.

n8n names new credentials "_node name_ account" by default. You can rename the credentials by clicking on the name, similarly to renaming nodes. It's good practice to give them names that identify the app or service, type, and purpose of the credential. A naming convention makes it easier to keep track of and identify your credentials.

#### Choose a credential type

Fixed credential: the same credential is used regardless of who runs the workflow. This is the default credential behaviour.

End-user credential: each user's credential is used at runtime, and can only be seen and used by that user.

### Save and publish workflows

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/save-and-publish-workflows.md)

n8n auto saves your workflow while you're editing. When you're ready to put the workflow into production, publish your workflow. This approach prevents accidental production changes while enabling safe iteration and review.

#### How saving works

Changes save automatically as you edit, typically within 1 to 5 seconds. No manual save button is required. All edits remain in draft until you publish.

#### How publishing works

Webhook and form triggers will use their production URLs

Schedules will run at the times you've defined

Events from connected apps will trigger this workflow

Publishing is asynchronous. When you publish, n8n works out which triggers changed between your last published version and the new one, then applies only those changes in the background. Triggers that haven't changed keep running without interruption. The new version goes live as part of this process. The Publish button shows Publishing until n8n confirms the result. n8n stores this state on the server, so if you reload the page during a publish, the button still shows Publishing and updates when the result arrives.

Initial state When you open a workflow with no publishable changes, the Publish button is disabled.

Ready to publish When the workflow is not yet published but has changes, the button becomes active.

Published, up to date The workflow is currently published and there are no new changes since the last publish.

Published, has changes The workflow is published, but you've made changes since the last publish that haven't gone live yet.

Published, invalid changes The workflow is published, but it's not in a state to be republished (no trigger requires publishing).

Published, error The workflow is published, but there are errors in your recent changes that need to be fixed before you can publish again.

### Understand executions

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/understand-executions/README.md)

#### Executions

An execution is a single run of a workflow.

#### In this section

Manual, partial, and production executions: how manual, partial, and production executions differ.

View all executions: view and filter all executions across all your workflows.

View executions for a single workflow: view and filter executions for the workflow currently open on the canvas.

Debug and re-run past executions: copy data from a previous execution into your current workflow to debug it.

Customize executions data: add custom data to your workflow executions using the Code node.

Stream real-time responses: send data back to users as an AI Agent node generates it.

Dirty nodes: what dirty nodes are and how they affect workflow execution.

#### Execution modes

Manual: Run workflows manually by clicking Execute Workflow. Unpublish workflows while testing through manual runs.

Production: Production workflows run automatically. Publish a version of the workflow to put it into production.

#### How executions count towards quotas

Paid plans, whether cloud or self-hosted, have an execution quota. Agents and workflows share this quota.

For workflows, only production executions count toward the quota. These are executions started automatically by triggers, schedules, or polling. This distinction applies regardless of the instance environment, such as development or production.

#### Execution count by trigger type

Schedule Trigger nodes: Count one execution every time the node fires, regardless of outcome.

Polling nodes (like Google Drive Trigger): Count one execution only when new data is found. Polls that return no results don't count as an execution.

Manual executions: Running a workflow from the editor while building or testing.

Sub-workflow executions: When a workflow calls another workflow with the Execute Sub-workflow node, only the parent (top-level) execution counts.

Error workflow executions: Runs of a workflow set as an error workflow.

Polls that return no data: A polling trigger only counts when it finds new data.

## Types of executions · Understand dirty nodes · View all executions

### Types of executions

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/understand-executions/types-of-executions.md)

#### Manual, partial, and production executions

There are some important differences in how n8n executes workflows manually (by clicking the Execute Workflow button) and automatically (when the workflow is published and triggered by an event or schedule).

#### Manual executions

Manual executions allow you to run workflows directly from the canvas to test your workflow logic. These executions are "ad-hoc": they run only when you manually select the Execute workflow button.

Manual executions make building workflows easier by allowing you to iteratively test as you go, following the flow logic and seeing data transformations. You can test conditional branching, data formatting changes, and loop behavior by providing different input items and modifying node options.

When performing manual executions, you can use data pinning to "pin" or "freeze" the output data of a node. You can optionally edit the pinned data as well.

On future runs, instead of executing the pinned node, n8n will substitute the pinned data and continue following the flow logic. This allows you to iterate without operating on variable data or repeating queries to external services. Production executions ignore all pinned data.

#### Partial executions

Clicking the Execute workflow button at the bottom of the workflow in the Editor tab manually runs the entire workflow. You can also perform partial executions to run specific steps in your workflow. Partial executions are manual executions that only run a subset of your workflow nodes.

To perform a partial execution, select a node, open its detail view, and select Execute step. This executes the specific node and any preceding nodes required to fill in its input data. You can also temporarily disable specific nodes in the workflow chain to avoid interacting with those services while building.

In particular, partial executions are useful when updating the logic of a specific node since they allow you to re-execute the node with the same input data.

### Understand dirty nodes

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/understand-executions/understand-dirty-nodes.md)

#### Dirty nodes

A dirty node is a node that executed successfully in the past, but whose output n8n now considers stale or unreliable. They're labeled like this to indicate that if the node executes again, the output may be different. It may also be the point where a partial execution starts from.

#### Why n8n marks nodes dirty

Inserting or deleting a node: labels the first node that follows the inserted node dirty.

Modifying node parameters: labels the modified node dirty.

Adding a connector: labels the destination node of the new connector dirty.

Deactivating a node: labels the first node that follows the deactivated node dirty.

Other reasons n8n marks nodes dirty

Unpinning a node: labels the unpinned node dirty.

Modifying pinned data: labels the node that comes after the pinned data dirty.

If any of the above actions occur inside a loop, also labels the first node of the loop dirty.

Editing an executed sub-node

Adding a new sub-node

Disconnecting or deleting a sub-node

#### Resolving dirty nodes

Executing a node again clears its dirty status. You can do this manually by triggering the whole workflow, or by running a partial execution with Execute step on the individual node or any node which follows it.

### View all executions

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/understand-executions/view-all-executions.md)

If your n8n instance supports projects, you'll also be able to view the executions tab within projects you have access to. This will show you executions only from the workflows within the specified project.

When you delete a workflow, n8n deletes its execution history as well. This means you can't view executions for deleted workflows.

#### Filter executions

Select the Executions tab either from within the Overview page or a specific project to open the list.

Workflows: choose all workflows, or a specific workflow name.

Status: choose from Failed, Running, Success, or Waiting.

Execution start: see executions that started in the given time.

Saved custom data: this is data you create within the workflow using the Code node. Enter the key and value to filter. Refer to Custom executions data for information on adding custom data.

#### Retry failed workflows

Select the Executions tab from within either the Overview page or a specific project to open the list.

On the execution you want to retry, select Retry execution.

#### What a retry runs

n8n keeps the results of completed node runs. For example, if a workflow adds a row and then fails when sending a message, retrying the failed message node doesn't repeat the earlier row addition.

The failed node receives its saved input again and processes every item, including items it handled before it failed. For example, a node that sent some messages before it failed sends those messages again. Before you retry, check the target app for items the node already handled. To make retries safe, use operations that update existing records instead of creating new ones, such as Append or Update Row in the Google Sheets node or Insert or Update in the Postgres node.

## Use gateway credits · Add notes and documentation · Work with data

### Use gateway credits

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/use-gateway-credits.md)

Gateway credits let you run supported AI models and third-party services in your workflows without creating provider accounts or setting up credentials. n8n routes the requests through its own gateway and bills the usage from your instance's prepaid credit balance. For how billing works, refer to Gateway credits.

Gateway credits don't pay for n8n Assistant, which uses separate Assistant credits.

They aren't available on n8n Cloud Enterprise or self-hosted n8n. Gateway credits are available from n8n 2.36.0. Free trials include Gateway credits, but you can't top up until you upgrade to a paid plan.

#### Use Gateway credits on a node

Open the node's settings.

In the credential field, select Use Gateway credits. The option shows your remaining balance.

Configure the rest of the node as usual, then run it.

That's the whole setup: no provider sign-up, no API key. n8n deducts the cost of each request from your balance at the rates on the service pricing page.

To use your own account instead, select Use my own credential and pick or create a credential. You choose per node, so one workflow can mix Gateway credits on one node with your own credentials on another.

#### Find supported nodes

The Included in n8n section at the top of the AI model and tool lists shows supported nodes, with your remaining balance in the section header.

Supported nodes show a credits tag in search results.

The tag and section header read either Gateway credits or Free credits, depending on whether you've already topped up.

The catalogue of supported services and models grows over time. For the current list, check the service pricing page.

#### Unsupported operations

Some nodes support Gateway credits for part of what they do. When you use Gateway credits on such a node, n8n hides the unsupported operations. If a node already has an unsupported operation selected when you switch it to Gateway credits, n8n keeps the operation and shows a warning instead. If you need an operation that isn't supported, switch that node to Use my own credential.

### Add notes and documentation

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/understand-workflows/workflow-components/add-notes-and-documentation.md)

Sticky notes let you annotate and comment on your workflows.

n8n recommends using sticky notes on template workflows to help other users understand your workflow.

#### Create a sticky note

Open the nodes panel.

#### Edit a sticky note

Double-click the sticky note you want to edit.

Write your note. This guide explains how to format your text with Markdown. n8n uses markdown-it, which implements the CommonMark specification.

#### Change the color

Hover over the sticky note.

Choose from seven preset colors, or click the rainbow gradient button to select a custom color.

#### Custom colors

Use the color picker to select your desired color, or enter a hex color code (for example, `#FF5733`).

n8n automatically saves your last-used custom colors (up to eight) and displays them in the color picker for quick access.

Custom colors feature theme-aware borders that automatically adjust for optimal visibility in both light and dark modes.

#### Sticky note positioning

Drag a sticky note anywhere on the canvas.

Drag sticky notes behind nodes. You can use this to visually group nodes.

Resize sticky notes by hovering over the edge of the note and dragging to resize.

Change the color: select the Options menu to open the color selector.

#### Writing in Markdown

Sticky Notes support Markdown formatting. This section describes some common options.

```
The text in double asterisks will be **bold**

The text in single asterisks will be *italic*

Use # to indicate headings:
# This is a top-level heading <a href="#this-is-a-top-level-heading" id="this-is-a-top-level-heading"></a>
## This is a sub-heading <a href="#this-is-a-sub-heading" id="this-is-a-sub-heading"></a>
### This is a smaller sub-heading <a href="#this-is-a-smaller-sub-heading" id="this-is-a-smaller-sub-heading"></a>

You can add links:
[Example](https://example.com/)

Create lists with asterisks:

* Item one
* Item two

Or created ordered lists with numbers:

1. Item one
2. Item two
```

For a more detailed guide, refer to CommonMark's help. n8n uses markdown-it, which implements the CommonMark specification.

#### Make images full width

You can force images to be 100% width of the sticky note by appending `#full-width` to the filename:

```markdown
![Source example](https://<IMAGE-URL>/<IMAGE-NAME>.png#full-width)
```

#### Embed a YouTube video

To display a YouTube video in a note, use the `@youtube` directive with the video's ID. For this to work, the video's creator must allow embedding.

```markdown
@[youtube](ZCuL2e4zC_4)
```

### Work with data

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/README.md)

In n8n, data flows through your workflow from node to node. Each node receives data, processes it, and passes the results to the next node. Understanding how data moves and transforms in your workflows is essential for building effective workflows.

#### How data works in n8n

Data flows through nodes: When you connect nodes, data automatically passes from one to the next. Each node processes the incoming data and outputs results based on its configuration.

Node details view: Double-click any node to see its input and output data. Choose between Schema, Table and JSON views. Schema view shows a simplified structure from the first item only, Table and JSON display the full dataset.

Execution logs: Review past workflow runs to see the data that passed through each node.

Select values from previous nodes using the UI

Write expressions to dynamically access and combine data

Reference specific nodes by name to get their output

Use dedicated transformation nodes (Aggregate, Split Out, Sort, and more)

Write expressions directly in node parameters

Use the Code node for custom JavaScript or Python logic

Apply the AI Transform node for AI-assisted transformations

Understand the data structure: n8n uses a consistent data structure across all nodes, making it predictable how data flows and transforms throughout your workflows.

#### In this section

Understand n8n's data structure: how n8n structures and passes data between nodes.

Expressions versus data nodes: compare expressions, the Code node, the AI Transform node, and data transformation nodes.

Reference data: reference data from earlier nodes in your workflow.

Transform data: modify, restructure, or enrich data as it moves through your workflow.

Filter out unwanted data: filter data visually in the UI or during workflow execution.

## Data tables · Expressions versus data nodes · Work with dates and times

### Data tables

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/data-tables.md)

#### Overview

Persisting data across workflows in the same project

Storing markers to prevent duplicate runs or control workflow triggers

Reusing prompts or messages across workflows

Storing evaluation data for AI workflows

Storing data generated from workflow executions

Combining data from different sources to enrich your datasets

Creating lookup tables as quick reference points within workflows

#### Working with data tables

You can create, filter, and manage data tables and their data in three ways: using the Data Table node, the DataTable API endpoint, or the Data tables tab.

#### Data Table node

Use data tables inside workflows to store and manage data, enabling automated creation, retrieval, updates, and deletions as your workflow runs.

#### DataTable API endpoint

Work with data tables programmatically using the `/datatables` endpoint in the n8n API.

#### Data table tab

View and work with data tables directly in the UI through a visual interface. This lets you browse and edit data, and manage tables without building a workflow.

In your n8n project, select the Data tables tab.

Enter a descriptive name for your table.

From scratch: Create a new table by manually defining columns and adding rows using the visual interface.

Rename or delete the data table or its columns

Add and reorder columns to organize your data

Add, delete, and update rows

Favorite the data table for quick access

#### Exporting and importing data

Download a CSV of your data table. Click the three dot menu in the top left and select Download CSV.

#### Considerations and limitations of data tables

Data tables are suitable for light to moderate data storage. By default, the total storage used by all data tables in an instance is limited to 200 MiB. In self-hosted environments, you can change this size limit using the environment variable `N8N_DATA_TABLES_MAX_SIZE_BYTES`.

### Expressions versus data nodes

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/expressions-versus-data-nodes.md)

n8n provides multiple ways to work with and transform data. Understanding when to use each approach helps you build efficient workflows.

#### Expressions

Expressions are small pieces of JavaScript-like code you put directly into node parameters using n8n's ` ` syntax. They can dynamically set parameter values by using data from previous nodes, workflow metadata, or environment variables.

Use expressions when you can

Expressions have the advantage of providing an immediate preview of the computed values, so use expressions where you can.

To pull a value from previous node data. For example, ` `.

To perform light transformations or calculations directly in a field.

To avoid adding extra nodes and to keep logic close to the parameter that you are setting.

#### Code node

The Code node is a dedicated node where you write JavaScript or Python that runs as a workflow step. It gives you access to incoming data from previous nodes, which you can manipulate by adding, removing, or updating items. You can create any custom function you need and use n8n's built-in methods and variables through `$` syntax.

You need more complex logic or data transformation than an expression can provide, such as restructuring arrays and objects, aggregating or splitting items, and custom algorithms.

You want to transform many items at once.

#### AI Transform node

This node generates code snippets based on a short natural-language prompt. It's context-aware and understands your workflow's nodes and data types. The generated code is read-only in the node. You can copy it into a Code node to edit.

You know what transformation you want but don't want to hand-write the code.

You want AI to draft the transformation logic and then run it directly in the node, or copy into a Code node for further customization.

### Work with dates and times

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/handle-special-data-types/work-with-dates-and-times.md)

#### Date and time with Luxon

Luxon is a JavaScript library that makes it easier to work with date and time. For full details of how to use Luxon, refer to Luxon's documentation.

n8n passes dates between nodes as strings, so you need to parse them. Luxon makes this easier.

You can't perform Luxon operations on these variables. For example, there is no Python equivalent for `$today.minus(...)`.

The generic Luxon functionality, such as Convert date string to Luxon, isn't available for Python users.

#### Date and time behavior in n8n

In a workflow, n8n converts dates and times to strings between nodes. Keep this in mind when doing arithmetic on dates and times from other nodes.

Using Luxon's `DateTime()` is the recommended approach in n8n. Using vanilla JavaScript's `Date()` doesn't work with some n8n features. For example, it doesn't respect the Workflow-specific Time Zone.

With vanilla JavaScript, you can convert a string to a date with `new Date('2019-06-23')`. In Luxon, you must use a function explicitly stating the format, such as `DateTime.fromISO('2019-06-23')` or `DateTime.fromFormat("23-06-2019", "dd-MM-yyyy")`.

#### Setting the timezone in n8n

A custom timezone for your n8n instance, set using the `GENERIC_TIMEZONE` environment variable.

A custom timezone for an individual workflow, configured in workflow settings.

#### Common tasks

This section provides examples for some common operations. More examples, and detailed guidance, are available in Luxon's own documentation.

#### Get the current datetime or date

`now`: a Luxon object containing the current timestamp. Equivalent to `DateTime.now()`.

`today`: a Luxon object containing the current timestamp, rounded down to the day. Equivalent to `DateTime.now().set({ hour: 0, minute: 0, second: 0, millisecond: 0 })`.

Note that these variables can return different time formats when cast as a string:

```javascript
$now
// n8n displays <ISO formatted timestamp>
// For example 2022-03-09T14:00:25.058+00:00
let rightNow = "Today's date is " + $now
// n8n displays "Today's date is <unix timestamp>"
// For example "Today's date is 1646834498755"
```

n8n provides built-in convenience functions to support data transformation in expressions for dates. Refer to Expression reference for more information.

## Pin and mock data · How items link through workflows · Item linking errors

### Pin and mock data

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/pin-and-mock-data.md)

#### Pinning and mocking data

Data mocking: Create or simulate test data without connecting to real data sources

Data pinning: Save test data (mocked or real) and reuse it in future workflow executions instead of fetching fresh data

Both approaches save time and resources during development, help you work with consistent datasets, and protect live systems from repeated test calls.

Data pinning and mocking are features to help test workflows during development. Data pinning isn't available for production workflow executions.

#### Generate custom data using the Code or Edit Fields nodes

You can create a custom dataset in your workflow using either the Code node or the Edit Fields (Set) node.

In the Code node, you can create any data set you want, and return it as the node output. In the Edit Fields node, select Add fields to add your custom data.

The Edit Fields node is a good choice for small tests. To create more complex datasets, use the Code node.

Use this approach when: You need complete control over your test data structure and values, or when you want to test edge cases with specific data patterns.

#### Output a sample data set from the Customer Datastore node

The Customer Datastore node provides a fake dataset to work with. Add and execute the node to explore the data.

Use this approach when: You need some test data when exploring n8n, and you don't have a real use-case to work with.

Once you've created or obtained test data you want to reuse across multiple workflow executions, use Data pinning to save it for consistent testing.

#### Data pinning

You can 'pin' data during workflow development. Data pinning means saving the output data of a node and using the saved data instead of fetching fresh data in future workflow executions.

### How items link through workflows

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows.md)

Each output item created by a node includes metadata that links them to the input item (or items) that the node used to generate them. This creates a chain of items that you can work back along to access previous items. This can be complicated to understand, especially if the node splits or merges data. You need to understand item linking when building your own programmatic nodes, or in some scenarios using the Code node.

Item linking for node creators, for details on how to handle item linking when building a node.

Preserving linking in the Code node, to learn how to handle item linking in the Code node.

Item linking errors, to understand the errors you may encounter in the editor UI.

Single input, single output: the output links to the input.

Single input, multiple outputs: all outputs link to that input.

If you keep the input items, but change the order (or remove some but keep others), n8n can automatically add the correct linked item information.

If the number of inputs and outputs is equal, n8n links the items in order. This means that output-1 links to input-1, output-2 to input-2, and so on.

If the number isn't equal, or you create completely new items, n8n can't automatically link items.

If n8n can't link items automatically, and the node doesn't handle the item linking, n8n displays an error. Refer to Item linking errors for more information.

#### Item linking example

In this example, it's possible for n8n to link an item in one node back several steps, despite the item order changing. This means the node that sorts movies alphabetically can access information about the linked item in the node that gets famous movie actors.

### Item linking errors

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/reference-data/link-data-items/item-linking-errors.md)

In n8n you can reference data from any previous node. This doesn't have to be the node just before: it can be any previous node in the chain. When referencing nodes further back, you use the expression syntax `$(node_name).item`.

Diagram of threads for different items. Due to the item linking, you can get the actor for each movie using `$('Get famous movie actors').item`.

Since the previous node can have multiple items in it, n8n needs to know which one to use. When using `.item`, n8n figures this out for you behind the scenes. Refer to Item linking concepts for detailed information on how this works.

`.item` fails if information is missing. To figure out which item to use, n8n maintains a thread back through the workflow's nodes for each item. For a given item, this thread tells n8n which items in previous nodes generated it. To find the matching item in a given previous node, n8n follows this thread back until it reaches the node in question.

The thread is broken

The thread points to more than one item in the previous node (as it's unclear which one to use)

The node you reference is on a different branch from the current item

To solve these errors, you can either avoid using `.item`, or fix the root cause.

You can avoid `.item` by using `.first()`, `.last()` or `.all()[index]` instead. They require you to know the position of the item that you're targeting within the target node's output items. Refer to Referencing previous nodes for more detail on these methods.

The fix for the root cause depends on the exact error.

ERROR: Info for expression missing from previous node

Code nodes: make sure you return which input items the node used to produce each output item. Refer to Preserving linking in the Code node for more information.

## Number · Root · Expressions for data transformation

### Number

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/transform-data/expression-reference/number.md)

#### _Number_.abs()

Description: Returns the number’s absolute value, i.e. removes any minus sign

```javascript
  // x = -1.7
  x.abs() //=> 1.7
```

#### _Number_.ceil()

Description: Rounds the number up to the next whole number

```javascript
  // x = 1.234
  x.ceil() //=> 2
```

#### _Number_.floor()

Description: Rounds the number down to the nearest whole number

```javascript
  // x = 1.234
  x.floor() //=> 1
```

#### _Number_.format()

Syntax: _`Number`_.format(locale?, options?)

`options` (Object) - optional - Configuration options for number formatting. More info

```javascript
  // number = 123456.789;
  number.format('de-DE') //=> 123.456,789
```

#### _Number_.isEmpty()

Description: Returns true if the number is 0, NaN, null, or undefined. Returns false for every other number.

`isEmpty()` isn't a null check. On a number it treats `0` as empty, so ` ` returns `true` for both a missing field and a field set to `0`. To test only for a missing value, compare directly, for example ` `, or use the exists operator in the If node.

```javascript
  // num = 10
  num.isEmpty() // => false
```

#### _Number_.isEven()

Description: Returns true if the number is even. Throws an error if the number isn’t a whole number.

```javascript
  // number = 33
  number.isEven() //=> false
```

#### _Number_.isInteger()

Description: Returns true if the number is a whole number

```javascript
  // number = 4
  number.isInteger() //=> true
```

#### _Number_.isNotEmpty()

Description: Returns true for every number except 0 and NaN. Returns false if the number is 0, NaN, null, or undefined. This is the inverse of isEmpty().

```javascript
  // num = 10
  num.isNotEmpty() // => true
```

#### _Number_.isOdd()

Description: Returns true if the number is odd. Throws an error if the number isn’t a whole number.

#### _Number_.round()

Description: Returns the number rounded to the nearest whole number (or specified number of decimal places)

#### _Number_.toBoolean()

Description: Converts the number to a boolean value. 0 becomes false; everything else becomes true.

#### _Number_.toDateTime()

Description: Converts a numerical timestamp into a DateTime. The format of the timestamp must be specified if it’s not in milliseconds. Uses the time zone in n8n (or in the workflow’s settings).

`format` (String) - optional - The type of timestamp to convert. Options are ms (for Unix timestamp in milliseconds), s (for Unix timestamp in seconds) or excel (for days since 1900).

#### _Number_.toLocaleString()

Description: Returns a localised string representing the number, i.e. in the language and format corresponding to its locale. Defaults to the system's locale if none specified.

Syntax: _`Number`_.toLocaleString(locales?, options?)

#### _Number_.toString()

Description: Converts the number to a simple textual representation. For more formatting options, see toLocaleString().

### Root

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/transform-data/expression-reference/root.md)

Description: Returns the data of the specified node

`nodeName` (String) - The name of the node to retrieve data for

#### $binary

Description: Returns any binary input data to the current node, for the current item. Shorthand for $input.item.binary.

#### $execution

Description: Retrieve or set metadata for the current execution

#### $fromAI()

Description: Use when a large language model should provide the value of a node parameter. Consider providing a description for better results.

Syntax: $fromAI(key, description?, type?, defaultValue?)

`key` (String) - The name of the field to fetch. May only contain letters, numbers, underscores and hyphens.

`description` (String) - optional - Use to give the model more context on exactly what it should return

`type` (String) - optional - The type of the value to return. One of string, number, boolean, json, date, datetime. Defaults to string.

`defaultValue` (any) - optional - A value to use if the model doesn’t return the key

```javascript
  // Ask the model to provide a name, and use it here
  $fromAI('name')
```

#### $if()

Description: Returns one of two values depending on the condition. Similar to the ? operator in JavaScript.

Syntax: $if(condition, valueIfTrue, valueIfFalse)

`condition` (Boolean) - The check to make. Should evaluate to either true or false

`valueIfTrue` (any) - The value to return if the condition is true

`valueIfFalse` (any) - The value to return if the condition is false

```javascript
  // Return "Good day" if time is before 5pm, otherwise "Good evening"
  $if($now.hour < 17, "Good day", "Good evening")
```

#### $ifEmpty()

Syntax: $ifEmpty(value, valueIfEmpty)

`value` (any) - The value to return, provided it isn’t empty

`valueIfEmpty` (any) - What to return if value is empty

```javascript
  "Hi " + $ifEmpty(name, "there") // e.g. "Hi Nathan" or "Hi there"
```

#### $input

Description: The input data of the current node

#### $itemIndex

Description: The position of the item currently being processed in the list of input items

#### $jmespath()

Description: Extracts data from an object (or array of objects) using a JMESPath expression. Useful for querying complex, nested objects. Returns undefined if the expression is invalid.

Syntax: $jmespath(obj, expression)

`obj` (Object|Array) - The Object or array of Objects to retrieve data from

#### $json

Description: Returns the JSON input data to the current node, for the current item. Shorthand for $input.item.json. More info

#### $max()

Description: Returns the highest of the given numbers

### Expressions for data transformation

[Source · n8n-io/n8n-docs](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/transform-data/expressions-for-data-transformation.md)

You can use expression transformation functions anywhere expressions are supported in n8n.

Add new fields with expression-based values

Modify existing field values using transformation functions

Remove or rename fields

This keeps your workflow organized by separating data transformation from business logic, making it easier to understand and maintain.

Best practice: Instead of adding complex expressions to multiple parameters across different nodes, use Edit Fields to prepare your data first, then pass the transformed data to subsequent nodes.

To build an expression in the UI, switch the field to expression mode, then drag a value from the INPUT pane into it, or type the expression directly.

Consider the following scenario: you have a webhook trigger that receives data through the webhook body. You want to extract some of that data for use in the workflow.

Accesses the incoming JSON-formatted data using n8n's custom `$json` variable.

Finds the value of `city` (in this example, "New York"). Note that this example uses JMESPath syntax to query the JSON data. You can also write this expression as ` `.

#### Using expressions in credentials

You can also use expressions in credential fields. When you reference data using expressions (for example, ` ` or ` `), n8n evaluates the expression within the context of the current workflow execution.

Expressions in credentials can access data available in the current execution context, including data from previous nodes.

Each workflow execution has its own data context.

Expressions are evaluated per execution, so different executions don't share data.

For example, if a webhook node receives an access token and you reference it in a credential field using an expression, the value is resolved using the execution data of that specific workflow run.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- n8n-io/n8n-docs contributors — Apache 2.0 with Commons Clause

The Commons Clause restricts selling the covered material. Read the full terms before redistribution.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
