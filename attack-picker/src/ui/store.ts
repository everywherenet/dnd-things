import type { BuilderConfig } from '../models/buildConfig';
import type { CharacterConfig, FeatConfig } from '../models/character';

export type AppState = {
  config: BuilderConfig;
  script: string;
  lastGenerated: string;
  scriptDirty: boolean;
};

export type AppListener = (state: AppState) => void;

export class AppStore {
  private state: AppState;
  private listeners = new Set<AppListener>();

  constructor(initial: AppState) {
    this.state = initial;
  }

  getState(): AppState {
    return this.state;
  }

  subscribe(listener: AppListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  updateConfig(patch: Partial<BuilderConfig>): void {
    this.state = {
      ...this.state,
      config: { ...this.state.config, ...patch },
    };
    this.emit();
  }

  updateCharacter(patch: Partial<CharacterConfig>): void {
    this.state = {
      ...this.state,
      config: {
        ...this.state.config,
        character: { ...this.state.config.character, ...patch },
      },
    };
    this.emit();
  }

  updateFeats(patch: Partial<FeatConfig>): void {
    this.state = {
      ...this.state,
      config: {
        ...this.state.config,
        feats: { ...this.state.config.feats, ...patch },
      },
    };
    this.emit();
  }

  setConfig(config: BuilderConfig): void {
    this.state = { ...this.state, config };
    this.emit();
  }

  /** Replace full builder config (e.g. after D&D Beyond import confirm). */
  replaceConfig(config: BuilderConfig): void {
    this.setConfig(config);
  }

  setScript(script: string): void {
    this.state = {
      ...this.state,
      script,
      scriptDirty: script !== this.state.lastGenerated,
    };
    this.emit();
  }

  markGenerated(script: string): void {
    this.state = {
      ...this.state,
      script,
      lastGenerated: script,
      scriptDirty: false,
    };
    this.emit();
  }
}
