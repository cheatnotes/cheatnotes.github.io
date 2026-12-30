# Streamlit Cheat Sheet

Build a model evaluation dashboard, batch inputs with a form and test reruns with AppTest.

Explore how a confidence threshold changes the number of accepted predictions. A form keeps intermediate edits from immediately changing the dashboard. The local dataset has two positive labels.

## Streamlit commands

Use streamlit run for browser sessions and plain Python for the two AppTest suites. The dashboard also supports a terminal smoke check. Keep credentials in an ignored private settings file.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://docs.streamlit.io/develop/api-reference/cli) · 30 commands

### Prepare the workspace

**Check** · Use Python 3.12 for the included fixtures. Confirm the interpreter before installing dependencies.

```bash
python --version
```

**Change** · Create a clean environment in the extracted examples folder to avoid dependency conflicts.

```bash
python -m venv .venv
```

**Change** · Select the environment in Bash. Run the remaining Python commands in this shell.

```bash
source .venv/bin/activate
```

**Check** · Verify that the shell resolves Python to the intended virtual environment.

```bash
python -c 'import sys; print(sys.executable)'
```

**Change** · Install the direct dependency versions supplied with the examples. Resolve any platform-specific wheel differences before continuing.

```bash
python -m pip install -r requirements.txt
```

**Check** · Inspect the main distribution version, installation path and dependencies.

```bash
python -m pip show streamlit
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import streamlit as st; print("Import OK")'
```

**Change** · Record the full resolved environment in a new file. Review private package URLs before sharing.

```bash
python -m pip freeze > lab-lock.txt
```

**Check** · Compare installed packages with the environment used to reproduce an issue.

```bash
python -m pip list --format=columns
```

### Run the three included examples

**Change** · Check syntax before running the dashboard.py example. This does not execute application logic.

```bash
python -m py_compile dashboard.py
```

**Change** · Filter a table and recompute a metric. At the initial threshold two rows contribute a total of 13.

```bash
python dashboard.py
```

**Change** · Check syntax before running the test_ui.py example. This does not execute application logic.

```bash
python -m py_compile test_ui.py
```

**Change** · Drive a widget without a browser. The displayed metric changes from 4 to 14.

```bash
python test_ui.py
```

**Change** · Check syntax before running the session.py example. This does not execute application logic.

```bash
python -m py_compile session.py
```

**Change** · Keep counters across reruns. The final count is two.

```bash
python session.py
```

### Launch and configure

**Check** · Confirm the launcher resolves to the expected version.

```bash
streamlit version
```

**Check** · Review active configuration privately before sharing a reproduction.

```bash
streamlit config show
```

**Change** · Start the included dashboard on the local machine.

```bash
streamlit run dashboard.py --server.address 127.0.0.1
```

**Change** · Avoid the standard port when running a second app.

```bash
streamlit run dashboard.py --server.address 127.0.0.1 --server.port 8510
```

**Change** · Launch without opening a browser automatically.

```bash
streamlit run dashboard.py --server.address 127.0.0.1 --server.headless true
```

**Change** · Turn off file watching when testing on a mounted filesystem.

```bash
streamlit run dashboard.py --server.address 127.0.0.1 --server.fileWatcherType none
```

**Change** · Check text and chart contrast against the dark theme.

```bash
streamlit run dashboard.py --server.address 127.0.0.1 --theme.base dark
```

**Change** · Inspect rerun behavior privately with verbose diagnostics.

```bash
streamlit run dashboard.py --server.address 127.0.0.1 --logger.level debug
```

### Health and automated tests

**Check** · Probe the default local server independently of widget correctness.

```bash
curl -fsS http://127.0.0.1:8501/_stcore/health
```

**Check** · Check whether the alternate port serves the application.

```bash
curl -sSI http://127.0.0.1:8510/
```

**Check** · Inspect the configured default before applying per-run overrides.

```bash
python -c 'import streamlit as st; print(st.get_option("server.port"))'
```

**Check** · Review the configured uploader limit in megabytes.

```bash
python -c 'import streamlit as st; print(st.get_option("server.maxUploadSize"))'
```

**Check** · Read the initial dashboard total from the simulated session.

```bash
python -c 'import streamlit as st; from streamlit.testing.v1 import AppTest; a=AppTest.from_file("dashboard.py").run(); print(a.metric[0].value)'
```

**Check** · Verify filtering at the highest score leaves only the matching row.

```bash
python -c 'import streamlit as st; from streamlit.testing.v1 import AppTest; a=AppTest.from_file("dashboard.py").run(); a.slider[0].set_value(8).run(); print(a.metric[0].value)'
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install streamlit==1.69.0
```

### 1. Filter a table and recompute a metric

Run with streamlit run dashboard.py. Moving the slider reruns the script and derives the table and total from the same filtered rows. The pure filter can also be checked in a terminal.

Save as dashboard.py and run python dashboard.py.

```python
import streamlit as st

rows = [{"name": "A", "score": 3}, {"name": "B", "score": 5},
        {"name": "C", "score": 8}]
threshold = st.slider("Minimum", 0, 10, 5)
visible = [r for r in rows if r["score"] >= threshold]
total = sum(r["score"] for r in visible)
st.metric("Total score", total)
st.dataframe(visible)
print(total)
```

> **Expected result** · At the initial threshold two rows contribute a total of 13.

### 2. Drive a widget without a browser

AppTest starts a simulated session. Setting a widget value changes its state, and run performs the rerun needed to refresh the metric. Use this sequence in regression tests.

Save as test_ui.py and run python test_ui.py.

```python
from streamlit.testing.v1 import AppTest

source = """
import streamlit as st
n = st.slider('Items', 0, 10, 2)
st.metric('Double', 2 * n)
"""
app = AppTest.from_string(source).run()
assert not app.exception
assert app.metric[0].value == "4"
app.slider[0].set_value(7).run()
assert app.metric[0].value == "14"
print(app.metric[0].value)
```

> **Expected result** · The displayed metric changes from 4 to 14.

### 3. Keep counters across reruns

Initialize state only once per session. Simulate two button clicks and make sure the counter survives both reruns. Separate sessions would get independent counters.

Save as session.py and run python session.py.

```python
from streamlit.testing.v1 import AppTest

app = AppTest.from_string("""
import streamlit as st
if "n" not in st.session_state:
    st.session_state.n = 0
if st.button("Increment"):
    st.session_state.n += 1
st.metric("Count", st.session_state.n)
""").run()
for _ in range(2):
    app.button[0].click().run()
assert app.metric[0].value == "2"
print(app.metric[0].value)
```

> **Expected result** · The final count is two.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `st.form` | Group inputs into one submission |
| `session_state` | Retain values across reruns |
| `metric` | Show one result |
| `form_submit_button` | Commit form values |
| `AppTest` | Exercise widgets from Python |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
streamlit>=1.44,<2
```

## Worked example

### `app.py`

```python
import streamlit as st

rows = [(0.92, 1), (0.72, 0), (0.64, 1), (0.18, 0)]
st.title("Threshold review")
if "cutoff" not in st.session_state:
    st.session_state.cutoff = 0.5

with st.form("settings"):
    value = st.slider("Threshold", 0.0, 1.0, 0.5, step=0.05)
    if st.form_submit_button("Apply"):
        st.session_state.cutoff = value

chosen = [label for score, label in rows if score >= st.session_state.cutoff]
precision = sum(chosen) / len(chosen) if chosen else None
st.metric("Selected", len(chosen))
st.metric("Precision", f"{precision:.1%}" if precision is not None else "N/A")
st.caption(f"Applied cutoff: {st.session_state.cutoff:.2f}")
```

```bash
python -m streamlit run app.py --server.address 127.0.0.1
```

At 0.50 three rows are selected and precision is 66.7%. At 0.80 only the first row qualifies. Precision rises to 100% while one actual positive is missed.

## Verify the result

### `check.py`

```python
from streamlit.testing.v1 import AppTest

