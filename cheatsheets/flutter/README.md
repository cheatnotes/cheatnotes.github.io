# Flutter Cheat Sheet

**Flutter · Dart · Material**

Build a Dart application with widgets, state, input controllers, navigation, async data and widget tests. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Flutter commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://docs.flutter.dev/reference/flutter-cli) · 33 commands

### Start a project

**Change** · Generate a standard Flutter application with the widget testing SDK. Enter lab before running project commands.

```bash
flutter create lab
```

### SDK and devices

**Check** · Record the Flutter and bundled Dart versions when reproducing build differences.

```bash
flutter --version
```

**Check** · Identify missing Android, Xcode or browser prerequisites. Only address toolchains required by the intended target.

```bash
flutter doctor -v
```

**Check** · Find the ID of an attached phone, simulator or supported browser.

```bash
flutter devices
```

**Check** · List locally configured emulator profiles before starting one.

```bash
flutter emulators
```

**Check** · Check enabled desktop and web targets without changing global settings.

```bash
flutter config --list
```

**Check** · Read the current SDK channel before adopting a feature limited to a preview build.

```bash
flutter channel
```

### Packages and analysis

**Change** · Resolve packages from pubspec.yaml and update generated package metadata.

```bash
flutter pub get
```

**Check** · Compare current, resolvable and published dependency versions before widening constraints.

```bash
flutter pub outdated
```

**Check** · Trace transitive dependencies when two plugins require different package versions.

```bash
flutter pub deps
```

**Change** · Add the HTTP client and update pubspec and the lockfile. Review minimum platform requirements.

```bash
flutter pub add http
```

**Change** · Install a mocking library only in the development dependency group.

```bash
flutter pub add --dev mocktail
```

**Change** · Report Dart errors, warnings and configured lint violations across the project.

```bash
flutter analyze
```

**Check** · Check formatting without rewriting files. A nonzero exit means the code needs formatting or parsing failed.

```bash
dart format --output=none --set-exit-if-changed lib test
```

**Change** · Preview automated fixes suggested by the analyzer before editing source.

```bash
dart fix --dry-run
```

### Run and test

**Change** · Launch a debug build on the selected target. Use hot reload to retain state during small UI changes.

```bash
flutter run
```

**Change** · Run the web app in Chrome when web support is enabled. Check browser-specific plugins and layout behavior.

```bash
flutter run -d chrome
```

**Change** · Measure performance on a supported physical device with less debug overhead.

```bash
flutter run --profile
```

**Change** · Execute the unit and widget suite. Remove outdated scaffold expectations only after reviewing what changed.

```bash
flutter test
```

**Change** · Write coverage data to coverage/lcov.info for a separate reporting tool.

```bash
flutter test --coverage
```

**Change** · Print each test name and result to simplify CI diagnosis.

```bash
flutter test --reporter expanded
```

**Change** · Run test files serially to investigate accidental dependencies on shared resources.

```bash
flutter test --concurrency=1
```

**Change** · Run tests whose description matches increments, including the supplied counter test.

```bash
flutter test --name increments
```

### Build artifacts

**Change** · Generate optimized browser files in build/web. Check direct navigation and static asset paths.

```bash
flutter build web --release
```

**Change** · Set a subdirectory base for hosted assets. Match the trailing slash to the actual deployment path.

```bash
flutter build web --base-href /lab/
```

**Change** · Create a debug Android package for local devices with the Android SDK installed.

```bash
flutter build apk --debug
```

**Change** · Produce architecture-specific packages to reduce transfer size. Verify release signing separately.

```bash
flutter build apk --release --split-per-abi
```

**Change** · Build an Android App Bundle for distribution. Review signing and version codes before submission.

```bash
flutter build appbundle --release
```

**Change** · Compile on macOS with Xcode without signing. A distributable build still requires a signing identity.

```bash
flutter build ios --no-codesign
```

**Change** · Create a desktop build on macOS after enabling the target and configuring native dependencies.

```bash
flutter build macos
```

### Run the three examples

**Change** · Verify a stateful tap. The button label changes from 0 to 1. See Working examples for file placement and prerequisites.

```bash
flutter test test/counter_test.dart
```

**Change** · Validate a text field. An empty field shows Required. Typing Ada clears the error after validation. See Working examples for file placement and prerequisites.

```bash
flutter test test/input_test.dart
```

**Change** · Test a notifier without a device. The listener receives only 1 and 2. See Working examples for file placement and prerequisites.

```bash
flutter test test/notifier_test.dart
```

## Working examples

Create a standard Flutter project, run flutter pub get and copy examples/test into its root. Keep flutter_test in dev_dependencies. Run the commands from the folder containing pubspec.yaml. No simulator is needed.

### 1. Verify a stateful tap

StatefulBuilder exposes a local state setter. The simulated tap schedules a rebuild and pump advances the widget tree before the assertion runs.

Save as test/counter_test.dart and run flutter test test/counter_test.dart.

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('increments once', (tester) async {
    var count = 0;
    await tester.pumpWidget(MaterialApp(home: Scaffold(
      body: StatefulBuilder(builder: (context, update) {
        return TextButton(
          onPressed: () => update(() { count++; }),
          child: Text('$count'),
        );
      }),
    )));
    await tester.tap(find.text('0'));
    await tester.pump();
    expect(find.text('1'), findsOneWidget);
  });
}
```

> **Expected result** · The button label changes from 0 to 1.

### 2. Validate a text field

Give the form a key so the test can invoke validation directly. A pump after validation makes the inline error visible before checking its text.

Save as test/input_test.dart and run flutter test test/input_test.dart.

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('checks a name', (tester) async {
    final key = GlobalKey<FormState>();
    await tester.pumpWidget(MaterialApp(home: Scaffold(
      body: Form(key: key, child: TextFormField(
        validator: (s) => (s ?? '').trim().isEmpty ? 'Required' : null,
      )),
    )));
    expect(key.currentState!.validate(), isFalse);
    await tester.pump();
    expect(find.text('Required'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField), 'Ada');
    expect(key.currentState!.validate(), isTrue);
    await tester.pump();
    expect(find.text('Required'), findsNothing);
  });
}
```

> **Expected result** · An empty field shows Required. Typing Ada clears the error after validation.

### 3. Test a notifier without a device

ValueNotifier suppresses assignments equal to the current value. Record emitted changes in a list to prove that duplicate assignments do not cause redundant notifications. Register disposal with the test runner.

Save as test/notifier_test.dart and run flutter test test/notifier_test.dart.

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('skips duplicate values', () {
    final count = ValueNotifier<int>(0);
    addTearDown(count.dispose);
    final changes = <int>[];
    count.addListener(() => changes.add(count.value));
    count.value = 1;
    count.value = 1;
    count.value = 2;
    expect(changes, [1, 2]);
  });
}
```

> **Expected result** · The listener receives only 1 and 2.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `StatelessWidget` | Render immutable inputs |
| `StatefulWidget` | Create a state object |
| `setState` | Schedule a rebuild |
| `TextEditingController` | Read or clear text |
| `ListView.builder` | Build visible rows on demand |
| `dispose` | Release owned resources |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. Replace the generated widget test before running the test suite.

```bash
flutter doctor
flutter create tasks
cd tasks
flutter run
```

### Starter file

Save the following in `lib/main.dart`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Start an emulator or choose a connected device before running. The controller belongs to the State object. Keep it across builds and release it when the widget leaves the tree.

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: TaskPage()));

class TaskPage extends StatefulWidget {
  const TaskPage({super.key});
  @override
  State<TaskPage> createState() => _TaskPageState();
}

class _TaskPageState extends State<TaskPage> {
  final input = TextEditingController();
  final rows = <({String title, bool done})>[];

  void add() {
    final title = input.text.trim();
    if (title.isEmpty) return;
    setState(() => rows.add((title: title, done: false)));
    input.clear();
  }
  @override
  void dispose() {
    input.dispose();
    super.dispose();
  }
  @override
  Widget build(BuildContext context) {
    final n = rows.where((r) => !r.done).length;
    return Scaffold(
      appBar: AppBar(title: Text('$n remaining')),
      body: Column(children: [
        TextField(controller: input,
          decoration: const InputDecoration(labelText: 'Task'),
          onSubmitted: (_) => add()),
        FilledButton(onPressed: add, child: const Text('Add')),
        Expanded(child: ListView.builder(
          itemCount: rows.length,
          itemBuilder: (context, i) {
            final row = rows[i];
            return CheckboxListTile(
              title: Text(row.title), value: row.done,
              onChanged: (v) => setState(() {
                rows[i] = (title: row.title, done: v ?? false);
              }),
            );
          },
        )),
      ]),
    );
  }
}
```

