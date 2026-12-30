# WebAssembly · CLI and examples

## WebAssembly commands

Open the examples folder from Starter ZIP in Bash. WABT with wat2wasm and wasm-interp on PATH. These modules expose parameterless functions so the interpreter can invoke them directly. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://github.com/WebAssembly/wabt) · 30 commands

### Run the examples

**Change** · Evaluate a stack expression. sum returns i32:42.

```bash
wat2wasm add.wat -o add.wasm && wasm-interp add.wasm --run-all-exports
```

**Change** · Select a result with a condition. positive returns i32:1.

```bash
wat2wasm branch.wat -o branch.wasm && wasm-interp branch.wasm --run-all-exports
```

**Change** · Read a byte from linear memory. second returns i32:66.

```bash
wat2wasm memory.wat -o memory.wasm && wasm-interp memory.wasm --run-all-exports
```

### Tools and runtime

**Check** · Check the WABT release before using experimental syntax.

```bash
wat2wasm --version
```

**Change** · Compile the text module to a WebAssembly binary.

```bash
wat2wasm add.wat -o add.wasm
```

**Check** · Validate the compiled module independently of an application host.

```bash
wasm-validate add.wasm
```

**Check** · Read section headers to identify code and export sections.

```bash
wasm-objdump -h add.wasm
```

**Check** · Inspect type information and exported function signatures.

```bash
wasm-objdump -x add.wasm
```

**Check** · View decoded instructions and byte offsets.

```bash
wasm-objdump -d add.wasm
```

**Check** · Review raw section bytes for a small known module.

```bash
wasm-objdump -s add.wasm
```

**Check** · Decode the module into readable text on standard output.

```bash
wasm2wat add.wasm
```

**Change** · Write a nested expression representation into a separate file.

```bash
wasm2wat --fold-exprs add.wasm -o folded.wat
```

### Round trips

**Change** · Reassemble the folded form before comparing behavior.

```bash
wat2wasm folded.wat -o roundtrip.wasm
```

**Check** · Check that the exported sum still returns 42 after conversion.

```bash
wasm-interp roundtrip.wasm --run-all-exports
```

**Check** · Follow stack operations while interpreting the trusted fixture.

```bash
wasm-interp add.wasm --run-all-exports --trace
```

**Change** · Keep available symbolic names for inspection.

```bash
wat2wasm --debug-names branch.wat -o named.wasm
```

**Check** · Inspect the custom name section alongside the exports.

```bash
wasm-objdump -x named.wasm
```

**Change** · Prepare the memory example as a standalone binary.

```bash
wat2wasm memory.wat -o bytes.wasm
```

**Check** · Limit the raw display to the initial data segment.

```bash
wasm-objdump -j Data -s bytes.wasm
```

**Check** · Check compatibility with the installed Node engine.

```bash
node -e 'console.log(WebAssembly.validate(require("fs").readFileSync("add.wasm")))'
```

**Check** · Instantiate the local module and call its exported function from JavaScript.

```bash
node -e 'WebAssembly.instantiate(require("fs").readFileSync("add.wasm")).then(r=>console.log(r.instance.exports.sum()))'
```

### Check individual files

**Change** · Evaluate a stack expression. Build a distinct binary and check its types and stack discipline.

```bash
wat2wasm add.wat -o add-checked.wasm && wasm-validate add-checked.wasm
```

**Change** · Select a result with a condition. Build a distinct binary and check its types and stack discipline.

```bash
wat2wasm branch.wat -o branch-checked.wasm && wasm-validate branch-checked.wasm
```

**Change** · Read a byte from linear memory. Build a distinct binary and check its types and stack discipline.

```bash
wat2wasm memory.wat -o memory-checked.wasm && wasm-validate memory-checked.wasm
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh add.wat branch.wat memory.wat
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba add.wat | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file branch.wat
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' memory.wat
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l add.wat branch.wat memory.wat
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/add.wat add.wat
```

## Working examples

