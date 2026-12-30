# Go · CLI and examples

## Go commands

Open the examples folder from Starter ZIP in Bash. Go 1.22+. Each example is a separate main package file. Pass one filename at a time. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://pkg.go.dev/cmd/go) · 30 commands

### Run the examples

**Change** · Handle parse errors. 12 1.

```bash
go run sum.go
```

**Change** · Consume a finite channel. 14.

```bash
go run stream.go
```

**Change** · Map JSON fields. 42.

```bash
go run wire.go
```

### Tools and runtime

**Check** · Check the selected release before using newer standard library APIs.

```bash
go version
```

**Check** · Distinguish the toolchain tree from the user workspace.

```bash
go env GOROOT GOPATH
```

**Check** · Inspect the default target platform before distributing a binary.

```bash
go env GOOS GOARCH
```

**Check** · Find the module file selected by the current working directory.

```bash
go env GOMOD
```

**Change** · Create a module in a fresh directory with one main program.

```bash
go mod init example.org/lab
```

**Change** · Synchronize module requirements with imports. Review go.mod and go.sum changes.

```bash
go mod tidy
```

**Check** · List selected module versions inside a module.

```bash
go list -m all
```

**Check** · Trace packages required to compile the JSON example.

```bash
go list -deps wire.go
```

**Check** · Check field mapping and pointer requirements against installed documentation.

```bash
go doc encoding/json.Unmarshal
```

### Compile and diagnose

**Change** · Compile just one main file to avoid duplicate entry points.

```bash
go build -o sumdemo sum.go
```

**Check** · Read embedded build and module metadata from the local executable.

```bash
go version -m sumdemo
```

**Change** · Instrument channel operations on a supported host with cgo and a C compiler.

```bash
go run -race stream.go
```

**Change** · Review struct tags and suspicious calls without launching the program.

```bash
go vet wire.go
```

**Check** · Display formatting changes as a patch without rewriting source.

```bash
gofmt -d sum.go
```

**Change** · Apply standard indentation after reviewing the diff.

```bash
gofmt -w sum.go
```

**Change** · Compile one file in test mode. Add a matching test file to exercise assertions.

```bash
go test -v sum.go
```

**Change** · Inspect escape analysis and inlining decisions in compiler diagnostics.

```bash
go build -gcflags=-m stream.go
```

**Change** · Produce a Linux x86-64 executable without changing the global Go target.

```bash
GOOS=linux GOARCH=amd64 go build -o sum-linux sum.go
```

### Check individual files

**Change** · Handle parse errors. Compile just this main file into its own executable.

```bash
go build -o sum-bin sum.go
```

**Change** · Consume a finite channel. Compile just this main file into its own executable.

```bash
go build -o stream-bin stream.go
```

**Change** · Map JSON fields. Compile just this main file into its own executable.

```bash
go build -o wire-bin wire.go
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh sum.go stream.go wire.go
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba sum.go | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file stream.go
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' wire.go
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l sum.go stream.go wire.go
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/sum.go sum.go
```

## Working examples

Open the examples folder from Starter ZIP in Bash. Go 1.22+. Each example is a separate main package file. Pass one filename at a time. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Handle parse errors

Atoi returns a value and an error. Skip the invalid input only after counting it so a bad record cannot quietly distort the report. The range index is intentionally ignored.

Save as `sum.go`

```go
package main

import (
    "fmt"
    "strconv"
)

func main() {
    sum, bad := 0, 0
    for _, s := range []string{"5", "x", "7"} {
        n, err := strconv.Atoi(s)
        if err != nil {
            bad++
            continue
        }
        sum += n
    }
    fmt.Println(sum, bad)
}
```

**Run**

```bash
go run sum.go
```

> **Expected result** · 12 1

### 2. Consume a finite channel

The producer owns channel closure. The receiver ranges until the channel closes, avoiding a hardcoded receive count. Removing close would leave the loop waiting for another value.