app = AppTest.from_file("app.py").run()
assert not app.exception
assert app.metric[0].value == "3"
app.slider[0].set_value(0.8)
app.button[0].click().run()
assert app.metric[0].value == "1"
print(app.metric[1].value)
```

```bash
python check.py
```

AppTest runs the script without a browser. The button click submits the edited slider value. The last metric should read 100.0%.

## Practice exercise

Add recall by dividing the number of selected positives by the total actual positives. Compare the 0.50 and 0.80 settings.

## Troubleshooting

**Slider appears inactive** — Click Apply. Widgets inside this form send changes together.

**No selected rows** — Precision has no denominator. Display N/A to distinguish it from measured zero precision.

## Official documentation

[Streamlit reference](https://docs.streamlit.io/develop/api-reference/execution-flow/st.form)


## Practice lab

### Widget edits change only part of a report

Record pending and applied settings separately. Change two fields, submit the form once and verify that all metrics use the same snapshot. Repeat with an empty selection and ensure cached calculations include every relevant input in their cache keys.

## Streamlit Python API

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Button

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/widgets/button.py`

**`ButtonMixin.button`**

Display a button widget.

`label` — A short label explaining to the user what this button is for. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

Unsupported Markdown elements are unwrapped so only their children (text contents) render. Common block-level Markdown (headings, lists, blockquotes) is automatically escaped and displays as literal text in labels.

`key` — An optional string or integer to use as the unique key for the widget. If this is `None` (default), a key will be generated for the widget based on the values of the other parameters. No two widgets may have the same key. Assigning a key stabilizes the widget's identity and preserves its state across reruns even when other parameters change.

A key lets you access the widget's value via `st.session_state[key]` (read-only).

Additionally, if `key` is provided, it will be used as a CSS class name prefixed with `st-key-`.

`help` — A tooltip that gets displayed when the button is hovered over. If this is `None` (default), no tooltip is displayed.

The tooltip can optionally contain GitHub-flavored Markdown, including the Markdown directives described in the `body` parameter of `st.markdown`.

`on_click` — An optional callback invoked when this button is clicked.

`args` — An optional list or tuple of args to pass to the callback.

`kwargs` — An optional dict of kwargs to pass to the callback.

`icon_position` — The position of the icon relative to the button label. This defaults to `"left"`.

`disabled` — An optional boolean that disables the button if set to `True`. The default is `False`.

`use_container_width` — Whether to expand the button's width to fill its parent container. If `use_container_width` is `False` (default), Streamlit sizes the button to fit its contents. If `use_container_width` is `True`, the width of the button matches its parent container.

In both cases, if the contents of the button are wider than the parent container, the contents will line wrap.

The following special keys are supported: Backspace, Delete, Down, End, Enter, Esc, Home, Left, PageDown, PageUp, Right, Space, Tab, and Up.

The following modifiers are supported: Alt, Ctrl, Cmd, Meta, Mod, Option, Shift.

When a single-row label is truncated with an ellipsis and no `help` is set, hovering reveals the full label. Icons and keyboard shortcuts remain visible.

Each size also sets its own padding. The label font size doesn't change, and a label that wraps onto several lines makes the button taller. `size` doesn't change what `width` means, but with `width="content"` `"small"` makes the button narrower. Use `"small"` for dense desktop toolbars, because touch screens need larger targets.

Returns ------- bool True if the button was clicked on the last run of the app, False otherwise.

**`ButtonMixin.download_button`**

Display a download button widget.

This is useful when you would like to provide a way for your users to download a file directly from your app.

If you pass the data directly to the `data` parameter, then the data is stored in-memory while the user is connected. It's a good idea to keep file sizes under a couple hundred megabytes to conserve memory or use deferred data generation by passing a callable to the `data` parameter.

If you want to prevent your app from rerunning when a user clicks the download button, wrap the download button in a fragment.

`data` — The contents of the file to be downloaded or a callable that returns the contents of the file.

File contents can be a string, bytes, or file-like object. File-like objects include `io.BytesIO`, `io.StringIO`, or any class that implements the abstract base class `io.RawIOBase`.

If a callable is passed, it is executed when the user clicks the download button and runs on a separate thread from the resulting script rerun. This deferred generation is helpful for large files to avoid blocking the page script. The callable can't accept any arguments. If any Streamlit commands are executed inside the callable, they will be ignored.

To prevent unnecessary recomputation, use caching when converting your data for download.

`file_name` — str An optional string to use as the name of the file to be downloaded, such as `"my_file.csv"`. If not specified, the name will be automatically generated.

`disabled` — An optional boolean that disables the download button if set to `True`. The default is `False`.

For a list of supported keys and modifiers, see the documentation for |st.button|_.

**`ButtonMixin.link_button`**

Display a link button element.

When clicked, a new tab will be opened to the specified URL. This will create a new session for the user if directed within the app.

`url` — The URL to open on user click.

`key` — An optional string to use for giving this element a stable identity. If this is `None` (default), the element's identity will be determined based on the values of the other parameters.

If `on_click` enables widget behavior and `key` is provided, Streamlit will register the key in Session State to store the button state. The button state is read-only.

`args` — An optional list or tuple of args to pass to the callback when `on_click` is a callable. If `on_click` isn't a callable, this is ignored.

`kwargs` — An optional dict of kwargs to pass to the callback when `on_click` is a callable. If `on_click` isn't a callable, this is ignored.

`disabled` — An optional boolean that disables the link button if set to `True`. The default is `False`.

Returns ------- element or bool If `on_click` is `"ignore"` (default), this command returns an internal placeholder for the button element. Otherwise, this command returns a Boolean value in the same manner as `st.button`: `True` if the button was clicked on the last rerun and `False` if it wasn't.

**`ButtonMixin.page_link`**

Display a link to another page in a multipage app or to an external page.

If another page in a multipage app is specified, clicking `st.page_link` stops the current page execution and runs the specified page as if the user clicked on it in the sidebar navigation.

If an external page is specified, clicking `st.page_link` opens a new tab to the specified page. The current script run will continue if not complete.

If you are using the `pages/` directory instead of `st.navigation`, the Python file must be your entrypoint file or a file in the `pages/` directory.

To link to a page defined by a `callable`, you must use a `Page` object.

`label` — The label for the page link. Labels are required for external pages. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

`icon_position` — The position of the icon relative to the link label. This defaults to `"left"`.

`help` — A tooltip that gets displayed when the link is hovered over. If this is `None` (default), the tooltip is the `help` of the linked page when `page` is a `Page` object or the path of a page passed to `st.navigation`. Otherwise, no tooltip is displayed. Pass `help=""` to show no tooltip even when the page has help.

`disabled` — An optional boolean that disables the page link if set to `True`. The default is `False`.

