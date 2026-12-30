# NoSQL · CLI and examples

## NoSQL commands

Open the examples folder from Starter ZIP in Bash. MongoDB 7+ with mongosh on localhost. Use a disposable lab database. These examples compare three ways of representing relationships using inline documents. They create no collections. The optional orders collection is used only for shell inspection. Empty results are normal without sample records. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://www.mongodb.com/docs/manual/aggregation/) · 30 commands

### Run the examples

**Check** · Read embedded order lines. Order 7 totals 650 cents.

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file embedded.js
```

**Check** · Resolve a versioned key. The current theme is dark at revision 2.

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file versions.js
```

**Check** · Find distinct direct neighbors. The result contains B and C only.

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file edges.js
```

### Shell and document inspection

**Check** · Check the shell release independently from the server.

```bash
mongosh --version
```

**Check** · Identify the connected server version before choosing aggregation stages.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.version()'
```

**Check** · Verify the selected database before working with a collection.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.getName()'
```

**Check** · Confirm that the server accepts a small command. This does not establish write access.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.runCommand({ping:1})'
```

**Check** · Review collection names visible in the local sandbox.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.getCollectionNames()'
```

**Check** · Count documents exactly. On a large collection this can require a full scan.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.countDocuments({})'
```

**Check** · Read a fast metadata estimate when exact counts are unnecessary.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.estimatedDocumentCount()'
```

**Check** · Check whether the optional orders collection has a record without returning its payload.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.findOne({}, {_id:1})'
```

**Check** · Inspect a bounded projection. An empty collection returns an empty list.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.find({}, {sku:1,_id:0}).limit(3).toArray()'
```

**Check** · Count only records marked paid using a boolean condition.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.countDocuments({paid:true})'
```

**Check** · Filter numeric amounts before returning a small sample.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.find({cents:{$gte:500}},{cents:1}).limit(5).toArray()'
```

**Check** · Inspect status categories in the optional practice collection.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.distinct("status")'
```

### Inline transformations

**Check** · Filter an inline dataset without writing to the database.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:3},{n:8}]},{$match:{n:{$gt:4}}}]).toArray()'
```

**Check** · Return the largest value by sorting before limiting.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:3},{n:8}]},{$sort:{n:-1}},{$limit:1}]).toArray()'
```

**Check** · Count all documents remaining in the pipeline.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:3},{n:8}]},{$count:"rows"}]).toArray()'
```

**Check** · Combine all records into one sum using a constant group key.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:3},{n:8}]},{$group:{_id:null,total:{$sum:"$n"}}}]).toArray()'
```

**Check** · Compute an extra field without changing the original document.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:3}]},{$set:{doubled:{$multiply:["$n",2]}}}]).toArray()'
```

**Check** · Return a transformed label rather than the complete input.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{name:"Ada"}]},{$project:{label:{$toUpper:"$name"}}}]).toArray()'
```

### Modeling tradeoffs

**Check** · Turn a flexible map into a list of key and value pairs for reporting.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{attrs:{color:"blue",size:"M"}}]},{$project:{pairs:{$objectToArray:"$attrs"}}}]).toArray()'
```

**Check** · Remove repeated members when order is unimportant.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{tags:["a","a","b"]}]},{$project:{tags:{$setUnion:["$tags",[]]}}}]).toArray()'
```

**Check** · Compute common memberships without an application loop.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{x:[1,2],y:[2,3]}]},{$project:{shared:{$setIntersection:["$x","$y"]}}}]).toArray()'
```

**Check** · Find memberships that exist only on the left.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{x:[1,2],y:[2]}]},{$project:{left:{$setDifference:["$x","$y"]}}}]).toArray()'
```

**Check** · Read the most recent two entries from an ordered array.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:[1,2,3]}]},{$project:{tail:{$slice:["$n",-2]}}}]).toArray()'
```

**Check** · Detect mixed field types before using a numeric sort.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{v:7},{v:"7"}]},{$project:{kind:{$type:"$v"}}}]).toArray()'
```

