# R · CLI and examples

## R commands

Open the examples folder from Starter ZIP in Bash. R 4.2+ with base and stats packages. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://cran.r-project.org/doc/manuals/r-release/R-intro.html) · 30 commands

### Run the examples

**Change** · Summarize by group. A 3 then B 8.

```bash
Rscript --vanilla groups.R
```

**Change** · Track missing observations. 3 from 2.

```bash
Rscript --vanilla missing.R
```

**Change** · Predict from a linear model. 11.

```bash
Rscript --vanilla fit.R
```

### Tools and runtime

**Check** · Check the noninteractive interpreter release.

```bash
Rscript --version
```

**Check** · Capture platform, locale and loaded libraries for reproducibility.

```bash
Rscript -e 'sessionInfo()'
```

**Check** · Inspect library lookup order before diagnosing a missing package.

```bash
Rscript -e 'print(.libPaths())'
```

**Check** · Check the base directory for relative input paths.

```bash
Rscript -e 'print(getwd())'
```

**Check** · Identify the statistics library version used by lm.

```bash
Rscript -e 'print(packageVersion("stats"))'
```

**Check** · Read the arguments of the numeric mean implementation.

```bash
Rscript -e 'print(args(mean.default))'
```

**Check** · Check how positional arguments reach a script.

```bash
Rscript -e 'print(commandArgs(TRUE))' red blue
```

**Check** · Generate a predictable numeric sequence including both endpoints.

```bash
Rscript -e 'print(seq(2,10,by=2))'
```

**Check** · Count categories before choosing a grouping rule.

```bash
Rscript -e 'print(table(c("A","B","A")))'
```

### Analyze and test

**Check** · Turn the linear prediction into a regression check with a tolerance.

```bash
Rscript -e 'source("fit.R"); stopifnot(abs(pred-11)<1e-8)'
```

**Check** · Inspect the named result and its dimensions.

```bash
Rscript -e 'source("groups.R"); str(avg)'
```

**Check** · Display the logical mask used to exclude missing values.

```bash
Rscript -e 'source("missing.R"); print(is.na(x))'
```

**Check** · Compute the default five quantiles of a known sequence.

```bash
Rscript -e 'print(quantile(1:9))'
```

**Check** · Control random draws for a reproducible example within a fixed R release.

```bash
Rscript -e 'set.seed(7); print(sample(1:10,3))'
```

**Check** · Measure CPU and elapsed time for a single expression.

```bash
Rscript -e 'print(system.time(sum(seq_len(1000000))))'
```

**Check** · Preview the first two rows of a bundled dataset.

```bash
Rscript -e 'print(head(mtcars,2))'
```

**Change** · Save the fitted object after running the example. This replaces a same-named file.

```bash
Rscript -e 'source("fit.R"); saveRDS(fit,"fit.rds")'
```

**Check** · Read the trusted model created above and verify its slope and intercept.

```bash
Rscript -e 'print(coef(readRDS("fit.rds")))'
```

### Check individual files

**Check** · Summarize by group. Parse expressions without evaluating them. Syntax failures stop the command.

```bash
Rscript --vanilla -e 'invisible(parse(file="groups.R"))'
```

**Check** · Track missing observations. Parse expressions without evaluating them. Syntax failures stop the command.

```bash
Rscript --vanilla -e 'invisible(parse(file="missing.R"))'
```

**Check** · Predict from a linear model. Parse expressions without evaluating them. Syntax failures stop the command.

```bash
Rscript --vanilla -e 'invisible(parse(file="fit.R"))'
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh groups.R missing.R fit.R
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba groups.R | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file missing.R
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' fit.R
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l groups.R missing.R fit.R
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/groups.R groups.R
```

## Working examples

Open the examples folder from Starter ZIP in Bash. R 4.2+ with base and stats packages. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Summarize by group

tapply partitions the numeric vector by labels and computes a mean in each partition. Set factor levels explicitly to make the reporting order predictable.

Save as `groups.R`

```r
x <- c(2, 8, 4)
g <- factor(c("A", "B", "A"), levels = c("A", "B"))
avg <- tapply(x, g, mean)
for (key in names(avg)) cat(key, avg[[key]], "\n")
```

**Run**