## Navigate and receive a result
Inside a state method, await the route result. The original widget may have been removed before the user returns.
```dart
final result = await Navigator.of(context).push<String>(
  MaterialPageRoute(builder: (context) => Scaffold(
    appBar: AppBar(title: const Text('Choose')),
    body: TextButton(
      onPressed: () => Navigator.pop(context, 'Plan'),
      child: const Text('Use Plan'),
    ),
  )),
);
if (!mounted || result == null) return;
input.text = result;
```

## Render a future
Create the future once in initState or in a field. Recreating it during every build can repeat a network request.
```dart
final labels = Future.value(<String>['Plan', 'Review']);
Widget buildLabels() => FutureBuilder<List<String>>(
  future: labels,
  builder: (context, snap) {
    if (snap.hasError) return const Text('Load failed');
    if (!snap.hasData) return const CircularProgressIndicator();
    return Text(snap.data!.join(', '));
  },
);
```

## Test the widget
Replace the generated test/widget_test.dart so it imports the new root widget. Pump after each state transition.
```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tasks/main.dart';
void main() {
  testWidgets('complete a task', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: TaskPage()));
    await tester.enterText(find.byType(TextField), 'Read');
    await tester.tap(find.text('Add'));
    await tester.pump();
    expect(find.text('1 remaining'), findsOneWidget);
    await tester.tap(find.text('Read'));
    await tester.pump();
    expect(find.text('0 remaining'), findsOneWidget);
  });
}
```

## Check and package
```bash
dart format lib test
flutter analyze
flutter test
flutter build apk --release
```

## Check the running application

The first render has an empty list. Test the controls in this order before adding persistence.

| Action | Expected result |
| --- | --- |
| Enter three spaces and try to submit | No new row |
| Enter Read and submit | 1 remaining |
| Mark Read complete | 0 remaining |
| Add another task named Read | A separate row with its own completion state |
| Restart the app | Local changes disappear |

### Follow one change

Tap Add once. The input is trimmed, a new incomplete record is created, and the field clears. Marking the row complete changes its flag. The count is derived from the remaining incomplete rows. If two rows change together, inspect how row identity is assigned.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| A vertical viewport has unbounded height | Wrap the list in Expanded inside the column. |
| The input resets on each rebuild | Move the controller out of build and into State. |

## Further reading

- [Flutter documentation](https://docs.flutter.dev/ui/interactivity)
- [Compare with Angular](../angular/)
- [Compare with React](../react/)


## Practice lab

### A list item inherits the wrong state

Use two rows with editable text and reverse their order. Attach a ValueKey derived from the record ID, then verify that the controller and focus still belong to the intended item. Dispose controllers when their owning state leaves the tree.

## Flutter reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Layout · Layout · Tutorial · Navigation

### Layout

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/layout/index.md)

#### Overview

Layouts in Flutter are built with widgets.

Widgets are classes used to build UIs.

Widgets are also used to build UI elements.

Compose simple widgets to build complex widgets.

The core of Flutter's layout mechanism is widgets. In Flutter, almost everything is a widget—even layout models are widgets. The images, icons, and text that you see in a Flutter app are all widgets. But things you don't see are also widgets, such as the rows, columns, and grids that arrange, constrain, and align the visible widgets. You create a layout by composing widgets to build more complex widgets.

#### Conceptual example

Most of this should look as you might expect, but you might be wondering about the containers (shown in pink). `Container` is a widget class that allows you to customize its child widget. Use a `Container` when you want to add padding, margins, borders, or background color, to name some of its capabilities.

Each `Text` widget is placed in a `Container` to add margins. The entire `Row` is also placed in a `Container` to add padding around the row.

The rest of the UI is controlled by properties. Set an `Icon`'s color using its `color` property. Use the `Text.style` property to set the font, its color, weight, and so on. Columns and rows have properties that allow you to specify how their children are aligned vertically or horizontally, and how much space the children should occupy.

Most of the screenshots in this tutorial are displayed with `debugPaintSizeEnabled` set to `true` so you can see the visual layout.

#### Lay out a widget

How do you lay out a single widget in Flutter? This section shows you how to create and display a simple widget. It also shows the entire code for a simple Hello World app.

In Flutter, it takes only a few steps to put text, an icon, or an image on the screen.

#### 1. Select a layout widget

Choose from a variety of layout widgets based on how you want to align or constrain a visible widget, as these characteristics are typically passed on to the contained widget.

For example, you could use the `Center` layout widget to center a visible widget horizontally and vertically:

```dart
Center(
  // Content to be centered here.
)
```

#### 2. Create a visible widget

Choose a visible widget for your app to contain visible elements, such as text, images, or icons.

For example, you could use the `Text` widget display some text:

```dart
Text('Hello World')
```

#### 3. Add the visible widget to the layout widget

A `child` property if they take a single child—for example, `Center` or `Container`

A `children` property if they take a list of widgets—for example, `Row`, `Column`, `ListView`, or `Stack`.

Add the `Text` widget to the `Center` widget:

```dart
const Center(
  child: Text('Hello World'),
),
```

#### 4. Add the layout widget to the page

A Flutter app is itself a widget, and most widgets have a `build()` method. Instantiating and returning a widget in the app's `build()` method displays the widget.

For a general app, you can add the `Container` widget to the app's `build()` method:

```dart
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(color: Colors.white),
      child: const Center(
        child: Text(
          'Hello World',
          textDirection: TextDirection.ltr,
          style: TextStyle(fontSize: 32, color: Colors.black87),
        ),
      ),
    );
  }
}
```

By default, a general app doesn't include an `AppBar`, title, or background color. If you want these features in a general app, you have to build them yourself. This app changes the background color to white and the text to dark grey to mimic a Material app.

For a `Material` app, you can use a `Scaffold` widget; it provides a default banner, background color, and has API for adding drawers, snack bars, and bottom sheets. Then you can add the `Center` widget directly to the `body` property for the home page.

```dart
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    const String appTitle = 'Flutter layout demo';
    return MaterialApp(
      title: appTitle,
      home: Scaffold(
        appBar: AppBar(title: const Text(appTitle)),
        body: const Center(
          child: Text('Hello World'),
        ),
      ),
    );
  }
}
```

The Material library implements widgets that follow Material Design principles. When designing your UI, you can exclusively use widgets from the standard widgets library, or you can use widgets from the Material library. You can mix widgets from both libraries, you can customize existing widgets, or you can build your own set of custom widgets.

To create a `Cupertino` app, use the `CupertinoApp` and `CupertinoPageScaffold` widgets.

### Layout · Tutorial

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/layout/tutorial.md)

#### Tutorial

How to lay out widgets next to each other.

How to add space between widgets.

How adding and nesting widgets results in a Flutter layout.

If you use the example code provided, you can build the following app.

Photo by Dino Reichmuth on Unsplash. Text by Switzerland Tourism.

To get a better overview of the layout mechanism, start with Flutter's approach to layout.

#### Diagram the layout

Consider how to position the components of your user interface. A layout consists of the total end result of these positionings. Consider planning your layout to speed up your coding. Using visual cues to know where something goes on screen can be a great help.

Use whichever method you prefer, like an interface design tool or a pencil and a sheet of paper. Figure out where you want to place elements on your screen before writing code. It's the programming version of the adage: "Measure twice, cut once."

Ask these questions to break the layout down to its basic elements.

Can you identify the rows and columns?

Does the layout include a grid?

Are there overlapping elements?

Does the UI need tabs?

What do you need to align, pad, or border?

Identify the larger elements. In this example, you arrange the image, title, buttons, and description into a column.

Row 1, the Title section, has three children: a column of text, a star icon, and a number. Its first child, the column, contains two lines of text. That first column might need more space.

Row 2, the Button section, has three children: each child contains a column which then contains an icon and text.

After diagramming the layout, consider how you would code it.

Would you write all the code in one class? Or, would you create one class for each part of the layout?

To follow Flutter best practices, create one class, or Widget, to contain each part of your layout. When Flutter needs to re-render part of a UI, it updates the smallest part that changes. This is why Flutter makes "everything a widget". If only the text changes in a `Text` widget, Flutter redraws only that text. Flutter changes the least amount of the UI possible in response to user input.

For this tutorial, write each element you have identified as its own widget.

#### Create the app base code

Set up your Flutter environment.

Create a new Flutter app.

Replace the contents of `lib/main.dart` with the following code. This app uses a parameter for the app title and the title shown on the app's `appBar`. This decision simplifies the code.

