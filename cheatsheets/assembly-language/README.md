# Assembly Language · CLI and examples

## Assembly Language commands

Open the examples folder from Starter ZIP in Bash. Linux x86-64, GNU assembler in AT&T syntax and GCC. Each function returns a small status via main. The wrapper prints that status. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://sourceware.org/binutils/docs/as/) · 30 commands

### Run the examples

**Change** · Return an integer through EAX. 12.

```bash
gcc add.s -o demo && (./demo; echo $?)
```

**Change** · Select the larger signed value. 9.

```bash
gcc max.s -o demo && (./demo; echo $?)
```

**Change** · Sum a countdown. 15.

```bash
gcc series.s -o demo && (./demo; echo $?)
```

### Tools and runtime

**Check** · Confirm x86_64 before using this register set and calling convention.

```bash
uname -m
```

**Check** · Check the GNU assembler target architecture.

```bash
as --version
```

**Check** · Identify the installed linker release.

```bash
ld --version
```

**Check** · Verify that the compiler driver targets the same ABI.

```bash
gcc -dumpmachine
```

**Change** · Assemble a relocatable object without C runtime startup code.

```bash
as --64 add.s -o add.o
```

**Change** · Link main through the C runtime so ret returns to a valid caller.

```bash
gcc add.o -o add-demo
```

**Check** · Print the return status immediately before another command overwrites it.

```bash
./add-demo; echo $?
```

**Check** · Check executable format and bitness.

```bash
file add-demo
```

**Check** · Inspect the object header and confirm its machine type.

```bash
readelf -h add.o
```

### Inspect local builds

**Check** · Compare executable sections with the non-executable stack marker.

```bash
readelf -S add.o
```

**Check** · Verify that main has global binding for linking.

```bash
readelf -s add.o
```

**Check** · List symbols defined by this object only.

```bash
nm --defined-only add.o
```

**Check** · Compare the emitted instructions with your source.

```bash
objdump -d add.o
```

**Check** · See the same instruction bytes using Intel operand order.

```bash
objdump -d -M intel add.o
```

**Check** · Measure section sizes without counting the entire ELF container.

```bash
size add.o
```

**Change** · Add source line information for stepping through the comparison.

```bash
gcc -g max.s -o max-debug
```

**Change** · Print a listing with offsets beside the countdown instructions.

```bash
as --64 -al series.s -o series.o
```

**Check** · Inspect relocation entries and see whether the local branch needs external resolution.

```bash
readelf -r series.o
```

### Check individual files

**Change** · Return an integer through EAX. Check assembly syntax by producing a separate relocatable object without linking.

```bash
gcc -c add.s -o add-check.o
```

**Change** · Select the larger signed value. Check assembly syntax by producing a separate relocatable object without linking.

```bash
gcc -c max.s -o max-check.o
```

**Change** · Sum a countdown. Check assembly syntax by producing a separate relocatable object without linking.

```bash
gcc -c series.s -o series-check.o
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh add.s max.s series.s
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba add.s | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file max.s
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' series.s
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l add.s max.s series.s
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/add.s add.s
```

## Working examples

Open the examples folder from Starter ZIP in Bash. Linux x86-64, GNU assembler in AT&T syntax and GCC. Each function returns a small status via main. The wrapper prints that status. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Return an integer through EAX

The System V ABI returns an int in EAX. Immediate operands use a dollar prefix. The shell sees only the low eight bits of the exit status, so keep these demonstration values small.

Save as `add.s`

```x86asm
.text
.globl main
main:
    movl $7, %eax
    addl $5, %eax
    ret
.section .note.GNU-stack,"",@progbits
```

**Run**

```bash
gcc add.s -o demo && (./demo; echo $?)
```

> **Expected result** · 12

### 2. Select the larger signed value

Compare the candidate in ECX against the current value in EAX. A signed conditional move replaces the result only when the current value is smaller. Swap the constants to exercise the other case.

Save as `max.s`

```x86asm
.text
.globl main
main:
    movl $4, %eax
    movl $9, %ecx
    cmpl %ecx, %eax
    cmovl %ecx, %eax
    ret
.section .note.GNU-stack,"",@progbits
```

**Run**

```bash
gcc max.s -o demo && (./demo; echo $?)
```

> **Expected result** · 9

### 3. Sum a countdown

XOR clears the accumulator. Each pass adds the current counter and DEC sets the zero flag. The backward branch stops as soon as the positive starting count reaches zero.

Save as `series.s`

```x86asm
.text
.globl main
main:
    xorl %eax, %eax
    movl $5, %ecx
.Lagain:
    addl %ecx, %eax
    decl %ecx
    jne .Lagain
    ret
.section .note.GNU-stack,"",@progbits
```

**Run**

```bash
gcc series.s -o demo && (./demo; echo $?)
```

> **Expected result** · 15

---

# Assembly Language — Complete Cheat Sheet

> A detailed practical reference for computer science, systems programming, computer architecture, embedded development, debugging, compiler output, and performance engineering.
>
> **Primary environment:** x86-64, Intel syntax, NASM, Linux (System V ABI). Other environments are identified explicitly. Assembly is architecture-specific: instructions, registers, calling conventions, assembler directives, and operating-system interfaces are not universally interchangeable.

## Table of contents

