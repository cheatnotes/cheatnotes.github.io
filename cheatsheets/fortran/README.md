# Fortran · CLI and examples

## Fortran commands

Open the examples folder from Starter ZIP in Bash. GNU Fortran with Fortran 2018 support. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://gcc.gnu.org/onlinedocs/gfortran/) · 30 commands

### Run the examples

**Change** · Reduce selected values. 2 and 9.

```bash
gfortran -std=f2018 -Wall -fcheck=all mask.f90 -o demo && ./demo
```

**Change** · Multiply by a column vector. 5 and 11.

```bash
gfortran -std=f2018 -Wall -fcheck=all matrix.f90 -o demo && ./demo
```

**Change** · Compute a real mean. 2.50.

```bash
gfortran -std=f2018 -Wall -fcheck=all mean.f90 -o demo && ./demo
```

### Tools and runtime

**Check** · Identify the GNU Fortran release.

```bash
gfortran --version
```

**Check** · Check the compiler target before distributing objects.

```bash
gfortran -dumpmachine
```

**Check** · Locate the shared runtime used when linking on Linux.

```bash
gfortran -print-file-name=libgfortran.so
```

**Change** · Separate compilation and linking to isolate failures.

```bash
gfortran -c mask.f90 -o mask.o
```

**Change** · Use the Fortran driver to link the runtime automatically.

```bash
gfortran mask.o -o mask-demo
```

**Check** · Run the linked program and compare its count and sum.

```bash
./mask-demo
```

**Change** · Report constructs outside the selected language standard.

```bash
gfortran -std=f2018 -pedantic matrix.f90 -o matrix-strict
```

**Change** · Check for suspicious conversions around floating-point operations.

```bash
gfortran -Wall -Wextra -Wconversion mean.f90 -o precision
```

**Change** · Keep line information while using debug-friendly optimizations.

```bash
gfortran -g -Og mask.f90 -o debug-mask
```

### Numerical diagnostics

**Change** · Enable runtime array bounds checks while experimenting with shapes.

```bash
gfortran -fcheck=bounds matrix.f90 -o bounds
```

**Change** · Stop on selected floating-point faults instead of silently propagating invalid values.

```bash
gfortran -ffpe-trap=invalid,zero,overflow mean.f90 -o trap
```

**Change** · Include a call trace for supported runtime errors.

```bash
gfortran -fbacktrace -fcheck=all mask.f90 -o trace-mask
```

**Change** · Warn when an array expression may allocate a temporary copy.

```bash
gfortran -Warray-temporaries matrix.f90 -o arrays
```

**Change** · Build an optimized version without enabling relaxed floating-point rules.

```bash
gfortran -O2 mean.f90 -o release-mean
```

**Change** · Request reports on successful vectorization. A small example may produce no report.

```bash
gfortran -O3 -fopt-info-vec matrix.f90 -o vec
```

**Change** · Generate optimized assembly for the masked reduction.

```bash
gfortran -S -O2 mask.f90 -o mask.s
```

**Change** · View the compiler representation of types and declarations.

```bash
gfortran -fdump-fortran-original -fsyntax-only mean.f90
```

**Change** · Choose free-form parsing explicitly when testing a source format change.

```bash
gfortran -ffree-form -std=f2018 matrix.f90 -o free-form
```

### Check individual files

**Check** · Reduce selected values. Review declaration and shape errors before linking.

```bash
gfortran -std=f2018 -Wall -fsyntax-only mask.f90
```

**Check** · Multiply by a column vector. Review declaration and shape errors before linking.

```bash
gfortran -std=f2018 -Wall -fsyntax-only matrix.f90
```

**Check** · Compute a real mean. Review declaration and shape errors before linking.

```bash
gfortran -std=f2018 -Wall -fsyntax-only mean.f90
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh mask.f90 matrix.f90 mean.f90
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba mask.f90 | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file matrix.f90
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' mean.f90
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l mask.f90 matrix.f90 mean.f90
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/mask.f90 mask.f90
```

## Working examples

