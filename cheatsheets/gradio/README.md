# Gradio Cheat Sheet

Create a local text comparison UI, connect two inputs to a scoring function and test it outside the browser.

Compare a model answer with a reference using Jaccard overlap. This measures shared vocabulary. It can miss paraphrases and can reward an answer that reverses the meaning.

## Gradio commands

Local examples construct interfaces without publishing. RUN_UI=1 launches a server on loopback. Use only trusted callbacks and stop each app before starting the next one on the same port.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://gradio.app/guides/quickstart) · 30 commands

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
python -m pip show gradio
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import gradio as gr; print("Import OK")'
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

**Change** · Check syntax before running the interface.py example. This does not execute application logic.

```bash
python -m py_compile interface.py
```

**Change** · Connect a function to an interface. The local check prints three. In UI mode the text box counts words.

```bash
python interface.py
```

**Change** · Check syntax before running the blocks.py example. This does not execute application logic.

```bash
python -m py_compile blocks.py
```

**Change** · Bind two inputs to a button. The test prints 25.0%. Launch with RUN_UI=1 for the button.

```bash
python blocks.py
```

**Change** · Check syntax before running the labels.py example. This does not execute application logic.

```bash
python -m py_compile labels.py
```

**Change** · Display normalized scores. The first class receives a score of 0.75.

```bash
python labels.py
```

### Components and callbacks

**Check** · Inspect the rendered input label independently of the model callback.

```bash
python -c 'import gradio as gr; print(gr.Textbox(label="Question").label)'
```

**Check** · Check the initial numeric value used by the interface.

```bash
python -c 'import gradio as gr; print(gr.Number(value=3).value)'
```

**Check** · Verify the initial selection matches the callback contract.

```bash
python -c 'import gradio as gr; print(gr.Dropdown(choices=["short","long"],value="short").value)'
```

**Check** · Inspect the inclusive upper bound used for a control.

```bash
python -c 'import gradio as gr; print(gr.Slider(0,10,value=5).maximum)'
```

**Check** · Limit a classification display to its two highest scores.

```bash
python -c 'import gradio as gr; print(gr.Label(num_top_classes=2).num_top_classes)'
```

**Check** · Prepare a structured output panel for inspecting dictionaries.

```bash
python -c 'import gradio as gr; print(gr.JSON(label="Result").label)'
```

**Check** · Confirm an image callback will receive an array representation.

```bash
python -c 'import gradio as gr; print(gr.Image(type="numpy").type)'
```

**Check** · Check that the callback expects one file rather than a list.

```bash
python -c 'import gradio as gr; print(gr.File(file_count="single").file_count)'
```

### Loopback testing

**Change** · Launch the word counter and enter a sentence with repeated spaces.

```bash
RUN_UI=1 python interface.py
```

**Change** · Run the percentage calculator. Test zero as a denominator.

```bash
RUN_UI=1 python blocks.py
```

**Change** · Open the classifier display and try weights three and one.

```bash
RUN_UI=1 python labels.py
```

**Change** · Use another local port if the default listener is occupied.

```bash
GRADIO_SERVER_PORT=7861 RUN_UI=1 python interface.py
```

**Check** · Read local component configuration from a running default-port example.

```bash
curl -fsS http://127.0.0.1:7860/config
```

**Check** · Check response headers for the alternate port without invoking a callback.

```bash
curl -sSI http://127.0.0.1:7861/
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install gradio==6.34.0
```

### 1. Connect a function to an interface

Test the Python callback directly before exposing it through Gradio. Launch only on loopback with RUN_UI=1. Private inputs stay out of public sharing links.

Save as interface.py and run python interface.py.

```python
import os
import gradio as gr

def words(text):
    return len(text.split())

demo = gr.Interface(fn=words, inputs="text", outputs="number")
assert words("a  b c") == 3
print(words("a b c"))
if os.getenv("RUN_UI") == "1":
    demo.launch(server_name="127.0.0.1", share=False)
```

> **Expected result** · The local check prints three. In UI mode the text box counts words.

### 2. Bind two inputs to a button

The order of the inputs list matches the function arguments. Handle zero denominators before wiring the button so users get a meaningful validation message.

Save as blocks.py and run python blocks.py.

```python
import os
import gradio as gr

def rate(hits, total):
    if total <= 0 or not 0 <= hits <= total:
        return "Check the counts"
    return f"{hits / total:.1%}"

with gr.Blocks() as demo:
    a = gr.Number(label="Hits", value=1)
    b = gr.Number(label="Total", value=4)
    result = gr.Textbox(label="Rate")
    gr.Button("Compute").click(rate, inputs=[a, b], outputs=result)
print(rate(1, 4))
if os.getenv("RUN_UI") == "1":
    demo.launch(server_name="127.0.0.1", share=False)
```

> **Expected result** · The test prints 25.0%. Launch with RUN_UI=1 for the button.

### 3. Display normalized scores

A Label output accepts a mapping from class names to scores. Normalize positive example weights and reject negative values. This fixture tests presentation without a model.

Save as labels.py and run python labels.py.

```python
import os
import gradio as gr

def scores(a, b):
    if min(a, b) < 0 or a + b == 0:
        raise ValueError("Use nonnegative weights with a positive total")
    return {"A": a / (a + b), "B": b / (a + b)}

demo = gr.Interface(scores, [gr.Number(), gr.Number()], gr.Label())
print(scores(3, 1))
if os.getenv("RUN_UI") == "1":
    demo.launch(server_name="127.0.0.1", share=False)
```

> **Expected result** · The first class receives a score of 0.75.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `Interface` | Connect a callable to components |
| `Textbox` | Accept a text value |
| `Number` | Display a numeric result |
| `examples` | Prefill a sample pair |
| `launch` | Start the local app |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
gradio==5.50.0
huggingface-hub==0.36.0
```

## Worked example

### `app.py`

```python
import re
import gradio as gr

def compare(reference, answer):
    def words(text):
        return set(re.findall(r"\w+", text.casefold()))
    left, right = words(reference), words(answer)
    union = left | right
    score = len(left & right) / len(union) if union else 0.0
    missing = ", ".join(sorted(left - right))
    return round(score, 3), missing or "None"

def create():
    return gr.Interface(
        fn=compare,
        inputs=[gr.Textbox(label="Reference"), gr.Textbox(label="Answer")],
        outputs=[gr.Number(label="Overlap"), gr.Textbox(label="Missing terms")],
        examples=[["Cloud data sync", "Cloud sync"]])

if __name__ == "__main__":
    create().launch(server_name="127.0.0.1", share=False)
