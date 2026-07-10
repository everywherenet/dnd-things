import { describe, expect, it } from 'vitest';
import { defaultWorkshopFilename, emitWorkshop } from '../src/generator/emitWorkshop';
import { SWASHBUCKLER_PRESET } from '../src/models/presets';
import { staticValidate } from '../src/validator/workshopRules';

describe('emitWorkshop', () => {
  it('starts with embed and includes drac2 footer pattern', () => {
    const script = emitWorkshop(SWASHBUCKLER_PRESET);
    expect(script.startsWith('embed\n')).toBe(true);
    expect(script).toContain('<drac2>');
    expect(script).toContain('</drac2>');
    expect(script).toContain('-title "{{title}}"');
    expect(script).toContain('-desc "{{desc}}"');
    expect(script).toContain('{{embed_fields}}');
  });

  it('injects weapon keys from config', () => {
    const script = emitWorkshop(SWASHBUCKLER_PRESET);
    expect(script).toContain('"psych"');
    expect(script).toContain('"fire"');
    expect(script).toContain('CRIT_ON = 20');
    expect(script).toContain('CLASS_LEVEL = 7');
    expect(script).toContain('SNEAK_ENABLED = True');
    expect(script).toContain('TWF_ENABLED = True');
  });

  it('passes static validation', () => {
    const script = emitWorkshop(SWASHBUCKLER_PRESET);
    const report = staticValidate(script);
    expect(report.ok).toBe(true);
    expect(report.issues.filter((i) => i.level === 'error')).toHaveLength(0);
  });

  it('builds a safe default filename', () => {
    expect(defaultWorkshopFilename('strike')).toBe('strike-workshop.txt');
    expect(defaultWorkshopFilename('my alias!')).toBe('my-alias-workshop.txt');
  });
});
