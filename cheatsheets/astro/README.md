# Astro Cheat Sheet

**Astro · Static output**

Build static pages with component props, slots, content routes, browser scripts and islands. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Astro commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://docs.astro.build/en/reference/cli-reference/) · 32 commands

### Start a project

**Change** · Create a project and choose a minimal template. Enter lab before continuing.

```bash
npm create astro@latest lab
```

### Runtime and packages

**Check** · Use Node 22.14+ or 24 for these samples. Compare this version with the engines field before installing project tools.

```bash
node --version
```

**Check** · Record the package manager version alongside the lockfile when reproducing dependency resolution errors.

```bash
npm --version
```

**Check** · Read the available package scripts before assuming the project defines dev, test or build.

```bash
npm pkg get scripts
```

**Check** · Check the runtime range declared by the application. An empty result means the project has not specified one.

```bash
npm pkg get engines
```

**Check** · Inspect the packages installed directly in this workspace. Look for invalid peer versions or missing dependencies after switching branches.

```bash
npm ls --depth=0
```

**Change** · Restore the exact dependency tree in a trusted project with package-lock.json. This replaces node_modules and can run package lifecycle scripts.

```bash
npm ci
```

**Check** · Compare installed and wanted versions. A nonzero exit may simply indicate available upgrades.

```bash
npm outdated
```

**Check** · Trace which dependency introduced astro before changing an indirect version. Run from the application root after installation.

```bash
npm explain astro
```

**Check** · Query the registry for the latest tagged release of astro. Compare with the local version before following release-specific advice.

```bash
npm view astro version
```

**Check** · Show every resolved copy of astro. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls astro
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Astro pages

**Check** · Capture the rendering mode, integrations and installed Astro release.

```bash
npx astro info
```

**Change** · Start live page rendering and review compiler messages for invalid frontmatter.

```bash
npx astro dev
```

**Change** · Move preview traffic away from a busy default port.

```bash
npx astro dev --port 4322
```

**Change** · Refresh generated types for content collections and framework modules after schema changes.

```bash
npx astro sync
```

**Change** · Run diagnostics for Astro files. Install @astrojs/check and TypeScript if the CLI requests them.

```bash
npx astro check
```

**Change** · Generate production pages and review the URL list for missing dynamic paths.

```bash
npx astro build
```

**Change** · Show additional processing details to isolate failed integrations or image transformations.

```bash
npx astro build --verbose
```

**Change** · Open the built output locally to verify final assets and links.

```bash
npx astro preview
```

**Change** · Serve the built site on a predictable alternate port for a browser check.

```bash
npx astro preview --port 4400
```

**Change** · Install React integration and update configuration. Review changes before committing the project.

```bash
npx astro add react
```

**Change** · Configure sitemap generation. Set the production site URL in Astro configuration before building.

```bash
npx astro add sitemap
```

**Check** · Inspect telemetry status before adjusting workstation preferences.

```bash
npx astro telemetry
```

**Check** · Check the compiler version that parses .astro files and frontmatter.

```bash
npm ls @astrojs/compiler
```

**Check** · Verify the editor and CI can resolve the local diagnostics package.

```bash
npm ls @astrojs/check
```

**Change** · Trace page compilation during development when the browser displays only a generic failure.

```bash
npx astro dev --verbose
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install @astrojs/compiler@2
```

**Change** · Locate component frontmatter. The first node includes the title declaration. See Working examples for file placement and prerequisites.

```bash
node frontmatter.mjs
```

**Change** · Inspect extracted styles. The compiler reports one stylesheet containing teal. See Working examples for file placement and prerequisites.

```bash
node style.mjs
```

**Change** · Audit top-level headings. The first fragment passes. The second contains two primary headings. See Working examples for file placement and prerequisites.

```bash
node headings.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install @astrojs/compiler@2
```

### 1. Locate component frontmatter

Parse an Astro component into syntax nodes. Reading only the frontmatter separates server-side setup from the rendered template without brittle regular expressions.

Save as frontmatter.mjs and run node frontmatter.mjs.

```javascript
import { parse } from '@astrojs/compiler'
const source = `---
const title = "Guide"
---
<h1>{title}</h1>`
const { ast } = await parse(source)
console.log(ast.children.find(node => node.type === 'frontmatter').value)
```

> **Expected result** · The first node includes the title declaration.

### 2. Inspect extracted styles

Astro can extract scoped styles during compilation. Inspect the CSS collection to see which rules the build must ship alongside the component.

Save as style.mjs and run node style.mjs.

```javascript
import { transform } from '@astrojs/compiler'
const result = await transform(
  '<p>Hello</p><style>p { color: teal }</style>',
  { filename: 'Greeting.astro' }
)
console.log(result.css.length, result.css[0].includes('teal'))
```

> **Expected result** · The compiler reports one stylesheet containing teal.

### 3. Audit top-level headings

Walk the parsed document and inspect direct element children. This quick check intentionally ignores nested headings and imported components, which require rendered-page testing.

Save as headings.mjs and run node headings.mjs.

```javascript
import { parse } from '@astrojs/compiler'
for (const page of ['<h1>A</h1>', '<h1>A</h1><h1>B</h1>']) {
  const { ast } = await parse(page)
  const count = ast.children.filter(n =>
    n.type === 'element' && n.name === 'h1').length
  console.log(count === 1 ? 'pass' : count)
}
```

> **Expected result** · The first fragment passes. The second contains two primary headings.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `Frontmatter` | Server or build-time logic |
| `Astro.props` | Component input |
| `slot` | Insert child markup |
| `getStaticPaths` | Enumerate dynamic pages |
| `client:visible` | Hydrate an island on visibility |
| `script` | Run browser behavior |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. Select the minimal template.

```bash
npm create astro@latest tasks
cd tasks
npm install
npm run dev
```

### Starter file

Save the following in `src/pages/index.astro`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Choose an empty project. The frontmatter produces initial HTML. The script runs in the browser and adds rows without a UI framework. Use textContent so the title is always displayed as plain text.

```html
---
const heading = 'Tasks'
---
<html lang="en">
  <head><title>{heading}</title></head>
  <body>
    <h1>{heading}</h1>
    <form id="new-task"><label>Task <input name="title" /></label><button>Add</button></form>
    <p id="count">0 remaining</p><ul id="tasks"></ul>
    <script>
      const form = document.querySelector<HTMLFormElement>('#new-task')!
      const list = document.querySelector('#tasks')!
      function refresh() {
        const n = list.querySelectorAll('input:not(:checked)').length
        document.querySelector('#count')!.textContent = n + ' remaining'
      }
      list.addEventListener('change', refresh)
      form.addEventListener('submit', event => {
        event.preventDefault()
        const title = String(new FormData(form).get('title') ?? '').trim()
        if (!title) return
        const li = document.createElement('li')
        const label = document.createElement('label')
        const check = document.createElement('input')
        check.type = 'checkbox'
        label.append(check, title)
        li.append(label)
        list.append(li)
        form.reset()
        refresh()
      })
    </script>
  </body>
</html>
```

## Create a reusable card
Save src/components/Card.astro. Only the component markup is sent to the browser.
```html
---
interface Props { title: string }
const { title } = Astro.props
---
<article><h2>{title}</h2><slot /></article>
<style>article { padding: 1rem; border: 1px solid #ccc }</style>
```

## Generate dynamic pages
Place this in src/pages/tasks/[id].astro. Return string parameters and carry additional fields through props.
```html
---
import Card from '../../components/Card.astro'
export function getStaticPaths() {
  return ['Plan', 'Review'].map((title, i) => ({
    params: {id: String(i + 1)}, props: {title}
  }))
}
const { title } = Astro.props
---
<Card title={title}><a href="/">All tasks</a></Card>
```

## Publish a static JSON endpoint
Create src/pages/tasks.json.ts. A static build freezes this response until the next build.
```ts
export function GET() {
  return new Response(JSON.stringify([{id: 1, title: 'Plan'}]), {
    headers: {'Content-Type': 'application/json'}
  })
}
```