Open the examples folder from Starter ZIP in Bash. WABT with wat2wasm and wasm-interp on PATH. These modules expose parameterless functions so the interpreter can invoke them directly. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Evaluate a stack expression

Push two i32 operands before addition. The operator removes both operands and leaves exactly one value on the stack, satisfying the function return type.

Save as `add.wat`

```wasm
(module
  (func (export "sum") (result i32)
    i32.const 17
    i32.const 25
    i32.add))
```

**Run**

```bash
wat2wasm add.wat -o add.wasm && wasm-interp add.wasm --run-all-exports
```

> **Expected result** · sum returns i32:42

### 2. Select a result with a condition

Compare two signed integers and feed the boolean result into an if expression. Both branches must leave one i32. Reverse the comparison to exercise the zero case.

Save as `branch.wat`

```wasm
(module
  (func (export "positive") (result i32)
    i32.const 7
    i32.const 0
    i32.gt_s
    if (result i32)
      i32.const 1
    else
      i32.const 0
    end))
```

**Run**

```bash
wat2wasm branch.wat -o branch.wasm && wasm-interp branch.wasm --run-all-exports
```

> **Expected result** · positive returns i32:1

### 3. Read a byte from linear memory

Initialize memory with two ASCII bytes at offset zero. Loading offset one reads the second byte. The unsigned load extends that byte to i32 without changing its sign.

Save as `memory.wat`

```wasm
(module
  (memory 1)
  (data (i32.const 0) "AB")
  (func (export "second") (result i32)
    i32.const 1
    i32.load8_u))
```

**Run**

```bash
wat2wasm memory.wat -o memory.wasm && wasm-interp memory.wasm --run-all-exports
```

> **Expected result** · second returns i32:66

---

# WebAssembly — Complete Cheat Sheet

