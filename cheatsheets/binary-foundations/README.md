# Binary Foundations

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Chapter 2: Computing Fundamentals Refresher

### 2.1 Computer Architecture Overview

Modern computing systems, despite their apparent complexity, are built on relatively few fundamental concepts. Understanding these concepts is essential for reverse engineering, as they directly manifest in the binaries we analyze.

At the highest level, a computer system consists of a processor (CPU), memory, and input/output devices, connected by buses. The CPU executes instructions stored in memory, reading and writing data as it goes. This is the von Neumann architecture, named after mathematician John von Neumann, though most modern systems use a Harvard architecture variant with separate instruction and data caches.

The CPU itself contains several key components:

**The Arithmetic Logic Unit (ALU)** performs mathematical and logical operations: addition, subtraction, AND, OR, XOR, shifts, and comparisons.

**The Control Unit** fetches instructions from memory, decodes them, and coordinates the execution of operations across the CPU.

**Registers** are small, extremely fast storage locations within the CPU. They hold instructions, addresses, and data currently being processed. The number and purpose of registers vary by architecture.

**The Program Counter (PC)** or **Instruction Pointer (IP)** holds the address of the next instruction to execute. It advances automatically as instructions are executed, unless a jump or call instruction changes it.

**The Stack Pointer (SP)** points to the top of the stack, a region of memory used for temporary storage, function parameters, return addresses, and local variables.

**Flags or Status Registers** store information about the result of the last operation: whether it was zero, negative, produced a carry, or overflowed.

The CPU operates in a cycle: fetch the instruction at the address in the program counter, decode it to determine what operation to perform and what operands are needed, execute the operation, and store the result. This fetch-decode-execute cycle is the heartbeat of every computer.

Understanding this basic architecture helps reverse engineers understand what they see in disassembly. Every instruction is a request for the CPU to perform some operation, and the state of registers and memory at any moment is the complete snapshot of the program's execution.

### 2.2 CPU Architecture (x86, x64, ARM)

Different CPU architectures have different instruction sets, register organizations, and operational characteristics. Three architectures dominate modern reverse engineering: x86, x64 (also called x86-64 or AMD64), and ARM.

**x86 Architecture**

The x86 architecture originated with the Intel 8086 processor in 1978 and has evolved through decades of backward-compatible extensions. It is a Complex Instruction Set Computer (CISC) architecture, meaning it includes many instructions that perform multiple operations in a single instruction.

x86 processors have a relatively small number of general-purpose registers:

- **EAX** (accumulator): Used for arithmetic operations and function returns
- **EBX** (base): Often used as a pointer to data
- **ECX** (counter): Used for loop counters
- **EDX** (data): Used for I/O and arithmetic extensions
- **ESI** (source index): Used for string operations and as a source pointer
- **EDI** (destination index): Used for string operations and as a destination pointer
- **ESP** (stack pointer): Points to the top of the stack
- **EBP** (base pointer): Points to the base of the current stack frame
- **EIP** (instruction pointer): Points to the next instruction

These are 32-bit registers, capable of addressing up to 4GB of memory. x86 instructions are variable-length, ranging from 1 to 15 bytes, which makes disassembly challenging because instruction boundaries aren't fixed.

**x64 Architecture**

x64 extends x86 to 64 bits, adding new registers and extending existing ones to 64 bits. The register names change: EAX becomes RAX (the R prefix indicates 64-bit), and eight new general-purpose registers (R8 through R15) are added.

x64 addressing can reach up to 16 exabytes (theoretically), though current implementations support less. The instruction set is largely compatible with x86, but some instructions have been removed, and the calling convention (how functions pass parameters) differs significantly from x86.

One important change in x64 is that the default address size is 64 bits, and instructions that operated on 32-bit registers in x86 now zero the upper 32 bits of the corresponding 64-bit register when used. This maintains compatibility while enabling larger addresses.

**ARM Architecture**

ARM (originally Acorn RISC Machine, now Advanced RISC Machines) is a Reduced Instruction Set Computer (RISC) architecture. Unlike x86's many complex instructions, ARM has a smaller set of simple instructions that each do one thing. This makes ARM processors more power-efficient, which is why they dominate mobile and embedded devices.

ARM processors have 16 general-purpose registers (R0-R15), though not all are truly general-purpose:

- **R0-R3**: Used for parameter passing and scratch registers
- **R4-R11**: Used for local variables (must be preserved across function calls)
- **R12** (IP): Intra-procedural scratch register
- **R13** (SP): Stack pointer
- **R14** (LR): Link register, holds return address
- **R15** (PC): Program counter

ARM instructions are fixed-width (4 bytes in ARM mode, 2 bytes in Thumb mode), which makes disassembly straightforward but limits instruction density. ARM also has a condition execution feature where most instructions can be conditionally executed based on flags, reducing the need for branch instructions.

The ARM architecture has evolved through multiple versions, with ARMv7 being common in older devices and ARMv8 (which adds 64-bit support, called AArch64) in newer ones. ARMv8 is not backward-compatible with 32-bit ARM at the instruction level, though it can execute 32-bit code in a compatibility mode.

### 2.3 Memory Hierarchy and Caching

Modern computers use a hierarchy of memory technologies to balance speed, cost, and capacity. Understanding this hierarchy is important for reverse engineering because it affects program performance and can sometimes be observed in code patterns.

At the top of the hierarchy are the CPU registers: extremely fast, extremely limited storage (typically a few hundred bytes total). Access to registers is essentially instantaneous, taking one CPU cycle or less.

Next come the CPU caches: small amounts of fast memory built into the processor. Most modern CPUs have multiple cache levels:

- **L1 Cache**: Smallest (typically 32-64KB per core) and fastest (2-4 cycles access time). Often split into instruction cache (L1I) and data cache (L1D).
- **L2 Cache**: Larger (256KB-1MB per core) and slightly slower (10-20 cycles). Usually unified for instructions and data.
- **L3 Cache**: Largest (several MB, shared across cores) and slower (30-50 cycles).

Main memory (RAM) comes next. Access times are on the order of 100-200 cycles. While much larger than cache (gigabytes versus megabytes), main memory is orders of magnitude slower than registers.

Below main memory are solid-state drives (SSDs) and traditional hard disks. These are non-volatile (retain data when power is off) but extremely slow compared to memory: SSD access times are measured in microseconds (thousands of cycles), while hard disk access times are milliseconds (millions of cycles).

The memory hierarchy works because of locality of reference: programs tend to access the same memory locations repeatedly (temporal locality) and access nearby memory locations (spatial locality). Caches exploit these patterns by keeping recently accessed data and data near recently accessed data.

For reverse engineers, cache behavior can sometimes be observed in timing attacks, where the time difference between cache hits and misses reveals information about what data was accessed. More commonly, understanding cache helps in analyzing performance-critical code and in understanding why certain code patterns exist.

### 2.4 Endianness

Endianness refers to the order in which bytes are arranged within multi-byte data types. This seemingly minor detail has significant implications for reverse engineering, particularly when analyzing data structures or network protocols.

**Big-endian** systems store the most significant byte at the lowest address. For example, the 32-bit value 0x12345678 stored at address 0x100 would be arranged as:

Address 0x100: 0x12 (most significant)
Address 0x101: 0x34
Address 0x102: 0x56
Address 0x103: 0x78 (least significant)

**Little-endian** systems store the least significant byte at the lowest address. The same value would be arranged as:

Address 0x100: 0x78 (least significant)
Address 0x101: 0x56
Address 0x102: 0x34
Address 0x103: 0x12 (most significant)

**Bi-endian** systems can be configured to operate in either mode. ARM processors, for example, support both big-endian and little-endian operation, though most ARM systems run in little-endian mode.

**Mixed-endian** or **middle-endian** arrangements exist in some historical architectures but are rare today.

x86 and x64 architectures are little-endian. ARM is typically little-endian in practice, though the architecture supports both. Network protocols often use big-endian (sometimes called "network byte order").

Endianness affects how reverse engineers interpret raw memory dumps and data structures. When examining a hex dump, the bytes must be reordered appropriately to reconstruct multi-byte values. Tools often handle this automatically, but understanding endianness is essential when working at the byte level or when analyzing data that crosses between systems with different endianness.

### 2.5 Interrupts and Exceptions

Interrupts and exceptions are mechanisms by which the CPU temporarily suspends normal program execution to handle events requiring immediate attention.

**Interrupts** are asynchronous events triggered by hardware devices. When a device (like a disk controller or network card) needs CPU attention, it signals an interrupt. The CPU finishes the current instruction, saves its state, and transfers control to an interrupt handler (part of the operating system). After handling the interrupt, the CPU restores the previous state and resumes normal execution.