Open the examples folder from Starter ZIP in Bash. GNU Fortran with Fortran 2018 support. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Reduce selected values

The logical mask selects positive elements for SUM. COUNT evaluates the same condition to report how many entries contributed. No temporary filtered array is needed in the source.

Save as `mask.f90`

```fortran
program mask
  implicit none
  integer :: x(4) = [-1, 4, 0, 5]
  print *, count(x > 0), sum(x, mask=x > 0)
end program mask
```

**Run**

```bash
gfortran -std=f2018 -Wall -fcheck=all mask.f90 -o demo && ./demo
```

> **Expected result** · 2 and 9

### 2. Multiply by a column vector

RESHAPE fills columns first. The resulting first row contains 1 and 2 and the second row contains 3 and 4. MATMUL checks the contracted dimensions when array shapes are known.

Save as `matrix.f90`

```fortran
program matrix
  implicit none
  integer :: a(2,2), v(2)
  a = reshape([1,3,2,4], [2,2])
  v = [1,2]
  print *, matmul(a,v)
end program matrix
```

**Run**

```bash
gfortran -std=f2018 -Wall -fcheck=all matrix.f90 -o demo && ./demo
```

> **Expected result** · 5 and 11

### 3. Compute a real mean

Use real64 for both the array and conversion of its length. A floating-point denominator avoids integer truncation. The output descriptor fixes the number of decimal places.

Save as `mean.f90`

```fortran
program average
  use iso_fortran_env, only: real64
  implicit none
  real(real64) :: x(4) = [1,2,3,4]
  print '(f6.2)', sum(x) / real(size(x),real64)
end program average
```

**Run**

```bash
gfortran -std=f2018 -Wall -fcheck=all mean.f90 -o demo && ./demo
```

> **Expected result** · 2.50

---

# Fortran — Complete Cheat Sheet