```dart
   import 'package:material_ui/material_ui.dart';
   
   void main() => runApp(const MyApp());
   
   class MyApp extends StatelessWidget {
     const MyApp({super.key});
   
     @override
     Widget build(BuildContext context) {
       const String appTitle = 'Flutter layout demo';
       return MaterialApp(
         title: appTitle,
         home: Scaffold(
           appBar: AppBar(title: const Text(appTitle)),
           body: const Center(
             child: Text('Hello World'),
           ),
         ),
       );
     }
   }
```

#### Add the TitleSection Widget

To use all remaining free space in the row, use the `Expanded` widget to stretch the `Column` widget. To place the column at the start of the row, set the `crossAxisAlignment` property to `CrossAxisAlignment.start`.

To add space between the rows of text, put those rows in a `Padding` widget.

The title row ends with a red star icon and the text `41`. The entire row falls inside a `Padding` widget and pads each edge by 32 pixels.

#### Change the app body to a scrolling view

In the `body` property, replace the `Center` widget with a `SingleChildScrollView` widget. Within the `SingleChildScrollView` widget, replace the `Text` widget with a `Column` widget.

```dart
- body: const Center(
-   child: Text('Hello World'),
+ body: const SingleChildScrollView(
+   child: Column(
+     children: [
```

These code updates change the app in the following ways.

A `SingleChildScrollView` widget can scroll. This allows elements that don't fit on the current screen to display.

A `Column` widget displays any elements within its `children` property in the order listed. The first element listed in the `children` list displays at the top of the list. Elements in the `children` list display in array order on the screen from top to bottom.

#### Update the app to display the title section

Add the `TitleSection` widget as the first element in the `children` list. This places it at the top of the screen. Pass the provided name and location to the `TitleSection` constructor.

```dart
+ children: [
+   TitleSection(
+     name: 'Oeschinen Lake Campground',
+     location: 'Kandersteg, Switzerland',
+   ),
+ ],
```

When pasting code into your app, indentation can become skewed. To fix this in your Flutter editor, use automatic reformatting support.

### Navigation

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/navigation/index.md)

Flutter lets users move between screens and open an app to a particular screen from a link.

A `Route` is an entry in the navigation stack. It can represent a screen or a dialog.

A `Page` describes the configuration of a route. The `Navigator` creates a route from each page in its list of pages.

A _deep link_ is a URL that takes the user to a specific screen or piece of content, such as an item in a shopping app. Refer to Deep linking for setup instructions.

For a complete example of opening a screen and going back, start with Navigate to a new screen and back.

Small apps without complex deep linking can use the `Navigator` directly. Apps with more complex navigation or deep linking needs should use the `Router` to handle links on Android and iOS and keep the app in sync with the browser address bar on the web.

#### Using the Navigator

The `Navigator` widget displays screens as a stack using the correct transition animations for the target platform. To navigate to a new screen, access the `Navigator` through the route's `BuildContext` and call imperative methods such as `push()` `or pop()`:

```dart
child: const Text('Open second screen'),
onPressed: () {
  Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (context) => const SecondScreen(),
    ),
  );
},
```

Because `Navigator` keeps a stack of `Route` objects (representing the history stack), The `push()` method also takes a `Route` object. The `MaterialPageRoute` object is a subclass of `Route` that specifies the transition animations for Material Design. For more examples of how to use the `Navigator`, follow the navigation recipes from the Flutter Cookbook or visit the Navigator API documentation.

#### Using named routes

We don't recommend using named routes for most applications. Instead, use go_router (or another routing package) or use `Navigator` with `MaterialPageRoute`.

Applications with simple navigation and deep linking requirements can use the `Navigator` for navigation and the `MaterialApp.routes` parameter for deep links:

```dart
child: const Text('Open second screen'),
onPressed: () {
  Navigator.pushNamed(context, '/second');
},
```

`/second` represents a _named route_ that was declared in the `MaterialApp.routes` list. For a complete example, follow the Navigate with named routes recipe from the Flutter Cookbook.

#### Limitations

Although named routes can handle deep links, the behavior is always the same and can't be customized. When a new deep link is received by the platform, Flutter pushes a new `Route` onto the Navigator regardless of where the user currently is.

Flutter also doesn't support the browser forward button for applications using named routes. For these reasons, we don't recommend using named routes in most applications. Instead, use a routing package like go_router or use `Navigator` with `MaterialPageRoute`.

#### Using the Router

Flutter applications with advanced navigation and routing requirements (such as a web app that uses direct links to each screen, or an app with multiple `Navigator` widgets) should use a routing package such as go_router that can parse the route path and configure the `Navigator` whenever the app receives a new deep link.

To use the Router, switch to the `router` constructor on `MaterialApp` or `CupertinoApp` and provide it with a `Router` configuration. Routing packages, such as go_router, typically provide route configuration and routes can be used as follows:

```dart
child: const Text('Open second screen'),
onPressed: () => context.go('/second'),
```

Because packages like go_router are _declarative_, they will always display the same screen(s) when a deep link is received.

If you prefer not to use a routing package and would like full control over navigation and routing in your app, override `RouteInformationParser` and `RouterDelegate`. When the state in your app changes, you can precisely control the stack of screens by providing a list of `Page` objects using the `Navigator.pages` parameter.

#### Using Router and Navigator together

The `Router` and `Navigator` are designed to work together. You can navigate using the `Router` API through a declarative routing package, such as `go_router`, or by calling imperative methods such as `push()` and `pop()` on the `Navigator`.

When you navigate using the `Router` or a declarative routing package, each route on the Navigator is _page-backed_, meaning it was created from a `Page` using the `pages` argument on the `Navigator` constructor. Conversely, any `Route` created by calling `Navigator.push` or `showDialog` will add a _pageless_ route to the Navigator. If you are using a routing package, Routes that are _page-backed_ are always deep-linkable, whereas _pageless_ routes are not.

## Constraints · Focus · Interactivity

### Constraints

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/layout/constraints.md)

If you are experiencing specific layout errors, you might check out Common Flutter errors.

When someone learning Flutter asks you why some widget with `width: 100` isn't 100 pixels wide, the default answer is to tell them to put that widget inside of a `Center`, right?

If you do, they'll come back again and again, asking why some `FittedBox` isn't working, why that `Column` is overflowing, or what `IntrinsicWidth` is supposed to be doing.

Constraints go down. Sizes go up. Parent sets position.

Flutter layout can't really be understood without knowing this rule, so Flutter developers should learn it early on.

A widget gets its own constraints from its parent. A _constraint_ is just a set of 4 doubles: a minimum and maximum width, and a minimum and maximum height.

Then the widget goes through its own list of children. One by one, the widget tells its children what their constraints are (which can be different for each child), and then asks each child what size it wants to be.

Then, the widget positions its children (horizontally in the `x` axis, and vertically in the `y` axis), one by one.

And, finally, the widget tells its parent about its own size (within the original constraints, of course).

Widget: "Hey parent, what are my constraints?"

Parent: "You must be from `0` to `300` pixels wide, and `0` to `85` tall."

Widget: "Hmmm, since I want to have `5` pixels of padding, then my children can have at most `290` pixels of width and `75` pixels of height."

Widget: "Hey first child, You must be from `0` to `290` pixels wide, and `0` to `75` tall."

First child: "OK, then I wish to be `290` pixels wide, and `20` pixels tall."

Widget: "Hmmm, since I want to put my second child below the first one, this leaves only `55` pixels of height for my second child."

Widget: "Hey second child, You must be from `0` to `290` wide, and `0` to `55` tall."

Second child: "OK, I wish to be `140` pixels wide, and `30` pixels tall."

Widget: "Very well. My first child has position `x: 5` and `y: 5`, and my second child has `x: 80` and `y: 25`."

Widget: "Hey parent, I've decided that my size is going to be `300` pixels wide, and `60` pixels tall."

#### Limitations

A widget can decide its own size only within the constraints given to it by its parent. This means a widget usually can't have any size it wants.

A widget can't know and doesn't decide its own position in the screen, since it's the widget's parent who decides the position of the widget.

Since the parent's size and position, in its turn, also depends on its own parent, it's impossible to precisely define the size and position of any widget without taking into consideration the tree as a whole.

If a child wants a different size from its parent and the parent doesn't have enough information to align it, then the child's size might be ignored. Be specific when defining alignment.

In Flutter, widgets are rendered by their underlying `RenderBox` objects. Many boxes in Flutter, especially those that just take a single child, pass their constraint on to their children.

Those that try to be as big as possible. For example, the boxes used by `Center` and `ListView`.

### Focus

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/interactivity/focus.md)

#### Overview

Flutter comes with a focus system that directs the keyboard input to a particular part of an application. In order to do this, users "focus" the input onto that part of an application by tapping or clicking the desired UI element. Once that happens, text entered with the keyboard flows to that part of the application until the focus moves to another part of the application. Focus can also be moved by pressing a particular keyboard shortcut, which is typically bound to Tab, so it is sometimes called "tab traversal".

