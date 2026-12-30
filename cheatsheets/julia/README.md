# Julia · CLI and examples

## Julia commands

Open the examples folder from Starter ZIP in Bash. Julia 1.10+. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://docs.julialang.org/en/v1/manual/command-line-interface/) · 30 commands

### Run the examples

**Change** · Average observed values. 3.0 from 2.

```bash
julia --startup-file=no missing.jl
```

**Change** · Broadcast a transformation. [0, 2, 4].

```bash
julia --startup-file=no scale.jl
```

**Change** · Choose a method by type. 8 then gogo.

```bash
julia --startup-file=no dispatch.jl
```

### Tools and runtime

**Check** · Identify the Julia executable selected for this shell.

```bash
julia --version
```

**Check** · Check the architecture before using native dependencies.

```bash
julia -e 'println(Sys.ARCH)'
```

**Check** · Locate the active environment file before changing dependencies.

```bash
julia -e 'println(Base.active_project())'
```

**Check** · Review direct dependencies in the current project.

```bash
julia --project=. -e 'using Pkg; Pkg.status()'
```

**Change** · Restore a trusted project from its manifest. This may download and build packages.

```bash
julia --project=. -e 'using Pkg; Pkg.instantiate()'
```

**Change** · Prepare local compilation caches before measuring application latency.

```bash
julia --project=. -e 'using Pkg; Pkg.precompile()'
```

**Change** · Run tests from a package project containing a test entry point.

```bash
julia --project=. -e 'using Pkg; Pkg.test()'
```

**Check** · Verify the number of threads selected at process startup.

```bash
julia -t 2 -e 'println(Threads.nthreads())'
```

**Check** · Keep index checks active during array debugging.

```bash
julia --check-bounds=yes scale.jl
```

### Inspect execution

**Check** · Reduce optimization for a quick comparison of compilation latency.

```bash
julia -O0 dispatch.jl
```

**Check** · Run the broadcast expression at a higher optimization level.

```bash
julia -O3 scale.jl
```

**Check** · Make deprecation warnings fail a compatibility check.

```bash
julia --depwarn=error missing.jl
```

**Check** · Minimize compilation for a short diagnostic run.

```bash
julia --compile=min dispatch.jl
```

**Check** · Produce plain terminal output for a text report.

```bash
julia --color=no missing.jl
```

**Check** · List the methods available after loading the dispatch example.

```bash
julia -e 'include("dispatch.jl"); println(methods(twice))'
```

**Check** · Inspect the element type selected by similar.

```bash
julia -e 'include("scale.jl"); println(eltype(out))'
```

**Check** · Compare a robust midpoint with the arithmetic mean.

```bash
julia -e 'using Statistics; println(median([3,1,7]))'
```

**Check** · Confirm matrix shape and dimension order before indexing.

```bash
julia -e 'println(size(reshape(1:6,2,3)))'
```

### Check individual files

**Check** · Average observed values. Inspect the parser representation without evaluating the program. Look for error nodes.

```bash
julia -e 'Meta.parseall(read("missing.jl", String)) |> dump'
```

**Check** · Broadcast a transformation. Inspect the parser representation without evaluating the program. Look for error nodes.

```bash
julia -e 'Meta.parseall(read("scale.jl", String)) |> dump'
```

**Check** · Choose a method by type. Inspect the parser representation without evaluating the program. Look for error nodes.

```bash
julia -e 'Meta.parseall(read("dispatch.jl", String)) |> dump'
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh missing.jl scale.jl dispatch.jl
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba missing.jl | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file scale.jl
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' dispatch.jl
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l missing.jl scale.jl dispatch.jl
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/missing.jl missing.jl
```

## Working examples

Open the examples folder from Starter ZIP in Bash. Julia 1.10+. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Average observed values

skipmissing filters absent observations lazily. Keep the observed count beside the mean so the result does not conceal how much input was missing. This sample contains at least one observation.

Save as `missing.jl`

```julia
using Statistics
values = [2, missing, 4]
observed = skipmissing(values)
println(mean(observed), " from ", count(!ismissing, values))
```

**Run**

```bash
julia --startup-file=no missing.jl
```

> **Expected result** · 3.0 from 2

### 2. Broadcast a transformation