## Slider

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/widgets/slider.py`

**`SliderMixin.slider`**

Display a slider widget.

This supports int, float, date, time, and datetime types.

This also allows you to render a range slider by passing a two-element tuple or list as the `value`.

The difference between `st.slider` and `st.select_slider` is that `slider` only accepts numerical or date/time data and takes a range as input, while `select_slider` accepts any datatype and takes an iterable set of options.

The same constraint bounds `date` and `datetime` values, which are serialized as microseconds since the epoch: only values from 1684-07-29 to 2255-06-04 can be represented exactly. Streamlit raises an error for a bound outside that range rather than silently shifting it.

`label` — A short label explaining to the user what this slider is for. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

For accessibility reasons, you should never set an empty label, but you can hide it with `label_visibility` if needed. In the future, we may disallow empty labels by raising an exception.

`value` — The value of the slider when it first renders. If a tuple/list of two values is passed here, then a range slider with those lower and upper bounds is rendered. For example, if set to `(1, 10)` the slider will have a selectable range between 1 and 10. This defaults to `min_value`. If the type is not otherwise specified in any of the numeric parameters, the widget will have an integer value.

`step` — The stepping interval. Defaults to 1 if the value is an int, 0.01 if a float, timedelta(days=1) if a date/datetime, timedelta(minutes=15) if a time (or if max_value - min_value &lt; 1 day)

`format` — A printf-style format string or a predefined format name controlling how the interface should display values. This does not impact the return value.

If `step` is a whole number, the `"dollar"`, `"euro"`, and `"accounting"` formats show whole amounts without decimals (e.g. `$1,234` instead of `$1,234.00`). Sliders with a fractional `step` keep the decimals. To always show two decimals, use a printf-style format string such as `"$%,.2f"` or `"€%,.2f"`.

For information about printf-style format strings, see sprintf.js. For example, `format="%0.1f"` adjusts the displayed decimal precision to only show one digit after the decimal. Use `,` for thousand separators (e.g. `"%,d"` yields `"1,234"`).

For information about momentJS format strings, see momentJS. For example, `format="ddd ha"` adjusts the displayed datetime to show the day of the week and the hour ("Tue 8pm").

A key lets you read or update the widget's value via `st.session_state[key]`.

`help` — A tooltip that gets displayed next to the widget label. Streamlit only displays the tooltip when `label_visibility="visible"`. If this is `None` (default), no tooltip is displayed.

`disabled` — An optional boolean that disables the slider if set to `True`. The default is `False`.

`label_visibility` — The visibility of the label. The default is `"visible"`. If this is `"hidden"`, Streamlit displays an empty spacer instead of the label, which can help keep the widget aligned with other widgets. If this is `"collapsed"`, Streamlit displays no label or spacer.

`following` — width of the parent container. - An integer specifying the width in pixels: The widget has a fixed width. If the specified width is greater than the width of the parent container, the width of the widget matches the width of the parent container.

`bind` — Binding mode for syncing the widget's value with a URL query parameter. If this is `None` (default), the widget's value is not synced to the URL. When this is set to `"query-params"`, changes to the widget update the URL, and the widget can be initialized or updated through a query parameter in the URL. This requires `key` to be set. The key is used as the query parameter name.

When the widget's value equals its default, the query parameter is removed from the URL to keep it clean. A bound query parameter can't be set or deleted through `st.query_params`; it can only be programmatically changed through `st.session_state`.

Invalid query parameter values are ignored and removed from the URL. Range sliders use repeated parameters (e.g., `?price=10&price=90`).

When `on_change="ignore"`, slider interactions still update the URL immediately, the same as widgets inside a form. Python receives the new value on the next rerun. A page load or share uses the updated URL value.

`persist_state` — How long to preserve the widget's value when it isn't rendered. If this is `None` (default), the value is lost when the widget stops being rendered or the user switches pages. If this is `"page"`, the value is preserved only while the user stays on the page where the widget is defined (for example, while the widget is conditionally hidden); it is discarded on a page switch and is not restored if the user returns to the page. If this is `"session"`, the value is preserved for the entire session, including across page switches, so it returns when the user navigates back. This requires `key` to be set. If `bind="query-params"` is also set, the binding takes precedence: the value is stored in the URL, so it persists across page switches regardless of the `persist_state` scope.

Returns ------- int/float/date/time/datetime or tuple of int/float/date/time/datetime The current value of the slider widget. The return type matches the numeric or date/time type of `value`, `min_value`, `max_value`, and `step`. Mixing `int` and `float` across those arguments makes a float slider that returns `float` values.

## Text widgets

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/widgets/text_widgets.py`

**`TextWidgetsMixin.text_input`**

Display a single-line text input widget.

`label` — A short label explaining to the user what this input is for. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

`value` — The text value of this widget when it first renders. This will be cast to str internally. If `None`, will initialize empty and return `None` until the user provides input. Defaults to empty string.

`max_chars` — Max number of characters allowed in text input.

`type` — The type of the text input. This sets the underlying native HTML input type (which controls things like the mobile keyboard and browser autofill) and, for the specialized types, applies overridable smart defaults for `icon`, `placeholder`, `validate`, and `autocomplete`. Defaults to `"default"`.

The smart defaults are only applied when you don't pass a value for `icon`, `placeholder`, `validate`, or `autocomplete`. For each of these, `None` (or omission) uses the type's default, an explicit value overrides it, and `""` forces the feature off (for example, `icon=""` shows no icon).

`effect` — the form already defers all commits until submit.

`disabled` — An optional boolean that disables the text input if set to `True`. The default is `False`.

`required` — An optional boolean that requires a non-empty value if set to `True`. The default is `False`. If this is `True`, empty and whitespace-only values cannot be submitted.

Outside a form, clearing the field does not rerun the app, and the last committed value is kept. Inside a form, submission is blocked until the field has a value. The widget still returns its default value until the user provides input.

When used with `validate`, empty values fail this check and skip validation.

`label_visibility` — The visibility of the label. The default is `"visible"`. If this is `"hidden"`, Streamlit displays an empty spacer instead of the label, which can help keep the widget aligned with other widgets.

Inside a form with `bind="query-params"`, keystrokes still stage the value into widget state (and therefore the URL) before submit-time validation runs. Form submission itself still blocks invalid values from reaching the server.

`live` — Whether the widget commits while the user types, after a pause. Defaults to `False`.

The 250ms default suits most cases. Consider `"200ms"` for inexpensive fragment-scoped filtering and `"300ms"` to `"500ms"` when each update performs expensive computation or a remote request.

Inside `st.form`, `live` has no effect: form widgets only commit on submit. `on_change="ignore"` still wins: each pause stages the value without triggering a rerun. Prefer wrapping live search UI in `@st.fragment` so typing does not rerun the rest of the app. Zero-length and very short delays can cause many reruns; use them sparingly.

This can't be used with `type="password"`. An empty query parameter (e.g., `?my_key=`) clears the widget.

When `on_change="ignore"`, the URL is updated as soon as the value is committed (Enter, blur, search-clear, or a live pause when `live` is set); typing alone does not update it unless `live` is set. As with widgets inside a form, the URL can show a value that Python hasn't received yet. Python receives the new value on the next rerun, so a page load or share uses the updated URL value.

`persist_state` — How long to preserve the widget's value when it isn't rendered. If this is `None` (default), the value is lost when the widget stops being rendered or the user switches pages. If this is `"page"`, the value is preserved only while the user stays on the page where the widget is defined (for example, while the widget is conditionally hidden); it is discarded on a page switch and is not restored if the user returns to the page. If this is `"session"`, the value is preserved for the entire session, including across page switches, so it returns when the user navigates back. This requires `key` to be set. If `bind="query-params"` is also set, the binding takes precedence: the value is stored in the URL, so it persists across page switches regardless of the `persist_state` scope. For example, `st.text_input("Name", key="name", persist_state="session")` keeps the entered text when the widget is hidden and shown again, or when the user navigates to another page and back.

Returns ------- str or None The current value of the text input widget or `None` if no value has been provided by the user.

**`TextWidgetsMixin.text_area`**

Display a multi-line text input widget.

`following` — - `"content"`: The height of the widget matches the height of its content. - `"stretch"`: The height of the widget matches the height of its content or the height of the parent container, whichever is larger. If the widget is not in a parent container, the height of the widget matches the height of its content. - An integer specifying the height in pixels: The widget has a fixed height. If the content is larger than the specified height, scrolling is enabled.

The widget's height can't be smaller than the height of two lines. When `label_visibility="collapsed"`, the minimum height is 68 pixels. Otherwise, the minimum height is 96 pixels.

