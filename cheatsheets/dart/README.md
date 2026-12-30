# Dart · CLI and examples

## Dart commands

Open the examples folder from Starter ZIP in Bash. Dart 3 SDK. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://dart.dev/tools/dart-tool) · 30 commands

### Run the examples

**Change** · Filter parsed values. 9.

```bash
dart run clean.dart
```

**Change** · Preserve asynchronous order. first,second.

```bash
dart run tasks.dart
```

**Change** · Return named fields. 3 12.

```bash
dart run record.dart
```

### Tools and runtime

**Check** · Confirm the Dart SDK supports records.

```bash
dart --version
```

**Check** · Review available subcommands and command groups.

```bash
dart --help
```

**Change** · Generate an isolated console package. Enter lab to use pub commands.

```bash
dart create -t console lab
```

**Change** · Resolve the manifest and update package configuration.

```bash
dart pub get
```

**Check** · Inspect the full dependency tree when an indirect version changes.

```bash
dart pub deps
```

**Check** · Compare locked versions with compatible upgrades.

```bash
dart pub outdated
```

**Change** · Add the collection package and update the lockfile.

```bash
dart pub add collection
```

**Change** · Add a test runner to development dependencies only.

```bash
dart pub add --dev test
```

**Change** · Run tests from the package root after installing the test dependency.

```bash
dart test
```

### Analyze and compile

**Check** · Detect style changes in the example directory without rewriting the file.

```bash
dart format --output=none --set-exit-if-changed clean.dart
```

**Check** · Send formatted source to the terminal for review.

```bash
dart format --output=show record.dart
```

**Change** · List analyzer fixes in the working project without applying them.

```bash
dart fix --dry-run
```

**Change** · Build a native executable for the current host.

```bash
dart compile exe clean.dart -o clean-app
```

**Check** · Verify that the native executable prints the same sum as the VM.

```bash
./clean-app
```

**Change** · Generate JavaScript for this portable record example.

```bash
dart compile js record.dart -o record.js
```

**Change** · Produce portable kernel intermediate code for a compatible Dart runtime.

```bash
dart compile kernel tasks.dart -o tasks.dill
```

**Check** · Run the previously generated kernel file.

```bash
dart tasks.dill
```

**Change** · Enable assertions for local debugging after adding invariant checks.

```bash
dart run --enable-asserts clean.dart
```

### Check individual files

**Check** · Filter parsed values. Review static diagnostics for this file using the current analysis settings.

```bash
dart analyze clean.dart
```

**Check** · Preserve asynchronous order. Review static diagnostics for this file using the current analysis settings.

```bash
dart analyze tasks.dart
```

**Check** · Return named fields. Review static diagnostics for this file using the current analysis settings.

```bash
dart analyze record.dart
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh clean.dart tasks.dart record.dart
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba clean.dart | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file tasks.dart
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' record.dart
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l clean.dart tasks.dart record.dart
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/clean.dart clean.dart
```

## Working examples

Open the examples folder from Starter ZIP in Bash. Dart 3 SDK. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Filter parsed values

tryParse returns null for invalid integers. whereType narrows the iterable to actual integers. fold starts from zero and does not need a special empty-input case.

Save as `clean.dart`

```dart
void main() {
  final raw = ['4', 'x', '5'];
  final values = raw.map(int.tryParse).whereType<int>();
  print(values.fold<int>(0, (sum, n) => sum + n));
}
```

**Run**

```bash
dart run clean.dart
```

> **Expected result** · 9

### 2. Preserve asynchronous order

Future.wait collects results in the order submitted. The second operation finishes first but does not change the order of the combined result. Both tasks use timers instead of network access.

Save as `tasks.dart`

```dart
Future<String> job(String label, int ms) async {
  await Future.delayed(Duration(milliseconds: ms));
  return label;
}
Future<void> main() async {
  final results = await Future.wait([job('first', 10), job('second', 1)]);
  print(results.join(','));
}
```

**Run**

