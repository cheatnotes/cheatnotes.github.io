# MongoDB · CLI and examples

## MongoDB commands

Open the examples folder from Starter ZIP in Bash. MongoDB 7+ and mongosh. Use a local development server on the default port. The database-level aggregate starts with $documents so the examples require no collection or writes. The optional orders collection is used only for shell inspection. Empty results are normal without sample records. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://www.mongodb.com/docs/mongodb-shell/reference/options/) · 30 commands

### Run the examples

**Check** · Sum only paid orders. Ada has 750 paid cents.

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file paid.js
```

**Check** · Unwind a list of tags. db appears twice and cli once.

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file tags.js
```

**Check** · Compare two fields. Only pen needs replenishment.

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file stock.js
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

### Aggregation patterns

**Check** · Provide a numeric default for missing or null entries.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:1},{}]},{$project:{n:{$ifNull:["$n",0]}}}]).toArray()'
```

**Check** · Convert a clean numeric string before aggregation.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{n:"12"}]},{$set:{units:{$toInt:"$n"}}}]).toArray()'
```

**Check** · Read the final element without expanding a document per value.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{a:[4,7]}]},{$project:{last:{$arrayElemAt:["$a",-1]}}}]).toArray()'
```

**Check** · Count array members while keeping one result per parent.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{a:[4,7]}]},{$project:{size:{$size:"$a"}}}]).toArray()'
```

**Check** · Compute an average over numeric input.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{x:3},{x:9}]},{$group:{_id:null,avg:{$avg:"$x"}}}]).toArray()'
```

**Check** · Group identical labels and order by descending frequency.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{x:"a"},{x:"b"},{x:"a"}]},{$sortByCount:"$x"}]).toArray()'
```

**Check** · Evaluate a computed predicate inside match.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.aggregate([{$documents:[{x:1},{x:5}]},{$match:{$expr:{$gt:["$x",2]}}}]).toArray()'
```

**Check** · Read the proposed filter plan on a practice collection without running a full benchmark.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.orders.find({paid:true}).explain("queryPlanner").queryPlanner.winningPlan'
```

**Check** · Inspect collection options before deciding whether application-side validation is enough.

```bash
mongosh --quiet --norc mongodb://127.0.0.1:27017/lab --eval 'db.getCollectionInfos({name:"orders"})'
```

## Query examples

Open the examples folder from Starter ZIP in Bash. MongoDB 7+ and mongosh. Use a local development server on the default port. The database-level aggregate starts with $documents so the examples require no collection or writes. The optional orders collection is used only for shell inspection. Empty results are normal without sample records. Run each example independently. Use practice data only.

### 1. Sum only paid orders

Filter first so pending orders never enter the accumulator. Group by the customer field and add numeric cents. The inline documents make the result independent of existing collections.

Save as `paid.js`

```javascript
printjson(db.aggregate([
  { $documents: [
    { name: "Ada", paid: true, cents: 500 },
    { name: "Ada", paid: true, cents: 250 },
    { name: "Bo", paid: false, cents: 800 }
  ] },
  { $match: { paid: true } },
  { $group: { _id: "$name", cents: { $sum: "$cents" } } }
]).toArray())
```

**Run**

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file paid.js
```

> **Expected result** · Ada has 750 paid cents.

### 2. Unwind a list of tags

Unwind emits a document for each tag. Grouping afterwards counts occurrences. If one document repeats a tag it contributes twice, so deduplicate first when measuring document frequency.

Save as `tags.js`

```javascript
printjson(db.aggregate([
  { $documents: [{ tags: ["db", "cli"] }, { tags: ["db"] }] },
  { $unwind: "$tags" },
  { $group: { _id: "$tags", n: { $sum: 1 } } },
  { $sort: { n: -1, _id: 1 } }
]).toArray())
```

**Run**

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file tags.js
```

> **Expected result** · db appears twice and cli once.

### 3. Compare two fields

Use an aggregation expression inside match when both operands come from the current document. Prefix field references with a dollar sign. Projection limits the response to the product identifier.

Save as `stock.js`

