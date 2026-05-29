# Avrae: Swashbuckler dual-wield strike aliases

**Character:** Swashbuckler rogue, finesse weapons, Two-Weapon Fighting (adds Dex to off-hand damage).

Do **not** paste this whole file into Discord — it is too long and Discord will upload it as an attachment. Use the [Avrae Dashboard](https://avrae.io/dashboard/) instead.

---

## Dashboard setup (recommended)

1. Open [avrae.io/dashboard](https://avrae.io/dashboard/) → **Aliases** → **New Alias**
2. Create aliases using the table below
3. Copy the **entire** `*-workshop.txt` file into the code box (not `strike.drac2` alone)
4. **Create a new version** when changing code (Avrae does not edit in place) and set that version as **active**
5. Test in Discord

| Dashboard field | Alias 1 | Alias 2 | Test first |
|---------------|---------|---------|------------|
| **Name** | `strike` | `imove` | `striketest` |
| **Type** | **Embed** | **Embed** | **Embed** |
| **Paste this file** | [`strike-workshop.txt`](avrae/dashboard/strike-workshop.txt) | [`imove-workshop.txt`](avrae/dashboard/imove-workshop.txt) | [`strike-test-workshop.txt`](avrae/dashboard/strike-test-workshop.txt) |

### Critical: workshop embed format

Avrae workshop **Embed** aliases must use the [footer pattern](https://avrae.readthedocs.io/en/latest/aliasing/aliasing_tut.html) (same as `orc-relentless`). Paste the **entire** `*-workshop.txt` file, including the lines **after** `</drac2>`:

```text
embed
<drac2>
title = "My Title"
desc = "My description"
</drac2>
-title "{{title}}"
-desc "{{desc}}"
-color
-thumb
```

**Do not use `return '-title ...'`** in workshop embeds. The dashboard still evaluates `{{title}}` / `{{desc}}` in a footer template. If you `return` embed args from drac2 **and** that footer runs, you get:

1. `Error evaluating expression: title is not defined` (footer looked for `title` before you set it via `return`)
2. **Two identical embeds** (return output plus footer output)

Define variables named **`title`** and **`desc`** in drac2, then use the footer lines above. The full `strike` alias uses `embed_fields` and `embed_color` the same way — see [`strike-workshop.txt`](avrae/dashboard/strike-workshop.txt).

If you paste only the Python (from `strike.drac2`) **without** `embed`, `<drac2>`, and the footer, Avrae often **types and then shows nothing**.

The `*-workshop.txt` files are the exact bytes to paste. [`strike.drac2`](avrae/dashboard/strike.drac2) is logic-only for editing — **never paste it into the dashboard**.

### Workshop versions (important)

Avrae stores alias code as **versions**. Each fix needs a **new version**, then you mark that version as the one to use (active / default). Pasting into an old version or forgetting to activate the new one leaves Discord on broken code.

When you create a new version for `strike`:

1. Paste the **full** [`strike-workshop.txt`](avrae/dashboard/strike-workshop.txt) including the **four lines after** `</drac2>`.
2. Save the version and set it as **active**.

**Quick checks (new version each time, set active):**

| Alias | Paste file | Command | Expect |
|-------|------------|---------|--------|
| `strikebare` | [`strike-bare-workshop.txt`](avrae/dashboard/strike-bare-workshop.txt) | `!strikebare` | Bare OK (no sheet) |
| `striketest` | [`strike-test-workshop.txt`](avrae/dashboard/strike-test-workshop.txt) | `!striketest` | Strike test OK + character name |
| `strike` | [`strike-workshop.txt`](avrae/dashboard/strike-workshop.txt) | `!strike sa -ac 18 adv` | Full attack embed |

If `!strikebare` fails with `title is not defined`, the version body is not what you think (wrong active version or paste target). If `strikebare` works but `striketest` fails, `character()` is the problem.

### What not to include

- `!alias strike embed` (dashboard sets name/type)
- Markdown fences from this doc

### Quick test in Discord

1. Paste [`strike-test-workshop.txt`](avrae/dashboard/strike-test-workshop.txt) into a new Embed alias named `striketest`. Run `!striketest` — you should see **Strike test OK**.
2. If that works, replace code with [`strike-workshop.txt`](avrae/dashboard/strike-workshop.txt) and run:

```text
!strike
!strike -t Goblin1
!strike sa imm -t Goblin1 adv
!imove -t Goblin1
```

3. In Discord (with a character active):

```text
!test embed <drac2>return '-title "test" -desc "embed path works"'</drac2>
```

---

## Commands

| Command | What it does |
|--------|----------------|
| `!strike -t Goblin1 adv` | Both weapons; hit/miss vs combatant AC |
| `!strike sa -ac 15` | Both weapons; sneak on first attack that hits AC 15 |
| `!strike -t Goblin1 sa imm` | Both weapons + sneak + **Immolate** (on-hit fire in main-hand damage) |
| `!strike main -t Goblin1 imm` | Main hand only with Immolate |
| `!strike off -t Goblin1` | Off-hand only (bonus action) |
| `!strike psych sa -t Goblin1` | Single weapon by key |
| `!imove -t Goblin1` | Immolate **movement** fire when target moves willingly |

**Flags:** `sa` / `sneak` · `sa2` (sneak on off-hand only, if it hits) · `imm` / `immolate` · `adv` / `dis` · `-t <name>` · `-ac <number>`

**Sneak (`sa`):** Rolls to-hit first; sneak damage goes on the **first attack that hits** (main, then off). If both miss, no sneak. **`sa2`:** sneak only on off-hand if that attack hits.

**AC:** Use `-t` in combat (uses their AC), or `-ac 15` without combat, or both (`-t Boss -ac 17` overrides combat AC).

```text
!strike sa -ac 15
!strike -t Goblin1 sa
!strike sa -ac 16 adv
```

**Totals:** Dual wield shows **Total damage (hits)** with the total **bolded**. On a **critical hit**, the embed’s left accent bar turns red (`CRIT_EMBED_COLOR`). Otherwise blurple (`NORMAL_EMBED_COLOR`). Do not use bare `-color` or `ch.color` — both can send invalid values to Discord. Discord does not support red inline text in descriptions. Immolate movement damage is separate (`!imove`); it is not in the total.

### Without `-t` or `-ac`

No AC check — attacks are always treated as hits and damage is rolled. Useful for practice rolls; add `-ac` or `-t` for real hit/miss.

---

## CONFIG (edit in `strike.drac2`)

- `WEAPONS` — bonuses and damage (defaults match your numbers)
- `SNEAK_DICE` — set to `0` to auto-scale from Rogue level (6d6 at level 11+)
- `CRIT_ON` — `20`, or `19` with Champion etc.
- `USE_SHEET_DEX` — `False` uses fixed +14/+12; `True` uses Dex + prof + weapon `bonus` as magic only
- `immolate_dice()` — Immolate scaling (Booming Blade–style fire)

---

## Alias 1: `strike`

**Dashboard:** Name `strike`, Type **Embed**

**Copy from:** `prp/avrae/dashboard/strike.drac2`

<!-- COPY BOUNDARY: strike — start at line 1 of strike.drac2, end at last line (return statement) -->

---

## Alias 2: `imove`

**Dashboard:** Name `imove`, Type **Embed**

**Copy from:** `prp/avrae/dashboard/imove.drac2`

<!-- COPY BOUNDARY: imove — entire imove.drac2 file -->

---

## Optional snippet (Dashboard → Snippets)

Short enough to paste in Discord if you prefer:

```text
!snippet sa -d {{"6d6" if character().levels.get("Rogue",0)>=11 else "5d6" if character().levels.get("Rogue",0)>=9 else "4d6" if character().levels.get("Rogue",0)>=7 else "3d6" if character().levels.get("Rogue",0)>=5 else "2d6"}} -f "Sneak Attack (Swashbuckler)|Once per turn; no advantage needed if you are alone with the target within 5 ft."
```

Or add the same body via Dashboard → Snippets, name `sa`.

---

## Local test harness (before pasting)

A small Python harness validates workshop files without Discord. It cannot run real Draconic or your D&D Beyond sheet, but it catches many paste issues early.

**Setup (once):**

```powershell
cd D:\repos\dnd-things
pip install -r requirements-dev.txt
```

**Validate all workshop aliases:**

```powershell
python -m prp.avrae.tools.harness
```

**Validate one file with simulated args** (like `!strike sa -ac 18 adv`):

```powershell
python -m prp.avrae.tools.harness prp/avrae/dashboard/strike-workshop.txt --args sa -ac 18 adv
```

**Static checks only** (no code execution):

```powershell
python -m prp.avrae.tools.harness --static-only
```

**Run unit tests:**

```powershell
pytest
```

| Check | What it does |
|-------|----------------|
| Structure | `embed`, `<drac2>`, `</drac2>`; warns if footer conflicts with `return` |
| Characters | Rejects em dashes, `ch.color`, duplicate `-color` |
| Body tokens | Rejects `{{`, `}}`, `<drac2>`, `</drac2>` inside the drac2 body (incl. comments) — these are evaluated by Avrae before the code runs |
| Colour | Embed colour in 0–16777215 |
| Smoke run | Mocks `character()`, `vroll()`, `argparse()`, `combat()`; runs alias logic |
| Output | `-title`, description length, single `-color` in result string |

Source: [`prp/avrae/tools/harness.py`](avrae/tools/harness.py), [`mocks.py`](avrae/tools/mocks.py).

---

## Troubleshooting (typing, then nothing)

**Most common cause:** pasted `strike.drac2` without `embed` + `<drac2>` wrappers. Use `strike-workshop.txt` instead.

| Symptom | Likely cause |
|---------|----------------|
| Typing, then nothing | Missing `embed` line; or alias type not **Embed** |
| `!imove` → "no choices to select from" | Wrong alias type (not Embed), or name clash |
| Error in channel | Draconic error — read the message |
| Nothing + no error | Second step never ran `!embed` (format issue above) |
| Huge damage (e.g. `11d6`, `21d8`) on normal hits | Old crit bug: `2` + `1d6` was concatenated as `21d6`. Re-paste `strike-workshop.txt` (uses `multiply_dice`) |
| `embeds.0.color` / message too long (twice) | Duplicate `-color` in dashboard (extra lines under `</drac2>`). Re-paste full `strike-workshop.txt` once. |
| `invalid syntax` | Footer lines mixed with `return`, or stray text outside the workshop file. Re-paste the **full** `*-workshop.txt`. |
| `title is not defined` | Footer uses `{{title}}` but drac2 never sets `title = ...`. Use footer pattern; do not use `return` for embeds. |
| `title is not defined` (drac2 *does* set `title`) | An Avrae token (`{{...}}` or a `<drac2>`/`</drac2>` tag) appears **inside the drac2 body, even in a `#` comment**. The templating pass evaluates it before the code runs. Remove the token from comments. The harness now rejects this. |
| `title is not defined` + **two** identical embeds | `return` in drac2 **plus** footer `{{title}}` both ran. Re-paste `strike-test-workshop.txt` (no `return`). |
| Two embeds, no error | Duplicate alias name (`!alias list`) — user alias and workshop both named `striketest`. Rename one. |

### See errors in Discord

1. **Confirm a character is active**
   ```text
   !test {{character().name}}
   ```
   If that fails, run `!character` and select your sheet first.

2. **Run a minimal test** (proves Draconic + embed work)
   ```text
   !test return '-title "OK" -desc "Draconic works"'
   ```

3. **Do not use `traceback`** — Draconic has no `traceback` module. `err(..., pm_user=True)` only PMs a traceback when Avrae catches an **uncaught** error; calling `err()` yourself from `except` replaces the real error and the DM is usually useless.

4. **Debug without try/except** — temporarily add at the top of the alias:
   ```python
   return '-title "debug" -desc "alias reached line 1"'
   ```
   Remove it once you see the embed. Or use `!test <drac2>ch = character()\nreturn ch.name</drac2>`.

5. **Quick visible error** — `err("something broke")` shows a channel message only.

5. **`!test` snippets** — test one line at a time:
   ```text
   !test {{vroll("1d20+14")}}
   !test <drac2>
   ch = character()
   return ch.name
   </drac2>
   ```

### Workshop / collection checklist

- Dashboard → **My Subscriptions** — your **ShadowWorld** collection should appear (your own work is usually auto-subscribed; if not, subscribe from the collection page).
- `!alias list` — confirm `strike` is listed.
- Re-paste code from `strike.drac2` after edits and **Save** in the dashboard.

### Common silent-failure causes

| Cause | Fix |
|-------|-----|
| No active character | `!character` → pick sheet |
| `"sa" in a` on argparse (old code) | Use `&ARGS&` loop (fixed in current `strike.drac2`) |
| Exception in embed alias | `try`/`except` or `err()` as above |
| Name clash with another alias | `!alias list` — rename if duplicated |

---

## Tests (manual)

- [ ] `!strike -t <target>` — both attacks, separate hit lines
- [ ] `!strike main sa imm -t <target> adv` — sneak + Immolate on main only
- [ ] Crit on off-hand only — off-hand dice doubled, sneak not doubled twice
- [ ] `!strike sa` (no `-t`) — damage rolls without AC check
- [ ] `!imove -t <target>` after movement
- [ ] Rogue level 9 vs 11 — sneak dice 5 vs 6 if `SNEAK_DICE = 0`