> A practical reference to the WebAssembly core virtual machine, WebAssembly Text (WAT), JavaScript embedding, compilation, memory, WASI, and safe deployment. The examples emphasize portable core instructions and explicitly distinguish host APIs from the instruction set.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Modules and execution model](#1-modules-and-execution-model)

2. [Binary tooling and inspection](#2-binary-tooling-and-inspection)

3. [Numeric types and constants](#3-numeric-types-and-constants)

4. [Operand stack and local variables](#4-operand-stack-and-local-variables)

5. [Arithmetic and bit operations](#5-arithmetic-and-bit-operations)

6. [Comparisons and selecting values](#6-comparisons-and-selecting-values)

7. [Structured control flow](#7-structured-control-flow)

8. [Loop example](#8-loop-example)

9. [Functions and signatures](#9-functions-and-signatures)

10. [Linear memory](#10-linear-memory)

11. [Load and store instructions](#11-load-and-store-instructions)

12. [Data segments and UTF-8 strings](#12-data-segments-and-utf-8-strings)

13. [Globals and state](#13-globals-and-state)

14. [Imports and host capabilities](#14-imports-and-host-capabilities)

15. [JavaScript instantiation](#15-javascript-instantiation)

16. [Typed arrays and memory views](#16-typed-arrays-and-memory-views)

17. [Tables and indirect calls](#17-tables-and-indirect-calls)

18. [Conversions and floating-point behavior](#18-conversions-and-floating-point-behavior)

19. [Compiling high-level languages](#19-compiling-high-level-languages)

20. [WASI and standalone runtimes](#20-wasi-and-standalone-runtimes)

21. [Traps and debugging](#21-traps-and-debugging)

22. [Performance and portability](#22-performance-and-portability)

23. [Security and interface design](#23-security-and-interface-design)

---

## 1. Modules and execution model

WebAssembly, abbreviated Wasm, is a portable binary instruction format for a stack-based abstract machine. It is not a replacement for JavaScript, an operating system, or a general file format for native executables. A module describes functions, imports, exports, tables, memories and globals. A host validates, compiles and instantiates it; an instance has the runtime state associated with that module. Several instances may share compiled code without sharing mutable state unless deliberately configured.


**Syntax and example**

```wat
(module
  (func (export "answer") (result i32)
    i32.const 42))
```

**Interpretation and pitfalls.** WAT is a readable textual representation, not the binary itself. The function places the result on the operand stack. The export is a host-visible name, independent of any source-language name. Validation checks instruction types and control structure before execution, but it does not prove application correctness.

**Practice and self-check.** Compile the module, instantiate it, and call answer. The integer 42 should be returned on every call. Create two instances with identical exports; each instance can be used independently.



## 2. Binary tooling and inspection

A .wasm binary contains a magic header, version and ordered sections representing types, imports, functions, memory, data and other declarations. WABT provides utilities for converting text to binary and inspecting the binary. An assembler is useful when learning the virtual instruction set directly. For application-sized programs, a compiler normally generates Wasm from a higher-level language. Keep the original sources and appropriate debugging information rather than treating disassembly as a complete representation of source semantics.


**Syntax and example**

```bash
wat2wasm answer.wat -o answer.wasm
wasm-validate answer.wasm
wasm2wat answer.wasm -o roundtrip.wat
wasm-objdump -x answer.wasm
```

**Interpretation and pitfalls.** A successful validation confirms well-formedness for the enabled features, not that the chosen host provides all imports. Binary encodings use variable-length LEB128 integers in many fields; tools handle these details. Different text formatting may round-trip to equivalent binary behavior.

**Practice and self-check.** Add an incorrect result type to a text function and observe the validation error. Restore the correct declaration and inspect its export and code sections.



## 3. Numeric types and constants

Baseline numeric values are i32, i64, f32 and f64, corresponding to 32-bit and 64-bit integers and IEEE floating-point formats. Integers are fixed-width bit patterns; an instruction determines signed versus unsigned interpretation. Core arithmetic does not silently widen an i32 operation into an i64 operation. Reference types and vector types exist in appropriate feature sets. Unlike JavaScript Number, integer arithmetic has precise modular semantics, which is important for hashes, parsers and binary protocols.


**Syntax and example**

```wat
(func (export "wrap") (result i32)
  i32.const -1
  i32.const 1
  i32.add)
```

**Interpretation and pitfalls.** The sum wraps to zero modulo 2^32. i32.div_s interprets operands as signed, while i32.div_u treats them as unsigned. Integer division by zero traps; signed division of the minimum signed value by negative one also traps. Floating division follows floating-point semantics.

**Practice and self-check.** Calculate the result of i32.const 7, i32.const 3, i32.div_u; expect 2. Replace division by remainder and expect 1. Compare signed and unsigned interpretations of -1.



## 4. Operand stack and local variables

Unlike x86 assembly, WebAssembly does not name physical registers for its basic arithmetic operations. Each instruction consumes typed operands from an abstract operand stack and pushes results. Parameters and locals are indexed, with optional symbolic names in WAT. Locals have a declared type and default initialization. local.get pushes a value, local.set consumes one, and local.tee stores a value while also leaving it on the stack. The runtime may compile this representation to registers internally.


**Syntax and example**

```wat
(func (export "square") (param $n i32) (result i32)
  (local $tmp i32)
  local.get $n
  local.tee $tmp
  local.get $tmp
  i32.mul)
```

**Interpretation and pitfalls.** Both multiplication operands are present when i32.mul executes. The final stack value matches the function's declared result. A stray extra value or incompatible local type can make a function invalid. The operand stack differs from a manually managed C stack in linear memory.

**Practice and self-check.** Trace the operand stack for square(5), writing its values after every instruction. The function returns 25. Rewrite using two local.get instructions and verify the same result.



## 5. Arithmetic and bit operations

Arithmetic instructions have type prefixes. i32.add, i32.sub, i32.mul, i32.and, i32.or and i32.xor manipulate 32-bit patterns. Shift instructions distinguish logical and arithmetic right shifts; rotation instructions preserve shifted-out bits by wrapping them around. i32.clz counts leading zeros, i32.ctz counts trailing zeros and i32.popcnt counts set bits. Shift counts are interpreted modulo the integer width, so a count of 32 on i32 behaves like zero. These operations are frequently useful in compact binary code.


**Syntax and example**

```wat
(func (export "extract") (param $x i32) (result i32)
  local.get $x
  i32.const 8
  i32.shr_u
  i32.const 255
  i32.and)
```

**Interpretation and pitfalls.** This extracts bits eight through fifteen from a 32-bit number. The unsigned right shift inserts zero bits, whereas signed right shift replicates the sign bit. Bit masks should match the bit width of the value.

**Practice and self-check.** Pass hexadecimal 0x12345678 and expect 0x56, which is decimal 86. Try zero and all-one inputs. Adapt the function to extract the highest byte.



## 6. Comparisons and selecting values

Comparison instructions consume two operands of the stated type and return i32 zero or one. Signed integer comparisons use suffixes such as lt_s and ge_s; unsigned comparisons use lt_u and ge_u. i32.eqz compares a single integer against zero. Unlike x86 condition flags, a comparison result is an ordinary stack value. The select instruction takes two values followed by an i32 condition, producing the first value when the condition is nonzero and the second when it is zero.


**Syntax and example**

```wat
(func (export "max") (param $a i32) (param $b i32) (result i32)
  local.get $a
  local.get $b
  local.get $a
  local.get $b
  i32.gt_s
  select)
```

**Interpretation and pitfalls.** This selects the larger signed integer. Both candidate expressions are evaluated before select; it is not a lazy if expression and is unsuitable for guarding a trapping operation. Floating comparisons and NaN require separate attention.

**Practice and self-check.** Check max(-5, -2) returns -2. Replace the comparison with i32.gt_u and predict why the signed result for max(-1, 1) changes.



## 7. Structured control flow

Wasm uses structured block, loop and if constructs rather than arbitrary jumps to instruction addresses. br targets an enclosing structured label; br_if branches conditionally based on an i32 value; br_table selects a target from a list. A branch to a block exits that block, while a branch to a loop begins another loop iteration. A label can be symbolic in WAT or numeric by nesting depth. Values carried across branch boundaries must satisfy the target label type.


**Syntax and example**

```wat
(func (export "absish") (param $x i32) (result i32)
  local.get $x
  i32.const 0
  i32.lt_s
  if (result i32)
    i32.const 0
    local.get $x
    i32.sub
  else
    local.get $x
  end)
```

**Interpretation and pitfalls.** The two branches both provide an i32 result. Negating the most negative i32 wraps to itself, so this function is a modular absolute value, not a checked mathematical absolute value. Structured control simplifies validation but does not guarantee termination.

**Practice and self-check.** Test -12, 12 and 0. Design a distinct error result or wider result type for the signed minimum input.



## 8. Loop example

A loop is a structural branch target, not an automatic counter. Establish loop invariants explicitly and ensure each iteration either advances toward termination or deliberately waits for a host action. For unsigned counters, a decrement after checking for zero often avoids underflow. A loop may execute zero times when wrapped by an outer exit block. Return values must match declared result types; using a local accumulator is convenient in introductory examples.


**Syntax and example**

```wat
(func (export "sum") (param $n i32) (result i32)
  (local $s i32)
  block $done
    loop $again
      local.get $n
      i32.eqz
      br_if $done
      local.get $s
      local.get $n
      i32.add
      local.set $s
      local.get $n
      i32.const 1
      i32.sub
      local.set $n
      br $again
    end
  end
  local.get $s)
```

**Interpretation and pitfalls.** Treat n as an unsigned count. A negative host argument represents a very large count and could consume substantial execution time. The sum wraps modulo 2^32. Hosts may impose execution limits, but many browser embeddings provide no automatic instruction budget.

**Practice and self-check.** Verify sum(0)=0 and sum(4)=10. Introduce a host-side maximum accepted count. Trace the accumulator at the start of each iteration for input three.



## 9. Functions and signatures

A module can declare named function types and define functions with multiple parameters and results supported by the selected feature set. Direct call invokes a function by index; WAT permits symbolic references. Parameters are values, not pointers except by application convention. A function has no automatic access to arbitrary host objects. Arguments must appear on the operand stack in the declared order, followed by call. Results are pushed back onto the caller's stack.


**Syntax and example**

```wat
(module
  (func $double (param $v i32) (result i32)
    local.get $v i32.const 2 i32.mul)
  (func (export "tripleDouble") (param $x i32) (result i32)
    local.get $x call $double
    i32.const 3 i32.mul))
```

**Interpretation and pitfalls.** Calling an internal function does not require exporting it. The runtime enforces compatible function types. Recursion and deep call trees may exhaust the runtime stack. Do not assume that Wasm implementations perform all tail-call optimizations.

**Practice and self-check.** Call tripleDouble(7) and expect 42. Change the helper to add its operand to itself; the exported behavior remains equivalent modulo 2^32.



## 10. Linear memory

A memory is a contiguous byte-addressed region with a size measured in 64 KiB pages. Memory access uses an integer address interpreted as an offset. A memory declaration may set a minimum and optional maximum; memory.grow requests more pages and returns the previous page count or -1 on failure for memory32. Bounds checks prevent accessing beyond the declared memory, but a pointer into the wrong valid region can still corrupt application data. Separate allocations and object lifetimes remain software concerns.


**Syntax and example**

```wat
(module
  (memory (export "memory") 1 4)
  (func (export "size") (result i32)
    memory.size)
  (func (export "grow") (param i32) (result i32)
    local.get 0 memory.grow))
```

**Interpretation and pitfalls.** The initial size is one page. A request to grow by two returns one on success, after which size returns three. A subsequent growth exceeding the maximum fails without increasing the size. Browser views of memory may need to be recreated after growth.

**Practice and self-check.** Check initial buffer length equals 65536 bytes. Grow the memory and obtain a new typed array from memory.buffer. Confirm the new bounds before writing.



## 11. Load and store instructions

Linear memory is little-endian. A load consumes an address and pushes the requested value; a store consumes an address and a value. Narrow integer loads may sign-extend or zero-extend, such as i32.load8_s and i32.load8_u. Stores like i32.store8 retain only the low byte. Optional immediate offsets and alignment hints specify memory access details. Ordinary memory accesses need not be naturally aligned, but atomic memory operations have specific alignment requirements.


**Syntax and example**

```wat
(func (export "put") (param $addr i32) (param $x i32)
  local.get $addr local.get $x i32.store)
(func (export "get") (param $addr i32) (result i32)
  local.get $addr i32.load)
```

**Interpretation and pitfalls.** These functions assume the enclosing module declares memory. Accessing four bytes near the end of a memory can trap if any accessed byte is out of bounds. An offset is added to the base address without permitting an out-of-bounds location.

**Practice and self-check.** Store 0x12345678 at address zero and use the host to inspect bytes 78, 56, 34, 12 in hexadecimal. Load at zero to recover the original value.



## 12. Data segments and UTF-8 strings

A data segment initializes selected bytes of linear memory when a module is instantiated, or can be used with bulk memory operations if passive. The core instruction set does not define a universal string type for linear memory. Interfaces commonly use a pointer and byte length; a compiler-specific allocator may manage those locations. UTF-8 is often used at the host boundary. Count bytes rather than Unicode code points or JavaScript UTF-16 code units when passing buffer lengths.


**Syntax and example**

```wat
(module
  (memory (export "memory") 1)
  (data (i32.const 16) "hello")
  (func (export "ptr") (result i32) i32.const 16)
  (func (export "len") (result i32) i32.const 5))
```

**Interpretation and pitfalls.** This data segment writes five bytes, without a NUL terminator. The host reads exactly five bytes and decodes them. A C interface expecting a NUL-terminated string would need an additional byte and compatible lifetime conventions.

**Practice and self-check.** Use new TextDecoder().decode(new Uint8Array(memory.buffer, ptr(), len())) in JavaScript. Expect hello. Try a multibyte UTF-8 string with an accurately calculated byte length.



## 13. Globals and state

Globals contain typed values and may be immutable or mutable. They can be imported or exported to communicate selected state between a module and its host. A mutable global can be changed with global.set; global.get retrieves the current value. Immutable globals cannot be assigned by instructions. A separate instance generally has its own defined mutable globals, while imported globals may be shared intentionally. Globals are not the same as arbitrarily addressed memory.


**Syntax and example**

```wat
(module
  (global $count (mut i32) (i32.const 0))
  (func (export "next") (result i32)
    global.get $count i32.const 1 i32.add global.set $count
    global.get $count))
```

**Interpretation and pitfalls.** Calls increment the counter with modular overflow. Mutable state makes results depend on call history. If the host needs deterministic tests, create fresh instances or provide a well-defined reset operation. Global access does not imply inter-thread atomicity.

**Practice and self-check.** Call next three times and expect 1, 2, 3. Create a fresh instance and confirm its first call returns 1. Consider a reset export if the instance is intentionally long-lived.



## 14. Imports and host capabilities

An imported function, memory, table or global is supplied by the host during instantiation, with a matching type. An import is identified by a module name and field name. The core virtual machine has no built-in arbitrary network, filesystem or DOM access: these capabilities come through the embedding or ABI. Imports are capability boundaries, so grant only the resources needed. An import may throw a host exception or produce side effects outside the module.


**Syntax and example**

```wat
(module
  (import "env" "log" (func $log (param i32)))
  (func (export "run")
    i32.const 42 call $log))
```

**Interpretation and pitfalls.** A browser host supplies {env:{log: console.log}} when instantiating. Logging is not part of WebAssembly core. A missing or incompatible import produces an instantiation/linking error, while a provided function may fail during execution.

**Practice and self-check.** Provide a custom log function that appends values to an array. Call run, then verify the array equals [42]. Remove the import and compare the reported error.



## 15. JavaScript instantiation

The browser WebAssembly API can compile and instantiate binary data. instantiate returns a module and instance when given bytes, but returns an instance directly when given an already compiled Module. instantiateStreaming combines fetching, compilation and instantiation when server configuration is suitable. The module binary must be accessible under ordinary network and cross-origin rules. Handle asynchronous failures explicitly and avoid relying on global variable names for exported functions.


**Syntax and example**

```javascript
const resp = await fetch("answer.wasm");
if (!resp.ok) throw new Error("HTTP " + resp.status);
const bytes = await resp.arrayBuffer();
const { instance } = await WebAssembly.instantiate(bytes, {});
console.log(instance.exports.answer());
```

**Interpretation and pitfalls.** The example assumes the answer module and a JavaScript module or async scope. Streaming instantiation normally requires a correct application/wasm MIME type. Exported i64 values cross modern JavaScript APIs as BigInt, not ordinary Number.

**Practice and self-check.** Try a missing URL, then a valid module. Add a function accepting i64 and pass 42n rather than 42. Distinguish a network failure from a Wasm compile or link error.



## 16. Typed arrays and memory views

JavaScript uses ArrayBuffer or SharedArrayBuffer and typed views to inspect Wasm linear memory. Uint8Array is convenient for raw bytes; DataView offers explicit endian control for multibyte fields. A view must cover valid offsets and lengths. When nonshared memory grows, earlier buffers can become detached; shared memory also has view-length considerations. Refresh views from memory.buffer after operations that might grow or reallocate memory. Host-side code should not retain a pointer after a module frees its allocation.


**Syntax and example**

```javascript
const mem = instance.exports.memory;
const bytes = new Uint8Array(mem.buffer);
bytes.set([1, 2, 3, 4], 0);
const view = new DataView(mem.buffer);
console.log(view.getUint32(0, true));
```

**Interpretation and pitfalls.** true requests little-endian interpretation, matching Wasm memory. The result is 0x04030201. A typed array's element index is not necessarily a byte offset: Uint32Array index 1 refers to bytes four through seven.

**Practice and self-check.** Read an unaligned 16-bit field at byte offset one using DataView. Check your byte calculations and recreate views after any memory growth.



## 17. Tables and indirect calls

Tables hold reference values and provide the machinery for indirect calls, including many compiler-generated virtual dispatch and function-pointer patterns. The call_indirect instruction specifies an expected function type and consumes a table index along with function arguments. A runtime checks that the referenced entry exists and matches the expected type. Null entries, out-of-range indices and mismatched types cause traps. These dynamic checks are distinct from application-level authorization or input validation.


**Syntax and example**

```wat
(module
  (type $op (func (param i32) (result i32)))
  (func $id (type $op) local.get 0)
  (table 1 funcref)
  (elem (i32.const 0) $id)
  (func (export "apply") (param i32 i32) (result i32)
    local.get 0 local.get 1 call_indirect (type $op)))
```

**Interpretation and pitfalls.** The exported apply expects a value followed by a table index; only index zero is populated here. Tables are not byte buffers and their entries are not ordinary memory pointers. Indirect-call checks do not guarantee that calling the chosen function is logically appropriate.

**Practice and self-check.** Verify apply(10,0)=10 and observe a trap for apply(10,1). Add another matching function and explicitly initialize an additional table entry.



## 18. Conversions and floating-point behavior

Integer and floating conversions have explicit source and destination types. i64.extend_i32_s sign-extends; i64.extend_i32_u zero-extends. i32.wrap_i64 discards the high half. Floating truncation instructions convert toward zero and may trap for NaN or out-of-range values; saturating variants have different behavior where available. Reinterpret instructions preserve bits rather than computing numeric conversions. Floating arithmetic may propagate NaN, and some NaN payload details should not be treated as portable application data.


**Syntax and example**

```wat
(func (export "toDouble") (param i32) (result f64)
  local.get 0 f64.convert_i32_s)
(func (export "low") (param i64) (result i32)
  local.get 0 i32.wrap_i64)
```

**Interpretation and pitfalls.** The signed conversion maps -1 to floating -1.0; an unsigned conversion maps the same pattern to 4294967295. Conversion is different from reinterpreting the bits of an f32 as an i32.

**Practice and self-check.** Convert a negative integer via signed and unsigned instructions. Try wrapping i64 value 4294967297n and expect 1. Define handling for floating inputs outside the target integer range.



## 19. Compiling high-level languages

Many Wasm applications originate in C, C++, Rust or other languages. A toolchain selects a target, emits object code, links runtime helpers, and determines host integration. Emscripten provides a browser-oriented environment and JavaScript glue for many C and C++ programs. WASI-oriented toolchains instead target specific standardized host interfaces. A bare core module may not have a standard allocator, main function or libc. Preserve the exact build configuration and distinguish debugging from optimized output.


**Syntax and example**

```bash
# Emscripten: add.c defines int add(int a,int b)
emcc add.c -O2 --no-entry -sEXPORTED_FUNCTIONS='["_add"]' -sMODULARIZE=1 -o add.js
```

**Interpretation and pitfalls.** The generated JavaScript wrapper and Wasm file work together and are not necessarily interchangeable with a bare module built by another compiler. Emscripten export naming and configuration should be checked against the selected toolchain. Source-language undefined behavior can still cause incorrect compiled code.

**Practice and self-check.** Write a two-argument C addition function; load the generated modularized runtime per its documentation. Compare output for 20 and 22 with the WAT implementation.



## 20. WASI and standalone runtimes

WASI defines host interface families for Wasm programs outside or alongside web embeddings. A WASI program can access resources such as clocks, streams or preopened directories when its runtime grants them. The precise imports, component conventions and supported interface version vary by target and runtime. WASI is not identical to Linux system calls, POSIX or browser JavaScript. Avoid assuming an application can open arbitrary host files by default. Use explicit permissions and predictable working directories.


**Syntax and example**

```bash
# Example for a WASI-compatible command module
wasmtime run application.wasm
```

**Interpretation and pitfalls.** This command presumes a compatible Wasmtime installation and suitable module; tool options and interface versions depend on the environment. A module built for Emscripten browser glue may not run as a WASI command. Distinguish core modules, components and host adapters.

**Practice and self-check.** Build a small standard-output program using a WASI-targeted toolchain. Run without directory permissions first. If it needs a fixture file, grant only the separate test directory according to runtime documentation.



## 21. Traps and debugging

A trap aborts the current Wasm execution for conditions such as unreachable, integer division by zero or out-of-bounds memory access. JavaScript embeddings commonly report WebAssembly.RuntimeError. CompileError and LinkError identify other stages; imported host code can throw its own exceptions. A trap does not necessarily reset all prior mutable state or reverse externally visible side effects. Record the inputs and inspect exported state before deciding whether an instance can safely be reused.


**Syntax and example**

```wat
(func (export "divide") (param i32 i32) (result i32)
  local.get 0 local.get 1 i32.div_s)
```

**Interpretation and pitfalls.** divide(10,2) returns 5; divide(10,0) traps. A robust interface can reject invalid input at the boundary or return an explicitly modeled error. Source maps or DWARF may help map compiled code to source, depending on toolchain and debugger.

**Practice and self-check.** Catch the exception around divide(10,0) in the host. Check valid calls separately. Avoid a catch-all that silently presents every error as a successful zero result.



## 22. Performance and portability

Wasm can provide efficient typed numeric computation and predictable compilation, but it is not automatically faster than optimized JavaScript. Costs include startup compilation, boundary calls, copying arrays, memory allocation and data conversion. Group work into substantial batches rather than crossing the host boundary for every pixel or element. Optional SIMD, threads and other instructions require feature compatibility and sometimes security-related host configuration. Benchmark full workloads with warmup, representative input and correctness checks.


**Syntax and example**

```javascript
const start = performance.now();
const result = instance.exports.sum(10000);
const elapsed = performance.now() - start;
console.log({result, elapsed});
```

**Interpretation and pitfalls.** A single timing is noisy and may include startup effects. Keep validation separate from performance measurement, use multiple repetitions and compare against an equivalent baseline. Shared-memory concurrency requires atomic operations and a sound protocol, not just shared views.

**Practice and self-check.** Compare repeated tiny calls with a batched implementation. Record total elapsed time, input size and memory-copy costs separately. Confirm both outputs match before interpreting any speedup.



## 23. Security and interface design

Wasm validation, typed control flow and linear-memory bounds offer isolation within a correctly implemented runtime, but they are not an automatic guarantee of application security. Untrusted modules can consume CPU or memory, send invalid requests through imports, or exploit bugs in the runtime or host interface. Source languages can contain memory-safety bugs within the module's accessible linear memory. Restrict imports, resource limits and data sizes. Treat module binaries and decoded data as untrusted inputs.


**Syntax and example**

```javascript
function checkedRange(ptr, len, memory) {
  if (!Number.isInteger(ptr) || !Number.isInteger(len) || ptr < 0 || len < 0 || ptr > memory.buffer.byteLength || len > memory.buffer.byteLength - ptr) throw new RangeError("Invalid range");
  return new Uint8Array(memory.buffer, ptr, len);
}
```

**Interpretation and pitfalls.** Subtraction-based checking avoids relying on addition overflowing a fixed-width representation. Normalize unsigned i32 pointer representations when appropriate, and enforce application allocation bounds as well as raw memory bounds. Check ownership and lifetime of returned views.

**Practice and self-check.** Attempt negative offsets, oversized lengths and a zero-length range at the memory end. Define an explicit policy for maximum allowed payload sizes even if linear memory is much larger.



## Further reading

- WebAssembly Core Specification and JavaScript API specification (webassembly.org).
- MDN WebAssembly guides and API reference.
- WABT and Emscripten documentation; WASI documentation for the selected runtime.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