```

```bash
python app.py
```

Open the local address printed in the terminal. The example shares two of three unique words for a score of 0.667. The missing term is data. Stop the server with Ctrl+C.

## Verify the result

### `check.py`

```python
from app import compare, create
assert compare("", "") == (0.0, "None")
assert compare("AI AI", "ai") == (1.0, "None")
assert compare("Cloud data sync", "Cloud sync") == (0.667, "data")
demo = create()
print(type(demo).__name__)
```

```bash
python check.py
```

The checks import the app without starting the web server. Repeated terms count once. Empty input is assigned zero by a deliberate convention.

## Practice exercise

Compare “payment accepted” with “payment not accepted”. Add a separate flag when only one input contains a negation and explain the limitation in the UI.

## Troubleshooting

**Outputs reversed** — Match the order of the returned tuple to the output components.

**App starts during import** — Keep launch under the main guard so tests can import the scoring function.

## Official documentation

[Gradio reference](https://www.gradio.app/guides/quickstart)


## Practice lab

### A plausible similarity score hides a contradiction

Compare a reference with a paraphrase and a near copy containing a negation. Show the missing words next to each score. Keep a small set of regression pairs so the UI can demonstrate why lexical overlap alone cannot verify factual agreement.

## Gradio reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Quickstart · The interface class · Blocks and event listeners

### Quickstart

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/01_getting-started/01_quickstart.md)

Gradio is an open-source Python package that allows you to quickly build a demo or web application for your machine learning model, API, or any arbitrary Python function. You can then share a link to your demo or web application in just a few seconds using Gradio's built-in sharing features. *No JavaScript, CSS, or web hosting experience needed!*

It just takes a few lines of Python to create your own demo, so let's get started 💫

#### Installation

Prerequisite: Gradio requires Python 3.10 or higher.

We recommend installing Gradio using `pip`, which is included by default in Python. Run this in your terminal or command prompt:

```bash
pip install --upgrade gradio
```

#### Building Your First Demo

We shorten the imported name from gradio to gr. This is a widely adopted convention for better readability of code.

Now, run your code. If you've written the Python code in a file named `app.py`, then you would run `python app.py` from the terminal.

The demo below will open in a browser on if running from a file. If you are running within a notebook, the demo will appear embedded within the notebook.

Type your name in the textbox on the left, drag the slider, and then press the Submit button. You should see a friendly greeting on the right.

You'll notice that in order to make your first demo, you created an instance of the `gr.Interface` class. The `Interface` class is designed to create demos for machine learning models which accept one or more inputs, and return one or more outputs.

`fn`: the function to wrap a user interface (UI) around

`inputs`: the Gradio component(s) to use for the input. The number of components should match the number of arguments in your function.

`outputs`: the Gradio component(s) to use for the output. The number of components should match the number of return values from your function.

The `fn` argument is very flexible -- you can pass *any* Python function that you want to wrap with a UI. In the example above, we saw a relatively simple function, but the function could be anything from a music generator to a tax calculator to the prediction function of a pretrained machine learning model.

The `inputs` and `outputs` arguments take one or more Gradio components. As we'll see, Gradio includes more than 30 built-in components (such as the `gr.Textbox()`, `gr.Image()`, and `gr.HTML()` components) that are designed for machine learning applications.

For the `inputs` and `outputs` arguments, you can pass in the name of these components as a string (`"textbox"`) or an instance of the class (`gr.Textbox()`).

If your function accepts more than one argument, as is the case above, pass a list of input components to `inputs`, with each input component corresponding to one of the arguments of the function, in order. The same holds true if your function returns more than one value: simply pass in a list of components to `outputs`. This flexibility makes the `Interface` class a very powerful way to create demos.

We'll dive deeper into the `gr.Interface` on our series on building Interfaces.

### The interface class

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/02_building-interfaces/00_the-interface-class.md)

`inputs`: which Gradio component(s) to use for the input. The number of components should match the number of arguments in your function.

`outputs`: which Gradio component(s) to use for the output. The number of components should match the number of return values from your function.

#### Gradio Components

Gradio includes more than 30 pre-built components (as well as many community-built _custom components_) that can be used as inputs or outputs in your demo. These components correspond to common data types in machine learning and data science, e.g. the `gr.Image` component is designed to handle input or output images, the `gr.Label` component displays classification labels and probabilities, the `gr.LinePlot` component displays line plots, and so on.

#### Components Attributes

We used the default versions of the `gr.Textbox` and `gr.Slider`, but what if you want to change how the UI components look or behave?

Let's say you want to customize the slider to have values from 1 to 10, with a default of 2. And you wanted to customize the output text field — you want it to be larger and have a label.

If you use the actual classes for `gr.Textbox` and `gr.Slider` instead of the string shortcuts, you have access to much more customizability through component attributes.

#### Multiple Input and Output Components

Just as each component in the `inputs` list corresponds to one of the parameters of the function, in order, each component in the `outputs` list corresponds to one of the values returned by the function, in order.

#### An Image Example

Gradio supports many types of components, such as `Image`, `DataFrame`, `Video`, or `Label`. Let's try an image-to-image function to get a feel for these!

When using the `Image` component as input, your function will receive a NumPy array with the shape `(height, width, 3)`, where the last dimension represents the RGB values. We'll return an image as well in the form of a NumPy array.

Gradio handles the preprocessing and postprocessing to convert images to NumPy arrays and vice versa. You can also control the preprocessing performed with the `type=` keyword argument. For example, if you wanted your function to take a file path to an image instead of a NumPy array, the input `Image` component could be written as:

```python
gr.Image(type="filepath")
```

You can

#### Example Inputs

You can provide example data that a user can easily load into `Interface`. This can be helpful to demonstrate the types of inputs the model expects, as well as to provide a way to explore your dataset in conjunction with your model. To load example data, you can provide a nested list to the `examples=` keyword argument of the Interface constructor. Each sublist within the outer list represents a data sample, and each element within the sublist represents an input for each input component. The format of example data for each component is specified in the Docs.

### Blocks and event listeners

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/03_building-with-blocks/01_blocks-and-event-listeners.md)

We briefly described the Blocks class in the Quickstart as a way to build custom demos. Let's dive deeper.

#### Blocks Structure

Take a look at the demo below.

First, note the `with gr.Blocks() as demo:` clause. The Blocks app code will be contained within this clause.

Next come the Components. These are the same Components used in `Interface`. However, instead of being passed to some constructor, Components are automatically added to the Blocks as they are created within the `with` clause.

Finally, the `click()` event listener. Event listeners define the data flow within the app. In the example above, the listener ties the two Textboxes together. The Textbox `name` acts as the input and Textbox `output` acts as the output to the `greet` method. This dataflow is triggered when the Button `greet_btn` is clicked. Like an Interface, an event listener can take multiple inputs or outputs.

#### Event Listeners and Interactivity

_Note_: What happens if a Gradio component is neither an input nor an output? If a component is constructed with a default value, then it is presumed to be displaying content and is rendered non-interactive. Otherwise, it is rendered interactive. Again, this behavior can be overridden by specifying a value for the `interactive` argument.

#### Types of Event Listeners

Instead of being triggered by a click, the `welcome` function is triggered by typing in the Textbox `inp`. This is due to the `change()` event listener. Different Components support different event listeners. For example, the `Video` Component supports a `play()` event listener, triggered when a user presses play. See the Docs for the event listeners for each Component.

#### Multiple Data Flows

Note that `num1` can act as input to `num2`, and also vice-versa! As your apps get more complex, you will have many data flows connecting various Components.

Here's an example of a "multi-step" demo, where the output of one model (a speech-to-text model) gets fed into the next model (a sentiment classifier).

#### Function Input List vs Set

as a single dictionary of values, keyed by the component

Let's see an example of each: $code_calculator_list_and_dict

Both `add()` and `sub()` take `a` and `b` as inputs. However, the syntax is different between these listeners.

To the `add_btn` listener, we pass the inputs as a list. The function `add()` takes each of these inputs as arguments. The value of `a` maps to the argument `num1`, and the value of `b` maps to the argument `num2`.

To the `sub_btn` listener, we pass the inputs as a set (note the curly brackets!). When you pass a set, the function `sub()` receives a single dictionary argument `data`, where the keys are the input components and the values are the values of those components.

It is a matter of preference which syntax you prefer! For functions with many input components, option 2 may be easier to manage.

#### Passing Inputs by Parameter Name

Use `inputs_kwargs` when a component value should be passed to an event function by parameter name instead of by position. This is especially useful when calling an existing function with keyword-only parameters: the function can be connected directly without writing a wrapper just to rearrange its arguments.

## Controlling layout / Dynamic apps with render decorator

### Controlling layout

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/03_building-with-blocks/02_controlling-layout.md)

By default, Components in Blocks are arranged vertically. Let's take a look at how we can rearrange Components. Under the hood, this layout structure uses the flexbox model of web development.

#### Rows

Elements within a `with gr.Row` clause will all be displayed horizontally. For example, to display two Buttons side by side:

```python
with gr.Blocks() as demo:
    with gr.Row():
        btn1 = gr.Button("Button 1")
        btn2 = gr.Button("Button 2")
```

You can set every element in a Row to have the same height. Configure this with the `equal_height` argument.

```python
with gr.Blocks() as demo:
    with gr.Row(equal_height=True):
        textbox = gr.Textbox()
        btn2 = gr.Button("Button 2")
