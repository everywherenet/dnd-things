import { emitWorkshop } from './generator/emitWorkshop';
import { loadConfig, saveConfig } from './storage/persistence';
import { mountAttacksPanel } from './ui/attacksPanel';
import { mountExportPanel } from './ui/exportPanel';
import { mountFeatsPanel } from './ui/featsPanel';
import { mountImportPanel } from './ui/importPanel';
import { AppStore } from './ui/store';
import './styles.css';

const config = loadConfig();
let initialScript = '';
try {
  initialScript = emitWorkshop(config);
} catch {
  initialScript = '';
}

const store = new AppStore({
  config,
  script: initialScript,
  lastGenerated: initialScript,
  scriptDirty: false,
});

store.subscribe((state) => {
  saveConfig(state.config);
  updateSidebarChip(state.config.character.name, state.config.character.classLevel);
});

const tabButtons = document.querySelectorAll<HTMLButtonElement>('[data-tab]');
const panels = document.querySelectorAll<HTMLElement>('[data-panel]');

function navigateTo(name: string): void {
  tabButtons.forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
  panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
}

tabButtons.forEach((tab) => {
  tab.addEventListener('click', () => navigateTo(tab.dataset.tab!));
});

function updateSidebarChip(name: string, classLevel: number): void {
  const nameEl = document.getElementById('sidebar-char-name');
  const levelEl = document.getElementById('sidebar-char-level');
  if (nameEl) nameEl.textContent = name || 'Character';
  if (levelEl) levelEl.textContent = `Level ${classLevel}`;
}

document.getElementById('btn-generate-script')?.addEventListener('click', () => {
  try {
    const script = emitWorkshop(store.getState().config);
    store.markGenerated(script);
  } catch {
    // Export panel surfaces generation errors
  }
  navigateTo('export');
});

mountImportPanel(document.querySelector('[data-panel="import"]')!, store, navigateTo);
mountAttacksPanel(document.querySelector('[data-panel="attacks"]')!, store);
mountFeatsPanel(document.querySelector('[data-panel="feats"]')!, store);
mountExportPanel(document.querySelector('[data-panel="export"]')!, store);

updateSidebarChip(config.character.name, config.character.classLevel);