**Check** · Choose the largest revision for each logical key.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{k:"a",v:2},{k:"a",v:4}]},{$group:{_id:"$k",latest:{$max:"$v"}}}]).toArray()'
```

**Check** · Model a composite reporting key that groups observations by region and day.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{region:"N",day:1}]},{$group:{_id:{r:"$region",d:"$day"},n:{$sum:1}}}]).toArray()'
```

**Check** · Measure how expansion changes the number of records a downstream stage receives.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{a:[1,2]}]},{$unwind:"$a"},{$count:"children"}]).toArray()'
```

## Query examples

Open the examples folder from Starter ZIP in Bash. MongoDB 7+ with mongosh on localhost. Use a disposable lab database. These examples compare three ways of representing relationships using inline documents. They create no collections. The optional orders collection is used only for shell inspection. Empty results are normal without sample records. Run each example independently. Use practice data only.

### 1. Read embedded order lines

A document owns its line items. Map each embedded item to a line cost and sum the results inside the parent document. No unwind is needed when the desired output has one row per order.

Save as `embedded.js`

```javascript
printjson(db.aggregate([
  { $documents: [{ order: 7, lines: [
    { qty: 2, cents: 250 }, { qty: 1, cents: 150 }
  ] }] },
  { $project: { order: 1, total: { $sum: { $map: {
    input: "$lines", as: "line",
    in: { $multiply: ["$$line.qty", "$$line.cents"] }
  } } } } }
]).toArray())
```

**Run**

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file embedded.js
```

> **Expected result** · Order 7 totals 650 cents.

### 2. Resolve a versioned key

Keep key, value and revision together. Sort revisions descending within each key before grouping. The first record now represents the most recent value. In production the revision must be unique for each key.

Save as `versions.js`

```javascript
printjson(db.aggregate([
  { $documents: [
    { key: "theme", rev: 1, value: "light" },
    { key: "theme", rev: 2, value: "dark" }
  ] },
  { $sort: { key: 1, rev: -1 } },
  { $group: { _id: "$key", value: { $first: "$value" },
              revision: { $first: "$rev" } } }
]).toArray())
```

**Run**

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file versions.js
```

> **Expected result** · The current theme is dark at revision 2.

### 3. Find distinct direct neighbors

Represent each edge as a document with a source and target. Match the source first and group by target to remove repeated edges. The second hop from B to D is deliberately excluded. This is a one-hop query, not a recursive traversal.

Save as `edges.js`

```javascript
printjson(db.aggregate([
  { $documents: [
    { src: "A", dst: "C" }, { src: "A", dst: "B" },
    { src: "A", dst: "B" }, { src: "B", dst: "D" }
  ] },
  { $match: { src: "A" } },
  { $group: { _id: "$dst" } },
  { $sort: { _id: 1 } }
]).toArray())
```

**Run**

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file edges.js
```

> **Expected result** · The result contains B and C only.

---

# NoSQL — Complete Cheat Sheet