Save as `stream.go`

```go
package main

import "fmt"

func main() {
    out := make(chan int)
    go func() {
        defer close(out)
        for i := 1; i <= 3; i++ {
            out <- i * i
        }
    }()
    sum := 0
    for x := range out {
        sum += x
    }
    fmt.Println(sum)
}
```

**Run**

```bash
go run stream.go
```

> **Expected result** · 14

### 3. Map JSON fields

An exported Go field accepts input through its JSON tag even though the wire name differs. Check Unmarshal before using the struct to avoid printing a misleading zero value.

Save as `wire.go`

```go
package main

import (
    "encoding/json"
    "fmt"
)

type Event struct {
    ID int `json:"event_id"`
}

func main() {
    var e Event
    if err := json.Unmarshal([]byte(`{"event_id":42}`), &e); err != nil {
        panic(err)
    }
    fmt.Println(e.ID)
}
```

**Run**

```bash
go run wire.go
```

> **Expected result** · 42

---

# Go Programming Cheatsheet
> **Comprehensive Go cheatsheet covering syntax, types, control flow, functions, slices, maps, pointers, structs, interfaces, error handling, concurrency (goroutines/channels/select), packages, testing, JSON, HTTP, sync primitives, and best practices. Perfect for quick reference—from basics to advanced patterns like worker pools and table-driven tests. Includes runnable examples and common pitfalls.**

## Table of Contents