`max_chars` — Maximum number of characters allowed in text area.

`placeholder` — An optional string displayed when the text area is empty. If None, no text is displayed.

`disabled` — An optional boolean that disables the text area if set to `True`. The default is `False`.

An empty query parameter (e.g., `?my_key=`) clears the widget.

When `on_change="ignore"`, the URL is updated as soon as the value is committed (blurring the field, or pressing Ctrl+Enter / Cmd+Enter); typing alone does not update it. As with widgets inside a form, the URL can show a value that Python hasn't received yet. Python receives the new value on the next rerun, so a page load or share uses the updated URL value.

Returns ------- str or None The current value of the text area widget or `None` if no value has been provided by the user.

## Selectbox

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/widgets/selectbox.py`

**`SelectboxSerde`**

We do not store an option_to_formatted_option mapping because the generic options might not be hashable, which would raise a RuntimeError. So we do two lookups: option -&gt; index -&gt; formatted_option[index].

`options` — The sequence of selectable options.

`formatted_options` — The string representations of each option. The formatted_options correspond to the options sequence by index.

`formatted_option_to_option_index` — A mapping from formatted option strings to their corresponding indices in the options sequence.

`default_option_index` — The index of the default option to use when no selection is made. If None, no default option is selected.

`format_func` — Function to format options for comparison. Used to compare values by their string representation instead of using == directly. This is necessary because widget values are deepcopied, and for custom classes without eq, the deepcopied instances would fail identity comparison.

**`SelectboxMixin.selectbox`**

Display a select widget.

`label` — A short label explaining to the user what this select widget is for. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

`options` — Labels for the select options in an `Iterable`. This can be a `list`, `set`, or anything supported by `st.dataframe`. If `options` is dataframe-like, the first column will be used. Each label will be cast to `str` internally by default.

`index` — The index of the preselected option on first render. If `None`, will initialize empty and return `None` until the user selects an option. Defaults to 0 (the first option).

Users can only clear the widget if you pass `index=None`. To prefill a clearable widget, set its value through Session State using `key`.

`format_func` — Function to modify the display of the options. It receives the raw option as an argument and should output the label to be shown for that option. This has no impact on the return value of the command.

`disabled` — An optional boolean that disables the selectbox if set to `True`. The default is `False`.

`required` — An optional boolean that requires a selection if set to `True`. The default is `False`. If this is `True`, an empty selection (`None`) cannot be submitted.

Inside a form, submission is blocked until the user selects an option. Inside or outside a form, the user can change a selection but can't clear it. The widget still returns its default value until the user selects an option.

`required=True` does not change the widget's default. A selectbox still starts on the option at `index` (the first option by default). Use `index=None` together with `required=True` for an empty required selectbox.

`icon` — An optional emoji or icon to display within the input field to the left of the value. If `icon` is `None` (default), no icon is displayed. If `icon` is a string, the following options are

`valid` — or `icon="🔥"`. Emoji short codes are not supported.

`accept_new_options` — Whether the user can add a selection that isn't included in `options`. If this is `False` (default), the user can only select from the items in `options`. If this is `True`, the user can enter a new item that doesn't exist in `options`.

When a user enters a new item, it is returned by the widget as a string. The new item is not added to the widget's drop-down menu. Streamlit will use a case-insensitive match from `options` before adding a new item.

`filter_mode` — The matching mode used to filter options while the user types. If this is `"fuzzy"` (default), options are matched by in-order subsequence and sorted by match score. If this is `"contains"`, options are matched by case-insensitive substring. If this is `"prefix"`, options are matched by case-insensitive prefix. If this is `None`, typing is disabled and the options are not filtered.

Invalid query parameter values are ignored and removed from the URL. If `index` is `None`, an empty query parameter (e.g., `?my_key=`) clears the widget.

When `on_change="ignore"`, the URL is updated as soon as the value is committed (clicking an option, confirming with Enter, adding a new option, or clearing the value); typing or filtering alone does not update it. As with widgets inside a form, the URL can show a value that Python hasn't received yet. Python receives the new value on the next rerun, so a page load or share uses the updated URL value.

Returns ------- any The selected option or `None` if no option is selected.

This is a copy of the selected option, not the original.

## Form

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/form.py`

**`FormMixin.form`**

Create a form that batches elements together with a "Submit" button.

A form is a container that visually groups other elements and widgets together, and contains a Submit button. When the form's Submit button is pressed, all widget values inside the form will be sent to Streamlit in a batch.

To add elements to a form object, you can use `with` notation (preferred) or just call methods directly on the form. See examples below.

`key` — A string that identifies the form. Each form must have its own key. (This key is not displayed to the user in the interface.)

`clear_on_submit` — If True, all widgets inside the form will be reset to their default values after the user presses the Submit button. Defaults to False. (Note that Custom Components are unaffected by this flag, and will not be reset to their defaults on form submission.)

`enter_to_submit` — Whether to submit the form when a user presses Enter while interacting with a widget inside the form.

If this is `True` (default), pressing Enter while interacting with a form widget is equivalent to clicking the first `st.form_submit_button` in the form.

If this is `False`, the user must click an `st.form_submit_button` to submit the form.

If the first `st.form_submit_button` in the form is disabled, the form will override submission behavior with `enter_to_submit=False`.

`border` — Whether to show a border around the form. Defaults to True.

**`FormMixin.form_submit_button`**

Display a form submit button.

When this button is clicked, all widget values inside the form will be sent from the user's browser to your Streamlit server in a batch.

Every form must have at least one `st.form_submit_button`. It is the only way to submit a form: without it, the widget values inside the form are never sent to your app, so the form is non-functional. An `st.form_submit_button` cannot exist outside of a form.

`label` — A short label explaining to the user what this button is for. This defaults to `"Submit"`. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

`disabled` — Whether to disable the button. If this is `False` (default), the user can interact with the button. If this is `True`, the button is grayed-out and can't be clicked.

Returns ------- bool True if the button was clicked.

