import { execSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { emitWorkshop } from '../src/generator/emitWorkshop';
import { SWASHBUCKLER_PRESET } from '../src/models/presets';

const AVRAE_DIR = resolve(import.meta.dirname, '../../avrae-aliases');

describe('Swashbuckler preset harness parity', () => {
  it('executes via Python harness without errors', () => {
    const script = emitWorkshop(SWASHBUCKLER_PRESET);
    const path = join(tmpdir(), `attack-picker-${Date.now()}-workshop.txt`);
    writeFileSync(path, script, 'utf-8');

    try {
      const output = execSync(
        `python -m prp.avrae.tools.harness "${path}" --args sa -ac 15`,
        { cwd: AVRAE_DIR, encoding: 'utf-8' },
      );
      expect(output).toContain('OK');
    } finally {
      unlinkSync(path);
    }
  });
});