> Modern Fortran for scientific, numerical and high-performance computing, using free-form source and widely supported language features. Examples identify compiler-specific commands and coarray requirements where relevant.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Program structure and compilation](#1-program-structure-and-compilation)

2. [Declarations and kinds](#2-declarations-and-kinds)

3. [Expressions and operators](#3-expressions-and-operators)

4. [Arrays and bounds](#4-arrays-and-bounds)

5. [Array expressions and reductions](#5-array-expressions-and-reductions)

6. [Loops and selection](#6-loops-and-selection)

7. [Procedures and argument intent](#7-procedures-and-argument-intent)

8. [Modules and visibility](#8-modules-and-visibility)

9. [Allocatable arrays and ownership](#9-allocatable-arrays-and-ownership)

10. [Character values and formatting](#10-character-values-and-formatting)

11. [Input output and files](#11-input-output-and-files)

12. [Derived types and constructors](#12-derived-types-and-constructors)

13. [Generic interfaces and optional arguments](#13-generic-interfaces-and-optional-arguments)

14. [Numerical accuracy and IEEE behavior](#14-numerical-accuracy-and-ieee-behavior)

15. [Linear algebra and intrinsic functions](#15-linear-algebra-and-intrinsic-functions)

16. [C interoperability](#16-c-interoperability)

17. [Parallelism with OpenMP](#17-parallelism-with-openmp)

18. [Coarrays and distributed execution](#18-coarrays-and-distributed-execution)

19. [Debugging optimization and build workflow](#19-debugging-optimization-and-build-workflow)

---

## 1. Program structure and compilation

Fortran is a compiled language particularly suited to numerical and scientific workloads. A program consists of program units such as main programs, modules and procedures. Modern free-form source commonly uses the .f90 extension even for features introduced after Fortran 90. Statements are generally case-insensitive, while string contents preserve case. The exclamation mark starts a comment outside a string literal. Declaring implicit none prevents undeclared names from silently receiving types based on their first letter; apply it throughout new code.


**Syntax and example**

```fortran
program hello
  implicit none
  print *, "Hello, Fortran!"
end program hello
```

**Interpretation and pitfalls.** Save as hello.f90, build with gfortran hello.f90 -o hello, and run ./hello on a compatible shell. The list-directed print uses compiler-selected formatting. Free-form source continuation uses &. Legacy fixed form and modern free form have different column and continuation conventions.

**Practice and self-check.** Compile with warnings enabled and intentionally misspell a declared variable. Observe why implicit none is valuable. Restore the program and add a named integer result.



## 2. Declarations and kinds

Fortran declarations state type, optional attributes and the names of variables. Built-in categories include integer, real, complex, logical and character. A kind parameter selects a representation for a type; numeric kind values are compiler-dependent. Prefer named kinds from iso_fortran_env, such as int32, int64, real32 and real64, when a particular supported storage width is appropriate. selected_real_kind can express numerical precision and exponent requirements instead of assuming a particular kind number.


**Syntax and example**

```fortran
use iso_fortran_env, only: int64, real64
implicit none
integer(int64) :: count = 100_int64
real(real64) :: x = 1.25_real64
complex(real64) :: z = (3.0_real64,4.0_real64)
logical :: valid = .true.
print *, abs(z)
end
```

**Interpretation and pitfalls.** The complex magnitude is five. Literal suffixes prevent a low-precision literal from being rounded before assignment to a higher-precision object. Variables initialized in a procedure's declaration may have implicit SAVE and persist between calls, unlike ordinary uninitialized local variables.

**Practice and self-check.** Compare precision(1.0) and precision(1.0_real64). Calculate huge(count) and tiny(x). Choose a kind suitable for storing counts above two billion.



## 3. Expressions and operators

Fortran uses arithmetic +, -, *, / and ** for powers. Integer division truncates toward zero, so dividing two integer values does not produce a fractional real result. Relational operators include ==, /=, <=, >=, < and >, with traditional dotted equivalents. Logical operators are .and., .or., .not., .eqv. and .neqv. Avoid assuming boolean evaluation short-circuits: evaluation order and whether individual operands are evaluated can vary. Separate tests before dereferencing an optional or unallocated object.


**Syntax and example**

```fortran
integer :: a = 7, b = 3
real :: ratio
ratio = real(a)/real(b)
print *, a/b, mod(a,b), ratio
print *, 2**3, a /= b
```

**Interpretation and pitfalls.** Integer quotient is two and mod is one. The real quotient is approximately 2.333. mod and modulo differ in sign behavior for negative arguments. Mixed-kind operations can introduce conversions; explicit kind selection is useful when precision matters.

**Practice and self-check.** Predict mod(-7,3) and modulo(-7,3), then verify. Calculate a percentage using real conversion before division and verify it differs from integer division.



## 4. Arrays and bounds

Arrays have a rank and extents along each dimension. Ordinary lower bounds default to one but can be declared differently. Rank-one arrays resemble vectors; rank-two arrays are matrices for numerical work. Fortran stores ordinary multidimensional arrays in column-major order, so the first subscript varies fastest in contiguous storage. Use size, shape, lbound and ubound to inspect dimensions instead of hard-coding assumptions in reusable procedures.


**Syntax and example**

```fortran
integer :: a(2,3)
integer :: v(0:4)
a = reshape([1,2,3,4,5,6],[2,3])
v = [10,20,30,40,50]
print *, a(2,3), a(:,2), v(0)
print *, shape(a), lbound(v), ubound(v)
```

**Interpretation and pitfalls.** a(2,3) is six and a(:,2) contains three and four. v starts at index zero. An assumed-shape dummy argument may acquire its own lower bound unless explicitly declared, so do not assume the caller's indices always carry into a procedure unchanged.

**Practice and self-check.** Predict a row slice and a column slice. Compile with runtime bounds checking, intentionally access v(5), and confirm that the check detects the violation.



## 5. Array expressions and reductions

Intrinsic operations often operate elementwise on conformable arrays; scalar operands can apply across an entire array. The intrinsic matmul performs matrix multiplication, while * performs elementwise multiplication. Functions such as sum, product, maxval, minval, count, any and all reduce arrays, optionally along a specified dimension or mask. Array syntax can be concise and optimizable, but complex expressions may allocate temporary storage, especially for noncontiguous slices.


**Syntax and example**

```fortran
real :: x(3) = [1.0,2.0,3.0]
real :: y(3)
y = x**2 + 1.0
print *, y, sum(y), count(y>5)
where (x > 1.0)
  y = x*10.0
end where
```

**Interpretation and pitfalls.** Before the where statement, y is two, five and ten. The mask updates the second and third elements only. Unlike some numerical languages, array operators require conforming shapes rather than arbitrary broadcasting across singleton dimensions.

**Practice and self-check.** Compute the sum of positive elements in an array containing both signs using sum(x,mask=x>0). Test an empty array and decide whether a reduction's identity is appropriate.



## 6. Loops and selection

Fortran control constructs include if/then/else, select case, do loops, do while, exit and cycle. A counted do loop specifies an integer variable, start, end and optional step. Named constructs help identify which loop to exit in nested code. Bounds and strides must be chosen carefully, especially for descending loops. Avoid modifying the active counted-loop variable within the loop body. A do concurrent construct expresses independence constraints and is not a promise that every compiler will parallelize it.


**Syntax and example**

```fortran
integer :: i, total
total = 0
do i = 1, 10
  if (mod(i,2) /= 0) cycle
  total = total + i
end do
print *, total
```

**Interpretation and pitfalls.** The program sums even integers from two through ten and returns 30. A loop with an impossible initial range can execute zero times. Use explicit termination conditions for indefinite loops. do concurrent is inappropriate when iterations depend on preceding iterations.

**Practice and self-check.** Add a named outer loop to search a two-dimensional array. Test the first match, no match, and a match in the last element. Compare a loop sum against the intrinsic sum.



## 7. Procedures and argument intent

Procedures package computations as functions returning a value or subroutines returning through arguments and side effects. Dummy arguments may declare intent(in), intent(out) or intent(inout), which document and constrain how they are accessed. An explicit interface is essential for features such as assumed-shape arrays, optional parameters and many advanced attributes. Place procedures in modules or inside contains to supply interfaces automatically. Use a function result name to distinguish the function itself from its return variable.


**Syntax and example**

```fortran
module math_tools
  implicit none
contains
  pure function square(x) result(y)
    real, intent(in) :: x
    real :: y
    y = x*x
  end function square
end module math_tools
```

**Interpretation and pitfalls.** A pure function is restricted in side effects and can be valuable in array and parallel reasoning. A subroutine is used with call rather than as an expression. Intent does not imply that all arguments are passed by value; compiler implementations and language interoperability rules differ.

**Practice and self-check.** Write a subroutine accepting an array and returning its average via intent(out). Reject or document empty input. Call it from a separate main program using the module.



## 8. Modules and visibility

A module groups named types, constants, variables and procedures. A use statement imports public entities, optionally restricting imports with only and renaming local identifiers. Default private followed by selected public declarations creates a clear module interface. Compiling a module typically creates an object file and a compiler-specific .mod interface file. Build systems must compile dependencies before units that use them. Do not assume module interface files are interchangeable between compilers.


**Syntax and example**

```fortran
module constants
  use iso_fortran_env, only: real64
  implicit none
  private
  public :: pi
  real(real64), parameter :: pi = acos(-1.0_real64)
end module constants
```

**Interpretation and pitfalls.** parameter declares a named constant. At a use site, use constants, only: pi imports just that symbol. Mutable module variables may create hidden global state; prefer explicit arguments when designing independently testable computations.

**Practice and self-check.** Compile constants.f90 with gfortran -c, then compile a main program using constants. Deliberately omit the module from the link command if it exports executable code and examine the linker diagnostic.



## 9. Allocatable arrays and ownership

Dynamic arrays use the allocatable attribute. allocate reserves storage based on runtime bounds; allocated checks allocation status; deallocate explicitly releases storage. Local allocatables generally clean up automatically when their scope ends unless retained by other language rules. Intrinsic assignment can automatically allocate or reallocate suitable allocatable variables. Use allocatable rather than pointer when independent owning storage is desired; pointers express association and introduce aliasing concerns. Allocation failures should be handled with stat and optionally errmsg in robust applications.


**Syntax and example**

```fortran
real, allocatable :: x(:)
integer :: status, n
n = 100
allocate(x(n), stat=status)
if (status /= 0) error stop "allocation failed"
x = 0.0
print *, size(x), allocated(x)
deallocate(x)
```

**Interpretation and pitfalls.** A successful allocation does not inherently initialize ordinary numeric elements unless requested. Assignment x=0.0 initializes all entries. Do not use x after deallocation; check allocated before passing it to a procedure that requires existing storage.

**Practice and self-check.** Read a small positive size from input, allocate and fill a vector. Test zero extent and invalid external sizes separately, and enforce an application limit before allocating memory.



## 10. Character values and formatting

Fortran character variables can have fixed length or deferred length with allocatable storage. Fixed-length assignment pads with spaces or truncates to the declared length. The intrinsic len measures declared length and len_trim ignores trailing blanks. The concatenation operator // joins text; trim and adjustl can help with formatting. Internal writes to character variables provide controlled numeric formatting without writing a physical file. Treat trailing padding as a language detail rather than meaningful input data unless required.


**Syntax and example**

```fortran
character(len=12) :: name
character(len=40) :: line
real :: value = 3.14159
name = "sensor"
write(line,'(A,F8.3)') trim(name)//": ", value
print *, trim(line), len(name), len_trim(name)
```

**Interpretation and pitfalls.** F8.3 specifies a field width of eight and three digits after the decimal point. Excessively narrow numeric fields may display asterisks. Deferred-length allocatable strings avoid many fixed-size truncation problems.

**Practice and self-check.** Format a positive and negative value with the same width. Compare fixed-length and allocatable characters, and confirm how trailing spaces affect concatenation.



## 11. Input output and files

Fortran uses logical I/O unit numbers to represent connections to files and devices. OPEN establishes a connection; READ and WRITE perform formatted or unformatted transfer; CLOSE releases the connection. The newunit specifier requests an available unit number. Use status, action, iostat and iomsg to specify expected file conditions and detect failures. Sequential formatted text is interoperable, while unformatted sequential records can contain compiler-specific metadata. Stream access is useful for controlled binary formats.


**Syntax and example**

```fortran
integer :: u, ios, value
character(len=200) :: msg
open(newunit=u,file="data.txt",status="old",action="read",iostat=ios,iomsg=msg)
if (ios /= 0) error stop trim(msg)
read(u,*,iostat=ios) value
if (ios /= 0) error stop "invalid input"
close(u)
print *, value
```

**Interpretation and pitfalls.** This expects an existing text file containing an integer. An end-of-file status is distinct from a malformed record and can be detected using is_iostat_end in appropriate code. Avoid ignoring I/O errors, especially during writing and closing.

**Practice and self-check.** Create a file with 42 and run the program. Replace its contents with invalid text and then remove the file. Ensure both failures produce meaningful diagnostics.



## 12. Derived types and constructors

A derived type defines a record with named components of possibly different types. Components can be accessed with %, and constructors initialize records using component values. A type may contain allocatable components, parameters or type-bound procedures. Derived types support encapsulation and polymorphism when used with suitable module and extension features. Consider data layout, copying behavior and lifetime when types own large arrays. Not all derived types have a C-compatible layout.


**Syntax and example**

```fortran
type :: point
  real :: x = 0.0
  real :: y = 0.0
end type point
type(point) :: p
p = point(3.0,4.0)
print *, sqrt(p%x**2+p%y**2)
```

**Interpretation and pitfalls.** The example represents a two-dimensional point and computes its distance from origin. Default component initialization supplies values when an applicable object is created. A bind(C) interoperable type has restrictions different from a general Fortran derived type.

**Practice and self-check.** Add a label component or create an array of points. Compute distances for several records and decide when separate numeric coordinate arrays might be more efficient.



## 13. Generic interfaces and optional arguments

Generic interfaces associate a common name with distinguishable specific procedures, often selected by argument types or ranks. Optional dummy arguments may be absent; use present before referencing them. Named actual arguments improve clarity when supplying several optional settings. Interfaces are resolved through language rules rather than arbitrary runtime type dispatch for ordinary generics. Avoid ambiguous signatures that differ only in result type.


**Syntax and example**

```fortran
module utilities
  implicit none
contains
  function scale(x,factor) result(y)
    real,intent(in) :: x
    real,intent(in),optional :: factor
    real :: y
    y = x
    if (present(factor)) y = x*factor
  end function scale
end module utilities
```

**Interpretation and pitfalls.** scale(3.0) returns 3.0; scale(3.0,factor=2.0) returns 6.0. Do not evaluate factor in an expression such as merge when it may be absent, since argument evaluation does not guarantee a safe conditional access.

**Practice and self-check.** Add a generic scale interface with separate real kinds or integer inputs. Test absent and explicitly supplied factors, including zero and negative factors.



## 14. Numerical accuracy and IEEE behavior

Floating-point computations approximate real arithmetic. Repeated additions, cancellation and ill-conditioned calculations can reduce accuracy. epsilon gives spacing-related precision near one, huge gives a large representable finite value, and tiny gives a small positive normalized value for real kinds. ieee_arithmetic exposes portable facilities for checking supported IEEE behavior. Use combined absolute and relative tolerances for comparisons instead of assuming independently computed floats are exactly equal.


**Syntax and example**

```fortran
use iso_fortran_env, only: real64
use, intrinsic :: ieee_arithmetic
real(real64) :: x, y
x = 0.1_real64 + 0.2_real64
y = 0.3_real64
print *, abs(x-y) < 1.0e-12_real64
print *, ieee_is_finite(x), epsilon(x)
```

**Interpretation and pitfalls.** Floating point equality can fail even when mathematical expressions are equivalent. Aggressive compiler optimization options may alter assumptions about NaN, infinities, reassociation and signed zero. Use appropriate flags for algorithms relying on exact IEEE behavior.

**Practice and self-check.** Sum values with very different magnitudes in two orders and compare results. Implement a compensated summation experiment and assess error against a higher-precision reference where supported.



## 15. Linear algebra and intrinsic functions

dot_product calculates a vector dot product with defined complex conjugation semantics; matmul multiplies compatible matrices or matrix-vector combinations. transpose exchanges matrix dimensions. For large dense systems, BLAS and LAPACK implementations provide specialized optimized routines, with interfaces requiring correct types, leading dimensions, arguments and workspace. Solving a system is generally preferable to explicitly computing a matrix inverse. Verify dimensions, residuals and conditioning when assessing numerical accuracy.


**Syntax and example**

```fortran
real :: A(2,2), x(2), b(2)
A = reshape([2.0,1.0,1.0,3.0],[2,2])
x = [1.0,2.0]
b = matmul(A,x)
print *, b, dot_product(x,x)
print *, transpose(A)
```

**Interpretation and pitfalls.** b contains four and seven; the dot product equals five. Intrinsic matmul is convenient but may use differing optimization strategies depending on compiler and build configuration. An external library function is not automatically available merely because Fortran code is compiled.

**Practice and self-check.** Generate a nonsymmetric matrix and verify reshape ordering. Compare matmul against a manual nested loop using a known small problem before attempting a larger benchmark.



## 16. C interoperability

The intrinsic iso_c_binding module provides interoperable kind parameters, pointer representations and helper procedures. bind(C) enables compatible external binding for eligible procedures and types; value on a dummy argument is needed for many C scalar parameters passed by value. Ordinary Fortran strings, assumed-shape descriptors and noninteroperable types cannot simply be treated as C scalars or pointers without an appropriate interface. Carefully define ownership, lifetime and array layout across language boundaries.


**Syntax and example**

```fortran
function add(a,b) result(c) bind(C,name="add")
  use iso_c_binding, only: c_int
  implicit none
  integer(c_int), value :: a,b
  integer(c_int) :: c
  c = a+b
end function add
```

**Interpretation and pitfalls.** A C declaration int add(int a,int b) matches this interoperable example when linked appropriately. Compile with a compatible compiler, link required runtime libraries and avoid integer overflow. C arrays and Fortran matrices conventionally have different layout interpretations.

**Practice and self-check.** Build a small C caller and verify add(20,22) returns 42. Change to double with c_double and compare the updated C prototype and Fortran interface.



## 17. Parallelism with OpenMP

OpenMP adds directives to express parallel regions and work sharing, provided a suitable compiler/runtime supports them. A parallel do can distribute independent loop iterations across threads. Variables have sharing attributes, and an aggregate written by multiple threads needs a reduction or other synchronization. Race conditions can lead to nondeterministic incorrect results. Floating-point reductions can differ slightly because operation order changes, even when race-free. Confirm performance and correctness instead of assuming parallelization always helps.


**Syntax and example**

```fortran
integer :: i, n
real :: total
n = 10000
total = 0.0
!$omp parallel do reduction(+:total)
do i = 1,n
  total = total + 1.0/real(i)
end do
!$omp end parallel do
print *, total
```

**Interpretation and pitfalls.** With GNU Fortran, -fopenmp enables supported OpenMP directives. Without enabled support, directives may be ignored as comments. A reduction combines private contributions rather than letting every thread update one unprotected shared scalar.

**Practice and self-check.** Compare serial and parallel results within numerical tolerance. Measure runtime for larger inputs and varying thread counts. Identify which arrays and loop variables are shared or private.



## 18. Coarrays and distributed execution

Coarrays are Fortran language features representing data associated with multiple images of a program. Each image has local objects, and coindexed references can access corresponding remote objects according to language rules. Synchronization establishes ordering and visibility between images. A single-image implementation is useful for syntax but cannot demonstrate all multi-image behaviors. Compiler and runtime support vary; configure appropriate back ends for distributed execution and handle failed-image scenarios according to supported standards.


**Syntax and example**

```fortran
program images
  implicit none
  integer :: value[*]
  value = this_image()
  sync all
  if (this_image() == 1) print *, value[num_images()]
  sync all
end program images
```

**Interpretation and pitfalls.** Each image writes its own image number; image one reads the last image's value after synchronization. GNU Fortran supports a single-image configuration with -fcoarray=single; multi-image execution requires a suitable additional runtime configuration.

**Practice and self-check.** Run first in a supported single-image environment and predict output one. In a configured multi-image environment, compare with num_images. Explain why the first synchronization is required.



## 19. Debugging optimization and build workflow

Compile with diagnostics during development, test representative numerical inputs and compare against analytically known results. GNU Fortran supports options such as -Wall, -Wextra, -fcheck=all and -g. Optimized builds may use -O2 or -O3 after verification. Treat compiler-specific flags as nonportable and avoid aggressive floating options unless their changed assumptions are acceptable. Scientific projects benefit from dependency-aware build tools, versioned inputs and reproducible output files.


**Syntax and example**

```bash
gfortran -std=f2018 -Wall -Wextra -g -fcheck=all main.f90 -o debug
./debug
gfortran -O2 main.f90 -o release
./release
```

**Interpretation and pitfalls.** Runtime checking can catch bounds violations and other selected issues but cannot prove a program correct. Debug and release binaries may differ in optimization and timing. For multiple modules, supply sources in dependency order or use a suitable build system.

**Practice and self-check.** Add tests for empty, singleton, large and known exact inputs. Compare outputs under debug and optimized builds using a numerical tolerance. Record compiler version, flags and library implementation.



## Further reading

- ISO Fortran language standard and Fortran-lang learning resources.
- GNU Fortran documentation and the compiler documentation for selected OpenMP, BLAS, LAPACK or coarray implementations.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
