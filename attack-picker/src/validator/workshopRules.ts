export interface ValidationIssue {
  level: 'error' | 'warn';
  message: string;
}

export interface ValidationReport {
  ok: boolean;
  issues: ValidationIssue[];
}

export interface ParsedWorkshop {
  drac2: string;
  footer: string;
  usesReturn: boolean;
}

const DISCORD_EMBED_COLOR_MAX = 16777215;
const FORBIDDEN_CHARS: Record<string, string> = {
  '\u2014': 'em dash (use ASCII hyphen)',
};

const FOOTER_LEGACY_MARKERS = ['{{embed_color', '{{embed_fields}}', '{{embed_color_line}}'];

export function parseWorkshop(text: string): ParsedWorkshop {
  const lines = text.split(/\r?\n/);
  if (!lines.length || lines[0].trim().toLowerCase() !== 'embed') {
    throw new Error("Workshop file must start with 'embed'");
  }

  const openMatch = text.match(/^<drac2>\s*$/im);
  const closeMatch = text.match(/^<\/drac2>\s*$/im);
  if (!openMatch || !closeMatch || closeMatch.index! <= openMatch.index!) {
    throw new Error('Missing <drac2> or </drac2> line tags');
  }

  const openEnd = openMatch.index! + openMatch[0].length;
  const drac2 = text.slice(openEnd, closeMatch.index!).trim();
  const footer = text.slice(closeMatch.index! + closeMatch[0].length).trim();
  const usesReturn = /^return\s+/m.test(drac2);

  return { drac2, footer, usesReturn };
}

export function staticValidate(text: string): ValidationReport {
  const issues: ValidationIssue[] = [];

  if (!text.trim()) {
    return { ok: false, issues: [{ level: 'error', message: 'Script is empty' }] };
  }

  let parsed: ParsedWorkshop;
  try {
    parsed = parseWorkshop(text);
  } catch (err) {
    return {
      ok: false,
      issues: [{ level: 'error', message: err instanceof Error ? err.message : String(err) }],
    };
  }

  const combined = `${parsed.drac2}\n${parsed.footer}`;

  for (const [char, label] of Object.entries(FORBIDDEN_CHARS)) {
    if (combined.includes(char)) {
      issues.push({ level: 'error', message: `Contains ${label}` });
    }
  }

  if (parsed.drac2.includes('ch.color')) {
    issues.push({ level: 'error', message: 'Uses ch.color (not on AliasCharacter)' });
  }

  for (const token of ['{{', '}}', '<drac2>', '</drac2>']) {
    if (parsed.drac2.includes(token)) {
      issues.push({
        level: 'error',
        message: `drac2 body contains Avrae token ${JSON.stringify(token)} (even in a comment it is evaluated before the code runs - remove it)`,
      });
    }
  }

  if (parsed.usesReturn && parsed.footer) {
    if (/-color\b/i.test(parsed.footer)) {
      issues.push({
        level: 'error',
        message: 'Footer contains -color but drac2 uses return (duplicate embed colour)',
      });
    }
    for (const marker of FOOTER_LEGACY_MARKERS) {
      if (parsed.footer.includes(marker)) {
        issues.push({ level: 'warn', message: `Legacy footer marker ${JSON.stringify(marker)} - remove if using return` });
      }
    }
    if (/^-title\s/m.test(parsed.footer)) {
      issues.push({
        level: 'error',
        message: 'Footer has -title but drac2 returns embed string - delete footer lines',
      });
    }
  }

  if (!parsed.usesReturn && !parsed.footer) {
    issues.push({ level: 'warn', message: 'No return in drac2 and empty footer - embed may be incomplete' });
  }

  if (!parsed.usesReturn && parsed.footer) {
    if (!/^-title\s/m.test(parsed.footer)) {
      issues.push({ level: 'error', message: 'Footer missing -title line' });
    }
    if (!/^-desc\s/m.test(parsed.footer)) {
      issues.push({ level: 'error', message: 'Footer missing -desc line' });
    }
  }

  const colorMatches = [...combined.matchAll(/-color\s+(\d+)/g)].map((m) => Number(m[1]));
  for (const c of colorMatches) {
    if (c < 0 || c > DISCORD_EMBED_COLOR_MAX) {
      issues.push({
        level: 'error',
        message: `Invalid embed colour ${c} (must be 0-${DISCORD_EMBED_COLOR_MAX})`,
      });
    }
  }

  if (colorMatches.length > 1 && new Set(colorMatches).size > 1) {
    issues.push({ level: 'warn', message: `Multiple -color values in file: ${colorMatches.join(', ')}` });
  }

  return {
    ok: !issues.some((i) => i.level === 'error'),
    issues,
  };
}
