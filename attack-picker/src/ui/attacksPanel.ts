import { formatWeaponPreview, scriptPreviewTail } from '../export/exportManifest';
import type { BuilderConfig } from '../models/buildConfig';
import type { SpellAttack, WeaponAttack } from '../models/attacks';
import { createId } from '../models/buildConfig';
import type { AppStore } from './store';

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function weaponCard(w: WeaponAttack, selected: boolean): string {
  return `
    <article class="attack-list-card ${selected ? 'selected' : ''}" data-weapon-card="${escapeAttr(w.id)}" tabindex="0" role="button">
      <div class="attack-list-card-head">
        <h4>${escapeHtml(w.label)}</h4>
        <span class="chip chip-hand">${escapeHtml(w.hand)}</span>
      </div>
      <p class="attack-list-damage mono">${escapeHtml(formatWeaponPreview(w))}</p>
      <p class="attack-list-meta muted mono">${escapeHtml(w.key)} · to-hit +${w.toHitBonus}</p>
    </article>
  `;
}

function spellCard(s: SpellAttack, selected: boolean): string {
  const mod = s.damageMod >= 0 ? `+${s.damageMod}` : String(s.damageMod);
  const dmg = `${s.damageDice}${mod} ${s.damageType}`;
  return `
    <article class="attack-list-card ${selected ? 'selected' : ''}" data-spell-card="${escapeAttr(s.id)}" tabindex="0" role="button">
      <div class="attack-list-card-head">
        <h4>${escapeHtml(s.label)}</h4>
        <span class="chip chip-spell">spell</span>
      </div>
      <p class="attack-list-damage mono">${escapeHtml(dmg)}</p>
      <p class="attack-list-meta muted mono">${escapeHtml(s.key)} · to-hit +${s.toHitBonus}</p>
    </article>
  `;
}

function weaponForm(w: WeaponAttack): string {
  return `
    <div class="field-grid">
      <label>Key <input data-w-id="${escapeAttr(w.id)}" data-f="key" value="${escapeAttr(w.key)}" /></label>
      <label>Label <input data-w-id="${escapeAttr(w.id)}" data-f="label" value="${escapeAttr(w.label)}" /></label>
      <label>Hand
        <select data-w-id="${escapeAttr(w.id)}" data-f="hand">
          <option value="main" ${w.hand === 'main' ? 'selected' : ''}>main</option>
          <option value="off" ${w.hand === 'off' ? 'selected' : ''}>off</option>
        </select>
      </label>
      <label>To-hit bonus <input type="number" data-w-id="${escapeAttr(w.id)}" data-f="toHitBonus" value="${w.toHitBonus}" /></label>
      <label>Damage die <input data-w-id="${escapeAttr(w.id)}" data-f="damageDie" value="${escapeAttr(w.damageDie)}" /></label>
      <label>Damage mod <input type="number" data-w-id="${escapeAttr(w.id)}" data-f="damageMod" value="${w.damageMod}" /></label>
      <label>Extra dice <input data-w-id="${escapeAttr(w.id)}" data-f="extraDice" value="${escapeAttr(w.extraDice)}" /></label>
      <label>Damage type <input data-w-id="${escapeAttr(w.id)}" data-f="damageType" value="${escapeAttr(w.damageType)}" /></label>
    </div>
    <button type="button" class="btn-danger" data-remove-w-id="${escapeAttr(w.id)}">Remove weapon</button>
  `;
}

function spellForm(s: SpellAttack): string {
  return `
    <div class="field-grid">
      <label>Key <input data-s-id="${escapeAttr(s.id)}" data-f="key" value="${escapeAttr(s.key)}" /></label>
      <label>Label <input data-s-id="${escapeAttr(s.id)}" data-f="label" value="${escapeAttr(s.label)}" /></label>
      <label>To-hit bonus <input type="number" data-s-id="${escapeAttr(s.id)}" data-f="toHitBonus" value="${s.toHitBonus}" /></label>
      <label>Damage dice <input data-s-id="${escapeAttr(s.id)}" data-f="damageDice" value="${escapeAttr(s.damageDice)}" /></label>
      <label>Damage mod <input type="number" data-s-id="${escapeAttr(s.id)}" data-f="damageMod" value="${s.damageMod}" /></label>
      <label>Damage type <input data-s-id="${escapeAttr(s.id)}" data-f="damageType" value="${escapeAttr(s.damageType)}" /></label>
    </div>
    <button type="button" class="btn-danger" data-remove-s-id="${escapeAttr(s.id)}">Remove spell</button>
  `;
}

