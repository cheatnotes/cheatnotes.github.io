# MATLAB · CLI and examples

## MATLAB commands

Open the examples folder from Starter ZIP in Bash. MATLAB R2021a+ with the matlab executable on PATH and an active license. Start in the examples directory. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://www.mathworks.com/help/matlab/ref/matlablinux.html) · 30 commands

### Run the examples

**Change** · Ignore missing observations. 3.0 from 2.

```bash
matlab -batch "run('observed.m')"
```

**Change** · Fit a straight line. slope 2.0 intercept 1.0.

```bash
matlab -batch "run('linefit.m')"
```

**Change** · Center each column. 0 0.

```bash
matlab -batch "run('centers.m')"
```

### Tools and runtime

**Check** · Read the actual running release before opening a shared project.

```bash
matlab -batch "disp(version)"
```

**Check** · Inventory installed product versions. Availability also depends on licensing.

```bash
matlab -batch "ver"
```

**Check** · Check the platform used for compiled extensions.

```bash
matlab -batch "disp(computer)"
```

**Check** · Confirm the working directory selected at startup.

```bash
matlab -batch "disp(pwd)"
```

**Check** · Look for a shadowed function if built-in calculations behave unexpectedly.

```bash
matlab -batch "disp(which('mean'))"
```

**Check** · Check whether the script is discoverable without running it.

```bash
matlab -batch "disp(exist('linefit.m','file'))"
```

**Check** · Review matrix left division and its dimension requirements.

```bash
matlab -batch "help mldivide"
```

**Check** · Inspect available fonts when diagnosing figure rendering on a desktop installation.

```bash
matlab -batch "disp(listfonts)"
```

**Check** · Inspect double precision spacing near one before setting numerical tolerances.

```bash
matlab -batch "disp(eps(1))"
```

### Numerical checks

**Check** · Make the process fail if missing-value handling changes the expected average.

```bash
matlab -batch "observed; assert(avg==3)"
```

**Check** · Check the residual with a floating-point tolerance instead of exact equality.

```bash
matlab -batch "linefit; assert(norm(A*b-y)<1e-10)"
```

**Check** · Check both centered columns on this integer fixture.

```bash
matlab -batch "centers; assert(all(residual==0))"
```

**Check** · Review variable dimensions and memory usage after the script runs.

```bash
matlab -batch "linefit; whos"
```

**Check** · Verify the requested matrix dimensions before applying multiplication.

```bash
matlab -batch "disp(size(reshape(1:6,2,3)))"
```

**Check** · Check an inclusive sequence with a non-unit stride.

```bash
matlab -batch "disp(1:2:9)"
```

**Check** · Report one-based positions matching a condition.

```bash
matlab -batch "disp(find([2 0 5]>0))"
```

**Change** · Persist only the fitted coefficients in a dedicated local MAT file.

```bash
matlab -batch "linefit; save('fit.mat','b')"
```

**Check** · Read the trusted local result into a structure without adding all variables to the workspace.

```bash
matlab -batch "s=load('fit.mat'); disp(s.b)"
```

### Check individual files

**Check** · Ignore missing observations. Review MATLAB Code Analyzer diagnostics without running the example.

```bash
matlab -batch "checkcode('observed.m')"
```

**Check** · Fit a straight line. Review MATLAB Code Analyzer diagnostics without running the example.

```bash
matlab -batch "checkcode('linefit.m')"
```

**Check** · Center each column. Review MATLAB Code Analyzer diagnostics without running the example.

```bash
matlab -batch "checkcode('centers.m')"
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh observed.m linefit.m centers.m
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba observed.m | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file linefit.m
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' centers.m
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l observed.m linefit.m centers.m
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/observed.m observed.m
```

## Working examples

Open the examples folder from Starter ZIP in Bash. MATLAB R2021a+ with the matlab executable on PATH and an active license. Start in the examples directory. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Ignore missing observations