#### Focus use cases

Receiving/handling key events

Implementing a custom component that needs to be focusable

Receiving notifications when the focus changes

Changing or defining the "tab order" of focus traversal in an application

Defining groups of controls that should be traversed together

Preventing some controls in an application from being focusable

#### Glossary

Below are terms, as Flutter uses them, for elements of the focus system. The various classes that implement some of these concepts are introduced below.

Focus tree - A tree of focus nodes that typically sparsely mirrors the widget tree, representing all the widgets that can receive focus.

Focus node - A single node in a focus tree. This node can receive the focus, and is said to "have focus" when it is part of the focus chain. It participates in handling key events only when it has focus.

Primary focus - The farthest focus node from the root of the focus tree that has focus. This is the focus node where key events start propagating to the primary focus node and its ancestors.

Focus chain - An ordered list of focus nodes that starts at the primary focus node and follows the branches of the focus tree to the root of the focus tree.

Focus scope - A special focus node whose job is to contain a group of other focus nodes, and allow only those nodes to receive focus. It contains information about which nodes were previously focused in its subtree.

Focus traversal - The process of moving from one focusable node to another in a predictable order. This is typically seen in applications when the user presses Tab to move to the next focusable control or field.

#### FocusNode and FocusScopeNode

The `FocusNode` and `FocusScopeNode` objects implement the mechanics of the focus system. They are long-lived objects (longer than widgets, similar to render objects) that hold the focus state and attributes so that they are persistent between builds of the widget tree. Together, they form the focus tree data structure.

They were originally intended to be developer-facing objects used to control some aspects of the focus system, but over time they have evolved to mostly implement details of the focus system. In order to prevent breaking existing applications, they still contain public interfaces for their attributes. But, in general, the thing for which they are most useful is to act as a relatively opaque handle, passed to a descendant widget in order to call `requestFocus()` on an ancestor widget, which requests that a descendant widget obtain focus. Setting of the other attributes is best managed by a `Focus` or `FocusScope` widget, unless you are not using them, or implementing your own version of them.

#### Best practices for creating FocusNode objects

Don't allocate a new `FocusNode` for each build. This can cause memory leaks, and occasionally causes a loss of focus when the widget rebuilds while the node has focus.

### Interactivity

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/interactivity/index.md)

How to respond to taps.

How to create a custom widget.

The difference between stateless and stateful widgets.

How do you modify your app to make it react to user input? In this tutorial, you'll add interactivity to an app that contains only non-interactive widgets. Specifically, you'll modify an icon to make it tappable by creating a custom stateful widget that manages two stateless widgets.

When the app first launches, the star is solid red, indicating that this lake has previously been favorited. The number next to the star indicates that 41 people have favorited this lake. After completing this tutorial, tapping the star removes its favorited status, replacing the solid star with an outline and decreasing the count. Tapping again favorites the lake, drawing a solid star and increasing the count.

To accomplish this, you'll create a single custom widget that includes both the star and the count, which are themselves widgets. Tapping the star changes state for both widgets, so the same widget should manage both.

You can get right to touching the code in Step 2: Subclass StatefulWidget. If you want to try different ways of managing state, skip to Managing state.

#### Stateful and stateless widgets

A widget is either stateful or stateless. If a widget can change—when a user interacts with it, for example—it's stateful.

A _stateless_ widget never changes. `Icon`, `IconButton`, and `Text` are examples of stateless widgets. Stateless widgets subclass `StatelessWidget`.

A _stateful_ widget is dynamic: for example, it can change its appearance in response to events triggered by user interactions or when it receives data. `Checkbox`, `Radio`, `Slider`, `InkWell`, `Form`, and `TextField` are examples of stateful widgets. Stateful widgets subclass `StatefulWidget`.

A widget's state is stored in a `State` object, separating the widget's state from its appearance. The state consists of values that can change, like a slider's current value or whether a checkbox is checked. When the widget's state changes, the state object calls `setState()`, telling the framework to redraw the widget.

#### Creating a stateful widget

A stateful widget is implemented by two classes: a subclass of `StatefulWidget` and a subclass of `State`.

The state class contains the widget's mutable state and the widget's `build()` method.

When the widget's state changes, the state object calls `setState()`, telling the framework to redraw the widget.

A subclass of `StatefulWidget` that defines the widget.

A subclass of `State` that contains the state for that widget and defines the widget's `build()` method.

This section shows you how to build a stateful widget, called `FavoriteWidget`, for the lakes app. After setting up, your first step is choosing how state is managed for `FavoriteWidget`.

If you've already built the app in the building layouts tutorial, skip to the next section.

Make sure you've set up your environment.

Replace the `lib/main.dart` file with `main.dart`.

Replace the `pubspec.yaml` file with `pubspec.yaml`.

Once you have a connected and enabled device, or you've launched the iOS simulator (part of the Flutter install) or the Android emulator (part of the Android Studio install), you are good to go!

A widget's state can be managed in several ways, but in our example the widget itself, `FavoriteWidget`, will manage its own state. In this example, toggling the star is an isolated action that doesn't affect the parent widget or the rest of the UI, so the widget can handle its state internally.

The `FavoriteWidget` class manages its own state, so it overrides `createState()` to create a `State` object. The framework calls `createState()` when it wants to build the widget. In this example, `createState()` returns an instance of `_FavoriteWidgetState`, which you'll implement in the next step.

```dart
class FavoriteWidget extends StatefulWidget {
  const FavoriteWidget({super.key});

  @override
  State<FavoriteWidget> createState() => _FavoriteWidgetState();
}
```

Members or classes that start with an underscore (`_`) are private.

The `_FavoriteWidgetState` class stores the mutable data that can change over the lifetime of the widget. When the app first launches, the UI displays a solid red star, indicating that the lake has "favorite" status, along with 41 likes. These values are stored in the `_isFavorited` and `_favoriteCount` fields:

## Validation · Scrolling · Deep linking

### Validation

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/cookbook/forms/validation.md)

Apps often require users to enter information into a text field. For example, you might require users to log in with an email address and password combination.

To make apps secure and easy to use, check whether the information the user has provided is valid. If the user has correctly filled out the form, process the information. If the user submits incorrect information, display a friendly error message letting them know what went wrong.

Create a `Form` with a `GlobalKey`.

Add a `TextFormField` with validation logic.

Create a button to validate and submit the form.

#### 1. Create a Form with a GlobalKey

Create a `Form`. The `Form` widget acts as a container for grouping and validating multiple form fields.

When creating the form, provide a `GlobalKey`. This assigns a unique identifier to your `Form`. It also allows you to validate the form later.

Create the form as a `StatefulWidget`. This allows you to create a unique `GlobalKey()` once. You can then store it as a variable and access it at different points.

If you made this a `StatelessWidget`, you'd need to store this key _somewhere_. As it is resource expensive, you wouldn't want to generate a new `GlobalKey` each time you run the `build` method.

Using a `GlobalKey` is the recommended way to access a form. However, if you have a more complex widget tree, you can use the `Form.of()` method to access the form within nested widgets.

#### 2. Add a TextFormField with validation logic

Although the `Form` is in place, it doesn't have a way for users to enter text. That's the job of a `TextFormField`. The `TextFormField` widget renders a Material Design text field and can display validation errors when they occur.

Validate the input by providing a `validator()` function to the `TextFormField`. If the user's input isn't valid, the `validator` function returns a `String` containing an error message. If there are no errors, the validator must return `null`.

For this example, create a `validator` that ensures the `TextFormField` isn't empty. If it is empty, return a friendly error message.

```dart
TextFormField(
  // The validator receives the text that the user has entered.
  validator: (value) {
    if (value == null || value.isEmpty) {
      return 'Please enter some text';
    }
    return null;
  },
),
```

To validate fields automatically as the user interacts with them or when a field loses focus, configure the `autovalidateMode` property on your `Form` or `TextFormField` using `AutovalidateMode` (such as `AutovalidateMode.onUserInteraction` or `AutovalidateMode.onUnfocus`).

#### 3. Create a button to validate and submit the form

Now that you have a form with a text field, provide a button that the user can tap to submit the information.

When the user attempts to submit the form, check if the form is valid. If it is, display a success message. If it isn't (the text field has no content) display the error message.

```dart
ElevatedButton(
  onPressed: () {
    // Validate returns true if the form is valid, or false otherwise.
    if (_formKey.currentState!.validate()) {
      // If the form is valid, display a snackbar. In the real world,
      // you'd often call a server or save the information in a database.
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Processing Data')),
      );
    }
  },
  child: const Text('Submit'),
),
```