```

The widths of elements in a Row can be controlled via a combination of `scale` and `min_width` arguments that are present in every Component.

`scale` is an integer that defines how an element will take up space in a Row. If scale is set to `0`, the element will not expand to take up space. If scale is set to `1` or greater, the element will expand. Multiple elements in a row will expand proportional to their scale. Below, `btn2` will expand twice as much as `btn1`, while `btn0` will not expand at all:

```python
with gr.Blocks() as demo:
    with gr.Row():
        btn0 = gr.Button("Button 0", scale=0)
        btn1 = gr.Button("Button 1", scale=1)
        btn2 = gr.Button("Button 2", scale=2)
```

`min_width` will set the minimum width the element will take. The Row will wrap if there isn't sufficient space to satisfy all `min_width` values.

#### Fill Browser Height / Width

To make an app take the full width of the browser by removing the side padding, use `gr.Blocks(fill_width=True)`.

To make top level Components expand to take the full height of the browser, use `fill_height` and apply scale to the expanding Components.

```python
import gradio as gr

with gr.Blocks(fill_height=True) as demo:
    gr.Chatbot(scale=1)
    gr.Textbox(scale=0)
```

#### Dimensions

Some components support setting height and width. These parameters accept either a number (interpreted as pixels) or a string. Using a string allows the direct application of any CSS unit to the encapsulating Block element.

Below is an example illustrating the use of viewport width (vw):

```python
import gradio as gr

with gr.Blocks() as demo:
    im = gr.ImageEditor(width="50vw")

demo.launch()
```

#### Tabs and Accordions

You can also create Tabs using the `with gr.Tab('tab_name'):` clause. Any component created inside of a `with gr.Tab('tab_name'):` context appears in that tab. Consecutive Tab clauses are grouped together so that a single tab can be selected at one time, and only the components within that Tab's context are shown.

Also note the `gr.Accordion('label')` in this example. The Accordion is a layout that can be toggled open or closed. Like `Tabs`, it is a layout element that can selectively hide or show content. Any components that are defined inside of a `with gr.Accordion('label'):` will be hidden or shown when the accordion's toggle icon is clicked.

#### Sidebar

The sidebar is a collapsible panel that renders child components on the left side of the screen and can be expanded or collapsed.

#### Multi-step walkthroughs

In order to provide a guided set of ordered steps, a controlled workflow, you can use the `Walkthrough` component with accompanying `Step` components.

The `Walkthrough` component has a visual style and user experience tailored for this usecase.

Authoring this component is very similar to `Tab`, except it is the app developers responsibility to progress through each step, by setting the appropriate ID for the parent `Walkthrough` which should correspond to an ID provided to an indvidual `Step`.

#### Visibility

Both Components and Layout elements have a `visible` argument that can set initially and also updated. Setting `gr.Column(visible=...)` on a Column can be used to show or hide a set of Components.

### State in blocks

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/03_building-with-blocks/03_state-in-blocks.md)

#### Managing State

Global state: persist and share values among all users of your Gradio application while your Gradio application is running

Session state: persist values for each user of your Gradio application while they are using your Gradio application in a single session. If they refresh the page, session state will be reset.

Browser state: persist values for each user of your Gradio application in the browser's localStorage, allowing data to persist even after the page is refreshed or closed.

#### Global State

Global state in Gradio apps is very simple: any variable created outside of a function is shared globally between all users.

This makes managing global state very simple and without the need for external services. For example, in this application, the `visitor_count` variable is shared between all users

```py
import gradio as gr

# Shared between all users
visitor_count = 0

def increment_counter():
    global visitor_count
    visitor_count += 1
    return visitor_count

with gr.Blocks() as demo:    
    number = gr.Textbox(label="Total Visitors", value="Counting...")
    demo.load(increment_counter, inputs=None, outputs=number)

demo.launch()
```

This means that any time you do _not_ want to share a value between users, you should declare it _within_ a function. But what if you need to share values between function calls, e.g. a chat history? In that case, you should use one of the subsequent approaches to manage state.

#### Session State

Create a `gr.State()` object. If there is a default value to this stateful object, pass that into the constructor. Note that `gr.State` objects must be deepcopy-able, otherwise you will need to use a different approach as described below.

In the event listener, put the `State` object as an input and output as needed.

In the event listener function, add the variable to the input parameters and the return value.

Let's take a look at a simple example. We have a simple checkout app below where you add items to a cart. You can also see the size of the cart.

We store the cart items in a `gr.State()` object, initialized here to be an empty list.

When adding items to the cart, the event listener uses the cart as both input and output - it returns the updated cart with all the items inside.

We can attach a `.change` listener to cart, that uses the state variable as input as well.

You can think of `gr.State` as an invisible Gradio component that can store any kind of value. Here, `cart` is not visible in the frontend but is used for calculations.

The `.change` listener for a state variable triggers after any event listener changes the value of a state variable. If the state variable holds a sequence (like a `list`, `set`, or `dict`), a change is triggered if any of the elements inside change. If it holds an object or primitive, a change is triggered if the hash of the value changes. So if you define a custom class and create a `gr.State` variable that is an instance of that class, make sure that the the class includes a sensible `hash` implementation.

### Dynamic apps with render decorator

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/03_building-with-blocks/04_dynamic-apps-with-render-decorator.md)

#### Dynamic Apps with the Render Decorator

The components and event listeners you define in a Blocks so far have been fixed - once the demo was launched, new components and listeners could not be added, and existing one could not be removed.

The `@gr.render` decorator introduces the ability to dynamically change this. Let's take a look.

#### Dynamic Number of Components

Create a function and attach the @gr.render decorator to it.

Add the input components to the `inputs=` argument of @gr.render, and create a corresponding argument in your function for each component. This function will automatically re-run on any change to a component.

Add all components inside the function that you want to render based on the inputs.

By default, `@gr.render` re-runs are triggered by the `.load` listener to the app and the `.change` listener to any input component provided. We can override this by explicitly setting the triggers in the decorator, as we have in this app to only trigger on `input_text.submit` instead. If you are setting custom triggers, and you also want an automatic render at the start of the app, make sure to add `demo.load` to your list of triggers.

#### Dynamic Event Listeners

If you're creating components, you probably want to attach event listeners to them as well. Let's take a look at an example that takes in a variable number of Textbox as input, and merges all the text into a single box.

The state variable `text_count` is keeping track of the number of Textboxes to create. By clicking on the Add button, we increase `text_count` which triggers the render decorator.

Note that in every single Textbox we create in the render function, we explicitly set a `key=` argument. This key allows us to preserve the value of this Component between re-renders. If you type in a value in a textbox, and then click the Add button, all the Textboxes re-render, but their values aren't cleared because the `key=` maintains the the value of a Component across a render.

We've stored the Textboxes created in a list, and provide this list as input to the merge button event listener. Note that all event listeners that use Components created inside a render function must also be defined inside that render function. The event listener can still reference Components outside the render function, as we do here by referencing `merge_btn` and `output` which are both defined outside the render function.

Just as with Components, whenever a function re-renders, the event listeners created from the previous render are cleared and the new event listeners from the latest run are attached.

This allows us to create highly customizable and complex interactions!

The `key=` argument tells Gradio that a component being created in a render function corresponds to the same logical component as in the previous render.

This allows Gradio to reuse the existing browser element instead of destroying and recreating it on every render. It also preserves the user's entered value across re-renders when the same keyed component is recreated.

## Custom HTML components · Custom CSS and js · Sharing your app

### Custom HTML components

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/03_building-with-blocks/06_custom-HTML-components.md)

#### Custom Components with gr.HTML

If you wish to create custom HTML in your app, use the `gr.HTML` component. Here's a basic "HTML-only" example:

```python
gr.HTML(value="<h1>Hello World!</h1>")
```

"John" becomes `value` when injected into the template, resulting in:

```html
<h1>Hello, John!</h1><p>4 letters</p>
```

By default, the content of gr.HTML will have some CSS styles applied to match the Gradio theme. You can disable this with `apply_default_css=False`. You can also provide your own CSS styles via the `css_template` argument as shown in the next example.

Let's build a simple star rating component using `gr.HTML`, and then extend it with more features.

Note how we used the `css_template` argument to add custom CSS that styles the HTML inside the `gr.HTML` component.

Let's see how the template automatically updates when we update the value.

We may wish to pass additional props beyond just `value` to the `html_template`. Simply add these props to your templates and pass them as kwargs to the `gr.HTML` component. For example, lets add `size` and `max_stars` props to the star rating component.

Note how both `html_template` and `css_template` can format these extra props. Note also how any of these props can be updated via Gradio event listeners.

#### Triggering Events and Custom Input Components

The `gr.HTML` component can also be used to create custom input components by triggering events. You will provide `js_on_load`, javascript code that runs when the component loads. The code has access to the `trigger` function to trigger events that Gradio can listen to, and the object `props` which has access to all the props of the component, including `value`.

Take a look at the `js_on_load` code above. We add click event listeners to each star image to update the value via `props.value` when a star is clicked. This also re-renders the template to show the updated value. We also add a click event listener to the submit button that triggers the `submit` event. In our app, we listen to this trigger to run a function that outputs the `value` of the star rating.

The `js_on_load` scope also includes an `upload` async function that lets you upload a JavaScript `File` object directly to the Gradio server. It returns a dictionary with `path` (the server-side file path) and `url` (the public URL to access the file).

```js
const { path, url } = await upload(file);
```

You can update any other props of the component via `props.`, and trigger events via `trigger('')`. The trigger event can also be send event data, e.g.

```js
trigger('event_name', { key: value, count: 123 });
```

This event data will be accessible the Python event listener functions via gr.EventData.

```python
def handle_event(evt: gr.EventData):
    print(evt.key)
    print(evt.count)

