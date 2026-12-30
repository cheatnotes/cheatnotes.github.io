# Erlang · CLI and examples

## Erlang commands

Open the examples folder from Starter ZIP in Bash. Erlang/OTP 26+ with escript. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

Check covers inspection and local calculations. Change includes builds, installs and script runs. Use trusted source files only.

[Official reference](https://www.erlang.org/doc/apps/erts/escript.html) · 30 commands

### Run the examples

**Change** · Transform filtered values. [4,16,36].

```bash
escript evens.escript
```

**Change** · Accumulate a map. 2.

```bash
escript labels.escript
```

**Change** · Match a process reply. 42.

```bash
escript reply.escript
```

### Tools and runtime

**Check** · Check the installed emulator release.

```bash
erl -version
```

**Check** · Print the OTP release used by escript.

```bash
erl -noshell -eval 'io:format("~s~n",[erlang:system_info(otp_release)]),halt().'
```

**Check** · Inspect how many schedulers can execute runnable processes.

```bash
erl -noshell -eval 'io:format("~p~n",[erlang:system_info(schedulers_online)]),halt().'
```

**Check** · Locate the active lists module.

```bash
erl -noshell -eval 'io:format("~p~n",[code:which(lists)]),halt().'
```

**Check** · Locate the standard library installation.

```bash
erl -noshell -eval 'io:format("~p~n",[code:lib_dir(stdlib)]),halt().'
```

**Check** · Confirm how relative input paths resolve.

```bash
erl -noshell -eval 'io:format("~p~n",[file:get_cwd()]),halt().'
```

**Check** · Generate an inclusive sequence with a custom step.

```bash
erl -noshell -eval 'io:format("~w~n",[lists:seq(2,8,2)]),halt().'
```

**Check** · Reduce a short list in a noninteractive runtime.

```bash
erl -noshell -eval 'io:format("~p~n",[lists:sum([2,3,5])]),halt().'
```

**Check** · Test the default returned for a missing map entry.

```bash
erl -noshell -eval 'io:format("~p~n",[maps:get(k,#{},0)]),halt().'
```

### Runtime experiments

**Check** · Sort terms and remove duplicates in one operation.

```bash
erl -noshell -eval 'io:format("~p~n",[lists:usort([b,a,b])]),halt().'
```

**Check** · Inspect the arity of a tagged tuple.

```bash
erl -noshell -eval 'io:format("~p~n",[tuple_size({ok,42})]),halt().'
```

**Check** · Measure the byte length of a binary.

```bash
erl -noshell -eval 'io:format("~p~n",[byte_size(<<"abc">>)]),halt().'
```

**Check** · Perform a Unicode-aware string transformation.

```bash
erl -noshell -eval 'io:format("~p~n",[string:uppercase("ready")]),halt().'
```

**Check** · Separate matching and remaining elements while preserving input order.

```bash
erl -noshell -eval 'io:format("~p~n",[lists:partition(fun(X)->X>1 end,[1,2])]),halt().'
```

**Check** · Check the type used to correlate process replies.

```bash
erl -noshell -eval 'io:format("~p~n",[is_reference(make_ref())]),halt().'
```

**Check** · Read the current process mailbox length.

```bash
erl -noshell -eval 'io:format("~p~n",[process_info(self(),message_queue_len)]),halt().'
```

**Check** · Return elapsed microseconds together with the function result.

```bash
erl -noshell -eval 'io:format("~p~n",[timer:tc(lists,sum,[[1,2,3]])]),halt().'
```

**Check** · Measure total VM memory in this fresh runtime.

```bash
erl -noshell -eval 'io:format("~p~n",[erlang:memory(total)]),halt().'
```

### Check individual files

**Check** · Transform filtered values. Check the script for syntax errors without invoking main.

```bash
escript -s evens.escript
```

**Check** · Accumulate a map. Check the script for syntax errors without invoking main.

```bash
escript -s labels.escript
```

**Check** · Match a process reply. Check the script for syntax errors without invoking main.

```bash
escript -s reply.escript
```

### Review files in Bash

**Check** · Check that all three downloads are present and nonempty before troubleshooting a missing entry point.

```bash
ls -lh evens.escript labels.escript reply.escript
```

**Check** · Number blank lines as well as source lines to match the locations in diagnostics for the first example.

```bash
nl -ba evens.escript | head -n 24
```

**Check** · Inspect the file type and line endings when the second example behaves differently after transfer.

```bash
file labels.escript
```

**Check** · Read the opening declarations of the third example without executing it.

```bash
sed -n '1,12p' reply.escript
```

**Check** · Compare source line counts after copying snippets. A missing final newline can affect the totals.

```bash
wc -l evens.escript labels.escript reply.escript
```

**Check** · After saving an untouched copy in a sibling original folder, compare it with your edits. A status of one means the files differ.

```bash
diff -u ../original/evens.escript evens.escript
```

## Working examples

Open the examples folder from Starter ZIP in Bash. Erlang/OTP 26+ with escript. Run each example independently. Return to this directory after trying project commands. Use a scratch copy because build steps can replace output files.

### 1. Transform filtered values

A list comprehension generates integers from the sequence, filters out odd values and squares only the remaining numbers. The formatting directive prints a numeric list explicitly.

Save as `evens.escript`

```erlang
#!/usr/bin/env escript
main(_) ->
    Values = [N*N || N <- lists:seq(1, 6), N rem 2 =:= 0],
    io:format("~w~n", [Values]).
```

**Run**

```bash
escript evens.escript
```

> **Expected result** · [4,16,36]

### 2. Accumulate a map

A fold threads a new map through the list. maps:get supplies a default count when the key first appears. Reading one key avoids making assumptions about map display order.

Save as `labels.escript`

```erlang
#!/usr/bin/env escript
main(_) ->
    Add = fun(K, M) -> M#{K => maps:get(K, M, 0) + 1} end,
    Counts = lists:foldl(Add, #{}, [red, blue, red]),
    io:format("~p~n", [maps:get(red, Counts)]).
```

**Run**

```bash
escript labels.escript
```

> **Expected result** · 2

### 3. Match a process reply

Capture the parent PID before spawning. A unique reference labels the reply so another message cannot match accidentally. The timeout prevents the example from waiting forever.

Save as `reply.escript`

```erlang
#!/usr/bin/env escript
main(_) ->
    Parent = self(),
    Ref = make_ref(),
    spawn(fun() -> Parent ! {Ref, 6*7} end),
    receive
        {Ref, Value} -> io:format("~p~n", [Value])
    after 2000 ->
        io:format("timeout~n")
    end.
```

**Run**

```bash
escript reply.escript
```

> **Expected result** · 42

---

# Erlang — Complete Cheat Sheet

> Functional programming on the BEAM virtual machine, immutable data, concurrent processes, message passing, OTP behaviors, supervision, testing and distributed systems. Examples use Erlang syntax rather than Elixir.

A practical reference organized from fundamental concepts to production considerations. Examples are independent unless explicitly stated otherwise. Check the target environment and version before applying them in a production system.

## Contents

1. [Shell modules and compilation](#1-shell-modules-and-compilation)

2. [Terms and immutability](#2-terms-and-immutability)

3. [Pattern matching](#3-pattern-matching)

4. [Function clauses and guards](#4-function-clauses-and-guards)

5. [Lists and recursion](#5-lists-and-recursion)

6. [Higher-order functions and comprehensions](#6-higher-order-functions-and-comprehensions)

7. [Tuples maps and records](#7-tuples-maps-and-records)

8. [Binaries bit syntax and Unicode](#8-binaries-bit-syntax-and-unicode)

9. [Case if and exception handling](#9-case-if-and-exception-handling)

10. [Processes and message passing](#10-processes-and-message-passing)

11. [Stateful server loop](#11-stateful-server-loop)

12. [Links monitors and failure handling](#12-links-monitors-and-failure-handling)

13. [Gen server behavior](#13-gen-server-behavior)

14. [Supervision trees](#14-supervision-trees)

15. [OTP applications and projects](#15-otp-applications-and-projects)

16. [ETS and state storage](#16-ets-and-state-storage)

17. [Timers and mailbox pressure](#17-timers-and-mailbox-pressure)

18. [Distributed Erlang](#18-distributed-erlang)

19. [Testing and pattern contracts](#19-testing-and-pattern-contracts)

20. [Observability and performance](#20-observability-and-performance)

---

## 1. Shell modules and compilation

Erlang programs are organized into modules containing functions. The BEAM virtual machine executes compiled code and provides lightweight isolated processes, scheduling and garbage collection. The Erlang shell is useful for evaluating expressions and inspecting terms; production services usually run under an OTP application. Source files generally have a .erl extension and a module declaration matching the file name. A function's identity includes its name and arity, the number of arguments.


**Syntax and example**

```erlang
-module(example).
-export([hello/0, add/2]).
hello() -> "Hello, Erlang!".
add(A, B) -> A + B.
```

**Interpretation and pitfalls.** Save as example.erl and compile using erlc example.erl or c(example). in the shell. Invoke example:add(20,22). and expect 42. Periods terminate function definitions and shell expressions, while commas separate sequential expressions and semicolons separate clauses.

**Practice and self-check.** Call hello/0, then deliberately call add/1 to observe an undefined-function error. Export a new function and recompile. Explain the difference between a module name and an exported function name.



## 2. Terms and immutability

Erlang terms include integers, floats, atoms, tuples, lists, maps, binaries, references, process identifiers, ports and functions. Variables start with uppercase letters or underscores; atoms commonly start with lowercase letters or use single quotes. A bound variable cannot be destructively reassigned in the same scope. This immutability simplifies reasoning about shared values and message passing. Integers can grow beyond machine-word width, subject to memory constraints, whereas floats have finite precision.


**Syntax and example**

```erlang
X = 42,
Label = sensor,
Pair = {Label, X},
Values = [1,2,3],
Text = <<"hello">>,
{Pair, Values, byte_size(Text)}.
```

**Interpretation and pitfalls.** The result includes a tuple, a list and integer five. Do not create unlimited atoms from untrusted input: the VM atom table has finite capacity and atom lifetime differs from ordinary garbage-collected data. Binaries and strings represented as lists have different storage and operations.

**Practice and self-check.** In a fresh shell, bind X to 42 and then attempt X = 43. Observe the badmatch error; use a new variable for another value. Compare is_atom(sensor) with is_binary(<<"sensor">>).



## 3. Pattern matching

The equals sign matches a pattern against a value and binds previously unbound variables. Pattern matching can decompose tuples, lists, maps and binaries. Already bound variables require the corresponding value to match. An underscore alone matches anything without binding it; variables beginning with an underscore may still bind. Function clauses and case expressions use pattern matching to select behavior. A failed ordinary match produces an error, while failed clause matching considers the next eligible clause.


**Syntax and example**

```erlang
{ok, Value} = {ok, 42},
[Head | Tail] = [10,20,30],
#{name := Name} = #{name => <<"A">>, score => 7},
{Value, Head, Tail, Name}.
```

**Interpretation and pitfalls.** The result contains 42, 10, [20,30] and a binary A. A map pattern with := requires the key to exist; extra keys are allowed. Tuple patterns require matching arity. Matching is directional in the sense that the left expression must be a legal pattern.

**Practice and self-check.** Match a nested tuple {result,{ok,7}}. Try matching {ok,X} against {error,reason} in a separate test. Replace the ordinary match with case to handle both possible results.



## 4. Function clauses and guards

A named function can have several clauses with the same arity. Clauses are tried in written order and eligible guards further restrict their matches. A guard uses a restricted set of operations without arbitrary function calls or side effects. A final broad clause can provide a defined fallback when earlier cases do not match. Explicitly document accepted argument types; an unhandled call can produce function_clause. Recursion and higher-order functions commonly replace mutable loop variables.


**Syntax and example**

```erlang
classify(N) when is_integer(N), N < 0 -> negative;
classify(N) when is_integer(N), N =:= 0 -> zero;
classify(N) when is_integer(N), N > 0 -> positive;
classify(_) -> invalid.
```

**Interpretation and pitfalls.** =:= is exact term equality; == permits numeric comparison between integer and float representations. Commas in a guard denote conjunction, while semicolon-separated guard alternatives provide disjunction. A guard failure selects a different clause rather than behaving like a normal function body exception.

**Practice and self-check.** Test classify(-1), classify(0), classify(2) and classify(2.0). Reorder a catch-all clause before the specific clauses and explain why it prevents the specific rules from being reached.



## 5. Lists and recursion

A list is either empty or consists of a head and a tail. Proper lists end in []; improper lists end in another term. Prepending with [X|Xs] is normally inexpensive, while repeated concatenation of an expanding left list with ++ traverses that left list. Tail recursion allows a process to iterate without accumulating unnecessary call frames for suitable code. Use an accumulator and reverse once for many list-building tasks.


**Syntax and example**

```erlang
sum_list(Xs) -> sum_list(Xs, 0).
sum_list([], Acc) -> Acc;
sum_list([X|Xs], Acc) -> sum_list(Xs, Acc+X).
```

**Interpretation and pitfalls.** sum_list([1,2,3]) returns six. sum_list/1 and sum_list/2 are distinct functions. Arithmetic on nonnumeric input will error unless clauses validate it. The empty-list base case establishes termination and supplies the identity value.

**Practice and self-check.** Implement list length using a tail-recursive accumulator. Compare a naive append-based reverse with an accumulator-based reverse for a small input and reason about their asymptotic work.



## 6. Higher-order functions and comprehensions

Erlang functions are first-class values. Anonymous functions use fun syntax; existing functions can be referenced by name and arity. The lists module includes map, filter, foldl, foldr, sort and many other operations. List comprehensions generate elements from input lists and optional filters. Functional expressions should still account for input sizes: intermediate lists and nested comprehensions can consume substantial memory, and a side-effecting function may complicate reasoning.


**Syntax and example**

```erlang
Xs = [1,2,3,4,5],
Squares = lists:map(fun(X) -> X*X end, Xs),
Even = lists:filter(fun(X) -> X rem 2 =:= 0 end, Xs),
Total = lists:foldl(fun(X,A) -> X+A end, 0, Xs),
[X*X || X <- Xs, X rem 2 =:= 0].
```

**Interpretation and pitfalls.** The final expression returns [4,16]. The fold starts with accumulator zero and receives each element before the accumulator. Comprehensions generally preserve generator order. An anonymous closure captures suitable referenced bindings from its enclosing scope.

**Practice and self-check.** Build a function that maps a list of records to numeric scores, then sums only valid scores. Decide whether invalid values should be filtered, reported or rejected.



## 7. Tuples maps and records

Tuples store a fixed number of positional terms and are commonly used for tagged results such as {ok,Value}. Maps store key-value associations and support adding or replacing keys without mutating the old map. Records provide compile-time field names for tuples and often appear in older OTP code and libraries. Record definitions are available through source or include files; they are not inherently a separate runtime object kind. Design external interfaces with stable names and documented shapes.


**Syntax and example**

```erlang
M = #{id => 1, score => 10},
M2 = M#{score := 12, unit => <<"kg">>},
maps:get(score, M2),
maps:get(status, M2, unknown),
maps:keys(M2).
```

**Interpretation and pitfalls.** := updates an existing key and errors if it is absent; => permits insertion or replacement. M remains unchanged. Map iteration order should not be treated as a stable business ordering unless explicitly using a guaranteed ordered operation. Maps can contain terms of several types as keys and values.

**Practice and self-check.** Read a missing key with and without a default. Add a status key, pattern-match required fields, and verify the original map still contains score 10.



## 8. Binaries bit syntax and Unicode

Binaries represent sequences of bytes, while bitstrings can have a bit length not divisible by eight. Bit syntax supports construction and matching with fields of specified sizes, signedness, and byte order. This makes Erlang useful for protocol and file-format parsing. Text encoding is a separate contract: a binary containing bytes is not automatically validated UTF-8. Erlang charlists are lists of code points; functions expecting iodata or Unicode chardata have different accepted representations.


**Syntax and example**

```erlang
Packet = <<1:8, 513:16/big-unsigned-integer, "ABC">>,
<<Version:8, Length:16/big-unsigned-integer, Payload/binary>> = Packet,
{Version, Length, Payload, byte_size(Payload)}.
```

**Interpretation and pitfalls.** The fields decode as version 1, number 513 and payload binary ABC of length three. The length field is merely a sample integer here; for a real frame, validate that it agrees with the available bytes. Pattern matching on a malformed or short binary can fail.

**Practice and self-check.** Construct a two-byte length prefix matching a payload's byte_size, then parse only that number of bytes and retain the remainder. Reject inconsistent lengths rather than allocating unbounded memory.



## 9. Case if and exception handling

case evaluates a term and matches it against clauses. if evaluates guards rather than arbitrary function bodies in its conditions, and should include a fallback when appropriate. try supports handling selected errors, throws and exits, with an optional after cleanup block. Distinguish normal tagged error returns from exceptions indicating unexpected failures. Catching every failure can obscure programming defects; a process supervisor provides a more structured strategy for recovering from selected process failures.


**Syntax and example**

```erlang
parse_integer(Bin) when is_binary(Bin) ->
  try binary_to_integer(Bin) of
    N -> {ok, N}
  catch
    error:badarg -> {error, invalid_integer}
  end.
```

**Interpretation and pitfalls.** The parser returns {ok,42} for <<"42">> and a tagged error for <<"abc">>. It requires a binary argument. Errors, throws and exits are distinct exception classes, and the optional stack trace in catch can support diagnostics. Do not use exceptions as the only mechanism for validating all external data.

**Practice and self-check.** Add a fallback clause for nonbinary terms and a maximum accepted digit length. Test empty input, signed integers and invalid characters according to the intended input format.



## 10. Processes and message passing

Erlang processes have independent execution state and communicate using messages. They are scheduled by the VM rather than corresponding one-to-one with ordinary OS processes. spawn creates a process and returns its PID. The ! operator sends a message asynchronously; it does not establish that the receiver processed the message. receive selects a matching message from the mailbox, and an unmatched message normally remains queued. Protocols should define message shapes and timeout handling explicitly.


**Syntax and example**

```erlang
Parent = self(),
Pid = spawn(fun() -> Parent ! {done, 42} end),
receive
  {done, N} -> {ok,N}
after 1000 -> timeout
end.
```

**Interpretation and pitfalls.** self() returns the current PID. The spawned function captures Parent and sends its result. The timeout is in milliseconds. A process may have unrelated messages in its mailbox, so real request-response protocols should use unique references or other correlation.

**Practice and self-check.** Spawn several workers returning tagged results. Add each worker's PID or a unique reference to the message. Confirm you can associate out-of-order replies with the correct requests.



## 11. Stateful server loop

A process can represent mutable conceptual state by recursing with a new immutable value. A receive loop handles requests and passes updated state to the next call. A server should consider unsupported messages, mailbox growth, lifecycle and the protocol used by clients. An arbitrary process can send messages to a known PID; validate requests rather than assuming every sender is trusted. Use OTP gen_server in real services unless there is a specific reason for a custom protocol.


**Syntax and example**

```erlang
counter(N) ->
  receive
    {inc, K} when is_integer(K) -> counter(N+K);
    {get, From, Ref} when is_pid(From) ->
      From ! {Ref, N}, counter(N);
    stop -> ok;
    _Unknown -> counter(N)
  end.
```

**Interpretation and pitfalls.** The initial server starts with spawn(fun() -> counter(0) end) from a suitable module function. A client sends {get,self(),Ref} and waits for {Ref,N}. The wildcard deliberately discards unknown messages; production choices may include diagnostics or explicit rejection.

**Practice and self-check.** Send {inc,5} and {inc,2} from one client before get; expect seven. Test a stop message and monitor process termination. Define what invalid increments should do.



## 12. Links monitors and failure handling

A link establishes a bidirectional relationship whose exit signals can influence connected process lifecycles. Monitors are unidirectional and deliver a DOWN message identifying the monitored process and exit reason. spawn_link and spawn_monitor combine creation with relationship establishment. A process can trap exits under appropriate circumstances, converting certain exit signals into messages. OTP supervisors use links and restart policies to manage children. Avoid linking unrelated processes if one failure should not take down the other.


**Syntax and example**

```erlang
{Pid, Ref} = spawn_monitor(fun() -> ok end),
receive
  {'DOWN', Ref, process, Pid, Reason} -> Reason
after 1000 -> timeout
end.
```

**Interpretation and pitfalls.** Normal termination produces reason normal. A monitor does not automatically restart the child or cancel arbitrary work. demonitor can remove an active monitor, with flush options useful to clear a corresponding pending notification. Always match on the monitor reference.

**Practice and self-check.** Change the spawned function to exit(test_failure). Inspect the DOWN reason. Compare behavior with a linked process in an isolated test where you control exit handling.



## 13. Gen server behavior

gen_server is an OTP behavior that standardizes synchronous calls, asynchronous casts, initialization, state transitions and termination. Callback modules define business operations; OTP supplies the process loop and system integration. A synchronous call returns a reply or exits on certain failures such as timeout. A cast does not return an application reply. Keep callbacks responsive and avoid performing unrelated long-running work inside a serialized server unless intentional.


**Syntax and example**

```erlang
-module(counter_server).
-behaviour(gen_server).
-export([start_link/0, init/1, handle_call/3, handle_cast/2]).
start_link() -> gen_server:start_link(?MODULE, 0, []).
init(N) -> {ok,N}.
handle_call(get, _From, N) -> {reply,N,N};
handle_call(_, _From, N) -> {reply,{error,bad_request},N}.
handle_cast({inc,K}, N) when is_integer(K) -> {noreply,N+K};
handle_cast(_, N) -> {noreply,N}.
```

**Interpretation and pitfalls.** The module defines the required callbacks shown for ordinary calls and casts; additional callbacks may be appropriate for info messages, cleanup and upgrades. Start with {ok,P}=counter_server:start_link(). Send gen_server:cast(P,{inc,3}) then gen_server:call(P,get) from the same client.

**Practice and self-check.** Verify three is returned after the cast and get. Add a synchronous increment operation returning the new count. Test malformed requests and decide how the server should report them.



## 14. Supervision trees

OTP supervisors start and monitor child processes according to child specifications. A one_for_one strategy restarts the failed child independently; one_for_all and rest_for_one express different dependencies. Restart types such as permanent, transient and temporary determine whether selected terminations trigger restarts. Restart intensity limits prevent endless rapid failures from consuming the system. Supervision provides recovery structure but does not undo external side effects or guarantee a repeated operation is safe.


**Syntax and example**

```erlang
-module(counter_sup).
-behaviour(supervisor).
-export([start_link/0, init/1]).
start_link() -> supervisor:start_link(?MODULE, []).
init([]) ->
  Flags = #{strategy => one_for_one, intensity => 3, period => 5},
  Kids = [#{id => counter, start => {counter_server,start_link,[]}, restart => permanent}],
  {ok,{Flags,Kids}}.
```

**Interpretation and pitfalls.** This supervises the previously defined counter_server. The default child type is worker, and default shutdown settings may be suitable only for simple cases. A restarted counter loses its in-memory count unless state is recovered from an appropriate durable source.

**Practice and self-check.** Start the supervisor in a test environment and inspect supervisor:which_children. Terminate the child intentionally, confirm a new PID appears, and document which state is lost or restored.



## 15. OTP applications and projects

An OTP application groups modules, dependencies and startup configuration into a deployable logical unit. An application callback can start the top-level supervisor, whose descendants form the service lifecycle. Rebar3 is a common build tool for creating projects, compiling dependencies, executing tests and assembling releases. Lock dependency versions and inspect package provenance. A release integrates applications and runtime configuration for deployment rather than relying on a developer's interactive shell.


**Syntax and example**

```bash
rebar3 new app samples
cd samples
rebar3 compile
rebar3 eunit
rebar3 shell
```

**Interpretation and pitfalls.** These commands require a suitable Erlang/OTP and Rebar3 installation. The generated application structure depends on the tool version. Configure application environment values separately from source code and avoid placing secrets directly in version-controlled files.

**Practice and self-check.** Add a pure utility module and test under test/. Run tests from a clean checkout with locked dependencies. Create a startup callback that returns a supervisor PID and validate orderly shutdown.



## 16. ETS and state storage

ETS provides in-memory term storage with table types such as set, ordered_set, bag and duplicate_bag. A set stores at most one object per key by default. Access options control which processes may read or write; table ownership and heir configuration influence lifetime. ETS supports concurrent access patterns but individual operation guarantees do not automatically make a multi-step sequence transactional. Persistent data needs separate storage or recovery design.


**Syntax and example**

```erlang
Tab = ets:new(scores, [set, protected]),
true = ets:insert(Tab, {alice, 10}),
[{alice, 10}] = ets:lookup(Tab, alice),
ets:update_counter(Tab, alice, {2, 5}),
ets:delete(Tab).
```

**Interpretation and pitfalls.** update_counter returns 15 in this example. The protected table allows other processes to read while the owner writes. Without named_table, the identifier returned by ets:new is used for access. Table operations can fail if ownership, access or key assumptions are wrong.

**Practice and self-check.** Insert the same set key twice and inspect the remaining object. Compare with a bag. Design a counter update using the atomic update operation rather than lookup followed by insert.



## 17. Timers and mailbox pressure

receive after provides a local waiting timeout; erlang:send_after and erlang:start_timer can schedule messages. Timers do not establish exact real-time delivery because scheduling and mailbox processing introduce delays. Use monotonic time for elapsed-duration measurements rather than wall-clock time. Unbounded mailboxes can cause memory growth and increased latency when producers outrun consumers. Implement bounded demand, admission control or acknowledgments where appropriate.


**Syntax and example**

```erlang
Timer = erlang:send_after(100, self(), tick),
receive
  tick -> received
after 1000 -> timeout
end,
erlang:cancel_timer(Timer).
```

**Interpretation and pitfalls.** The scheduled tick becomes eligible after roughly the requested delay; execution may occur later. Cancellation can race with delivery, so a robust protocol may include timer references or generation identifiers. process_info(Pid,message_queue_len) can help diagnose queue growth.

**Practice and self-check.** Send several tagged timer messages and track the corresponding request IDs. Simulate a slow consumer with a small bounded producer. Observe queue length without generating unlimited messages.



## 18. Distributed Erlang

Erlang nodes can communicate over a configured distribution mechanism; remote process identifiers and registered process names can participate in messaging. Distributed applications must account for node disconnection, network partitions, delay and independent failures. A message send or remote call cannot by itself prove exactly-once execution across failures. Configure node identity, authentication, transport security and network isolation according to deployment requirements; do not expose a development distribution port to untrusted networks.


**Syntax and example**

```erlang
node().
nodes().
% On a trusted connected node, Target is an existing node atom:
% net_adm:ping(Target).
% erpc:call(Target, erlang, node, []).
```

**Interpretation and pitfalls.** These calls inspect local and connected node state. Remote call behavior depends on established distribution and compatible OTP environments. A shared cookie alone should not be treated as a comprehensive security architecture for untrusted networks.

**Practice and self-check.** In a controlled local development environment, configure two nodes using documented distribution settings. Observe node lists, then stop one node and handle the resulting disconnection without assuming a successful remote action.



## 19. Testing and pattern contracts

EUnit provides lightweight automated tests and macros such as assertEqual. Common Test supports broader suites and integration scenarios. Pure functions are easy to test directly; concurrent services require controllable lifecycle and timeouts. Avoid tests that depend on arbitrary sleeps or incidental message ordering across independent senders. Use monitored processes, explicit acknowledgments and bounded waits to verify asynchronous behavior deterministically where possible.


**Syntax and example**

```erlang
-module(example_tests).
-include_lib("eunit/include/eunit.hrl").
add_test() ->
  ?assertEqual(42, example:add(20,22)),
  ?assertEqual(0, example:add(-1,1)).
```

**Interpretation and pitfalls.** The sample assumes example.erl from the first section is compiled and available. EUnit discovers appropriately named test functions. Exception tests should assert expected error classes and reasons rather than catching everything. Property-based testing can explore broader input distributions using optional tools.

**Practice and self-check.** Add tests for list recursion, malformed binary frames and counter operations. Ensure supervised test processes are stopped at teardown. Test error paths instead of only valid input.



## 20. Observability and performance

Inspect running processes, memory and VM statistics using documented tools such as observer, process_info and telemetry or logging facilities suitable for the application. Measure latency distributions, throughput, mailbox sizes and resource utilization under representative load. Avoid holding unnecessary references to large binaries or accumulating huge lists in server state. Message passing and process isolation have overheads; use an appropriate process granularity rather than creating arbitrary numbers of long-lived processes.


**Syntax and example**

```erlang
erlang:memory().
erlang:system_info(process_count).
process_info(self(), [message_queue_len, memory, reductions]).
logger:info("service started").
```

**Interpretation and pitfalls.** Observer may require graphical support and appropriate permissions. Diagnostic tools can themselves impose overhead and reveal sensitive state. Keep structured logs concise, avoid sensitive values, and set useful severity levels. Test overload behavior and verify that supervision is not causing repeated restart storms.

**Practice and self-check.** Profile a small message-processing service at controlled input rates. Record queue length and response latency. Add backpressure and compare both correctness and throughput under a bounded workload.



## Further reading

- Erlang/OTP documentation: Getting Started, Reference Manual, System Principles, Design Principles and stdlib manuals.
- Learn You Some Erlang for Great Good! for additional educational examples.


---
Use the examples to build small controlled experiments, then consult the named primary references for complete specifications and edge cases. Verify assumptions about inputs, outputs, dependencies, execution environment and error behavior before integrating a snippet into a larger program.