To validate the form, use the `_formKey` created in step 1. You can use the `_formKey.currentState` accessor to access the `FormState`, which is automatically created by Flutter when building a `Form`.

The `FormState` class contains the `validate()` method. When the `validate()` method is called, it runs the `validator()` function for each text field in the form. If everything looks good, the `validate()` method returns `true`. If any text field contains errors, the `validate()` method rebuilds the form to display any error messages and returns `false`.

#### Interactive example

To learn how to retrieve these values, consult the Retrieve the value of a text field recipe.

### Scrolling

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/layout/scrolling/index.md)

Flutter has many built-in widgets that automatically scroll and also offers a variety of widgets that you can customize to create specific scrolling behavior.

#### Basic scrolling

Many Flutter widgets support scrolling out of the box and do most of the work for you. For example, `SingleChildScrollView` automatically scrolls its child when necessary. Other useful widgets include `ListView` and `GridView`. You can check out more of these widgets on the scrolling page of the Widget catalog.

#### Infinite scrolling

When you have a long list of items in your `ListView` or `GridView` (including an _infinite_ list), you can build the items on demand as they scroll into view. This provides a much more performant scrolling experience. For more information, check out `ListView.builder` or `GridView.builder`.

#### Specialized scrollable widgets

The following widgets provide more specific scrolling behavior.

Turn the scrollable area into a wheel with `ListWheelScrollView`!

Not yet, but coming. Two dimensional scrolling: TableView and TreeView. Video: ?v=UDZ0LPQq-n8

#### Fancy scrolling

Perhaps you want to implement _elastic_ scrolling, also called _scroll bouncing_. Or maybe you want to implement other dynamic scrolling effects, like parallax scrolling. Or perhaps you want a scrolling header with very specific behavior, such as shrinking or disappearing.

You can achieve all this and more using the Flutter `Sliver*` classes. A _sliver_ refers to a piece of the scrollable area. You can define and insert a sliver into a `CustomScrollView` to have finer-grained control over that area.

#### Nested scrolling widgets

How do you nest a scrolling widget inside another scrolling widget without hurting scrolling performance? Do you set the `ShrinkWrap` property to true, or do you use a sliver?

### Deep linking

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/navigation/deep-linking.md)

Deep links open your app and take users directly to a specific screen instead of the home screen. For example, a link in an email, website, or advertisement for a pair of sneakers can open a shopping app directly to that product page.

Verified HTTP and HTTPS deep links (Android App Links and iOS universal links) open your app directly instead of showing a mobile browser or app-chooser dialog. Verification is also required for accurate ad attribution and conversion measurement when you run app campaigns that link into your Flutter app.

#### How Flutter handles deep links

Flutter supports deep linking on Android, iOS, and the web. To handle incoming URLs, use a declarative routing package built on the `Router` widget, such as `go_router`. When the platform delivers a URL, `Router` parses the path and updates the navigation stack to display the matching screen.

You can also handle deep links with named routes (`routes` or `onGenerateRoute` on `MaterialApp`), but named routes aren't recommended for most applications. For details, check out Limitations on the Navigation and routing page.

On the web, no extra platform configuration is required. Route paths work the same way as mobile deep links. By default, Flutter web apps read the path from the URL fragment (for example, `/#/path/to/app/screen`), which you can change by configuring the URL strategy.

#### Set up and validate deep links

Set up Android App Links

Set up iOS universal links

Android: add ` inside the `.MainActivity` ` tag in `android/app/src/main/AndroidManifest.xml`.

For full migration details, refer to the deep links flag change guide.

#### Platform behavior

When you use `Router` (or `go_router`), your app can replace the current set of pages when a new deep link arrives while the app is already open.

#### Learn more

No more broken links: Deep linking success in Flutter: watch the Google I/O 2024 session on configuring and validating Flutter deep links.

Verify App Links: review Android's Digital Asset Links verification requirements.

Supporting universal links in your app: review Apple's associated domains and `apple-app-site-association` requirements.

## Slivers · URL strategies · Fetch data

### Slivers

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/layout/scrolling/slivers.md)

A sliver is a portion of a scrollable area that you can define to behave in a special way. You can use slivers to achieve custom scrolling effects, such as elastic scrolling.

For a free, instructor-led video workshop that uses DartPad, check out the following video about using slivers.

#### Resources

Slivers, Demystified : A Flutter blog post that explains how to implement custom scrolling using the sliver classes.

SliverAppBar : A one-minute Widget-of-the-week video that gives an overview of the `SliverAppBar` widget.

SliverList and SliverGrid : A one-minute Widget-of-the-week video that gives an overview of the `SliverList` and `SliverGrid` widgets.

Slivers explained - Making dynamic layouts : A 50-minute episode of The Boring Show where Ian Hickson, Flutter's Tech Lead, and Filip Hracek discuss the power of slivers.

### URL strategies

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/navigation/url-strategies.md)

Hash (default) : Paths are read and written to the hash fragment. For example, `flutterexample.dev/#/path/to/screen`.

Path : Paths are read and written without a hash. For example, `flutterexample.dev/path/to/screen`.

#### Configuring the URL strategy

To configure Flutter to use the path instead, use the usePathUrlStrategy function provided by the flutter_web_plugins library, which is part of the Flutter SDK.

You can't directly add `flutter_web_plugins` using `pub add`. Include it as a Flutter SDK dependency in your `pubspec.yaml` file:

```yaml
dependencies:
  flutter:
    sdk: flutter
  flutter_web_plugins:
    sdk: flutter
```

Then call the `usePathUrlStrategy` function before `runApp`:

```dart
import 'package:flutter_web_plugins/url_strategy.dart';

void main() {
  usePathUrlStrategy();
  runApp(ExampleApp());
}
```

#### Configuring your web server

PathUrlStrategy uses the History API, which requires additional configuration for web servers.

To configure your web server to support PathUrlStrategy, check your web server's documentation to rewrite requests to `index.html`. Check your web server's documentation for details on how to configure single-page apps.

If you are using Firebase Hosting, choose the "Configure as a single-page app" option when initializing your project.

The local dev server created by running `flutter run -d chrome` is configured to handle any path gracefully and fallback to your app's `index.html` file.

#### Hosting a Flutter app at a non-root location

Update the ` tag in `web/index.html` to the path where your app is hosted. For example, to host your Flutter app at `my_app.dev/flutter_app`, change this tag to `.

### Fetch data

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/cookbook/networking/fetch-data.md)

Fetching data from the internet is necessary for most apps. Luckily, Dart and Flutter provide tools, such as the `http` package, for this type of work.

You should avoid directly using `dart:io` or `dart:html` to make HTTP requests. Those libraries are platform-dependent and tied to a single implementation.

Make a network request using the `http` package.

Convert the response into a custom Dart object.

Fetch and display the data with Flutter.

#### 1. Add the http package

The `http` package provides the simplest way to fetch data from the internet.

To add the `http` package as a dependency, run `flutter pub add`:

```console
$ flutter pub add http
```

#### 2. Make a network request

This recipe covers how to fetch a sample album from the JSONPlaceholder using the `http.get()` method.

```dart
Future<http.Response> fetchAlbum() {
  return http.get(Uri.parse('https://jsonplaceholder.typicode.com/albums/1'));
}
```

The `http.get()` method returns a `Future` that contains a `Response`.

`Future` is a core Dart class for working with async operations. A Future object represents a potential value or error that will be available at some time in the future.

The `http.Response` class contains the data received from a successful http call.

#### 3. Convert the response into a custom Dart object

While it's easy to make a network request, working with a raw `Future` isn't very convenient. To make your life easier, convert the `http.Response` into a Dart object.

#### Create an Album class

First, create an `Album` class that contains the data from the network request. It includes a factory constructor that creates an `Album` from JSON.

Converting JSON using pattern matching is only one option.

```dart
class Album {
  final int userId;
  final int id;
  final String title;

  const Album({required this.userId, required this.id, required this.title});

  factory Album.fromJson(Map<String, dynamic> json) {
    return switch (json) {
      {'userId': int userId, 'id': int id, 'title': String title} => Album(
        userId: userId,
        id: id,
        title: title,
      ),
      _ => throw const FormatException('Failed to load album.'),
    };
  }
}
```

#### Convert the http.Response to an Album

Convert the response body into a JSON `Map` with the `dart:convert` package.

If the server does return an OK response with a status code of 200, then convert the JSON `Map` into an `Album` using the `fromJson()` factory method.

Hooray! Now you've got a function that fetches an album from the internet.

#### 4. Fetch the data

Call the `fetchAlbum()` method in either the `initState()` or `didChangeDependencies()` methods.

The `initState()` method is called exactly once and then never again. If you want to have the option of reloading the API in response to an `InheritedWidget` changing, put the call into the `didChangeDependencies()` method. See `State` for more details.