star_rating.event(fn=handle_event, inputs=[], outputs=[])
```

Keep in mind that event listeners attached in `js_on_load` are only attached once when the component is first rendered. If your component creates new elements dynamically that need event listeners, attach the event listener to a parent element that exists when the component loads, and check for the target. For example:

```js
element.addEventListener('click', (e) =>
    if (e.target && e.target.matches('.child-element')) {
        props.value = e.target.dataset.value;
    }
);
```

You can trigger an event with any name. As long as the event name appears enclosed in quotes in your `js_on_load` string, you can attach a Python listener using `component.do_something(fn,...)`.

#### Watching Props with watch

The `watch` function, available inside `js_on_load`, lets you run a callback whenever specific props change when the component is an output to a Python event listener. Read current values directly from `props` inside the callback.

```js
// Watch a single prop
watch('value', () => {
    console.log('value is now:', props.value);
});

// Watch multiple props
watch(['value', 'color'], () => {
    console.log('value or color changed');
});
```

### Custom CSS and js

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/03_building-with-blocks/07_custom-CSS-and-JS.md)

#### Customizing your demo with CSS and Javascript

Gradio allows you to customize your demo in several ways. You can customize the layout of your demo, add custom HTML, and add custom theming as well. This tutorial will go beyond that and walk you through how to add custom CSS and JavaScript code to your demo in order to add custom styling, animations, custom UI functionality, analytics, and more.

#### Adding custom CSS to your demo

Gradio comes with a set of prebuilt themes which you can load from `gr.themes.*`. You can extend these themes or create your own themes from scratch - see the Theming guide for more details.

For additional styling ability, you can pass any CSS to your app as a string using the `css=` kwarg in the `launch()` method. You can also pass a pathlib.Path to a css file or a list of such paths to the `css_paths=` kwarg in the `launch()` method.

The use of query selectors in custom JS and CSS is _not_ guaranteed to work across Gradio versions that bind to Gradio's own HTML elements as the Gradio HTML DOM may change. We recommend using query selectors sparingly.

#### The elem_id and elem_classes Arguments

You can `elem_id` to add an HTML element `id` to any component, and `elem_classes` to add a class or list of classes. This will allow you to select elements more easily with CSS. This approach is also more likely to be stable across Gradio versions as built-in class names or ids may change (however, as mentioned in the warning above, we cannot guarantee complete compatibility between Gradio versions if you use custom CSS as the DOM elements may themselves change).

```python
css = """
#warning {background-color: #FFCCCB}
.feedback textarea {font-size: 24px !important}
"""

with gr.Blocks() as demo:
    box1 = gr.Textbox(value="Good Job", elem_classes="feedback")
    box2 = gr.Textbox(value="Failure", elem_id="warning", elem_classes="feedback")
demo.launch(css=css)
```

The CSS `#warning` ruleset will only target the second Textbox, while the `.feedback` ruleset will target both. Note that when targeting classes, you might need to put the `!important` selector to override the default Gradio styles.

#### Adding custom JavaScript to your demo

You can add JavaScript code as a string to the `js` parameter of the `Blocks` or `Interface` initializer. This will run the JavaScript code when the demo is first loaded.

Below is an example of adding custom js to show an animated welcome message when the demo first loads.

### Sharing your app

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/04_additional-features/07_sharing-your-app.md)

Sharing demos with the share parameter

Hosting on HF Spaces

Using the API page

Progressive Web Apps (PWAs)

#### Sharing Demos

This generates a public, shareable link that you can send to anybody! When you send this link, the user on the other side can try out the model in their browser. Because the processing happens on your device (as long as your device stays on), you don't have to worry about any packaging any dependencies.

A share link usually looks something like this: Although the link is served through the Gradio Share Servers, these servers are only a proxy for your local server, and do not store any data sent through your app. Share links expire after 1 week. (it is also possible to set up your own Share Server on your own cloud server to overcome this restriction.)

Keep in mind that share links are publicly accessible, meaning that anyone can use your model for prediction! Therefore, make sure not to expose any sensitive information through the functions you write, or allow any critical changes to occur on your device. Or you can add authentication to your Gradio app as discussed below.

Note that by default, `share=False`, which means that your server is only running locally. (This is the default, except in Google Colab notebooks, where share links are automatically created). As an alternative to using share links, you can use use SSH port-forwarding to share your local server with specific users.

#### Hosting on HF Spaces

If you'd like to have a permanent link to your Gradio demo on the internet, use Hugging Face Spaces. Hugging Face Spaces provides the infrastructure to permanently host your machine learning model for free!

From terminal: run `gradio deploy` in your app directory. The CLI will gather some basic metadata, upload all the files in the current directory (respecting any `.gitignore` file that may be present in the root of the directory), and then launch your app on Spaces. To update your Space, you can re-run this command or enable the Github Actions option in the CLI to automatically update the Spaces on `git push`.

#### Sharing Deep Links

You can add a button to your Gradio app that creates a unique URL you can use to share your app and all components as they currently are with others. This is useful for sharing unique and interesting generations from your application, or for saving a snapshot of your app at a particular point in time.

To add a deep link button to your app, place the `gr.DeepLinkButton` component anywhere in your app. For the URL to be accessible to others, your app must be available at a public URL. So be sure to host your app like Hugging Face Spaces or use the `share=True` parameter when launching your app.

## File access · Environment variables · View API page

### File access

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/04_additional-features/08_file-access.md)

#### Security and File Access

Sharing your Gradio app with others (by hosting it on Spaces, on your own server, or through temporary share links) exposes certain files on your machine to the internet. Files that are exposed can be accessed at a special URL:

```bash
http://<your-gradio-app-url>/gradio_api/file=<local-file-path>
```

This guide explains which files are exposed as well as some best practices for making sure the files on your machine are secure.

#### Files Gradio allows users to access

Files in the `allowed_paths` parameter in `launch()`. This parameter allows you to pass in a list of additional directories or exact filepaths you'd like to allow users to have access to. (By default, this parameter is an empty list).

Files in Gradio's cache. After you launch your Gradio app, Gradio copies certain files into a temporary cache and makes these files accessible to users. Let's unpack this in more detail below.

