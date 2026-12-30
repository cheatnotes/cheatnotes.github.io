# JSON · CLI and examples

## JSON commands

Open the examples folder from Starter ZIP in Bash. jq 1.6+ and Bash. The examples are JSON documents. Apply the accompanying jq command to each one. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://jqlang.org/manual/) · 30 commands

### Run the examples

**Change** · Sum paid orders. 750.

```bash
jq '[.[] | select(.paid) | .cents] | add // 0' orders.json
```

**Change** · Distinguish false from absent. false then true.

```bash
jq '.[] | if has("notify") then .notify else true end' flags.json
```

**Change** · Flatten nested data. ops and Ada, then ops and Kai in tab-separated columns.

```bash
jq -r '.teams[] | .name as $team | .members[] | [$team, .] | @tsv' members.json
```

### Tools and runtime

**Check** · Check the filter language version before relying on newer functions.

```bash
jq --version
```

**Check** · Compact each document to one line for transport.

```bash
jq -c . orders.json
```

**Check** · Sort keys for a stable human-readable comparison.

```bash
jq -S . orders.json
```

**Check** · Confirm the root is an object before indexing teams.

```bash
jq 'type' members.json
```

**Check** · Count the order records without printing their contents.

```bash
jq 'length' orders.json
```

**Check** · Discover fields in the first order.

```bash
jq '.[0] | keys' orders.json
```

**Check** · Inspect the final record using a negative index.

```bash
jq '.[-1]' orders.json
```

**Check** · Extract all amounts into a new array.

```bash
jq 'map(.cents)' orders.json
```

**Check** · Find the largest amount without considering payment status.

```bash
jq 'map(.cents) | max' orders.json
```

### Transform records

**Check** · Create an ascending price view while preserving each record.

```bash
jq 'sort_by(.cents)' orders.json
```

**Check** · Count unpaid and paid records in boolean sort order.

```bash
jq 'group_by(.paid) | map(length)' orders.json
```

**Check** · Return a failing status if any amount is missing or nonnumeric.

```bash
jq -e 'all(.[]; (.cents | type) == "number")' orders.json
```

**Check** · Supply a numeric threshold without embedding shell text in the filter.

```bash
jq --argjson min 200 '.[] | select(.cents >= $min)' orders.json
```

**Check** · Print raw team names for another command.

```bash
jq -r '.teams[].name' members.json
```

**Check** · Flatten and deduplicate the member names.

```bash
jq '[.teams[].members[]] | unique' members.json
```

**Check** · Preview records with the name removed. The input file remains unchanged.

```bash
jq 'map(del(.name))' flags.json
```

**Check** · Read multiple documents into a single array and report each length.

```bash
jq -s 'map(length)' orders.json flags.json
```

**Check** · Construct an object from a literal string without parsing standard input.

```bash
jq -n --arg name Ada '{name:$name}'
```

### Check individual files

**Check** · Sum paid orders. Require a container at the document root. Invalid JSON or an unexpected type produces a nonzero exit.

```bash
jq -e 'type == "array" or type == "object"' orders.json
```

**Check** · Distinguish false from absent. Require a container at the document root. Invalid JSON or an unexpected type produces a nonzero exit.

```bash
jq -e 'type == "array" or type == "object"' flags.json
```

**Check** · Flatten nested data. Require a container at the document root. Invalid JSON or an unexpected type produces a nonzero exit.

```bash
jq -e 'type == "array" or type == "object"' members.json
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh orders.json flags.json members.json
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba orders.json | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file flags.json
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' members.json
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l orders.json flags.json members.json
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/orders.json orders.json
```

## Working examples

Open the examples folder from Starter ZIP in Bash. jq 1.6+ and Bash. The examples are JSON documents. Apply the accompanying jq command to each one. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Sum paid orders

Iterate over the array, select paid orders and collect amounts before adding them. The fallback zero handles an empty result because add on an empty list returns null.

Save as `orders.json`

```json
[
  {"paid": true, "cents": 500},
  {"paid": false, "cents": 90},
  {"paid": true, "cents": 250}
]
```

**Run**

