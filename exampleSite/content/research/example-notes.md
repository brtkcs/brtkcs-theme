---
title: "Research notes in callouts"
slug: "research-notes-in-callouts"
date: 2026-08-20
description: "The research section writes notes as a series of callouts. This note shows every callout type the theme styles."
tags: ["research", "markdown", "example"]
---

> [!summary] **Summary**
>
> A research note is a series of callouts, each a Markdown blockquote with a type: `> [!summary]`. The research section sets them in its own monospace face (JetBrains Mono) with framed boxes. In other sections the same syntax gives lighter boxes.

> [!info] **How to write one**
>
> ```markdown
> > [!info] **Background**
> >
> > - Lists, `code` and **bold** work inside.
> ```
>
> The bold first line is the box title. Without it the title comes from the type, in the page language: this box would read "Details".

> [!success] **Own remarks**
>
> `success` is for conclusions and reflections.

> [!note] **Note**
>
> `note`, `tip`, `important`, `warning` and `caution` are the GitHub alert types; they work in every section.

> [!tip] **Tip**
>
> The syntax is the same as in Obsidian and on GitHub, so notes move between them unchanged.

> [!warning] **Warning**
>
> Unknown types still render, with the neutral frame.

> [!links] **Related**
>
> - [Writing a source post](../../../../source/2026/11/writing-a-source-post/)

> [!quote] **Sources**
>
> - Hugo documentation, *Blockquote render hooks*, gohugo.io.

> [!todo] **Next steps**
>
> - Replace this example with real notes.