#### The Gradio cache

First, it's important to understand why Gradio has a cache at all. Gradio copies files to a cache directory before returning them to the frontend. This prevents files from being overwritten by one user while they are still needed by another user of your application. For example, if your prediction function returns a video file, then Gradio will move that video to the cache after your prediction function runs and returns a URL the frontend can use to show the video. Any file in the cache is available via URL to all users of your running application.

You can customize the location of the cache by setting the `GRADIO_TEMP_DIR` environment variable to an absolute path, such as `/home/usr/scripts/project/temp/`.

#### Files Gradio moves to the cache

Gradio moves three kinds of files into the cache

Files specified by the developer before runtime, e.g. cached examples, default values of components, or files passed into parameters such as the `avatar_images` of `gr.Chatbot`

It is in the `allowed_paths` parameter of the `Blocks.launch` method.

It is in the current working directory of the python interpreter.

It is in the temp directory obtained by `tempfile.gettempdir()`.

files in the current working directory whose name starts with a period (`.`) will not be moved to the cache, even if they are returned from a prediction function, since they often contain sensitive information.

If none of these criteria are met, the prediction function that is returning that file will raise an exception instead of moving the file to cache. Gradio performs this check so that arbitrary files on your machine cannot be accessed.

Files uploaded by a user to your Gradio app (e.g. through the `File` or `Image` input components).

If at any time Gradio blocks a file that you would like it to process, add its path to the `allowed_paths` parameter.

#### The files Gradio will not allow others to access

Files that you explicitly block via the `blocked_paths` parameter in `launch()`. You can pass in a list of additional directories or exact filepaths to the `blocked_paths` parameter in `launch()`. This parameter takes precedence over the files that Gradio exposes by default, or by the `allowed_paths` parameter or the `gr.set_static_paths` function.

Any other paths on the host machine. Users should NOT be able to access other arbitrary paths on the host.

### Environment variables

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/04_additional-features/10_environment-variables.md)

Environment variables in Gradio provide a way to customize your applications and launch settings without changing the codebase. In this guide, we'll explore the key environment variables supported in Gradio and how to set them.

#### 1. GRADIO_SERVER_PORT

Description: Specifies the port on which the Gradio app will run.

```bash
  export GRADIO_SERVER_PORT=8000
```

#### 2. GRADIO_SERVER_NAME

Description: Defines the host name for the Gradio server. To make Gradio accessible from any IP address, set this to `"0.0.0.0"`

```bash
  export GRADIO_SERVER_NAME="0.0.0.0"
```

#### 3. GRADIO_NUM_PORTS

Description: Defines the number of ports to try when starting the Gradio server.

```bash
  export GRADIO_NUM_PORTS=200
```

#### 4. GRADIO_ANALYTICS_ENABLED

Description: Whether Gradio should provide

```sh
  export GRADIO_ANALYTICS_ENABLED="True"
```

#### 5. GRADIO_DEBUG

Description: Enables or disables debug mode in Gradio. If debug mode is enabled, the main thread does not terminate allowing error messages to be printed in environments such as Google Colab.

```sh
  export GRADIO_DEBUG=1
```

#### 6. GRADIO_FLAGGING_MODE

Description: Controls whether users can flag inputs/outputs in the Gradio interface. See the Guide on flagging for more details.

```sh
  export GRADIO_FLAGGING_MODE="never"
```

#### 7. GRADIO_TEMP_DIR

Description: Specifies the directory where temporary files created by Gradio are stored.

Default: System default temporary directory

```sh
  export GRADIO_TEMP_DIR="/path/to/temp"
```

#### 8. GRADIO_ROOT_PATH

Description: Sets the root path for the Gradio application. Useful if running Gradio behind a reverse proxy.

```sh
  export GRADIO_ROOT_PATH="/myapp"
```

#### 9. GRADIO_SHARE

Description: Enables or disables sharing the Gradio app.

#### 10. GRADIO_ALLOWED_PATHS

Description: Sets a list of complete filepaths or parent directories that gradio is allowed to serve. Must be absolute paths. Warning: if you provide directories, any files in these directories or their subdirectories are accessible to all users of your app. Multiple items can be specified by separating items with commas.

#### 11. GRADIO_BLOCKED_PATHS

Description: Sets a list of complete filepaths or parent directories that gradio is not allowed to serve (i.e. users of your app are not allowed to access). Must be absolute paths. Warning: takes precedence over `allowed_paths` and all other directories exposed by Gradio by default. Multiple items can be specified by separating items with commas.

#### 12. FORWARDED_ALLOW_IPS

Description: This is not a Gradio-specific environment variable, but rather one used in server configurations, specifically `uvicorn` which is used by Gradio internally. This environment variable is useful when deploying applications behind a reverse proxy. It defines a list of IP addresses that are trusted to forward traffic to your application. When set, the application will trust the `X-Forwarded-For` header from these IP addresses to determine the original IP address of the user making the request. This means that if you use the `gr.Request` object's `client.host` property, it will correctly get the user's IP address instead of the IP address of the reverse proxy server. Note that only trusted IP addresses (i.e. the IP addresses of your reverse proxy servers) should be added, as any server with these IP addresses can modify the `X-Forwarded-For` header and spoof the client's IP address.

#### 13. GRADIO_CACHE_EXAMPLES

Description: Whether or not to cache examples by default in `gr.Interface()`, `gr.ChatInterface()` or in `gr.Examples()` when no explicit argument is passed for the `cache_examples` parameter. You can set this environment variable to either the string "true" or "false".

#### 14. GRADIO_CACHE_MODE

Description: How to cache examples. Only applies if `cache_examples` is set to `True` either via enviornment variable or by an explicit parameter, AND no no explicit argument is passed for the `cache_mode` parameter in `gr.Interface()`, `gr.ChatInterface()` or in `gr.Examples()`. Can be set to either the strings "lazy" or "eager." If "lazy", examples are cached after their first use for all users of the app. If "eager", all examples are cached at app launch.

### View API page

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/04_additional-features/14_view-api-page.md)

#### API Page

You can use almost any Gradio app programmatically via the built-in API! In the footer of any Gradio app, you'll see a "Use via API" link. Clicking on the link opens up a detailed documentation page for the API that Gradio generates based on the function signatures in your Gradio app.

#### Configuring the API Page

Controlling API endpoint visibility

`"public"` (default): The endpoint is shown in API docs and accessible to all

`"undocumented"`: The endpoint is hidden from API docs but still accessible to downstream apps

`"private"`: The endpoint is hidden from API docs and not callable by the Gradio client libraries (e.g. `gradio_client` or `@gradio/client`). Note: this does not block direct HTTP requests to the endpoint — it should not be relied upon as a security measure.

To hide an API endpoint from the documentation while still allowing programmatic access:

```python
btn.click(add, [num1, num2], output, api_visibility="undocumented")
```

Hiding endpoints from client libraries

If you want to hide an API endpoint from the API docs and prevent it from being called by the Gradio client libraries, set `api_visibility="private"`:

```python
btn.click(add, [num1, num2], output, api_visibility="private")
```

setting `api_visibility="private"` also means that downstream apps will not be able to load your Gradio app using `gr.load()` as this function uses the Gradio API under the hood. However, the underlying HTTP endpoint is still accessible — this setting should not be relied upon for security.

You can also add new API routes to your Gradio application that do not correspond to events in your UI.

For example, in this Gradio application, we add a new route that adds numbers and slices a list:

```py
import gradio as gr
with gr.Blocks() as demo:
    with gr.Row():
        input = gr.Textbox()
        button = gr.Button("Submit")
    output = gr.Textbox()
    def fn(a: int, b: int, c: list[str]) -> tuple[int, str]:
        return a + b, c[a:b]
    gr.api(fn, api_name="add_and_slice")

_, url, _ = demo.launch()
```

This will create a new route `/add_and_slice` which will show up in the "view API" page. It can be programmatically called by the Python or JS Clients (discussed below) like this:

