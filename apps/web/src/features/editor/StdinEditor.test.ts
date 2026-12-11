import { describe, expect, it } from 'vitest';

import { applyNormalizedEdit, normalizeTextAreaValue } from './StdinEditor';

describe('exact stdin line endings', () => {
  it('normalizes only the textarea view while keeping raw CRLF in session state', () => {
    const raw = 'á\r\n\r\nfin';
    expect(normalizeTextAreaValue(raw)).toBe('á\n\nfin');
    expect(raw).toBe('á\r\n\r\nfin');
  });

  it('preserves untouched mixed line endings when text is edited', () => {
    expect(applyNormalizedEdit('uno\r\ndos\ntres', 'uno\nDOS\ntres')).toBe('uno\r\nDOS\ntres');
  });

  it('uses the nearest existing newline for typed line breaks, or LF for empty input', () => {
    expect(applyNormalizedEdit('uno\r\ndos', 'uno\ndos\nfin')).toBe('uno\r\ndos\r\nfin');
    expect(applyNormalizedEdit('', 'uno\nfin')).toBe('uno\nfin');
  });
});