```bash
Rscript --vanilla groups.R
```

> **Expected result** · A 3 then B 8

### 2. Track missing observations

na.rm excludes missing measurements from the denominator. The separate count reports how much data remains. The guard prevents an all-missing sample from being reported as a normal mean.

Save as `missing.R`

```r
x <- c(2, NA, 4)
n <- sum(!is.na(x))
stopifnot(n > 0)
cat(mean(x, na.rm = TRUE), "from", n, "\n")
```

**Run**

```bash
Rscript --vanilla missing.R
```

> **Expected result** · 3 from 2

### 3. Predict from a linear model

Use named columns in the fitting frame. The new data must use the same predictor name. This exact linear fixture makes the prediction easy to verify by hand.

Save as `fit.R`

```r
d <- data.frame(x = 1:4, y = c(3, 5, 7, 9))
fit <- lm(y ~ x, data = d)
pred <- predict(fit, newdata = data.frame(x = 5))
cat(round(pred, 2), "\n")
```

**Run**

```bash
Rscript --vanilla fit.R
```

> **Expected result** · 11

---

# R — Complete Cheat Sheet

> Base R, statistical computing, visualization, data frames, functions, modeling, reproducibility and practical workflows; package examples identify required libraries.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Getting started and objects](#1-getting-started-and-objects)

2. [Atomic types and coercion](#2-atomic-types-and-coercion)

3. [Vectors and indexing](#3-vectors-and-indexing)

4. [Sequences and vectorized arithmetic](#4-sequences-and-vectorized-arithmetic)

5. [Missing values and special numbers](#5-missing-values-and-special-numbers)

6. [Lists and nested objects](#6-lists-and-nested-objects)

7. [Matrices and arrays](#7-matrices-and-arrays)

8. [Data frames](#8-data-frames)

9. [Factors and categorical data](#9-factors-and-categorical-data)

10. [Logic and control flow](#10-logic-and-control-flow)

11. [Functions and scope](#11-functions-and-scope)

12. [Apply family and functional iteration](#12-apply-family-and-functional-iteration)

13. [Import and export](#13-import-and-export)

14. [Data manipulation with dplyr](#14-data-manipulation-with-dplyr)

15. [Reshaping and joins](#15-reshaping-and-joins)

16. [Descriptive statistics](#16-descriptive-statistics)

17. [Probability and random sampling](#17-probability-and-random-sampling)

18. [Visualization](#18-visualization)

19. [Statistical models and formulas](#19-statistical-models-and-formulas)

20. [Hypothesis tests and uncertainty](#20-hypothesis-tests-and-uncertainty)

21. [Error handling and diagnostics](#21-error-handling-and-diagnostics)

22. [Performance and reproducibility](#22-performance-and-reproducibility)

---

## 1. Getting started and objects

R is an interactive programming language designed around vectors and statistical analysis. Expressions evaluated in the console return values; assignment binds a name to an object. A script can be executed with source or Rscript, while an R project can organize source, input data and outputs. Use descriptive names, consistent indentation, and separate raw data from derived results. The global environment contains objects created during an interactive session, but reproducible scripts should explicitly create or load everything they require.


**Syntax and example**

```r
x <- 42
greeting <- "hello"
print(x)
typeof(x)
class(x)
ls()
```

**Interpretation and pitfalls.** Most numeric literals such as 42 are doubles by default, unlike 42L which is an integer literal. Assignment with <- is conventional; = is frequently used for named arguments. print displays an object and invisible returns need not display automatically.

**Practice and self-check.** Start a fresh R session and execute the script using Rscript. Add 42L and compare typeof with x. Explain why changing a variable name does not change numeric storage.



## 2. Atomic types and coercion

An atomic vector contains elements of a single underlying type. Common types include logical, integer, double, complex, character and raw. Combining values using c typically promotes them to a common type. Factors and dates have extra attributes and classes that affect behavior; typeof and class answer different questions. Use explicit conversions when parsing external values and inspect coercion warnings. Numeric data supplied as character strings may include punctuation, empty strings or locale-specific decimal formats.


**Syntax and example**

```r
typeof(TRUE)
typeof(3L)
typeof(3.0)
c(1L, 2.5)
c(1, "2")
as.numeric(c("3.5", "unknown"))
```

**Interpretation and pitfalls.** The final expression produces 3.5 and NA with a warning. Coercing a factor directly to numeric returns its underlying integer codes rather than its displayed labels. Conversion should be checked, not performed silently on unknown input.

**Practice and self-check.** Convert c("10","20","bad") into numbers and count failed conversions with sum(is.na(...)). Compare as.numeric(factor(c("10","20"))) with as.numeric(as.character(...)).



## 3. Vectors and indexing

Vectors are the primary data structure in R. Indexing starts at one; positive integer indices select elements, negative indices omit elements, and logical indices select values where the condition is TRUE. A named vector can also be indexed with character names. Zero is a special index that selects no element. Logical indexing can propagate NA when the predicate itself contains missing values. Mixing positive and negative subscripts is generally invalid except for zeros.


**Syntax and example**

```r
v <- c(a=10, b=20, c=30, d=40)
v[c(1, 3)]
v[-2]
v[v >= 30]
v[c("d", "a")]
length(v)
```

**Interpretation and pitfalls.** The bracket operator normally returns a subset retaining suitable attributes or names. Indexing an atomic vector outside its bounds can return missing values; double-bracket extraction has different behavior. Check lengths before indexing. R does not use zero-based indexing like Python.

**Practice and self-check.** Retrieve the second and fourth values in two ways. Construct a logical mask to select values between 15 and 35. Test the result with identical(unname(...), c(20,30)).



## 4. Sequences and vectorized arithmetic

Vectorized operations handle multiple elements using a single expression. Operators such as +, -, *, / and ^ act element by element for ordinary numeric vectors. Sequence constructors include colon, seq and seq_len. Recycling repeats shorter operands to match longer lengths; a warning may appear when lengths are not compatible multiples. Recycling is convenient for scalar operations but accidental recycling can produce subtle bugs when dimensions were expected to agree.


**Syntax and example**

```r
x <- seq(0, 10, by=2)
y <- x^2 + 1
rep(c("A","B"), each=3)
seq_len(length(x))
(1:4) + c(10,20)
```

**Interpretation and pitfalls.** The last result is 11,22,13,24. Avoid 1:n when n can be zero because 1:0 is c(1,0), not an empty vector. Use seq_len(n) for a nonnegative count. Arithmetic on matrices has both elementwise and linear algebra operators.

**Practice and self-check.** Generate six temperatures from 0 to 50, convert to Fahrenheit with a vectorized formula, and verify endpoints 32 and 122. Compare seq_len(0) and 1:0.



## 5. Missing values and special numbers

NA represents a missing or unknown element, NaN represents an undefined numerical result, Inf and -Inf represent infinities, and NULL represents an absent object or zero-length absence in many contexts. Missingness is not the same as false, zero or an empty string. Comparisons against NA usually produce NA; use is.na for detection. Many summaries propagate missing values unless na.rm=TRUE is explicitly chosen. Decide whether dropping observations changes the interpretation of a statistical result.


**Syntax and example**

```r
x <- c(2, NA, 6, NaN)
is.na(x)
is.nan(x)
mean(x)
mean(x, na.rm=TRUE)
is.finite(c(1, Inf, NA))
```

**Interpretation and pitfalls.** is.na detects both NA and NaN. is.nan distinguishes NaN. Dropping invalid observations can bias results if missingness is related to outcome; report the number omitted. Some operations on empty vectors return NaN or infinite extrema.

**Practice and self-check.** Calculate the available mean and report two usable values out of four. Filter finite values rather than replacing every missing observation with zero. Verify mean equals four.



## 6. Lists and nested objects

Lists can contain heterogeneous objects, including vectors, data frames, functions and nested lists. Single brackets return a sublist; double brackets extract an element; dollar syntax conveniently accesses named elements. Named lists are useful for returning several outputs from a function. A list can store vectors of different lengths without recycling, unlike a conventional data frame. Preserve meaningful names when serializing structured results or passing them into other functions.


**Syntax and example**

```r
result <- list(mean=5, values=c(2,8), info=list(unit="km"))
result["mean"]
result[["mean"]]
result$info$unit
str(result)
names(result)
```

**Interpretation and pitfalls.** The first extraction remains a list, while the second returns a numeric scalar. Prefer exact character indexing when a name is computed dynamically. Dollar extraction may permit partial matching in some objects; avoid relying on that behavior.

**Practice and self-check.** Add a new element storing a logical validity flag. Extract the nested unit using double brackets. Compare class(result["values"]) with class(result[["values"]]).



## 7. Matrices and arrays

A matrix is a two-dimensional atomic vector with a dim attribute; arrays may have more dimensions. R stores matrix elements in column-major order. matrix can fill by rows when byrow=TRUE, but underlying indexing remains column-major. Elementwise multiplication uses *, while matrix multiplication uses %*%. Dimension dropping can turn a selected row or column into a vector; use drop=FALSE when downstream code needs a matrix.


**Syntax and example**

```r
A <- matrix(1:6, nrow=2, byrow=TRUE)
dim(A)
A[1, 2]
A[, 1, drop=FALSE]
t(A)
A %*% t(A)
rowSums(A)
```

**Interpretation and pitfalls.** A is two by three and the product A %*% t(A) is two by two. A[1,2] equals 2. Confirm compatible dimensions rather than relying on recycling. Use solve(A,b) for suitable square linear systems instead of explicitly computing inverse(A).

**Practice and self-check.** Multiply matrix(c(2,1,1,3),2) by c(1,2), expect c(4,7). Solve the resulting system to recover the original vector and check residuals.



## 8. Data frames

A data frame is a table whose columns may have different types but share a common row count. Columns may carry names, attributes and classes such as factor or Date. Access a column with df$name or df[[name]], and use two-dimensional indexing to select rows and columns. Strings can remain characters rather than becoming factors; explicitly specify behavior when importing data. Use str, summary and head to understand schema and inspect unexpected type inference.


**Syntax and example**

```r
d <- data.frame(id=1:3, group=c("A","A","B"), score=c(12,15,18))
d$score
d[d$score > 12, c("id","score"), drop=FALSE]
d$passed <- d$score >= 15
nrow(d)
str(d)
```

**Interpretation and pitfalls.** A logical filter that contains NA can produce missing rows; use a predicate including !is.na where unknowns should be excluded. Use data.frame for heterogeneous columns rather than a matrix, which can coerce numeric data to character.

**Practice and self-check.** Add a normalized score column, then filter group A with a score at least 15. Verify only id 2 is selected without losing column types.



## 9. Factors and categorical data

Factors represent categorical values as integer codes plus a character level set. They are useful in statistical formulas because model functions construct contrasts from categorical predictors. An ordered factor additionally expresses a ranking. Specify levels explicitly when their display or model reference category matters, and avoid confusing integer codes with measurements. Unknown or invalid categories may become NA when converted using a restricted level list.


**Syntax and example**

```r
g <- factor(c("low","high","medium","low"), levels=c("low","medium","high"), ordered=TRUE)
levels(g)
table(g)
as.integer(g)
as.character(g)
```

**Interpretation and pitfalls.** Ordered factors may use different default contrasts than unordered factors. The code for low is one because it is the first declared level. droplevels can remove unused levels after subsetting, which may change model behavior.

**Practice and self-check.** Create an unordered treatment factor with control as the first level. Count observations by category, introduce an unused level, then compare table before and after dropping unused levels.



## 10. Logic and control flow

R uses if and else for scalar conditions and for, while and repeat for iteration. The if condition must be a single nonmissing logical value. Vectorized comparisons use ==, !=, <, <=, >, >=, and elementwise & or |. Short-circuit operators && and || operate on scalar conditions. Use ifelse for many simple elementwise choices, but remember that type and attribute behavior may differ from individual branch execution.


**Syntax and example**

```r
x <- c(3,8,12)
result <- ifelse(x >= 10, "high", "low")
for (i in seq_along(x)) {
  print(x[i]^2)
}
if (length(x) > 0 && all(is.finite(x))) print("valid")
```

**Interpretation and pitfalls.** Use identical for strict object comparison and all.equal for approximate comparisons. An NA in a scalar if condition causes an error. Avoid growing a vector using repeated c inside a large loop; preallocate where practical.

**Practice and self-check.** Implement a sum of positive numbers in a loop and with sum(x[x>0]). Include an empty vector and define what happens when input contains NA.



## 11. Functions and scope

A function consists of formal arguments, a body and an enclosing environment. R uses lexical scoping: free variables are looked up in enclosing environments. Arguments are lazily evaluated as needed, and default expressions are evaluated in the function's evaluation environment. Explicit return is optional because the final evaluated expression becomes the result. Named arguments make calls understandable, but partial argument matching can be surprising. Return named lists for multiple related outputs.


**Syntax and example**

```r
summarize_values <- function(x, remove_missing=FALSE) {
  stopifnot(is.numeric(x))
  list(n=length(x), mean=mean(x, na.rm=remove_missing), sd=sd(x, na.rm=remove_missing))
}
summarize_values(c(1,2,3))
```

**Interpretation and pitfalls.** This returns a list containing count, mean and sample standard deviation. Avoid global assignment with <<- except when intentionally designing stateful closures. Distinguish total count from number used in a statistic.

**Practice and self-check.** Call with c(1,NA,3), first using default settings, then remove_missing=TRUE. Add n_used to the returned list and document the behavior for fewer than two nonmissing values.



## 12. Apply family and functional iteration

lapply applies a function to each list or vector element and returns a list. sapply attempts to simplify and may return a varying shape; vapply requires an expected result type and length. apply operates over array margins; for data frames it can coerce to a matrix. tapply applies a function grouped by factors. Choose the function based on the shape and type of both input and desired output.


**Syntax and example**

```r
xs <- list(a=1:3, b=c(5,7))
lapply(xs, mean)
vapply(xs, mean, numeric(1))
A <- matrix(1:6, nrow=2)
apply(A, 2, sum)
colSums(A)
```

**Interpretation and pitfalls.** vapply makes the result contract explicit and fails if the function returns an incompatible type. sum over columns has a specialized colSums implementation. Avoid apply on heterogeneous data frames when the operation requires numeric columns.

**Practice and self-check.** Use vapply to get each list element length, specifying integer(1). Compare with lengths(xs). Group c(10,20,40) by c("A","A","B") and compute group means.



## 13. Import and export

Data import requires attention to delimiter, encoding, decimal convention, quoting, missing-value representations and inferred column types. Base R provides read.csv, read.table, write.csv, readLines and related functions. RDS stores a single R object including its attributes, while CSV is an interoperable table format that does not preserve every R type. Keep raw input immutable and write transformed data to a separate location.


**Syntax and example**

```r
d <- read.csv("observations.csv", stringsAsFactors=FALSE, na.strings=c("", "NA"))
str(d)
write.csv(d, "cleaned.csv", row.names=FALSE)
saveRDS(d, "cleaned.rds")
restored <- readRDS("cleaned.rds")
```

**Interpretation and pitfalls.** Some imports infer numeric identifiers and remove leading zeros; specify colClasses when identifiers are textual. Reading untrusted serialized formats requires caution, particularly in workflows that subsequently execute embedded or associated code. CSV row names should usually be omitted for interoperability.

**Practice and self-check.** Create a small CSV with id 001 and missing score; import id as character and confirm its leading zeros remain. Round-trip through RDS and compare with identical.



## 14. Data manipulation with dplyr

The dplyr package organizes tabular operations around verbs such as filter, select, mutate, arrange, group_by and summarize. The base pipe |> passes the left expression to the next call's first argument in ordinary usage. Grouped tables retain grouping metadata, which may affect later operations. Specify grouping removal when producing aggregate output. Aggregation changes row granularity; transformations usually preserve the row count.


**Syntax and example**

```r
library(dplyr)
d <- tibble(group=c("A","A","B"), score=c(12,15,18))
d |>
  filter(!is.na(score)) |>
  group_by(group) |>
  summarize(n=n(), average=mean(score), .groups="drop")
```

**Interpretation and pitfalls.** The result has one row per group; A averages 13.5 and B averages 18. A filter removes rows where its condition is missing. For a join, inspect key uniqueness and expected multiplicity; duplicate keys can multiply rows unexpectedly.

**Practice and self-check.** Add another group A observation with missing score. Compare counts before and after filtering. Use left_join with a unique group lookup table and confirm the expected row count.



## 15. Reshaping and joins

Tidy tabular data generally stores each variable in a column and each observation in a row. Long form is useful for plotting repeated measurements; wide form is useful for some matrices and reports. tidyr pivot_longer and pivot_wider transform representations, and merge or dplyr joins combine data using keys. Identify the exact key that uniquely represents a row before reshaping. Ambiguous duplicate keys need a deliberate aggregation or a revised schema.


**Syntax and example**

```r
library(tidyr)
wide <- data.frame(id=1:2, day1=c(4,5), day2=c(6,7))
long <- pivot_longer(wide, cols=c(day1,day2), names_to="day", values_to="value")
pivot_wider(long, names_from=day, values_from=value)
```

**Interpretation and pitfalls.** The long table has four observations. If id and day are not unique, pivot_wider may need values_fn or another key. A left join preserves left-side rows subject to key multiplicity, not necessarily an identical row count.

**Practice and self-check.** Verify that pivoting the four observations back reconstructs the two measurement columns. Introduce a duplicate id/day and determine whether averaging would be scientifically appropriate.



## 16. Descriptive statistics

Useful numeric summaries include sample size, minimum, maximum, median, mean, variance, standard deviation, and quantiles. R var and sd use the sample denominator n-1 under normal conditions. Quantile methods can differ, especially for small samples, so document the chosen definition when reproducing a report. A histogram describes distribution shape while a box plot summarizes selected quantiles and potential outliers. A summary alone does not capture multimodality or clustered observations.


**Syntax and example**

```r
x <- c(2,3,3,4,18)
mean(x)
median(x)
var(x)
sd(x)
quantile(x, probs=c(.25,.5,.75))
summary(x)
```

**Interpretation and pitfalls.** Mean equals six and median equals three, illustrating sensitivity of the mean to a large observation. Standard deviation has the original unit, variance squared units. Correlation describes a particular association and does not establish causality.

**Practice and self-check.** Remove 18 and compare the results. Create a histogram for both datasets and explain how a robust statistic conveys location differently from the mean.



## 17. Probability and random sampling

R distribution functions commonly have prefixes d for density or probability mass, p for cumulative distribution, q for quantiles, and r for random draws. For example dnorm, pnorm, qnorm and rnorm are normal distribution functions. set.seed makes experiments reproducible within an appropriate R and RNG configuration, not cryptographically secure. Sampling with and without replacement represents different experimental designs.


**Syntax and example**

```r
set.seed(123)
rnorm(5, mean=10, sd=2)
pnorm(1.96)
qnorm(.975)
dbinom(2, size=5, prob=.4)
sample(1:10, size=3, replace=FALSE)
```

**Interpretation and pitfalls.** pnorm(1.96) is approximately 0.975 for a standard normal. dbinom gives probability mass, while dnorm gives density, not probability at an exact point. sample has special behavior for a length-one positive numeric input; use sample.int or explicit indices when sampling programmatically.

**Practice and self-check.** Simulate 10000 independent Bernoulli trials and compare mean to 0.4. Change the seed and check that sampling variation does not imply a program bug.



## 18. Visualization

Base R provides plot, hist, boxplot, barplot and many specialized methods. ggplot2 builds plots by mapping data variables to visual aesthetics and composing geometric layers. Choose a chart based on the relationship being examined. Scatter plots suit paired numeric values, histograms show distribution, and line plots represent ordered series when connection is meaningful. Label axes, units and categories and avoid implying that an arbitrary line gives a causal model.


**Syntax and example**

```r
library(ggplot2)
ggplot(mtcars, aes(x=wt, y=mpg)) +
  geom_point() +
  labs(x="Weight (1000 lb)", y="Miles per gallon") +
  theme_minimal()
ggsave("scatter.png", width=7, height=5, dpi=300)
```

**Interpretation and pitfalls.** Aesthetic mapping inside aes tells ggplot to encode data; a constant style such as color="blue" normally belongs outside aes. Missing rows may be omitted by geometry. Use appropriate scales and avoid truncated axes that misrepresent quantities.

**Practice and self-check.** Color points by factor(cyl). Compare the scatter plot with a histogram of mpg. Save explicitly to an output folder and ensure the figure can be reproduced by the script.



## 19. Statistical models and formulas

R formulas relate response variables to predictors using symbolic notation. lm fits ordinary linear models; glm fits generalized linear models with specified families and links. A fitted model object contains estimated coefficients, residuals and methods for prediction and summary. Interpret coefficients in their units and conditioning assumptions. Model diagnostics assess residual patterns, inappropriate functional form, influential observations and other potential limitations.


**Syntax and example**

```r
fit <- lm(mpg~wt + hp, data=mtcars)
summary(fit)
coef(fit)
residuals(fit)
predict(fit, newdata=data.frame(wt=3, hp=120), interval="prediction")
```

**Interpretation and pitfalls.** A prediction interval for a new observation differs from a confidence interval for the conditional mean. The formula includes an intercept by default; -1 removes it. Observational association is not automatically causal. Validate model performance on separate or resampled data when prediction matters.

**Practice and self-check.** Fit mpg~wt separately and compare residual plots. Explain why extra predictors can improve training fit without necessarily improving out-of-sample performance.



## 20. Hypothesis tests and uncertainty

Statistical tests evaluate data under specified assumptions rather than mechanically proving a hypothesis. R functions include t.test, wilcox.test, chisq.test and cor.test. Carefully identify independent versus paired observations, measurement scale, the parameter being tested and the sampling design. A p-value measures extremeness under a specified null model, not the probability that the hypothesis is true. Report estimated effects and uncertainty rather than only a threshold decision.


**Syntax and example**

```r
a <- c(11,12,10,14,13)
b <- c(8,9,11,10,9)
t.test(a, b)
t.test(a, b, paired=TRUE)
```

**Interpretation and pitfalls.** The default two-sample t-test uses Welch's unequal-variance method. A paired test analyzes matched differences and is only appropriate when observations are meaningfully paired. Multiple comparisons may require a planned adjustment or another modeling approach.

**Practice and self-check.** Compute mean(a)-mean(b) and inspect the reported confidence interval from the independent test. Describe whether pairing would be defensible for independently sampled groups.



## 21. Error handling and diagnostics

stop raises an error, warning signals a potentially problematic condition, and message communicates informational output. tryCatch can handle specific conditions, while traceback and browser help investigate errors interactively. Assertions are useful at module boundaries or before expensive computation. Investigate warnings instead of suppressing them indiscriminately. An error handler should preserve diagnostic context and distinguish expected conditions from defects in the implementation.


**Syntax and example**

```r
safe_mean <- function(x) {
  if (!is.numeric(x)) stop("numeric input required")
  if (!length(x)) stop("empty input")
  mean(x)
}
tryCatch(safe_mean("bad"), error=function(e) conditionMessage(e))
```

**Interpretation and pitfalls.** The handler returns the message instead of a numeric result, changing the output contract. A production API might return an explicitly structured success/error object instead. stopifnot is useful for invariants, but descriptive error messages help callers.

**Practice and self-check.** Test numeric, empty and character input. Add tests for missing values and document whether they should propagate. Use traceback immediately after an uncaught failing call.



## 22. Performance and reproducibility

Reproducibility requires recording dependencies, package versions, random seeds, input data and computation steps. Project environments managed with tools such as renv can record package versions. Vectorization and specialized routines often improve performance, but avoid allocating huge intermediates merely to remove loops. Profile representative work using Rprof or other profiling tools and benchmark only equivalent results. Explicit namespace calls such as stats::filter or dplyr::filter avoid ambiguous names.


**Syntax and example**

```r
sessionInfo()
set.seed(42)
x <- runif(100000)
system.time(sum(x))
# In a project with renv installed:
# renv::init(); renv::snapshot()
```

**Interpretation and pitfalls.** A single system.time result is noisy; repeat measurements and report platform and input sizes. Package installation is generally separate from ordinary script execution. Avoid hard-coded working directories; organize paths relative to the project.

**Practice and self-check.** Run an analysis from a clean session, record sessionInfo and verify generated output. Compare loop and vectorized results using all.equal before timing.



## Further reading

- R manuals: An Introduction to R, R Language Definition, and R Data Import/Export.
- CRAN package documentation, R for Data Science, and the official documentation of tidyverse packages.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