```dart
class _MyAppState extends State<MyApp> {
  late Future<Album> futureAlbum;

  @override
  void initState() {
    super.initState();
    futureAlbum = fetchAlbum();
  }
  // ···
}
```

This Future is used in the next step.

#### 5. Display the data

To display the data on screen, use the `FutureBuilder` widget. The `FutureBuilder` widget comes with Flutter and makes it easy to work with asynchronous data sources.

The `Future` you want to work with. In this case, the future returned from the `fetchAlbum()` function.

A `builder` function that tells Flutter what to render, depending on the state of the `Future`: loading, success, or error.

Note that `snapshot.hasData` only returns `true` when the snapshot contains a non-null data value.

Because `fetchAlbum` can only return non-null values, the function should throw an exception even in the case of a "404 Not Found" server response. Throwing an exception sets the `snapshot.hasError` to `true` which can be used to display an error message.

Otherwise, the spinner will be displayed.

```dart
FutureBuilder<Album>(
  future: futureAlbum,
  builder: (context, snapshot) {
    if (snapshot.hasData) {
      return Text(snapshot.data!.title);
    } else if (snapshot.hasError) {
      return Text('${snapshot.error}');
    }

    // By default, show a loading spinner.
    return const CircularProgressIndicator();
  },
)
```

Although it's convenient, it's not recommended to put an API call in a `build()` method.

Flutter calls the `build()` method every time it needs to change anything in the view, and this happens surprisingly often. The `fetchAlbum()` method, if placed inside `build()`, is repeatedly called on each rebuild causing the app to slow down.

Storing the `fetchAlbum()` result in a state variable ensures that the `Future` is executed only once and then cached for subsequent rebuilds.

#### Testing

Introduction to unit testing

Mock dependencies using Mockito

## Key value · Gestures · Architectural overview

### Key value

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/cookbook/persistence/key-value.md)

If you have a relatively small collection of key-values to save, you can use the `shared_preferences` plugin.

Normally, you would have to write native platform integrations for storing data on each platform. Fortunately, the `shared_preferences` plugin can be used to persist key-value data to disk on each platform Flutter supports. To compare `shared_preferences` with other local and cloud database options, check out Choose a database for your Flutter app.

#### 1. Add the dependency

Before starting, add the `shared_preferences` package as a dependency.

To add the `shared_preferences` package as a dependency, run `flutter pub add`:

```console
flutter pub add shared_preferences
```

#### 2. Save data

To persist data, use the setter methods provided by the `SharedPreferences` class. Setter methods are available for various primitive types, such as `setInt`, `setBool`, and `setString`.

Setter methods do two things: First, synchronously update the key-value pair in memory. Then, persist the data to disk.

```dart
// Load and obtain the shared preferences for this app.
final prefs = await SharedPreferences.getInstance();

// Save the counter value to persistent storage under the 'counter' key.
await prefs.setInt('counter', counter);
```

#### 3. Read data

To read data, use the appropriate getter method provided by the `SharedPreferences` class. For each setter there is a corresponding getter. For example, you can use the `getInt`, `getBool`, and `getString` methods.

```dart
final prefs = await SharedPreferences.getInstance();

// Try reading the counter value from persistent storage.
// If not present, null is returned, so default to 0.
final counter = prefs.getInt('counter') ?? 0;
```

Note that the getter methods throw an exception if the persisted value has a different type than the getter method expects.

#### 4. Remove data

To delete data, use the `remove()` method.

```dart
final prefs = await SharedPreferences.getInstance();

// Remove the counter key-value pair from persistent storage.
await prefs.remove('counter');
```

#### Supported types

Only primitive types can be used: `int`, `double`, `bool`, `String`, and `List`.

It's not designed to store large amounts of data.

There is no guarantee that data will be persisted across app restarts.

#### Testing support

It's a good idea to test code that persists data using `shared_preferences`. To enable this, the package provides an in-memory mock implementation of the preference store.

To set up your tests to use the mock implementation, call the `setMockInitialValues` static method in a `setUpAll()` method in your test files. Pass in a map of key-value pairs to use as the initial values.

```dart
SharedPreferences.setMockInitialValues(<String, Object>{'counter': 2});
```

### Gestures

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/interactivity/gestures/index.md)

This document explains how to listen for, and respond to, _gestures_ in Flutter. Examples of gestures include taps, drags, and scaling.

The gesture system in Flutter has two separate layers. The first layer has raw pointer events that describe the location and movement of pointers (for example, touches, mice, and styli) across the screen. The second layer has _gestures_ that describe semantic actions that consist of one or more pointer movements.

#### Pointers

`PointerDownEvent` : The pointer has contacted the screen at a particular location.

`PointerMoveEvent` : The pointer has moved from one location on the screen to another.

`PointerUpEvent` : The pointer has stopped contacting the screen.

`PointerCancelEvent` : Input from this pointer is no longer directed towards this app.

On pointer down, the framework does a _hit test_ on your app to determine which widget exists at the location where the pointer contacted the screen. The pointer down event (and subsequent events for that pointer) are then dispatched to the innermost widget found by the hit test. From there, the events bubble up the tree and are dispatched to all the widgets on the path from the innermost widget to the root of the tree. There is no mechanism for canceling or stopping pointer events from being dispatched further.

To listen to pointer events directly from the widgets layer, use a `Listener` widget. However, generally, consider using gestures (as discussed below) instead.

#### Gestures

`onTapDown` : A pointer that might cause a tap has contacted the screen at a particular location.

`onTapUp` : A pointer that triggers a tap has stopped contacting the screen at a particular location.

`onTap` : The pointer that previously triggered the `onTapDown` has also triggered `onTapUp` which ends up causing a tap.

`onTapCancel` : The pointer that previously triggered the `onTapDown` won't end up causing a tap.

`onDoubleTap` : The user has tapped the screen at the same location twice in quick succession.

`onLongPress` : A pointer has remained in contact with the screen at the same location for a long period of time.

`onVerticalDragStart` : A pointer has contacted the screen and might begin to move vertically.

`onVerticalDragUpdate` : A pointer that is in contact with the screen and moving vertically has moved in the vertical direction.

`onVerticalDragEnd` : A pointer that was previously in contact with the screen and moving vertically is no longer in contact with the screen and was moving at a specific velocity when it stopped contacting the screen.

`onHorizontalDragStart` : A pointer has contacted the screen and might begin to move horizontally.

`onHorizontalDragUpdate` : A pointer that is in contact with the screen and moving horizontally has moved in the horizontal direction.

`onHorizontalDragEnd` : A pointer that was previously in contact with the screen and moving horizontally is no longer in contact with the screen and was moving at a specific velocity when it stopped contacting the screen.

`onPanStart` : A pointer has contacted the screen and might begin to move horizontally or vertically. This callback crashes if `onHorizontalDragStart` or `onVerticalDragStart` is set.

`onPanUpdate` : A pointer that is in contact with the screen and is moving in the vertical or horizontal direction. This callback crashes if `onHorizontalDragUpdate` or `onVerticalDragUpdate` is set.

`onPanEnd` : A pointer that was previously in contact with screen is no longer in contact with the screen and is moving at a specific velocity when it stopped contacting the screen. This callback crashes if `onHorizontalDragEnd` or `onVerticalDragEnd` is set.

#### Adding gesture detection to widgets

To listen to gestures from the widgets layer, use a `GestureDetector`.

If you're using Material Components, many of those widgets already respond to taps or gestures. For example, `IconButton` and `TextButton` respond to presses (taps), and `ListView` responds to swipes to trigger scrolling. If you aren't using those widgets, but you want the "ink splash" effect on a tap, you can use `InkWell`.

### Architectural overview

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/resources/architectural-overview.md)

Flutter is a cross-platform UI toolkit that is designed to allow code reuse across operating systems such as iOS, Android, web, and desktop, while also allowing applications to interface directly with underlying platform services. The goal is to enable developers to deliver high-performance apps that feel natural on different platforms, embracing differences where they exist while sharing as much code as possible.

During development, Flutter apps run in a VM that offers stateful hot reload of changes without needing a full recompile. For release, Flutter apps are compiled directly to machine code, whether Intel x64 or ARM instructions, or to JavaScript if targeting the web. The framework is open source, with a permissive BSD license, and has a thriving ecosystem of third-party packages that supplement the core library functionality.

The layer model: The pieces from which Flutter is constructed.

Reactive user interfaces: A core concept for Flutter user interface development.

An introduction to widgets: The fundamental building blocks of Flutter user interfaces.

The rendering process: How Flutter turns UI code into pixels.

An overview of the platform embedders: The code that lets mobile and desktop OSes execute Flutter apps.

