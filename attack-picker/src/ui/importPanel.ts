import { emitWorkshop } from '../generator/emitWorkshop';
import { fetchCharacter, parsePastedCharacterJson } from '../import/fetchCharacter';
import type { MapDdbResult } from '../import/mapDdbToConfig';
import { mapDdbToConfig } from '../import/mapDdbToConfig';
import { parseDdbUrl } from '../import/parseDdbUrl';
import type { AppStore } from './store';

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function mountImportPanel(
  root: HTMLElement,
  store: AppStore,
  navigateTo: (tab: string) => void,
): void {
  root.innerHTML = `
    <section class="panel import-panel">
      <div class="import-hero">
        <p class="import-eyebrow">Grimoire entry</p>
        <h2 class="import-title text-display-lg">Forge your character scripts</h2>
        <p class="import-lead">
          Paste your D&amp;D Beyond character URL to pre-fill attacks and feats, then refine in Attack Builder.
        </p>
      </div>

      <div class="import-url-row">
        <label class="import-url-label">
          <span class="material-symbols-outlined" aria-hidden="true">link</span>
          <input type="url" id="ddb-url" placeholder="https://www.dndbeyond.com/characters/..." />
        </label>
        <button type="button" class="btn-primary" id="btn-fetch-ddb">
          <span class="material-symbols-outlined" aria-hidden="true">bolt</span>
          Fetch Character
        </button>
      </div>
      <p class="import-disclaimer">
        <span class="material-symbols-outlined" aria-hidden="true">info</span>
        Character must be set to &quot;Public&quot; in D&amp;D Beyond settings.
      </p>

      <details class="import-paste-fallback">
        <summary>Paste character JSON (fallback)</summary>
        <textarea id="ddb-paste-json" rows="6" placeholder="Paste character-service JSON response…"></textarea>
        <button type="button" class="btn-secondary" id="btn-parse-json">Parse JSON</button>
      </details>

      <div id="import-preview" class="import-preview hidden" role="region" aria-label="Import preview"></div>

      <div class="toolbar import-actions">
        <button type="button" class="btn-primary" id="btn-continue-attacks">Continue to Attack Builder</button>
      </div>
    </section>
  `;

  const urlInput = root.querySelector<HTMLInputElement>('#ddb-url')!;
  const btnFetch = root.querySelector<HTMLButtonElement>('#btn-fetch-ddb')!;
  const pasteArea = root.querySelector<HTMLTextAreaElement>('#ddb-paste-json')!;
  const btnParseJson = root.querySelector<HTMLButtonElement>('#btn-parse-json')!;
  const previewEl = root.querySelector<HTMLDivElement>('#import-preview')!;
  const btnContinue = root.querySelector<HTMLButtonElement>('#btn-continue-attacks')!;

  let pendingImport: MapDdbResult | null = null;

  const showPreview = (result: MapDdbResult, sourceLabel: string): void => {
    pendingImport = result;
    const { config, warnings } = result;
    const warnHtml =
      warnings.length === 0
        ? '<p class="muted">No warnings.</p>'
        : `<ul class="import-warnings">${warnings.map((w) => `<li>${escapeHtml(w.message)}</li>`).join('')}</ul>`;

    previewEl.classList.remove('hidden');
    previewEl.innerHTML = `
      <h3>Import preview (${escapeHtml(sourceLabel)})</h3>
      <dl class="import-preview-dl">
        <dt>Character</dt><dd>${escapeHtml(config.character.name)} (level ${config.character.classLevel})</dd>
        <dt>Weapons</dt><dd>${config.weapons.length}</dd>
        <dt>Spell attacks</dt><dd>${config.spells.length}</dd>
        <dt>Feats</dt><dd>${escapeHtml(
          [
            config.feats.sneakAttack ? 'Sneak' : '',
            config.feats.divineSmite ? 'Smite' : '',
            config.feats.twoWeaponFighting ? 'TWF' : '',
            config.feats.swashbucklerNote ? 'Swash' : '',
          ]
            .filter(Boolean)
            .join(', ') || 'none',
        )}</dd>
      </dl>
      ${warnHtml}
      <div class="toolbar">
        <button type="button" class="btn-primary" id="btn-import-confirm">Confirm import</button>
        <button type="button" class="btn-secondary" id="btn-import-cancel">Cancel</button>
      </div>
    `;

    previewEl.querySelector('#btn-import-confirm')!.addEventListener('click', () => {
      if (!pendingImport) return;
      const alias = store.getState().config.character.aliasName;
      const merged = {
        ...pendingImport.config,
        character: {
          ...pendingImport.config.character,
          aliasName: alias || pendingImport.config.character.aliasName,
        },
      };
      store.replaceConfig(merged);
      try {
        const script = emitWorkshop(merged);
        store.markGenerated(script);
      } catch {
        // Export tab will show errors on regenerate
      }
      pendingImport = null;
      previewEl.classList.add('hidden');
      previewEl.innerHTML = '';
      navigateTo('attacks');
    });

    previewEl.querySelector('#btn-import-cancel')!.addEventListener('click', () => {
      pendingImport = null;
      previewEl.classList.add('hidden');
      previewEl.innerHTML = '';
    });
  };

  const showError = (message: string): void => {
    previewEl.classList.remove('hidden');
    previewEl.innerHTML = `<p class="validation-banner validation-error">${escapeHtml(message)}</p>`;
    pendingImport = null;
  };

  btnFetch.addEventListener('click', async () => {
    const parsed = parseDdbUrl(urlInput.value);
    if (!parsed.ok) {
      showError(parsed.error);
      return;
    }
    btnFetch.disabled = true;
    btnFetch.textContent = 'Fetching…';
    const result = await fetchCharacter(parsed.characterId);
    btnFetch.disabled = false;
    btnFetch.innerHTML =
      '<span class="material-symbols-outlined" aria-hidden="true">bolt</span> Fetch Character';
    if (!result.ok) {
      showError(result.error);
      return;
    }
    const mapped = mapDdbToConfig(
      result.data.data,
      store.getState().config.character.aliasName,
    );
    showPreview(mapped, `character ${parsed.characterId}`);
  });

  btnParseJson.addEventListener('click', () => {
    const result = parsePastedCharacterJson(pasteArea.value);
    if (!result.ok) {
      showError(result.error);
      return;
    }
    const mapped = mapDdbToConfig(
      result.data.data,
      store.getState().config.character.aliasName,
    );
    showPreview(mapped, 'pasted JSON');
  });

  btnContinue.addEventListener('click', () => navigateTo('attacks'));
}