function listSignature<T extends { id: string }>(items: T[]): string {
  return items.map((i) => i.id).join('|');
}

export function mountAttacksPanel(root: HTMLElement, store: AppStore): void {
  root.innerHTML = `
    <section class="panel attacks-panel">
      <div class="attacks-layout">
        <div class="attacks-main">
          <h2>Attack Builder</h2>
          <div class="toolbar">
            <button type="button" class="btn-secondary" id="add-weapon">Add weapon</button>
            <button type="button" class="btn-secondary" id="add-spell">Add spell attack</button>
          </div>
          <div id="damage-preview" class="damage-preview hidden" aria-live="polite"></div>
          <div id="weapons-list" class="attack-card-grid"></div>
          <div id="spells-list" class="attack-card-grid"></div>
        </div>
        <aside class="attacks-script-preview" aria-label="Script preview">
          <h3 class="section-title">Logic preview</h3>
          <pre id="script-snippet" class="script-snippet mono"></pre>
        </aside>
      </div>
    </section>
    <dialog id="attack-edit-dialog" class="attack-edit-dialog">
      <form method="dialog" class="attack-edit-form">
        <header class="attack-edit-header">
          <h3 id="attack-edit-title">Edit attack</h3>
          <button type="button" class="btn-icon" id="attack-edit-close" aria-label="Close">
            <span class="material-symbols-outlined">close</span>
          </button>
        </header>
        <div id="attack-edit-body"></div>
        <footer class="toolbar">
          <button type="submit" class="btn-primary">Done</button>
        </footer>
      </form>
    </dialog>
  `;

  const weaponsList = root.querySelector<HTMLElement>('#weapons-list')!;
  const spellsList = root.querySelector<HTMLElement>('#spells-list')!;
  const damagePreview = root.querySelector<HTMLElement>('#damage-preview')!;
  const scriptSnippet = root.querySelector<HTMLElement>('#script-snippet')!;
  const dialog = root.querySelector<HTMLDialogElement>('#attack-edit-dialog')!;
  const editBody = root.querySelector<HTMLElement>('#attack-edit-body')!;
  const editTitle = root.querySelector<HTMLElement>('#attack-edit-title')!;

  let weaponSig = '';
  let spellSig = '';
  let selectedWeaponId: string | null = null;
  let selectedSpellId: string | null = null;

  const updateDamagePreview = (config: BuilderConfig): void => {
    if (selectedWeaponId) {
      const w = config.weapons.find((x) => x.id === selectedWeaponId);
      if (w) {
        damagePreview.classList.remove('hidden');
        damagePreview.innerHTML = `<strong class="mono">${escapeHtml(w.label)}</strong> — ${escapeHtml(formatWeaponPreview(w))}`;
        return;
      }
    }
    damagePreview.classList.add('hidden');
    damagePreview.innerHTML = '';
  };

  const updateScriptSnippet = (): void => {
    const script = store.getState().script || store.getState().lastGenerated;
    scriptSnippet.textContent = scriptPreviewTail(script, 20) || '(Generate script from sidebar to preview)';
  };

  const openEditor = (kind: 'weapon' | 'spell', id: string): void => {
    const { weapons, spells } = store.getState().config;
    if (kind === 'weapon') {
      const w = weapons.find((x) => x.id === id);
      if (!w) return;
      editTitle.textContent = `Edit weapon: ${w.label}`;
      editBody.innerHTML = weaponForm(w);
    } else {
      const s = spells.find((x) => x.id === id);
      if (!s) return;
      editTitle.textContent = `Edit spell: ${s.label}`;
      editBody.innerHTML = spellForm(s);
    }
    dialog.showModal();
  };

  const render = (): void => {
    const { weapons, spells } = store.getState().config;
    weaponsList.innerHTML =
      weapons.length === 0
        ? '<p class="muted">No weapons yet.</p>'
        : `<h3 class="section-title">Weapons</h3>${weapons.map((w) => weaponCard(w, w.id === selectedWeaponId)).join('')}`;
    spellsList.innerHTML =
      spells.length === 0
        ? ''
        : `<h3 class="section-title">Spell attacks</h3>${spells.map((s) => spellCard(s, s.id === selectedSpellId)).join('')}`;
    weaponSig = listSignature(weapons);
    spellSig = listSignature(spells);
    updateDamagePreview(store.getState().config);
    updateScriptSnippet();
  };

  store.subscribe((state) => {
    const nextWeaponSig = listSignature(state.config.weapons);
    const nextSpellSig = listSignature(state.config.spells);
    if (nextWeaponSig !== weaponSig || nextSpellSig !== spellSig) {
      render();
    } else {
      updateDamagePreview(state.config);
    }
    if (state.script !== scriptSnippet.dataset.lastScript) {
      scriptSnippet.dataset.lastScript = state.script;
      updateScriptSnippet();
    }
  });

  root.querySelector('#attack-edit-close')!.addEventListener('click', () => dialog.close());

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const weaponCardEl = target.closest<HTMLElement>('[data-weapon-card]');
    const spellCardEl = target.closest<HTMLElement>('[data-spell-card]');

    if (weaponCardEl?.dataset.weaponCard) {
      selectedWeaponId = weaponCardEl.dataset.weaponCard;
      selectedSpellId = null;
      render();
      openEditor('weapon', selectedWeaponId);
      return;
    }
    if (spellCardEl?.dataset.spellCard) {
      selectedSpellId = spellCardEl.dataset.spellCard;
      selectedWeaponId = null;
      render();
      openEditor('spell', selectedSpellId);
      return;
    }

    if (target.id === 'add-weapon') {
      const weapons = [...store.getState().config.weapons];
      const w: WeaponAttack = {
        id: createId(),
        key: `w${weapons.length + 1}`,
        label: 'New weapon',
        hand: 'main',
        toHitBonus: 5,
        damageDie: '1d8',
        damageMod: 3,
        extraDice: '0',
        damageType: 'slashing',
      };
      weapons.push(w);
      store.updateConfig({ weapons });
      openEditor('weapon', w.id);
    }
    if (target.id === 'add-spell') {
      const spells = [...store.getState().config.spells];
      const s: SpellAttack = {
        id: createId(),
        key: `s${spells.length + 1}`,
        label: 'New spell',
        toHitBonus: 5,
        damageDice: '1d10',
        damageMod: 0,
        damageType: 'fire',
      };
      spells.push(s);
      store.updateConfig({ spells });
      openEditor('spell', s.id);
    }
    const removeWeaponId = target.dataset.removeWId;
    if (removeWeaponId) {
      const weapons = store.getState().config.weapons.filter((w) => w.id !== removeWeaponId);
      store.updateConfig({ weapons });
      dialog.close();
    }
    const removeSpellId = target.dataset.removeSId;
    if (removeSpellId) {
      const spells = store.getState().config.spells.filter((s) => s.id !== removeSpellId);
      store.updateConfig({ spells });
      dialog.close();
    }
  });

  root.addEventListener('input', (event) => {
    const el = event.target as HTMLInputElement | HTMLSelectElement;
    const weaponId = el.dataset.wId;
    if (weaponId) {
      const field = el.dataset.f as keyof WeaponAttack;
      const weapons = [...store.getState().config.weapons];
      const idx = weapons.findIndex((w) => w.id === weaponId);
      if (idx < 0) return;
      const row = { ...weapons[idx] };
      if (field === 'toHitBonus' || field === 'damageMod') {
        (row[field] as number) = Number(el.value) || 0;
      } else if (field === 'hand') {
        row.hand = el.value as 'main' | 'off';
      } else {
        (row[field] as string) = el.value;
      }
      weapons[idx] = row;
      store.updateConfig({ weapons });
      return;
    }
    const spellId = el.dataset.sId;
    if (spellId) {
      const field = el.dataset.f as keyof SpellAttack;
      const spells = [...store.getState().config.spells];
      const idx = spells.findIndex((s) => s.id === spellId);
      if (idx < 0) return;
      const row = { ...spells[idx] };
      if (field === 'toHitBonus' || field === 'damageMod') {
        (row[field] as number) = Number(el.value) || 0;
      } else {
        (row[field] as string) = el.value;
      }
      spells[idx] = row;
      store.updateConfig({ spells });
    }
  });

  render();
}