## Layouts

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/layouts.py`

**`LayoutsMixin.container`**

Insert a multi-element container.

Inserts an invisible container into your app that can be used to hold multiple elements. This allows you to, for example, insert multiple elements into your app out of order.

To add elements to the returned container, you can use the `with` notation (preferred) or just call commands directly on the returned object. See examples below.

`border` — Whether to show a border around the container. If `None` (default), a border is shown if the container is set to a fixed height and not shown otherwise.

For a titled panel, use `st.card` instead.

`key` — An optional string to give this element a stable identity. If this is `None` (default), the element's identity will be determined based on the values of the other parameters.

`horizontal` — Whether to use horizontal flexbox layout. If this is `False` (default), the container's elements are laid out vertically. If this is `True`, the container's elements are laid out horizontally and, by default, wrap onto additional rows if they don't fit within the container's width. Use `wrap` to instead keep the elements in a single, horizontally scrolling row.

Setting `wrap=False` with `horizontal=False` raises an exception, since there is no horizontal row of elements to keep in a single, scrolling row.

When `horizontal` is `False`, `"distribute"` aligns the elements the same as `"left"`.

When `horizontal` is `True`, `"distribute"` stretches each element to the height of its row. Elements that fill their space, like bordered containers and bordered metrics, visibly stretch. Other elements keep their height and sit at the top of the row.

The rem unit is relative to the `theme.baseFontSize` configuration option.

The minimum gap applies to both the vertical and horizontal gaps between the elements. Elements may have larger gaps in one direction if you use a distributed horizontal alignment or fixed height.

`autoscroll` — Whether to automatically scroll to the bottom when new content is added. This only has an effect when the container has a fixed height (scrolling enabled). If this is `None` (default), auto-scroll is enabled when the container has a fixed height and contains |st.chat_message|_ elements. If this is `True`, auto-scroll is always enabled for containers with fixed height. If this is `False`, auto-scroll is always disabled.

**`LayoutsMixin.columns`**

Insert containers laid out as side-by-side columns.

Inserts a number of multi-element containers laid out side-by-side and returns a list of container objects.

To add elements to the returned containers, you can use the `with` notation (preferred) or just call methods directly on the returned object. See examples below.

`following` — - `"xsmall"`: 0.5rem gap between the columns. - `"small"` (default): 1rem gap between the columns. - `"medium"`: 2rem gap between the columns. - `"large"`: 4rem gap between the columns. - `"xlarge"`: 6rem gap between the columns. - `"xxlarge"`: 8rem gap between the columns. - A non-negative integer specifying the gap in pixels. For example, `gap=20` sets a 20-pixel gap. - `None`: No gap between the columns.

`vertical_alignment` — The vertical alignment of the content inside the columns. The default is `"top"`.

`border` — Whether to show a border around the column containers. If this is `False` (default), no border is shown. If this is `True`, a border is shown around each column. For a titled panel in a column, use `st.card` inside it, and pass `border=False` to the card if the columns have borders.

`divider` — Whether to show a vertical line between adjacent columns. If this is `False` (default), no lines are shown. If this is `True`, a line in the theme's border color is shown between adjacent columns. The lines are hidden when the columns stack: on a narrow screen when `wrap=True`, and in print when the row contains a chart, dataframe, or table. You can combine `divider` with `border`. Unlike `divider` in `st.header`, this parameter only accepts a boolean, and the line always uses the border color.

`wrap` — Whether columns may stack vertically on narrow viewports. If this is `True` (default), columns stack when the viewport is at most `640px` wide. If this is `False`, stacking is disabled and columns stay in a single row. Columns shrink until a usable minimum width, then the column group scrolls horizontally instead of overflowing the page.

Returns ------- list of containers A list of container objects.

Type checkers then report mismatched unpacking, such as `a, b = st.columns(3)` or `a, b = st.columns((1, 2, 3))`. Every other `spec` is a list, including a non-literal integer, a list of widths, and a tuple longer than 6 or of unknown length. Streamlit always returns a list, so tuple-only operations are not valid. To annotate a variable or parameter that holds columns from any `spec`, use `Sequence[DeltaGenerator]`.

**`LayoutsMixin.grid`**

Insert a responsive grid container.

Inserts a grid for repeated cards, metric walls, galleries, and dashboard panels. Direct children become cells and reflow with the available width. Use `st.columns` for a known side-by-side split and `st.container(horizontal=True)` for natural-width toolbars.

To add elements to the returned container, use the `with` notation (preferred) or call commands on the returned object. Group multiple elements or span tracks with `grid.cell()`.

`st.empty()` as a direct child reserves a cell. Later writes replace that cell and do not insert a new one. A heading inside the grid also takes a cell, so keep section headings outside the grid.

Cell border and padding sit inside this width. With `wrap=True`, the grid drops a column before cells would be narrower than this width; once one column remains, it uses the container width and may be narrower. With `wrap=False`, cells shrink to this width and the grid then scrolls horizontally.

Setting `wrap=False` with `columns="auto"` raises an exception, because there is no declared column count to keep.

`border` — Whether to show a border around each cell. If this is `False` (default), no border is shown. If this is `True`, a border is shown around each cell.

`key` — An optional string or integer to give this element a stable identity. If this is `None` (default), the element's identity will be determined based on the values of the other parameters.

`dense` — Whether later cells can backfill holes left by spanning cells. If this is `False` (default), cells keep source order. If this is `True`, later cells can appear visually ahead of earlier ones. That can hurt accessibility, because keyboard and screen-reader order stay in source order.

Returns ------- GridContainer A container that supports `with` notation or method calls. It also has a `cell()` method for grouping elements and spanning columns or rows.

**`LayoutsMixin.tabs`**

Insert containers separated into tabs.

Inserts a number of multi-element containers as tabs. Tabs are a navigational element that allows users to easily move between groups of related content.

To add elements to the returned containers, you can use the `with` notation (preferred) or just call methods directly on the returned object. See the examples below.

By default, all tab content is computed and sent to the frontend regardless of which tab is selected. To enable lazy execution where only the selected tab's content runs, use `on_change="rerun"`, pass a callable to `on_change`, or set `bind="query-params"` (with `key`). Each tab's `.open` property indicates whether it is the currently selected tab when state tracking is enabled, letting you conditionally render expensive content.

`tabs` — Creates a tab for each string in the list. The first tab is selected by default. The string is used as the name of the tab and can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

## Metric

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/metric.py`

**`MetricMixin.metric`**

Display a metric in big bold font, with an optional indicator of how the metric changed.

`label` — The header or title for the metric. The label can optionally contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height.

`value` — Value of the metric. `None` is rendered as a long dash.

The value can optionally contain GitHub-flavored Markdown, subject to the same limitations described in the `label` parameter.

A delta is zero when it is a number equal to zero or a string that contains a `0` and no other digits, like `"0%"`, `"+0.0 pts"`, `"-0.00"`, or `"$0"`. Other strings follow the sign rule above, so `"+0.1%"` is positive and `"-0.1%"` is negative. Digits anywhere in the string count, including in qualifier text, so `"+0.0% vs. 2025"` is positive. Put qualifier text in `delta_description` instead.

You can modify the display, color, and orientation of the arrow using the `delta_color` and `delta_arrow` parameters.

The delta can optionally contain GitHub-flavored Markdown, subject to the same limitations described in the `label` parameter.

`help` — A tooltip that gets displayed next to the metric label. Streamlit only displays the tooltip when `label_visibility="visible"`. If this is `None` (default), no tooltip is displayed.

`border` — Whether to show a border around the metric container. If this is `False` (default), no border is shown. If this is `True`, a border is shown.

`chart_data` — A sequence of numeric values to display as a sparkline chart. If this is `None` (default), no chart is displayed. The sequence can be anything supported by `st.dataframe`, including a `list` or `set`. If the sequence is dataframe-like, the first column will be used. Each value will be cast to `float` internally by default.

The chart uses the color of the delta indicator, which can be modified using the `delta_color` parameter.

`following` — - `"area"`: A sparkline with area shading. - `"bar"`: A bar chart.

The `"dollar"`, `"euro"`, and `"accounting"` formats show whole amounts without decimals (e.g. "$1,234" instead of "$1,234.00") and keep cents otherwise (e.g. "$12.50"). To always show two decimals, use a printf-style format string such as `"$%,.2f"` or `"€%,.2f"`.

`delta_description` — A short description displayed next to the delta value, such as `"month over month"` or `"vs. last quarter"`. If this is `None` (default), no description is shown. The description is displayed in a smaller, muted font style similar to `st.caption`.

