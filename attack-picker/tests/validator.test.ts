import { describe, expect, it } from 'vitest';
import { staticValidate } from '../src/validator/workshopRules';

const VALID_MINIMAL = `embed
<drac2>
title = "Test"
desc = "Body"
embed_fields = ""
</drac2>
-title "{{title}}"
-desc "{{desc}}"
{{embed_fields}}
`;

describe('staticValidate', () => {
  it('accepts a valid footer-pattern workshop file', () => {
    const report = staticValidate(VALID_MINIMAL);
    expect(report.ok).toBe(true);
  });

  it('rejects empty script', () => {
    const report = staticValidate('');
    expect(report.ok).toBe(false);
  });

  it('rejects Avrae tokens inside drac2 body', () => {
    const bad = VALID_MINIMAL.replace('title = "Test"', 'title = "{{title}}"');
    const report = staticValidate(bad);
    expect(report.ok).toBe(false);
    expect(report.issues.some((i) => i.message.includes('Avrae token'))).toBe(true);
  });

  it('rejects em dashes', () => {
    const bad = VALID_MINIMAL.replace('Body', 'Body\u2014bad');
    const report = staticValidate(bad);
    expect(report.ok).toBe(false);
  });
});
