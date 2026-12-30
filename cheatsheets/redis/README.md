# Redis · CLI and examples

## Redis commands

Open the examples folder from Starter ZIP in Bash. Redis 7+ and redis-cli on a disposable localhost instance. Use a dedicated empty database. The command files are redis-cli input. They write reserved cn:lab keys and set five-minute expirations. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://redis.io/docs/latest/develop/tools/cli/) · 30 commands

### Run the examples

**Change** · Reserve an expiring counter. GET returns 7. TTL is positive and at most 300 immediately after the run.

```bash
redis-cli --raw < counter.redis
```

**Change** · Read selected hash fields. The final values are Ada and editor.

```bash
redis-cli --raw < profile.redis
```

**Change** · Read the leaderboard. Ada 12 then Bo 9.

```bash
redis-cli --raw < scores.redis
```

### Connection and lifetime

**Check** · Check whether the installed client supports the output options shown here.

```bash
redis-cli --version
```

**Check** · Expect PONG from a reachable server that accepts the current session.

```bash
redis-cli PING
```

**Check** · Read server seconds and microseconds when comparing expiration behavior.

```bash
redis-cli TIME
```

**Check** · Count keys in the currently selected practice database.

```bash
redis-cli DBSIZE
```

**Check** · Distinguish an absent counter from a zero value.

```bash
redis-cli EXISTS cn:lab:units
```

**Check** · Confirm that numeric counters use the string data type.

```bash
redis-cli TYPE cn:lab:units
```

**Check** · Read the current counter without extending its lifetime.

```bash
redis-cli GET cn:lab:units
```

**Check** · Interpret -2 as missing and -1 as present without expiry.

```bash
redis-cli TTL cn:lab:units
```

**Check** · Inspect the remaining time with millisecond precision.

```bash
redis-cli PTTL cn:lab:units
```

**Check** · Measure the number of stored bytes rather than the represented number.

```bash
redis-cli STRLEN cn:lab:units
```

**Check** · Read two keys in one trip. Missing values retain their position.

```bash
redis-cli MGET cn:lab:units cn:lab:missing
```

### Hashes and scores

**Check** · Read just one field from the profile created earlier.

```bash
redis-cli HGET cn:lab:user name
```

**Check** · Request fields in the desired display order.

```bash
redis-cli HMGET cn:lab:user role name
```

**Check** · Count fields without returning all values.

```bash
redis-cli HLEN cn:lab:user
```

**Check** · Distinguish an absent field from an empty string.

```bash
redis-cli HEXISTS cn:lab:user role
```

**Check** · Inspect field names in the small sample hash.

```bash
redis-cli HKEYS cn:lab:user
```

**Check** · Read all field and value pairs for the small practice record.

```bash
redis-cli HGETALL cn:lab:user
```

**Check** · Count distinct players in the scoreboard.

```bash
redis-cli ZCARD cn:lab:points
```

**Check** · Look up one score without transferring the ranking.

```bash
redis-cli ZSCORE cn:lab:points Ada
```

**Check** · Read the zero-based position from the high end of the scoreboard.

```bash
redis-cli ZREVRANK cn:lab:points Ada
```

**Check** · Count players in an inclusive score interval.

```bash
redis-cli ZCOUNT cn:lab:points 8 12
```

**Check** · Review every score in the small example in ascending order.

```bash
redis-cli ZRANGE cn:lab:points 0 -1 WITHSCORES
```

**Check** · Return members selected by score rather than rank.

```bash
redis-cli ZRANGE cn:lab:points 8 12 BYSCORE
```

### Short-lived practice values

**Change** · Create a one-minute notice only when the sample key is absent.

```bash
redis-cli SET cn:lab:notice ready EX 60 NX
```

**Change** · Update an existing notice without removing its expiry.

```bash
redis-cli SET cn:lab:notice done XX KEEPTTL
```

**Check** · Confirm whether the conditional update took effect before the key expired.

```bash
redis-cli GET cn:lab:notice
```

**Check** · Iterate over this practice namespace. Results can change during iteration.

```bash
redis-cli --scan --pattern 'cn:lab:*'
```

## Query examples

Open the examples folder from Starter ZIP in Bash. Redis 7+ and redis-cli on a disposable localhost instance. Use a dedicated empty database. The command files are redis-cli input. They write reserved cn:lab keys and set five-minute expirations. Run each example independently. Use practice data only.

### 1. Reserve an expiring counter

SET initializes a known value with a five-minute lifetime. INCRBY changes the numeric value atomically and preserves the existing expiry. TTL is measured in seconds and falls as the clock advances.

Save as `counter.redis`

```bash
SET cn:lab:units 4 EX 300
INCRBY cn:lab:units 3
GET cn:lab:units
TTL cn:lab:units
```

**Run**

```bash
redis-cli --raw < counter.redis
```

> **Expected result** · GET returns 7. TTL is positive and at most 300 immediately after the run.

