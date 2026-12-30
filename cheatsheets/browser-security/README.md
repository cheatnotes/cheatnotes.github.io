# XSS Prevention

## Rendering text

### Separate text from markup

An application can receive the same title through a form, an API, or saved browser state. The safe rendering choice depends on where that value goes. For a plain label, create a text node or assign textContent.

```javascript
function renderTitle(element, title) {
  element.textContent = String(title);
}
```

### Template output

Use the template engine’s default escaping. Keep user values out of inline scripts, event handlers, and stylesheet source. If a field is supposed to be plain text, it should still look like plain text after a save and reload.

## Context checklist

| Destination | How to handle a value |
|---|---|
| Text inside an element | Use textContent |
| Form input | Set the value property |
| Link | Parse the URL and enforce allowed protocols and origins |
| Rich text | Apply a maintained HTML sanitizer with a narrow policy |
| Style | Map a choice to predefined classes |
| Script | Load structured data separately from executable code |

### Same-origin links

For internal navigation, parse the destination relative to the current page and reject unexpected origins before assigning it.

```javascript
function internalLink(link, value) {
  const url = new URL(value, location.href);
  if (url.protocol !== 'https:' || url.origin !== location.origin)
    throw new Error('Expected a local HTTPS link');
  link.href = url.href;
}
```

## Messaging and embedded content

### Cross-window messages

At the receiving end, compare the sender’s origin to an exact trusted origin. Check the sending window when known. Validate the message type and fields before passing any text to a rendering function.

### Uploaded media

Treat active formats such as SVG and HTML differently from ordinary raster images. For plain image previews, use an approved image format and isolate user-controlled documents from the application origin.

## Release review

Verify that ordinary punctuation, multilingual labels, and formatted text survive a round trip. Add regression tests for saved previews and error messages. Consider a restrictive Content Security Policy as a second layer alongside safe rendering.

[OWASP output handling reference](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