> Nonrelational database concepts and practical examples for MongoDB (documents), Redis (key-value and data structures), Cassandra (wide-column), and Neo4j (graphs). Commands identify their database dialect; NoSQL is a family of systems, not one universal query language.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Database models and selection](#1-database-models-and-selection)

2. [Schema design and access patterns](#2-schema-design-and-access-patterns)

3. [MongoDB setup and BSON documents](#3-mongodb-setup-and-bson-documents)

4. [MongoDB filtering projection and ordering](#4-mongodb-filtering-projection-and-ordering)

5. [MongoDB updates deletes and atomicity](#5-mongodb-updates-deletes-and-atomicity)

6. [MongoDB indexes and query plans](#6-mongodb-indexes-and-query-plans)

7. [MongoDB aggregation pipelines](#7-mongodb-aggregation-pipelines)

8. [MongoDB embedding references and validation](#8-mongodb-embedding-references-and-validation)

9. [Redis keys values and expiration](#9-redis-keys-values-and-expiration)

10. [Redis hashes sets lists and sorted sets](#10-redis-hashes-sets-lists-and-sorted-sets)

11. [Redis cache patterns and failure behavior](#11-redis-cache-patterns-and-failure-behavior)

12. [Redis transactions persistence and streams](#12-redis-transactions-persistence-and-streams)

13. [Cassandra data model and primary keys](#13-cassandra-data-model-and-primary-keys)

14. [Cassandra CQL operations and query limitations](#14-cassandra-cql-operations-and-query-limitations)

15. [Cassandra consistency and replication](#15-cassandra-consistency-and-replication)

16. [Neo4j nodes relationships and properties](#16-neo4j-nodes-relationships-and-properties)

17. [Neo4j matching and variable length paths](#17-neo4j-matching-and-variable-length-paths)

18. [Neo4j constraints merge and transactions](#18-neo4j-constraints-merge-and-transactions)

19. [Distributed systems CAP and transaction semantics](#19-distributed-systems-cap-and-transaction-semantics)

20. [Partitioning hot keys replication and pagination](#20-partitioning-hot-keys-replication-and-pagination)

21. [Security backup observability and operations](#21-security-backup-observability-and-operations)

---

## 1. Database models and selection

NoSQL describes several database families that organize data differently from relational tables. Document databases store structured records, key-value systems retrieve values by keys, wide-column systems organize query-oriented partitions, and graph databases represent nodes and relationships. Some products support multiple models or SQL-like interfaces. NoSQL does not imply absent schemas, no transactions, infinite scale or superior performance for every workload. Choose according to the access patterns, integrity guarantees, operational constraints and team expertise.


**Syntax and example**

```text
Model          Example       Natural access pattern
Document       MongoDB       Find and update records with nested attributes
Key-value      Redis         Retrieve and update values using known keys
Wide-column    Cassandra     Access rows in known partitions
Graph          Neo4j         Traverse relationships among entities
```

**Interpretation and pitfalls.** The model shapes which questions can be answered efficiently. Relational databases remain excellent for many normalized, transactional and analytical applications. An architectural decision should compare actual requirements, including joins, query flexibility and failure behavior.

**Practice and self-check.** Design an inventory application requiring product lookup, relationship traversal and transactional quantity updates. Identify which operations could fit each model and which integrity requirements need special attention.



## 2. Schema design and access patterns

Effective database design begins with queries and invariants, not a product name. Identify how records are created, read, updated and deleted, how frequently each operation occurs, which keys are known at query time and what sorting or pagination is required. Estimate cardinality and growth, including unusually active tenants or keys. Denormalization can reduce reads at the cost of duplicated information and more complex updates. A flexible database schema still requires field types, validation, ownership and migration plans.


**Syntax and example**

```json
{"id":"P101","name":"Notebook","priceMinor":599,"currency":"USD","tags":["paper","office"],"stock":42}
```

**Interpretation and pitfalls.** A product document fits lookup by unique identifier and perhaps filtering by tags or price. Stock updates require concurrency-safe operation; copying stock to several materialized views creates consistency questions. Document size, collection growth and access locality should guide embedding decisions.

**Practice and self-check.** List five expected queries and their frequency. For each, identify the needed partition key, index or relationship. Identify which field must remain unique or must never become negative.



## 3. MongoDB setup and BSON documents

MongoDB represents data using BSON documents, which support types beyond ordinary JSON, including ObjectId, binary data, date types and distinct integer representations. Databases contain collections and collections contain documents. Each stored document has a unique _id within a collection under ordinary collection rules. The mongosh shell uses JavaScript-like syntax for operations. Establish a connection using appropriate authentication and configuration; use a separate test database for examples and do not put credentials in source code.


**Syntax and example**

```javascript
// mongosh, connected to a controlled development server
use inventory_demo
db.products.insertOne({_id:"P101", name:"Notebook", priceMinor:599, currency:"USD", stock:42})
db.products.findOne({_id:"P101"})
```

**Interpretation and pitfalls.** The example assumes an empty test collection or an unused identifier. Re-running the insert with the same _id gives a duplicate key error. Mongosh commands are MongoDB-specific and are not normal JavaScript functions in a browser. BSON dates should be represented using the driver's actual date type when needed.

**Practice and self-check.** Insert a second distinct product and retrieve each by identifier. Inspect stored data types. Define whether externally supplied identifiers or database-generated identifiers are appropriate.



## 4. MongoDB filtering projection and ordering

MongoDB find accepts a query filter and optional projection. Comparison operators include $eq, $ne, $gt, $gte, $lt, $lte, $in and logical combinations such as $and and $or. Dot notation accesses nested fields and many array queries have special matching behavior. Projection selects returned fields, while sort and limit control ordering and count. A stable pagination order needs a deterministic tie-breaker. Query operators and indexes depend on the actual stored types and collation.


**Syntax and example**

```javascript
db.products.find(
  {stock:{$gt:0}, priceMinor:{$gte:500}},
  {_id:1,name:1,priceMinor:1}
).sort({priceMinor:1,_id:1}).limit(20)
```

**Interpretation and pitfalls.** This finds in-stock products priced at least 500 minor units and sorts ascending. Ordinary inclusion projections cannot mix arbitrary inclusion and exclusion, except for special handling such as _id. Ensure queries compare compatible currencies rather than comparing amounts from unrelated currencies.

**Practice and self-check.** Insert products at prices 499, 500 and 600 and with stock zero or positive. Predict which products match. Add equal-price records and verify ordering using the identifier tie-breaker.



## 5. MongoDB updates deletes and atomicity

updateOne updates a matching document and updateMany can update several. Operators such as $set, $inc, $unset, $push and $addToSet modify selected fields. A single document write is atomic even when several fields are changed within that operation. Conditional filters can express invariants, avoiding a separate read-then-write race. Multi-document updates are not automatically one atomic transaction as a whole. Deletes are irreversible without appropriate recovery; confirm filter scope in a test environment before executing them.


**Syntax and example**

```javascript
const result = db.products.updateOne(
  {_id:"P101",stock:{$gte:1}},
  {$inc:{stock:-1}}
);
print(result.matchedCount);
// Test fixture cleanup only:
// db.products.deleteOne({_id:"P101"});
```

**Interpretation and pitfalls.** The conditional update prevents a decrement from zero for numeric stock values if all relevant writers respect the invariant. Check matchedCount to distinguish insufficient stock or absent product from a successful match. An upsert can insert a new document and should be used only when that behavior is intentional.

**Practice and self-check.** Set test stock to one, issue two conditional decrements, and verify the second no longer matches. Check final stock equals zero. Validate positive requested quantities before constructing the operation.



## 6. MongoDB indexes and query plans

Indexes help locate documents without scanning every record, but consume storage and increase write costs. A compound index orders multiple fields and supports selected query prefixes and sort patterns. Unique indexes enforce a specified uniqueness constraint, with product-specific rules for null and missing fields. Multikey indexing supports array-related access with additional constraints. Use explain to inspect winning plans, scanned keys and documents, and execution behavior on realistic input sizes. Do not index every field indiscriminately.


**Syntax and example**

```javascript
db.products.createIndex({stock:1,priceMinor:1})
db.products.find({stock:1,priceMinor:{$gte:500}}).explain("executionStats")
db.products.getIndexes()
```

**Interpretation and pitfalls.** The leading stock equality followed by a price range is a plausible access pattern for this compound index. A stock range or different sort may need a different design. Query plan choice depends on statistics, data distribution and engine behavior. Index creation and removal can impact production workloads.

**Practice and self-check.** Populate a representative controlled dataset and compare examined documents for indexed and non-indexed query patterns. Review existing indexes before introducing a new compound index.



## 7. MongoDB aggregation pipelines

An aggregation pipeline passes documents through stages such as $match, $project, $group, $sort, $limit, $unwind and $lookup. Each stage transforms the stream; grouping can change the number and meaning of records, and unwinding can produce multiple rows per array. Place selective filters early where appropriate, but allow the engine's optimizer to perform supported rewrites. Expensive sorts, joins and group operations can consume substantial memory, so assess plans and resource limits.


**Syntax and example**

```javascript
db.products.aggregate([
  {$match:{currency:"USD",stock:{$gt:0}}},
  {$group:{_id:"$currency",products:{$sum:1},averagePrice:{$avg:"$priceMinor"},units:{$sum:"$stock"}}},
  {$sort:{units:-1}}
])
```

**Interpretation and pitfalls.** The output represents aggregate records rather than original product documents. $avg averages product prices, not individual unit prices weighted by stock. Explicitly choose whether a weighted statistic or unweighted statistic answers the business question.

**Practice and self-check.** Add two products with different stock counts and calculate the average manually. Produce a weighted inventory price using sum of price times stock divided by total stock, with a policy for an empty result.



## 8. MongoDB embedding references and validation

Embedding keeps related fields in one document and can make single-document reads and updates efficient. References store identifiers to independently managed records, allowing shared entities or unbounded relationships to grow separately. Avoid indefinitely growing arrays inside one document; system document-size limits and update patterns matter. MongoDB collection validation can enforce selected document structures using supported schema syntax. Database schemas and application validators complement each other, and migration rules should address existing documents.


**Syntax and example**

```javascript
db.createCollection("sensors", {validator:{$jsonSchema:{
  bsonType:"object",
  required:["sensorId","active"],
  properties:{sensorId:{bsonType:"string"},active:{bsonType:"bool"}}
}}})
```

**Interpretation and pitfalls.** This is MongoDB's supported BSON schema dialect, not necessarily identical to the full standard JSON Schema vocabulary. It assumes a new collection named sensors. For existing collections, use documented modification and validation options rather than blindly recreating data.

**Practice and self-check.** Try inserting a valid sensor and one with active stored as the string "true". Decide how to migrate previously stored invalid documents. Create a unique sensorId index if identity requires it.



## 9. Redis keys values and expiration

Redis is a data-structure server frequently used for caches, counters, queues and fast lookups. Its commands act on named keys and support strings, hashes, lists, sets, sorted sets, streams and other structures in suitable versions. Key names often use namespaces such as app:product:P101. Redis keys and values have binary-safe semantics, although CLI examples display ordinary text. Expiration can limit key lifetime; it does not replace durable business record management or authorization.


**Syntax and example**

```redis
SET demo:product:P101 "Notebook" EX 300
GET demo:product:P101
TTL demo:product:P101
EXISTS demo:product:P101
INCR demo:views:P101
```

**Interpretation and pitfalls.** SET stores a string and sets a five-minute TTL. TTL reports remaining time or special values for missing keys and keys without expiration. INCR treats an appropriate stored string as an integer and performs a single atomic increment. Use unique test key prefixes.

**Practice and self-check.** Retrieve the key immediately and observe remaining TTL. Set another key without expiry and compare TTL. Increment a test counter several times and verify results.



## 10. Redis hashes sets lists and sorted sets

Redis data structures allow operations tailored to common access patterns. A hash maps fields to values, a set holds unique members, a list supports ordered push and pop operations, and a sorted set orders unique members by numeric scores with defined tie behavior. Choose data structures according to expected operations rather than serializing everything into a large opaque string. Avoid operations retrieving unbounded collections in latency-sensitive requests. Set suitable memory policies and expiry for temporary data.


**Syntax and example**

```redis
HSET demo:user:1 name Alice status active
HGET demo:user:1 name
SADD demo:tags paper office paper
SMEMBERS demo:tags
LPUSH demo:queue job1 job2
RPOP demo:queue
ZADD demo:scores 10 alice 20 bob
ZREVRANGE demo:scores 0 1 WITHSCORES
```

**Interpretation and pitfalls.** The set contains two unique members. The list pop returns the oldest item in this simple push-left/pop-right convention, but it provides no robust acknowledgment by itself. Sorted-set scores are finite-precision floating numbers; use appropriate precision and tie assumptions.

**Practice and self-check.** Add a third sorted-set member and inspect ranking. Update a hash field without replacing other fields. Test missing keys and distinguish empty results from unexpected type errors.



## 11. Redis cache patterns and failure behavior

A cache-aside pattern reads from the cache first and falls back to the authoritative store on a miss. The application populates the cache with a bounded TTL. Writes may invalidate or refresh cache entries according to consistency requirements. Cached data can be stale, and concurrent misses can trigger a stampede against the source. Design sensible expiration jitter, bounded load, negative-cache policies and invalidation strategies. Never depend on cache existence as the only proof of durable state.


**Syntax and example**

```python
# Pseudocode: client and authoritative loader are supplied
def get_product(client, product_id, load):
    key = "product:" + product_id
    cached = client.get(key)
    if cached is not None:
        return cached
    value = load(product_id)
    if value is not None:
        client.set(key, value, ex=60)
    return value
```

**Interpretation and pitfalls.** This sketch assumes consistent serialization and client return types, with no handling of network errors or concurrent writes. A robust design defines behavior when Redis is unavailable and uses appropriately scoped keys so tenants cannot retrieve one another's cached data.

**Practice and self-check.** Simulate a cache miss, cache hit and expired key with a fake client. Count source calls. Describe what happens when the product is updated between the authoritative read and cache population.



## 12. Redis transactions persistence and streams

MULTI queues commands for execution by EXEC, while WATCH supports optimistic checks for selected keys. Redis transactions do not provide traditional rollback of every runtime command error. Lua scripting or supported functions can express atomic server-side logic but should avoid long blocking work. Persistence mechanisms such as RDB snapshots and AOF have different durability and recovery behavior; replication alone is not a backup. Streams and consumer groups can represent message delivery with acknowledgment and pending-entry management.


**Syntax and example**

```redis
MULTI
INCR demo:requests
INCR demo:total
EXEC
XADD demo:events * kind created id P101
XRANGE demo:events - + COUNT 10
```

**Interpretation and pitfalls.** EXEC runs queued commands without interleaving from other clients, subject to documented transaction behavior. A stream stores entries with IDs; consumers need retention, acknowledgment and retry policies. End-to-end exactly-once side effects are not automatically guaranteed.

**Practice and self-check.** Use a test stream and create a small consumer group according to the selected version's documentation. Acknowledge processed items and simulate a consumer interruption. Explain how idempotent processing helps avoid duplicate effects.



## 13. Cassandra data model and primary keys

Apache Cassandra uses a distributed wide-column model with Cassandra Query Language (CQL). Tables organize rows by partition key and clustering columns. The partition key determines data placement, while clustering columns determine ordering within a partition. Design tables for known queries and duplicate data deliberately when needed. Very large or heavily accessed partitions can become bottlenecks. Suitable partition keys distribute work while keeping each query's partition count and data size manageable.


**Syntax and example**

```sql
-- Existing test keyspace selected
CREATE TABLE sensor_readings (
  sensor_id text, day date, ts timestamp, value double,
  PRIMARY KEY ((sensor_id, day), ts)
) WITH CLUSTERING ORDER BY (ts DESC);
```

**Interpretation and pitfalls.** The partition key is the pair sensor_id and day, and ts is the clustering key. Queries for a single sensor and day can efficiently access readings in time order. A timestamp alone may not be unique for multiple measurements at the same instant; include a disambiguating clustering component if needed.

**Practice and self-check.** Design a table for readings by device and month. Estimate partition growth at one observation per second. Choose a time bucket appropriate to expected range queries and storage limits.



## 14. Cassandra CQL operations and query limitations

CQL resembles SQL but operates under different data-model constraints. INSERT and UPDATE often act as upserts under key-based semantics, and primary-key restrictions determine efficient query access. DELETE creates deletion markers under the storage engine's model; compaction and repair affect their lifecycle. Querying arbitrary non-key columns may require an appropriate supported index or redesign. ALLOW FILTERING can allow expensive access patterns rather than making them efficient. Avoid depending on broad filtering for core high-volume queries.


**Syntax and example**

```sql
INSERT INTO sensor_readings (sensor_id,day,ts,value)
VALUES ('S1','2026-01-15','2026-01-15T10:00:00Z',23.5);
SELECT ts,value FROM sensor_readings
WHERE sensor_id='S1' AND day='2026-01-15'
LIMIT 10;
```

**Interpretation and pitfalls.** The query supplies both partition-key components and asks for the first ten rows under declared clustering ordering. CQL timestamp and date literals need supported formats and correct timezone interpretation. There is no general relational join operation for arbitrary tables.

**Practice and self-check.** Insert readings with different timestamps for the same partition and confirm the most recent are returned first. Create a separate query-oriented model for searching by a global time interval rather than scanning every partition.



## 15. Cassandra consistency and replication

Cassandra distributes data using replication strategies and supports configurable consistency levels for operations, such as ONE, QUORUM and LOCAL_QUORUM where applicable. Replication factor specifies how many replicas should store a partition under the configured topology. Consistency choices affect latency, availability and visibility of writes. Under appropriate conditions, intersecting read and write quorums improve visibility guarantees, but do not automatically provide full serializable transactions or eliminate conflict resolution and timing concerns. Use production-appropriate topology configuration.


**Syntax and example**

```sql
-- cqlsh session, example only in configured test environment
CONSISTENCY LOCAL_QUORUM;
SELECT ts,value FROM sensor_readings
WHERE sensor_id='S1' AND day='2026-01-15';
```

**Interpretation and pitfalls.** LOCAL_QUORUM requires an appropriate number of responding replicas in the local data center, so actual success depends on topology and health. Lightweight transactions use conditional semantics such as IF NOT EXISTS with additional coordination and performance tradeoffs.

**Practice and self-check.** In a controlled multi-replica test, compare observed behavior under documented consistency levels during a replica outage. Record which operations succeed, fail or time out. Decide what application guarantees are required.



## 16. Neo4j nodes relationships and properties

A property graph represents entities as nodes and connections as typed relationships. Nodes can carry labels, and nodes and relationships can contain properties. Graph databases are useful when paths, neighborhoods or evolving relationships are central to the domain. Cypher expresses graph patterns declaratively. Choose relationship direction and semantics deliberately, even when some queries traverse both ways. Define unique application identifiers rather than relying indefinitely on internal identifiers that may be reused or differ across environments.


**Syntax and example**

```cypher
CREATE (a:Person {id:'A',name:'Alice'})
CREATE (b:Person {id:'B',name:'Bob'})
CREATE (a)-[:KNOWS {since:2024}]->(b)
```

**Interpretation and pitfalls.** This creates two nodes and a directed KNOWS relationship in a controlled test database. CREATE makes new elements on each execution. Use a uniqueness constraint and appropriate MERGE patterns when an operation should find or create an existing entity.

**Practice and self-check.** Create a third person and another relationship. Draw the nodes and directed edges on paper. Decide whether KNOWS is conceptually symmetric and whether queries should traverse either direction.



## 17. Neo4j matching and variable length paths

MATCH finds graph patterns, WHERE applies constraints, RETURN selects results and ORDER BY and LIMIT shape output. Relationship types and node labels can restrict matches and improve clarity. Variable-length path patterns explore more than one relationship hop, which can generate large result sets in densely connected graphs. Set bounded traversal depths and suitable conditions. A graph pattern often returns multiple rows representing distinct matches; use DISTINCT only when removing duplicates matches the intended semantics.


**Syntax and example**

```cypher
MATCH (a:Person {id:'A'})-[:KNOWS]->(b:Person)
RETURN b.id AS id, b.name AS name
ORDER BY name;
MATCH (a:Person {id:'A'})-[:KNOWS*1..3]->(b:Person)
RETURN DISTINCT b.id AS reachable;
```

**Interpretation and pitfalls.** The first query returns direct outgoing acquaintances. The second explores paths of one through three KNOWS relationships and returns distinct destination identifiers. It may include the starting node if cycles permit a matching path. Query syntax and path semantics should be checked for the chosen Cypher version.

**Practice and self-check.** Add a cycle and predict the reachable nodes. Compare outgoing-only and undirected relationship matching. Limit path depth and inspect the execution plan before applying a traversal to a large graph.



## 18. Neo4j constraints merge and transactions

Constraints enforce selected integrity requirements, while indexes help locate nodes by labels and properties. MERGE matches an entire specified pattern or creates missing elements according to its semantics; it is not a universal partial graph merge. To control duplicate creation, merge uniquely identified nodes separately and then merge the relationship. Parameters should carry user input rather than concatenating arbitrary query fragments. Managed transaction functions and database transactions provide mechanisms for grouping related operations.


**Syntax and example**

```cypher
CREATE CONSTRAINT person_id IF NOT EXISTS
FOR (p:Person) REQUIRE p.id IS UNIQUE;
MERGE (a:Person {id:'A'})
SET a.name = 'Alice'
MERGE (b:Person {id:'B'})
SET b.name = 'Bob'
MERGE (a)-[:KNOWS]->(b);
```

**Interpretation and pitfalls.** The uniqueness constraint assumes existing data conforms or must be repaired first. The pattern uses endpoint identifiers independently before matching the relationship. Constraint capabilities and syntax vary with database version and edition.

**Practice and self-check.** Run the merge twice in a controlled database and verify counts do not unexpectedly double. Test a conflicting identifier. Add query parameters using a supported Neo4j driver.



## 19. Distributed systems CAP and transaction semantics

Distributed databases face network partitions, delays and independent failures. The CAP theorem concerns the tradeoff between linearizable consistency and availability during a partition in its formal model; it does not say that every database permanently chooses only two of three unrelated features. Consistency has many meanings: atomicity, isolation, causal visibility, eventual convergence and read-your-writes are different properties. Evaluate guarantees operation by operation rather than relying on marketing labels.


**Syntax and example**

```text
Question                       Requirement
Can a reader see a stale value? Visibility model
Can two writes violate a rule?  Isolation and invariants
Can acknowledged data be lost?  Durability and failure assumptions
Can requests time out?         Availability and retry strategy
```

**Interpretation and pitfalls.** ACID and BASE are broad terminology rather than exact specifications for all products. A system can expose strong guarantees for some operations and weaker guarantees for others. Understand replication, acknowledgement, transaction boundaries and failure handling under real deployment conditions.

**Practice and self-check.** Analyze a two-item reservation that must not oversell stock. Identify which operations must be atomic and whether the chosen database supports them. Decide what the application does after an ambiguous timeout.



## 20. Partitioning hot keys replication and pagination

Sharding or partitioning distributes data across nodes; replication stores additional copies for fault tolerance or read patterns. They address different goals and can be used together. Choose keys with appropriate cardinality and distribution to avoid hotspots, but account for query routing and range access. Large offsets can be inefficient for deep pagination; cursor-based pagination uses a stable ordering and continuation key. Concurrent writes may affect page contents unless the query strategy establishes a suitable consistency snapshot.


**Syntax and example**

```javascript
// MongoDB keyset pagination example after a previous page
db.products.find({$or:[
  {priceMinor:{$gt:599}},
  {priceMinor:599,_id:{$gt:"P101"}}
]}).sort({priceMinor:1,_id:1}).limit(20)
```

**Interpretation and pitfalls.** This assumes priceMinor/_id form a stable comparison order and that the cursor corresponds to that order. A compatible index is important. If mutable prices change during pagination, records may appear or disappear between pages. Similar pagination approaches differ in other database models.

**Practice and self-check.** Create duplicate-price products and test page boundaries with small limits. Explain how price changes between requests could affect results. Consider an immutable ordering or snapshot where exact enumeration is required.



## 21. Security backup observability and operations

Secure database deployments restrict network exposure, enable authentication and authorization, use appropriate transport encryption, and store credentials in a managed secret system. Validate external inputs and use parameterized driver APIs or allowlisted query structures to prevent injection and unauthorized operators. Do not expose administrative commands or unrestricted query endpoints to ordinary clients. Backup procedures need tested restoration, retention and recovery objectives; replicas can reproduce accidental deletion. Observe latency percentiles, storage growth, replication lag and errors without logging sensitive record contents.


**Syntax and example**

```python
# MongoDB driver example: validate before constructing filter
def product_filter(product_id):
    if not isinstance(product_id, str) or not (1 <= len(product_id) <= 100):
        raise ValueError("invalid product identifier")
    return {"_id": product_id}
```

**Interpretation and pitfalls.** A typed value prevents arbitrary submitted operators from being used in this filter. Authorization remains separate: permitted tenant and resource access must be checked. Use database-specific security controls, backups and recovery instructions for the deployed environment rather than generic commands that might damage production data.

**Practice and self-check.** Test string, dictionary, list and oversized identifier inputs. Conduct a restore drill in an isolated environment using a verified backup and measure recovery time. Document the difference between successful backup creation and a successful tested recovery.



## Further reading

- MongoDB manual and driver documentation.
- Redis command, persistence and data-modeling documentation.
- Apache Cassandra documentation and CQL reference.
- Neo4j Cypher manual and database documentation.
- Database vendor documentation for the deployed version, security settings, replication and backup procedures.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
