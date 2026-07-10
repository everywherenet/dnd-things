# Attack Picker - Avrae Workshop Generator

Browser-based configurator that builds **Avrae Embed workshop scripts** for paste into your own [Avrae dashboard workshop](https://avrae.io/dashboard/workshop).

## Quick start

```bash
cd attack-picker
npm install
npm run dev
```

Open the local URL (usually `http://localhost:5173`). Use **Import** to fetch a public D&D Beyond character or enter details manually, then refine in **Attack Builder** and **Feats**. On **Export**, review the editable script preview, then use **Copy** or **Save**.

## D&D Beyond import

1. Set your character sheet to **Public** in D&D Beyond settings.
2. On **Import**, paste a URL like `https://www.dndbeyond.com/characters/{id}` and click **Fetch Character**.
3. Review the preview and warnings, then **Confirm import** to replace the current builder config.
4. Adjust to-hit and damage mods in Attack Builder if needed (JSON often does not include final bonuses).

**Local dev:** `npm run dev` proxies `/api/ddb` to `character-service.dndbeyond.com` (see `vite.config.ts`) so fetch works without CORS.

**Static deploy:** If fetch fails (no proxy), expand **Paste character JSON** and paste the full response from the character service API.

```http
GET https://character-service.dndbeyond.com/character/v5/character/{id}?includeCustomItems=true
```

## Deploy to Avrae

1. Open [avrae.io/dashboard/workshop](https://avrae.io/dashboard/workshop)
2. **New Alias** - type **Embed** - choose a name (match the alias field in Export, e.g. `strike`)
3. Paste the **entire** workshop script from Copy or the saved `.txt` file
4. Save as a **new version** and set that version **active**
5. In Discord (with a character active):

```text
!strike
!strike sa -ac 15
!strike sa -ac 15 adv
!strike main
!strike off
!strike both
!strike psych fire
!strike smite 2 -ac 18
```

Replace `strike` with your alias name.

## Discord flags (runtime)

| Flag | Effect |
|------|--------|
| `both`, `twf`, `dual` | Main + off-hand (when TWF enabled) |
| `main`, `off` | Single hand |
| Weapon/spell keys | Roll specific attacks (e.g. `psych`, `fire`) |
| `sa`, `sneak` | Sneak Attack on first hit |
| `sa2` | Sneak on off-hand only if it hits |
| `smite`, `sm` | Divine Smite on first hit (when enabled) |
| Slot number after smite | Smite spell slot level (e.g. `smite 2`) |
| `adv`, `dis` | Advantage / disadvantage |
| `-t <name>` | Target combatant AC |
| `-ac <n>` | Manual AC |

## Character config (baked into generated script)

- **Weapons** - main/off hand, to-hit, damage dice, extra dice, damage type
- **Spell attacks** - to-hit spell entries with damage dice
- **Crit threshold** - 20 (default) or 19-20 (Champion)
- **Sneak Attack** - auto dice from Rogue level on Avrae sheet, or manual override
- **Divine Smite** - max slot level; radiant dice on first hit
- **Two-Weapon Fighting** - dual-wield sequencing and bonus-action note
- **Use sheet Dex** - derive to-hit from `character().dexterity.mod + prof`

## Editable export preview

The Export tab script textarea is **editable**. Tweak embed notes or fix labels before Copy/Save. Validation re-runs on edit (debounced). **Regenerate** rebuilds from builder config (confirms if you edited manually). **Reset edits** restores the last generated version.

Manual script edits are not persisted across reload - use Copy/Save to keep them.

## Validation

In-browser rules mirror the Python harness in `avrae-aliases/prp/avrae/tools/harness.py`:

- Must start with `embed`
- Single `<drac2>` block; no `{{...}}` tokens inside drac2 (even in comments)
- Footer pattern: `-title`, `-desc`, `{{embed_fields}}`
- No em dashes, no `ch.color`

Local smoke test on generated output:

```bash
cd avrae-aliases
python -m prp.avrae.tools.harness path/to/your-workshop.txt --args sa -ac 15
```

## Tests

```bash
cd attack-picker
npm test
```

Includes a Swashbuckler preset parity test that runs the Python harness against generated output.

## Swashbuckler preset

The default loadout matches the weapon stats from `avrae-aliases/prp/avrae/dashboard/strike-workshop.txt` (psych + fire dual wield, sneak, TWF). Labels use generic placeholders; regenerate after customising.

## Relationship to strike alias

The hand-maintained [strike-workshop.txt](../avrae-aliases/prp/avrae/dashboard/strike-workshop.txt) remains the reference implementation. Attack Picker generalises that logic (spells, smite, configurable crit, dynamic weapon keys). Immolate/`!imove` is not included in the generator MVP.

## Out of scope (MVP)

- Multi-character archive / recent imports
- Per-attack ability stacker (feats are global in the embed)
- Extended feat library beyond TWF, Sneak, Smite, Swashbuckler note
- Spell slot tracking
- Save-based spells
- In-browser dice rolling (rolls happen in Discord via Avrae)