```py
from gradio_client import Client

client = Client(url)
result = client.predict(
        a=3,
        b=5,
        c=[1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        api_name="/add_and_slice"
)
print(result)
```

#### The Clients

This API page not only lists all of the endpoints that can be used to query the Gradio app, but also shows the usage of both the Gradio Python client, and the Gradio JavaScript client.

Instead of reading through the view API page, you can also use Gradio's built-in API recorder to generate the relevant code snippet. Simply click on the "API Recorder" button, use your Gradio app via the UI as you would normally, and then the API Recorder will generate the code using the Clients to recreate your all of your interactions programmatically.

#### Run History

Next to the "Use via API" link, the footer has a Runs link, which opens a page at `/gradio_api/runs` listing the runs made from this browser, grouped by endpoint. Each run shows its inputs, its outputs, how long the function took, and whether it succeeded. Clicking Load run puts a saved run's values back onto the page without calling the function again, which is a quick way to get back to an input you liked or to compare two results side by side.

## Workflows · Creating a chatbot fast · Agents and tool usage

### Workflows

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/04_additional-features/18_workflows.md)

#### Quickstart

The simplest possible Workflow app:

```python
import gradio as gr

gr.Workflow().launch()
```

Open the app, drag Spaces, models, and datasets from the sidebar onto the canvas, connect their ports, and hit Run. As you add, remove, or change nodes and edges, a `workflow.json` file will automatically be created next to the Python script that created the Workflow. Pass `graph=` if you want to save it somewhere else. You can also use a coding agent to write or edit this file, allowing you to create workflows programmatically.

`gr.Workflow` is already a complete Gradio app and must be created at the top level. It cannot be nested inside a `gr.Blocks` context.

When running locally, `launch()` prints a private write-access URL. Open that URL to edit and save the workflow; the ordinary local URL and share URL are run-only. Keep the write-access URL private because edits affect the workflow seen by every visitor.

#### Binding Python functions

Pass your own Python functions via `bind=` and they appear as callable nodes on the canvas. Gradio inspects the function signature to auto-generate input/output ports.

```python
import gradio as gr

def summarize(text: str) -> str:
    return text[:200]

gr.Workflow(bind=[summarize]).launch()
```

Use a dict to give nodes explicit names:

```python
gr.Workflow(bind={"My Summarizer": summarize}).launch()
```

Signature inference is intentionally simple. Parameters annotated as `int` or `float` become `number` ports, `bool` becomes `boolean`, and strings, unannotated parameters, and other annotations default to `text`. Gradio initially generates one output port for each bound function. For media ports or multiple outputs, define the function node's ports explicitly in the workflow JSON.

#### Defining edges in code

For pipelines you want to ship with a fixed topology, declare edges programmatically:

```python
import gradio as gr

def clean(text: str) -> str:
    return text.strip().lower()

def tag(text: str) -> str:
    return f"[processed] {text}"

gr.Workflow(
    bind=[clean, tag],
    edges=[("clean", "tag")],
).launch()
```

Each edge is a `(from_fn, to_fn)` tuple referring to functions in `bind=`. Use `"fn_name.port_label"` to target a specific port when a node has multiple inputs or outputs; otherwise, the first port is used. Ensure the connected ports have compatible types.

`edges=` only connects bound Python functions while generating a new workflow. It cannot create edges to Space, model, or dataset nodes, and it is ignored when the workflow file already exists. Delete the file to regenerate the initial topology from `bind` and `edges`.

#### Loading from a JSON file

Pass a `graph=` path to load a saved workflow topology. The canvas reads from the file on each page load and autosaves back to it when you add, remove, or change nodes and edges.

```python
gr.Workflow(graph="workflow.json").launch()
```

If the file doesn't exist yet, it's created on the first authorized edit. `bind=` does not automatically add or wire functions into an existing graph. To combine an existing graph with bound functions, either add the functions from the canvas's Functions menu or include an operator with `"kind": "fn"` whose `"fn"` value exactly matches a key in `bind`.

#### Workflow JSON format

Node `data` may be omitted, and so may geometry. Include `x` and `y` on every node to control how the graph is arranged when someone opens it for the first time; leave them out and the canvas auto-arranges it. Either way the arrangement is only a starting point: each visitor is free to drag and resize cards, that arrangement is saved in their own browser rather than in the file, and `workflow.json` is never rewritten with it. `height` is measured from the rendered card. `width` is the default every viewer starts from — anyone can resize a card locally, and a writer's resize becomes the new default the next time an edit is saved.

### Creating a chatbot fast

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/05_chatbots/01_creating-a-chatbot-fast.md)

#### How to Create a Chatbot with Gradio

Tags: LLM, CHATBOT, NLP

#### Introduction

Chatbots are a popular application of large language models (LLMs). Using Gradio, you can easily build a chat application and share that with your users, or try it yourself using an intuitive UI.

#### Note for OpenAI-API compatible endpoints

If you have a chat server serving an OpenAI-API compatible endpoint (such as Ollama), you can spin up a ChatInterface in a single line of Python. First, also run `pip install openai`. Then, with your own URL, model, and optional token:

```python
import gradio as gr

gr.load_chat("http://localhost:11434/v1/", model="llama3.2", token="***").launch()
```

Read about `gr.load_chat` in the docs. If you have your own model, keep reading to see how to create an application around any chat model in Python!

#### Defining a chat function

To create a chat application with `gr.ChatInterface()`, the first thing you should do is define your chat function. In the simplest case, your chat function should accept two arguments: `message` and `history` (the arguments can be named anything, but must be in this order).

`message`: a `str` representing the user's most recent message.

`history`: a list of openai-style dictionaries with `role` and `content` keys, representing the previous conversation history. May also include additional keys representing message metadata.

The `history` would look like this:

```python
[
    {"role": "user", "content": [{"type": "text", "text": "What is the capital of France?"}]},
    {"role": "assistant", "content": [{"type": "text", "text": "Paris"}]}
]
```

while the next `message` would be:

```py
"And what is its largest city?"
```

a `str` value, which is the chatbot's response based on the chat `history` and most recent `message`, for example, in this case:

```
Paris is also the largest city.
```

Let's write a chat function that responds `Yes` or `No` randomly.

Here's our chat function:

```python
import random

def random_response(message, history):
    return random.choice(["Yes", "No"])
```

Now, we can plug this into `gr.ChatInterface()` and call the `.launch()` method to create the web interface:

```python
import gradio as gr

gr.ChatInterface(
    fn=random_response, 
).launch()
```

Of course, the previous example was very simplistic, it didn't take user input or the previous history into account! Here's another simple example showing how to incorporate a user's input as well as the history.

```python
import gradio as gr

def alternatingly_agree(message, history):
    if len([h for h in history if h['role'] == "assistant"]) % 2 == 0:
        return f"Yes, I do think that: {message}"
    else:
        return "I don't think so"

gr.ChatInterface(
    fn=alternatingly_agree, 
).launch()
```

We'll look at more realistic examples of chat functions in our next Guide, which shows examples of using `gr.ChatInterface` with popular LLMs.

#### Streaming chatbots

In your chat function, you can use `yield` to generate a sequence of partial responses, each replacing the previous ones. This way, you'll end up with a streaming chatbot. It's that simple!

```python
import time
import gradio as gr

def slow_echo(message, history):
    for i in range(len(message)):
        time.sleep(0.3)
        yield "You typed: " + message[: i+1]

gr.ChatInterface(
    fn=slow_echo, 
).launch()
```

While the response is streaming, the "Submit" button turns into a "Stop" button that can be used to stop the generator function.

Even though you are yielding the latest message at each iteration, Gradio only sends the "diff" of each message from the server to the frontend, which reduces latency and data consumption over your network.

#### Customizing the Chat UI

add a title and description above your chatbot using `title` and `description` arguments.

add a theme or custom css using `theme` and `css` arguments respectively in the `launch()` method.