Integrating Flutter with other code: Information about different techniques available to Flutter apps.

Support for the web: Concluding remarks about the characteristics of Flutter in a browser environment.

#### Architectural layers

Flutter is designed as an extensible, layered system. It exists as a series of independent libraries that each depend on the underlying layer. No layer has privileged access to the layer below, and every part of the framework level is designed to be optional and replaceable.

To the underlying operating system, Flutter applications are packaged in the same way as any other native application. A platform-specific embedder provides an entrypoint; coordinates with the underlying operating system for access to services like rendering surfaces, accessibility, and input; and manages the message event loop. The embedder is written in a language that is appropriate for the platform: currently Java and C++ for Android, Swift and Objective-C/Objective-C++ for iOS and macOS, and C++ for Windows and Linux. Using the embedder, Flutter code can be integrated into an existing application as a module, or the code might be the entire content of the application. Flutter includes a number of embedders for common target platforms, but other embedders also exist.

At the core of Flutter is the Flutter engine, which is mostly written in C++ and supports the primitives necessary to support all Flutter applications. The engine is responsible for rasterizing composited scenes whenever a new frame needs to be painted. It provides the low-level implementation of Flutter's core API, including graphics text layout, file and network I/O, a Dart runtime, and compile toolchain.

If you have a question about which devices support Impeller, check out Impeller availability for detailed information.

The engine is exposed to the Flutter framework through `dart:ui`, which wraps the underlying C++ code in Dart classes. This library exposes the lowest-level primitives, such as classes for driving input, graphics, and text rendering subsystems.

Basic foundational classes, and building block services such as animation, painting, and gestures that offer commonly used abstractions over the underlying foundation.

The rendering layer provides an abstraction for dealing with layout. With this layer, you can build a tree of renderable objects. You can manipulate these objects dynamically, with the tree automatically updating the layout to reflect your changes.

## State mgmt · Simple · Options

### State mgmt

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/data-and-backend/state-mgmt/intro.md)

If you have written a mobile app using Flutter and wonder why your app's state is lost on a restart, check out Restore state on Android or Restore state on iOS.

_If you are already familiar with state management in reactive apps, you can skip this section, though you might want to review the list of different approaches._

Source of the above animation tracked internally as b/122314402

As you explore Flutter, there comes a time when you need to share application state between screens, across your app. There are many approaches you can take, and many questions to think about.

In the following pages, you will learn the basics of dealing with state in Flutter apps.

### Simple

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/data-and-backend/state-mgmt/simple.md)

Now that you know about declarative UI programming and the difference between ephemeral and app state, you are ready to learn about simple app state management.

That said, if you have a strong background in state management from other reactive frameworks, you can find packages and tutorials listed on the options page.

#### Our example

For illustration, consider the following simple app.

The app has two separate screens: a catalog, and a cart (represented by the `MyCatalog`, and `MyCart` widgets, respectively). It could be a shopping app, but you can imagine the same structure in a simple social networking app (replace catalog for "wall" and cart for "favorites").

The catalog screen includes a custom app bar (`MyAppBar`) and a scrolling view of many list items (`MyListItems`).

Here's the app visualized as a widget tree.

So we have at least 5 subclasses of `Widget`. Many of them need access to state that "belongs" elsewhere. For example, each `MyListItem` needs to be able to add itself to the cart. It might also want to see whether the currently displayed item is already in the cart.

This takes us to our first question: where should we put the current state of the cart?

#### Lifting state up

In Flutter, it makes sense to keep the state above the widgets that use it.

Why? In declarative frameworks like Flutter, if you want to change the UI, you have to rebuild it. There is no easy way to have `MyCart.updateWith(somethingNew)`. In other words, it's hard to imperatively change a widget from outside, by calling a method on it. And even if you could make this work, you would be fighting the framework instead of letting it help you.

```dart
// BAD: DO NOT DO THIS
void myTapHandler() {
  var cartWidget = somehowGetMyCartWidget();
  cartWidget.updateWith(item);
}
```

You would need to take into consideration the current state of the UI and apply the new data to it. It's hard to avoid bugs this way.

In Flutter, you construct a new widget every time its contents change. Instead of `MyCart.updateWith(somethingNew)` (a method call) you use `MyCart(contents)` (a constructor). Because you can only construct new widgets in the build methods of their parents, if you want to change `contents`, it needs to live in `MyCart`'s parent or above.

```dart
// GOOD
void myTapHandler(BuildContext context) {
  var cartModel = somehowGetMyCartModel(context);
  cartModel.add(item);
}
```

Now `MyCart` has only one code path for building any version of the UI.

```dart
// GOOD
Widget build(BuildContext context) {
  var cartModel = somehowGetMyCartModel(context);
  return SomeWidget(
    // Just construct the UI once, using the current state of the cart.
    // ···
  );
}
```

In our example, `contents` needs to live in `MyApp`. Whenever it changes, it rebuilds `MyCart` from above (more on that later). Because of this, `MyCart` doesn't need to worry about lifecycle—it just declares what to show for any given `contents`. When that changes, the old `MyCart` widget disappears and is completely replaced by the new one.

This is what we mean when we say that widgets are immutable. They don't change—they get replaced.

Now that we know where to put the state of the cart, let's see how to access it.

#### Accessing the state

When a user clicks on one of the items in the catalog, it's added to the cart. But since the cart lives above `MyListItem`, how do we do that?

A simple option is to provide a callback that `MyListItem` can call when it is clicked. Dart's functions are first class objects, so you can pass them around any way you want. So, inside `MyCatalog` you can define the following:

```dart
@override
Widget build(BuildContext context) {
  return SomeWidget(
    // Construct the widget, passing it a reference to the method above.
    MyListItem(myTapCallback),
  );
}

void myTapCallback(Item item) {
  print('user tapped on $item');
}
```

This works okay, but for an app state that you need to modify from many different places, you'd have to pass around a lot of callbacks—which gets old pretty quickly.

Fortunately, Flutter has mechanisms for widgets to provide data and services to their descendants (in other words, not just their children, but any widgets below them). As you would expect from Flutter, where _Everything is a Widget™_, these mechanisms are just special kinds of widgets—`InheritedWidget`, `InheritedNotifier`, `InheritedModel`, and more. We won't be covering those here, because they are a bit low-level for what we're trying to do.

### Options

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/data-and-backend/state-mgmt/options.md)

State management is a complex topic. If you feel that some of your questions haven't been answered, or that the approach described on these pages is not viable for your use cases, you are probably right.

#### General overview

Things to review before selecting an approach.

Pragmatic State Management in Flutter, a video from Google I/O 2019

Flutter Architecture Samples, by Brian Egan

#### setState

The low-level approach to use for widget-specific, ephemeral state.

Adding interactivity to your Flutter app, a Flutter tutorial

Basic state management in Google Flutter, by Agung Surya

#### ValueNotifier and InheritedNotifier

An approach using only Flutter provided APIs to update state and notify the UI of changes.

State Management using ValueNotifier and InheritedNotifier, by Tadas Petra

#### InheritedWidget and InheritedModel

The low-level approach used to communicate between ancestors and children in the widget tree. This is what `package:provider` and many other approaches use under the hood.

Managing Flutter Application State With InheritedWidgets, by Hans Muller

Inheriting Widgets, by Mehmet Fidanboylu

Widget - State - Context - InheritedWidget, by Didier Bolelens

#### Community-provided packages

Depending on the complexity of your app and preferences of your team, you might find adopting a state management package useful. State management packages often help reduce boilerplate code, provide specialized debugging tools, and can help enable a clearer and consistent application architecture.

The Flutter community offers a wide variety of state management packages. The best choice for your app often depends on the app's complexity, your team's preferences, and the specific problems you need to solve.

To begin exploring the available options, check out the `#state-management` topic on the pub.dev site and refine the search to find packages that match your needs.

Explore the variety of state-management packages built by and for the Flutter community.

If you've developed a state management package that you think would be useful to the Flutter community, consider adding the `state-management` topic and publishing the package to pub.dev.

## Widget · Introduction · Actions and shortcuts · Drag outside

### Widget · Introduction

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/cookbook/testing/widget/introduction.md)

#### Introduction

In the introduction to unit testing recipe, you learned how to test Dart classes using the `test` package. To test widget classes, you need a few additional tools provided by the `flutter_test` package, which ships with the Flutter SDK.

The `WidgetTester` allows building and interacting with widgets in a test environment.

The `testWidgets()` function automatically creates a new `WidgetTester` for each test case, and is used in place of the normal `test()` function.

The `Finder` classes allow searching for widgets in the test environment.

Widget-specific `Matcher` constants help verify whether a `Finder` locates a widget or multiple widgets in the test environment.

