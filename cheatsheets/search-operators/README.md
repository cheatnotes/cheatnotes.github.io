# Search Operators

> [!NOTE]
> Defensive edition adapted from the supplied security material.

## Find the right document

Start with the title or a distinctive phrase from a public manual. Add one restriction at a time so you can see which condition removes useful results.

| Goal | Example query |
| --- | --- |
| Keep words together | `"Python tutorial"` |
| Limit results to documentation | `site:docs.python.org "list comprehensions"` |
| Search for alternatives | `"vector graphics" OR "raster graphics"` |
| Exclude an unrelated meaning | `jaguar habitat -car` |
| Look for a document format | `filetype:pdf "linear algebra" syllabus` |
| Look for a title phrase | `intitle:"calculus" exercises` |

## Refine a search

Suppose you want an explanation of Python dictionaries. Search for `Python dictionaries`, then use `site:docs.python.org "mapping types"`. If the quoted wording is too restrictive, remove the quotes and keep the domain filter.

## Check the source

Read the page title, publisher, version and revision date. Check the document itself before quoting a search snippet. Save the URL and a short note about which question it answered. Avoid entering private identifiers or confidential text into a search engine.
