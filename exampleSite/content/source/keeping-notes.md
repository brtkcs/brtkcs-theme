---
title: "Writing a source post"
slug: "writing-a-source-post"
date: 2026-11-02
summary: "Sources is the section for technical posts: how-tos, tools, setups. This post is one, and it shows what the section offers: this summary box, a table of contents, code blocks with a copy button, tags and a closing callout."
callout: "The closing callout: one sentence the reader should take away."
tags: ["writing", "markdown", "example"]
---

## The front matter

A source post lives in `content/source/` (or in any folder with the `source` type). Besides the usual `title`, `date`, `slug` and `tags`, it takes two optional fields:

```yaml
summary: "Shown in a box above the text and in the section lists."
callout: "Shown in a box below the text."
```

The summary box above this text and the callout box at the bottom come from exactly these two lines. Without them the post starts and ends with the plain text.

## Headings and the table of contents

Posts longer than about 400 words with `##` or `###` headings get a table of contents beside the text on wide screens. It highlights the heading currently in view. The levels it lists are set in `hugo.toml`:

```toml
[markup.tableOfContents]
  startLevel = 2
  endLevel = 3
```

### Slugs

Keep the `slug` ASCII: lower-case letters, digits and hyphens. The title may hold any character; the address stays readable in every tool that handles it.

### Dates

The date decides the order in every list and the year and month in the address, if `[permalinks]` uses them, like the example site does.

## Code

Fenced code blocks are highlighted, with a copy button in the top corner. The script that does this loads only on pages that have code.

```bash
# find every note that mentions a word
rg -i "backup" ~/notes
```

Inline code like `hugo server` uses the same monospace face as the rest of the interface.

## Tables and quotes

Markdown tables get a light frame and aligned columns. They suit short comparisons better than long prose:

| Field | Where it shows | Required |
|---|---|---|
| `summary` | box above the text, section lists | no |
| `callout` | box below the text | no |
| `tags` | below the title, tag pages, tag map | no |

A plain blockquote, without a callout type, stays a quotation:

> Write it so that the next reader can follow it without asking you.

Use it for quotations; for notes, tips and warnings, the callouts of the research section read better and work here too.

## Tags

Tags link related posts across sections. Each tag gets a page with its posts, and the tag overview draws them as a map: posts and tags as nodes, coloured by section. A post's own small map sits at its end.

## Translations

A post can have a translation beside it with the language code in the file name: `keeping-notes.md` and `keeping-notes.hu.md`. When a translation exists, the header shows the language switch for that page. This post has a Hungarian version.

## Sharing

At the end of each post a share button opens the system's share menu on mobile and copies the link on desktop.