## Arrow

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/arrow.py`

**`DataframeSelectionStateInput`**

The accepted dictionary schema for a dataframe selection.

**`DataframeStateInput`**

The accepted dictionary schema for a dataframe event state.

**`DataframeSelectionState`**

The schema for the dataframe selection state.

The selection state is stored in a dictionary-like object that supports both key and attribute notation. Selection states can be programmatically set through Session State by assigning a dictionary matching `DataframeSelectionStateInput` to the `"selection"` key of a `DataframeStateInput` dictionary.

Programmatic selection is supported for all selection modes except `"multi-cell"`. If `"single-cell"` isn't included in the selection modes of the dataframe, programmatic cell selections are ignored.

`rows` — The selected rows, identified by their integer position. The integer positions match the original dataframe, even if the user sorts the dataframe in their browser. For a `pandas.DataFrame`, you can retrieve data from its integer position using methods like `.iloc[]` or `.iat[]`.

`columns` — The selected columns, identified by their names.

`cells` — The selected cells, provided as a tuple of row integer position and column name. For example, the first cell in a column named "col 1" is represented as `(0, "col 1")`. Cells within index columns are not returned.

**`DataframeState`**

The schema for the dataframe event state.

Only selection events are supported at this time.

`selection` — The state of the `on_select` event. This attribute returns a dictionary-like object that supports both key and attribute notation. The attributes are described by `DataframeSelectionState`.

**`DataframeSelectionSerde`**

DataframeSelectionSerde is used to serialize and deserialize the dataframe selection state.

**`parse_selection_mode`**

Parse and check the user provided selection modes.

**`ArrowMixin.dataframe`**

Display a dataframe as an interactive table.

This command works with a wide variety of collection-like and dataframe-like object types.

To disable CSV download and clipboard copy, set the `client.disableDataExport` configuration option to `True`. This also hides other built-in export and copy controls across the app.

`data` — The data to display.

Dataframe-like objects include dataframe and series objects from popular libraries like Dask, Modin, Numpy, pandas, Polars, PyArrow, Snowpark, Xarray, and more. You can use database cursors and clients that comply with the Python Database API Specification v2.0 (PEP 249). Additionally, you can use anything that supports the Python dataframe interchange protocol.

If a data type is not recognized, Streamlit will convert the object to a `pandas.DataFrame` or `pyarrow.Table` using a `.to_pandas()` or `.to_arrow()` method, respectively, if available.

If `data` is a `pandas.Styler`, it will be used to style its underlying `pandas.DataFrame`. Streamlit supports custom cell values, colors, and font weights. It does not support some of the more exotic styling options, like bar charts, hovering, and captions. For these options, use column configuration where an equivalent exists (for example, `BarChartColumn` or `ProgressColumn` instead of Styler bars), or use `st.table` for small, static tables that need fuller Pandas Styler support. Text and number formatting from `column_config` always takes precedence over text and number formatting from `pandas.Styler`.

Collection-like objects include all Python-native `Collection` types, such as `dict`, `list`, and `set`.

If `data` is `None`, Streamlit renders an empty table.

Vertical scrolling within the dataframe element is enabled when the height does not accommodate all rows.

`use_container_width` — Whether to override `width` with the width of the parent container. If this is `True` (default), Streamlit sets the width of the dataframe to match the width of the parent container. If this is `False`, Streamlit sets the dataframe's width according to `width`.

`hide_index` — Whether to hide the index column(s). If `hide_index` is `None` (default), the visibility of index columns is automatically determined based on the data and other configurations.

`column_order` — The ordered list of columns to display. If this is `None` (default), Streamlit displays all columns in the order inherited from the underlying data structure. If this is a list, the indicated columns will display in the order they appear within the list. Columns may be omitted or repeated within the list.

`column_order` does not accept positional column indices and can't move the index column(s).

`column_config` — Configuration to customize how columns are displayed. If this is `None` (default), columns are styled based on the underlying data type of each column.

To configure the index column(s), use `"_index"` as the column name, or use a positional column index where `0` refers to the first index column.

If selections are activated, a key lets you read or update the selection state via `st.session_state[key]`. The value in Session State must be a dictionary consistent with the `DataframeState` schema.

When column selections are enabled, column sorting is disabled.

`selection_default` is only applied when `on_select` is not `"ignore"`. It does not override user selections on subsequent runs, and multi-cell selections cannot be set programmatically.

`row_height` — The height of each row in the dataframe in pixels. If `row_height` is `None` (default), Streamlit will use a default row height, which fits one line of text.

`placeholder` — The text that should be shown for missing values. If this is `None` (default), missing values are displayed as "None". To leave a cell empty, use an empty string (`""`). Other common values are `"null"`, `"NaN"` and `"-"`.

`following` — `pandas` and `polars` dataframes and `pyarrow.Table` objects are loaded lazily when they have more than 150,000 rows. Unevaluated objects, such as a Polars `LazyFrame`, are loaded lazily when they have more than 10,000 rows. Everything else is loaded eagerly, including the capped preview for unsupported unevaluated objects. - `True`: Always load rows lazily. For inputs that support lazy access natively (for example, a Polars `LazyFrame`), Streamlit reads rows directly from the source. Other supported inputs are held in the app server's memory and served in chunks. Small datasets (1,000 rows or fewer) are still loaded eagerly as an optimization. If lazy loading is incompatible with the data or the other parameters (for example, dataframes with multi-level, `MultiIndex`, column headers), Streamlit raises a `StreamlitAPIException`. - `False`: Never load rows lazily. Streamlit loads data eagerly and uses the capped preview for unevaluated data objects.

`alt` — A short, plain-text accessible name for the dataframe. If this is `None` (default), the grid has no element-level accessible name. Cell values remain available through the grid's own accessibility tree.

An empty or whitespace-only string is treated the same as `None`.

Prefer naming what the data is (for example, "Top 20 customers by revenue") rather than pasting cell contents. This is a short name for findability, not a full text alternative for the table.

**`marshall`**

Marshall pandas.DataFrame into an ArrowData proto.

`proto` — Output. The protobuf for Streamlit ArrowData proto.

`data` — Something that is or can be converted to a dataframe.

`default_uuid` — If pandas.Styler UUID is not provided, this value will be used. This attribute is optional and only used for pandas.Styler, other elements (e.g. charts) can ignore it.

## Write

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/elements/write.py`

**`WriteMixin.write_stream`**

Stream a generator, iterable, or stream-like sequence to the app.

`st.write_stream` iterates through the given sequences and writes all chunks to the app. String chunks will be written using a typewriter effect. Other data types will be written using `st.write`.

`stream` — The generator or iterable to stream.

If you pass an async generator, Streamlit will internally convert it to a sync generator. If the generator depends on a cached object with async references, this can raise an error.

Streamlit natively parses OpenAI streams (both the Chat Completions API and the Responses API) and LangChain streams.

`cursor` — A string to append to text as it's being written. If this is `None` (default), no cursor is shown. Otherwise, the string is rendered as Markdown and appears as a cursor at the end of the streamed text. For example, you can use an emoji, emoji shortcode, or Material icon.

The first line of the cursor string can contain GitHub-flavored Markdown of the following types: Bold, Italics, Strikethroughs, Inline Code, Links, and Images. Images display like icons, with a max height equal to the font height. If you pass a multiline string, additional lines display after the text with the full Markdown rendering capabilities of `st.markdown`.

Returns ------- str or list The full response. If the streamed output only contains text, this is a string. Otherwise, this is a list of all the streamed objects. The return value is fully compatible as input for `st.write`.

**`WriteMixin.write`**

Displays arguments in the app.

Parameters ---------- *args : any One or many objects to display in the app.

`unsafe_allow_html` — Whether to render HTML within `*args`. This only applies to strings or objects falling back on `_repr_html_()`. If this is `False` (default), any HTML tags found in `body` will be escaped and therefore treated as raw text. If this is `True`, any HTML expressions within `body` will be rendered.

Adding custom HTML to your app impacts safety, styling, and maintainability. Don't use `unsafe_allow_html` to recreate UI or inject CSS. Prefer native Streamlit features and theming instead. If you need HTML or CSS without Markdown, use `st.html`.