```bash
dart run tasks.dart
```

> **Expected result** · first,second

### 3. Return named fields

A record bundles two related results without defining a class. Named fields keep call sites clear and Dart checks each accessed name at compile time.

Save as `record.dart`

```dart
({int count, int total}) summarize(List<int> items) {
  return (count: items.length, total: items.fold<int>(0, (a, b) => a + b));
}
void main() {
  final stats = summarize([2, 4, 6]);
  print('${stats.count} ${stats.total}');
}
```

**Run**

```bash
dart run record.dart
```

> **Expected result** · 3 12

---

# Dart Programming Cheatsheet

> **Comprehensive Dart cheatsheet with TOC covering syntax, variables, operators, control flow, functions, collections, OOP, null safety, async/await, streams, exceptions, libraries, and Dart 3 features (records, patterns). Perfect quick reference for beginners and pros.**

## Table of Contents

1. [Basics](#1-basics)
2. [Variables & Data Types](#2-variables--data-types)
3. [Operators](#3-operators)
4. [Control Flow](#4-control-flow)
5. [Functions](#5-functions)
6. [Collections](#6-collections)
7. [Object-Oriented Programming (OOP)](#7-object-oriented-programming-oop)
8. [Exception Handling](#8-exception-handling)
9. [Asynchronous Programming](#9-asynchronous-programming)
10. [Libraries & Imports](#10-libraries--imports)
11. [Null Safety](#11-null-safety)
12. [Common Useful Features](#12-common-useful-features)

---

## 1. Basics

### Hello World
```dart
void main() {
  print('Hello, Dart!');
}
```

### Entry Point
- `main()` is the required entry point.
- Use `void main(List<String> args)` to accept command-line arguments.

### Comments
```dart
// Single-line comment

/*
  Multi-line comment
*/

/// Documentation comment (for dartdoc)
```

---

## 2. Variables & Data Types

### Variable Declaration
```dart
var name = 'Alice';          // Type inferred
String name = 'Alice';       // Explicit type
dynamic anything = 42;       // Can change type
Object something = 'hi';     // Base class
```

### Late Initialization
```dart
late String description;   // Initialized later
description = 'now set';
```

### Constants
```dart
const pi = 3.14;           // Compile-time constant
final answer = 42;         // Run-time constant (set once)
```

### Built-in Types
| Type | Example |
|------|---------|
| `int` | `int age = 30;` |
| `double` | `double price = 9.99;` |
| `num` (int/double) | `num x = 10; x = 10.5;` |
| `String` | `String name = 'Dart';` |
| `bool` | `bool isReady = true;` |
| `List` | `List<int> nums = [1, 2, 3];` |
| `Set` | `Set<String> names = {'a', 'b'};` |
| `Map` | `Map<String, int> ages = {'Bob': 25};` |
| `Runes` | Unicode code points |
| `Symbols` | `#mySymbol` (rare) |

### String Interpolation
```dart
int age = 25;
print('I am $age years old');     // I am 25 years old
print('Next year: ${age + 1}');    // Next year: 26
```

---

## 3. Operators

### Arithmetic
```dart
+   -   *   /       // Basic
~/          // Integer division
%           // Modulus
++   --     // Increment/decrement
```

### Comparison & Logical
```dart
==   !=   >   <   >=   <=
&&   ||   !             // AND, OR, NOT
```

### Type Test
```dart
is    // True if object has type
is!   // True if object does NOT have type
as    // Type cast
```

### Assignment & Null-aware
```dart
??=       // Assign if null
??        // If null, use alternative
?.        // Safe navigation
...       // Spread operator
```

**Example:**
```dart
int? a;
int b = a ?? 10;       // b = 10
a ??= 5;               // a = 5
print(a?.isEven);      // Safe access
```

---

## 4. Control Flow

### If-Else
```dart
if (condition) {
  // ...
} else if (other) {
  // ...
} else {
  // ...
}
```

### Switch
```dart
switch (value) {
  case 1:
    print('one');
    break;
  case 2:
    print('two');
    break;
  default:
    print('other');
}
// Dart 3.0: Switch expressions
var result = switch (value) { 1 => 'one', 2 => 'two', _ => 'other' };
```

### Loops
```dart
// For loop
for (int i = 0; i < 5; i++) { print(i); }

// For-in
var list = [1, 2, 3];
for (var item in list) { print(item); }

// ForEach (functional)
list.forEach((item) => print(item));

// While / Do-while
while (condition) { }
do { } while (condition);
```

### Break & Continue
```dart
break;    // Exit loop/switch
continue; // Skip to next iteration
```

---

## 5. Functions

### Basic Function
```dart
int add(int a, int b) {
  return a + b;
}
```

### One-line (fat arrow)
```dart
int add(int a, int b) => a + b;
```

### Optional Parameters
```dart
// Positional optional (must be in order, default null or value)
void greet(String name, [String? title]) {
  print('$title $name');
}
greet('Alice', 'Ms.');

// Named parameters (with defaults or required)
void register({required String name, int age = 0}) {
  print('$name, $age');
}
register(name: 'Bob', age: 25);
```

### Anonymous Function (Lambda)
```dart
var square = (int x) => x * x;
print(square(5)); // 25
```

### Functions as First-class Objects
```dart
void doSomething(void Function() callback) {
  callback();
}
```

### Lexical Closures
```dart
Function makeCounter() {
  int count = 0;
  return () => count++;
}
```

---

## 6. Collections

### List (Array)
```dart
var list = [1, 2, 3];
list.add(4);               // [1,2,3,4]
list.removeAt(0);          // [2,3,4]
list[1] = 99;              // [2,99,4]
print(list.length);        // 3

// List literals with spread/collection if
var other = [0, ...list];
var withIf = [1, if (condition) 2];
var withFor = [for (var i in list) i * 2];
```

### Set (Unique items)
```dart
var set = {1, 2, 3};
set.add(2);          // No duplicate
set.add(4);
print(set.contains(3)); // true
```

### Map (Key-Value)
```dart
var map = {'a': 1, 'b': 2};
map['c'] = 3;
print(map['a']);     // 1
map.forEach((k, v) => print('$k: $v'));
```

### Collection Methods (Where, Map, Reduce)
```dart
var nums = [1, 2, 3, 4];
var evens = nums.where((n) => n % 2 == 0);   // (2,4)
var squares = nums.map((n) => n * n);        // (1,4,9,16)
var sum = nums.reduce((a, b) => a + b);      // 10
var hasBig = nums.any((n) => n > 3);          // true
```

---

## 7. Object-Oriented Programming (OOP)

### Class Definition
```dart
class Person {
  String name;
  int age;

  // Constructor
  Person(this.name, this.age);
  
  // Named constructor
  Person.guest() : name = 'Guest', age = 0;
  
  // Method
  void greet() => print('Hi, I am $name');
  
  // Getter/Setter
  String get display => '$name ($age)';
  set setAge(int a) => age = a;
}
```

### Inheritance
```dart
class Student extends Person {
  int grade;
  Student(String name, int age, this.grade) : super(name, age);
  
  @override
  void greet() => print('I am a student');
}
```

### Abstract Class & Interface
```dart
abstract class Animal {
  void makeSound();  // Abstract method
}

class Dog implements Animal {
  @override
  void makeSound() => print('Woof');
}
```

### Mixins
```dart
mixin Flyable {
  void fly() => print('Flying');
}

class Bird with Flyable {}
```

### Static Members
```dart
class MathUtil {
  static const pi = 3.14;
  static int add(int a, int b) => a + b;
}
print(MathUtil.pi);
```

---

## 8. Exception Handling

### Try-Catch-Finally
```dart
try {
  int result = 100 ~/ 0;
} catch (e, stackTrace) {
  print('Error: $e');
  print(stackTrace);
} finally {
  print('Always runs');
}
```

### Specific Catch
```dart
try {
  // ...
} on IntegerDivisionByZeroException {
  print('Cannot divide by zero');
} catch (e) {
  print('Other error: $e');
}
```

### Throw
```dart
void validateAge(int age) {
  if (age < 0) throw Exception('Age cannot be negative');
}
```

---

## 9. Asynchronous Programming

### Future & async/await
```dart
Future<String> fetchData() async {
  await Future.delayed(Duration(seconds: 2));
  return 'Data loaded';
}

void main() async {
  print('Loading...');
  String data = await fetchData();
  print(data);
}
```

### Handle Errors with async/await
```dart
try {
  var result = await riskyOperation();
} catch (e) {
  print('Failed: $e');
}
```

### Future API (then, catchError)
```dart
fetchData().then((value) {
  print(value);
}).catchError((error) {
  print(error);
});
```

### Streams
```dart
Stream<int> countStream(int max) async* {
  for (int i = 1; i <= max; i++) {
    await Future.delayed(Duration(seconds: 1));
    yield i;
  }
}

void main() async {
  await for (var value in countStream(3)) {
    print(value);
  }
}
```

---

## 10. Libraries & Imports

### Import
```dart
import 'dart:io';          // Core library
import 'package:http/http.dart' as http;  // Package with alias
import 'my_file.dart';      // Local file
```

### Export parts of library
```dart
// In library.dart
export 'src/helper.dart' show usefulFunction;
```

### Part / Part of (splitting large libraries)
```dart
// In main_lib.dart
part 'helper.dart';

// In helper.dart
part of 'main_lib.dart';
```

---

## 11. Null Safety

### Introduction (Dart 2.12+)
- Types are **non-nullable by default**.
- Add `?` to make nullable.

### Nullable Types
```dart
String? nullableString = null;
int? nullableInt;
```

### Null Assertion Operator (`!`)
```dart
String? maybeName = getUserName();
int length = maybeName!.length; // Assumes not null — dangerous if null
```

### Late Variables
```dart
late String description;  // No initial value, but non-nullable
description = 'ready';    // Must set before use
```

### Required Named Parameters
```dart
void myFunction({required int value}) { }
```

### Type Promotion
```dart
void printLength(String? str) {
  if (str != null) {
    print(str.length);   // str promoted to non-nullable String
  }
}
```

---

## 12. Common Useful Features

### Typedef (type alias)
```dart
typedef IntCallback = int Function(int a, int b);
int add(int a, int b) => a + b;
IntCallback calc = add;
```

### Enums (enhanced in Dart 3)
```dart
enum Status { pending, success, failed }

// With values/methods
enum Color {
  red('#FF0000'),
  green('#00FF00');
  final String hexCode;
  const Color(this.hexCode);
}
```

### Extension Methods
```dart
extension NumberParsing on String {
  int toInt() => int.parse(this);
}
print('123'.toInt());  // 123
```

### Records (Dart 3+)
```dart
var record = (name: 'Alice', age: 25);
print(record.name);  // Alice
print(record.$1);    // Alice (positional access)
```

### Patterns (Dart 3+)
```dart
var (a, b) = (1, 2);
switch (obj) {
  case [var first, var second]: print('$first, $second');
  case int x when x > 0: print('Positive $x');
}
```

### Cascade Notation (`..`)
```dart
var list = [1, 2, 3]
  ..add(4)
  ..removeAt(0);
```

### Assert
```dart
assert(condition, 'Optional error message');
// Only checks in development mode
```

---

## Quick Reference Card

| Task | Code |
|------|------|
| Print | `print('text');` |
| Null-safe access | `obj?.property` |
| List literal | `[1, 2, 3]` |
| Map literal | `{'a': 1}` |
| Async loop | `await for (var x in stream)` |
| Future delay | `await Future.delayed(Duration(seconds: 1));` |
| Spread | `[...list]` |
| Collection if/for | `[if(cond) 1, for(x in list) x]` |
| Class constructor | `ClassName(this.prop1, this.prop2);` |

---