## Add a framework island
Install the React integration and supply your own TaskEditor.jsx component. Use client:load instead if the first interaction must be available immediately.
```bash
npx astro add react
```
```html
---
import TaskEditor from '../components/TaskEditor.jsx'
---
<TaskEditor client:visible />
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

Select Add once. The input is trimmed, a new incomplete record is created, and the field clears. Marking the row complete changes its flag. The count is derived from the remaining incomplete rows. If two rows change together, inspect how row identity is assigned.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| An event handler in frontmatter does nothing | Move DOM interaction into a script or hydrated component. |
| A static detail URL returns 404 | Ensure its parameter is returned from getStaticPaths and rebuild. |

## Further reading

- [Astro documentation](https://docs.astro.build/en/basics/astro-components/)
- [Compare with SvelteKit](../sveltekit/)
- [Compare with Next.js](../nextjs/)


## Practice lab

### An island does too much work

Render a static article with one interactive bookmark. Inspect the delivered HTML and browser requests before hydration. Move the client directive to the smallest component that owns state and compare the script transfer and time until the first click works.

## Astro reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Images

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/images.mdx)

Astro provides several ways for you to use images on your site, whether they are stored locally inside your project, linked to from an external URL, or managed in a CMS or CDN.

You can always choose to use images and SVG files using native HTML elements in .astro or Markdown files, or the standard way for your file type (e.g.  in MDX and JSX). However, Astro does not perform any processing or optimization of these images.

There is also no native video support in Astro, and we recommend choosing a hosted video service to handle the demands of optimizing and streaming video content.

### src/ vs public/

We recommend that local images are kept in `src/` when possible so that Astro can transform, optimize, and bundle them. Files in the `public/` directory are always served or copied into the build folder as-is, with no processing.

Store your images in the `public/` folder if you want to avoid any processing. These images are available to your project files as URL paths on your domain and allow you to have a direct public link to them. For example, your site favicon will commonly be placed in the root of this folder where browsers can identify it.

### Remote images

You can also choose to store your images remotely, in a content management system (CMS) or digital asset management (DAM) platform. Astro can fetch your data remotely using APIs or display images from their full URL path.

For extra protection when dealing with external sources, Astro's image components and helper function will only process (e.g. optimize, transform) images from authorized image sources specified in your configuration. Remote images from other sources will be displayed with no processing.

### Images in.astro files

Astro's templating language allows you to render optimized images with the Astro ` component and generate multiple sizes and formats with the Astro ` component. Both components also accept responsive image properties for resizing based on container size and responding to device screen size and resolution.

Additionally, you can import and use SVG files as Astro components in `.astro` components.

All native HTML tags, including ` and `, are also available in `.astro` components. Images rendered with HTML tags will not be processed (e.g. optimized, transformed) and will be copied into your build folder as-is.

A local image from your project `src/` folder uses an import from the file's relative path.

Remote and `public/` images use a URL path.

### Images in Markdown files

Use standard Markdown `!alt` syntax in your `.md` files. Your local images stored in `src/` and remote images will be processed and optimized. When you configure responsive images globally, these images will also be responsive.

Images stored in the `public/` folder are never optimized.

```md
# My Markdown Page

<!-- Local image stored in src/assets/ -->
<!-- Use a relative file path or import alias -->
![A starry night sky.](../assets/stars.png)

<!-- Image stored in public/images/ -->
<!-- Use the file path relative to public/ -->
![A starry night sky.](/images/stars.png)

<!-- Remote image on another server -->
<!-- Use the full URL of the image -->
![Astro](https://example.com/images/remote-image.png)
```

The HTML ` tag can also be used to display images stored in `public/` or remote images without any image optimization or processing. However, ` is not supported for your local images in `src`.

### Images in MDX files

Additionally, there is support for standard Markdown `!alt` syntax with no import required.

### Images in UI framework components

Options: the framework's own image syntax (e.g.  in JSX and Svelte)

Astro components (e.g. `, `, SVG components) are unavailable inside UI framework components because a client island must contain only valid code for its own framework.

### Astro components for images

Astro provides two built-in Astro components for images (` and `) and also allows you to import SVG files and use them as Astro components. These components may be used in any files that can import and render `.astro` components.

your local images located within the `src/` folder

configured remote images from authorized sources

` can transform a local or authorized remote image's dimensions, file type, and quality for control over your displayed image. This transformation happens at build time for prerendered pages. When your page is rendered on demand, this transformation will occur on the fly when the page is viewed. The resulting ` tag includes `alt`, `loading`, and `decoding` attributes and infers image dimensions to avoid Cumulative Layout Shift (CLS).

Cumulative Layout Shift (CLS) is a Core Web Vital metric for measuring how much content shifted on your page during loading. The  component optimizes for CLS by automatically setting the correct width and height for your images.

You can also use the ` component for images in the `public/` folder, or remote images not specifically configured in your project, even though these images will not be optimized or processed. The resulting image will be the same as using the HTML `.

However, using the image component for all images provides a consistent authoring experience and prevents Cumulative Layout Shift (CLS) even for your unoptimized images.

Use the built-in  Astro component to generate a  tag with multiple formats and/or sizes of your image. This allows you to specify preferred file formats to display and at the same time, provide a fallback format. Like the  component, images will be processed at build time for prerendered pages. When your page is rendered on demand, processing will occur on the fly when the page is viewed.

### Responsive image behavior

Responsive images are images that adjust to improve performance across different devices. These images can resize to fit their container, and can be served in different sizes depending on your visitor's screen size and resolution.

With the layout property applied to the ` or ` components, Astro will automatically generate the required `srcset` and `sizes` values for your images, and apply the necessary styles to ensure they resize correctly.

## Layouts

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/basics/layouts.mdx)

Layouts are Astro components used to provide a reusable UI structure, such as a page template.

a page shell (,  and  tags)

a  to specify where individual page content should be injected.

But, there is nothing special about a layout component! They can accept props and import and use other components like any other Astro component. They can include UI framework components and client-side scripts. They do not even have to provide a full page shell, and can instead be used as partial UI templates.

However, if a layout component does contain a page shell, its  element must be the parent of all other elements in the component.

Layout components are commonly placed in a `src/layouts` directory in your project for organization, but this is not a requirement; you can choose to place them anywhere in your project. You can even colocate layout components alongside your pages by prefixing the layout names with `_`.

### Markdown layouts

Page layouts are especially useful for individual Markdown pages which otherwise would not have any page formatting.

Astro provides a special `layout` frontmatter property intended for individual `.md` files located within `src/pages/` using file-based routing to specify which `.astro` component to use as the page layout. This component allows you to provide ` content like meta tags (e.g. `) and styles for the Markdown page. By default, this specified component can automatically access data from the Markdown file.

This is not recognized as a special property when using content collections to query and render your content.

```markdown
---
layout: ../layouts/BlogPostLayout.astro
title: "Hello, World!"
author: "Matthew Phillips"
date: "09 Aug 2022"
---
All frontmatter properties are available as props to an Astro layout component.

The `layout` property is the only special one provided by Astro.

You can use it in Markdown files located within `src/pages/`.
```

The `frontmatter` prop to access the Markdown page's frontmatter and other data.

A default  to indicate where the page's Markdown content should be rendered.

```astro
---
// 1. The frontmatter prop gives access to frontmatter and other data
const { frontmatter } = Astro.props;
---
<html>
  <head>
    <!-- Add other Head elements here, like styles and meta tags. -->
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta charset="utf-8">
    <title>{frontmatter.title}</title>
  </head>
  <body>
    <!-- Add other UI components here, like common headers and footers. -->
    <h1>{frontmatter.title} by {frontmatter.author}</h1>
    <!-- 2. Rendered HTML will be passed into the default slot. -->
    <slot />
    <p>Written on: {frontmatter.date}</p>
  </body>
</html>
```

### Markdown layout props

`url` - The URL of the page (e.g. `/en/guides/markdown-content`).

`frontmatter` - All frontmatter from the Markdown or MDX document.

`frontmatter.file` - The same as the top-level `file` property.

`frontmatter.url` - The same as the top-level `url` property.

`headings` - A list of headings (`h1 -&gt; h6`) in the Markdown or MDX document with associated metadata. This list follows the type: `{ depth: number; slug: string; text: string }[]`.

`rawContent()` - A function that returns the raw Markdown document as a string.

`compiledContent()` - An async function that returns the Markdown document compiled to an HTML string.

Heading information (i.e. `h1 -&gt; h6` elements) is available via the `headings` array, rather than a `getHeadings()` function.

`file` and `url` are *also* available as nested `frontmatter` properties (i.e. `frontmatter.url` and `frontmatter.file`).

### Importing layouts manually (MDX)

You can also use the special Markdown layout property in the frontmatter of MDX files to pass `frontmatter` and `headings` props directly to a specified layout component in the same way.

To pass information to your MDX layout that does not (or cannot) exist in your frontmatter, you can instead import and use a  component. This works like any other Astro component, and will not receive any props automatically. Pass it any necessary props directly:

```mdx
---
layout: ../../layouts/BaseLayout.astro
title: 'My first MDX post'
publishDate: '21 September 2022'
---
import BaseLayout from '../../layouts/BaseLayout.astro';

export function fancyJsHelper() {
  return "Try doing that with YAML!";
}

<BaseLayout title={frontmatter.title} fancyJsHelper={fancyJsHelper}>
  Welcome to my new Astro blog, using MDX!
</BaseLayout>
```

When using any layout (either through the frontmatter layout property or by importing a layout), you must include the  tag in your layout as Astro will no longer add it automatically to your MDX page.

### Nesting layouts