## Cache data API

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/runtime/caching/cache_data_api.py`

**`CachedDataFuncInfo`**

Implements the CachedFuncInfo interface for @st.cache_data.

**`CachedDataFuncInfo.validate_params`**

Validate the params passed to @st.cache_data are compatible with cache storage.

When called, this method could log warnings if cache params are invalid for current storage.

**`DataCaches`**

Manages all DataCache instances.

**`DataCaches.get_cache`**

Return the mem cache for the given key.

If it doesn't exist, create a new one with the given params.

**`DataCaches.clear_session`**

Clears all caches for the given session ID.

**`DataCaches.clear_all`**

Clear all in-memory and on-disk caches.

**`DataCaches.validate_cache_params`**

Validate that the cache params are valid for given storage.

**`get_data_cache_stats_provider`**

Return the StatsProvider for all @st.cache_data functions.

**`CacheDataAPI`**

Implements the public st.cache_data API: the @st.cache_data decorator, and st.cache_data.clear().

Create a CacheDataAPI instance.

Parameters ---------- decorator_metric_name The metric name to record for decorator usage.

**`CacheDataAPI.clear`**

Clear all in-memory and on-disk data caches.

**`DataCache`**

Manages cached values for a single st.cache_data function.

**`DataCache.read_result`**

Read a value and messages from the cache. Raise `CacheKeyNotFoundError` if the value doesn't exist, and `CacheError` if the value exists but can't be unpickled.

**`DataCache.classify_miss`**

Classify a miss from the in-memory storage's removal log. Hits do not call this.

Disk persistence and custom storages keep no removal log, so their misses are new.

**`DataCache.write_result`**

Write a value and associated messages to the cache. The value must be pickleable.

**`DataCache.write_result_if_current`**

Write an async foreground result if no relevant clear invalidated it.

**`DataCache.write_background_refresh_result`**

Write back a background-refreshed value unless it is orphaned.

Discards (does not write) if the cache was detached, the whole cache or the specific key was cleared since the refresh was triggered, or the entry is no longer present (evicted, hard-expired, or cleared). Returns whether the value was written.

## Cache resource API

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/runtime/caching/cache_resource_api.py`

**`ResourceCaches`**

Manages all ResourceCache instances.

**`ResourceCaches.clear_all`**

Clear all resource caches.

**`get_resource_cache_stats_provider`**

Return the StatsProvider for all @st.cache_resource functions.

**`CachedResourceFuncInfo`**

Implements the CachedFuncInfo interface for @st.cache_resource.

**`CacheResourceAPI`**

Implements the public st.cache_resource API: the @st.cache_resource decorator, and st.cache_resource.clear().

Create a CacheResourceAPI instance.

**`ResourceCache`**

Manages cached values for a single st.cache_resource function.

**`ResourceCache.classify_miss`**

Classify a miss from the removal log. Hits do not call this.

**`ResourceCache.read_result`**

Read a value and associated messages from the cache. Raise `CacheKeyNotFoundError` if the value doesn't exist.

**`ResourceCache.write_result`**

Write a value and associated messages to the cache.

**`ResourceCache.write_background_refresh_result`**

Write back a background-refreshed resource unless it is orphaned.

On a successful write the replaced resource's `on_release` fires, unless the refresh returned the same object that is now cached (then it is left intact). On a discard the freshly produced resource is released so it doesn't leak. Any `on_release` failure is logged rather than propagated so it can't turn a successful compute into a failed refresh. Returns whether the resource was written.

