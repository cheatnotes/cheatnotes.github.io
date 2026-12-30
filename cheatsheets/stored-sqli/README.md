# Stored SQL Injection Prevention

A defensive adaptation of the CheatNotes stored SQL injection guide and its PHP remediation example.

## Second-order injection

### What changes between requests?

A chat application saves a message in one request. A reporting job may load it hours later. If the job assembles SQL from stored text, it has lost the separation between the query and the data. A successful insert does not make the text safe to interpolate later.

## Write data with PDO

### Keep the statement fixed

The following method belongs inside a class with a configured PDO connection. Derive the user and room permissions on the server before calling it.

```php
public function sendMessage($user_id, $username, $message, $room, $ip) {
        $stmt = $this->pdo->prepare(
            "INSERT INTO messages (user_id, username, message_text, room, ip_address) 
             VALUES (?, ?, ?, ?, ?)"
        );
        
        return $stmt->execute([$user_id, $username, $message, $room, $ip]);
    }
```

## Read stored values safely

### Bind the value again

A report that uses a saved room name should bind that name just as it would bind a value from a form. Restrict the result to rooms the current account may view.

```php
$stmt = $pdo->prepare(
    'SELECT created_at, message_text FROM messages
     WHERE room = ? AND user_id = ? ORDER BY created_at DESC LIMIT 50'
);
$stmt->execute([$savedRoom, $currentUserId]);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
```

### Search semantics

When using LIKE, bind the entire pattern. Percent and underscore still have wildcard meanings. If users expect a literal search, follow your database’s escaping rules for those characters.

## Operational safeguards

### Separate database roles

Give reports read access to the required views. Keep migration privileges separate from application accounts. Log query identifiers and outcomes without recording chat contents.

### Verify the complete workflow

Use fictional records with punctuation and Unicode. Save, retrieve, export, and search them. Check that the values round-trip correctly and that each user sees only permitted messages.