The omitnan option removes missing values from the mean calculation. Count observed elements independently so the reader can distinguish a small sample from a complete one.

Save as `observed.m`

```matlab
x = [2 NaN 4];
avg = mean(x, 'omitnan');
fprintf('%.1f from %d\n', avg, nnz(~isnan(x)));
```

**Run**

```bash
matlab -batch "run('observed.m')"
```

> **Expected result** · 3.0 from 2

### 2. Fit a straight line

Stack a constant column next to the predictor. Left division solves the overdetermined system by least squares. The order of the two columns determines the order of the slope and intercept.

Save as `linefit.m`

```matlab
x = (1:4)';
y = [3; 5; 7; 9];
A = [x ones(size(x))];
b = A \ y;
fprintf('slope %.1f intercept %.1f\n', b(1), b(2));
```

**Run**

```bash
matlab -batch "run('linefit.m')"
```

> **Expected result** · slope 2.0 intercept 1.0

### 3. Center each column

The second argument to mean selects the first dimension and produces one mean per column. Implicit expansion subtracts the row from every observation. Sum each column as a consistency check.

Save as `centers.m`

```matlab
A = [1 10; 3 20; 5 30];
centered = A - mean(A, 1);
residual = sum(centered, 1);
fprintf('%g %g\n', residual);
```

**Run**

```bash
matlab -batch "run('centers.m')"
```

> **Expected result** · 0 0

---

# MATLAB — Complete Cheat Sheet