## App test

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/testing/v1/app_test.py`

**`AppTest`**

A simulated Streamlit app to check the correctness of displayed elements and outputs.

An instance of `AppTest` simulates a running Streamlit app. This class provides methods to set up, manipulate, and inspect the app contents via API instead of a browser UI. It can be used to write automated tests of an app in various scenarios. These can then be run using a tool like pytest.

Once initialized, Session State and widget values can be updated and the script can be run. Unlike an actual live-running Streamlit app, you need to call `AppTest.run()` explicitly to re-run the app after changing a widget value. Switching pages also requires an explicit, follow-up call to `AppTest.run()`.

`AppTest` enables developers to build tests on their app as-is, in the familiar Python test format, without major refactoring or abstracting out logic to be tested separately from the UI. Tests can run quickly with very low overhead. A typical pattern is to build a suite of tests for an app that ensure consistent functionality as the app evolves, and run the tests locally and/or in a CI environment like GitHub Actions.

`secrets` — dict[str, Any] Dictionary of secrets to be used by the simulated app. Use dict-like syntax to set secret values for the simulated app.

session_state Session State for the simulated app. Supports item and attribute access plus dict-style operations from `st.session_state`: `get`, `keys`, `items`, `values`, `to_dict`, `len`, and iteration.

`query_params` — dict[str, Any] Dictionary of query parameters for the simulated app. Use dict-like syntax to set values before `.run()`. After `.run()`, a single occurrence is `str` (a one-element list collapses to `str`), blank values are preserved as `""`, and repeated keys stay `list[str]`. That last case differs from `st.query_params`, which returns only the last value.

`user` — dict[str, Any] Dictionary of user information that the simulated app reads as `st.user`. The default is `{"email": "test@example.com"}`. To test a logged-in user, set `"is_logged_in"` to `True` and add the identity claims the app reads, such as `"name"` and `"email"`. Put the tokens the app reads from `st.user.tokens` in a `"tokens"` dictionary. To test a logged-out user, set `"is_logged_in"` to `False`.

A missing key or a `None` value reads as `None`. Any other key or an invalid value raises `AppTestError` before the script runs.

**`AppTest.from_string`**

Create an instance of `AppTest` to simulate an app page defined within a string.

This is useful for testing short scripts that fit comfortably as an inline string in the test itself, without having to create a separate file for it. The script must be executable on its own and so must contain all necessary imports.

`script` — str The string contents of the script to be run.

`default_timeout` — float Default time in seconds before a script run is timed out. Can be overridden for individual `.run()` calls.

Returns ------- AppTest A simulated Streamlit app for testing. The simulated app can be executed via `.run()`.

**`AppTest.from_function`**

Create an instance of `AppTest` to simulate an app page defined within a function.

This is similar to `AppTest.from_string()`, but more convenient to write with IDE assistance. The script must be executable on its own and so must contain all necessary imports.

`script` — Callable A function whose body will be used as a script. Must be runnable in isolation, so it must include any necessary imports.

`args` — tuple An optional tuple of args to pass to the script function.

`kwargs` — dict An optional dict of kwargs to pass to the script function.

**`AppTest.from_file`**

Create an `AppTest` for an app entrypoint defined in a file.

This option is most convenient for CI workflows and testing of published apps. The script must be executable on its own and so must contain all necessary imports. For a multipage app, pass the main script that you would supply to `streamlit run`. To test a file-based child page, initialize from the main script and use `AppTest.switch_page()`.

`script_path` — str | Path Path to the app's entrypoint script. An absolute path is used as given. A relative path is resolved against the Python file that calls `AppTest.from_file()`.

**`AppTest.run`**

Run the script from the current state.

This is equivalent to manually rerunning the app or the rerun that occurs upon user interaction. `AppTest.run()` must be manually called after updating a widget value or switching pages as script reruns do not occur automatically as they do for live-running Streamlit apps.

If every widget changed since the last run is inside the same fragment or dialog, only that fragment reruns, as it would in the browser. Elements outside the fragment keep what the previous run rendered. The whole app reruns when widgets changed in more than one fragment or outside any fragment, or when a `switch_page()` is pending.

Changes that don't trigger a rerun in the browser don't count: widgets staged in an unsubmitted form, widgets with `on_change="ignore"`, and assignments to `session_state`, `query_params`, or `context`. To have the main script read them, call `run()` without a staged fragment interaction.

`timeout` — The maximum number of seconds to run the script. If `timeout` is `None` (default), Streamlit uses the default timeout set for the instance of `AppTest`.

**`AppTest.switch_page`**

Switch to a file-based page relative to the app's main script.

This method does not automatically rerun the app. Use a follow-up call to `AppTest.run()` to obtain the elements on the selected page. The main script supplied to `AppTest.from_file()` remains the path root after switching pages.

Call `run()` at least once before switching pages. Before the first run, Streamlit identifies the page by its filename, which does not match a page that `st.navigation` registers with a custom `url_path`. If page registration depends on Session State, call `run()` after updating the state and before switching pages.

`page_path` — str Path of the page to switch to. The path must be relative to the main script's location (e.g. `"pages/my_page.py"`).

**`AppTest.main`**

Sequence of elements within the main body of the app.

Returns ------- Block A container of elements. Block can be queried for elements in the same manner as `AppTest`. For example, `Block.checkbox` will return all `st.checkbox` within the associated container.

**`AppTest.sidebar`**

Sequence of all elements within `st.sidebar`.

**`AppTest.bottom`**

Sequence of all elements within `st.bottom`.

This includes an `st.chat_input` placed at the top level of the app, which Streamlit pins to the bottom container.

**`AppTest.audio_input`**

Sequence of all `st.audio_input` widgets.

Returns ------- WidgetList of AudioInput Sequence of all `st.audio_input` widgets. Individual widgets can be accessed from a WidgetList by index (order on the page) or key. For example, `at.audio_input[0]` for the first widget or `at.audio_input(key="my_key")` for a widget with a given key.

**`AppTest.button`**

Sequence of all `st.button` and `st.form_submit_button` widgets.

Returns ------- WidgetList of Button Sequence of all `st.button` and `st.form_submit_button` widgets. Individual widgets can be accessed from a WidgetList by index (order on the page) or key. For example, `at.button[0]` for the first widget or `at.button(key="my_key")` for a widget with a given key.

**`AppTest.button_group`**

Sequence of all `st.pills` and `st.segmented_control` widgets.

Returns ------- WidgetList of ButtonGroup Sequence of all `st.pills` and `st.segmented_control` widgets. Individual widgets can be accessed from a WidgetList by index (order on the page) or key. For example, `at.button_group[0]` for the first widget or `at.button_group(key="my_key")` for a widget with a given key.

**`AppTest.pills`**

Sequence of all `st.pills` widgets.

Returns ------- WidgetList of ButtonGroup Sequence of all `st.pills` widgets (filtered by style). Individual widgets can be accessed from a WidgetList by index (order on the page) or key. For example, `at.pills[0]` for the first widget or `at.pills(key="my_key")` for a widget with a given key.

## Page

[Source · streamlit 1.69.0](https://pypi.org/project/streamlit/1.69.0/)

Module file · `streamlit/navigation/page.py`

Configure a page for `st.navigation` in a multipage app.

Call `st.Page` to initialize a `Page` object, and pass it to `st.navigation` to declare a page in your app.

When a user navigates to a page, `st.navigation` returns the selected `Page` object. Call `.run()` on the returned `Page` object to execute the page. You can only run the page returned by `st.navigation`, and you can only run it once per app rerun.

A page can be defined by a Python file, `Callable`, or external URL.

`title` — The title of the page. If this is `None` (default), the page title (in the browser tab) and label (in the navigation menu) will be inferred from the filename or callable name in `page`.

The title supports GitHub-flavored Markdown of the following types: Bold, Italics, Strikethrough, Inline Code, and Images. Images display like icons, with a max height equal to the font height.

`url_path` — The page's URL pathname, which is the path relative to the app's root URL. If this is `None` (default), the URL pathname will be inferred from the filename or callable name in `page`.

Each page's URL pathname must be unique among all pages passed to `st.navigation`, including pages in different sections, hidden pages, and external URL pages.

The default page will have a pathname of `""`, indicating the root URL of the app. If you set `default=True`, the page is served at the root URL instead of `url_path`, but its `url_path` or inferred pathname must still be unique. `url_path` can't include forward slashes because Streamlit doesn't support nested URL pathnames yet. To upvote support for nested pathnames, see GitHub issue #8971.

`default` — Whether this page is the default page to be shown when the app is loaded. If `default` is `False` (default), the page will have a nonempty URL pathname. However, if no default page is passed to `st.navigation` and this is the first page, this page will become the default page. If `default` is `True`, Streamlit serves the page at the app's root URL, so its public pathname is `""`. The `url_path` you pass, or the inferred pathname if you omit it, must still be unique.

`visibility` — Whether the page is shown in the navigation menu. If this is `"visible"` (default), the page appears in the navigation menu. If this is `"hidden"`, the page is excluded from the navigation menu. Hidden pages defined by Python files or callables remain accessible by `st.page_link` and `st.switch_page`. External URLs can always be accessed using `st.page_link` regardless of their inclusion or visibility in the navigation menu.

Navigating to an internal page by URL starts a new session. For any internal page to be accessible by URL, it must be passed to `st.navigation` during the new session's initial script run. The page can be visible or hidden.

`help` — A short summary of the page, shown as a tooltip on the page's item in the navigation menu. If this is `None` (default), no tooltip is displayed.

Write it to help users and agents find the right page without opening it. In one to three short sentences (about 200 characters), say what the page shows, what users can do there, and what sets it apart from similar pages. Describe the page itself, not its current values or step-by-step instructions.

Streamlit shows the summary as soon as the page is passed to `st.navigation`, before the page runs. It's also the default tooltip of `st.page_link` for this page. The agent API (see `server.enableAgentApi`) reports it as the page's `help` in its snapshot, except for external-URL pages, which the snapshot doesn't list. It isn't shown on the page and doesn't set the meta description.

The summary can optionally contain GitHub-flavored Markdown, including the Markdown directives described in the `body` parameter of `st.markdown`.

`help` — The help text of the page, as Markdown.

If no help was declared in `st.Page`, this property returns `""`.

`icon` — The icon of the page.

If no icon was declared in `st.Page`, this property returns `""`.

`title` — The title of the page.

Unless declared otherwise in `st.Page`, the page title is inferred from the filename or callable name.

The title supports GitHub-flavored Markdown as described in `st.Page`.

`url_path` — The page's URL pathname, which is the path relative to the app's root URL.

Unless declared otherwise in `st.Page`, the URL pathname is inferred from the filename or callable name.

The default page will always have a `url_path` of `""` to indicate the root URL (e.g. homepage).

`visibility` — Whether the page is shown in the navigation menu. If this is `"visible"` (default), the page appears in the navigation menu. If this is `"hidden"`, the page is excluded from the navigation menu.

For internal pages, hidden pages remain accessible via direct URL, `st.page_link`, or `st.switch_page`. For external URL pages, hidden pages are not URL-accessible or switchable via `st.switch_page`; they can still be linked with `st.page_link`.

Navigating to an internal page by URL starts a new session. For a hidden page to be accessible by URL, it must be passed to `st.navigation` during the new session's initial script run.

**`Page.title`**

The title of the page.

**`Page.icon`**

The icon of the page.

**`Page.help`**

The page's summary from `help`, as Markdown.

This is the tooltip on the page's item in the navigation menu and the default tooltip of `st.page_link` for this page. If no help was declared in `st.Page`, this property returns `""`.

**`Page.url_path`**

The page's URL pathname, which is the path relative to the app's root URL.

**`Page.visibility`**

The visibility of the page in the navigation menu.

This property returns `"visible"` (default) or `"hidden"`. Hidden internal pages are not shown in the navigation menu but can still be accessed via URL or programmatically using `st.switch_page` or `st.page_link`. Hidden external pages can only be opened via `st.page_link`.

**`Page.is_external`**

Whether this page is an external URL.

If `True`, clicking this page in the navigation menu will open the external URL in a new browser tab instead of navigating within the app.

**`Page.external_url`**

The external URL of the page, if this is an external link.

Returns `None` if this is not an external URL page.

**`Page.run`**

When a page is returned by `st.navigation`, use the `.run()` method within your entrypoint file to render the page. You can only call this method on the page returned by `st.navigation`. You can only call this method once per run of your entrypoint file.

For external URL pages, this method does nothing as the navigation to the external URL is handled by the frontend.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- streamlit 1.69.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