1. [Basic Syntax](#1-basic-syntax)
2. [Variables & Types](#2-variables--types)
3. [Control Structures](#3-control-structures)
4. [Functions](#4-functions)
5. [Arrays, Slices & Maps](#5-arrays-slices--maps)
6. [Pointers](#6-pointers)
7. [Structs & Methods](#7-structs--methods)
8. [Interfaces](#8-interfaces)
9. [Error Handling](#9-error-handling)
10. [Concurrency (Goroutines & Channels)](#10-concurrency-goroutines--channels)
11. [Packages & Imports](#11-packages--imports)
12. [Testing](#12-testing)
13. [Common Packages](#13-common-packages)
14. [Best Practices](#14-best-practices)

---

## 1. Basic Syntax

### Hello World
```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, Go!")
}
```

### Run a program
```bash
go run main.go
go build main.go   # compile to binary
```

---

## 2. Variables & Types

### Declaration
```go
var name string = "Go"
var version int        // zero value: 0
var x, y int = 1, 2
var (                 // block declaration
    a string
    b bool
)

// Short-hand (inside functions only)
lang := "Golang"
count := 42
```

### Basic Types
```go
bool
string
int  int8  int16  int32  int64
uint uint8 uint16 uint32 uint64 uintptr
byte // alias for uint8
rune // alias for int32 (Unicode code point)
float32 float64
complex64 complex128
```

### Constants
```go
const Pi = 3.14
const (
    StatusOK = 200
    StatusNotFound = 404
)
```

### Type Conversion
```go
i := 42
f := float64(i)
u := uint(f)
s := string(rune(i))
```

---

## 3. Control Structures

### If/Else
```go
if x > 0 {
    fmt.Println("positive")
} else if x < 0 {
    fmt.Println("negative")
} else {
    fmt.Println("zero")
}

// With short statement
if err := doSomething(); err != nil {
    fmt.Println(err)
}
```

### For Loop (Go has only `for`)
```go
// Classic for
for i := 0; i < 10; i++ { }

// While-style
for condition { }

// Infinite loop
for { }

// Range
for index, value := range slice { }
for key, value := range map { }
for index, char := range "hello" { }
for key := range map { }  // keys only
```

### Switch
```go
switch day {
case "Mon":
    fmt.Println("Monday")
case "Tue", "Wed":
    fmt.Println("Midweek")
default:
    fmt.Println("Other")
}

// Tagless switch (clean if-else chains)
switch {
case score >= 90:
    grade = "A"
case score >= 80:
    grade = "B"
default:
    grade = "F"
}
```

### Defer
```go
func example() {
    defer fmt.Println("world") // runs after function returns
    fmt.Println("hello")
}
// Output: hello world
```

---

## 4. Functions

### Basic Function
```go
func add(a int, b int) int {
    return a + b
}

// Named return values
func split(sum int) (x, y int) {
    x = sum * 4 / 9
    y = sum - x
    return // naked return
}
```

### Multiple Return Values
```go
func div(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b, nil
}
```

### Variadic Functions
```go
func sum(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}
sum(1, 2, 3)
```

### Function Literals (Closures)
```go
func adder() func(int) int {
    sum := 0
    return func(x int) int {
        sum += x
        return sum
    }
}
```

---

## 5. Arrays, Slices & Maps

### Arrays (fixed size)
```go
var arr [3]int = [3]int{1, 2, 3}
arr := [3]int{1, 2, 3}
arr := [...]int{1, 2, 3} // size inferred
```

### Slices (dynamic)
```go
slice := []int{1, 2, 3}
slice = append(slice, 4)
slice = append(slice, 5, 6)

// Make slice
s := make([]int, 5)       // len=5, cap=5
s := make([]int, 3, 10)   // len=3, cap=10

// Slice operations
s[1:3]    // from index 1 to 2
s[:5]     // first 5
s[3:]     // from index 3

// Copy
copy(dest, src)
```

### Maps
```go
m := make(map[string]int)
m["key"] = 42
value, exists := m["key"]   // exists = true
delete(m, "key")

// Map literal
m := map[string]int{
    "a": 1,
    "b": 2,
}
```

---

## 6. Pointers

```go
i := 42
ptr := &i        // pointer to i
*ptr = 21        // dereference (i becomes 21)

func zero(val *int) {
    *val = 0
}
zero(&i)
```

> **No pointer arithmetic** in Go.

---

## 7. Structs & Methods

### Defining Structs
```go
type Person struct {
    Name string
    Age  int
}

p := Person{Name: "Alice", Age: 30}
p := Person{"Bob", 25}
p.Name = "Charlie"
```

### Methods
```go
// Value receiver
func (p Person) Greet() string {
    return "Hello, " + p.Name
}

// Pointer receiver (modifies struct)
func (p *Person) SetAge(age int) {
    p.Age = age
}
```

### Struct Embedding (Composition)
```go
type Employee struct {
    Person     // embedded
    Salary int
}

e := Employee{Person: Person{Name: "Tom"}, Salary: 50000}
e.Greet()  // method promoted from Person
```

---

## 8. Interfaces

### Defining & Implementing
```go
type Greeter interface {
    Greet() string
}

func (p Person) Greet() string {
    return "Hello, " + p.Name
}

// Any type with Greet() method implements Greeter automatically
func sayHello(g Greeter) {
    fmt.Println(g.Greet())
}
```

### Empty Interface (any type)
```go
var anything interface{}
anything = 42
anything = "string"

// Type assertion
value, ok := anything.(int)

// Type switch
switch v := anything.(type) {
case int:
    fmt.Println("int:", v)
case string:
    fmt.Println("string:", v)
default:
    fmt.Println("unknown")
}
```

---

## 9. Error Handling

### Basic Pattern
```go
import "errors"

func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b, nil
}

result, err := divide(10, 0)
if err != nil {
    log.Fatal(err)
}
```

### Custom Errors
```go
type MyError struct {
    Msg string
    Code int
}

func (e *MyError) Error() string {
    return fmt.Sprintf("error %d: %s", e.Code, e.Msg)
}
```

### Panic & Recover
```go
defer func() {
    if r := recover(); r != nil {
        fmt.Println("Recovered:", r)
    }
}()
panic("something went wrong")
```

---

## 10. Concurrency (Goroutines & Channels)

### Goroutines
```go
go func() {
    fmt.Println("running concurrently")
}()
```

### Channels
```go
ch := make(chan int)

// Send and receive
go func() { ch <- 42 }()
value := <-ch

// Buffered channel
ch := make(chan int, 2)
ch <- 1
ch <- 2

// Close channel
close(ch)
for v := range ch { }  // loop until closed
```

### Select
```go
select {
case msg1 := <-ch1:
    fmt.Println(msg1)
case msg2 := <-ch2:
    fmt.Println(msg2)
case <-time.After(1 * time.Second):
    fmt.Println("timeout")
default:
    fmt.Println("no channel ready")
}
```

### Worker Pool Pattern
```go
jobs := make(chan int, 100)
results := make(chan int, 100)

// Start workers
for w := 1; w <= 3; w++ {
    go worker(jobs, results)
}
```

### Sync Primitives
```go
var mu sync.Mutex
mu.Lock()
// critical section
mu.Unlock()

var wg sync.WaitGroup
wg.Add(1)
go func() {
    defer wg.Done()
    // work
}()
wg.Wait()
```

---

## 11. Packages & Imports

### Package Declaration
```go
package mypkg   // every .go file must start with package <name>
```

### Importing
```go
import "fmt"
import "math/rand"

// Aliased import
import m "math"

// Import for side effects (init function)
import _ "image/png"
```

### Exported Names
- **Capitalized** = exported (public)
- **lowercase** = unexported (private)

---

## 12. Testing

### File: `something_test.go`
```go
package main

import "testing"

func TestAdd(t *testing.T) {
    got := add(2, 3)
    want := 5
    if got != want {
        t.Errorf("got %d, want %d", got, want)
    }
}

// Table-driven test
func TestDivide(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
        err  bool
    }{
        {"positive", 10, 2, 5, false},
        {"by zero", 10, 0, 0, true},
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got, err := divide(tt.a, tt.b)
            if (err != nil) != tt.err {
                t.Errorf("error = %v, wantErr %v", err, tt.err)
            }
            if got != tt.want {
                t.Errorf("got %d, want %d", got, tt.want)
            }
        })
    }
}

// Run tests
// go test
// go test -v
// go test -cover
```

---

## 13. Common Packages

| Package | Purpose |
|---------|---------|
| `fmt` | Formatting & printing |
| `io` / `os` | File & I/O operations |
| `net/http` | HTTP client & server |
| `encoding/json` | JSON marshaling/unmarshaling |
| `strings` | String manipulation |
| `strconv` | String conversions |
| `time` | Date/time handling |
| `sync` | Mutex, WaitGroup, etc. |
| `context` | Request-scoped values, cancellation |

### JSON Example
```go
type User struct {
    Name string `json:"name"`
    Age  int    `json:"age"`
}

u := User{"Alice", 30}
jsonData, _ := json.Marshal(u)

var u2 User
json.Unmarshal(jsonData, &u2)
```

### HTTP Server
```go
http.HandleFunc("/", handler)
http.ListenAndServe(":8080", nil)

func handler(w http.ResponseWriter, r *http.Request) {
    fmt.Fprintf(w, "Hello, %s!", r.URL.Path[1:])
}
```

---

## 14. Best Practices

- **Formatting**: Always run `go fmt`
- **Naming**: Use camelCase, keep names short (but not too short)
- **Error handling**: Always check errors, never ignore them
- **Zero values**: Leverage zero-value initialization
- **Don't panic** in libraries; return errors instead
- **Use `go vet`** to detect suspicious constructs
- **Prefer composition over inheritance**
- **Accept interfaces, return structs**
- **Keep `main()` small** – move logic to packages
- **Use `-race` flag** when testing concurrent code:
  ```bash
  go test -race
  go run -race main.go
  ```

---

> **Pro Tip**: Bookmark [pkg.go.dev](https://pkg.go.dev) and use `go doc <package>` from the command line.
