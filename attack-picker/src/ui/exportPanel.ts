import { buildExportManifest } from '../export/exportManifest';
import { defaultWorkshopFilename, emitWorkshop } from '../generator/emitWorkshop';
import { staticValidate } from '../validator/workshopRules';
import type { AppStore } from './store';

function debounce<T extends (...args: never[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderManifestHtml(manifest: ReturnType<typeof buildExportManifest>): string {
  const featList =
    manifest.feats.length === 0
      ? '<li class="muted">None enabled</li>'
      : manifest.feats.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  const attackList =
    manifest.attacks.length === 0
      ? '<li class="muted">No attacks</li>'
      : manifest.attacks
          .map(
            (a) =>
              `<li><span class="mono">${escapeHtml(a.key)}</span> — ${escapeHtml(a.label)}<br/><span class="muted">${escapeHtml(a.damageSummary)}</span></li>`,
          )
          .join('');

  return `
    <div class="export-manifest-block">
      <h3 class="section-title">Manifest</h3>
      <dl class="manifest-dl">
        <dt>Active alias</dt>
        <dd><code>!${escapeHtml(manifest.alias)}</code></dd>
        <dt>Lines / characters</dt>
        <dd>${manifest.lineCount} / ${manifest.charCount}</dd>
      </dl>
      <h4>Feats</h4>
      <ul class="manifest-list">${featList}</ul>
      <h4>Attacks</h4>
      <ul class="manifest-list">${attackList}</ul>
    </div>
  `;
}

export function mountExportPanel(root: HTMLElement, store: AppStore): void {
  root.innerHTML = `
    <section class="panel export-panel">
      <h2>Export</h2>
      <div class="export-layout">
        <div id="export-manifest" class="export-manifest" aria-label="Export manifest"></div>
        <div class="export-script-col">
          <label class="script-label">Alias name
            <input type="text" id="export-alias" placeholder="strike" />
          </label>
          <div class="toolbar">
            <button type="button" class="btn-secondary" id="btn-regenerate">Regenerate</button>
            <button type="button" class="btn-secondary" id="btn-reset-script">Reset edits</button>
            <a class="btn-primary" id="btn-avrae-dashboard" href="https://avrae.io/dashboard/workshop" target="_blank" rel="noopener">
              Open Avrae Dashboard
            </a>
          </div>
          <div id="validation-banner" class="validation-banner" role="status"></div>
          <label class="script-label">Workshop script (editable)
            <textarea id="script-preview" class="script-preview-area" spellcheck="false" rows="24"></textarea>
          </label>
          <div class="toolbar">
            <button type="button" class="btn-primary" id="btn-copy" disabled>Copy Script</button>
            <button type="button" class="btn-secondary" id="btn-save" disabled>Save</button>
            <span id="copy-toast" class="toast hidden">Copied!</span>
          </div>
          <details class="deploy-checklist">
            <summary>Deploy checklist</summary>
            <ol>
              <li>New Alias → type <strong>Embed</strong> → name matches alias above</li>
              <li>Paste entire script → save as <strong>new version</strong> → set <strong>active</strong></li>
              <li>Test in Discord: <code>!youralias</code>, <code>!youralias sa -ac 15 adv</code></li>
            </ol>
          </details>
        </div>
      </div>
    </section>
  `;

  const manifestEl = root.querySelector<HTMLDivElement>('#export-manifest')!;
  const aliasInput = root.querySelector<HTMLInputElement>('#export-alias')!;
  const textarea = root.querySelector<HTMLTextAreaElement>('#script-preview')!;
  const banner = root.querySelector<HTMLDivElement>('#validation-banner')!;
  const btnCopy = root.querySelector<HTMLButtonElement>('#btn-copy')!;
  const btnSave = root.querySelector<HTMLButtonElement>('#btn-save')!;
  const btnRegenerate = root.querySelector<HTMLButtonElement>('#btn-regenerate')!;
  const btnReset = root.querySelector<HTMLButtonElement>('#btn-reset-script')!;
  const toast = root.querySelector<HTMLSpanElement>('#copy-toast')!;

  let validationReport = staticValidate('');

  const refreshManifest = (): void => {
    const state = store.getState();
    const manifest = buildExportManifest(state.config, textarea.value);
    manifestEl.innerHTML = renderManifestHtml(manifest);
  };

  const updateValidation = (): void => {
    validationReport = staticValidate(textarea.value);
    const errors = validationReport.issues.filter((i) => i.level === 'error');
    const warns = validationReport.issues.filter((i) => i.level === 'warn');

    if (!textarea.value.trim()) {
      banner.className = 'validation-banner validation-error';
      banner.textContent = 'Script is empty — click Regenerate or Generate Script in the sidebar.';
    } else if (errors.length) {
      banner.className = 'validation-banner validation-error';
      banner.textContent = errors.map((e) => e.message).join(' | ');
    } else if (warns.length) {
      banner.className = 'validation-banner validation-warn';
      banner.textContent = `OK with warnings: ${warns.map((w) => w.message).join(' | ')}`;
    } else {
      banner.className = 'validation-banner validation-ok';
      banner.textContent = 'Validation passed — ready to copy or save.';
    }

    const enabled = validationReport.ok && textarea.value.trim().length > 0;
    btnCopy.disabled = !enabled;
    btnSave.disabled = !enabled;
    refreshManifest();
  };

  const debouncedValidate = debounce(updateValidation, 300);

  const regenerate = (force = false): void => {
    const state = store.getState();
    if (!force && state.scriptDirty) {
      const ok = window.confirm('Replace manual edits with a freshly generated script?');
      if (!ok) return;
    }
    try {
      const script = emitWorkshop(state.config);
      store.markGenerated(script);
      textarea.value = script;
      updateValidation();
    } catch (err) {
      banner.className = 'validation-banner validation-error';
      banner.textContent = err instanceof Error ? err.message : String(err);
      btnCopy.disabled = true;
      btnSave.disabled = true;
    }
  };

  store.subscribe((state) => {
    aliasInput.value = state.config.character.aliasName;
    if (textarea.value !== state.script) {
      textarea.value = state.script;
    }
    updateValidation();
  });

  aliasInput.addEventListener('input', () => {
    store.updateCharacter({ aliasName: aliasInput.value.trim() || 'attack' });
  });

  textarea.addEventListener('input', () => {
    store.setScript(textarea.value);
    debouncedValidate();
  });

  btnRegenerate.addEventListener('click', () => regenerate(true));
  btnReset.addEventListener('click', () => {
    const state = store.getState();
    if (state.lastGenerated) {
      store.markGenerated(state.lastGenerated);
      textarea.value = state.lastGenerated;
      updateValidation();
    }
  });

  btnCopy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(textarea.value);
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2000);
  });

  btnSave.addEventListener('click', () => {
    const filename = defaultWorkshopFilename(aliasInput.value || 'attack');
    const blob = new Blob([textarea.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  });

  regenerate(false);
}

export function regenerateFromConfig(store: AppStore): void {
  try {
    const script = emitWorkshop(store.getState().config);
    store.markGenerated(script);
  } catch {
    // Export panel shows generation errors on regenerate
  }
}