```javascript
printjson(db.aggregate([
  { $documents: [
    { sku: "pen", stock: 2, minimum: 4 },
    { sku: "bag", stock: 8, minimum: 3 }
  ] },
  { $match: { $expr: { $lt: ["$stock", "$minimum"] } } },
  { $project: { _id: 0, sku: 1 } }
]).toArray())
```

**Run**

```bash
mongosh --quiet --norc "mongodb://127.0.0.1:27017/lab" --file stock.js
```

> **Expected result** · Only pen needs replenishment.

---

# MongoDB Comprehensive Cheatsheet

> **Complete MongoDB cheatsheet covering databases, collections, CRUD operations, query/update operators, aggregation pipeline, indexing, data types, performance tuning, and best practices. Includes practical examples for both beginners and advanced developers working with MongoDB.**


## Table of Contents

1. [Basic Concepts](#1-basic-concepts)
2. [Installation & Setup](#2-installation--setup)
3. [Database Operations](#3-database-operations)
4. [Collection Operations](#4-collection-operations)
5. [CRUD Operations](#5-crud-operations)
   - [Create (Insert)](#create-insert)
   - [Read (Query)](#read-query)
   - [Update](#update)
   - [Delete](#delete)
6. [Query Operators](#6-query-operators)
   - [Comparison Operators](#comparison-operators)
   - [Logical Operators](#logical-operators)
   - [Element Operators](#element-operators)
   - [Evaluation Operators](#evaluation-operators)
   - [Array Operators](#array-operators)
7. [Update Operators](#7-update-operators)
   - [Field Operators](#field-operators)
   - [Array Update Operators](#array-update-operators)
8. [Aggregation Pipeline](#8-aggregation-pipeline)
   - [Stages](#stages)
   - [Common Expressions](#common-expressions)
9. [Indexing](#9-indexing)
10. [Data Types](#10-data-types)
11. [Useful Shell Commands](#11-useful-shell-commands)
12. [Performance & Best Practices](#12-performance--best-practices)

---

## 1. Basic Concepts

| Concept | SQL Equivalent | Description |
|---------|---------------|-------------|
| Database | Database | Container for collections |
| Collection | Table | Group of documents |
| Document | Row | JSON-like record |
| Field | Column | Key-value pair |
| Embedded Document | Join (via foreign key) | Nested sub-document |
| Reference | Foreign Key | Link between collections |

---

## 2. Installation & Setup

### Start MongoDB Server
```bash
# Linux/macOS
sudo systemctl start mongod
mongod --dbpath /path/to/data

# Windows (as administrator)
net start MongoDB
mongod --dbpath C:\data\db

# Connection string
mongodb://localhost:27017
mongodb://username:password@host:27017/dbname
```

### Connect to Shell
```bash
mongosh                          # Connect to localhost:27017
mongosh "mongodb://localhost:27017"
mongosh --username admin --password pass --host localhost --port 27017
```

---

## 3. Database Operations

```javascript
// Show all databases
show dbs
show databases

// Create / Switch to database (use creates if doesn't exist)
use myDatabase

// Check current database
db

// Drop current database
db.dropDatabase()

// List databases with size
db.adminCommand('listDatabases')
```

---

## 4. Collection Operations

```javascript
// Create collection
db.createCollection("users")
db.createCollection("logs", { capped: true, size: 1048576 })  // capped with 1MB max

// Show collections
show collections
db.getCollectionNames()

// Drop collection
db.users.drop()

// Rename collection
db.users.renameCollection("customers")

// Check collection stats
db.users.stats()

// Check if collection is capped
db.users.isCapped()
```

---

## 5. CRUD Operations

### Create (Insert)

```javascript
// Insert single document
db.users.insertOne({
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    status: "active"
})

// Insert multiple documents
db.users.insertMany([
    { name: "Jane", email: "jane@example.com", age: 25 },
    { name: "Bob", email: "bob@example.com", age: 35 }
])

// Insert with custom _id
db.users.insertOne({ _id: 1001, name: "Custom ID", age: 40 })
```

### Read (Query)

```javascript
// Find all documents
db.users.find()
db.users.find().pretty()     // Formatted output

// Find with filter
db.users.find({ age: 30 })
db.users.find({ age: 30, status: "active" })  // AND condition

// Find one document
db.users.findOne({ name: "John Doe" })

// Projection (select specific fields)
db.users.find({}, { name: 1, email: 1, _id: 0 })  // 1 = include, 0 = exclude

// Limit, Skip, Sort
db.users.find().limit(5)
db.users.find().skip(10)
db.users.find().sort({ age: 1 })      // ascending
db.users.find().sort({ age: -1 })     // descending
db.users.find().sort({ age: -1, name: 1 })

// Count documents
db.users.countDocuments({ age: { $gt: 25 } })
db.users.estimatedDocumentCount()     // Approximate count
```

### Update

```javascript
// Update one document
db.users.updateOne(
    { name: "John Doe" },           // Filter
    { $set: { age: 31, status: "inactive" } }
)

// Update multiple documents
db.users.updateMany(
    { status: "active" },
    { $set: { lastLogin: new Date() } }
)

// Replace entire document
db.users.replaceOne(
    { name: "John Doe" },
    { name: "John Smith", email: "john.smith@example.com", age: 32 }
)

// Upsert (insert if doesn't exist)
db.users.updateOne(
    { email: "new@example.com" },
    { $set: { name: "New User", created: new Date() } },
    { upsert: true }
)
```

### Delete

```javascript
// Delete one document
db.users.deleteOne({ name: "John Doe" })

// Delete multiple documents
db.users.deleteMany({ status: "inactive" })

// Delete all documents
db.users.deleteMany({})

// Find and delete (returns deleted document)
db.users.findOneAndDelete({ age: { $lt: 18 } })
```

---

## 6. Query Operators

### Comparison Operators

| Operator | Meaning |
|----------|---------|
| `$eq` | Equal to |
| `$ne` | Not equal to |
| `$gt` | Greater than |
| `$gte` | Greater than or equal to |
| `$lt` | Less than |
| `$lte` | Less than or equal to |
| `$in` | In array |
| `$nin` | Not in array |

```javascript
db.users.find({ age: { $gt: 25, $lt: 50 } })
db.users.find({ status: { $in: ["active", "pending"] } })
db.users.find({ age: { $ne: 30 } })
```

### Logical Operators

| Operator | Meaning |
|----------|---------|
| `$and` | All conditions true |
| `$or` | At least one condition true |
| `$nor` | None of the conditions true |
| `$not` | Negates condition |

```javascript
db.users.find({ $or: [{ age: { $lt: 20 } }, { age: { $gt: 60 } }] })
db.users.find({ $and: [{ age: { $gte: 18 } }, { status: "active" }] })
db.users.find({ $nor: [{ status: "inactive" }, { age: { $lt: 18 } }] })
```

### Element Operators

```javascript
db.users.find({ email: { $exists: true } })      // Field exists
db.users.find({ phone: { $type: "string" } })    // Field type
db.users.find({ age: { $type: "number" } })
```

### Evaluation Operators

```javascript
// Regular expression
db.users.find({ name: { $regex: /^John/i } })
db.users.find({ email: { $regex: /@gmail\.com$/ } })

// Where (JavaScript expression - use rarely, slower)
db.users.find({ $where: "this.age > 30" })

// Modulo
db.users.find({ age: { $mod: [5, 0] } })  // age divisible by 5
```

### Array Operators

```javascript
// Array with specific element
db.users.find({ tags: "premium" })

// Match all elements in array
db.users.find({ tags: { $all: ["premium", "verified"] } })

// Array size
db.users.find({ tags: { $size: 3 } })

// Element match
db.users.find({ 
    scores: { $elemMatch: { $gte: 80, $lte: 90 } }
})

// Match by index position
db.users.find({ "tags.0": "admin" })
```

---

## 7. Update Operators

### Field Operators

| Operator | Description |
|----------|-------------|
| `$set` | Set field value |
| `$unset` | Remove field |
| `$inc` | Increment field (numeric) |
| `$mul` | Multiply field |
| `$rename` | Rename field |
| `$min` | Update if new value is lower |
| `$max` | Update if new value is higher |
| `$currentDate` | Set to current date |

```javascript
db.users.updateOne(
    { name: "John" },
    { 
        $set: { city: "New York" },
        $inc: { loginCount: 1 },
        $rename: { "phone": "contactNumber" },
        $currentDate: { lastModified: true }
    }
)
```

### Array Update Operators

```javascript
// Add element to array
db.users.updateOne(
    { name: "John" },
    { $push: { tags: "new-tag" } }
)

// Add multiple elements
db.users.updateOne(
    { name: "John" },
    { $push: { tags: { $each: ["tag1", "tag2"] } } }
)

// Add to array with ordering/slicing
db.users.updateOne(
    { name: "John" },
    { 
        $push: { 
            logs: { 
                $each: ["new log"], 
                $slice: -10,   // Keep last 10
                $sort: -1      // Sort descending
            } 
        } 
    }
)

// Remove elements
db.users.updateOne(
    { name: "John" },
    { $pop: { tags: 1 } }       // Remove last element
)

db.users.updateOne(
    { name: "John" },
    { $pop: { tags: -1 } }      // Remove first element
)

db.users.updateOne(
    { name: "John" },
    { $pull: { tags: "old-tag" } }  // Remove specific value
)

db.users.updateOne(
    { name: "John" },
    { $pullAll: { tags: ["tag1", "tag2"] } }  // Remove multiple
)

// Update specific array element
db.users.updateOne(
    { name: "John", "tags.tagName": "old" },
    { $set: { "tags.$.tagName": "new" } }  // $ is positional operator
)
```

---

## 8. Aggregation Pipeline

### Stages

```javascript
db.users.aggregate([
    { $match: { status: "active" } },           // Filter documents
    { $group: { _id: "$city", count: { $sum: 1 } } }, // Group by city
    { $sort: { count: -1 } },                   // Sort by count desc
    { $limit: 5 },                              // Top 5 cities
    { $project: { city: "$_id", count: 1, _id: 0 } }, // Reshape output
    { $unwind: "$tags" },                       // Deconstruct array
    { $lookup: {                                 // Join with another collection
        from: "orders",
        localField: "_id",
        foreignField: "userId",
        as: "userOrders"
    }},
    { $addFields: { fullName: { $concat: ["$firstName", " ", "$lastName"] } } },
    { $out: "active_users_report" }             // Output to collection
])
```

### Common Expressions

```javascript
// Mathematical
{ $sum: "$age" }           // Sum
{ $avg: "$age" }           // Average
{ $min: "$age" }           // Minimum
{ $max: "$age" }           // Maximum
{ $multiply: ["$price", "$quantity"] }
{ $divide: ["$total", "$count"] }

// String
{ $concat: ["$first", " ", "$last"] }
{ $toUpper: "$name" }
{ $toLower: "$name" }
{ $substr: ["$phone", 0, 3] }
{ $strLenCP: "$name" }

// Conditional
{ $cond: { if: { $gte: ["$age", 18] }, then: "Adult", else: "Minor" } }
{ $ifNull: ["$phone", "No phone"] }
{ $switch: { branches: [...] } }

// Date
{ $year: "$createdAt" }
{ $month: "$createdAt" }
{ $dayOfMonth: "$createdAt" }
{ $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }

// Array
{ $size: "$tags" }
{ $arrayElemAt: ["$items", 0] }
{ $filter: { input: "$items", as: "item", cond: { $gte: ["$$item.price", 100] } } }
{ $map: { input: "$items", as: "item", in: { $multiply: ["$$item.price", 1.1] } } }
```

---

## 9. Indexing

```javascript
// Create indexes
db.users.createIndex({ email: 1 })                    // Single field (ascending)
db.users.createIndex({ age: -1 })                     // Descending
db.users.createIndex({ name: 1, age: -1 })            // Compound index
db.users.createIndex({ tags: 1 })                     // Array field (multikey)
db.users.createIndex({ email: 1 }, { unique: true })  // Unique index
db.users.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })  // TTL index
db.users.createIndex({ location: "2dsphere" })        // Geospatial index
db.users.createIndex({ name: "text", description: "text" })  // Text index

// Text search
db.users.find({ $text: { $search: "john doe" } })
db.users.find({ $text: { $search: "\"exact phrase\"" } })

// List indexes
db.users.getIndexes()

// Drop index
db.users.dropIndex("email_1")
db.users.dropIndexes()  // Drop all indexes except _id

// Index options
db.users.createIndex(
    { email: 1 },
    { 
        unique: true,
        sparse: true,      // Skip documents missing field
        background: true,  // Build in background
        name: "email_unique_idx"
    }
)
```

---

## 10. Data Types

| Type | Example |
|------|---------|
| Double | `{ price: 19.99 }` |
| String | `{ name: "John" }` |
| Object | `{ address: { city: "NYC" } }` |
| Array | `{ tags: ["a", "b"] }` |
| Binary data | `{ file: BinData(0, "base64...") }` |
| ObjectId | `{ _id: ObjectId("507f1f77bcf86cd799439011") }` |
| Boolean | `{ active: true }` |
| Date | `{ created: new Date() }` |
| Null | `{ deletedAt: null }` |
| Regular Expression | `{ pattern: /^abc/i }` |
| Integer (32-bit) | `{ count: NumberInt(42) }` |
| Long (64-bit) | `{ bigNum: NumberLong(9999999999) }` |
| Decimal (128-bit) | `{ exact: NumberDecimal("10.99") }` |

---

## 11. Useful Shell Commands

```javascript
// General
help                                           // MongoDB help
db.help()                                      // Database methods help
db.collection.help()                          // Collection methods help

// Stats & Info
db.stats()                                     // Database stats
db.serverStatus()                              // Server status
db.currentOp()                                 // Current operations
db.killOp(<opId>)                              // Kill operation

// Bulk operations
var bulk = db.users.initializeUnorderedBulkOp()
bulk.insert({ name: "User1" })
bulk.find({ name: "User2" }).update({ $set: { status: "active" } })
bulk.execute()

// Export/Import data
// Terminal commands:
// mongoexport --db mydb --collection users --out users.json
// mongoimport --db mydb --collection users --file users.json
// mongodump --db mydb --out backup/
// mongorestore --db mydb backup/mydb/

// Explain plan
db.users.find({ age: { $gt: 25 } }).explain("executionStats")

// Validate collection
db.users.validate({ full: true })
```

---

## 12. Performance & Best Practices

### Schema Design

1. **Embed for "contains" relationships** (one-to-few)
2. **Reference for "many" relationships** (one-to-many/many-to-many)
3. **Avoid unbounded arrays** (use referencing instead)
4. **Design for application query patterns**

### Query Optimization

```javascript
// Use covered queries
db.users.createIndex({ status: 1, age: 1 })
db.users.find({ status: "active" }, { status: 1, age: 1, _id: 0 })

// Use projection to limit returned fields
db.users.find({}, { password: 0 })  // Exclude password

// Use limit for pagination
db.users.find().skip(100).limit(20)  // Avoid large skips, use range queries instead

// Prefer $in over multiple $or conditions
// Good:
db.users.find({ status: { $in: ["active", "pending"] } })
// Avoid:
db.users.find({ $or: [{ status: "active" }, { status: "pending" }] })
```

### Indexing Tips

1. **Create indexes for frequently queried fields**
2. **Order matters in compound indexes** (equality → sort → range)
3. **Use sparse indexes for optional fields**
4. **Avoid indexes with high write load**
5. **Monitor index usage** with `db.collection.aggregate([{ $indexStats: {} }])`

### Write Concerns & Read Preferences

```javascript
// Write concern
db.users.insertOne({ name: "John" }, { writeConcern: { w: "majority", wtimeout: 5000 } })

// Read preference
db.users.find().readPref("secondaryPreferred")  // primary, secondary, nearest, etc.
```

### Monitoring

```javascript
// Enable profiling for slow queries
db.setProfilingLevel(2)  // 0=off, 1=slow (>100ms), 2=all
db.setProfilingLevel(1, { slowms: 50 })

// View profile data
db.system.profile.find().pretty()

// Check current queries
db.currentOp({ "active": true })

// Check indexes used
db.collection.aggregate([{ $indexStats: {} }])
```

---