Layout components do not need to contain an entire page worth of HTML. You can break your layouts into smaller components, and combine layout components to create even more flexible page templates. This pattern is useful when you want to share some code across multiple layouts.

For example, a `BlogPostLayout.astro` layout component could style a post's title, date and author. Then, a site-wide `BaseLayout.astro` could handle the rest of your page template, like navigation, footers, SEO meta tags, global styles, and fonts. You can also pass props received from your post to another layout, just like any other nested component.

```astro
---
import BaseLayout from './BaseLayout.astro';
const { frontmatter } = Astro.props;
---
<BaseLayout url={frontmatter.url}>
  <h1>{frontmatter.title}</h1>
  <h2>Post author: {frontmatter.author}</h2>
  <slot />
</BaseLayout>
```

## Routing

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/routing.mdx)

Astro uses file-based routing to generate your build URLs based on the file layout of your project `src/pages/` directory.

### Navigating between pages

Astro uses standard HTML ` elements to navigate between routes. There is no framework-specific ` component provided.

```astro
<p>Read more <a href="/about/">about</a> Astro!</p>

<!-- With `base: "/docs"` configured -->
<p>Learn more in our <a href="/docs/reference/">reference</a> section!</p> 
```

### Static routes

There is no separate "routing config" to maintain in an Astro project! When you add a file to the `src/pages/` directory, a new route is automatically created for you. In static builds, you can customize the file output format using the `build.format` configuration option.

### Dynamic routes

An Astro page file can specify dynamic route parameters in its filename to generate multiple, matching pages. For example, `src/pages/authors/[author].astro` generates a bio page for every author on your blog. `author` becomes a _parameter_ that you can access from inside the page.

In Astro's default static output mode, these pages are generated at build time, and so you must predetermine the list of `author`s that get a corresponding file. When rendered on demand, a page will be generated on request for any route that matches.

### Static (SSG) mode

Because all routes must be determined at build time, a dynamic route must export a `getStaticPaths()` that returns an array of objects with a `params` property. Each of these objects will generate a corresponding route.

`[dog].astro` defines the dynamic `dog` parameter in its filename, so the objects returned by `getStaticPaths()` must include `dog` in their `params`. The page can then access this parameter using `Astro.params`.

```astro
---
export function getStaticPaths() {
  return [
    { params: { dog: "clifford" }},
    { params: { dog: "rover" }},
    { params: { dog: "spot" }},
  ];
}

const { dog } = Astro.params;
---
<div>Good dog, {dog}!</div>
```

This will generate three pages: `/dogs/clifford`, `/dogs/rover`, and `/dogs/spot`, each displaying the corresponding dog name.

The filename can include multiple parameters, which must all be included in the `params` objects in `getStaticPaths()`:

```astro
---
export function getStaticPaths() {
  return [
    { params: { lang: "en", version: "v1" }},
    { params: { lang: "fr", version: "v2" }},
  ];
}

const { lang, version } = Astro.params;
---
```

This will generate `/en-v1/info` and `/fr-v2/info`.

Parameters can be included in separate parts of the path. For example, the file `src/pages/[lang]/[version]/info.astro` with the same `getStaticPaths()` above will generate the routes `/en/v1/info` and `/fr/v2/info`.

### Decoding params

`params` returned by a `getStaticPaths()` function are not decoded. Use `decodeURI()` when you need to decode parameter values.

```astro
--- 
export function getStaticPaths() {
  return [
    { params: { slug: decodeURI("%5Bpage%5D") }}, // decodes to "[page]"
  ]
}
---
```

### Rest parameters

This will generate `/sequences/one/two/three`, `/sequences/four`, and `/sequences`. (Setting the rest parameter to `undefined` allows it to match the top level page.)

Rest parameters can be used with other named parameters. For example, GitHub's file viewer can be represented with the following dynamic route:

```
/[org]/[repo]/tree/[branch]/[...file]
```

### On-demand dynamic routes

Because pages rendered on demand can't use `getStaticPaths()`, they can't receive props. The previous example can be adapted for on-demand rendering by looking up the value of the `slug` param in an object. If the route is at the root ("/"), the `slug` param will be `undefined`. If the value doesn't exist in the object, the page redirects to a 404 page.

### Redirects

Sometimes you will need to redirect your readers to a new page, either permanently because your site structure has changed or in response to an action such as logging in to an authenticated route.

You can define rules to redirect users to permanently-moved pages in your Astro config. Or, redirect users dynamically as they use your site.

### Configured redirects

You can specify a mapping of permanent redirects in your Astro config with the `redirects` value.

For internal redirects, this is a mapping of an old route path to the new route. As of Astro v5.2.0, it is also possible to redirect to external URLs that start with `http` or `https` and can be parsed:

```js
import { defineConfig } from "astro/config";

export default defineConfig({
  redirects: {
    "/old-page": "/new-page",
    "/blog": "https://example.com/blog"
  }
});
```

These redirects follow the same priority rules as file-based routes and will always take lower precedence than an existing page file of the same name in your project. For example, `/old-page` will not redirect to `/new-page` if your project contains the file `src/pages/old-page.astro`.

Dynamic routes are allowed as long as both the new and old routes contain the same parameters, for example:

```js
{
  "/blog/[...slug]": "/articles/[...slug]"
}
```

With on-demand rendering or a static adapter, you can also provide an object as the value, allowing you to specify the `status` code in addition to the new `destination`:

```js
import { defineConfig } from "astro/config";

export default defineConfig({
  redirects: {
    "/old-page": {
      status: 302,
      destination: "/new-page"
    },
    "/news": {
      status: 302,
      destination: "https://example.com/news"
    }
  }
});
```

When running `astro build`, Astro will output HTML files with the meta refresh tag by default. Supported adapters will instead write out the host's configuration file with the redirects.

The status code is `301` by default. If building to HTML files the status code is not used by the server.

### Dynamic redirects

On the `Astro` global, the `Astro.redirect` method allows you to redirect to another page dynamically. You might do this after checking if the user is logged in by getting their session from a cookie.

Because Astro uses HTML streaming in on-demand rendering, redirects must be done at the page level, not inside child components.

### Rewrites

A rewrite allows you to serve a different route without redirecting the browser to a different page. The browser will show the original address in the URL bar, but will instead display the content of the URL provided to `Astro.rewrite()`.

For content that has permanently moved, or to direct your user to a different page with a new URL (e.g. a user dashboard after logging in), use a redirect instead.

Rewrites can be useful for showing the same content at multiple paths (e.g. `/products/shoes/men/` and `/products/men/shoes/`) without needing to maintain two different source files.

Rewrites are also useful for SEO purposes and user experience. They allow you to display content that otherwise would require redirecting your visitor to a different page or would return a 404 status. One common use of rewrites is to show the same localized content for different variants of a language.

## Styling

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/styling.mdx)

Astro was designed to make styling and writing CSS a breeze. Write your own CSS directly inside of an Astro component or import your favorite CSS library like Tailwind. Advanced styling languages like Sass and Less are also supported.

### Styling in Astro

Styling an Astro component is as easy as adding a ` tag to your component or page template. When you place a ` tag inside of an Astro component, Astro will detect the CSS and handle your styles for you, automatically.

```astro
<style>
  h1 { color: red; }
</style>
```

### Scoped styles

Astro  CSS rules are automatically scoped by default. Scoped styles are compiled behind-the-scenes to only apply to HTML written inside of that same component. The CSS that you write inside of an Astro component is automatically encapsulated inside of that component.

```astro
<style>
  h1 {
    color: red;
  }

  .text {
    color: blue;
  }
</style>
```

Scoped styles also won't apply to other Astro components contained inside of your template. If you need to style a child component, consider wrapping that component in a  (or other element) that you can then style.

The specificity of scoped styles is preserved, allowing them to work consistently alongside other CSS files or CSS libraries while still preserving the exclusive boundaries that prevent styles from applying outside the component.

### Global styles

While we recommend scoped styles for most components, you may eventually find a valid reason to write global, unscoped CSS. You can opt out of automatic CSS scoping by adding the is:global directive to a  tag.

```astro
<style is:global>
  /* Unscoped, delivered as-is to the browser.
     Applies to all <h1> tags on your site. */
  h1 { color: red; }
</style>
```

You can also mix global & scoped CSS rules together in the same  tag using the :global() selector. This becomes a powerful pattern for applying CSS styles to children of your component.

```astro
<style>
  /* Scoped to this component, only. */
  h1 { color: red; }
  /* Mixed: Applies to child `h1` elements only. */
  article :global(h1) {
    color: blue;
  }
</style>
<h1>Title</h1>
<article><slot /></article>
```

This is a great way to style things like blog posts, or documents with CMS-powered content where the contents live outside of Astro. But be careful: components whose appearance differs based on whether or not they have a certain parent component can become difficult to troubleshoot.

