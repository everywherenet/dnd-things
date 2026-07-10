import type { AppStore } from './store';

const FEAT_CARDS = [
  {
    id: 'feat-twf',
    field: 'twoWeaponFighting' as const,
    title: 'Two-Weapon Fighting',
    blurb: 'Enables dual-wield sequencing. Discord flags: both, twf, dual, main, off.',
    input: 'checkbox' as const,
  },
  {
    id: 'feat-sneak',
    field: 'sneakAttack' as const,
    title: 'Sneak Attack',
    blurb: 'First-hit sneak dice. Discord flags: sa, sa2, sneak.',
    input: 'checkbox' as const,
  },
  {
    id: 'feat-smite',
    field: 'divineSmite' as const,
    title: 'Divine Smite',
    blurb: 'Radiant smite on first hit. Discord flags: smite, sm, plus slot level.',
    input: 'checkbox' as const,
  },
  {
    id: 'feat-swash',
    field: 'swashbucklerNote' as const,
    title: 'Swashbuckler note',
    blurb: 'Informational embed note only; no extra roll logic.',
    input: 'checkbox' as const,
  },
] as const;

export function mountFeatsPanel(root: HTMLElement, store: AppStore): void {
  root.innerHTML = `
    <section class="panel feats-panel">
      <h2>Feats &amp; Logic</h2>
      <p class="muted">Toggle features baked into your workshop embed. Rolls still happen in Discord via Avrae.</p>
      <div class="feat-bento">
        ${FEAT_CARDS.map(
          (c) => `
          <article class="feat-card" data-feat-card="${c.id}">
            <header class="feat-card-header">
              <h3>${c.title}</h3>
              <label class="feat-toggle">
                <input type="checkbox" id="${c.id}" />
                <span class="feat-toggle-ui" aria-hidden="true"></span>
              </label>
            </header>
            <p class="feat-blurb">${c.blurb}</p>
          </article>
        `,
        ).join('')}
        <article class="feat-card feat-card-wide">
          <header class="feat-card-header">
            <h3>Max smite slot</h3>
          </header>
          <label>Slot level cap
            <input type="number" id="max-smite-slot" min="1" max="5" />
          </label>
          <p class="feat-blurb">Used when smite is enabled; e.g. <code>!alias smite 2</code>.</p>
        </article>
      </div>
    </section>
  `;

  const twf = root.querySelector<HTMLInputElement>('#feat-twf')!;
  const sneak = root.querySelector<HTMLInputElement>('#feat-sneak')!;
  const smite = root.querySelector<HTMLInputElement>('#feat-smite')!;
  const swash = root.querySelector<HTMLInputElement>('#feat-swash')!;
  const maxSlot = root.querySelector<HTMLInputElement>('#max-smite-slot')!;

  let syncing = false;

  store.subscribe((state) => {
    syncing = true;
    const f = state.config.feats;
    twf.checked = f.twoWeaponFighting;
    sneak.checked = f.sneakAttack;
    smite.checked = f.divineSmite;
    swash.checked = f.swashbucklerNote;
    maxSlot.value = String(f.maxSmiteSlot);
    syncing = false;
  });

  const onChange = (): void => {
    if (syncing) return;
    store.updateFeats({
      twoWeaponFighting: twf.checked,
      sneakAttack: sneak.checked,
      divineSmite: smite.checked,
      swashbucklerNote: swash.checked,
      maxSmiteSlot: Math.min(5, Math.max(1, Number(maxSlot.value) || 1)),
    });
  };

  root.querySelectorAll('input').forEach((el) => {
    el.addEventListener('input', onChange);
    el.addEventListener('change', onChange);
  });
}