add `examples` and even enable `cache_examples`, which make your Chatbot easier for users to try it out.

customize the chatbot (e.g. to change the height or add a placeholder) or textbox (e.g. to add a max number of characters or add a placeholder).

### Agents and tool usage

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/05_chatbots/03_agents-and-tool-usage.md)

#### Building a UI for an LLM Agent

Tags: LLM, AGENTS, CHAT

The Gradio Chatbot can natively display intermediate thoughts and tool usage in a collapsible accordion next to a chat message. This makes it perfect for creating UIs for LLM agents and chain-of-thought (CoT) or reasoning demos. This guide will show you how to display thoughts and tool usage with `gr.Chatbot` and `gr.ChatInterface`.

#### The ChatMessage dataclass

Every element of the chatbot value is a dictionary of `role` and `content` keys. You can always use plain python dictionaries to add new values to the chatbot but Gradio also provides the `ChatMessage` dataclass to help you with IDE autocompletion. The schema of `ChatMessage` is as follows:

```py
MessageContent = Union[str, FileDataDict, FileData, Component]

@dataclass
class ChatMessage:
    content: MessageContent | [MessageContent]
    role: Literal["user", "assistant"]
    metadata: MetadataDict = None
    options: list[OptionDict] = None

class MetadataDict(TypedDict):
    title: NotRequired[str]
    id: NotRequired[int | str]
    parent_id: NotRequired[int | str]
    log: NotRequired[str]
    duration: NotRequired[float]
    status: NotRequired[Literal["pending", "done"]]

class OptionDict(TypedDict):
    label: NotRequired[str]
    value: str
```

For our purposes, the most important key is the `metadata` key, which accepts a dictionary. If this dictionary includes a `title` for the message, it will be displayed in a collapsible accordion representing a thought. It's that simple! Take a look at this example:

```python
import gradio as gr

with gr.Blocks() as demo:
    chatbot = gr.Chatbot(
        value=[
            gr.ChatMessage(
                role="user", 
                content="What is the weather in San Francisco?"
            ),
            gr.ChatMessage(
                role="assistant", 
                content="I need to use the weather API tool?",
                metadata={"title":  "🧠 Thinking"}
            )
        ]
    )

demo.launch()
```

`log`: an optional string value to be displayed in a subdued font next to the thought title.

`duration`: an optional numeric value representing the duration of the thought/tool usage, in seconds. Displayed in a subdued font next inside parentheses next to the thought title.

`status`: if set to `"pending"`, a spinner appears next to the thought title and the accordion is initialized open. If `status` is `"done"`, the thought accordion is initialized closed. If `status` is not provided, the thought accordion is initialized open and no spinner is displayed.

`id` and `parent_id`: if these are provided, they can be used to nest thoughts inside other thoughts.

Below, we show several complete examples of using `gr.Chatbot` and `gr.ChatInterface` to display tool use or thinking UIs.

#### A real example using transformers.agents

We'll create a Gradio application simple agent that has access to a text-to-image tool.

Make sure you read the smolagents documentation first

We'll start by importing the necessary classes from transformers and gradio.

```python
import gradio as gr
from gradio import ChatMessage
from transformers import Tool, ReactCodeAgent  # type: ignore
from transformers.agents import stream_to_gradio, HfApiEngine  # type: ignore

# Import tool from Hub
image_generation_tool = Tool.from_space(
    space_id="black-forest-labs/FLUX.1-schnell",
    name="image_generator",
    description="Generates an image following your prompt. Returns a PIL Image.",
    api_name="/infer",
)

llm_engine = HfApiEngine("Qwen/Qwen2.5-Coder-32B-Instruct")
# Initialize the agent with both tools and engine
agent = ReactCodeAgent(tools=[image_generation_tool], llm_engine=llm_engine)
```

You can see the full demo code here.

#### A real example using langchain agents

We'll create a UI for langchain agent that has access to a search engine.

We'll begin with imports and setting up the langchain agent. Note that you'll need an.env file with the following environment variables set -

```
SERPAPI_API_KEY=
HF_TOKEN=
OPENAI_API_KEY=
```

Then we'll create the Gradio UI

That's it! See our finished langchain demo here.

#### Building with Visibly Thinking LLMs

The Gradio Chatbot can natively display intermediate thoughts of a _thinking_ LLM. This makes it perfect for creating UIs that show how an AI model "thinks" while generating responses. Below guide will show you how to build a chatbot that displays Gemini AI's thought process in real-time.

#### A real example using Gemini 2.0 Flash Thinking API

Let's create a complete chatbot that shows its thoughts and responses in real-time. We'll use Google's Gemini API for accessing Gemini 2.0 Flash Thinking LLM and Gradio for the UI.

We'll begin with imports and setting up the gemini client. Note that you'll need to acquire a Google Gemini API key first -

Displays the model's thoughts in a collapsible section

Streams the thoughts and final response in real-time

Maintains a clean chat history

## Creating a custom chatbot with blocks / Automatic voice detection

### Creating a custom chatbot with blocks

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/05_chatbots/04_creating-a-custom-chatbot-with-blocks.md)

#### Introduction

Important Note: if you are getting started, we recommend using the `gr.ChatInterface` to create chatbots -- its a high-level abstraction that makes it possible to create beautiful chatbot applications fast, often with a single line of code.

Prerequisite: We'll be using the `gradio.Blocks` class to build our Chatbot demo. You can read the Guide to Blocks first if you are not already familiar with it. Also please make sure you are using the latest version version of Gradio: `pip install --upgrade gradio`.

#### A Simple Chatbot Demo

A `Chatbot`, whose value stores the entire history of the conversation, as a list of response pairs between the user and bot.

A `Textbox` where the user can type their message, and then hit enter/submit to trigger the chatbot response

A `ClearButton` button to clear the Textbox and entire Chatbot history

We have a single function, `respond()`, which takes in the entire history of the chatbot, appends a random message, waits 1 second, and then returns the updated chat history. The `respond()` function also clears the textbox when it returns.

Of course, in practice, you would replace `respond()` with your own more complex function, which might call a pretrained model or an API, to generate a response.

For better type hinting and auto-completion in your IDE, you can use the `gr.ChatMessage` dataclass:

```python
from gradio import ChatMessage

def chat_function(message, history):
    history.append(ChatMessage(role="user", content=message))
    history.append(ChatMessage(role="assistant", content="Hello, how can I help you?"))
    return history
```

#### Add Streaming to your Chatbot

The first method `user()` updates the chatbot with the user message and clears the input field. Because we want this to happen instantly, we set `queue=False`, which would skip any queue had it been enabled. The chatbot's history is appended with `{"role": "user", "content": user_message}`.

The second method, `bot()` updates the chatbot history with the bot's response. Finally, we construct the message character by character and `yield` the intermediate outputs as they are being constructed. Gradio automatically turns any function with the `yield` keyword into a streaming output interface.

Of course, in practice, you would replace `bot()` with your own more complex function, which might call a pretrained model or an API, to generate a response.

#### Adding Markdown, Images, Audio, or Videos

The `gr.Chatbot` component supports a subset of markdown including bold, italics, and code. For example, we could write a function that responds to a user's message, with a bold That's cool!, like this:

```py
def bot(history):
    response = {"role": "assistant", "content": "**That's cool!**"}
    history.append(response)
    return history
```

In addition, it can handle media files, such as images, audio, and video. You can use the `MultimodalTextbox` component to easily upload all types of media files to your chatbot. You can customize the `MultimodalTextbox` further by passing in the `sources` parameter, which is a list of sources to enable. To pass in a media file, we must pass in the file a dictionary with a `path` key pointing to a local file and an `alt_text` key. The `alt_text` is optional, so you can also just pass in a tuple with a single element `{"path": "filepath"}`, like this:

```python
def add_message(history, message):
    for x in message["files"]:
        history.append({"role": "user", "content": {"path": x}})
    if message["text"] is not None:
        history.append({"role": "user", "content": message["text"]})
    return history, gr.MultimodalTextbox(value=None, interactive=False, file_types=["image"], sources=["upload", "microphone"])
```