> Numerical programming with MATLAB, emphasizing arrays, linear algebra, plotting, algorithms, data import, testing and toolboxes. MATLAB is a proprietary product; toolbox and release requirements vary.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Workspace and execution](#1-workspace-and-execution)

2. [Numerical types](#2-numerical-types)

3. [Array constructors and indexing](#3-array-constructors-and-indexing)

4. [Vector creation and shape](#4-vector-creation-and-shape)

5. [Elementwise versus matrix operations](#5-elementwise-versus-matrix-operations)

6. [Logical masks and selection](#6-logical-masks-and-selection)

7. [Strings cells and structures](#7-strings-cells-and-structures)

8. [Control flow](#8-control-flow)

9. [Functions anonymous functions and scope](#9-functions-anonymous-functions-and-scope)

10. [Linear systems and decompositions](#10-linear-systems-and-decompositions)

11. [Eigenvalues singular values and sparse matrices](#11-eigenvalues-singular-values-and-sparse-matrices)

12. [Descriptive statistics and missing data](#12-descriptive-statistics-and-missing-data)

13. [Plotting and graphics](#13-plotting-and-graphics)

14. [Tables and imported data](#14-tables-and-imported-data)

15. [Numerical integration and root finding](#15-numerical-integration-and-root-finding)

16. [Ordinary differential equations](#16-ordinary-differential-equations)

17. [Random values simulations and reproducibility](#17-random-values-simulations-and-reproducibility)

18. [Testing errors and debugging](#18-testing-errors-and-debugging)

19. [Performance and project organization](#19-performance-and-project-organization)

20. [Symbolic and domain-specific toolboxes](#20-symbolic-and-domain-specific-toolboxes)

---

## 1. Workspace and execution

MATLAB is an interactive numerical computing environment and language. The command window evaluates expressions, scripts contain ordered statements, and functions define interfaces for reusable computations. The workspace holds names and values; the path determines where MATLAB searches for functions. A reproducible project should not depend on objects left over from a prior interactive session. Explicit inputs and outputs make functions easier to test than scripts that implicitly assume variables already exist.


**Syntax and example**

```matlab
x = 42;
disp(x)
whos
help mean
which mean -all
clear x
```

**Interpretation and pitfalls.** A semicolon suppresses normal result display but does not prevent execution. Use clear selectively; repeatedly clearing the entire workspace is unnecessary in ordinary functions. which can reveal a locally defined function shadowing a built-in or toolbox function.

**Practice and self-check.** Save a script with two variables and a computed result. Run it in a fresh session. Rename a user function that conflicts with a built-in and verify resolution using which.



## 2. Numerical types

MATLAB numeric literals generally start as double precision floating-point values. Other types include single, signed and unsigned fixed-width integers, logical, char and string. A complex value has real and imaginary components. Type conversion can change precision and range; integer operations can have saturation and conversion behavior unlike floating-point operations. Use class, isa, isreal and whos to inspect values, and choose explicit types when implementing binary formats or memory-intensive calculations.


**Syntax and example**

```matlab
a = 42;
b = single(42);
c = int32(42);
z = 3 + 4i;
class(a)
abs(z)
real(z)
imag(z)
```

**Interpretation and pitfalls.** abs(z) equals five. Do not assume all variables are scalars: even a scalar is a 1-by-1 array. Avoid overwriting i or j when using them for complex literals; 1i is explicit.

**Practice and self-check.** Inspect the byte sizes of double, single and int32 arrays containing 100 elements. Verify abs(3+4i)==5 and calculate its phase using angle.



## 3. Array constructors and indexing

Brackets construct numeric arrays, commas or spaces separate columns, and semicolons separate rows. MATLAB indexes from one and stores ordinary arrays in column-major order. A colon selects all entries in a dimension or generates a range. The end keyword means the last index along a dimension in indexing expressions. Linear indexing traverses columns before moving to the next column. Confirm array size and shape at boundaries of a calculation.


**Syntax and example**

```matlab
A = [1 2 3; 4 5 6];
A(2,3)
A(:,2)
A(1,end)
A(2:4)
size(A)
numel(A)
```

**Interpretation and pitfalls.** A(2,3) is six and A(:,2) is [2;5]. A(2:4) follows column-major order, producing [4 2 5]. An out-of-range read errors; indexed assignment may expand an array with appropriate default values.

**Practice and self-check.** Predict A(:) and compare it with reshape(A,[],1). Extract the last two columns without hard-coding the total number of columns.



## 4. Vector creation and shape

The colon syntax start:step:stop constructs evenly spaced values approximately when floating point is involved. linspace produces a requested number of samples with specified endpoints. zeros, ones, eye and rand construct common arrays. A row vector has size 1-by-n and a column vector has size n-by-1. Separate length, which returns the largest dimension, from numel, which counts all elements, and size, which gives dimension sizes.


**Syntax and example**

```matlab
t = 0:0.1:1;
x = linspace(0, 2*pi, 100);
M = zeros(3,4);
I = eye(3);
col = (1:5).';
size(col)
numel(M)
```

**Interpretation and pitfalls.** Floating steps may not produce an exact final value with colon; use linspace when endpoint inclusion is important. The dot transpose operator .' does not conjugate complex values, whereas ' is conjugate transpose.

**Practice and self-check.** Create 101 samples including both endpoints of the interval [0,1]. Preallocate an output column with the same number of elements and check its shape.



## 5. Elementwise versus matrix operations

Matrix operations follow linear algebra rules. The * operator performs matrix multiplication when both operands are nonscalar, while .* multiplies corresponding elements. Likewise ./ and .^ are elementwise division and powers. The / and backslash operators solve matrix equations in appropriate cases. Implicit expansion in modern MATLAB allows dimensions of size one to expand against compatible arrays; it does not make incompatible shapes mathematically equivalent.


**Syntax and example**

```matlab
A = [1 2;3 4];
B = [2 0;1 2];
A*B
A.*B
A.^2
A + [10 20]
```

**Interpretation and pitfalls.** A*B is [4 4;10 8], while A.*B is [2 0;3 8]. The final addition expands the row across both rows. A^2 means A*A for this square matrix, whereas A.^2 squares individual entries.

**Practice and self-check.** Calculate both products by hand and compare with MATLAB. Form an outer sum of column vector (1:3).' and row vector 10:10:40, checking for a 3-by-4 result.



## 6. Logical masks and selection

Relational operators produce logical arrays; ~= is not equal. Elementwise logical operators & and | combine masks, while && and || are short-circuit scalar operators. Logical indexing selects entries matching a mask and permits replacement without manually enumerating indices. find returns matching linear indices or row and column subscripts depending on outputs. Distinguish missing numeric values, which require isnan or ismissing where appropriate, from zero measurements.


**Syntax and example**

```matlab
x = [3 NaN 8 -1 12];
mask = isfinite(x) & x >= 5;
selected = x(mask);
idx = find(mask);
x(x < 0) = 0;
any(mask)
all(mask)
```

**Interpretation and pitfalls.** The selected values are 8 and 12. NaN comparisons generally return false, so explicitly account for missingness. Logical masks must be compatible with the intended indexing dimensions; avoid accidental flattening when selecting rows.

**Practice and self-check.** Given a two-column matrix, filter entire rows based on finite positive values in its second column. Verify the output preserves both columns and the expected order.



## 7. Strings cells and structures

String arrays support text values with double quotes, whereas single quotes create character arrays. Cell arrays store heterogeneous contents and use braces to extract contents, parentheses to select cells. Structures group named fields and can form arrays of records. These types are useful for metadata, while tables usually suit rectangular heterogeneous data. Convert external text to numeric values with explicit validation rather than assuming a text field contains a number.


**Syntax and example**

```matlab
s = ["alpha","beta"];
C = {42, "sensor", [1 2 3]};
C{3}
C(3)
p = struct("name","A","value",2.5);
p.value
n = str2double(["3.5","unknown"]);
```

**Interpretation and pitfalls.** C{3} returns a numeric array, while C(3) returns a one-element cell array. The invalid text conversion produces NaN. Do not confuse character array indexing with extracting the nth string from a string array.

**Practice and self-check.** Create a struct with fields id, unit and readings. Compute the mean of its readings and write it back as a new field. Check the type of each field.



## 8. Control flow

MATLAB provides if, elseif, else, switch, for, while, break and continue. Code blocks terminate with end. Conditions should be clearly scalar or explicitly reduced with any/all to reflect the intended decision. For loops iterate over columns of their supplied array, which matters when the loop expression is not a simple row range. Preallocation prevents repeated relocation of growing arrays, especially for large numeric loops.


**Syntax and example**

```matlab
x = 1:5;
y = zeros(size(x));
for k = 1:numel(x)
    if mod(x(k),2) == 0
        y(k) = x(k)^2;
    else
        y(k) = -x(k);
    end
end
disp(y)
```

**Interpretation and pitfalls.** The output is [-1 4 -3 16 -5]. Use vectorized operations when they express the calculation clearly, but loops are valid and can be efficient. Ensure while-loop termination and avoid unintentionally using a matrix as a scalar decision.

**Practice and self-check.** Reimplement the example with a logical mask and elementwise operations. Test an empty array and an array with a single element.



## 9. Functions anonymous functions and scope

A MATLAB function has explicit input and output arguments and a local workspace. A primary function saved in its own file normally uses the same name as the file. Functions can return multiple outputs. Anonymous functions use @ followed by parameter names and an expression; function handles can be passed to numerical algorithms. Check inputs with arguments blocks or validation functions as appropriate to the target release.


**Syntax and example**

```matlab
% Save as stats2.m
function [m, s] = stats2(x)
    m = mean(x(:));
    s = std(x(:));
end
% In the command window: [m,s] = stats2([1 2 3]);
% Example handle: f = @(x) x.^2 + 1;
```

**Interpretation and pitfalls.** Ordinary function variables are local. Anonymous functions capture referenced workspace values under MATLAB's rules. A handle for a scalar numerical function may need elementwise operators if it will be called on vector inputs.

**Practice and self-check.** Use f([1 2 3]) and expect [2 5 10]. Add a check requiring a nonempty numeric input in stats2 and verify errors with invalid data.



## 10. Linear systems and decompositions

For a system Ax=b, use the backslash operator A\b rather than computing inv(A)*b. MATLAB chooses suitable numerical methods for many common matrix properties. A rectangular system may be treated as a least-squares or related problem depending on shape and rank. Numerical conditioning determines sensitivity to errors; a tiny residual alone does not ensure a highly accurate solution for an ill-conditioned system. Use residuals, rank estimates and condition diagnostics thoughtfully.


**Syntax and example**

```matlab
A = [2 1;1 3];
b = [4;7];
x = A\b;
norm(A*x-b)
cond(A)
[L,U,P] = lu(A);
[Q,R] = qr(A);
```

**Interpretation and pitfalls.** The exact solution is [1;2]. LU with three outputs satisfies P*A=L*U for this dense case. QR uses orthogonal or unitary factors and is useful for least-squares computations. Matrix properties and algorithms differ for sparse or complex inputs.

**Practice and self-check.** Perturb b slightly and observe how x changes; compare a poorly conditioned matrix. Verify norm(P*A-L*U) is small relative to an appropriate scale.



## 11. Eigenvalues singular values and sparse matrices

Eigenvalues describe directions preserved by a square linear transformation up to scaling. Singular values apply to rectangular as well as square matrices and are important for rank approximation and conditioning. Sparse matrices store selected nonzero entries and can greatly reduce memory for structured problems. Use sparse operations and appropriate iterative or direct solvers; converting a large sparse object to full may exhaust available memory.


**Syntax and example**

```matlab
A = [2 1;1 2];
[V,D] = eig(A);
[U,S,W] = svd(A);
norm(A*V-V*D)
norm(A-U*S*W')
Sdiag = spdiags(ones(1000,1),0,1000,1000);
nnz(Sdiag)
```

**Interpretation and pitfalls.** Eigenvector order and signs are not fixed, so compare reconstructed relationships rather than exact vectors. Singular values are nonnegative. For repeated eigenvalues, the returned basis may vary between valid implementations.

**Practice and self-check.** Verify eigenvalues are 1 and 3 irrespective of order. Use a sparse tridiagonal matrix and compare storage size with whos instead of constructing unnecessarily large dense arrays.



## 12. Descriptive statistics and missing data

Basic summaries include mean, median, std, var, min, max and sum. Many functions operate along the first nonsingleton dimension by default, so specify dimensions or flatten with (:), as appropriate. Standard deviation and variance use sample normalization by default for typical nonempty inputs. Missing data may require explicit omitnan options or cleaning. Report how many values were excluded instead of silently changing the analyzed population.


**Syntax and example**

```matlab
A = [1 2;3 4;5 NaN];
mean(A,1,"omitnan")
std(A,0,1,"omitnan")
sum(isnan(A),1)
median(A(:),"omitnan")
```

**Interpretation and pitfalls.** Column means are 3 and 3. A column with no valid observations cannot yield an ordinary finite mean. Correlation and covariance have assumptions and missing-value policies; consult their documented options.

**Practice and self-check.** Compare mean(A,2,"omitnan") to the column means. Report both average and valid count for each column and decide what output should represent an entirely missing column.



## 13. Plotting and graphics

MATLAB plotting functions include plot, scatter, histogram, bar, imagesc, surf and contour. Graphics objects expose properties through handles. Use tiledlayout and nexttile in suitable releases to compose related views, and label quantities with units. Plots should reflect data geometry rather than imply a continuous connection between independent category values. A legend should identify distinct series without repeating an axis label.


**Syntax and example**

```matlab
t = linspace(0,2*pi,200);
figure;
plot(t,sin(t),"LineWidth",1.5);
hold on;
plot(t,cos(t),"--");
xlabel("Angle (rad)"); ylabel("Value");
legend("sin","cos"); grid on;
exportgraphics(gcf,"trigonometry.png","Resolution",300);
```

**Interpretation and pitfalls.** hold on adds a series to the current axes. Use explicit axes handles in complex figures to avoid drawing on unintended axes. exportgraphics may require an appropriate release; print or saveas can be alternatives.

**Practice and self-check.** Build a two-panel plot showing a signal and a histogram of its samples. Check axis labels and export the figure using a controlled file path.



## 14. Tables and imported data

Tables store named columns with potentially different types. readtable imports suitable spreadsheet or delimited data, writetable exports a table, and readmatrix imports numeric arrays. Inspect variable names and data types because automatic detection can alter identifiers, dates and missing values. Use detectImportOptions and adjust types where necessary. Avoid modifying the original source file; write cleaned data separately and record transformations.


**Syntax and example**

```matlab
T = table([1;2;3],["A";"A";"B"],[12;15;18], ...
    "VariableNames",["ID","Group","Score"]);
T.Passed = T.Score >= 15;
S = T(T.Group == "A",:);
writetable(T,"results.csv");
U = readtable("results.csv");
```

**Interpretation and pitfalls.** Dot access extracts a column, braces extract underlying table data, and parentheses return a subtable. Mixed columns may not concatenate into a single numeric array. CSV cannot preserve every MATLAB type exactly.

**Practice and self-check.** Group the observations by Group and compute group means. Inspect imported rows and variable types and explicitly preserve an identifier such as "001" when needed.



## 15. Numerical integration and root finding

Numerical routines approximate continuous mathematical operations. integral approximates definite integrals of suitable functions, fzero finds a root of a scalar function using an initial point or bracket, and fminbnd minimizes a scalar objective over an interval. These problems require attention to domains, discontinuities and numerical tolerances. An algorithm returning a value does not prove global optimality or establish an exact symbolic solution.


**Syntax and example**

```matlab
f = @(x) x.^2 - 2;
root = fzero(f,[1 2]);
area = integral(@(x) x.^2,0,1);
xmin = fminbnd(@(x) (x-3).^2+1,0,5);
abs(f(root))
```

**Interpretation and pitfalls.** The root is near sqrt(2), the integral near one third, and the minimizing x near three. A bracket for fzero generally needs opposite signs at endpoints to guarantee the intended search situation. Numerical functions may evaluate arrays of inputs.

**Practice and self-check.** Integrate sin on [0,pi] and expect approximately two. Change a root bracket to exclude the known root and observe solver behavior without treating failure as a valid result.



## 16. Ordinary differential equations

ODE solvers numerically approximate state evolution under a derivative function. ode45 is often suitable for nonstiff problems, but stiffness, discontinuities and accuracy needs can require alternative solvers. Specify an initial state, time interval and function returning derivatives with the correct shape. Solver-generated time points may be nonuniform. Analyze physical units, stability, convergence and event requirements before relying on a simulation for engineering decisions.


**Syntax and example**

```matlab
rhs = @(t,y) -0.5*y;
[t,y] = ode45(rhs,[0 10],2);
truth = 2*exp(-0.5*t);
max(abs(y-truth))
plot(t,y,"o-",t,truth,"--");
legend("Numerical","Exact");
```

**Interpretation and pitfalls.** This scalar exponential decay has an analytic solution useful for validation. Error depends on tolerance and numerical integration settings. Use odeset for relative and absolute tolerances and events as appropriate.

**Practice and self-check.** Tighten tolerances and compare maximum error with runtime and number of steps. Build a two-state system and confirm the derivative function returns a two-element column.



## 17. Random values simulations and reproducibility

rng initializes or inspects MATLAB's random stream configuration. rand generates uniform random samples, randn normal samples, and randi random integers over specified ranges. Statistical simulations require representative sample sizes and uncertainty analysis, not just a fixed seed. A seed enables reproducibility within compatible generator settings but does not establish cryptographic security. Document simulation assumptions, units, random generator and number of repetitions.


**Syntax and example**

```matlab
rng(123,"twister");
n = 10000;
u = rand(n,1);
estimate = mean(u < 0.4);
x = 10 + 2*randn(n,1);
[mean(x),std(x)]
```

**Interpretation and pitfalls.** The first estimate should be reasonably near 0.4, and the normal sample's mean and standard deviation near 10 and 2. Exact estimates depend on draws and seed. Independent streams or suitable substreams may be needed for parallel experiments.

**Practice and self-check.** Repeat with a different seed and compare empirical variation against the expected sampling scale. Simulate fair dice with randi(6,n,1) and check frequencies.



## 18. Testing errors and debugging

MATLAB provides error, warning, assert and try/catch. The debugger can stop at breakpoints, inspect local variables, and step through a function while observing runtime state. dbstop if error is useful for locating unhandled errors. A catch block should handle a known condition or report sufficient context; swallowing all errors can conceal invalid results. Use tests covering characteristic cases, dimensions and invalid inputs.


**Syntax and example**

```matlab
A = [1 2;3 4];
assert(isequal(size(A),[2 2]));
assert(abs(det(A)+2) < 1e-12);
try
    error("example:badInput","Input failed validation");
catch ME
    disp(ME.identifier);
    disp(ME.message);
end
```

**Interpretation and pitfalls.** Floating-point comparisons frequently need an absolute and relative tolerance rather than exact equality. Use isequaln when intentionally treating matching NaNs as equal. MATLAB's unit testing framework supports more comprehensive test suites.

**Practice and self-check.** Write tests for a function that returns a vector norm; include zero and complex input. Set a breakpoint before a dimension mismatch and inspect the actual operand sizes.



## 19. Performance and project organization

Measure performance after establishing correctness. timeit can evaluate function handles repeatedly, while profile identifies expensive sections. Preallocating arrays and using specialized linear algebra often helps; modern MATLAB execution can also optimize many loops. Avoid constructing huge temporary matrices if the result can be accumulated in smaller blocks. Toolbox availability, GPU support and parallel workers depend on installation and target environment.


**Syntax and example**

```matlab
x = rand(100000,1);
t = timeit(@() sum(x.^2));
profile on
s = sum(x.^2);
profile off
profile viewer
ver
```

**Interpretation and pitfalls.** A microbenchmark can misrepresent the cost of full input/output workflows; compare identical numerical results, input sizes and precision. Place reusable code in functions and keep experiment configuration separate from implementation.

**Practice and self-check.** Compare a preallocated loop with the vector expression for sum of squares. Verify agreement within tolerance, then time both and record MATLAB version and hardware.



## 20. Symbolic and domain-specific toolboxes

Optional toolboxes add capabilities beyond base MATLAB, including symbolic computation, optimization, signal processing and machine learning. A symbolic expression represents algebraic objects, while a numeric array represents finite-precision values. Do not assume every MATLAB installation contains a particular function. Check toolbox requirements, licensing and release compatibility; provide fallback methods when practical. For applied models, verify assumptions independently rather than relying only on tool output.


**Syntax and example**

```matlab
% Requires Symbolic Math Toolbox
syms x
expr = x^3 + 2*x;
derivative = diff(expr,x);
antiderivative = int(expr,x);
numericValue = double(subs(expr,x,2));
```

**Interpretation and pitfalls.** derivative is 3*x^2+2 and numericValue is 12. Symbolic simplification and numeric approximation are different operations. Some symbolic results require assumptions about variable domains or branch choices.

**Practice and self-check.** Compute the symbolic derivative and compare it to finite differences at several ordinary points. State the toolbox dependency in the project README and test what happens when it is unavailable.



## Further reading

- MathWorks MATLAB documentation: Language Fundamentals, Mathematics, Graphics, Data Import and Analysis.
- MATLAB documentation for specified toolboxes and release-specific behavior.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