Create a widget to test.

Build the widget using the `WidgetTester`.

Search for the widget using a `Finder`.

Verify the widget using a `Matcher`.

#### 1. Add the flutter_test dependency

Before writing tests, include the `flutter_test` dependency in the `dev_dependencies` section of the `pubspec.yaml` file. If creating a new Flutter project with the command line tools or a code editor, this dependency should already be in place.

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
```

#### 2. Create a widget to test

Next, create a widget for testing. For this recipe, create a widget that displays a `title` and `message`.

```dart
class MyWidget extends StatelessWidget {
  const MyWidget({super.key, required this.title, required this.message});

  final String title;
  final String message;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flutter Demo',
      home: Scaffold(
        appBar: AppBar(title: Text(title)),
        body: Center(child: Text(message)),
      ),
    );
  }
}
```

#### 3. Create a testWidgets test

With a widget to test, begin by writing your first test. Use the `testWidgets()` function provided by the `flutter_test` package to define a test. The `testWidgets` function allows you to define a widget test and creates a `WidgetTester` to work with.

This test verifies that `MyWidget` displays a given title and message. It is titled accordingly, and it will be populated in the next section.

```dart
void main() {
  // Define a test. The TestWidgets function also provides a WidgetTester
  // to work with. The WidgetTester allows you to build and interact
  // with widgets in the test environment.
  testWidgets('MyWidget has a title and message', (tester) async {
    // Test code goes here.
  });
}
```

#### 4. Build the widget using the WidgetTester

Next, build `MyWidget` inside the test environment by using the `pumpWidget()` method provided by `WidgetTester`. The `pumpWidget` method builds and renders the provided widget.

Create a `MyWidget` instance that displays "T" as the title and "M" as the message.

```dart
void main() {
  testWidgets('MyWidget has a title and message', (tester) async {
    // Create the widget by telling the tester to build it.
    await tester.pumpWidget(const MyWidget(title: 'T', message: 'M'));
  });
}
```

#### Notes about the pump() methods

After the initial call to `pumpWidget()`, the `WidgetTester` provides additional ways to rebuild the same widget. This is useful if you're working with a `StatefulWidget` or animations.

For example, tapping a button calls `setState()`, but Flutter won't automatically rebuild your widget in the test environment. Use one of the following methods to ask Flutter to rebuild the widget.

`tester.pump(Duration duration)` : Schedules a frame and triggers a rebuild of the widget. If a `Duration` is specified, it advances the clock by that amount and schedules a frame. It does not schedule multiple frames even if the duration is longer than a single frame.

To kick off the animation, you need to call `pump()` once (with no duration specified) to start the ticker. Without it, the animation does not start.

`tester.pumpAndSettle()` : Repeatedly calls `pump()` with the given duration until there are no longer any frames scheduled. This, essentially, waits for all animations to complete.

These methods provide fine-grained control over the build lifecycle, which is particularly useful while testing.

#### 5. Search for our widget using a Finder

With a widget in the test environment, search through the widget tree for the `title` and `message` Text widgets using a `Finder`. This allows verification that the widgets are being displayed correctly.

For this purpose, use the top-level `find()` method provided by the `flutter_test` package to create the `Finders`. Since you know you're looking for `Text` widgets, use the `find.text()` method.

```dart
void main() {
  testWidgets('MyWidget has a title and message', (tester) async {
    await tester.pumpWidget(const MyWidget(title: 'T', message: 'M'));

    // Create the Finders.
    final titleFinder = find.text('T');
    final messageFinder = find.text('M');
  });
}
```

#### 6. Verify the widget using a Matcher

Finally, verify the title and message `Text` widgets appear on screen using the `Matcher` constants provided by `flutter_test`. `Matcher` classes are a core part of the `test` package, and provide a common way to verify a given value meets expectations.

Ensure that the widgets appear on screen exactly one time. For this purpose, use the `findsOneWidget` `Matcher`.

```dart
void main() {
  testWidgets('MyWidget has a title and message', (tester) async {
    await tester.pumpWidget(const MyWidget(title: 'T', message: 'M'));
    final titleFinder = find.text('T');
    final messageFinder = find.text('M');

    // Use the `findsOneWidget` matcher provided by flutter_test to verify
    // that the Text widgets appear exactly once in the widget tree.
    expect(titleFinder, findsOneWidget);
    expect(messageFinder, findsOneWidget);
  });
}
```

#### Additional Matchers

In addition to `findsOneWidget`, `flutter_test` provides additional matchers for common cases.

`findsNothing` : Verifies that no widgets are found.

`findsWidgets` : Verifies that one or more widgets are found.

`findsNWidgets` : Verifies that a specific number of widgets are found.

`matchesGoldenFile` : Verifies that a widget's rendering matches a particular bitmap image ("golden file" testing).

### Actions and shortcuts

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/interactivity/actions-and-shortcuts.md)

#### Overview

For a GUI application to do anything, it has to have actions: users want to tell the application to _do_ something. Actions are often simple functions that directly perform the action (such as set a value or save a file). In a larger application, however, things are more complex: the code for invoking the action, and the code for the action itself might need to be in different places. Shortcuts (key bindings) might need definition at a level that knows nothing about the actions they invoke.

That's where Flutter's actions and shortcuts system comes in. It allows developers to define actions that fulfill intents bound to them. In this context, an intent is a generic action that the user wishes to perform, and an `Intent` class instance represents these user intents in Flutter. An `Intent` can be general purpose, fulfilled by different actions in different contexts. An `Action` can be a simple callback (as in the case of the `CallbackAction`) or something more complex that integrates with entire undo/redo architectures (for example) or other logic.

`Shortcuts` are key bindings that activate by pressing a key or combination of keys. The key combinations reside in a table with their bound intent. When the `Shortcuts` widget invokes them, it sends their matching intent to the actions subsystem for fulfillment.

To illustrate the concepts in actions and shortcuts, this article creates a simple app that allows a user to select and copy text in a text field using both buttons and shortcuts.

You might wonder: why not just map a key combination directly to an action? Why have intents at all? This is because it is useful to have a separation of concerns between where the key mapping definitions are (often at a high level), and where the action definitions are (often at a low level), and because it is important to be able to have a single key combination map to an intended operation in an app, and have it adapt automatically to whichever action fulfills that intended operation for the focused context.

For instance, Flutter has an `ActivateIntent` widget that maps each type of control to its corresponding version of an `ActivateAction` (and that executes the code that activates the control). This code often needs fairly private access to do its work. If the extra layer of indirection that `Intent`s provide didn't exist, it would be necessary to elevate the definition of the actions to where the defining instance of the `Shortcuts` widget could see them, causing the shortcuts to have more knowledge than necessary about which action to invoke, and to have access to or provide state that it wouldn't necessarily have or need otherwise. This allows your code to separate the two concerns to be more independent.

Intents configure an action so that the same action can serve multiple uses. An example of this is `DirectionalFocusIntent`, which takes a direction to move the focus in, allowing the `DirectionalFocusAction` to know which direction to move the focus. Just be careful: don't pass state in the `Intent` that applies to all invocations of an `Action`: that kind of state should be passed to the constructor of the `Action` itself, to keep the `Intent` from needing to know too much.

You also might wonder: why not just use a callback instead of an `Action` object? The main reason is that it's useful for actions to decide whether they are enabled by implementing `isEnabled`. Also, it is often helpful if the key bindings, and the implementation of those bindings, are in different places.

### Drag outside

[Source · flutter/website](https://github.com/flutter/website/blob/main/sites/docs/src/content/ui/interactivity/gestures/drag-outside.md)

You might want to implement drag and drop somewhere in your app.

You have a couple potential approaches that you can take. One directly uses Flutter widgets and the other uses a package (super_drag_and_drop), available on pub.dev.

#### Create draggable widgets within your app

If you want to implement drag and drop within your application, you can use the `Draggable` widget. For insight into this approach, see the Drag a UI element within an app recipe.

An advantage of using `Draggable` and `DragTarget` is that you can supply Dart code to decide whether to accept a drop.

#### Implement drag and drop between apps

If you want to implement drag and drop within your application and _also_ between your application and another (possibly non-Flutter) app, check out the super_drag_and_drop package.

To avoid implementing two styles of drag and drop, one for drags outside of the app and another for dragging inside the app, you can supply local data to the package to perform drags within your app.

Another difference between this approach and using `Draggable` directly, is that you must tell the package up front what data your app accepts because the platform APIs need a synchronous response, which doesn't allow an asynchronous response from the framework.

An advantage of using this approach is that it works across desktop, mobile, _and_ web.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- flutter/website contributors — CC BY 3.0 and BSD for code

[Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/) applies to the indicated text.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