### Real time speech recognition

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/07_streaming/05_real-time-speech-recognition.md)

Tags: ASR, SPEECH, STREAMING

#### Introduction

Automatic speech recognition (ASR), the conversion of spoken speech to text, is a very important and thriving area of machine learning. ASR algorithms run on practically every smartphone, and are becoming increasingly embedded in professional workflows, such as digital assistants for nurses and doctors. Because ASR algorithms are designed to be used directly by customers and end users, it is important to validate that they are behaving as expected when confronted with a wide variety of speech patterns (different accents, pitches, and background audio conditions).

Using `gradio`, you can easily build a demo of your ASR model and share that with a testing team, or test it yourself by speaking through the microphone on your device.

#### Prerequisites

Make sure you have at least one of these installed so that you can follow along the tutorial. You will also need `ffmpeg` installed on your system, if you do not already have it, to process files from the microphone.

Set up the Transformers ASR Model

Create a Full-Context ASR Demo with Transformers

Create a Streaming ASR Demo with Transformers

#### 1. Set up the Transformers ASR Model

First, you will need to have an ASR model that you have either trained yourself or you will need to download a pretrained model. In this tutorial, we will start by using a pretrained ASR model from the model, `whisper`.

Here is the code to load `whisper` from Hugging Face `transformers`.

```python
from transformers import pipeline

p = pipeline("automatic-speech-recognition", model="openai/whisper-base.en")
```

#### 2. Create a Full-Context ASR Demo with Transformers

We will start by creating a _full-context_ ASR demo, in which the user speaks the full audio before using the ASR model to run inference. This is very easy with Gradio -- we simply create a function around the `pipeline` object above.

We will use `gradio`'s built in `Audio` component, configured to take input from the user's microphone and return a filepath for the recorded audio. The output component will be a plain `Textbox`.

The `transcribe` function takes a single parameter, `audio`, which is a numpy array of the audio the user recorded. The `pipeline` object expects this in float32 format, so we convert it first to float32, and then extract the transcribed text.

#### 3. Create a Streaming ASR Demo with Transformers

Set `streaming=True` in the `Audio` component

Add a `state` to the interface to store the recorded audio of a user

You can also set `time_limit` and `stream_every` parameters in the interface. The `time_limit` caps the amount of time each user's stream can take. The default is 30 seconds so users won't be able to stream audio for more than 30 seconds. The `stream_every` parameter controls how frequently data is sent to your function. By default it is 0.5 seconds.

Take a look below.

Notice that we now have a state variable because we need to track all the audio history. `transcribe` gets called whenever there is a new small chunk of audio, but we also need to keep track of all the audio spoken so far in the state. As the interface runs, the `transcribe` function gets called, with a record of all the previously spoken audio in the `stream` and the new chunk of audio as `new_chunk`. We return the new full audio to be stored back in its current state, and we also return the transcription. Here, we naively append the audio together and call the `transcriber` object on the entire audio. You can imagine more efficient ways of handling this, such as re-processing only the last 5 seconds of audio whenever a new chunk of audio is received.

### Automatic voice detection

[Source · gradio-app/gradio](https://github.com/gradio-app/gradio/blob/main/guides/07_streaming/06_automatic-voice-detection.md)

#### Multimodal Gradio App Powered by Groq with Automatic Speech Detection

Tags: AUDIO, STREAMING, CHATBOTS, VOICE

#### Introduction

Modern voice applications should feel natural and responsive, moving beyond the traditional "click-to-record" pattern. By combining Groq's fast inference capabilities with automatic speech detection, we can create a more intuitive interaction model where users can simply start talking whenever they want to engage with the AI.

Credits: VAD and Gradio code inspired by WillHeld's Diva-audio-chat.

#### Background

Many voice apps currently work by the user clicking record, speaking, then stopping the recording. While this can be a powerful demo, the most natural mode of interaction with voice requires the app to dynamically detect when the user is speaking, so they can talk back and forth without having to continually click a record button.

Creating a natural interaction with voice and text requires a dynamic and low-latency response. Thus, we need both automatic voice detection and fast inference. With @ricky0123/vad-web powering speech detection and Groq powering the LLM, both of these requirements are met. Groq provides a lightning fast response, and Gradio allows for easy creation of impressively functional apps.

#### Key Components

Gradio: Provides the web interface and audio handling capabilities

Groq: Powers fast LLM inference for natural conversations

Whisper: Transcribes speech to text

#### Setting Up the Environment

First, let’s install and import our essential libraries and set up a client for using the Groq API. Here’s how to do it:

```
gradio
groq
numpy
soundfile
librosa
spaces
xxhash
datasets
```

Here, we’re pulling in key libraries to interact with the Groq API, build a sleek UI with Gradio, and handle audio data. We’re accessing the Groq API key securely with a key stored in an environment variable, which is a security best practice for avoiding leaking the API key.

#### State Management for Seamless Conversations

We need a way to keep track of our conversation history, so the chatbot remembers past interactions, and manage other states like whether recording is currently active. To do this, let’s create an `AppState` class:

```python
@dataclass
class AppState:
    conversation: list = field(default_factory=list)
    stopped: bool = False
    model_outs: Any = None
```

Our `AppState` class is a handy tool for managing conversation history and tracking whether recording is on or off. Each instance will have its own fresh list of conversations, making sure chat history is isolated to each session.

#### Transcribing Audio with Whisper on Groq

Next, we’ll create a function to transcribe the user’s audio input into text using Whisper, a powerful transcription model hosted on Groq. This transcription will also help us determine whether there’s meaningful speech in the input. Here’s how:

```python
def transcribe_audio(client, file_name):
    if file_name is None:
        return None

    try:
        with open(file_name, "rb") as audio_file:
            response = client.audio.transcriptions.with_raw_response.create(
                model="whisper-large-v3-turbo",
                file=("audio.wav", audio_file),
                response_format="verbose_json",
            )
            completion = process_whisper_response(response.parse())
            return completion
    except Exception as e:
        print(f"Error in transcription: {e}")
        return f"Error in transcription: {str(e)}"
```

This function opens the audio file and sends it to Groq’s Whisper model for transcription, requesting detailed JSON output. verbose_json is needed to get information to determine if speech was included in the audio. We also handle any potential errors so our app doesn’t fully crash if there’s an issue with the API request.

```python
def process_whisper_response(completion):
    """
    Process Whisper transcription response and return text or null based on no_speech_prob
    
    Args:
        completion: Whisper transcription response object
        
    Returns:
        str or None: Transcribed text if no_speech_prob <= 0.7, otherwise None
    """
    if completion.segments and len(completion.segments) > 0:
        no_speech_prob = completion.segments[0].get('no_speech_prob', 0)
        print("No speech prob:", no_speech_prob)

        if no_speech_prob > 0.7:
            return None
            
        return completion.text.strip()
    
    return None
```

We also need to interpret the audio data response. The process_whisper_response function takes the resulting completion from Whisper and checks if the audio was just background noise or had actual speaking that was transcribed. It uses a threshold of 0.7 to interpret the no_speech_prob, and will return None if there was no speech. Otherwise, it will return the text transcript of the conversational response from the human.

#### Adding Conversational Intelligence with LLM Integration

Our chatbot needs to provide intelligent, friendly responses that flow naturally. We’ll use a Groq-hosted Llama-3.2 for this:

```python
def generate_chat_completion(client, history):
    messages = []
    messages.append(
        {
            "role": "system",
            "content": "In conversation with the user, ask questions to estimate and provide (1) total calories, (2) protein, carbs, and fat in grams, (3) fiber and sugar content. Only ask *one question at a time*. Be conversational and natural.",
        }
    )

    for message in history:
        messages.append(message)

    try:
        completion = client.chat.completions.create(
            model="llama-3.2-11b-vision-preview",
            messages=messages,
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"Error in generating chat completion: {str(e)}"
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- gradio-app/gradio contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
