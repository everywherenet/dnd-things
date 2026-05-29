# Avrae aliases — reference

Detailed background for the `avrae-aliases` skill. Read this when a command misbehaves or when you need API specifics.

## How Avrae evaluates an alias

Avrae transforms the raw alias text in one pass before running the resulting command:

- `{{ code }}` — Draconic expression; replaced by its value (cast to str). `None` is removed.
- `{ diceexpr }` — dice roll; replaced by the result (errors become `0`).
- `<drac2> ... </drac2>` — multi-line Draconic block; replaced by its `return` value (or nothing).
- `&ARGS&`, `&1&`, `&*&`, `%1%`, `%*%` — argument substitutions.

Two consequences that cause most bugs:

1. Substitution happens over the **raw text**, so tokens hidden in `#` comments inside a drac2 block are still evaluated/scanned. Keep `{{`, `}}`, `<drac2>`, and `</drac2>` out of the drac2 body.
2. A single Draconic scope is shared from a drac2 block to the `{{...}}` lines that follow it, but relying on multiple separate drac2 blocks to share variables is unreliable — use one block.

## Error → cause table

| Discord error / symptom | Likely cause | Fix |
|---|---|---|
| `title is not defined` (and drac2 never sets `title`) | Footer uses `{{title}}` but no `title = ...` | Use the footer pattern; set `title`/`desc` in the block |
| `title is not defined` (and drac2 *does* set `title`) | An Avrae token sits inside the drac2 body, often in a `#` comment | Remove `{{...}}` / `</drac2>` from the body and comments |
| `title is not defined` + two identical embeds | `return` in drac2 **plus** footer lines both ran | Remove the `return`; use only the footer pattern |
| `embeds.0.color: int value should be <= 16777215` | Colour value out of range, or multiple `-color` | Omit `-color`, or set a single int 0–16777215 |
| `Message is too long, malformed, or empty` | Malformed embed args (often a colour/quote/footer issue) | Re-validate with the harness; simplify the footer |
| Huge dice (e.g. `21d6`) on normal hits | String concatenation like `"2" + "1d6"` | Build dice with a multiplier helper, not concatenation |
| `invalid syntax` | Footer lines mixed into drac2, or stray text | Re-paste the full workshop file |
| Typing, then nothing | Missing `embed` line, or dashboard type not Embed | Include `embed` first line; set type to Embed |
| Two embeds, no error | Duplicate command name (user + workshop) | `!alias list`; rename one |

## Useful Draconic API

- `character()` → `AliasCharacter`: `.name`, `.levels.total_level`, `.levels.get("Rogue", 0)`, `.prof_bonus`, `.dexterity.mod`.
- `argparse(&ARGS&)` → `ParsedArguments`: `.last("t")`, `.get("t")`, `.adv(boolwise=True)` (returns tribool / -1,0,1,2).
- `combat()` → may be `None`; `.get_combatant(name)` → has `.name`, `.ac`.
- `vroll("1d20+5")` → roll object with `.total` and `.full` (string breakdown).
- Iterate args with `for raw in &ARGS&:` for flag parsing; avoid `"flag" in argparse_result`.

## Snippets

- Snippets attach to roll commands; their body is parsed as arguments (`-d`, `-f`, `-b`, etc.).
- `{{...}}` works in snippets too; keep them short. Add via the dashboard Snippets section or `!snippet name body`.

## Versions and deployment

- Each edit needs a **new version** that is then set **active**. There is no in-place edit.
- The `*-workshop.txt` file is the exact bytes to paste. A separate `.drac2` file (logic-only) is for editing and must never be pasted.

## Local harness

Source: `avrae-aliases/prp/avrae/tools/harness.py`, mocks in `mocks.py`.

| Check | What it does |
|---|---|
| Structure | Requires `embed`, `<drac2>`, `</drac2>`; warns if footer conflicts with `return` |
| Body tokens | Rejects `{{`, `}}`, `<drac2>`, `</drac2>` inside the drac2 body (incl. comments) |
| Characters | Rejects em dashes, `ch.color`, duplicate `-color` |
| Colour | Embed colour must be 0–16777215 |
| Smoke run | Mocks `character()`, `vroll()`, `argparse()`, `combat()` and runs the logic |
| Output | Checks `-title`, description length, and a single `-color` in the result |

Run it from `avrae-aliases/`:

```
python -m prp.avrae.tools.harness                                  # validate all *-workshop.txt
python -m prp.avrae.tools.harness file-workshop.txt --args sa -ac 18 adv
python -m prp.avrae.tools.harness --static-only                    # skip execution
python -m pytest
```
