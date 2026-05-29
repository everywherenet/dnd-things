---
name: avrae-aliases
description: Build, validate, and deploy Avrae Discord aliases, snippets, and Embed aliases without the common Draconic/dashboard pitfalls. Use when creating or editing an Avrae alias, snippet, embed, .drac2 or workshop file, or when the user mentions Avrae, Draconic, drac2, the avrae.io dashboard, or the error "title is not defined".
---

# Avrae aliases, snippets, and embeds

Build Avrae commands that work the first time by following one fixed structure, validating locally, then deploying as a new active dashboard version.

## Command types

- **Alias** — a custom command run as `!name`. An *Embed alias* renders a rich box (title/description/fields).
- **Snippet** — augments a roll, attack, save, or check (its text is added as arguments).

Decide the type first; the dashboard "type" must match the code structure.

## Workflow

Copy this checklist and track progress:

```
- [ ] 1. Choose type (alias vs snippet) and Embed vs plain
- [ ] 2. Write all logic in a SINGLE <drac2> block (use a template below)
- [ ] 3. Add footer substitution lines AFTER </drac2>
- [ ] 4. Validate locally with the harness (must report OK, zero ERRORs)
- [ ] 5. Create a NEW dashboard version, paste the FULL file, set it ACTIVE
- [ ] 6. Test in Discord
```

## Embed alias template (the golden pattern)

One drac2 block sets variables; the footer lines pull them with `{{...}}`:

```
embed
<drac2>
# Comments here must contain NO Avrae tokens (see Critical rules, point 2).
title = "..."
desc = "..."
fields = ' -f "Name|Value"'   # optional; pre-built -f flags as a string
</drac2>
-title "{{title}}"
-desc "{{desc}}"
{{fields}}
```

Omit the `{{fields}}` line if there are none. Colour is optional — leave `-color` out entirely unless you actually need it (see Critical rules, point 4).

## Snippet template

A snippet is just argument fragments — no embed wrapper, no drac2 block required:

```
-d {{"2d6" if character().levels.get("Rogue",0) >= 5 else "1d6"}} -f "Sneak Attack|Once per turn."
```

## Critical rules (each one maps to a classic failure)

1. **Use exactly one `<drac2>` block.** Variables do NOT carry between separate drac2 blocks. Set everything in one block, then reference it with `{{var}}` in the footer lines that follow `</drac2>`.
2. **Never write Avrae tokens inside the drac2 body — not even in `#` comments.** The templating pass evaluates `{{...}}` and scans for `<drac2>` / `</drac2>` over the RAW text *before* Python treats `#` as a comment. A stray `{{title}}` in a comment throws `title is not defined`; a stray `</drac2>` closes the block early. (Arg tokens like `&ARGS&` are fine.)
3. **Do not mix module-level `return` with footer lines.** For embeds, use the footer pattern and no top-level `return`. Doing both yields `title is not defined` and/or two duplicate embeds.
4. **Colour, if present, must be an integer 0–16777215, and appear once.** Simplest is to omit `-color`. Never use `ch.color`.
5. **No em dashes** anywhere — use an ASCII hyphen.
6. **Deploy = new version + set it active.** Avrae stores code as versions; pasting into an old version or forgetting to activate the new one leaves Discord running broken code.

## Validate before pasting (required)

The repo ships a local harness that mocks the Avrae runtime and catches structure, token, and colour errors that Discord would otherwise surface live.

Run from the `avrae-aliases/` directory:

```
pip install -r requirements-dev.txt
python -m prp.avrae.tools.harness path/to/your-workshop.txt --args <simulated args>
python -m pytest
```

Fix every ERROR before deploying. An "Avrae token in drac2 body" error means rule 2 was violated — remove the token.

## Deploy to the dashboard

1. avrae.io/dashboard → Aliases (or Snippets) → your command → **New version**
2. Paste the **entire** workshop file, including all footer lines after `</drac2>`
3. Set the new version **active**
4. In Discord, confirm a character is active (`!character`), then run `!yourcommand`

## For users who are not in Cursor

A skill cannot run for them. Give them three things: the **workshop file** (the exact bytes to paste), the **Critical rules** list above, and optionally the **harness** as a standalone check (`python -m prp.avrae.tools.harness file.txt`). The `.drac2` logic-only file is for editing and is never pasted into the dashboard.

## Resources

- Error-to-cause table, scope details, and Draconic API notes: [reference.md](reference.md)
- Worked example (Swashbuckler strike): `avrae-aliases/prp/avrae-swashbuckler-strike.md`
- Local validator: `avrae-aliases/prp/avrae/tools/harness.py`