1. [Fundamentals](#1-fundamentals)
2. [Number systems and data representation](#2-number-systems-and-data-representation)
3. [Registers](#3-x86-64-registers)
4. [Memory and addressing modes](#4-memory-and-addressing-modes)
5. [Program structure and assembler directives](#5-program-structure-and-assembler-directives)
6. [Data movement and conversions](#6-data-movement-and-conversions)
7. [Arithmetic instructions](#7-arithmetic-instructions)
8. [Bitwise operations and shifts](#8-bitwise-operations-and-shifts)
9. [Flags and comparisons](#9-flags-and-comparisons)
10. [Branches and loops](#10-branches-and-loops)
11. [Stack and functions](#11-stack-and-functions)
12. [Calling conventions and C interoperability](#12-calling-conventions-and-c-interoperability)
13. [Arrays, strings, and structures](#13-arrays-strings-and-structures)
14. [Linux system calls](#14-linux-system-calls)
15. [Floating point and SIMD](#15-floating-point-and-simd)
16. [Files, object formats, linking, and relocation](#16-files-object-formats-linking-and-relocation)
17. [Debugging and disassembly](#17-debugging-and-disassembly)
18. [Performance and concurrency](#18-performance-and-concurrency)
19. [ARM64 assembly](#19-arm64-assembly)
20. [RISC-V assembly](#20-risc-v-assembly)
21. [8086 and AT&T syntax](#21-8086-and-att-syntax)
22. [Common mistakes and troubleshooting](#22-common-mistakes-and-troubleshooting)
23. [Complete programs and exercises](#23-complete-programs-and-exercises)
24. [Quick-reference tables and glossary](#24-quick-reference-tables-and-glossary)

---

## 1. Fundamentals

Assembly language is a low-level, human-readable representation of instructions executed by a processor. Unlike a high-level programming language, it exposes details such as register allocation, memory addresses, operand sizes, arithmetic flags, and control transfers. A CPU executes encoded machine instructions, not assembly text. An assembler converts mnemonics, labels, and expressions into binary instructions and data, usually producing an object file that a linker combines with other objects into an executable or library.

The instruction set architecture (ISA) defines what machine instructions mean. The microarchitecture is the hardware implementation of that ISA: different processors can execute the same machine code while having different pipelines, caches, throughput, and timing.

| Term | Meaning |
|---|---|
| Mnemonic | Human-readable instruction name, such as `mov` or `add` |
| Operand | Register, immediate constant, or memory location used by an instruction |
| Opcode | Encoded instruction operation |
| Register | Small CPU storage location accessed directly by instructions |
| Immediate | Constant encoded in an instruction |
| Label | Symbolic name for an address or position |
| Directive | Assembler command, not necessarily a CPU instruction |
| ISA | Contract between machine code and processor |
| ABI | Binary interface rules for calls, data layout, and operating-system interaction |

In Intel syntax, a typical two-operand instruction puts the destination first:

```asm
mov eax, 10       ; EAX = 10
add eax, 5        ; EAX = 15
sub eax, 3        ; EAX = 12
```

The semicolon begins a comment in NASM. Registers are written without prefixes. Brackets normally indicate memory access. The destination of an arithmetic instruction is also an input for most ordinary x86 arithmetic.

### Translation pipeline

```text
Source (.asm) --> Assembler --> Object (.o)
                                  |
Other objects and libraries ------+
                                  v
                                Linker --> Executable
                                              |
                                            Loader
                                              |
                                             CPU
```

High-level code usually gives the compiler freedom to select registers and instructions. In handwritten assembly, you take responsibility for those choices. Assembly can be useful when interacting with hardware, implementing calling conventions, studying compiler output, working on boot or kernel code, or optimizing measured hot paths. It is not automatically faster than compiler-generated code, and it generally costs more to maintain.

### CISC versus RISC

x86 is traditionally described as a complex instruction set (CISC), with variable-length encodings and many instructions that support memory operands. ARM64 and RISC-V are often described as reduced instruction set (RISC) architectures. They typically use separate load/store instructions and register-to-register arithmetic. These categories describe architectural design tendencies, not an absolute measure of speed or efficiency.

## 2. Number systems and data representation

Processors manipulate bit patterns. How you interpret a bit pattern depends on its size and whether it represents an unsigned integer, signed integer, floating-point number, pointer, or other object.

| Name | Bits | Bytes | Unsigned range | Signed two's-complement range |
|---|---:|---:|---|---|
| Byte | 8 | 1 | 0 to 255 | -128 to 127 |
| Word | 16 | 2 | 0 to 65,535 | -32,768 to 32,767 |
| Doubleword (dword) | 32 | 4 | 0 to 4,294,967,295 | -2^31 to 2^31-1 |
| Quadword (qword) | 64 | 8 | 0 to 2^64-1 | -2^63 to 2^63-1 |

Here, word means 16 bits in x86 terminology; other architectures may use different conventions.

```text
Decimal   Binary       Hexadecimal
0         00000000     0x00
1         00000001     0x01
15        00001111     0x0F
16        00010000     0x10
127       01111111     0x7F
128       10000000     0x80
255       11111111     0xFF
```

Each hexadecimal digit represents four binary bits. In NASM, examples of integer literals include `42`, `0x2A`, `2Ah`, and `0b101010`. Hexadecimal is convenient for representing addresses and masks, because each byte corresponds to two hexadecimal digits.

### Two's complement

Signed integers are usually represented in two's complement. To calculate an N-bit negative representation, invert every bit of the positive value and add one, discarding any carry beyond N bits.

```text
+5          00000101
invert      11111010
add 1       11111011 = -5 (signed 8-bit)
```

The same pattern can have different interpretations: `0xFF` means 255 unsigned or -1 signed as an eight-bit value. Most ordinary addition and subtraction instructions manipulate the patterns identically. Signedness matters when interpreting overflow, extending values, dividing, or choosing comparison conditions.

### Endianness

x86 is little-endian: the least significant byte of a multi-byte value occupies the lowest address.

```text
Value: 0x12345678

Address      Little endian     Big endian
0x1000       78                12
0x1001       56                34
0x1002       34                56
0x1003       12                78
```

Endianness concerns byte order in memory, not a reversal of individual bits. When reading a binary file or network protocol, confirm its specified byte order before interpreting fields. On x86, `bswap eax` converts the byte order of a 32-bit register value; `bswap rax` does the same for 64 bits.

Integer operations have a fixed width. A 32-bit addition that mathematically produces 2^32 wraps to zero in the destination; the carry flag reports the unsigned carry. Signed overflow is a different condition and is reported by the overflow flag. Do not assume that an arithmetic instruction raises an exception merely because its result wraps.

## 3. x86-64 registers

### General-purpose registers

| 64-bit | 32-bit | 16-bit | Low 8-bit | Typical role |
|---|---|---|---|---|
| RAX | EAX | AX | AL | Accumulator, return value |
| RBX | EBX | BX | BL | General data, callee-saved |
| RCX | ECX | CX | CL | Counter, shift count, fourth System V integer argument |
| RDX | EDX | DX | DL | High dividend/product, third argument |
| RSI | ESI | SI | SIL | Source pointer, second argument |
| RDI | EDI | DI | DIL | Destination pointer, first argument |
| RBP | EBP | BP | BPL | Optional frame pointer, callee-saved |
| RSP | ESP | SP | SPL | Stack pointer |
| R8 | R8D | R8W | R8B | Fifth argument |
| R9 | R9D | R9W | R9B | Sixth argument |
| R10 | R10D | R10W | R10B | Temporary; Linux syscall fourth argument |
| R11 | R11D | R11W | R11B | Temporary |
| R12 | R12D | R12W | R12B | Callee-saved |
| R13 | R13D | R13W | R13B | Callee-saved |
| R14 | R14D | R14W | R14B | Callee-saved |
| R15 | R15D | R15W | R15B | Callee-saved |

The first four legacy registers additionally support AH, BH, CH, and DH (bits 8 through 15). These high-byte registers cannot be encoded in instructions requiring a REX prefix, so avoid mixing them with newer register forms.

**Register-width rule:** writing a 32-bit general-purpose register in 64-bit mode clears its upper 32 bits. Writing an 8-bit or 16-bit subregister preserves the other bits.

```asm
mov rax, 0x1122334455667788
mov al, 0xAA        ; RAX = 0x11223344556677AA
mov ax, 0x1234      ; RAX = 0x1122334455661234
mov eax, 0x89ABCDEF ; RAX = 0x0000000089ABCDEF
```

Other registers include RIP, the instruction pointer, and RFLAGS, which contains condition flags and control flags. RIP-relative addressing provides convenient position-independent references. Segment registers include CS, SS, DS, ES, FS, and GS; in ordinary 64-bit flat-address programs, FS and GS remain particularly relevant to thread-local or platform-specific data.

### Vector and control registers

XMM registers hold 128-bit vector values, YMM registers hold 256-bit values using AVX, and ZMM registers hold 512-bit values with AVX-512 on supported implementations. The wider vector names overlap their corresponding narrower registers. MXCSR controls and reports certain SSE floating-point conditions. Control registers such as CR0 and CR3 relate to processor operation and virtual memory; access to them is privileged and not part of normal application programming.

## 4. Memory and addressing modes

An address identifies a location in a process's virtual address space. The processor and operating system translate virtual addresses into physical storage through paging. A pointer is a value representing an address, while dereferencing that pointer reads or writes the object at the address.

```asm
mov rax, rbx          ; register value
mov rax, 123          ; immediate value
mov rax, [rbx]        ; load 8 bytes from memory
mov [rbx], rax        ; store 8 bytes
mov byte [rbx], 7     ; explicit size required here
lea rax, [rbx+16]     ; calculate address; no memory read
```

An ordinary x86 effective address can combine a base, an index, a scale (1, 2, 4, or 8), and a displacement.

```text
effective address = base + index * scale + displacement
```

| Form | Example | Meaning |
|---|---|---|
| Register indirect | `[rax]` | Address in RAX |
| Base + offset | `[rbp-8]` | Local stack slot |
| Base + index | `[rdi+rcx]` | Byte buffer element |
| Scaled index | `[rdi+rcx*4]` | 32-bit array element |
| Indexed with displacement | `[rdi+rcx*8+16]` | Element after a header |
| RIP-relative | `[rel message]` | Symbol located relative to instruction pointer |

RSP cannot be used as a normal scaled index. RIP-relative addressing cannot simultaneously include a normal index register, so obtain a base pointer first for indexed global arrays. Most ordinary integer instructions permit at most one explicit memory operand; a memory-to-memory move must generally use a register as an intermediate or an appropriate string instruction.

### Address versus value

```asm
section .data
value dq 42

section .text
lea rax, [rel value]  ; address of value
mov rbx, [rel value]  ; contents = 42
```

LEA computes an effective address without accessing that memory. It is also useful for arithmetic such as `lea eax, [rdi+rdi*4]` to compute five times the low 32 bits of RDI. Unlike ADD, LEA does not update arithmetic flags.

Always ensure that a pointer refers to valid accessible storage and that sufficient bytes exist for the access. x86 often permits unaligned ordinary loads, but some instructions require alignment, and a load crossing into an unmapped page can fault. Correct alignment also matters to ABIs, atomic operations, and performance.

## 5. Program structure and assembler directives

NASM source can declare initialized data, uninitialized storage, executable text, and symbols.

```asm
bits 64
default rel

section .rodata
    message db "Assembly", 10
    message_len equ $ - message

section .data
    counter dq 0
    numbers dd 10, 20, 30

section .bss
    buffer resb 256
    result resq 1

section .text
    global _start

_start:
    mov eax, 60       ; Linux x86-64 exit syscall
    xor edi, edi      ; exit status 0
    syscall
```

| Directive | Purpose |
|---|---|
| `db`, `dw`, `dd`, `dq` | Define 1-, 2-, 4-, 8-byte initialized elements |
| `resb`, `resw`, `resd`, `resq` | Reserve elements of corresponding sizes |
| `equ` | Define an assembly-time constant |
| `times n` | Repeat following data or instruction n times |
| `align n` | Align the current position |
| `section` | Select object section |
| `global` | Export a symbol |
| `extern` | Declare an external symbol |
| `%define` | Preprocessor substitution |
| `%macro` / `%endmacro` | Define a parameterized macro |
| `%include` | Include another source file |
| `$` | Current assembly position |
| `$$` | Start of current section |

A label stores no data by itself: it names the address of the following item. `equ` differs from allocating a variable. The expression `message_len equ $ - message` computes the number of bytes between the label and the current position at assembly time.

The .text section usually becomes executable, .rodata read-only, .data initialized writable storage, and .bss zero-initialized writable storage in a normally loaded ELF executable. The file does not need to contain all the zero bytes for .bss. Directives and section permissions depend on the assembler, object format, linker, and loader.

Example macro:

```asm
%macro ZERO 1
    xor %1, %1
%endmacro

ZERO eax
ZERO edx
```

Macros expand during assembly, unlike functions that transfer control at runtime. Excessive macro expansion may increase code size. NASM local labels beginning with a dot are associated with the preceding nonlocal label, allowing several functions to have their own `.loop` or `.done`.

## 6. Data movement and conversions

| Instruction | Example | Purpose |
|---|---|---|
| MOV | `mov rax, rbx` | Copy bits |
| MOVZX | `movzx eax, byte [rdi]` | Zero-extend |
| MOVSX | `movsx eax, byte [rdi]` | Sign-extend |
| MOVSXD | `movsxd rax, eax` | Sign-extend 32 to 64 bits |
| LEA | `lea rax, [rdi+8]` | Compute effective address |
| XCHG | `xchg eax, ebx` | Exchange values |
| CMOVcc | `cmove eax, ebx` | Conditionally copy |
| SETcc | `sete al` | Write byte 0 or 1 |
| BSWAP | `bswap eax` | Reverse byte order |
| CBW/CWDE/CDQE | `cdqe` | Sign-extend accumulator |
| CWD/CDQ/CQO | `cqo` | Extend accumulator into double-width register pair |

MOV does not change the arithmetic flags. SETcc writes only a byte; clearing or extending that byte is important when returning a full-width result.

```asm
; Return 1 if signed int a is less than b, otherwise 0.
; EDI = a, ESI = b
xor eax, eax
cmp edi, esi
setl al
ret
```

Unsigned and signed byte loads differ: for a memory byte containing 0xFF, `movzx eax, byte [rdi]` produces 255, while `movsx eax, byte [rdi]` produces the 32-bit representation of -1. Use `movsx rax, byte [rdi]` if you require the full 64-bit signed result. An instruction such as `movsx eax, byte [rdi]` still clears the upper 32 bits of RAX due to the architectural register-width rule.

A register or memory operand is usually sized by the other operand. When the assembler cannot infer a memory size, specify byte, word, dword, or qword. Not every instruction supports every combination of sizes.

## 7. Arithmetic instructions

| Instruction | Example | Operation |
|---|---|---|
| ADD | `add rax, rbx` | RAX = RAX + RBX |
| ADC | `adc rax, rbx` | Add including carry flag |
| SUB | `sub rax, rbx` | RAX = RAX - RBX |
| SBB | `sbb rax, rbx` | Subtract including borrow |
| INC | `inc rax` | Add one; preserves CF |
| DEC | `dec rax` | Subtract one; preserves CF |
| NEG | `neg rax` | Two's-complement negation |
| MUL | `mul rbx` | Unsigned full-width multiply |
| IMUL | `imul rax, rbx` | Signed multiply, low result |
| DIV | `div rbx` | Unsigned integer division |
| IDIV | `idiv rbx` | Signed integer division |
| CMP | `cmp rax, rbx` | Set flags like subtraction |

For the one-operand 64-bit form of MUL, the inputs are RAX and the explicit operand; the 128-bit product is returned in RDX:RAX. One-operand IMUL uses signed multiplication with the same paired output. Two- and three-operand IMUL forms produce a truncated result of the selected width and can report signed overflow.

```asm
mov eax, 6
imul eax, eax, 7       ; EAX = 42
```

### Unsigned division

```asm
mov eax, 100
xor edx, edx           ; dividend = EDX:EAX
mov ecx, 7
div ecx                ; EAX = 14, EDX = 2
```

For 64-bit DIV, the dividend is RDX:RAX, the quotient goes to RAX, and the remainder to RDX. Zero the high half for an ordinary single-width unsigned dividend. For signed division use sign extension rather than clearing it:

```asm
mov rax, -100
cqo                    ; RDX:RAX = sign-extended -100
mov rcx, 7
idiv rcx               ; RAX = -14, RDX = -2
```

IDIV truncates the quotient toward zero, and the remainder has the dividend's sign when nonzero. Division by zero and a quotient that does not fit cause a divide exception. For example, dividing the most-negative signed integer by -1 cannot fit in the original signed width.

### Multiword addition

Add two unsigned 128-bit numbers where the low parts are in RAX and RBX and high parts are in RDX and RCX:

```asm
add rax, rbx
adc rdx, rcx
; RDX:RAX contains the result modulo 2^128.
; CF indicates carry beyond 128 bits.
```

Do not insert an instruction that overwrites CF between ADD and ADC. SBB extends subtraction similarly. Integer overflow handling should match the intended numeric domain: modular wraparound, signed bounds checking, saturating arithmetic, or a wider representation.

## 8. Bitwise operations and shifts

| Instruction | Meaning |
|---|---|
| AND | Bit is 1 only if both input bits are 1 |
| OR | Bit is 1 if either input bit is 1 |
| XOR | Bit is 1 if exactly one input bit is 1 |
| NOT | Invert all bits; arithmetic flags unchanged |
| TEST | AND for flags only |
| SHL/SAL | Left shift, zero fill |
| SHR | Logical right shift, zero fill |
| SAR | Arithmetic right shift, replicates sign bit |
| ROL/ROR | Rotate left/right within operand |
| RCL/RCR | Rotate through carry |
| BT/BTS/BTR/BTC | Test/set/reset/complement selected bit |
| BSF/BSR | Scan set bits |
| POPCNT | Count set bits, on supported CPUs |

```asm
or eax, 1           ; set bit 0
and eax, 0xFFFFFFFE ; clear bit 0
xor eax, 1          ; toggle bit 0
test eax, 1         ; ZF = 1 when bit 0 is clear
shl eax, 3          ; multiply by 8 modulo 2^32
shr eax, 2          ; unsigned division by 4
```

SAR and SHR are different for negative signed operands. SAR rounds negative quotients toward negative infinity when interpreted as division by a power of two, while IDIV rounds toward zero.

Variable legacy shift counts are supplied in CL, not an arbitrary general-purpose register. x86 masks ordinary 32-bit shift counts to five bits, and 64-bit shift counts to six bits. Do not directly translate a language's out-of-range shift semantics into an assumption that hardware behaves identically.

### Bit-field extraction

```asm
; Extract bits 8 through 15 of a 32-bit value.
mov eax, edi
shr eax, 8
and eax, 0xFF
```

Masks are especially useful with packed data, device-control registers, permissions, and binary formats. Check whether the target uses memory-mapped I/O before treating it like ordinary cached RAM: device accesses may have different ordering, width, and volatility requirements.

For BSF and BSR, check ZF when the input is zero; their destination is undefined in that case. Instructions such as TZCNT and LZCNT have different zero-input results and require the appropriate CPU support. Packed SIMD comparisons may generate masks rather than scalar flags.

## 9. Flags and comparisons

| Flag | Meaning |
|---|---|
| CF (carry) | Unsigned carry or borrow |
| ZF (zero) | Result is zero |
| SF (sign) | Most significant result bit |
| OF (overflow) | Signed arithmetic overflow |
| PF (parity) | Even parity of low byte |
| AF (auxiliary carry) | Carry/borrow across low nibble boundary |
| DF (direction) | Direction of string operations |
| IF (interrupt enable) | Maskable-interrupt control, subject to privilege |

CMP changes flags as though it calculated its first operand minus its second operand, but discards the result. TEST calculates a bitwise AND for flags, also discarding the result. Jcc, CMOVcc, and SETcc consume conditions encoded by flags.

| Condition suffix | Meaning | Flag test |
|---|---|---|
| E / Z | Equal / zero | ZF = 1 |
| NE / NZ | Not equal / nonzero | ZF = 0 |
| A | Unsigned above | CF = 0 and ZF = 0 |
| AE / NB | Unsigned above or equal | CF = 0 |
| B / C | Unsigned below / carry | CF = 1 |
| BE | Unsigned below or equal | CF = 1 or ZF = 1 |
| G | Signed greater | ZF = 0 and SF = OF |
| GE | Signed greater or equal | SF = OF |
| L | Signed less | SF != OF |
| LE | Signed less or equal | ZF = 1 or SF != OF |
| O / NO | Overflow / no overflow | OF = 1 / 0 |
| S / NS | Negative / nonnegative result | SF = 1 / 0 |
| P / NP | Parity / no parity | PF = 1 / 0 |

Example: comparing the 32-bit pattern 0xFFFFFFFF with 1 gives an unsigned greater-than result but a signed less-than result. Choose JA or JG based on the source data type, not the apparent spelling of the instruction.

```asm
cmp edi, esi
jl .signed_less
; signed a >= b
.signed_less:
```

Flags are shared state. An intervening ADD, XOR, or other flag-writing instruction can destroy the result expected by a later conditional branch. MOV and LEA do not overwrite arithmetic flags. INC and DEC preserve CF but change several other flags, which means that they do not behave exactly like ADD and SUB for flag-dependent sequences.

## 10. Branches and loops

JMP transfers execution unconditionally. Conditional branches transfer execution only when their condition is true. A label is resolved to an address or relative offset during assembly and linking.

```asm
; int max_signed(int a, int b)
mov eax, edi
cmp edi, esi
jge .done
mov eax, esi
.done:
ret
```

A conditional move can express the same selection without a branch:

```asm
mov eax, edi
cmp edi, esi
cmovl eax, esi
ret
```

A conditional move is not always faster. A predictable branch may be more efficient than extending a dependency chain, and a memory-source CMOV may still access memory regardless of the condition. Prefer valid operands, clear semantics, and profiling.

### While loop

```asm
; Return sum of unsigned integers 1 through n modulo 2^64.
; RDI = n
xor eax, eax
test rdi, rdi
jz .done
.loop:
    add rax, rdi
    dec rdi
    jnz .loop
.done:
ret
```

### Array loop

```asm
; uint64_t sum_u32(const uint32_t *a, size_t n)
; RDI = array, RSI = element count
xor eax, eax
xor ecx, ecx
.loop:
    cmp rcx, rsi
    jae .done
    mov edx, [rdi+rcx*4]
    add rax, rdx
    inc rcx
    jmp .loop
.done:
ret
```

This is valid for a readable array containing at least n elements. A zero length returns zero without touching the array. In x86-64, LOOP decrements a count and branches when nonzero, but ordinary explicit decrement/branch patterns are often easier to compose and optimize on modern processors.

When implementing nested loops, assign separate registers to each loop variable or preserve them across inner operations. Consider how empty arrays, boundary cases, and unsigned wraparound affect termination.

## 11. Stack and functions

The x86 stack generally grows toward lower addresses. RSP points to the current top. PUSH decreases RSP and writes a value; POP reads a value and increases RSP. CALL pushes the return address and transfers control; RET pops a return address and transfers control back. A call does not automatically preserve arbitrary registers.

```text
Higher addresses
+------------------+
| Caller storage   |
+------------------+
| Return address   |  [RBP+8] in standard frame
+------------------+
| Saved RBP        |  [RBP]
+------------------+
| Local variables  |  [RBP-8], ...
+------------------+  <-- RSP after allocation
Lower addresses
```

### Conventional stack frame

```asm
my_function:
    push rbp
    mov rbp, rsp
    sub rsp, 16

    mov qword [rbp-8], 42
    mov rax, [rbp-8]

    leave
    ret
```

LEAVE is equivalent to setting RSP to RBP and popping RBP in a conventional frame. A frame pointer is optional when the code maintains suitable unwind information and uses RSP-relative offsets correctly. Leaf functions that do not need local stack space can simply compute and return.

The stack is not a general-purpose unlimited storage pool. Large stack allocations may overflow reserved stack storage, and some environments require stack probing. Do not return pointers to ordinary local stack data after the function has returned, because the lifetime of that data has ended.

## 12. Calling conventions and C interoperability

Calling conventions specify who places arguments into registers or stack locations, where return values appear, which registers must be restored, and how stack alignment is maintained.

| ABI | Integer/pointer argument registers | Integer return |
|---|---|---|
| System V AMD64 (Linux and many Unix-like x86-64 systems) | RDI, RSI, RDX, RCX, R8, R9 | RAX |
| Microsoft x64 (Windows) | RCX, RDX, R8, R9 | RAX |
| AArch64 AAPCS64 | X0-X7 | X0 |
| RISC-V integer psABI | A0-A7 | A0 |

These are ordinary scalar cases; aggregates, floating-point parameters, vector types, and variadic functions have additional rules.

Under System V AMD64, RBX, RBP, R12-R15, and RSP are callee-saved. RAX, RCX, RDX, RSI, RDI, R8-R11 and vector registers are generally caller-saved. The stack must be aligned to at least 16 bytes immediately before a normal CALL; at normal function entry, RSP modulo 16 is 8 because CALL pushed an eight-byte return address. Some stack-passed vector arguments require stronger alignment. User-space leaf functions may use the 128-byte red zone below RSP under this ABI; do not rely on it in kernel code or on Windows.

Windows x64 requires the caller to reserve 32 bytes of shadow space for the four register arguments even when the callee does not use them. Windows preserves additional general-purpose registers and the low 128 bits of XMM6-XMM15. Do not call a Windows function using Linux's System V register order.

### Call assembly from C

```asm
; add64.asm -- NASM, ELF64
global add64
section .text
add64:
    lea rax, [rdi+rsi]
    ret

section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
/* main.c */
#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

extern uint64_t add64(uint64_t a, uint64_t b);

int main(void) {
    printf("%" PRIu64 "\n", add64(20, 22));
    return 0;
}
```

```sh
nasm -f elf64 add64.asm -o add64.o
gcc main.c add64.o -o demo
./demo
# 42
```

C declarations must agree with the actual assembly interface. For a C function accepting an int, use the relevant low 32 bits rather than assuming that unspecified upper bits of the 64-bit argument register contain a sign extension. For floating-point scalar parameters under System V, XMM registers are normally involved. Variadic calls need AL to communicate the number (or ABI-permitted upper bound) of vector argument registers used.

An external call may clobber caller-saved registers. If a value is needed after the call, store it in a properly preserved register or stack slot. Do not confuse a callee-saved register with a register that the caller is prohibited from changing; it means the called routine must restore the initial value before returning if it changes it.

## 13. Arrays, strings, and structures

An array is a contiguous sequence of its element type. To address element i, multiply i by element size and add the base address. Bounds checks are not automatically supplied by assembly.

```asm
section .data
values dd 11, 22, 33, 44

section .text
lea rdi, [rel values]
mov ecx, 2
mov eax, [rdi+rcx*4] ; 33
```

A C string is a sequence of bytes ending in a zero byte. Not every byte array is a string, and binary buffers may contain embedded zero bytes. Prefer explicit lengths when dealing with arbitrary binary data.

```asm
; size_t strlen_simple(const char *s)
xor eax, eax
.loop:
    cmp byte [rdi+rax], 0
    je .done
    inc rax
    jmp .loop
.done:
ret
```

This implementation requires a valid NUL-terminated string. It is a teaching example and does not detect missing terminators.

### String instructions

| Instruction | Operation |
|---|---|
| MOVSB/MOVSW/MOVSD/MOVSQ | Copy element from RSI to RDI |
| STOSB/STOSW/STOSD/STOSQ | Store accumulator element to RDI |
| LODSB/LODSW/LODSD/LODSQ | Load element from RSI into accumulator |
| SCASB | Compare AL with byte at RDI |
| CMPSB | Compare bytes at RSI and RDI |
| REP | Repeat for RCX iterations (64-bit address size) |
| REPE/REPZ | Repeat comparison while equal and count nonzero |
| REPNE/REPNZ | Repeat comparison while unequal and count nonzero |
| CLD/STD | Clear/set direction flag |

For a nonoverlapping byte copy, System V arguments place destination, source, and length in RDI, RSI, and RDX respectively:

```asm
; void *copy_bytes(void *dst, const void *src, size_t n)
mov rax, rdi
mov rcx, rdx
cld
rep movsb
ret
```

This has memcpy-style nonoverlap requirements, not memmove semantics. A general memmove must handle overlapping regions in a safe direction. The direction flag must be clear when returning to conforming System V and Windows x64 callers.

### Structures and offsets

```c
struct Point {
    int x;
    int y;
};
```

```asm
%define POINT_X 0
%define POINT_Y 4

; int sum_point(const struct Point *p)
mov eax, [rdi+POINT_X]
add eax, [rdi+POINT_Y]
ret
```

Structure layouts can include implicit padding to satisfy alignment. The structure's total size may be greater than the sum of field sizes. For interoperable code, derive sizes and offsets from the actual target ABI or generate constants from C using sizeof and offsetof. Do not assume structures are packed simply because their members appear next to each other in source.

## 14. Linux system calls

A system call requests a service from the kernel. It is distinct from calling an ordinary library function: library functions follow the user-space calling convention, whereas a system call follows a kernel-specific interface.

For Linux x86-64, the SYSCALL instruction uses RAX for the syscall number and RDI, RSI, RDX, R10, R8, R9 for the six integer argument positions. The result appears in RAX. RCX and R11 are clobbered by SYSCALL. A kernel error is conventionally represented by a negative error number in the range -4095 through -1; libc wrappers typically return -1 and set errno instead.

| Linux x86-64 syscall | Number | Arguments |
|---|---:|---|
| read | 0 | fd, buffer, count |
| write | 1 | fd, buffer, count |
| close | 3 | fd |
| lseek | 8 | fd, offset, whence |
| mmap | 9 | addr, length, prot, flags, fd, offset |
| munmap | 11 | addr, length |
| getpid | 39 | none |
| exit | 60 | status |
| exit_group | 231 | status |
| openat | 257 | dirfd, pathname, flags, mode |

These values are specifically for the Linux x86-64 syscall ABI, not 32-bit Linux, Windows, macOS, ARM64, or RISC-V.

### Hello World without libc

Save as hello.asm.

```asm
bits 64
default rel
global _start

section .rodata
    message db "Hello, assembly!", 10
    length equ $ - message

section .text
_start:
    mov eax, 1
    mov edi, 1
    lea rsi, [rel message]
    mov edx, length
    syscall

    mov eax, 60
    xor edi, edi
    syscall

section .note.GNU-stack noalloc noexec nowrite progbits
```

Build on a Linux x86-64 system with NASM and GNU binutils installed:

```sh
nasm -f elf64 hello.asm -o hello.o
ld -o hello hello.o
./hello
```

Expected output: Hello, assembly!

File descriptors are small nonnegative integer handles supplied by the kernel. An ordinary process generally starts with descriptor 0 for standard input, 1 for standard output, and 2 for standard error. The shell may redirect these descriptors to a file, pipe, or another destination.

The simple Hello World intentionally omits production-level error and short-write handling. A robust write loop must check the returned byte count, advance the pointer by the number written, subtract that amount from the remaining length, and handle interruptions and errors. Similarly, read can return fewer bytes than requested, zero at EOF, or a negative error. A raw read does not automatically append a NUL terminator.

### Read and echo a chunk

```asm
bits 64
default rel
global _start

section .bss
    buf resb 256

section .text
_start:
.retry_read:
    xor eax, eax
    xor edi, edi
    lea rsi, [rel buf]
    mov edx, 256
    syscall

    cmp rax, -4          ; -EINTR
    je .retry_read
    test rax, rax
    js .error
    jz .success

    lea rsi, [rel buf]
    mov rdx, rax         ; remaining bytes
.write_loop:
    mov eax, 1
    mov edi, 1
    syscall
    cmp rax, -4
    je .write_loop
    test rax, rax
    jle .error
    add rsi, rax
    sub rdx, rax
    jnz .write_loop

.success:
    xor edi, edi
    jmp .exit
.error:
    mov edi, 1
.exit:
    mov eax, 60
    syscall

section .note.GNU-stack noalloc noexec nowrite progbits
```

The example echoes one input chunk of at most 256 bytes, handling interrupted reads/writes and partial writes. It is not an unlimited stream copier. On a real application, decide how to report errors, how to handle nonblocking descriptors, and whether a stream should be read until EOF.

## 15. Floating point and SIMD

Floating-point values encode a sign, exponent, and significand. Common IEEE 754 formats include binary32 (single precision, 32 bits) and binary64 (double precision, 64 bits). These formats represent approximations of many real numbers; even simple decimal fractions may not have an exact binary representation.

The legacy x87 unit provides a stack of floating-point registers. Most modern x86-64 application ABIs use SSE-family registers for ordinary scalar floating-point arguments and returns. SSE2 is part of the normal x86-64 baseline; optional features such as AVX2 and AVX-512 require hardware and operating-system support.

| Scalar single | Scalar double | Meaning |
|---|---|---|
| MOVSS | MOVSD | Move scalar float/double |
| ADDSS | ADDSD | Add |
| SUBSS | SUBSD | Subtract |
| MULSS | MULSD | Multiply |
| DIVSS | DIVSD | Divide |
| SQRTSS | SQRTSD | Square root |
| UCOMISS | UCOMISD | Compare (unordered-aware) |
| CVTSI2SS | CVTSI2SD | Signed integer to float/double |
| CVTTSS2SI | CVTTSD2SI | Float/double to signed integer, truncating |

Floating-point MOVSD is distinct from the integer string instruction written with the same mnemonic. The operand form distinguishes them.

### Scalar example

```asm
; double square_plus_one(double x)
; XMM0 = x, result in XMM0
section .rodata
one dq 1.0

section .text
square_plus_one:
    mulsd xmm0, xmm0
    addsd xmm0, [rel one]
    ret
```

NaN values are unordered. UCOMISD sets ZF, PF and CF for unordered comparisons, so ordinary equality checks without a preceding parity check can misclassify NaN as equality.

```asm
ucomisd xmm0, xmm1
jp .unordered
je .equal
jb .less
; otherwise greater
```

Repeated floating-point sums can produce different final results when the terms are reordered, because each intermediate operation can be rounded. Numeric algorithms need suitable error analysis, not merely fast instructions. MXCSR rounding modes and exception controls can also affect results.

### Packed SIMD

SIMD means single instruction, multiple data. Packed instructions apply the same operation to several independent lanes at once.

```text
128-bit XMM register as four float32 lanes:

         lane 3     lane 2     lane 1     lane 0
A       [    4   |     3   |     2   |     1   ]
B       [   40   |    30   |    20   |    10   ]
ADDPS   [   44   |    33   |    22   |    11   ]
```

```asm
; void add_four(float *out, const float *a, const float *b)
; Three buffers each contain at least four floats.
add_four:
    movups xmm0, [rsi]
    movups xmm1, [rdx]
    addps xmm0, xmm1
    movups [rdi], xmm0
    ret
```

MOVUPS permits unaligned vector memory operands. MOVAPS has alignment requirements. Both still require the complete accessed memory range to be valid. For general arrays, process full vector chunks and handle the remaining elements separately rather than reading past the array's end.

Useful packed instructions include PADDD (packed integer addition), PSUBD, PAND, PXOR, ADDPS, MULPS, and ADDPD. AVX uses V-prefixed instructions and often provides three explicit operands, for example `vaddps ymm0, ymm1, ymm2`. When using wider AVX instructions in callable functions, consider VZEROUPPER before returning or calling legacy SSE code on processors where the transition penalty matters.

For optional CPU features, use documented CPUID checks and, where needed, verify OS-managed extended register state with XGETBV. A processor advertising an AVX feature is not sufficient by itself if the operating system does not enable the necessary register state. Prefer a portable implementation and dispatch to optional optimized paths only when supported.

## 16. Files, object formats, linking, and relocation

| Format | Common platforms |
|---|---|
| ELF | Linux, many Unix-like systems, embedded systems |
| PE/COFF | Windows |
| Mach-O | macOS and other Apple platforms |
| Raw binary | Firmware, embedded data, selected boot environments |

An object file contains sections, machine code, data, symbol tables, and possibly relocation entries and debugging information. A linker resolves symbol references across object files and libraries and arranges the program's sections and segments. The operating system loads applicable segments into virtual memory and applies the required access permissions.

A static library commonly stores a collection of object files. A shared library is loaded and linked into a process using the platform's dynamic linking system. Under ELF, the Global Offset Table (GOT) helps with address references and the Procedure Linkage Table (PLT) commonly helps route external function calls.

Position-independent code avoids relying on a fixed absolute load address for normal internal references. Linux PIE executables can be loaded at randomized addresses. On x86-64, use RIP-relative addressing for appropriate local references:

```asm
default rel
lea rdi, [rel message]
mov eax, [rel number]
```

For external dynamically linked symbols, use the relocation forms required by the object format and linker. For example, NASM ELF64 can request a PLT call with `call puts wrt ..plt`. A direct absolute reference to a symbol can require a relocation unsuitable for PIE. Do not merely disable PIE to conceal an addressing bug.

### Build commands

```sh
# Assemble with DWARF debugging information
nasm -f elf64 -g -F dwarf example.asm -o example.o

# Link a program with its own _start
ld -o example example.o

# Or link an assembly function together with a C main
gcc -g main.c example.o -o example

# Inspect symbols, sections, relocations and machine instructions
nm example.o
readelf -h -S -s -r example.o
objdump -dr -Mintel example.o
file example
```

Use LD directly for independent programs that define a valid process entry point and perform their own startup. Use a compiler driver such as GCC when linking with C libraries or standard runtime startup. A function labeled main is not the same as the raw operating-system entry point _start. The latter has no ordinary caller return address and should not return with RET.

## 17. Debugging and disassembly

Debugging assembly involves observing instructions, registers, stack values, memory, flags, and the actual reason a program stopped. Work from reproducible input and compare each meaningful state with what the algorithm predicts.

### GDB command reference

| Command | Purpose |
|---|---|
| `gdb ./example` | Start debugger for executable |
| `set disassembly-flavor intel` | Display Intel syntax |
| `starti` | Stop at first executed instruction |
| `break _start` | Set a breakpoint at a symbol |
| `break *0xADDRESS` | Break at an actual instruction address |
| `run` | Launch the program |
| `continue` | Resume execution |
| `si` | Execute one machine instruction |
| `ni` | Step over a call at instruction level |
| `finish` | Run until selected frame returns |
| `info registers` | Inspect general registers and flags |
| `p/x $rax` | Print RAX in hexadecimal |
| `x/8gx $rsp` | Examine eight 8-byte stack values |
| `x/16xb $rdi` | Examine 16 individual bytes |
| `x/s $rsi` | Display a NUL-terminated string |
| `x/10i $rip` | Decode ten instructions |
| `disassemble /r` | Show instructions and encoding bytes |
| `display/i $pc` | Display current instruction at each stop |
| `bt` | Show backtrace when unwind information permits |
| `quit` | Exit GDB |

GDB uses a dollar sign when referring to registers in its expression language. These expressions are not NASM syntax. Debugger memory examinations can fail if the address is inaccessible. Unwinding handwritten assembly may be incomplete unless appropriate frame or unwind metadata is available.

### Debugging workflow

1. Reproduce the fault with the smallest input that still demonstrates the problem.
2. Inspect the stopped instruction and determine the width and address of each operand.
3. Check registers used to compute the effective address, including sign and zero extension.
4. Inspect stack alignment and the most recent call or return when the failure follows a function call.
5. Verify whether the comparison is signed or unsigned and whether any intervening operation destroyed flags.
6. For division, check divisor, dividend high half, and quotient range.
7. Identify the first instruction where actual state diverges from expected state.
8. Repair the root cause, rerun the original case, and test boundary cases.

Strace is useful for Linux programs that perform system calls; it reports syscall names, arguments, return results, and errors. It does not replace instruction-level debugging.

Compiler output is another learning resource:

```sh
gcc -S -masm=intel -O0 program.c -o unoptimized.s
gcc -S -masm=intel -O2 program.c -o optimized.s
objdump -d -Mintel executable
```

GCC's Intel-syntax output still uses GNU assembler directives, so it is not necessarily directly accepted by NASM. Compare both compiler outputs to see how optimizers change register allocation, branches, and memory accesses.

## 18. Performance and concurrency

### Performance concepts

Latency is the time until an operation's result becomes available. Throughput describes how many operations can be started or completed in a given interval. A dependency chain prevents an instruction from proceeding before a prior result is ready; independent work may overlap.

Modern CPUs can reorder execution internally while preserving required architectural behavior. They use branch prediction, caches, translation lookaside buffers, multiple execution resources, and speculative execution. Exact timing depends on processor model, operand dependencies, cache state, memory placement and surrounding code. Avoid universal claims such as every instruction taking one clock cycle.

| Technique | Potential benefit | Caveat |
|---|---|---|
| Keep reusable values in registers | Reduce repeated loads | Register pressure can create spills |
| Traverse contiguous arrays | Improve locality | Irregular data may need different algorithms |
| Reduce unpredictable branches | Improve prediction behavior | Branchless code can cost more work |
| Unroll loops | Reduce loop overhead | Can increase code size and pressure |
| Use SIMD | Process multiple elements | Handle tails, alignment and feature checks |
| Reduce unnecessary stores | Limit traffic | Maintain correct visible results |
| Choose a better algorithm | Often greatest benefit | Requires analysis of workloads |

A cache line commonly contains 64 bytes on modern x86 processors, but code should avoid assuming all architectures have the same line size. Cache misses and expensive memory transfers may dominate the cost of simple arithmetic.

Measure performance using representative inputs, multiple repetitions, and suitable tools. Linux perf can provide counts of instructions, cycles and selected hardware events where permissions and CPU support permit. Benchmarking tiny snippets is particularly sensitive to timer overhead, optimization, warm-up and outliers.

### Atomic operations and memory ordering

Concurrent threads can access shared memory. A sequence consisting of a load, ADD, and store is not inherently a single atomic increment. Two threads could read the same old value and overwrite one another's update.

```asm
; Atomic increment of a suitably aligned shared 64-bit counter.
; RDI points to a valid shared counter.
lock add qword [rdi], 1
```

LOCK prefixes supported read-modify-write instructions to give them atomic behavior and strong ordering on x86. XCHG with a memory operand has implicit locking behavior. CMPXCHG supports compare-and-exchange patterns and uses the accumulator as the expected value.

Compiler-level concurrency semantics are separate from CPU instruction semantics. When mixing assembly with C or C++, use compatible synchronization and atomic object representations. A fence does not automatically make a non-atomic data race valid, and volatile is not a substitute for proper inter-thread synchronization. On other architectures, explicit acquire/release operations and fences may be needed for patterns that work with x86 ordering.

False sharing happens when independently modified data occupies the same cache line and creates coherence traffic. Padding and alignment can sometimes help, but excessive padding increases memory usage. Measure real workloads before committing to low-level optimization.

## 19. ARM64 assembly

AArch64 is the 64-bit execution state of the ARM architecture. Its assembly language differs substantially from x86: general arithmetic commonly uses separate source and destination registers, and memory transfers use explicit load/store instructions.

### Register reference

| Register | Typical meaning under AAPCS64 |
|---|---|
| X0-X7 | Integer arguments and results; W0-W7 are low 32 bits |
| X8 | Indirect result location in applicable calls |
| X9-X15 | Caller-saved temporaries |
| X16-X17 | Intra-procedure-call scratch registers |
| X18 | Platform register or temporary depending on platform |
| X19-X28 | Callee-saved |
| X29 | Frame pointer when used |
| X30 | Link register |
| SP | Stack pointer, normally 16-byte aligned |
| XZR/WZR | Zero register |
| V0-V31 | Vector/floating-point registers |

Writes to W registers clear the upper half of corresponding X registers. ARM64 uses NZCV flags: negative, zero, carry and overflow. Arithmetic instructions such as ADD do not normally set flags, whereas ADDS does. CMP is an alias for a flag-setting subtraction that discards its result.

| x86-64 idea | AArch64 example |
|---|---|
| Copy register | `mov x0, x1` |
| Add | `add x0, x1, x2` |
| Subtract | `sub x0, x1, x2` |
| Compare | `cmp x0, x1` |
| Load 64-bit | `ldr x0, [x1]` |
| Store 64-bit | `str x0, [x1]` |
| Load unsigned byte | `ldrb w0, [x1]` |
| Multiply | `mul x0, x1, x2` |
| Signed divide | `sdiv x0, x1, x2` |
| Conditional branch | `b.eq label` |
| Direct call | `bl function` |
| Return | `ret` |

ARM64 integer division by zero returns zero for SDIV/UDIV instead of raising the x86 divide exception. Its carry flag on subtraction also uses a different convention from x86: set means no borrow. Keep architecture-specific flags in mind when translating algorithms.

### Simple function (GNU assembler syntax, AArch64)

```asm
.text
.global sum_two
sum_two:
    add x0, x0, x1
    ret
```

### Non-leaf function

```asm
.text
.global compute
compute:
    stp x29, x30, [sp, #-16]!
    mov x29, sp
    bl helper
    add x0, x0, #1
    ldp x29, x30, [sp], #16
    ret
```

BL writes the next instruction address into X30 rather than implicitly pushing it to memory. A non-leaf function generally preserves the return address when making another call. STP stores a register pair; LDP loads one. The addressing suffixes in this example perform pre-index and post-index stack updates.

Linux AArch64 raw system calls use X8 for the syscall number, X0-X5 for arguments, X0 for the result, and `svc #0` to enter the kernel. Syscall numbers differ from x86-64: for example, write is 64 and exit is 93.

## 20. RISC-V assembly

RISC-V is an open instruction set with optional extensions. The RV64 base integer ISA uses 64-bit general-purpose registers; extensions add multiplication, atomics, floating-point, compressed encodings, vectors, and other capabilities. Confirm the exact target ISA and ABI before choosing instructions.

| Register name | Hardware register(s) | ABI role |
|---|---|---|
| zero | x0 | Always reads zero |
| ra | x1 | Return address |
| sp | x2 | Stack pointer |
| gp | x3 | Global pointer |
| tp | x4 | Thread pointer |
| t0-t2 | x5-x7 | Temporaries |
| s0/fp-s1 | x8-x9 | Saved registers |
| a0-a7 | x10-x17 | Arguments; a0-a1 also results |
| s2-s11 | x18-x27 | Saved registers |
| t3-t6 | x28-x31 | Temporaries |

RISC-V does not use an x86-style arithmetic condition flag register. Comparison and branch instructions compare registers directly. Writing x0 has no effect.

| Instruction | Meaning |
|---|---|
| `add a0, a1, a2` | Three-register addition |
| `addi a0, a0, 12` | Add immediate |
| `sub a0, a1, a2` | Subtract |
| `ld a0, 0(a1)` | Load 64-bit value (RV64) |
| `sd a0, 0(a1)` | Store 64-bit value (RV64) |
| `lw a0, 0(a1)` | Load 32-bit value, sign-extend on RV64 |
| `lwu a0, 0(a1)` | Load unsigned 32-bit, zero-extend on RV64 |
| `beq a0, a1, label` | Branch equal |
| `blt a0, a1, label` | Branch signed less |
| `bltu a0, a1, label` | Branch unsigned less |
| `slt a0, a1, a2` | Set if signed less |
| `jal ra, label` | PC-relative jump and link |
| `ret` | Return pseudoinstruction |

Pseudo-instructions such as LI, MV, J, CALL, and RET may expand into one or more actual machine instructions depending on operands and symbol locations. MUL and DIV generally require the M extension or applicable subsets, rather than the base integer instruction set alone.

### Sum an array (RV64, GNU assembler syntax)

```asm
.text
.globl sum_array
sum_array:
    li t0, 0            # running total
    beq a1, zero, .done
.loop:
    lwu t1, 0(a0)
    add t0, t0, t1
    addi a0, a0, 4
    addi a1, a1, -1
    bne a1, zero, .loop
.done:
    mv a0, t0
    ret
```

This function uses a0 as a pointer to unsigned 32-bit values and a1 as the number of elements. It returns the sum modulo 2^64. It is a leaf function and needs no stack frame.

On standard Linux RISC-V, raw system calls use a7 for the syscall number, a0-a5 for arguments, a0 for the return value, and ECALL for the transition. The standard Linux RV64 syscall numbers for write and exit are 64 and 93 respectively. Bare-metal ECALL handling instead depends on the execution environment.

## 21. 8086 and AT&T syntax

### 8086 (legacy 16-bit assembly)

The original 8086 uses 16-bit general registers AX, BX, CX, DX, SP, BP, SI and DI. It also uses CS, DS, SS and ES segment registers and an instruction pointer IP. Address calculations in real mode use a segment base multiplied by 16 plus an offset, subject to platform address wrapping behavior.

```text
segment = 0x1234
offset  = 0x0020
linear calculation = 0x12340 + 0x0020 = 0x12360
```

The same physical location can be represented by multiple segment:offset combinations. Original 8086 addressing modes are more restrictive than modern x86-64; allowable combinations include BX or BP with SI or DI, plus an optional displacement.

### DOS COM example

```asm
; Assemble with: nasm -f bin doshello.asm -o doshello.com
; Run in a compatible DOS environment or emulator.
bits 16
org 0x100

mov ah, 0x09
mov dx, message
int 0x21

mov ax, 0x4C00
int 0x21

message db 'Hello from 16-bit DOS!', 13, 10, '$'
```

DOS INT 21h function 09h prints a dollar-terminated string, not a C string. This depends on the DOS service interface and ordinary COM program startup conventions. It is not a Linux or modern native Windows program. BIOS interrupts and DOS interrupts are different interfaces, and old real-mode examples will not generally run directly in protected or long-mode user space.

### Intel versus AT&T

| Intel syntax | AT&T syntax |
|---|---|
| `mov eax, ebx` | `movl %ebx, %eax` |
| `add rax, 5` | `addq $5, %rax` |
| `mov eax, [rbp-4]` | `movl -4(%rbp), %eax` |
| `mov eax, [rdi+rcx*4+8]` | `movl 8(%rdi,%rcx,4), %eax` |
| `cmp eax, ebx` | `cmpl %ebx, %eax` |
| `lea rax, [rel data]` (NASM) | `leaq data(%rip), %rax` (GAS) |

AT&T generally uses source-before-destination, register prefixes %, immediate prefixes $, and size suffixes b, w, l and q. Intel syntax generally reverses ordinary two-operand ordering and uses square brackets for memory operands. GNU as also supports an Intel mode using `.intel_syntax noprefix`; the directives remain GNU assembler directives rather than NASM directives.

## 22. Common mistakes and troubleshooting

| Problem | Likely cause and correction |
|---|---|
| Segmentation fault on MOV | Invalid pointer or wrong operand size; inspect address and mapped permissions |
| Incorrect output from a loop | Off-by-one bound, zero-length case or overwritten counter |
| Divide exception | Zero divisor, wrong high dividend half or quotient overflow |
| Unexpected huge negative/positive value | Wrong sign extension or signedness |
| Function crashes at return | Unbalanced pushes, wrong stack offset or corrupted return address |
| Library call crashes | Wrong ABI, alignment, shadow space or argument classification |
| Linker reports undefined symbol | Missing definition, incorrect symbol name or missing object/library |
| PIE relocation error | Absolute symbol reference incompatible with target; use proper relocations |
| Illegal instruction | CPU/OS does not support selected feature or execution reached invalid code |
| Flag-dependent branch fails | Flags overwritten between comparison and branch |
| String copy corrupts data | Overlap, wrong length, invalid destination or direction flag |
| Floating-point compare surprising | NaN, rounding or invalid comparison condition |

### Correctness checklist

- Match every operand's width to its documented data type.
- Confirm expected sign extension and overflow behavior.
- Ensure memory is allocated, accessible, and large enough for full accesses.
- Respect array boundaries even in vectorized loops.
- Maintain required stack alignment at calling boundaries.
- Restore callee-saved registers and the stack pointer.
- Account for caller-saved registers after calls.
- Handle zero length, empty inputs, negative numbers, and maximum values.
- Check return codes and partial I/O.
- Use the correct architecture, assembler syntax and ABI.
- Document inputs, outputs, clobbers, preconditions and error behavior.
- Test against a straightforward reference implementation.

Avoid mixing 32-bit and 64-bit addressing models accidentally. Using EAX to hold a pointer may destroy the upper address bits in a 64-bit process. On the other hand, using 64-bit registers when processing 32-bit signed C arguments without appropriate sign extension may introduce incorrect comparisons. Explicitly choose widths based on the interface.

A comment should describe an important invariant or intention rather than simply repeating the instruction's literal effect. For example, documenting that RSI contains the number of remaining elements is more useful than commenting that DEC RSI decrements RSI.

## 23. Complete programs and exercises

### Program A: Count set bits without POPCNT

This uses Kernighan's bit-counting method: subtracting one from a nonzero integer and ANDing it with its original value clears the least significant set bit. The loop runs once per set bit.

```asm
; uint64_t count_bits(uint64_t value)
global count_bits
section .text
count_bits:
    xor eax, eax
.loop:
    test rdi, rdi
    jz .done
    lea rdx, [rdi-1]
    and rdi, rdx
    inc eax
    jmp .loop
.done:
    ret

section .note.GNU-stack noalloc noexec nowrite progbits
```

Input 0 returns 0, input 15 returns 4, and an all-ones 64-bit value returns 64. Using POPCNT would be much shorter on supported targets, but the loop demonstrates the bit-manipulation invariant.

### Program B: Find a bounded byte

```asm
; const unsigned char *find_byte(const unsigned char *p,
;                                size_t n, unsigned char needle)
; RDI = p, RSI = n, DL = needle; return NULL if absent.
global find_byte
section .text
find_byte:
    xor eax, eax
    test rsi, rsi
    jz .done
.loop:
    cmp byte [rdi], dl
    je .found
    inc rdi
    dec rsi
    jnz .loop
.done:
    ret
.found:
    mov rax, rdi
    ret

section .note.GNU-stack noalloc noexec nowrite progbits
```

This uses an explicit length and can search a buffer containing embedded zero bytes. It returns the address of the first matching byte. For positive length, the pointer must refer to at least that many readable bytes.

### Program C: Convert an unsigned 64-bit value to decimal text

A practical technique for numeric output is repeatedly dividing the value by 10 and collecting remainder digits in reverse order. By writing backward from the end of a buffer, the function produces digits in the correct order without needing a second reversal pass.

```asm
; char *u64_decimal(uint64_t value, char *end)
; end points one past a writable 21-byte-or-larger buffer.
; Returns pointer to NUL-terminated decimal digits.
; Buffer capacity includes up to 20 digits plus NUL.
global u64_decimal
section .text
u64_decimal:
    mov rax, rdi
    dec rsi
    mov byte [rsi], 0
    mov ecx, 10
.loop:
    xor edx, edx
    div rcx
    add dl, '0'
    dec rsi
    mov [rsi], dl
    test rax, rax
    jnz .loop
    mov rax, rsi
    ret

section .note.GNU-stack noalloc noexec nowrite progbits
```

The do-while structure correctly handles zero by generating one digit. The returned pointer can be somewhere inside the buffer rather than at its beginning. The caller retains ownership of the underlying storage.

### Exercises and expected results

| Exercise | Suggested test |
|---|---|
| Swap two 32-bit integers | (12, 7) becomes (7, 12) |
| Compute absolute difference of two unsigned 64-bit values | (9, 20) returns 11 |
| Sum array of unsigned 32-bit numbers | [1, 2, 3, 4] returns 10 |
| Find maximum signed 32-bit value in nonempty array | [-7, -2, -10] returns -2 |
| Count a byte's set bits | 0xB5 returns 5 |
| Determine parity of a 64-bit value | 0xF returns even |
| Compute Fibonacci numbers iteratively | F(0)=0, F(1)=1, F(10)=55 |
| Convert unsigned integer to decimal | 0 -> "0", 42 -> "42" |
| Reverse an array in place | [1, 2, 3] becomes [3, 2, 1] |
| Compare two fixed-length byte arrays | Equal bytes yield equality |
| Implement bounded string length | Maximum bound prevents overread |
| Add two 128-bit integers | Verify carry across low-half overflow |
| Implement a SIMD float sum | Compare against scalar results allowing appropriate numerical tolerance |
| Port a sum function to AArch64 | Check ABI arguments and return register |
| Port a sum function to RV64 | Check zero-length case and register preservation |

For each exercise, write down the input/output contract before the first instruction. Give every used register an intentional role. Construct normal, minimum, maximum and invalid-input tests where the function promises to handle invalid input. A good self-check compares its outputs against a trusted higher-level implementation.

## 24. Quick-reference tables and glossary

### x86-64 instruction families

| Category | Common instructions |
|---|---|
| Data transfer | MOV, MOVZX, MOVSX, MOVSXD, LEA, XCHG |
| Arithmetic | ADD, ADC, SUB, SBB, INC, DEC, MUL, IMUL, DIV, IDIV, NEG |
| Logic | AND, OR, XOR, NOT, TEST |
| Shifts and rotates | SHL, SHR, SAR, ROL, ROR, RCL, RCR |
| Comparison | CMP, TEST, UCOMISS, UCOMISD |
| Control flow | JMP, Jcc, CALL, RET |
| Conditional data | CMOVcc, SETcc |
| Stack | PUSH, POP, LEAVE |
| Strings | MOVS, STOS, LODS, CMPS, SCAS, REP |
| System interface | SYSCALL, CPUID |
| Atomic operations | LOCK ADD, XCHG, CMPXCHG, XADD |
| Floating point | ADDSD, MULSD, DIVSD, SQRTSD |
| Packed vector | ADDPS, PADDD, PXOR, MOVUPS |
| Byte/bit manipulation | BSWAP, BT, BSF, BSR, POPCNT |

### C expression patterns (32-bit integers)

| C-like expression | Intel assembly with inputs in EDI and ESI |
|---|---|
| a + b | `lea eax, [rdi+rsi]` |
| a - b | `mov eax, edi`; `sub eax, esi` |
| a & b | `mov eax, edi`; `and eax, esi` |
| a \| b | `mov eax, edi`; `or eax, esi` |
| a ^ b | `mov eax, edi`; `xor eax, esi` |
| a == b | `xor eax,eax`; `cmp edi,esi`; `sete al` |
| a < b (signed) | `xor eax,eax`; `cmp edi,esi`; `setl al` |
| a < b (unsigned) | `xor eax,eax`; `cmp edi,esi`; `setb al` |

The expressions illustrate machine-width operations; C signed overflow and invalid shifts have language-specific restrictions that are not identical to hardware wraparound.

### Glossary

- **Alignment:** placement of data at addresses satisfying a required multiple.
- **Assembler:** software that encodes machine instructions from assembly source.
- **Disassembler:** software that decodes instruction bytes into assembly-like text.
- **Effective address:** calculated memory address for an instruction operand.
- **Endianness:** byte ordering of multibyte objects.
- **Heap:** dynamically allocated memory managed by an allocator or runtime.
- **Immediate:** literal constant encoded in an instruction.
- **Interrupt:** event transferring control to an appropriate handler, according to processor and operating-system rules.
- **Exception:** processor-detected condition, such as a fault or trap.
- **Page:** fixed-size unit of virtual memory mapping, with sizes depending on hardware and configuration.
- **Relocation:** adjustment to an encoded address or symbol reference during link or load.
- **Stack frame:** function-associated stack storage and saved state.
- **Register spill:** temporary movement of a register-held value to memory due to register allocation demands.
- **Leaf function:** function that does not call another function.
- **PIE:** position-independent executable.
- **ABI:** application binary interface governing interoperability.
- **SIMD:** single instruction, multiple data.
- **Atomic operation:** indivisible operation with respect to relevant concurrent observers.
- **Undefined behavior:** behavior for which a programming language or instruction specification provides no relevant guarantee.

### Further reading

These are useful primary references to consult when implementing production-level assembly or targeting a different processor or operating system:

- Intel 64 and IA-32 Architectures Software Developer's Manuals — instruction semantics and system architecture.
- AMD64 Architecture Programmer's Manual — instruction and architecture details.
- NASM documentation — syntax, macros, object formats and assembler directives.
- System V Application Binary Interface, AMD64 Architecture Processor Supplement — register usage, parameter classification, stack and object conventions.
- Microsoft x64 calling convention documentation — Windows ABI and unwind requirements.
- Arm Architecture Reference Manual and Procedure Call Standard for the Arm 64-bit Architecture (AAPCS64).
- RISC-V Instruction Set Manual and RISC-V ABI Specification.
- Linux man-pages for syscall, read, write, openat, mmap and related interfaces.
- GNU assembler, GNU linker and GDB manuals.

---

**Study advice:** master register widths, memory addressing, flags, control flow, and the stack before progressing to SIMD, kernel interfaces, cross-architecture work and optimization. The most important skill is not memorizing every mnemonic, but understanding the complete state transition caused by each instruction and the assumptions required by the surrounding program.
