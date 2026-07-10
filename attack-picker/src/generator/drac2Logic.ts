/** Generic combat logic shell - constants injected above this block in generated output. */
export const DRAC2_LOGIC = `
def esc_embed(s):
    return str(s).replace('"', "'")

def fmt_dmg(dmg):
    s = esc_embed(dmg)
    if len(s) > 140:
        return "**" + str(dmg.total) + "** (roll breakdown omitted)"
    return "**" + str(dmg.total) + "** - " + s

def sneak_count(ch):
    if SNEAK_DICE:
        return SNEAK_DICE
    rl = ch.levels.get("Rogue", 0) or ch.levels.get("rogue", 0)
    if not rl:
        rl = CLASS_LEVEL
    return max(0, int((rl + 1) / 2))

def smite_dice_count(slot):
    if slot < 1:
        slot = 1
    if slot > MAX_SMITE_SLOT:
        slot = MAX_SMITE_SLOT
    n = 2 + slot - 1
    if n > 5:
        n = 5
    return n

def tohit_roll(ch, bonus, adv_n, dis_n):
    if USE_SHEET_DEX:
        bonus = ch.dexterity.mod + ch.prof_bonus + bonus
    if adv_n and dis_n:
        adv_n = 0
        dis_n = 0
    if adv_n == 1:
        return vroll("2d20kh1+" + str(bonus))
    if dis_n == -1:
        return vroll("2d20kl1+" + str(bonus))
    return vroll("1d20+" + str(bonus))

def nat_from_tohit(tohit):
    if tohit == None:
        return 1
    s = tohit.full
    start = s.find("(")
    if start < 0:
        return 1
    end = s.find(")", start)
    chunk = s[start+1:end]
    nums = []
    num = ""
    for c in chunk:
        if c.isdigit():
            num = num + c
        else:
            if num:
                nums.append(int(num))
                num = ""
    if num:
        nums.append(int(num))
    if nums:
        return max(nums)
    return 1

def multiply_dice(dice_str, mult):
    if mult <= 1:
        return dice_str
    s = str(dice_str).strip().lower()
    if s == "0" or s == "":
        return s
    d = s.find("d")
    if d < 1:
        return dice_str
    n = int(s[:d])
    return str(n * mult) + s[d:]

def roll_weapon_damage(w, crit, sneak_dice, smite_n):
    m = 2 if crit else 1
    extra = multiply_dice(w["extra"], m) + "[" + w["dtype"] + "]"
    parts = [multiply_dice(w["die"], m), str(w["mod"]), extra]
    if sneak_dice:
        parts.append(str(sneak_dice * m) + "d6")
    if smite_n:
        parts.append(str(smite_n * m) + "d8[radiant]")
    return vroll("+".join(parts))

def roll_spell_damage(s, crit, sneak_dice, smite_n):
    m = 2 if crit else 1
    parts = [multiply_dice(s["dice"], m)]
    if s["mod"]:
        parts.append(str(s["mod"]))
    parts.append("[" + s["dtype"] + "]")
    if sneak_dice:
        parts.append(str(sneak_dice * m) + "d6")
    if smite_n:
        parts.append(str(smite_n * m) + "d8[radiant]")
    return vroll("+".join(parts))

def one_weapon_attack(ch, w, ac_val, adv_n, dis_n, crit_on):
    tohit = tohit_roll(ch, w["bonus"], adv_n, dis_n)
    nat = nat_from_tohit(tohit)
    nat20 = nat >= 20
    hit = True
    if ac_val != None:
        hit = nat20 or tohit.total >= ac_val
    crit = hit and nat >= crit_on
    return {"tohit": tohit, "nat": nat, "crit": crit and hit, "hit": hit}

def one_spell_attack(ch, s, ac_val, adv_n, dis_n, crit_on):
    tohit = tohit_roll(ch, s["bonus"], adv_n, dis_n)
    nat = nat_from_tohit(tohit)
    nat20 = nat >= 20
    hit = True
    if ac_val != None:
        hit = nat20 or tohit.total >= ac_val
    crit = hit and nat >= crit_on
    return {"tohit": tohit, "nat": nat, "crit": crit and hit, "hit": hit}

def resolve_key(key):
    if key in WEAPONS:
        w = WEAPONS[key]
        return (w["hand"], "weapon", w, key)
    if key in SPELLS:
        s = SPELLS[key]
        return ("spell", "spell", s, key)
    return None

a = argparse(&ARGS&)
ch = character()
T = ""
D = ""
F = ""
sneak_total = sneak_count(ch) if SNEAK_ENABLED else 0

mode = "both"
sneak = 0
sneak_off = 0
smite = 0
smite_slot = 1
explicit_keys = []
for raw in &ARGS&:
    k = str(raw).lower()
    if k in WEAPONS or k in SPELLS:
        explicit_keys.append(k)
    elif k in ("both", "twf", "dual"):
        mode = "both"
    elif k in ("main", "1"):
        mode = "main"
    elif k in ("off",):
        mode = "off"
    elif k in ("sa", "sneak"):
        sneak = 1
    elif k == "sa2":
        sneak_off = 1
    elif SMITE_ENABLED and k in ("smite", "sm"):
        smite = 1
    elif SMITE_ENABLED and smite and k.isdigit():
        smite_slot = int(k)

adv_n = a.adv()
dis_n = 0
if adv_n == -1:
    dis_n = -1
    adv_n = 0

c = combat()
tname = a.last("t")
target = c.get_combatant(tname) if c and tname else None
ac_val = None
ac_raw = a.last("ac")
if ac_raw != None and str(ac_raw) != "":
    ac_val = int(ac_raw)
elif target:
    ac_val = target.ac

attacks = []
if explicit_keys:
    for key in explicit_keys:
        r = resolve_key(key)
        if r:
            attacks.append(r)
elif mode == "both" and TWF_ENABLED:
    if DEFAULT_MAIN:
        attacks.append(resolve_key(DEFAULT_MAIN))
    if DEFAULT_OFF:
        attacks.append(resolve_key(DEFAULT_OFF))
elif mode == "main" and DEFAULT_MAIN:
    attacks.append(resolve_key(DEFAULT_MAIN))
elif mode == "off" and DEFAULT_OFF:
    attacks.append(resolve_key(DEFAULT_OFF))
elif DEFAULT_MAIN:
    attacks.append(resolve_key(DEFAULT_MAIN))

attacks = [a for a in attacks if a != None]

sneak_left = sneak_total if (sneak or sneak_off) and SNEAK_ENABLED else 0
sneak_used = 0
sneak_on_hand = None
smite_pool = smite_dice_count(smite_slot) if smite and SMITE_ENABLED else 0
smite_used = 0
smite_on_hand = None
lines = []
any_hit = 0
any_crit = 0
total_damage = 0
damage_parts = []

for atk in attacks:
    hand_key = atk[0]
    kind = atk[1]
    data = atk[2]
    label = data["label"]
    sd = 0
    sm = 0

    if kind == "weapon":
        r = one_weapon_attack(ch, data, ac_val, adv_n, dis_n, CRIT_ON)
        dmg = None
        if r["hit"]:
            if sneak_left > 0:
                give_sa = 0
                if sneak_off and hand_key == "off":
                    give_sa = 1
                elif sneak and not sneak_off:
                    give_sa = 1
                if give_sa:
                    sd = sneak_left
                    sneak_on_hand = hand_key
                    sneak_used = sneak_total
                    sneak_left = 0
            if smite_pool > 0 and smite_used == 0:
                sm = smite_pool
                smite_on_hand = hand_key
                smite_used = smite_pool
            dmg = roll_weapon_damage(data, r["crit"], sd, sm)
    else:
        r = one_spell_attack(ch, data, ac_val, adv_n, dis_n, CRIT_ON)
        dmg = None
        if r["hit"]:
            if sneak_left > 0 and sneak and not sneak_off:
                sd = sneak_left
                sneak_on_hand = "spell"
                sneak_used = sneak_total
                sneak_left = 0
            if smite_pool > 0 and smite_used == 0:
                sm = smite_pool
                smite_on_hand = "spell"
                smite_used = smite_pool
            dmg = roll_spell_damage(data, r["crit"], sd, sm)

    if r["hit"] and not any_hit:
        any_hit = 1
    if r["crit"] and not any_crit:
        any_crit = 1

    if r["crit"]:
        hit_txt = "CRIT"
    elif r["hit"]:
        hit_txt = "Hit"
    else:
        hit_txt = "Miss"
    if sneak_used and sneak_on_hand == hand_key:
        hit_txt = hit_txt + " + Sneak Attack"
    if smite_used and smite_on_hand == hand_key:
        hit_txt = hit_txt + " + Smite"

    hand_label = hand_key
    line = "**" + label + "** (" + hand_label + "): " + esc_embed(r["tohit"]) + " - " + hit_txt
    if r["hit"] and dmg:
        line = line + "\\nDamage: " + fmt_dmg(dmg)
        total_damage = total_damage + dmg.total
        damage_parts.append(label + " " + str(dmg.total))
    lines.append(line)

T = ch.name + " - Attack"
if len(attacks) > 1:
    T = T + "s"
if any_crit:
    T = T + " (critical!)"

D = "\\n\\n".join(lines)
if total_damage:
    breakdown = ""
    if len(damage_parts) > 1:
        breakdown = " (" + " + ".join(damage_parts) + ")"
    D = D + "\\n\\n**Total damage (hits):** **" + str(total_damage) + "**" + breakdown
if TWF_ENABLED:
    D = D + "\\n\\n*Off-hand uses a bonus action (Two-Weapon Fighting).*"

if target:
    D = "**Target:** " + target.name + " (AC " + str(ac_val) + ")\\n\\n" + D
elif ac_val != None:
    if tname:
        tlabel = esc_embed(tname)
    else:
        tlabel = "AC " + str(ac_val)
    D = "**Target:** " + tlabel + " (AC " + str(ac_val) + ")\\n\\n" + D

if (sneak or sneak_off) and sneak_total and SNEAK_ENABLED:
    if sneak_used:
        if sneak_on_hand:
            hand_note = str(sneak_on_hand)
        else:
            hand_note = "one hit"
        F = F + ' -f "Sneak Attack|+' + str(sneak_used) + 'd6 on ' + hand_note + ' (first hit with sa; finesse, once/turn)."'
    else:
        F = F + ' -f "Sneak Attack|No qualifying hit - no sneak damage."'

if SWASHBUCKLER_NOTE and SNEAK_ENABLED:
    F = F + ' -f "Swashbuckler|You can Sneak Attack in melee without advantage if no creature other than your target is within 5 ft of you and you do not have disadvantage.*"'

if smite and SMITE_ENABLED:
    if smite_used:
        F = F + ' -f "Divine Smite|+' + str(smite_used) + 'd8 radiant on ' + str(smite_on_hand) + ' (slot level ' + str(smite_slot) + ')."'
    else:
        F = F + ' -f "Divine Smite|No qualifying hit - smite not applied."'

if any_crit:
    F = F + ' -f "Critical|Damage dice doubled; flat modifiers not doubled."'

title = esc_embed(T)
desc = esc_embed(D)
if len(desc) > 4000:
    desc = desc[:3990] + "\\n...(truncated)"
embed_fields = F
`.trim();