**Exceptions** are synchronous events triggered by the executing instruction itself. Examples include division by zero, page faults (accessing memory not currently in RAM), and invalid opcodes. Like interrupts, exceptions transfer control to handler routines in the operating system.

**Software interrupts** are generated intentionally by programs through special instructions like `int 0x80` on Linux or `syscall` on modern systems. These are used to request services from the operating system (system calls).

Understanding interrupts and exceptions is crucial for reverse engineering because they represent the boundary between user code and the operating system. System calls, implemented through software interrupts or special instructions, are how programs request services like file I/O, network communication, and process creation. Recognizing system call patterns helps reverse engineers understand what a program is doing without analyzing every detail of the code.

Additionally, exception handling mechanisms (like structured exception handling on Windows) are sometimes used by malware to obfuscate control flow or to implement anti-debugging techniques.

### 2.6 Virtual Memory and Paging

Virtual memory is a fundamental abstraction provided by modern operating systems. It gives each process the illusion of having its own private, contiguous address space, independent of physical memory.

Under virtual memory, addresses used by programs (virtual addresses) are translated by the Memory Management Unit (MMU) to physical addresses in RAM. This translation happens per memory access, with the help of page tables maintained by the operating system.

Memory is divided into pages (typically 4KB on most systems). When a program accesses a virtual address, the MMU checks if the corresponding page is present in physical memory. If it is, the address is translated and the access proceeds. If not, a page fault occurs, and the operating system loads the page from disk (if it's been swapped out) or allocates a new physical page.

Virtual memory provides several benefits:

- **Isolation**: Each process has its own address space and cannot access other processes' memory without permission.
- **Simplified memory management**: Programs see a contiguous address space even if physical memory is fragmented.
- **Efficient use of memory**: Only actively used pages need to be in physical memory; others can be on disk.
- **Shared memory**: Pages can be shared between processes (e.g., shared libraries loaded once, used by multiple processes).

For reverse engineers, understanding virtual memory is essential for interpreting addresses in disassembly. The addresses seen in the binary are virtual addresses, which will be mapped to different physical addresses at runtime. This is particularly important when analyzing position-independent code (PIC) or when dealing with Address Space Layout Randomization (ASLR), which randomizes where code and data are loaded.

Memory maps showing which regions of virtual address space contain what (code, data, stack, heap, shared libraries) provide crucial context for analysis. Tools like `vmmap` on Windows or `/proc/pid/maps` on Linux reveal these layouts.

### 2.7 OS Process and Thread Model

Operating systems provide the abstraction of processes and threads as the units of execution. Understanding this model is fundamental to reverse engineering, especially when analyzing multi-threaded applications or malware that uses process injection.

**Processes** are independent execution environments. Each process has its own virtual address space, at least one thread of execution, and handles to system resources (files, network connections, etc.). Processes are isolated from each other by default—one process cannot access another's memory without explicit mechanisms for inter-process communication (IPC).

**Threads** are units of execution within a process. All threads in a process share the same address space and resources but have their own stack and register state. Threads allow a program to perform multiple tasks concurrently.

The operating system's scheduler decides which threads run and for how long, switching between them so quickly that it appears they're running simultaneously (on single-core systems) or truly running in parallel (on multi-core systems).

Key components of the process/thread model include:

**Context**: The state of a thread or process, including register values, stack contents, and (for processes) the address space.

**Scheduling**: The policy by which the OS decides which thread to run next. Common algorithms include round-robin, priority-based, and real-time scheduling.

**Synchronization**: Mechanisms like mutexes, semaphores, and critical sections that coordinate access to shared resources and prevent race conditions.

**Signals and Events**: Operating system notifications that can be delivered to processes to indicate events (like a timer expiring or a user pressing Ctrl+C).

For reverse engineers, understanding the process/thread model is essential for:

- **Analyzing multi-threaded code**: Data races, deadlocks, and synchronization primitives become visible in disassembly.
- **Understanding malware techniques**: Process injection, DLL injection, and process hollowing all exploit the process model.
- **Debugging**: Debuggers attach to processes and control thread execution.
- **Memory analysis**: The distinction between process-private memory and shared memory affects how data is accessed.

---

## Byte order exercise

A program stores the 16-bit value 0x1234 starting at address 0x1000. Which byte occupies that address? On a little-endian system it is 0x34, followed by 0x12. On a big-endian system it is 0x12, followed by 0x34. The numeric value stays the same. Only the order of the two bytes changes.
