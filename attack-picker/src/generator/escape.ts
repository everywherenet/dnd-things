const EM_DASH = '\u2014';

/** Strip characters that break Avrae embeds or Python literals. */
export function sanitiseLabel(value: string): string {
  return value.replaceAll(EM_DASH, '-').replace(/\r?\n/g, ' ').trim();
}

/** Escape a string for use inside Python double-quoted literals. */
export function pyString(value: string): string {
  const s = sanitiseLabel(value);
  return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** Escape a dict key for Python (alphanumeric + underscore only enforced upstream). */
export function pyKey(key: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
    throw new Error(`Invalid weapon/spell key: ${key}`);
  }
  return `"${key}"`;
}