Scoped styles should be used as often as possible. Global styles should be used only as-needed.

If you need to combine classes on an element dynamically, you can use the `class:list` directive in `.astro` files.

```astro
---
const { isRed } = Astro.props;
---
<!-- If `isRed` is truthy, class will be "box red". -->
<!-- If `isRed` is falsy, class will be "box". -->
<div class:list={['box', { red: isRed }]}><slot /></div>

<style>
  .box { border: 1px solid blue; }
  .red { border-color: red; }
</style>
```

### CSS variables

The Astro  can reference any CSS variables available on the page. You can also pass CSS variables directly from your component frontmatter using the define:vars directive.

### Passing a class to a child component

In Astro, HTML attributes like `class` do not automatically pass through to child components.

Instead, accept a `class` prop in the child component and apply it to the root element. When destructuring, you must rename it, because `class` is a reserved word in JavaScript.

Using the default scoped style strategy, you must also pass the `data-astro-cid-*` attribute. You can do this by passing the `...rest` of the props to the component. If you have changed `scopedStyleStrategy` to `'class'` or `'where'`, the `...rest` prop is not necessary.

```astro
---
const { class: className, ...rest } = Astro.props;
---
<div class={className} {...rest}>
  <slot/>
</div>
```

Because the `data-astro-cid-*` attribute includes the child in its parent’s scope, it is possible for styles to cascade from parent to child. To avoid this having unintended side effects, ensure you use unique class names in the child component.

### External styles

There are two ways to resolve external global stylesheets: an ESM import for files located within your project source, and an absolute URL link for files in your `public/` directory, or hosted outside of your project.

### Import a local stylesheet

CSS `import` via ESM is supported inside of any JavaScript file, including JSX components like React & Preact. This can be useful for writing granular, per-component styles for your React components.

### Import a stylesheet from an npm package

You may also need to load stylesheets from an external npm package. This is especially common for utilities like Open Props. If your package recommends using a file extension (i.e. `package-name/styles.css` instead of `package-name/styles`), this should work like any local stylesheet:

```astro
---
import 'package-name/styles.css';
---
<html><!-- Your page here --></html>
```

If your package does not suggest using a file extension (i.e. `package-name/styles`), you'll need to update your Astro config first!

Say you are importing a CSS file from `package-name` called `normalize` (with the file extension omitted). To ensure Astro can prerender your page correctly, add `package-name` to the `vite.ssr.noExternal` array:

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: {
    ssr: {
      noExternal: ['package-name'],
    }
  }
})
```

This is a Vite-specific setting that does _not_ relate to (or require) on-demand rendering.

Now, you are free to import `package-name/normalize`. This will be bundled and optimized by Astro like any other local stylesheet.

You can also use the ` element to load a stylesheet on the page. This should be an absolute URL path to a CSS file located in your `/public` directory, or a URL to an external website. Relative ` href values are not supported.

Because this approach uses the `public/` directory, it skips the normal CSS processing, bundling and optimizations that are provided by Astro. If you need these transformations, use the Import a local stylesheet method above.

### Cascading order

Astro components will sometimes have to evaluate multiple sources of CSS. For example, your component might import a CSS stylesheet, include its own  tag, *and* be rendered inside a layout that imports CSS.

When conflicting CSS rules apply to the same element, browsers first use _specificity_ and then _order of appearance_ to determine which value to show.

## Islands

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/concepts/islands.mdx)

Astro helped pioneer and popularize a new frontend architecture pattern called Islands Architecture. Islands architecture works by rendering the majority of your page to fast, static HTML with smaller "islands" of JavaScript added when interactivity or personalization is needed on the page (an image carousel, for example). This avoids the monolithic JavaScript payloads that slow down the responsiveness of many other, modern JavaScript web frameworks.

### A brief history

The term "component island" was first coined by Etsy's frontend architect Katie Sylor-Miller in 2019. This idea was then expanded on and documented in this post by Preact creator Jason Miller on August 11, 2020.

The technique that this architectural pattern builds on is also known as partial or selective hydration.

In contrast, most JavaScript-based web frameworks hydrate & render an entire website as one large JavaScript application (also known as a single-page application, or SPA). SPAs provide simplicity and power but suffer from page-load performance problems due to heavy client-side JavaScript usage.

SPAs have their place, even embedded inside an Astro page. But, SPAs lack the native ability to selectively and strategically hydrate, making them a heavy-handed choice for most projects on the web today.

Astro became popular as the first mainstream JavaScript web framework with selective hydration built-in, using that same component islands pattern first coined by Sylor-Miller. We've since expanded and evolved on Sylor-Miller's original work, which helped to inspire a similar component island approach to dynamically server-rendered content.

In Astro, an island is an enhanced UI component on an otherwise static page of HTML.

A client island is an interactive JavaScript UI component that is hydrated separately from the rest of the page, while a server island is a UI component that server-renders its dynamic content separately from the rest of the page.

Both islands run expensive or slower processes independently, on a per-component basis, for optimized page loads.

### Island components

Astro components are the building blocks of your page template. They render to static HTML with no client-side runtime.

Think of a client island as an interactive widget floating in a sea of otherwise static, lightweight, server-rendered HTML. Server islands can be added for personalized or dynamic server-rendered elements, such as a logged in visitor's profile picture.

Header (interactive island) Sidebar (static HTML)

Static content like text, images, etc.

Image carousel (interactive island) Footer (static HTML) Source: Islands Architecture: Jason Miller

An island always runs in isolation from other islands on the page, and multiple islands can exist on a page. Client islands can still share state and communicate with each other, even though they run in different component contexts.

This flexibility allows Astro to support multiple UI frameworks like React, Preact, Svelte, Vue, and SolidJS. Because they are independent, you can even mix several frameworks on each page.

Choose the framework that is best for each component.

Learn a new framework without needing to start a new project.

Collaborate with others even when working in different frameworks.

Incrementally convert an existing site to another framework with no downtime.

### Client islands

By default, Astro will automatically render every UI component to just HTML & CSS, stripping out all client-side JavaScript automatically.

```astro
<MyReactComponent />
```

This may sound strict, but this behavior is what keeps Astro websites fast by default and protects developers from accidentally sending unnecessary or unwanted JavaScript that might slow down their website.

Turning any static UI component into an interactive island requires only a `client:*` directive. Astro then automatically builds and bundles your client-side JavaScript for optimized performance.

```astro
<!-- This component is now interactive on the page! 
     The rest of your website remains static. -->
<MyReactComponent client:load />
```

With islands, client-side JavaScript is only loaded for the explicit interactive components that you mark using `client:*` directives.

And because interaction is configured at the component level, you can handle different loading priorities for each component based on its usage. For example, `client:idle` tells a component to load when the browser becomes idle, and `client:visible` tells a component to load only once it enters the viewport.

Benefits of client islands

The most obvious benefit of building with Astro islands is performance: the majority of your website is converted to fast, static HTML and JavaScript is only loaded for the individual components that need it. JavaScript is one of the slowest assets that you can load per-byte, so every byte counts.

Another benefit is parallel loading. In the example illustration above, the low-priority "image carousel" island doesn't need to block the high-priority "header" island. The two load in parallel and hydrate in isolation, meaning that the header becomes interactive immediately without having to wait for the heavier carousel lower down the page.

Even better, you can tell Astro exactly how and when to render each component. If that image carousel is really expensive to load, you can attach a special client directive that tells Astro to only load the carousel when it becomes visible on the page. If the user never sees it, it never loads.

## Endpoints

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/endpoints.mdx)

Astro lets you create custom endpoints to serve any kind of data. You can use this to generate images, expose an RSS document, or use them as API Routes to build a full API for your site.

In statically-generated sites, your custom endpoints are called at build time to produce static files. If you opt in to on-demand rendering, custom endpoints turn into live server endpoints that are called on request. Static and server endpoints are defined similarly, but server endpoints support additional features.

### Static file endpoints

To create a custom endpoint, add a `.js` or `.ts` file to the `src/pages/` directory. The `.js` or `.ts` extension will be removed during the build process, so the name of the file should include the extension of the data you want to create. For example, `src/pages/data.json.ts` will build a `/data.json` endpoint.

Endpoints export a `GET` function (optionally `async`) that receives a context object with properties similar to the `Astro` global. Here, it returns a `Response` object with a `name` and `url`, and Astro will call this at build time and use the contents of the body to generate the file.

```ts
// Outputs: /builtwith.json
export function GET({ params, request }) {
  return new Response(
    JSON.stringify({
      name: "Astro",
      url: "https://astro.build/",
    }),
  );
}
```

Note that endpoints whose URLs include a file extension (e.g. `src/pages/sitemap.xml.ts`) can only be accessed without a trailing slash (e.g. `/sitemap.xml`), regardless of your `build.trailingSlash` configuration.

### params and dynamic routing

Endpoints support the same dynamic routing features that pages do. Name your file with a bracketed parameter name and export a `getStaticPaths()` function. Then, you can access the parameter using the `params` property passed to the endpoint function:

```ts
import type { APIRoute } from "astro";