### 2. Read selected hash fields

Queue initialization and expiry together. HMGET returns values in the order requested even if the hash stores fields differently. The final two lines are the requested values.

Save as `profile.redis`

```bash
MULTI
HSET cn:lab:user name Ada role editor
EXPIRE cn:lab:user 300
EXEC
HMGET cn:lab:user name role
```

**Run**

```bash
redis-cli --raw < profile.redis
```

> **Expected result** · The final values are Ada and editor.

### 3. Read the leaderboard

Use sorted-set scores for points and distinct member names for players. REV returns the highest scores first. The final rank index is inclusive so zero through one returns two members.

Save as `scores.redis`

```bash
MULTI
ZADD cn:lab:points 12 Ada 9 Bo 5 Cy
EXPIRE cn:lab:points 300
EXEC
ZRANGE cn:lab:points 0 1 REV WITHSCORES
```

**Run**

```bash
redis-cli --raw < scores.redis
```

> **Expected result** · Ada 12 then Bo 9.

---

# Redis Comprehensive Cheatsheet

> **Comprehensive Redis cheatsheet covering all data types (Strings, Lists, Sets, Hashes, Sorted Sets, Streams), commands, transactions, Lua scripting, Pub/Sub, replication, clustering, persistence, security, monitoring, and optimization. Perfect for developers and DB admins seeking a complete quick-reference guide.**

## Table of Contents