```bash
jq '[.[] | select(.paid) | .cents] | add // 0' orders.json
```

> **Expected result** · 750

### 2. Distinguish false from absent

Use has to check for a key before providing a default. The alternative operator alone also treats false as a reason to fall back. That would incorrectly enable a disabled preference.

Save as `flags.json`

```json
[
  {"name": "a", "notify": false},
  {"name": "b"}
]
```

**Run**

```bash
jq '.[] | if has("notify") then .notify else true end' flags.json
```

> **Expected result** · false then true

### 3. Flatten nested data

Bind each group name before iterating through its members. Construct a two-column array and format it as TSV with raw output. Empty teams naturally contribute no rows.

Save as `members.json`

```json
{
  "teams": [
    {"name": "ops", "members": ["Ada", "Kai"]},
    {"name": "qa", "members": []}
  ]
}
```

**Run**

```bash
jq -r '.teams[] | .name as $team | .members[] | [$team, .] | @tsv' members.json
```

> **Expected result** · ops and Ada, then ops and Kai in tab-separated columns

---

# JSON — Complete Cheat Sheet

> A comprehensive guide to JavaScript Object Notation as an interoperable data format, including syntax, parsing, serialization, schemas, APIs, querying, streaming and robust data contracts. JSON is a data format, not a programming language.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Purpose and document structure](#1-purpose-and-document-structure)

2. [Objects and member names](#2-objects-and-member-names)

3. [Arrays and heterogeneous values](#3-arrays-and-heterogeneous-values)

4. [Strings and escaping](#4-strings-and-escaping)

5. [Numbers and precision](#5-numbers-and-precision)

6. [Boolean null and absence](#6-boolean-null-and-absence)

7. [Invalid syntax and strict parsing](#7-invalid-syntax-and-strict-parsing)

8. [JavaScript parsing and serialization](#8-javascript-parsing-and-serialization)

9. [Python parsing and serialization](#9-python-parsing-and-serialization)

10. [Schemas and validation](#10-schemas-and-validation)

11. [Schema arrays and composition](#11-schema-arrays-and-composition)

12. [API request and response design](#12-api-request-and-response-design)

13. [JSON Pointer](#13-json-pointer)

14. [JSON Patch and Merge Patch](#14-json-patch-and-merge-patch)

15. [Querying documents with jq](#15-querying-documents-with-jq)

16. [JSON Lines and streaming](#16-json-lines-and-streaming)

17. [Canonicalization and comparisons](#17-canonicalization-and-comparisons)

18. [Security input validation and limits](#18-security-input-validation-and-limits)

19. [Versioning and testing](#19-versioning-and-testing)

20. [Alternatives and selection](#20-alternatives-and-selection)

---

## 1. Purpose and document structure

JSON is a text-based format for representing structured data across technologies. A conforming JSON document contains one serialized value: an object, array, string, number, true, false or null. Many APIs adopt additional conventions requiring an object at the top level, but that is an API contract rather than a general JSON syntax rule. JSON itself has no functions, variables, comments, expressions or executable statements. Its simplicity makes it particularly useful for configuration, service messages, metadata and cross-language data exchange.


**Syntax and example**

```json
{"service":"inventory","enabled":true,"items":[1,2,3],"owner":null}
```

**Interpretation and pitfalls.** Object properties use double-quoted names followed by colons and values. Commas separate peer members or array elements; brackets and braces define containers. Whitespace between tokens is insignificant. The names, values and structure form a data contract independent of the programming language used to read them.

**Practice and self-check.** Identify every value type in the example. Represent a list of two inventory records. Check that a single top-level string such as "ready" is valid JSON even if a particular API rejects it.



## 2. Objects and member names

Objects represent named fields. A member consists of a string name, colon and JSON value. A JSON object is conceptually an unordered collection; some parsers preserve visible insertion order, but applications generally should not depend on it. Member names should be unique. Duplicate members can be treated differently by implementations, including retaining the last value, rejecting the document, or retaining multiple values. Define and enforce field naming conventions when designing interfaces.


**Syntax and example**

```json
{
  "id": "A001",
  "name": "Temperature sensor",
  "active": true,
  "location": {"room": 4, "zone": "north"}
}
```

**Interpretation and pitfalls.** Nested objects retain meaningful relationships. Distinguish object names from values: id is a name, A001 is the associated string. Numeric identifiers containing leading zeros are better represented as strings unless arithmetic is required. Objects cannot use bare keys as JavaScript object literals sometimes do.

**Practice and self-check.** Add a nested calibration object with a value and unit. Reorder the fields and verify the interpreted meaning is the same. Create an intentionally duplicated id field and understand why it should be rejected at the application boundary.



## 3. Arrays and heterogeneous values

Arrays represent ordered sequences of zero or more values. An array can contain numbers, objects, strings, nested arrays or a mixture of types. JSON imposes no requirement that elements share a schema, although application contracts commonly restrict them for easier processing. Arrays differ from objects because their element order has semantic meaning. They do not support omitted slots, named indexes or trailing commas. Empty arrays communicate an existing collection with zero elements.


**Syntax and example**

```json
{
  "measurements": [12.1, 12.5, 12.0],
  "records": [{"id":1,"ok":true},{"id":2,"ok":false}],
  "mixed": [1,"two",null,{"x":3}],
  "empty": []
}
```

**Interpretation and pitfalls.** Most language bindings use zero-based array indexing, but JSON syntax does not provide an indexing operator. A nested arrays representation of a matrix should have documented dimensions; jagged arrays are valid JSON but may be invalid for a given mathematical algorithm.

**Practice and self-check.** Create a rectangular two-by-three matrix as nested arrays and validate equal row lengths. Compare an empty measurements array with a missing measurements member and explain which meaning your API assigns to each.



## 4. Strings and escaping

A JSON string uses double quotes and can contain Unicode characters subject to syntax rules. Quotation marks, backslashes and control characters require escaping. Common sequences include backslash-quote, backslash-backslash, backslash-n, backslash-r, backslash-t, backslash-b and backslash-f; a Unicode escape uses backslash-u followed by four hexadecimal digits. Supplementary Unicode characters may be represented by a paired surrogate escape. Do not concatenate unescaped user input into JSON fragments; use a serializer.


**Syntax and example**

```json
{"quote":"She said \"hello\".","path":"C:\\data\\file.txt","line":"one\ntwo","symbol":"\u03A9"}
```

**Interpretation and pitfalls.** An escaped newline becomes an actual newline in the decoded string. The source representation and decoded value therefore have different lengths. Networked JSON is encoded in UTF-8 for interoperability; application byte limits should use the encoded length, not merely character count.

**Practice and self-check.** Parse the object and check that symbol becomes the Greek capital omega. Round-trip text containing a quotation mark, newline, backslash and emoji through a real serializer. Verify the decoded string exactly matches the source value.



## 5. Numbers and precision

JSON numbers use decimal notation with optional minus sign, fraction and exponent. A number cannot use leading zeros except zero itself, omit a required integer part, begin with a plus sign, or contain a trailing decimal point. NaN and Infinity are not valid JSON numeric literals. JSON defines a number syntax, not a universal machine precision, so implementations may parse numbers into binary floating-point, arbitrary precision decimal or integer types. Interoperability requires defining numeric ranges and precision explicitly.


**Syntax and example**

```json
{"count":42,"offset":-7,"ratio":0.125,"large":1.2e6,"small":-3.5E-4,"preciseId":"9007199254740993"}
```

**Interpretation and pitfalls.** The final identifier is a string because JavaScript Number cannot exactly represent every integer beyond the safe integer range. Monetary and other exact-decimal contracts should specify integer minor units or a documented string representation rather than silently depending on binary rounding. A parser's acceptance of an extreme exponent does not guarantee finite results.

**Practice and self-check.** Test parsing 9007199254740993 in JavaScript and compare it to its string representation. Validate whether a field is integer, finite and within a defined range before performing arithmetic.



## 6. Boolean null and absence

The literals true, false and null must be lowercase and unquoted. A null value represents an explicit null token; its business meaning depends on the schema. An absent object member differs structurally from a member with value null. Empty string, empty array, zero and false are additional distinct values. Do not use truthiness alone to test presence: many languages treat valid zero and false values as falsy. Clearly specify required and nullable fields in a data contract.


**Syntax and example**

```json
{"available":false,"count":0,"description":"","tags":[],"lastSeen":null}
```

**Interpretation and pitfalls.** Every member is present despite having a false-like or empty value. In JavaScript, Object.hasOwn can inspect whether a member exists in supported environments. Python dictionaries support key membership. A nullable date might mean unknown, never recorded or deliberately cleared; distinguish these where needed.

**Practice and self-check.** Compare {"count":null}, {"count":0} and {}. Write a validation rule requiring a present nonnegative integer count. Confirm zero passes, while null and absence fail.



## 7. Invalid syntax and strict parsing

JSON resembles JavaScript object literal syntax but has stricter grammar. Unquoted property names, single-quoted strings, comments, trailing commas, hexadecimal numbers and undefined are not valid standard JSON. Some dialects such as JSON5 intentionally extend the grammar, but their documents may fail standard parsers. A parser accepting malformed data in a permissive mode does not make the input interoperable. Choose an explicit standard and reject malformed or unsupported syntax at system boundaries.


**Syntax and example**

```text
INVALID: {name: "A"}
INVALID: {"name": 'A'}
INVALID: {"name": "A",}
INVALID: {"x": NaN}
VALID:   {"name": "A"}
```

**Interpretation and pitfalls.** The examples demonstrate syntax failures, not business schema failures. A document can parse correctly while containing an inappropriate field or value. Do not repair arbitrary malformed payloads silently because automatic correction may alter meaning; return a meaningful error or clearly document a tolerant import policy.

**Practice and self-check.** Feed the invalid lines individually to a strict parser and inspect its error categories. Repair each with a standard JSON representation, deciding how an unavailable numeric value should be represented rather than replacing it arbitrarily.



## 8. JavaScript parsing and serialization

JSON.parse converts a JSON text string into a JavaScript value, and JSON.stringify performs the reverse for supported values. The optional reviver and replacer parameters can transform values during conversion. JavaScript objects may contain functions, undefined, symbols, cyclic references, BigInt and special numbers that standard JSON cannot directly represent. Serialization can omit unsupported properties, throw for selected values or convert nonfinite numeric values to null. Establish explicit conversion rules before sending data across a boundary.


**Syntax and example**

```javascript
const data = JSON.parse('{"id":"A001","active":true}');
console.log(data.id);
const text = JSON.stringify(data, null, 2);
console.log(text);
console.log(JSON.stringify({missing: undefined, amount: NaN}));
```

**Interpretation and pitfalls.** The last expression produces an object containing amount:null and omits missing. BigInt needs explicit conversion such as a decimal string. Avoid eval or dynamic code execution to parse input; JSON.parse is purpose-built and does not treat the source as JavaScript code.

**Practice and self-check.** Serialize an object containing undefined, a Date, BigInt and a circular reference in separate experiments. Record whether each value is omitted, transformed or rejected, then design a valid explicit wire representation.



## 9. Python parsing and serialization

Python's json module converts JSON to Python dictionaries, lists, strings, integers, floats, booleans and None. json.loads parses a string, json.load reads a file-like object, json.dumps creates a string, and json.dump writes to a file-like object. Use explicit UTF-8 file encoding and context managers for reliable resource handling. Some Python defaults accept or emit nonstandard NaN or infinity values, so tighten settings at interoperable boundaries.


**Syntax and example**

```python
import json
obj = {"name": "sensor", "values": [1, 2], "ok": True}
text = json.dumps(obj, ensure_ascii=False, allow_nan=False, indent=2)
with open("data.json", "w", encoding="utf-8") as f:
    f.write(text)
with open("data.json", encoding="utf-8") as f:
    restored = json.load(f)
assert restored == obj
```

**Interpretation and pitfalls.** Python True, False and None serialize to the lowercase JSON literals. Dictionary keys should be strings for reliable round trips. To reject nonstandard constants while parsing, use a parse_constant callback that raises an exception. For precise decimal handling, parse_float can specify decimal.Decimal.

**Practice and self-check.** Parse a document containing a decimal and compare float with Decimal parsing. Attempt to serialize float("nan") using allow_nan=False and verify rejection. Test Unicode round-trip with explicit file encoding.



## 10. Schemas and validation

JSON Schema is a vocabulary for describing and validating JSON instances. It can specify accepted types, required properties, numeric constraints, string patterns, array items and logical combinations. A schema is itself usually a JSON document. It describes structure and selected constraints; it cannot automatically enforce every relationship, side-effect requirement or external business invariant. Choose a specific schema draft and validator, and validate both incoming requests and expected producer output where practical.


**Syntax and example**

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {"type":"string","minLength":1},
    "count": {"type":"integer","minimum":0},
    "active": {"type":"boolean"}
  },
  "required": ["id","count"],
  "additionalProperties": false
}
```

**Interpretation and pitfalls.** The schema accepts {"id":"A","count":0} and rejects negative count or an undeclared property. Declaring properties does not automatically make them required. additionalProperties false rejects fields outside the declared matching set; use it deliberately for compatibility.

**Practice and self-check.** Validate one correct and four incorrect instances: missing id, fractional count, negative count and extra member. Add active to required if the business interface needs the field.



## 11. Schema arrays and composition

Schemas describe repeated items using items and collection constraints such as minItems, maxItems and uniqueItems. prefixItems in newer drafts describes ordered tuple positions. allOf requires all subschemas to validate; anyOf requires at least one; oneOf requires exactly one. Use $defs and $ref to reuse schema definitions. Composition can interact with additionalProperties and other keywords in subtle ways; test representative and overlapping cases rather than assuming inheritance-like behavior.


**Syntax and example**

```json
{
  "type":"array",
  "minItems":1,
  "maxItems":100,
  "items": {
    "type":"object",
    "properties":{"value":{"type":"number"},"unit":{"enum":["m","cm"]}},
    "required":["value","unit"],
    "additionalProperties":false
  }
}
```

**Interpretation and pitfalls.** Each element must satisfy the object schema and the array length must remain within bounds. The enum restricts unit to two accepted strings; a schema cannot automatically decide whether a physical measurement is plausible without expressing suitable rules. Some validators treat format as annotation unless assertion is enabled.

**Practice and self-check.** Test an empty array, an element missing unit, a misspelled unit and a valid array with several records. Add independently documented constraints for acceptable numeric values.



## 12. API request and response design

JSON is commonly transmitted in HTTP bodies with application/json media type. An API contract should specify endpoints, method semantics, authentication, expected status codes, field types, timestamps, pagination, errors and versioning. Distinguish an HTTP transport failure from a successful response containing an application-level error. Avoid exposing sensitive fields or internal stack traces in responses. For interoperable timestamps, use a documented format and timezone convention such as an ISO-style UTC timestamp with Z.


**Syntax and example**

```json
{
  "items":[{"id":"P100","name":"Notebook","priceMinor":599,"currency":"USD"}],
  "nextCursor":"opaque-token",
  "generatedAt":"2026-01-15T10:00:00Z"
}
```

**Interpretation and pitfalls.** An opaque pagination cursor should be passed back unchanged rather than decoded to infer record order. priceMinor represents an integer quantity using a currency-specific minor unit contract. The timestamp is a string, because JSON has no built-in date type. Avoid making clients infer units from field names alone.

**Practice and self-check.** Design an error response with a stable error code, safe user message and request correlation ID. Define which fields are required and how the last page is represented without a cursor.



## 13. JSON Pointer

RFC 6901 JSON Pointer identifies a value within a JSON document using slash-separated reference tokens. The empty string refers to the entire document. Object property names are literal reference tokens after escape processing, and array indices use zero-based decimal notation. Within a token, tilde is encoded as ~0 and slash as ~1. Pointer syntax is not a general query language: it identifies a specific location rather than filtering many nodes.


**Syntax and example**

```json
{"items":[{"name":"A"},{"name":"B"}],"a/b":{"~key":7}}
```

**Interpretation and pitfalls.** /items/1/name resolves to B. /a~1b/~0key resolves to seven. An unresolved path is an error or missing result according to the operation applying the pointer. Do not concatenate arbitrary external keys into a pointer without proper escaping.

**Practice and self-check.** Resolve /items/0 and /items/0/name. Construct a pointer for a property named a/b~c and compare the encoded token with its literal name. Test an out-of-range index.



## 14. JSON Patch and Merge Patch

RFC 6902 JSON Patch represents an ordered series of operations such as add, remove, replace, move, copy and test. Paths use JSON Pointer and operations are applied in sequence. RFC 7396 JSON Merge Patch uses a different document-shaped approach in which null removes object members, and arrays are replaced rather than merged element by element. Choose the correct media type and contract. Authorize changes at the field level and validate the final document before persistence.


**Syntax and example**

```json
[
  {"op":"test","path":"/version","value":2},
  {"op":"replace","path":"/name","value":"Updated"},
  {"op":"add","path":"/tags/-","value":"reviewed"}
]
```

**Interpretation and pitfalls.** The example assumes version equals two, name exists, and tags is an array. The hyphen is special for appending under JSON Patch add operations. Protect against concurrent modifications using an appropriate version or conditional request mechanism; a client-side patch alone does not guarantee atomic database persistence.

**Practice and self-check.** Apply the patch to {"version":2,"name":"Old","tags":[]}. Predict the final object. Change version to three and verify the test fails. Compare merge-patch behavior when a field needs an explicit stored null.



## 15. Querying documents with jq

jq is a command-line tool for processing JSON through filters. The dot filter returns the input, .name selects an object property, .items[] iterates array entries, and select filters outputs based on a condition. Pipe composition lets one filter pass values to another. jq programs can transform documents without requiring a full application, but output may contain multiple JSON values unless collected into an array. Quote filters correctly for the selected shell to prevent shell expansion.


**Syntax and example**

```bash
jq '.' data.json
jq -r '.items[].name' inventory.json
jq '[.items[] | select(.priceMinor >= 500)]' inventory.json
jq '{count:(.items|length), names:[.items[].name]}' inventory.json
```

**Interpretation and pitfalls.** -r emits raw strings rather than their quoted JSON representation, useful for display but not always safe for machine-readable interchange. The last expression creates a summary object. Missing members and type errors require explicit handling depending on the filter and data contract.

**Practice and self-check.** Create a fixture with three products and filter on price. Verify the array length matches expectations. Add a missing price and decide whether to reject or omit that entry explicitly.



## 16. JSON Lines and streaming

A large JSON array can demand considerable memory if a parser constructs the entire document in memory. JSON Lines and related newline-delimited conventions represent one JSON value per physical line, making sequential processing convenient. This is a stream format convention, not a single conventional JSON array. Each record should be serialized so actual embedded line breaks are escaped. Streaming APIs need explicit framing, limits, handling for malformed records and a policy for partially processed input.


**Syntax and example**

```json
{"id":1,"reading":12.1}
{"id":2,"reading":12.5}
{"id":3,"reading":12.0}
```

**Interpretation and pitfalls.** The lines are independently valid documents, but the three lines together are not one JSON value. A streaming reader can validate and process one record at a time. A writer may append new records without rewriting a surrounding array. Keep record delimiters and encoding consistent.

**Practice and self-check.** Write a reader iterating over UTF-8 text lines and calling json.loads on each nonempty record according to your format rules. Insert a malformed middle record and implement a clear error or quarantine policy.



## 17. Canonicalization and comparisons

Two JSON texts can represent equivalent structured values despite different whitespace, member order or escape spelling. Comparing serialized strings byte-for-byte is not a general semantic comparison. Numeric values may also be interpreted differently across parsers, especially at high precision. Canonicalization schemes define a consistent representation for applications such as signatures or hashes. RFC 8785 is one defined scheme with applicability requirements; do not invent ad hoc sorting and formatting rules for cryptographic interoperability.


**Syntax and example**

```python
import json
a = json.loads('{"x":1,"y":2}')
b = json.loads('{ "y": 2, "x": 1 }')
assert a == b
print(json.dumps(a, sort_keys=True, separators=(",",":")))
```

**Interpretation and pitfalls.** Sorting keys and compact formatting produce deterministic text for many Python inputs but are not automatically a full RFC 8785 canonicalizer. Signed payloads need an agreed canonicalization standard, encodings and supported numeric constraints. Duplicate fields undermine unambiguous interpretation.

**Practice and self-check.** Compare objects with reordered fields, arrays with reordered elements, and numeric values with different spellings. Decide which equivalence matters to your application before choosing serialization or comparison logic.



## 18. Security input validation and limits

Treat external JSON as untrusted data. Limit document byte size, nesting depth, field lengths and collection sizes as appropriate before or during processing. Reject duplicate member names when ambiguity could affect security. Never pass user-supplied JSON keys directly into security-sensitive query operators or object-merging code without validation. Prototype-related keys can be dangerous in certain JavaScript object-handling patterns even though JSON.parse itself treats them as data. Validation is not authorization: callers must be permitted to perform the requested operation.


**Syntax and example**

```javascript
function validateCount(obj) {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) throw new Error("object required");
  if (!Object.hasOwn(obj, "count") || !Number.isSafeInteger(obj.count) || obj.count < 0 || obj.count > 10000) throw new Error("invalid count");
  return obj.count;
}
```

**Interpretation and pitfalls.** The function checks a narrow contract and does not validate every field. It assumes a modern environment supporting Object.hasOwn. Bound input before parsing where possible and avoid using validation failures to echo sensitive or excessively large content into logs.

**Practice and self-check.** Test absent count, zero, negative value, decimal, array, string and overly large number. Confirm only values meeting the contract pass. Add a separate authorization check before any state-changing operation.



## 19. Versioning and testing

A reliable JSON interface has documented semantics in addition to a schema. Decide whether unknown fields are ignored, retained or rejected. Introducing a required field, changing a type, changing units or redefining null can break existing consumers. Additive optional changes may be backward compatible when older consumers tolerate new fields. Design migration and versioning policies and keep fixtures representing previously supported payloads. Test round trips, malformed inputs and boundary values.


**Syntax and example**

```json
{
  "schemaVersion":2,
  "record":{"id":"S01","temperature":{"value":23.5,"unit":"C"}},
  "metadata":{"source":"lab"}
}
```

**Interpretation and pitfalls.** The version identifies the contract, not the parser version. A migration might convert an old scalar temperature into the new value/unit object, but only if the old unit was reliably defined. Retain test fixtures and document whether producers and consumers can run with different compatible versions.

**Practice and self-check.** Create a version-one fixture and a deterministic migration to version two. Verify no data is silently lost. Test old consumers against added fields and decide whether a new major API version is necessary.



## 20. Alternatives and selection

JSON is readable and widely supported, but it is not optimal for every workload. CSV is convenient for simple rectangular data, binary serialization formats can reduce size or support explicit schemas, and columnar formats suit large analytical datasets. YAML has broader human-oriented syntax with parser-specific considerations, while XML represents markup and namespaces. Choose based on interoperability, size, latency, type fidelity, query patterns and tooling. Avoid converting data solely because a format is fashionable.


**Syntax and example**

```text
Format     Typical fit
JSON       Structured API messages and configuration
CSV        Flat tabular exchange
JSONL      Sequential records and logs
Parquet    Column-oriented analytics
Protobuf   Schema-oriented binary messages
```

**Interpretation and pitfalls.** JSON cannot natively represent binary blobs, dates or arbitrary precision contracts without conventions. Base64 strings can encode bytes but expand payload size. Compression may help repetitive text but adds processing cost and other considerations. Benchmark realistic workloads before selecting a format.

**Practice and self-check.** Represent an inventory table in JSON and CSV, noting which nested values and types need extra conventions. Compare sizes for representative records, then evaluate readability and consumer compatibility.



## Further reading

- RFC 8259, The JavaScript Object Notation (JSON) Data Interchange Format.
- ECMA-404, JSON Schema Draft 2020-12, RFC 6901 (JSON Pointer), RFC 6902 (JSON Patch), RFC 7396 (JSON Merge Patch), and jq documentation.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