const usernames = ["Sarah", "Chris", "Yan", "Elian"];

export const GET = (({ params, request }) => {
  const id = Number(params.id);
  
  return new Response(
    JSON.stringify({
      name: usernames[id],
    }),
  );
}) satisfies APIRoute;

export function getStaticPaths() {
  return [
    { params: { id: "0" } },
    { params: { id: "1" } },
    { params: { id: "2" } },
    { params: { id: "3" } },
  ];
}
```

This will generate four JSON endpoints at build time: `/api/0.json`, `/api/1.json`, `/api/2.json` and `/api/3.json`.

Dynamic routing with endpoints works the same as it does with pages. When prerendering, you can pass props to the endpoint using `getStaticPaths()`. However, with on-demand rendering, since the endpoint is a function and not a component, passing props is not supported.

### request

All endpoints receive a `request` property, but when prerendering, you only have access to `request.url`. This returns the full URL of the current endpoint and works the same as Astro.request.url does for pages.

```ts
import type { APIRoute } from "astro";

export const GET = (({ params, request }) => {
  return new Response(
    JSON.stringify({
      path: new URL(request.url).pathname,
    }),
  );
}) satisfies APIRoute;
```

### Server endpoints (API routes)

Everything described in the static file endpoints section can also be used with on-demand rendering. Files can export a `GET` function which receives a context object with properties similar to the `Astro` global.

But, unlike a static endpoint, when you enable on-demand rendering for a route, the endpoint will be built when it is requested. This unlocks new features that are unavailable at build time, and allows you to build endpoints that listen for requests and securely execute code on the server at runtime.

Be sure to enable an on-demand rendering mode before trying these examples, and opt out of prerendering in `static` mode.

Server endpoints can access `params` without exporting `getStaticPaths`, and they can return a `Response` object, allowing you to set status codes and headers:

```ts
import type { APIRoute } from "astro";
import { getProduct } from "../db";

