---
title: "Keeping notes in plain text"
slug: "keeping-notes-in-plain-text"
date: 2026-11-02
summary: "Plain text outlives every note app. This example post shows the summary box, headings with a table of contents, code, a list and a closing callout."
callout: "The closing callout of a post: one sentence to take away."
tags: ["notes", "plain-text", "example"]
---

## Why plain text

Every note app promises to keep your thoughts safe, and most of them keep that promise for a few years. Then the company changes direction, the export button turns out to produce something only the next version of the same app can read, and a decade of notes becomes a migration project. Plain text does not have this problem. A file written today can be opened by any editor on any system in twenty years, and it can be searched, versioned and backed up with tools that already exist.

This post is an example for the theme. It is long enough to show the table of contents beside the text, it has headings on two levels, and it uses the summary and closing callout fields of the source section.

## A simple layout

Keep one folder per topic and one file per note. The file name is the title, written in lower case with hyphens. Dates go into the file, not the name, so that renaming a note never breaks a link.

### Folders

A handful of folders is enough: inbox, projects, reference and archive. Anything that does not fit goes to the inbox and gets sorted once a week.

### Links

Link notes with relative paths. They keep working when the whole folder moves to another machine, and every static site generator understands them.

## Tools that help

A good editor, a search tool and version control cover almost everything:

- an editor with Markdown highlighting
- `ripgrep` for full-text search
- `git` for history and backups

```bash
# find every note that mentions a word
rg -i "backup" ~/notes
```

## What to avoid

Avoid features that only one program understands: proprietary embeds, database views and special link formats. They are pleasant on the first day and a burden on the last. If a feature cannot be expressed in plain Markdown, consider whether the note really needs it.

## Closing thought

Notes are for the future reader, who is usually yourself. Write them so that this reader can open them without installing anything first.