Dotted operators apply subtraction and multiplication to each element. Assignment with a dot writes into the preallocated destination rather than replacing the original measurements.

Save as `scale.jl`

```julia
x = [10, 11, 12]
out = similar(x)
out .= (x .- 10) .* 2
println(out)
```

**Run**

```bash
julia --startup-file=no scale.jl
```

> **Expected result** · [0, 2, 4]

### 3. Choose a method by type

The more specific integer method doubles numeric input. A separate string method repeats text. Julia selects the method based on argument type, keeping both operations under the same name.

Save as `dispatch.jl`

```julia
twice(x::Integer) = 2x
twice(s::AbstractString) = repeat(s, 2)
println(twice(4))
println(twice("go"))
```

**Run**

```bash
julia --startup-file=no dispatch.jl
```

> **Expected result** · 8 then gogo

---

# Julia — Complete Cheat Sheet

> A practical reference for Julia numerical programming, multiple dispatch, array operations, packages, testing, performance, statistics and parallel computing. Examples use Julia 1.x conventions with optional packages identified explicitly.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [REPL scripts and project environments](#1-repl-scripts-and-project-environments)

2. [Numbers and type system](#2-numbers-and-type-system)

3. [Arrays and indexing](#3-arrays-and-indexing)

4. [Ranges and comprehensions](#4-ranges-and-comprehensions)

5. [Broadcasting and vector math](#5-broadcasting-and-vector-math)

6. [Tuples named tuples and dictionaries](#6-tuples-named-tuples-and-dictionaries)

7. [Strings characters and Unicode](#7-strings-characters-and-unicode)

8. [Control flow and scopes](#8-control-flow-and-scopes)

9. [Functions positional keywords and closures](#9-functions-positional-keywords-and-closures)

10. [Multiple dispatch](#10-multiple-dispatch)

11. [Structs parametric types and constructors](#11-structs-parametric-types-and-constructors)

12. [Nothing missing and error handling](#12-nothing-missing-and-error-handling)

13. [Linear algebra and factorizations](#13-linear-algebra-and-factorizations)

14. [Statistics and random sampling](#14-statistics-and-random-sampling)

15. [Packages and environments](#15-packages-and-environments)

16. [DataFrames and CSV data](#16-dataframes-and-csv-data)

17. [Plotting and numerical visualizations](#17-plotting-and-numerical-visualizations)

18. [Type stability and performance](#18-type-stability-and-performance)

19. [Views mutation and memory allocation](#19-views-mutation-and-memory-allocation)

20. [Tasks threads and distributed work](#20-tasks-threads-and-distributed-work)

21. [Testing modules and project hygiene](#21-testing-modules-and-project-hygiene)

---

## 1. REPL scripts and project environments

Julia is a general-purpose dynamic language designed for technical and high-performance computing. Its compiler specializes methods for argument types and may compile code during first execution. The REPL provides interactive evaluation; scripts can be run directly with julia filename.jl. Reproducible projects use a Project.toml describing dependencies and a Manifest.toml recording resolved versions where appropriate. Separate dependency setup from normal analysis execution. The semicolon can suppress output in the REPL, and # begins a line comment.


**Syntax and example**

```julia
x = 42
println("Hello, Julia: ", x)
typeof(x)
versioninfo()
# Shell: julia --project=. script.jl
```

**Interpretation and pitfalls.** Variables bind names to values, and assignment does not require a type declaration. A first call may include compilation latency; distinguish startup time from steady-state work. versioninfo reports useful environment details. Activate the intended project before loading packages.

**Practice and self-check.** Save a script that prints an arithmetic result, execute it from a terminal, and record Julia's version. Re-run with --project=. and compare the environment used.



## 2. Numbers and type system

Julia provides machine integers such as Int32 and Int64, unsigned types, arbitrary-precision BigInt, floating types Float32 and Float64, BigFloat, rational numbers and complex numbers. Int corresponds to the natural machine integer size of the platform. Values have concrete runtime types and types form hierarchical relationships. Numeric operations can promote operands to a common suitable type, but not all conversions are lossless. Fixed-width integer arithmetic can wrap, while arbitrary-precision arithmetic uses additional memory and computation.


**Syntax and example**

```julia
typeof(42)
typeof(3.0)
7 ÷ 3
7 / 3
1//3 + 1//6
big(2)^100
abs(3 + 4im)
```

**Interpretation and pitfalls.** Integer division yields two, ordinary division produces a floating quotient, rational addition gives 1//2, and the complex magnitude equals five. BigInt avoids ordinary fixed-width wrap but is not free. Julia uses im for the imaginary unit.

**Practice and self-check.** Compare typemax(Int)+1 with big(typemax(Int))+1. Use Rational for exact simple fractions and compare with floating approximations. Explain why big(0.1) does not automatically recover an exact decimal rational.



## 3. Arrays and indexing

Julia arrays are mutable collections with element types and dimensional shapes. Ordinary Array indexing starts at one and uses column-major order. Vector{T} is a one-dimensional array and Matrix{T} is a two-dimensional array. Colon selects all indices of a dimension, while end denotes a last index in indexing expressions. length counts elements and size reports dimensions. Some specialized array types support nonstandard axes, so generic array functions should prefer eachindex or axes where appropriate.


**Syntax and example**

```julia
A = [1 2 3; 4 5 6]
A[2,3]
A[:,2]
A[end]
size(A)
vec(A)
axes(A)
```

**Interpretation and pitfalls.** The first value is six, the second is [2,5], and vec(A) traverses column-major order. An ordinary slice creates a copy in many common cases; a view can share storage. Do not confuse the vector [1,2] with a 1-by-2 matrix [1 2].

**Practice and self-check.** Construct a 3-by-2 matrix and predict its linear traversal. Extract a column and modify it, then compare whether the original changes with an ordinary slice versus a view.



## 4. Ranges and comprehensions

A range compactly describes a regularly spaced sequence without necessarily storing all elements. Julia's start:stop and start:step:stop construct common ranges. range supports explicit endpoints and length. Comprehensions construct collections by evaluating expressions over iterators, with optional filters. Generator expressions can avoid allocating full intermediate arrays when consumed by reductions. Use range endpoints and integer counts carefully, particularly for empty ranges or floating increments.


**Syntax and example**

```julia
r = 1:2:9
collect(r)
t = range(0, 1; length=101)
squares = [i^2 for i in 1:5]
odds = [i for i in 1:10 if isodd(i)]
sum(i^2 for i in 1:5)
```

**Interpretation and pitfalls.** squares is [1,4,9,16,25] and the sum is 55. A range's displayed values may hide floating-point representation details. Comprehensions with multiple generators can produce multidimensional arrays or flattened sequences depending on syntax.

**Practice and self-check.** Generate an array of sine values over a specified interval and check its size. Compare sum of a comprehension versus sum of a generator using a suitably large but manageable count.



## 5. Broadcasting and vector math

Julia dots express broadcasting: f.(x) applies a function elementwise, and dotted operators such as .+, .* and .^ operate across compatible shapes. Broadcasting can fuse nested dotted operations into a single loop, reducing temporary allocations. Ordinary * performs appropriate scalar or linear algebra multiplication rather than generic elementwise multiplication. Dimensions of length one may expand under broadcasting rules. Dotted assignment writes into existing storage when its destination supports mutation.


**Syntax and example**

```julia
x = collect(1.0:5.0)
y = sin.(x) .+ x.^2
out = similar(x)
@. out = sin(x) + x^2
A = [1 2; 3 4]
A*A
A.*A
```

**Interpretation and pitfalls.** @. inserts dots into eligible operations within its expression; use care around calls intended to operate on a whole object. A*A is [7 10;15 22], whereas A.*A squares entries. Broadcast fusion does not necessarily make every formula numerically equivalent to an alternative algorithm.

**Practice and self-check.** Compare y and out using isapprox. Add a column-shaped array to a row-shaped array with broadcasting and verify the result dimensions. Explain why A.^2 and A^2 differ.



## 6. Tuples named tuples and dictionaries

Tuples are immutable sequences useful for returning several values. NamedTuples associate field names with values while remaining immutable. Dict stores key-value associations and allows mutation; Set represents unique elements. Element types can be constrained for collections to improve clarity and performance. Use get for a default when missing keys are expected and haskey to distinguish absence. Avoid relying on an unspecified dictionary iteration order as business ordering.


**Syntax and example**

```julia
pair = (10, 20)
point = (x=3.0, y=4.0)
point.x
d = Dict("A"=>10, "B"=>20)
d["A"] = 12
get(d, "C", 0)
Set([1,2,2,3])
```

**Interpretation and pitfalls.** A named tuple field is accessible by dot syntax. A tuple with one element uses a trailing comma such as (42,). Dictionary indexing of a missing key throws KeyError, whereas get returns the supplied default. Distinguish mutable objects stored within immutable tuples from immutable bindings themselves.

**Practice and self-check.** Count occurrences of strings using Dict and get. Return count and average as a named tuple. Convert duplicate numeric values into a set and test membership with in.



## 7. Strings characters and Unicode

Julia String values represent UTF-8 text. Char represents a Unicode character, not necessarily a complete user-perceived grapheme cluster. String indices correspond to code-unit positions and only valid character boundaries may be used for ordinary character indexing. length counts characters, ncodeunits counts code units, and eachindex or iteration can traverse valid positions. String interpolation uses dollar syntax; concatenation commonly uses * or string. Use parsing rather than evaluation to convert untrusted numeric text.


**Syntax and example**

```julia
s = "AΩ🙂"
length(s)
ncodeunits(s)
collect(s)
for c in s
    println(c)
end
tryparse(Int, "42")
tryparse(Int, "invalid")
```

**Interpretation and pitfalls.** Three scalar characters are represented by seven UTF-8 bytes here. Accessing an arbitrary byte offset as a character index may fail. tryparse returns nothing for invalid numeric text; parse throws in corresponding cases. A string's visible width can differ from its character count.

**Practice and self-check.** Compare indexing of an ASCII string and a multibyte text string. Use nextind to move between valid positions. Design a function that returns an explicit error if numeric parsing fails.



## 8. Control flow and scopes

Julia supports if/elseif/else expressions, for and while loops, break, continue and short-circuit logical operators. Conditions must be boolean values, not arbitrary numbers. if itself returns the value of the selected branch and the ternary operator expresses compact choices. Loops and compound scopes interact with variable visibility; REPL soft-scope behavior differs from some file contexts. Put substantial computational code inside functions to simplify scope reasoning and improve specialization.


**Syntax and example**

```julia
function sum_even(n)
    total = 0
    for i in 1:n
        if iseven(i)
            total += i
        end
    end
    return total
end
sum_even(10)
```

**Interpretation and pitfalls.** The result is 30. The range 1:0 is empty in Julia, unlike some languages. Use && to guard evaluation when a right-side expression depends on a valid left-side condition. Never assume a broadcast boolean mask is suitable as a scalar if condition.

**Practice and self-check.** Implement a loop summing only positive finite values and compare with a generator-based sum. Test empty and singleton arrays, then verify behavior on NaN values.



## 9. Functions positional keywords and closures

Julia functions can be defined with long-form function/end syntax, short assignment syntax and anonymous expressions. The final expression supplies the return value unless an explicit return changes control flow. Positional arguments select methods; keyword arguments commonly configure optional behavior. Keyword parameters appear after a semicolon in definitions. Closures capture referenced variables and can serve as callbacks. Functions that modify an argument conventionally use names ending in !, although this is a convention rather than automatic enforcement.


**Syntax and example**

```julia
square(x) = x*x
function affine(x; scale=1, offset=0)
    scale*x + offset
end
affine(3; scale=2, offset=4)
map(x -> x^2, [1,2,3])
```

**Interpretation and pitfalls.** affine returns ten. Positional type annotations normally constrain method applicability, while a return type annotation can request conversion. Avoid unnecessary annotations on argument types when generic code is appropriate; they do not automatically make code faster.

**Practice and self-check.** Write a function returning minimum and maximum as a named tuple. Define an in-place scaling function scale! and test whether it modifies an existing array rather than allocating a replacement.



## 10. Multiple dispatch

Multiple dispatch chooses among methods based on the types of all positional arguments. A generic function can contain methods specializing different combinations of argument types, which makes interfaces extensible across packages. Abstract types describe families of values, concrete types describe instantiable representations, and parametric types express type relationships. Avoid restricting generic mathematical functions to Float64 when they can naturally accept other numeric types. Ambiguous overlapping methods require a more specific method or redesigned signatures.


**Syntax and example**

```julia
describe(x::Integer) = "integer"
describe(x::AbstractFloat) = "floating point"
describe(x::AbstractString) = "text"
describe(42)
describe(3.0)
methods(describe)
```

**Interpretation and pitfalls.** The first two calls select different methods. Dispatch uses types, not arbitrary values; separate value-dependent behavior normally uses conditional code or suitable type-level representation. Do not define unrelated methods on functions and types you do not own without understanding extension conventions.

**Practice and self-check.** Add a method for a custom type, then inspect methods. Define a generic fallback and verify more specific suitable methods take precedence.



## 11. Structs parametric types and constructors

struct defines an immutable composite type, and mutable struct permits changes to its fields. Immutability of a struct does not imply that mutable objects referenced by its fields are frozen. Fields can have declared types, including type parameters. Concrete field types can help specialization, while abstract fields may introduce runtime dispatch or boxing. Constructors establish valid initial state and may convert fields according to defined rules.


**Syntax and example**

```julia
struct Point{T<:Real}
    x::T
    y::T
end
p = Point(3.0, 4.0)
distance(p::Point) = hypot(p.x, p.y)
distance(p)
typeof(p)
```

**Interpretation and pitfalls.** The result is five and p is Point{Float64}. A constructor inferred from two arguments may require matching parameter types; define an outer constructor using promotion if mixed numeric types should be supported. Use mutable struct only when field reassignment is desired.

**Practice and self-check.** Add a constructor accepting mixed real inputs through promote. Create Point(3,4.0) and verify the new constructor selects a consistent representation. Demonstrate why p.x cannot be reassigned.



## 12. Nothing missing and error handling

nothing represents the singleton value of Nothing, commonly used for absence or a procedure-like result. missing represents an unknown data value and can propagate through operations. NaN is a floating-point value and differs from both. Julia provides try/catch/finally, throw, error and assertions. Expected missing data should not automatically be treated as an exceptional program failure. Use explicit contracts for error handling and avoid catching every exception simply to return a plausible result.


**Syntax and example**

```julia
x = [1, missing, 3]
sum(x)
sum(skipmissing(x))
ismissing(x[2])
coalesce(missing, 0)
tryparse(Int, "bad") === nothing
isfinite(NaN)
```

**Interpretation and pitfalls.** The ordinary sum returns missing; skipmissing omits missing elements and yields four. Coalescing to zero changes the dataset and should be justified. Missing equality can return missing rather than true or false, so use ismissing or isequal when required.

**Practice and self-check.** Compute an available-case mean with Statistics.mean(skipmissing(x)) after importing Statistics. Define behavior when all observations are missing. Test a malformed user input and return a distinct error or nothing.



## 13. Linear algebra and factorizations

The LinearAlgebra standard library provides matrix operations, norms, factorizations, eigenvalue computations and more. Use backslash to solve linear systems rather than constructing an explicit inverse. Numerical accuracy depends on conditioning and the representation of inputs. Symmetric or Hermitian wrappers can communicate structure to appropriate algorithms, but ensure the data actually satisfies the intended mathematical property. Use residuals and reference cases to verify calculations.


**Syntax and example**

```julia
using LinearAlgebra
A = [2.0 1.0; 1.0 3.0]
b = [4.0, 7.0]
x = A \ b
norm(A*x-b)
F = lu(A)
F \ b
eigvals(Symmetric(A))
```

**Interpretation and pitfalls.** The solution is approximately [1,2]. The apostrophe is adjoint and may conjugate complex entries; transpose does not conjugate. For rectangular or rank-deficient systems, review solver semantics and tolerances. An exact-looking zero residual does not eliminate conditioning concerns.

**Practice and self-check.** Compare solutions on a well-conditioned and nearly singular matrix. Reuse a factorization for two right-hand sides and check residuals. Explain the advantage of avoiding repeated factorization.



## 14. Statistics and random sampling

Julia's Statistics and Random standard libraries supply selected basic statistics and random-number facilities. mean and median summarize location, std and var summarize spread, and cor estimates correlation where applicable. Random number generators should be seeded or supplied explicitly for reproducible experiments. Statistical simulations depend on model assumptions, adequate sample sizes and appropriate handling of missing data. Reproducibility across language or library versions may require saved random inputs rather than only a seed.


**Syntax and example**

```julia
using Statistics, Random
rng = MersenneTwister(123)
x = 10 .+ 2 .* randn(rng, 10000)
mean(x)
std(x)
median(x)
mean(rand(rng, 10000) .< 0.4)
```

**Interpretation and pitfalls.** The simulated mean and standard deviation should be near 10 and 2, and the empirical proportion near 0.4. std normally uses sample correction unless configured otherwise. Statistical association alone does not establish causal effects.

**Practice and self-check.** Re-run with a fresh generator of the same seed and compare results. Increase sample size and examine typical sampling variation rather than requiring the empirical result to equal the theoretical expectation.



## 15. Packages and environments

Julia's Pkg standard library manages dependencies, environments and registries. Project.toml identifies direct dependencies and compatibility requirements, while Manifest.toml describes a resolved environment. Activating a project changes the environment used for package resolution; instantiate makes required dependencies available for the recorded environment. The REPL package mode begins with ] and accepts commands such as add and status. Avoid executing unreviewed third-party code or automatically installing packages during every program run.


**Syntax and example**

```julia
using Pkg
Pkg.activate(".")
Pkg.instantiate()
Pkg.status()
# One-time setup when needed:
# Pkg.add(["CSV", "DataFrames"])
```

**Interpretation and pitfalls.** instantiate assumes an appropriate project/environment file or creates the required environment state according to the context. Record selected dependency versions and Julia version when reproducibility matters. Package precompilation and artifacts can affect startup and require platform-specific resources.

**Practice and self-check.** Create an isolated project, add CSV and DataFrames, and inspect its project file. Recreate the environment in a separate directory using recorded configuration and verify an example runs.



## 16. DataFrames and CSV data

DataFrames.jl represents tabular data with named columns and supports filtering, transformations, joins, grouping and aggregation. CSV.jl reads and writes delimited data. Explicitly preserve identifier types and missing conventions; automatic inference may convert leading-zero codes to numeric values. Select the intended rows and columns without assuming all values share a homogeneous numeric type. Joins require attention to key uniqueness and possible row multiplication.


**Syntax and example**

```julia
using DataFrames, CSV, Statistics
df = DataFrame(group=["A","A","B"], score=[12,15,18])
df.passed = df.score .>= 15
combine(groupby(df, :group), :score => mean => :average)
CSV.write("results.csv", df)
restored = CSV.read("results.csv", DataFrame)
```

**Interpretation and pitfalls.** The group averages are 13.5 and 18. df[!, :score] can provide the underlying column, while df[:, :score] generally copies it. Distinguish an in-place transformation from a newly returned table. Missing comparisons require deliberate treatment.

**Practice and self-check.** Filter rows of group A with score at least 15 and verify exactly one row. Join with a group lookup table, test duplicate keys, and validate row count after the join.



## 17. Plotting and numerical visualizations

Julia has several optional plotting ecosystems. Plots.jl supplies a common plotting interface and multiple backends, while Makie provides different capabilities for rich visualization. Use meaningful axes and units, and maintain consistent input lengths. A plot should show a relationship appropriate to the data rather than imply a continuous progression between unrelated categories. Record plotting package and backend choices for reproducibility, especially when exporting figures on headless systems.


**Syntax and example**

```julia
using Plots
t = range(0, 2π; length=200)
p = plot(t, sin.(t); label="sin", xlabel="Angle (rad)", ylabel="Value")
plot!(p, t, cos.(t); label="cos", linestyle=:dash)
savefig(p, "trigonometry.png")
```

**Interpretation and pitfalls.** plot! mutates the plot object according to the package's interface. A range can serve directly as x values without materializing a separate vector. Rendering depends on installed backend and environment support.

**Practice and self-check.** Generate a scatter plot of paired measurements and a histogram of residuals. Use explicit plot objects and export both figures to a designated output location.



## 18. Type stability and performance

Julia specializes methods based on argument types. Performance is often improved by function barriers, concrete container element types, avoiding untyped mutable globals in hot code, and minimizing unnecessary allocations. Type stability is the ability to infer a suitably concrete result type from argument types. Check correctness before optimization and examine compiler diagnostics when necessary. Benchmark steady-state execution separately from compilation and data preparation.


**Syntax and example**

```julia
function sumsq(x)
    s = zero(eltype(x))
    for v in x
        s += v*v
    end
    s
end
x = rand(1000)
@time sumsq(x)
@code_warntype sumsq(x)
```

**Interpretation and pitfalls.** This expects a usable numeric element type and may overflow for fixed-width integers. @time on the first call includes compilation costs. BenchmarkTools provides @btime with interpolation to benchmark existing inputs more reliably when installed. Avoid @inbounds until indexing safety is established.

**Practice and self-check.** Compare a loop with sum(abs2,x) for real numbers, verify approximate equality, then benchmark warmed calls. Inspect allocation counts and separately measure input generation.



## 19. Views mutation and memory allocation

Ordinary assignment of a mutable Julia array binds another name to the same object rather than copying data. copy creates a shallow copy, deepcopy attempts recursive copying, and view can reference part of existing storage without allocating a separate array of elements. An exclamation-mark function name conventionally suggests mutation. Aliasing matters when a function modifies arrays that may share storage, and some algorithms require nonoverlapping input and output.


**Syntax and example**

```julia
a = [1,2,3,4]
b = a
b[1] = 10
c = copy(a)
c[1] = 99
v = @view a[2:3]
v .= 0
a
```

**Interpretation and pitfalls.** The result is [10,0,0,4]. b shares a, while c has independent element storage for this numeric array. A view retains a reference to its parent and may have noncontiguous access patterns. Some computations on copied contiguous data can be faster than repeated strided access, so measure.

**Practice and self-check.** Create a matrix and modify its column view. Compare with a copied slice. Document which functions mutate arguments and whether overlapping views are accepted.



## 20. Tasks threads and distributed work

Julia supports cooperative tasks, multithreading and distributed processes. Tasks can be scheduled around I/O and other yielding operations; threads may execute work concurrently on multiple CPU cores. Distributed workers have independent process memory and require explicit data movement and code availability. Shared mutation can cause races unless partitioned or synchronized. Parallelizing a reduction requires a safe accumulation design and may change floating-point summation order.


**Syntax and example**

```julia
function square_all(x)
    y = similar(x)
    Threads.@threads for i in eachindex(x)
        y[i] = x[i]^2
    end
    y
end
Threads.nthreads()
square_all([1,2,3,4])
```

**Interpretation and pitfalls.** The example assigns a distinct output element per iteration, assuming ordinary independent array elements. It returns [1,4,9,16]. Configure thread count when launching Julia as appropriate. Do not use a single unprotected shared accumulator in a threaded loop.

**Practice and self-check.** Compare serial and threaded output for large numeric arrays and several configured thread counts. Include allocation and memory bandwidth in interpretation. Implement a safe partitioned reduction and verify numerical tolerance.



## 21. Testing modules and project hygiene

Modules define namespaces and help organize reusable code. export identifies names made available by using; import supports explicit access or method extension under language rules. The Test standard library provides @test, @testset and exception assertions. Good tests cover empty inputs, wrong types, numerical edge cases, expected errors and interoperability. Avoid relying on global mutable state, unseeded randomness or external services for basic unit tests.


**Syntax and example**

```julia
using Test
@testset "arithmetic" begin
    @test 2 + 3 == 5
    @test sqrt(2)^2 ≈ 2
    @test_throws ArgumentError parse(Int, "bad")
end
```

**Interpretation and pitfalls.** Approximate comparison uses ≈, related to isapprox; choose explicit tolerances when units or scales demand them. A package normally organizes implementation under src and automated tests under test. Pkg.test runs package tests in the corresponding configured environment.

**Practice and self-check.** Create a small module exporting a sum function and test it with integers, floats and an empty vector. Record supported input types and intentionally unsupported cases.



## Further reading

- Julia language manual, Base and standard library documentation.
- Package documentation for DataFrames.jl, CSV.jl, Plots.jl, BenchmarkTools.jl and other optional packages mentioned.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