export const GET = (async ({ params }) => {
  const id = params.id;
  const product = await getProduct(id);

  if (!product) {
    return new Response(null, {
      status: 404,
      statusText: "Not found",
    });
  }

  return new Response(JSON.stringify(product), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}) satisfies APIRoute;
```

This will respond to any request that matches the dynamic route. For example, when navigating to `/helmet.json`, `params.id` will be set to `helmet`. If `helmet` exists in the mock product database, the endpoint will use a `Response` object to respond with JSON and return a successful HTTP status code. If not, it will use a `Response` object to respond with a `404`.

### HTTP methods

In addition to the `GET` function, you can export a function with the name of any HTTP method. When a request comes in, Astro will check the method and call the corresponding function.

You can also export an `ALL` function to match any method that doesn't have a corresponding exported function. If there is a request with no matching method, Astro will show your site's 404 page.

If you define a `GET` function but no `HEAD` function, Astro will automatically handle `HEAD` requests by calling the `GET` function and stripping the body from the response.

### request

With on-demand rendering, the `request` property returns a fully usable `Request` object that refers to the current request. This allows you to accept data and check headers:

```ts
import type { APIRoute } from "astro";

export const POST = (async ({ request }) => {
  if (request.headers.get("Content-Type") === "application/json") {
    const body = await request.json();
    const name = body.name;
    
    return new Response(
      JSON.stringify({
        message: "Your name was: " + name,
      }),
      {
        status: 200,
      },
    );
  }
  
  return new Response(null, { status: 400 });
}) satisfies APIRoute;
```

### Redirects

The endpoint context exports a `redirect()` utility similar to `Astro.redirect`:

```ts
import type { APIRoute } from "astro";
import { getLinkUrl } from "../db";

export const GET = (async ({ params, redirect }) => {
  const { id } = params;
  const link = await getLinkUrl(id);

  if (!link) {
    return new Response(null, {
      status: 404,
      statusText: "Not found",
    });
  }

  return redirect(link, 307);
}) satisfies APIRoute;
```

## Middleware

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/middleware.mdx)

Middleware allows you to intercept requests and responses and inject behaviors dynamically every time a page or endpoint is about to be rendered. This rendering occurs at build time for all prerendered pages, but occurs when the route is requested for pages rendered on demand, making additional on-demand rendering features like cookies and headers available.

Middleware also allows you to set and share request-specific information across endpoints and pages by mutating a `locals` object that is available in all Astro components and API endpoints. This object is available even when this middleware runs at build time.

If you replace Astro's built-in request pipeline with advanced routing, your `src/fetch.ts` entrypoint decides whether and when your middleware runs.

### Basic usage

Create `src/middleware.js|ts` (Alternatively, you can create `src/middleware/index.js|ts`.)

Inside this file, export an `onRequest()` function that receives a `context` object and a `next()` function. This must not be a default export.

```js
    export function onRequest (context, next) {
      // intercept data from a request
      // optionally, modify the properties in `locals`
      context.locals.title = "New title";
      context.locals.property = "information";

      // return a Response or the result of calling `next()`
      return next();
    };
```

Inside any `.astro` file, access response data using `Astro.locals`.

```astro
    ---
    const data = Astro.locals;
    ---
    <h1>{data.title}</h1>
    <p>This {data.property} is from middleware.</p>
```

### The context object

The `context` object includes information to be made available to other middleware, endpoints, and `.astro` routes during the rendering process.

Using this argument is optional. It gives you access to the `locals` object as well as any additional properties to be shared during rendering. For example, the `context` object may include cookies used in authentication.

### Storing data in context.locals

`context.locals` is an object that can be manipulated inside the middleware.

This `locals` object is forwarded across the request handling process and is available as a property to `APIContext` and `AstroGlobal`. This allows data to be shared between middlewares, endpoints, and `.astro` pages. This is useful for storing request-specific data, such as user data, across the rendering step.

Integrations may set properties and provide functionality through the `locals` object. If you are using an integration, check its documentation to ensure you are not overriding any of its properties or doing unnecessary work.

You can store any type of data inside `locals`: strings, numbers, and even complex data types such as functions and maps.

```js
export function onRequest (context, next) {
  // intercept data from a request
  // optionally, modify the properties in `locals`
  context.locals.user = { id: 1, name: "John Wick" };
  context.locals.welcomeTitle = () => {
    return "Welcome back " + context.locals.user.name;
  };
  context.locals.orders = new Map([["1", { product: "socks" }]]);
  context.locals.property = "information";

  // return a Response or the result of calling `next()`
  return next();
};
```

Then you can use this information inside any `.astro` file with `Astro.locals`.

```astro
---
const title = Astro.locals.welcomeTitle();
const orders = Array.from(Astro.locals.orders.entries());
const data = Astro.locals;
---
<h1>{title}</h1>
<p>This {data.property} is from middleware.</p>
<ul>
  {orders.map(order => {
    return <li>{/* do something with each order */}</li>;
  })}
</ul>
```

`locals` is an object that lives and dies within a single Astro route; when your route page is rendered, `locals` won't exist anymore and a new one will be created. Information that needs to persist across multiple page requests must be stored elsewhere.

The value of `locals` cannot be overridden at run time. Doing so would risk wiping out all the information stored by the user. Astro performs checks and will throw an error if `locals` are overridden.

### Middleware types

Instead, if you're using JSDoc to take advantage of type safety, you can use `MiddlewareHandler`:

```js
/**
 * @type {import("astro").MiddlewareHandler}
 */
// `context` and `next` are automatically typed
export const onRequest = (context, next) => {

};
```

To type the information inside `Astro.locals`, which gives you autocompletion inside `.astro` files and middleware code, extend the global types by declaring a global namespace in the `env.d.ts` file:

```ts
type User = {
  id: number;
  name: string;
};

declare namespace App {
  interface Locals {
    user: User;
    welcomeTitle: () => string;
    orders: Map<string, object>;
    session: import("./lib/server/session").Session | null;
  }
}
```

Then, inside the middleware file, you can take advantage of autocompletion and type safety.

### Chaining middleware

This will result in the following console order:

```sh
validation request
auth request
greeting request
greeting response
auth response
validation response
```

### Rewriting

The `APIContext` exposes a method called `rewrite()` which works the same way as Astro.rewrite.

Use `context.rewrite()` inside middleware to display a different page's content without redirecting your visitor to a new page. This will trigger a new rendering phase, causing any middleware to be re-executed.

```js
import { isLoggedIn } from "~/auth.js"
export function onRequest (context, next) {
  if (!isLoggedIn(context)) {
    // If the user is not logged in, update the Request to render the `/login` route and
    // add header to indicate where the user should be sent after a successful login.
    // Re-execute middleware.
    return context.rewrite(new Request("/login", {
      headers: {
        "x-redirect-to": context.url.pathname
      }
    }));
  }

  return next();
};
```

The `next()` function accepts the same payload as the `Astro.rewrite()` function.

When you have multiple middleware functions chained via sequence(), submitting a path to `next()` will rewrite the `Request` in place and the middleware will not execute again. The next middleware function in the chain will receive the new `Request` with its updated `context`.

Calling `next()` with this signature will create a new `Request` object using the old `ctx.request`. This means that trying to consume `Request.body`, either before or after this rewrite, will throw a runtime error. This error is often raised with Astro Actions that use HTML forms. In these cases, handle rewrites from your Astro templates using `Astro.rewrite()` instead of using middleware.

### Error pages

Middleware will attempt to run for all on-demand rendered pages, even when a matching route cannot be found. This includes Astro's default (blank) 404 page and any custom 404 pages. However, it is up to the adapter to decide whether that code runs. Some adapters may serve a platform-specific error page instead.

Middleware will also attempt to run before serving a 500 error page, including a custom 500 page, unless the server error occurred in the execution of the middleware itself. If your middleware does not run successfully, then you will not have access to `Astro.locals` to render your 500 page.

## Astro pages

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/basics/astro-pages.mdx)

Pages are files that live in the `src/pages/` subdirectory of your Astro project. They are responsible for handling routing, data loading, and overall page layout for every page in your website.

### File-based routing

Astro leverages a routing strategy called file-based routing. Each file in your `src/pages/` directory becomes a route on your site based on its file path.

A single file can also generate multiple pages using dynamic routing. This allows you to create pages even if your content lives outside of the special `/pages/` directory, such as in a content collection or a CMS.

### Link between pages

Write standard HTML  elements in your Astro pages to link to other pages on your site. Use a URL path relative to your root domain as your link, not a relative file path.

For example, to link to  from any other page on example.com:

```astro
Read more <a href="/authors/sonali/">about Sonali</a>.
```

### Astro pages

Astro pages use the `.astro` file extension and support the same features as Astro components.

```astro
---
---
<html lang="en">
  <head>
    <title>My Homepage</title>
  </head>
  <body>
    <h1>Welcome to my website!</h1>
  </body>
</html>
```

To avoid repeating the same HTML elements on every page, you can move common ` and ` elements into your own layout components. You can use as many or as few layout components as you'd like.

```astro
---
import MySiteLayout from "../layouts/MySiteLayout.astro";
---
<MySiteLayout>
  <p>My page content, wrapped in a layout!</p>
</MySiteLayout>
```

### Markdown/MDX pages

Consider creating content collections instead of pages for directories of related Markdown files that share a similar structure, such as blog posts or product items.

Markdown files can use the special `layout` frontmatter property to specify a layout component that will wrap their Markdown content in a full `...` page document.

```md
---
# Example: src/pages/page.md
layout: ../layouts/MySiteLayout.astro
title: My Markdown page
---
# Title

This is my page, written in **Markdown.**
```

### HTML pages

Files with the `.html` file extension can be placed in the `src/pages/` directory and used directly as pages on your site. Note that some key Astro features are not supported in HTML components.

### Custom 404 error page

For a custom 404 error page, you can create a `404.astro` or `404.md` file in `src/pages`.

This will build to a `404.html` page. Most deploy services will find and use it.

### Custom 500 error page

For a custom 500 error page to show for pages that are rendered on demand, create the file `src/pages/500.astro`. This custom page is not available for prerendered pages.

If an error occurs rendering this page, your host's default 500 error page will be shown to your visitor.

During development, if you have a `500.astro`, the error thrown at runtime is logged in your terminal, as opposed to being shown in the error overlay.

### error

`src/pages/500.astro` is a special page that is automatically passed an `error` prop for any error thrown during rendering. This allows you to use the details of an error (e.g. from a page, from middleware, etc.) to display information to your visitor.

The `error` prop's data type can be anything, which may affect how you type or use the value in your code:

```astro
---
interface Props {
  error: unknown;
}

const { error } = Astro.props;
---
<div>{error instanceof Error ? error.message : "Unknown error"}</div>
```

To avoid leaking sensitive information when displaying content from the `error` prop, consider evaluating the error first, and returning appropriate content based on the error thrown. For example, you should avoid displaying the error's stack as it contains information about how your code is structured on the server.

### Custom 3xx redirect page

To customize the HTML page Astro generates for redirects in static builds, see the experimental redirect page feature.

### Page partials

Page partials are intended to be used in conjunction with a front-end library, such as htmx or Unpoly. You can also use them if you are comfortable writing low-level front-end JavaScript. For this reason they are an advanced feature.

Additionally, partials should not be used if the component contains scoped styles or scripts, as these elements will be stripped from the HTML output. If you need scoped styles, it is better to use regular, non-partial pages along with a frontend library that knows how to merge the contents into the head.

Partials are page components located within `src/pages/` that are not intended to render as full pages.

However, because they are located in the special `src/pages/` directory, the generated HTML is available at a URL corresponding to its file path. This allows a rendering library (e.g. htmx, Stimulus, jQuery) to access it on the client and load sections of HTML dynamically on a page without a browser refresh or page navigation.

Partials, when combined with a rendering library, provide an alternative to Astro islands and  tags for building dynamic content in Astro.

### Using with a library

Partials are used to dynamically update a section of a page using a library such as htmx.

The `.astro` partial must exist at the corresponding file path, and include an export defining the page as a partial:

```astro
---
export const partial = true;
---
<div>I was clicked!</div>
```

## Data fetching

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/data-fetching.mdx)

`.astro` files can fetch remote data to help you generate your pages.

### fetch() in Astro

This fetch call will be executed at build time, and the data will be available to the component template for generating dynamic HTML. If SSR mode is enabled, any fetch calls will be executed at runtime.

💡 Take advantage of top-level `await` inside of your Astro component script.

💡 Pass fetched data to both Astro and framework components, as props.

```astro
---
// src/components/User.astro
import Contact from "../components/Contact.jsx";
import Location from "../components/Location.astro";

const response = await fetch("https://randomuser.me/api/");
const data = await response.json();
const randomUser = data.results[0];
---
<!-- Data fetched at build can be rendered in HTML -->
<h1>User</h1>
<h2>{randomUser.name.first} {randomUser.name.last}</h2>

<!-- Data fetched at build can be passed to components as props -->
<Contact client:load email={randomUser.email} />
<Location city={randomUser.location.city} />
```

Remember, all data in Astro components is fetched when a component is rendered.

Your deployed Astro site will fetch data once, at build time. In dev, you will see data fetches on component refreshes. If you need to re-fetch data multiple times client-side, use a framework component or a client-side script in an Astro component.

### fetch() in Framework Components

The `fetch()` function is also globally available to any framework components:

```tsx
import type { FunctionalComponent } from 'preact';

const data = await fetch('https://example.com/movies.json').then((response) => response.json());

// Components that are build-time rendered also log to the CLI.
// When rendered with a `client:*` directive, they also log to the browser console.
console.log(data);

const Movies: FunctionalComponent = () => {
  // Output the result to the page
  return <div>{JSON.stringify(data)}</div>;
};

export default Movies;
```

### GraphQL queries

Astro can also use `fetch()` to query a GraphQL server with any valid GraphQL query.

### Fetch from a Headless CMS

Astro components can fetch data from your favorite CMS and then render it as your page content. Using dynamic routes, components can even generate pages based on your CMS content.

### Community resources

Creating a fullstack app with Astro + GraphQL

## Astro components

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/basics/astro-components.mdx)

Astro components are the basic building blocks of any Astro project. They are HTML-only templating components with no client-side runtime and use the `.astro` file extension.

If you know HTML, you already know enough to write your first Astro component.

Astro components are extremely flexible. An Astro component can be as small as a snippet of HTML, like a collection of common  tags that make SEO easy to work with. Components can be reusable UI elements, like a header or a profile card. Astro components can even contain an entire page layout or, when located in the special src/pages/ folder, be an entire page itself.

The most important thing to know about Astro components is that they don't render on the client. They render to HTML either at build time or on demand. You can include JavaScript code inside of your component frontmatter, and all of it will be stripped from the final page sent to your users' browsers. The result is a faster site, with zero JavaScript footprint added by default.

When your Astro component does need client-side interactivity, you can add standard HTML  tags or UI framework components as "client islands".

For components that need to render personalized or dynamic content, you can defer their server rendering by adding a server directive. These "server islands" will render their content when it is available, without delaying the entire page load.

### Component structure

An Astro component is made up of two main parts: the Component Script and the Component Template. Each part performs a different job, but together they provide a framework that is both easy to use and expressive enough to handle whatever you might want to build.

```astro
---
// Component Script (JavaScript)
---
<!-- Component Template (HTML + JS Expressions) -->
```

### The component script

Astro uses a code fence (`---`) to identify the component script in your Astro component. If you've ever written Markdown before, you may already be familiar with a similar concept called *frontmatter.* Astro's idea of a component script was directly inspired by this concept.

importing other Astro components

importing other framework components, like React

importing data, like a JSON file

fetching content from an API or database

creating variables that you will reference in your template

```astro
---
import SomeAstroComponent from '../components/SomeAstroComponent.astro';
import SomeReactComponent from '../components/SomeReactComponent.jsx';
import someData from '../data/pokemon.json';

// Access passed-in component props, like `<X title="Hello, World" />`
const { title } = Astro.props;

// Fetch external data, even from a private API or database
const data = await fetch('SOME_SECRET_API_URL/users').then(r => r.json());
---
<!-- Your template here! -->
```

The code fence is designed to guarantee that the JavaScript that you write in it is "fenced in." It won't escape into your frontend application, or fall into your user's hands. You can safely write code here that is expensive or sensitive (like a call to your private database) without worrying about it ever ending up in your user's browser.

The Astro component script is TypeScript, which allows you to add additional syntax to JavaScript for editor tooling, and error checking.

### The component template

The component template is below the code fence and determines the HTML output of your component.

If you write plain HTML here, your component will render that HTML in any Astro page it is imported and used.

However, Astro's component template syntax also supports JavaScript expressions, Astro ` and ` tags, imported components, and special Astro directives. Data and values defined in the component script can be used in the component template to produce dynamically-created HTML.

### Component-based design

Components are designed to be reusable and composable. You can use components inside of other components to build more and more advanced UI. For example, a `Button` component could be used to create a `ButtonGroup` component:

```astro
---
import Button from './Button.astro';
---
<div>
  <Button title="Button 1" />
  <Button title="Button 2" />
  <Button title="Button 3" />
</div>
```

### Component props

An Astro component can define and accept props. These props then become available to the component template for rendering HTML. Props are available on the `Astro.props` global in your frontmatter script.

Here is an example of a component that receives a `greeting` prop and a `name` prop. Notice that the props to be received are destructured from the global `Astro.props` object.

```astro
---
// Usage: <GreetingHeadline greeting="Howdy" name="Partner" />
const { greeting, name } = Astro.props;
---
<h2>{greeting}, {name}!</h2>
```

This component, when imported and rendered in other Astro components, layouts or pages, can pass these props as attributes:

```astro
---
import GreetingHeadline from './GreetingHeadline.astro';
const name = 'Astro';
---
<h1>Greeting Card</h1>
<GreetingHeadline greeting="Hi" name={name} />
<p>I hope you have a wonderful day!</p>
```

You can also define your props with TypeScript with a `Props` type interface. Astro will automatically pick up the `Props` interface in your frontmatter and give type warnings/errors. These props can also be given default values when destructured from `Astro.props`.

```astro
---
interface Props {
  name: string;
  greeting?: string;
}

const { greeting = "Hello", name } = Astro.props;
---
<h2>{greeting}, {name}!</h2>
```

Component props can be given default values to use when none are provided.

```astro
---
const { greeting = "Hello", name = "Astronaut" } = Astro.props;
---
<h2>{greeting}, {name}!</h2>
```

### Slots

The  element is a placeholder for external HTML content, allowing you to inject (or "slot") child elements from other files into your component template.

By default, all child elements passed to a component will be rendered in its .

Unlike _props_, which are attributes passed to an Astro component available for use throughout your component with `Astro.props`, _slots_ render child HTML elements where they are written.

```astro
---
import Header from './Header.astro';
import Logo from './Logo.astro';
import Footer from './Footer.astro';

const { title } = Astro.props;
---
<div id="content-wrapper">
  <Header />
  <Logo />
  <h1>{title}</h1>
  <slot />  <!-- children will go here -->
  <Footer />
</div>
```

This pattern is the basis of an Astro layout component: an entire page of HTML content can be “wrapped” with  tags and sent to the component to render inside of common page elements defined there.

### Named slots

An Astro component can also have named slots. This allows you to pass only HTML elements with the corresponding slot name into a slot's location.

## Content collections

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/content-collections.mdx)

Content collections are the best way to manage sets of content in any Astro project: blog posts, product descriptions, character profiles, recipes, or any structured content. Collections help to organize and query your documents, enable IntelliSense and type checking in your editor, and provide automatic TypeScript type-safety for all of your content.

Astro provides performant, scalable APIs to load, query, and render content from anywhere: stored locally in your project, hosted remotely, or fetched live from frequently-updating sources.

A content collection is a set of related, structurally identical data. This data can be stored in one or several files locally (e.g. a folder of individual Markdown files of blog posts, a single JSON file of product descriptions) or fetched from remote sources such as a database, CMS, or API endpoint. Each member of the collection is called an entry.

newsletter/ the "newsletter" collection

week-1.md a collection entry

week-2.md a collection entry

week-3.md a collection entry

authors/ the "author" collection

authors.json a single file containing all collection entries

Collections are defined by the location and shape of their entries and provide a convenient way to query and render your content and associated metadata. You can create a collection any time you have a group of related data or content, stored in the same location, that shares a common structure.

A required `loader` to retrieve your content and metadata from wherever it is stored and make it available to your project through content-focused APIs.

An optional collection `schema` that allows you to define the expected shape of each entry for type safety, autocomplete, and validation in your editor.

Collections stored locally in your project or on your filesystem can use one of Astro's provided build-time loaders to fetch data from Markdown, MDX, Markdoc, YAML, TOML, or JSON files. Point Astro to the location of your content, define your data shape, and you're good to go with a blog or similarly content-heavy, mostly static site in no time!

With community-built loaders or by building a custom build-time collection loader or live loader yourself, you can fetch remote data from any external source, such as a CMS, database, or headless payment system, either at build time or live on demand.

### Types of collections

Build-time content collections are updated at build time, and data is saved to a storage layer. This provides excellent performance for most content, but may not be suitable for frequently updating data sources requiring up-to-the-moment data freshness, such as live stock prices.

Performance is critical and you want to prerender data at build time.

Your data is relatively static (e.g., blog posts, documentation, product descriptions).

You want to benefit from build-time optimization and caching.

You need to process MDX or perform image optimization.

Your data can be fetched once and reused across multiple builds.

Live content collections fetch their data at runtime rather than build time. This allows you to access frequently updated data from CMSs, APIs, databases, or other sources using a unified API, without needing to rebuild your site when the data changes. However, this can come at a performance cost since data is fetched at each request and returned directly with no data store persistence.

You need real-time information (e.g. user-specific data, current stock levels).

You want to avoid constant rebuilds for content that changes often.

Your data updates frequently (e.g. up-to-the-minute product inventory, prices, availability).

You need to pass dynamic filters to your data source based on user input or request parameters.

You're building preview functionality for a CMS where editors need to see draft content immediately.

Both kinds of collections can exist in the same project, so you can always choose the best type of collection for each individual data source. For example, a build-time collection can manage product descriptions, while a live collection can manage content inventory.

Both types of collections use similar APIs (e.g. `getCollection()` and `getLiveCollection()`), so that working with collections will feel familiar no matter which one you choose, while still ensuring that you always know which type of collection you are working with.

No MDX support: MDX cannot be rendered at runtime

## On demand rendering

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/on-demand-rendering.mdx)

Your Astro project code must be rendered to HTML in order to be displayed on the web.

By default, Astro pages, routes, and API endpoints will be prerendered at build time as static pages. However, you can choose to render some or all of your routes on demand by a server when a route is requested.

On-demand rendered pages and routes are generated per visit, and can be customized for each viewer. For example, a page rendered on demand can show a logged-in user their account information or display freshly updated data without requiring a full-site rebuild.

On-demand rendering on the server at request time is also known as server-side rendering (SSR).

### Server adapters

To render any page on demand, you need to add an adapter. Each adapter allows Astro to output a script that runs your project on a specific runtime: the environment that runs code on the server to generate pages when they are requested (e.g. Netlify, Cloudflare).

You may also wish to add an adapter even if your site is entirely static and you are not rendering any pages on demand. For example, the Netlify adapter enables Netlify's Image CDN, and server islands require an adapter installed to use `server:defer` on a component.

Astro maintains official adapters for Node.js, Netlify, Vercel, and Cloudflare. You can find both official and community adapters in our integrations directory. Choose the one that corresponds to your deployment environment.

### Add an adapter

You can add any of the official adapter integrations maintained by Astro with the following `astro add` command. This will install the adapter and make the appropriate changes to your `astro.config.mjs` file in one step.

For example, to install the Netlify adapter, run:

```shell
  npx astro add netlify
```

You can also add an adapter manually by installing the npm package (e.g. `@astrojs/netlify`) and updating `astro.config.mjs` yourself.

Note that different adapters may have different configuration settings. Read each adapter's documentation, and apply any necessary config options to your chosen adapter in `astro.config.mjs`.

### Enabling on-demand rendering

By default, your entire Astro site will be prerendered, and static HTML pages will be sent to the browser. However, you may opt out of prerendering on any routes that require server rendering, for example, a page that checks for cookies and displays personalized content.

First, add an adapter integration for your server runtime to enable on-demand server rendering in your Astro project.

```astro
---
export const prerender = false
---
<html>
<!--
This content will be server-rendered on demand!
Just add an adapter integration for a server runtime!
All other pages are statically-generated at build time!
-->
</html>
```

For a highly dynamic app, after adding an adapter, you can set your build output configuration to `output: 'server'` to server-render all your pages by default. This is the equivalent of opting out of prerendering on every page.

Then, if needed, you can choose to prerender any individual pages that do not require a server to execute, such as a privacy policy or about page.

```astro
---
export const prerender = true
---
<html>
<!--
`output: 'server'` is configured, but this page is static!
The rest of my site is rendered on demand!
-->
</html>
```

Start with the default `'static'` mode until you are sure that most or all of your pages will be rendered on demand! This ensures that your site is as performant as possible, not relying on a server function to render static content.

The `'server'` output mode does not bring any additional functionality. It only switches the default rendering behavior.

### HTML streaming

With HTML streaming, a document is broken up into chunks, sent over the network in order, and rendered on the page in that order. Astro uses HTML streaming in on-demand rendering to send each component to the browser as it renders them. This makes sure the user sees your HTML as fast as possible, although network conditions can cause large documents to be downloaded slowly, and waiting for data fetches can block page rendering.

Features that modify the Response headers are only available at the page level. (You can't use them inside of components, including layout components.) By the time Astro runs your component code, it has already sent the Response headers and they cannot be modified.

### Cookies

A page or API endpoint rendered on demand can check, set, get, and delete cookies.

### Response

`Astro.response` is a standard `ResponseInit` object. It can be used to set the response status and headers.

### Astro.response.headers

You can set headers using the `Astro.response.headers` object:

```astro
---
export const prerender = false; // Not needed in 'server' mode

Astro.response.headers.set('Cache-Control', 'public, max-age=3600');
---
<html>
  <!-- Page here... -->
</html>
```

### Return a Response object

You can also return a `Response` object directly from any page using on-demand rendering either manually or with `Astro.redirect`.

### Request

`Astro.request` is a standard `Request` object. It can be used to get the `url`, `headers`, `method`, and even the body of the request.

You can access additional information from this object for pages that are not statically generated.

### Astro.request.headers

The headers for the request are available on `Astro.request.headers`. This works like the browser's `Request.headers`. It is a `Headers` object where you can retrieve headers such as the cookie.

### Astro.request.method

The HTTP method used in the request is available as `Astro.request.method`. This works like the browser's `Request.method`. It returns the string representation of the HTTP method used in the request.

```astro
---
export const prerender = false; // Not needed in 'server' mode

console.log(Astro.request.method) // GET (when navigated to in the browser)
---
```

### Server endpoints

A server endpoint, also known as an API route, is a special function exported from a `.js` or `.ts` file within the `src/pages/` folder. A powerful feature of server-side rendering on demand, API routes are able to securely execute code on the server.

The function takes an endpoint context and returns a `Response`.

## Environment variables

[Source · withastro/docs](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/environment-variables.mdx)

Astro gives you access to Vite's built-in environment variables support and includes some default environment variables for your project that allow you to access configuration values for your current project (e.g. `site`, `base`), whether your project is running in development or production, and more.

Astro also provides a way to use and organize your environment variables with type safety. It is available for use inside the Astro context (e.g. Astro components, routes and endpoints, UI framework components, middleware), and managed with a schema in your Astro configuration.

Astro uses Vite's built-in support for environment variables, which are statically replaced at build time, and lets you use any of its methods to work with them.

Note that while _all_ environment variables are available in server-side code, only environment variables prefixed with `PUBLIC_` are available in client-side code for security purposes.

In this example, `PUBLIC_ANYBODY` (accessible via `import.meta.env.PUBLIC_ANYBODY`) will be available in server or client code, while `SECRET_PASSWORD` (accessible via `import.meta.env.SECRET_PASSWORD`) will be server-side only.

`.env` files are not loaded inside configuration files.

### IntelliSense for TypeScript

By default, Astro provides a type definition for `import.meta.env` in `astro/client.d.ts`.

While you can define more custom env variables in `.env.[mode]` files, you may want to get TypeScript IntelliSense for user-defined env variables which are prefixed with `PUBLIC_`.

To achieve this, you can create an `env.d.ts` in `src/` to extend the global types and configure `ImportMetaEnv` like this:

```ts
interface ImportMetaEnv {
  readonly DB_PASSWORD: string;
  readonly PUBLIC_POKEAPI: string;
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### Default environment variables

`import.meta.env.MODE`: The mode your site is running in. This is `development` when running `astro dev` and `production` when running `astro build`.

`import.meta.env.PROD`: `true` if your site is running in production; `false` otherwise.

`import.meta.env.DEV`: `true` if your site is running in development; `false` otherwise. Always the opposite of `import.meta.env.PROD`.

`import.meta.env.BASE_URL`: The base URL your site is being served from. This is determined by the `base` config option.

`import.meta.env.SITE`: This is set to the `site` option specified in your project's `astro.config`.

Use them like any other environment variable.

```ts
const isProd = import.meta.env.PROD;
const isDev = import.meta.env.DEV;
```

### .env files

Environment variables can be loaded from `.env` files in your project directory.

Just create a `.env` file in the project directory and add some variables to it.

```ini
# This will only be available when run on the server!
DB_PASSWORD="foobar"

# This will be available everywhere!
PUBLIC_POKEAPI="https://pokeapi.co/api/v2"
```

You can also add `.production`, `.development` or a custom mode name to the filename itself (e.g `.env.testing`, `.env.staging`). This allows you to use different sets of environment variables at different times.

The `astro dev` and `astro build` commands default to `"development"` and `"production"` modes, respectively. You can run these commands with the `--mode` flag to pass a different value for `mode` and load the matching `.env` file.

This allows you to run the dev server or build your site connecting to different APIs:

```shell
    # Run the dev server connected to a "staging" API
    npx astro dev --mode staging

    # Build a site that connects to a "production" API with additional debug information
    npx astro build --devOutput

    # Build a site that connects to a "testing" API
    npx astro build --mode testing
```

For more on `.env` files, see the Vite documentation.

### In the Astro config file

Astro evaluates configuration files before it loads your other files. This means that you cannot use `import.meta.env` in `astro.config.mjs` to access environment variables that were set in `.env` files.

You can use `process.env` in a configuration file to access other environment variables, like those set by the CLI.

You can also use Vite's `loadEnv()` helper to manually load `.env` files.

`pnpm` does not allow you to import modules that are not directly installed in your project. If you are using `pnpm`, you will need to install `vite` to use the `loadEnv` helper.

```sh
pnpm add -D vite
```

### Using the CLI

You can also add environment variables as you run your project:

```shell
    PUBLIC_POKEAPI=https://pokeapi.co/api/v2 yarn run dev
```

### Getting environment variables

Environment variables in Astro are accessed with `import.meta.env`, using the `import.meta` feature added in ES2020, instead of `process.env`.

For example, use `import.meta.env.PUBLIC_POKEAPI` to get the `PUBLIC_POKEAPI` environment variable.

```js
// When import.meta.env.SSR === true
const data = await db(import.meta.env.DB_PASSWORD);

// When import.meta.env.SSR === false
const data = fetch(`${import.meta.env.PUBLIC_POKEAPI}/pokemon/squirtle`);
```

When rendering on demand, environment variables can be accessed at runtime based on the adapter being used. With most adapters you can access environment variables with `process.env`, but some adapters work differently. For the Deno adapter, you will use `Deno.env.get()`. See how to access the Cloudflare runtime to handle environment variables when using the Cloudflare adapter. Astro will first check the server environment for variables, and if they don't exist, Astro will look for them in `.env` files.

### Type-safe environment variables

The `astro:env` API lets you configure a type-safe schema for environment variables you have set. This allows you to indicate whether they should be available on the server or the client, and define their data type and additional properties.

Developing an adapter? See how to make an adapter compatible with `astro:env`.

### Define your schema

Types will be generated for you when running `astro dev` or `astro build`, but you can run `astro sync` to generate types only.

### Variable types

Public client variables: These variables end up in both your final client and server bundles, and can be accessed from both client and server through the `astro:env/client` module:

```js
   import { API_URL } from "astro:env/client";
```

By default, all secrets are validated whenever anything is imported from the `astro:env/server` module. This means, secrets may be validated even when they are not imported. You may need to pass dummy environment variables to satisfy this validation during the build.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- withastro/docs contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