1. [Introduction & Key Concepts](#1-introduction--key-concepts)
2. [Installation & Setup](#2-installation--setup)
3. [Basic Commands](#3-basic-commands)
4. [Strings](#4-strings)
5. [Lists](#5-lists)
6. [Sets](#6-sets)
7. [Hashes](#7-hashes)
8. [Sorted Sets](#8-sorted-sets)
9. [Bitmaps & HyperLogLog](#9-bitmaps--hyperloglog)
10. [Geospatial](#10-geospatial)
11. [Streams](#11-streams)
12. [Keys & Expiration](#12-keys--expiration)
13. [Transactions](#13-transactions)
14. [Lua Scripting](#14-lua-scripting)
15. [Pub/Sub Messaging](#15-pubsub-messaging)
16. [Redis Modules](#16-redis-modules)
17. [Persistence](#17-persistence)
18. [Replication & Sentinel](#18-replication--sentinel)
19. [Redis Cluster](#19-redis-cluster)
20. [Performance Optimization](#20-performance-optimization)
21. [Security](#21-security)
22. [Monitoring & Debugging](#22-monitoring--debugging)
23. [Client Libraries](#23-client-libraries)

---

## 1. Introduction & Key Concepts

- **In-memory** data structure store
- Used as: Database, Cache, Message Broker
- **Single-threaded** (main operations) → Atomic by design
- Supports **persistence** (RDB snapshots + AOF logs)
- **Replication** (Master-Slave), **Clustering** (Sharding)
- **Data types**: String, List, Set, Hash, Sorted Set, Bitmap, HyperLogLog, Geospatial, Stream

**Default ports**: 6379 (non-TLS), 6380 (TLS)

---

## 2. Installation & Setup

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

### macOS
```bash
brew install redis
brew services start redis
```

### Docker
```bash
docker run --name redis -d -p 6379:6379 redis
docker exec -it redis redis-cli
```

### Connect to Redis
```bash
redis-cli -h 127.0.0.1 -p 6379 -a password
redis-cli --tls --cert client.crt --key client.key --cacert ca.crt
```

---

## 3. Basic Commands

| Command | Example | Description |
|---------|---------|-------------|
| `PING` | `PING` → `PONG` | Check connection |
| `SELECT` | `SELECT 0` | Switch database (0-15) |
| `DBSIZE` | `DBSIZE` | Number of keys |
| `FLUSHDB` | `FLUSHDB` | Delete all keys in current DB |
| `FLUSHALL` | `FLUSHALL` | Delete all keys in all DBs |
| `INFO` | `INFO server` | Server stats/info |
| `CONFIG GET` | `CONFIG GET maxmemory` | Get config value |
| `CONFIG SET` | `CONFIG SET maxmemory 2gb` | Set config value |
| `MONITOR` | `MONITOR` | Watch commands in real-time |
| `ECHO` | `ECHO "hello"` | Print message |

---

## 4. Strings

Max size: **512 MB**

| Command | Example | Description |
|---------|---------|-------------|
| `SET` | `SET user:1 "John"` | Set value |
| `SETNX` | `SETNX lock "1"` | Set if not exists |
| `SETEX` | `SETEX session 60 "abc"` | Set with expiry (sec) |
| `PSETEX` | `PSETEX session 60000 "abc"` | Set with expiry (ms) |
| `GET` | `GET user:1` | Get value |
| `GETSET` | `GETSET counter 0` | Get old, set new |
| `MSET` | `MSET a 1 b 2 c 3` | Set multiple |
| `MGET` | `MGET a b c` | Get multiple |
| `INCR` | `INCR counter` | Increment by 1 |
| `INCRBY` | `INCRBY counter 10` | Increment by N |
| `DECR` | `DECR counter` | Decrement by 1 |
| `DECRBY` | `DECRBY counter 5` | Decrement by N |
| `INCRBYFLOAT` | `INCRBYFLOAT price 1.99` | Float increment |
| `APPEND` | `APPEND message " world"` | Append to value |
| `STRLEN` | `STRLEN user:1` | Length of value |
| `SETRANGE` | `SETRANGE key 5 "Redis"` | Overwrite at offset |
| `GETRANGE` | `GETRANGE key 0 3` | Substring |

**Use cases**: Caching, counters, session store, distributed locks

---

## 5. Lists

**Ordered** sequence (linked list). Operations on head/tail: **O(1)**

| Command | Example | Description |
|---------|---------|-------------|
| `LPUSH` | `LPUSH queue "task1"` | Prepend |
| `RPUSH` | `RPUSH queue "task1"` | Append |
| `LPOP` | `LPOP queue` | Remove & return first |
| `RPOP` | `RPOP queue` | Remove & return last |
| `LINDEX` | `LINDEX queue 0` | Get element at index |
| `LRANGE` | `LRANGE queue 0 -1` | Get range (0=first, -1=last) |
| `LLEN` | `LLEN queue` | Length |
| `LREM` | `LREM queue 2 "task1"` | Remove count occurrences |
| `LTRIM` | `LTRIM queue 0 100` | Keep range only |
| `LPUSHX` | `LPUSHX queue "new"` | Prepend if exists |
| `RPUSHX` | `RPUSHX queue "new"` | Append if exists |
| `LSET` | `LSET queue 1 "new"` | Set at index |
| `LINSERT` | `LINSERT queue BEFORE "task1" "new"` | Insert before/after |
| `RPOPLPUSH` | `RPOPLPUSH queue1 queue2` | Pop from one, push to another |
| `BLPOP` | `BLPOP queue 10` | Blocking left pop (timeout sec) |
| `BRPOP` | `BRPOP queue 10` | Blocking right pop |
| `BRPOPLPUSH` | `BRPOPLPUSH queue1 queue2 10` | Blocking version |

**Use cases**: Message queues, activity streams, history tracking

---

## 6. Sets

**Unordered** unique strings. Operations: **O(1)** for add/remove/check

| Command | Example | Description |
|---------|---------|-------------|
| `SADD` | `SADD tags "redis"` | Add member(s) |
| `SREM` | `SREM tags "redis"` | Remove member(s) |
| `SISMEMBER` | `SISMEMBER tags "redis"` | Check existence |
| `SMEMBERS` | `SMEMBERS tags` | Get all members |
| `SCARD` | `SCARD tags` | Cardinality (size) |
| `SPOP` | `SPOP tags 2` | Remove & return random members |
| `SRANDMEMBER` | `SRANDMEMBER tags 2` | Get random members (no remove) |
| `SINTER` | `SINTER set1 set2` | Intersection |
| `SINTERSTORE` | `SINTERSTORE dest set1 set2` | Store intersection |
| `SUNION` | `SUNION set1 set2` | Union |
| `SUNIONSTORE` | `SUNIONSTORE dest set1 set2` | Store union |
| `SDIFF` | `SDIFF set1 set2` | Difference (set1 - set2) |
| `SDIFFSTORE` | `SDIFFSTORE dest set1 set2` | Store difference |
| `SMOVE` | `SMOVE src dest "member"` | Move member |
| `SSCAN` | `SSCALL tags 0 MATCH redis*` | Iterate (cursor-based) |

**Use cases**: Tags, unique visitors, relationships (friends, followers), set operations for analytics

---

## 7. Hashs

**Field-value pairs** inside a key (like nested map)

| Command | Example | Description |
|---------|---------|-------------|
| `HSET` | `HSET user:100 name "Alice" age 30` | Set field(s) |
| `HSETNX` | `HSETNX user:100 email "a@b.com"` | Set if field not exists |
| `HGET` | `HGET user:100 name` | Get field |
| `HMGET` | `HMGET user:100 name age` | Get multiple fields |
| `HGETALL` | `HGETALL user:100` | Get all fields & values |
| `HMSET` | `HMSET user:100 name "Bob" age 25` | Set multiple (deprecated, use HSET) |
| `HINCRBY` | `HINCRBY user:100 age 1` | Increment integer field |
| `HINCRBYFLOAT` | `HINCRBYFLOAT acct:1 balance 10.5` | Increment float |
| `HDEL` | `HDEL user:100 age` | Delete field(s) |
| `HEXISTS` | `HEXISTS user:100 name` | Check field existence |
| `HLEN` | `HLEN user:100` | Number of fields |
| `HKEYS` | `HKEYS user:100` | Get all field names |
| `HVALS` | `HVALS user:100` | Get all field values |
| `HSTRLEN` | `HSTRLEN user:100 name` | Length of field's value |
| `HSCAN` | `HSCAN user:100 0 MATCH name*` | Iterate fields |

**Use cases**: Storing objects (users, profiles, sessions), caching DB rows

---

## 8. Sorted Sets

Uniquelike **Set** but each member has a **score** → ordered by score

| Command | Example | Description |
|---------|---------|-------------|
| `ZADD` | `ZADD leaderboard 100 "Alice" 95 "Bob"` | Add with scores |
| `ZADD (options)` | `ZADD leaderboard NX 100 "Alice"` | NX (new only), XX (exists only), GT (greater than), LT (less than) |
| `ZRANGE` | `ZRANGE leaderboard 0 -1 WITHSCORES` | By index (low to high) |
| `ZREVRANGE` | `ZREVRANGE leaderboard 0 -1 WITHSCORES` | Reverse (high to low) |
| `ZRANGEBYSCORE` | `ZRANGEBYSCORE leaderboard 80 100 WITHSCORES` | By score range |
| `ZREVRANGEBYSCORE` | `ZREVRANGEBYSCORE leaderboard 100 80` | Reverse by score |
| `ZSCORE` | `ZSCORE leaderboard "Alice"` | Get score |
| `ZINCRBY` | `ZINCRBY leaderboard 5 "Alice"` | Increment score |
| `ZRANK` | `ZRANK leaderboard "Alice"` | Rank (lowest score) |
| `ZREVRANK` | `ZREVRANK leaderboard "Alice"` | Rank (highest score) |
| `ZREM` | `ZREM leaderboard "Bob"` | Remove member(s) |
| `ZCARD` | `ZCARD leaderboard` | Count members |
| `ZCOUNT` | `ZCOUNT leaderboard 80 100` | Count by score range |
| `ZREMRANGEBYRANK` | `ZREMRANGEBYRANK leaderboard 0 10` | Remove by rank |
| `ZREMRANGEBYSCORE` | `ZREMRANGEBYSCORE leaderboard 0 50` | Remove by score |
| `ZUNIONSTORE` | `ZUNIONSTORE out 2 zset1 zset2 WEIGHTS 2 1` | Union of sorted sets |
| `ZINTERSTORE` | `ZINTERSTORE out 2 zset1 zset2` | Intersection |
| `ZPOPMIN` | `ZPOPMIN leaderboard 1` | Pop lowest score |
| `ZPOPMAX` | `ZPOPMAX leaderboard 1` | Pop highest score |
| `BZPOPMIN` | `BZPOPMIN leaderboard 10` | Blocking pop min |
| `BZPOPMAX` | `BZPOPMAX leaderboard 10` | Blocking pop max |

**Use cases**: Leaderboards, rate limiting, priority queues, time-series data with scores as timestamps

---

## 9. Bitmaps & HyperLogLog

### Bitmaps (String as bit array)

| Command | Example | Description |
|---------|---------|-------------|
| `SETBIT` | `SETBIT online:2025-01-15 1001 1` | Set bit at offset |
| `GETBIT` | `GETBIT online:2025-01-15 1001` | Get bit |
| `BITCOUNT` | `BITCOUNT online:2025-01-15` | Count 1 bits |
| `BITOP` | `BITOP OR dest src1 src2` | AND, OR, XOR, NOT |
| `BITPOS` | `BITPOS key 1` | Find first 1 bit |
| `BITFIELD` | `BITFIELD key GET u8 0` | Advanced bit operations |

**Use cases**: User activity tracking, real-time analytics, feature flags

### HyperLogLog (Approx cardinality)

| Command | Example | Description |
|---------|---------|-------------|
| `PFADD` | `PFADD unique_visitors "ip1" "ip2"` | Add elements |
| `PFCOUNT` | `PFCOUNT unique_visitors` | Approx count (error ~0.81%) |
| `PFMERGE` | `PFMERGE dest src1 src2` | Merge multiple HLLs |

**Use cases**: Unique visitor counting, search term distinct counts

---

## 10. Geospatial

Based on Sorted Sets, stores **longitude, latitude** with member

| Command | Example | Description |
|---------|---------|-------------|
| `GEOADD` | `GEOADD cities 13.361389 38.115556 "Palermo" 15.087269 37.502669 "Catania"` | Add locations |
| `GEOPOS` | `GEOPOS cities Palermo` | Get coordinates |
| `GEODIST` | `GEODIST cities Palermo Catania km` | Distance (m, km, mi, ft) |
| `GEORADIUS` | `GEORADIUS cities 15 37 100 km WITHDIST COUNT 5` | Query by center |
| `GEORADIUSBYMEMBER` | `GEORADIUSBYMEMBER cities Palermo 100 km` | Query around member |
| `GEOSEARCH` | `GEOSEARCH cities FROMLONLAT 15 37 BYRADIUS 100 km` | Newer version (Redis 6.2+) |
| `GEOSEARCHSTORE` | `GEOSEARCHSTORE dest cities ...` | Store result |

**Use cases**: Nearby restaurants, delivery zone check, location-based services

---

## 11. Streams

**Append-only log** (like Kafka). Redis 5.0+

| Command | Example | Description |
|---------|---------|-------------|
| `XADD` | `XADD mystream * sensor-id 1234 temperature 22.5` | Add entry (* = auto ID) |
| `XREAD` | `XREAD COUNT 2 STREAMS mystream 0` | Read entries |
| `XREAD` (blocking) | `XREAD BLOCK 5000 STREAMS mystream $` | Block until new entry |
| `XRANGE` | `XRANGE mystream - +` | Range by IDs |
| `XREVRANGE` | `XREVRANGE mystream + -` | Reverse range |
| `XLEN` | `XLEN mystream` | Length |
| `XDEL` | `XDEL mystream 123456789-0` | Delete entry |
| `XTRIM` | `XTRIM mystream MAXLEN ~ 1000` | Trim stream |
| `XGROUP CREATE` | `XGROUP CREATE mystream mygroup 0` | Create consumer group |
| `XREADGROUP` | `XREADGROUP GROUP mygroup consumer1 COUNT 10 STREAMS mystream >` | Read from group |
| `XACK` | `XACK mystream mygroup 123456789-0` | Acknowledge |
| `XPENDING` | `XPENDING mystream mygroup` | Pending entries |
| `XCLAIM` | `XCLAIM mystream mygroup consumer1 3600000 id1` | Claim stale entries |
| `XINFO` | `XINFO STREAM mystream` | Stream info |

**Use cases**: Event sourcing, message queues (with consumer groups), real-time data pipelines

---

## 12. Keys & Expiration

### Key Management

| Command | Example | Description |
|---------|---------|-------------|
| `DEL` | `DEL key1 key2` | Delete keys |
| `UNLINK` | `UNLINK key` | Non-blocking delete |
| `EXISTS` | `EXISTS key` | Check existence |
| `TYPE` | `TYPE key` | Data type |
| `RENAME` | `RENAME old new` | Rename key |
| `RENAMENX` | `RENAMENX old new` | Rename if new not exists |
| `KEYS` | `KEYS user:*` | **⚠️ Avoid in production** |
| `SCAN` | `SCAN 0 MATCH user:* COUNT 100` | **Cursor-based iteration** |
| `RANDOMKEY` | `RANDOMKEY` | Get random key |
| `SORT` | `SORT list ALPHA LIMIT 0 5` | Sort list/set |
| `COPY` | `COPY src dst` | Copy key |
| `OBJECT` | `OBJECT ENCODING key` | Internal encoding |

### TTL (Time To Live)

| Command | Example | Description |
|---------|---------|-------------|
| `EXPIRE` | `EXPIRE key 60` | Set expiry (seconds) |
| `PEXPIRE` | `PEXPIRE key 60000` | Set expiry (milliseconds) |
| `EXPIREAT` | `EXPIREAT key 1735689600` | Expire at Unix timestamp |
| `TTL` | `TTL key` | Remaining TTL (sec, -1 = no expiry, -2 = missing) |
| `PTTL` | `PTTL key` | Remaining TTL (ms) |
| `PERSIST` | `PERSIST key` | Remove expiry |

---

## 13. Transactions

**Atomic**, **isolated**, **not rollback-capable**

### Basic Transaction Commands

```redis
MULTI              # Start transaction
SET account:1 100
SET account:2 200
INCRBY account:1 50
DECRBY account:2 50
EXEC               # Execute (or DISCARD to cancel)
```

### Optimistic Locking (CAS)

```redis
WATCH account:1    # Monitor key for changes
val = GET account:1
MULTI
SET account:1 val+1
EXEC               # Fails if account:1 changed
```

| Command | Description |
|---------|-------------|
| `MULTI` | Start transaction |
| `EXEC` | Execute all commands |
| `DISCARD` | Abort transaction |
| `WATCH` | Monitor keys for changes |
| `UNWATCH` | Unwatch all keys |

---

## 14. Lua Scripting

**Atomic execution** of complex logic. **EVAL** and **SCRIPT** commands

### Basic Script

```redis
EVAL "return redis.call('SET', KEYS[1], ARGV[1])" 1 mykey "hello"
```

### Script Structure

```lua
-- KEYS[1], KEYS[2], ... for key names
-- ARGV[1], ARGV[2], ... for arguments

local key = KEYS[1]
local limit = tonumber(ARGV[1])
local current = tonumber(redis.call('GET', key) or 0)

if current < limit then
    redis.call('INCR', key)
    return 1
else
    return 0
end
```

### Script Management

| Command | Example | Description |
|---------|---------|-------------|
| `EVAL` | `EVAL "script" 1 key arg` | Execute script |
| `EVALSHA` | `EVALSHA sha1 1 key arg` | Execute cached script |
| `SCRIPT LOAD` | `SCRIPT LOAD "script"` | Cache script → returns SHA |
| `SCRIPT EXISTS` | `SCRIPT EXISTS sha1` | Check if cached |
| `SCRIPT FLUSH` | `SCRIPT FLUSH` | Clear script cache |
| `SCRIPT KILL` | `SCRIPT KILL` | Kill running script (if no writes) |

### Best Practices

- Use **EVALSHA** after SCRIPT LOAD (reduces bandwidth)
- Keep scripts short (avoid loops over large datasets)
- Scripts block Redis (no other commands run)
- Use `redis.replicate_commands()` for non-deterministic writes (Redis 3.2+)

---

## 15. Pub/Sub Messaging

**Fire-and-forget** pattern. Messages not persisted.

### Commands

| Command | Example | Description |
|---------|---------|-------------|
| `SUBSCRIBE` | `SUBSCRIBE channel1 channel2` | Subscribe to channels |
| `PSUBSCRIBE` | `PSUBSCRIBE news.*` | Pattern subscribe |
| `PUBLISH` | `PUBLISH channel1 "hello"` | Send message |
| `UNSUBSCRIBE` | `UNSUBSCRIBE channel1` | Unsubscribe |
| `PUNSUBSCRIBE` | `PUNSUBSCRIBE news.*` | Pattern unsub |
| `PUBSUB CHANNELS` | `PUBSUB CHANNELS news.*` | List active channels |
| `PUBSUB NUMSUB` | `PUBSUB NUMSUB channel1` | Subscriber count |

### Example (terminal 1 - subscriber)
```redis
SUBSCRIBE notifications
Reading messages... (press Ctrl-C to quit)
1) "subscribe"
2) "notifications"
3) (integer) 1
```

### Example (terminal 2 - publisher)
```redis
PUBLISH notifications "Hello world"
(integer) 1
```

**Use cases**: Real-time notifications, chat systems, live feeds

---

## 16. Redis Modules

Extend Redis functionality. **Enterprise & OSS** modules

| Module | Description | Commands |
|--------|-------------|----------|
| **RediSearch** | Full-text search, secondary indexing | `FT.CREATE`, `FT.SEARCH`, `FT.AGGREGATE` |
| **RedisJSON** | JSON document storage | `JSON.SET`, `JSON.GET`, `JSON.ARRAPPEND` |
| **RedisTimeSeries** | Time-series data | `TS.CREATE`, `TS.ADD`, `TS.RANGE` |
| **RedisBloom** | Probabilistic data structures | `BF.ADD`, `CF.ADD`, `CMS.INCRBY`, `TOPK.ADD` |
| **RedisGraph** | Graph database (deprecated) | `GRAPH.QUERY` |
| **RedisAI** | ML model serving | `AI.MODELSET`, `AI.TENSORSET` |

### Example with RedisJSON
```redis
JSON.SET user:1 $ '{"name": "Alice", "age": 30}'
JSON.GET user:1 $.name
JSON.ARRAPPEND user:1 $.tags '"redis"'
```

### Load Module
```bash
redis-server --loadmodule /path/to/module.so
```

---

## 17. Persistence

### RDB (Redis Database File) - Snapshots

**Pros**: Compact, faster restarts  
**Cons**: Potential data loss between snapshots

**Configure in redis.conf**:
```conf
save 900 1      # Save if at least 1 key changed in 900 sec
save 300 10     # Save if 10 keys changed in 300 sec
save 60 10000   # Save if 10000 keys changed in 60 sec

dbfilename dump.rdb
dir /var/lib/redis

stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
```

**Commands**:
```redis
SAVE      # Blocking save
BGSAVE    # Background save (fork)
LASTSAVE  # Last save timestamp
```

### AOF (Append Only File) - Write-ahead log

**Pros**: More durable (loss: 1 sec max)  
**Cons**: Larger files, slower restores

**Configuration**:
```conf
appendonly yes
appendfilename "appendonly.aof"
appendfsync always    # Every write (slowest, safest)
appendfsync everysec  # Every second (recommended)
appendfsync no        # OS decides (fastest, least safe)

auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
```

**Commands**:
```redis
BGREWRITEAOF   # Rewrite AOF (compact)
```

### Hybrid (Redis 4.0+)
```conf
aof-use-rdb-preamble yes   # RDB header + incremental AOF
```

---

## 18. Replication & Sentinel

### Replication (Master → Slave)

**Master** `redis.conf`:
```conf
replica-read-only yes
```

**Slave** `redis.conf`:
```conf
replicaof 192.168.1.100 6379
masterauth yourpassword
replica-read-only yes
```

**Commands**:
```redis
INFO replication                    # Show replication status
REPLICAOF 192.168.1.100 6379        # Set up replication
REPLICAOF NO ONE                    # Promote to master
WAIT 1 5000                         # Wait for replication (replicas, timeout ms)
```

### Sentinel (High Availability)

**Sentinel config** `sentinel.conf`:
```conf
sentinel monitor mymaster 127.0.0.1 6379 2
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 60000
sentinel parallel-syncs mymaster 1
sentinel auth-pass mymaster yourpassword
```

**Commands**:
```redis
SENTINEL masters
SENTINEL slaves mymaster
SENTINEL get-master-addr-by-name mymaster
SENTINEL failover mymaster
SENTINEL reset mymaster
```

**Run Sentinel**:
```bash
redis-sentinel /path/to/sentinel.conf
```

---

## 19. Redis Cluster

**Horizontal scaling** with sharding. **16384 hash slots**.
- Minimum **3 masters, 3 slaves** for production

**Create Cluster**:
```bash
redis-cli --cluster create 127.0.0.1:7000 127.0.0.1:7001 \
  127.0.0.1:7002 127.0.0.1:7003 \
  127.0.0.1:7004 127.0.0.1:7005 \
  --cluster-replicas 1
```

**Cluster Commands**:
```redis
CLUSTER INFO                 # Cluster state
CLUSTER NODES                # Node information
CLUSTER SLOTS                # Slot mapping
CLUSTER MEET host port       # Add node
CLUSTER FORGET node-id       # Remove node
CLUSTER ADDSLOTS slot        # Assign slots to master
CLUSTER KEYSLOT key          # Hash slot for key
CLUSTER COUNTKEYSINSLOT slot # Keys in slot
```

**Resharding**:
```bash
redis-cli --cluster reshard 127.0.0.1:7000 --cluster-from node-id --cluster-to node-id --cluster-slots 1000
```

**Important**: Multi-key operations only work if keys are in same slot (use **Hash Tags**):
```redis
SET {user:123}.name "Alice"
SET {user:123}.age "30"
```

---

## 20. Performance Optimization

### Memory Optimization

| Setting | Recommended | Description |
|---------|-------------|-------------|
| `maxmemory` | `4gb` (example) | Maximum memory usage |
| `maxmemory-policy` | `allkeys-lru` | Eviction policy |
| `maxmemory-samples` | `5` | LRU sampling size |

**Eviction Policies**:
- `noeviction` - Return error on maxmemory
- `allkeys-lru` - Evict least recently used
- `allkeys-lfu` - Least frequently used
- `volatile-lru` - Among keys with expiry
- `allkeys-random` - Random eviction
- `volatile-ttl` - Evict shortest TTL first

### Memory Optimizations

**Use smaller data types**:
```redis
# Instead of many small keys
HSET user:1 name "Alice" age 30

# Use integers when possible
SET counter:1 123

# Use ziplist (small hashes/lists)
hash-max-ziplist-entries 512
hash-max-ziplist-value 64
```

### Performance Configs

| Setting | Value | Effect |
|---------|-------|--------|
| `tcp-backlog` | `511` | Connection backlog |
| `timeout` | `0` | Close idle clients |
| `tcp-keepalive` | `300` | TCP keepalive |
| `io-threads` | `4` | I/O threads (non-CPU bound) |
| `io-threads-do-reads` | `yes` | Enable read threads |
| `auto-aof-rewrite-percentage` | `100` | AOF rewrite trigger |

### Slow Log

```redis
CONFIG SET slowlog-log-slower-than 10000  # microseconds
CONFIG SET slowlog-max-len 128

SLOWLOG GET 10
SLOWLOG LEN
SLOWLOG RESET
```

### Connection Pooling (Client side)
- Keep connections open, reuse them
- Typical pool size: 10-50 per instance

### Pipeline (Batch commands)

```python
# Python example
pipe = redis.pipeline()
pipe.incr('counter1')
pipe.incr('counter2')
pipe.incr('counter3')
results = pipe.execute()
```

---

## 21. Security

### Authentication

**In redis.conf**:
```conf
requirepass yourstrongpassword
masterauth yourstrongpassword  # For replicas
```

**Command-line**:
```redis
AUTH yourstrongpassword
```

**ACL (Redis 6.0+)**:

```redis
# Create user
ACL SETUSER alice ON >password ~* +@all

# Restrict commands
ACL SETUSER monitor OFF >temp123 +INFO +PING

# Restrict keys
ACL SETUSER app1 ON >pass ~cached:* +get +set

# List users
ACL LIST
ACL USERS

# Who am I
ACL WHOAMI
```

**ACL File** (redis.conf):
```conf
user alice on #password ~* +@all
user bob off +@dangerous
```

### SSL/TLS (Redis 6.0+)

**Redis config**:
```conf
tls-port 6380
port 0
tls-cert-file /path/to/redis.crt
tls-key-file /path/to/redis.key
tls-ca-cert-file /path/to/ca.crt
tls-auth-clients yes
```

### Network Security

```conf
bind 127.0.0.1 192.168.1.100   # Listen on specific IPs
protected-mode yes              # Protect if no bind & no password
```

### Dangerous Commands (Rename/Disable)

```conf
rename-command FLUSHALL ""
rename-command CONFIG "RENAME_CONFIG"
rename-command SHUTDOWN "SHUTDOWN_SAFE"
```

---

## 22. Monitoring & Debugging

### Built-in Commands

```redis
INFO                 # All stats
INFO stats           # Command stats, rejections
INFO memory          # Memory usage
INFO clients         # Client connections
INFO persistence     # RDB/AOF status
INFO replication     # Master/slave status
INFO keyspace        # Keys per DB
INFO commandstats    # Command latency/calls

CLIENT LIST          # Connected clients
CLIENT KILL addr:port # Kill client

MEMORY STATS         # Memory breakdown
MEMORY USAGE key     # Memory used by key
MEMORY DOCTOR        # Memory diagnostics

LATENCY LATEST       # Latency spikes
LATENCY HISTORY command
LATENCY RESET

COMMAND STATS        # Command statistics
COMMAND INFO ...     # Command details
```

### Command Statistics

```redis
CONFIG RESETSTAT     # Reset all stats
INFO commandstats    # View command stats
```

### Monitor Traffic (⚠️ Performance impact)
```redis
MONITOR
```

### External Monitoring Tools

- **Redis Insight** (GUI)
- **Prometheus** + Redis Exporter
- **Datadog**, **New Relic**, **Dynatrace**
- `redis-cli --stat` (real-time)
- `redis-cli --latency -h host -p 6379`
- `redis-cli --bigkeys` (scan large keys)
- `redis-cli --hotkeys` (with LFU policy)

### Debugging

```redis
DEBUG OBJECT key
DEBUG SEGFAULT         # (Intentional crash)
PING           # Check if alive
```

### Logging

**redis.conf**:
```conf
loglevel notice        # debug, verbose, notice, warning
logfile /var/log/redis/redis-server.log
syslog-enabled yes
syslog-ident redis
```

---

## 23. Client Libraries

| Language | Library | Connection String |
|----------|---------|-------------------|
| **Python** | redis-py | `redis.Redis(host='localhost', port=6379, db=0)` |
| **Node.js** | ioredis | `new Redis({host:'localhost', port:6379})` |
| **Java** | Jedis / Lettuce | `new Jedis('localhost', 6379)` |
| **Go** | go-redis | `redis.NewClient(&redis.Options{Addr:"localhost:6379"})` |
| **Ruby** | redis-rb | `Redis.new(host:"localhost", port:6379)` |
| **PHP** | Predis / phpredis | `new Predis\Client('tcp://localhost:6379')` |
| **C#** | StackExchange.Redis | `ConnectionMultiplexer.Connect("localhost:6379")` |
| **Rust** | redis-rs | `redis::Client::open("redis://localhost/")` |

### Example (Python)

```python
import redis

r = redis.Redis(
    host='localhost',
    port=6379,
    password='yourpass',
    decode_responses=True,
    socket_keepalive=True,
    retry_on_timeout=True
)

# Basic operations
r.set('key', 'value')
print(r.get('key'))

# Pipeline
pipe = r.pipeline()
pipe.incr('counter')
pipe.expire('counter', 60)
pipe.execute()

# Pub/Sub
pubsub = r.pubsub()
pubsub.subscribe('channel')
for message in pubsub.listen():
    print(message)
```

---

## Quick Reference Card

### Most Useful Commands

| Task | Command |
|------|---------|
| **Connect** | `redis-cli -a password` |
| **Check health** | `PING` |
| **Get all keys** | `KEYS *` (dev only) or `SCAN 0` |
| **Flush all** | `FLUSHALL` / `FLUSHDB` |
| **Backup** | `BGSAVE` / `LASTSAVE` |
| **Config** | `CONFIG GET *` / `CONFIG SET param value` |
| **Stats** | `INFO stats` / `INFO memory` |
| **Slow queries** | `SLOWLOG GET 10` |
| **Big keys** | `redis-cli --bigkeys` |
| **Monitor** | `MONITOR` (careful) |
| **Shutdown** | `SHUTDOWN SAVE` / `SHUTDOWN NOSAVE` |

### Key Patterns

| Pattern | Example |
|---------|---------|
| Cache | `cache:user:123` → TTL 3600 |
| Session | `session:abc123` → TTL 7200 |
| Counter | `stats:pageviews:homepage` |
| Queue | `queue:tasks` (list) |
| Lock | `lock:resource:123` → SETNX + TTL |

---
