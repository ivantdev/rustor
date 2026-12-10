// Real Worker in Chrome and controlled HTTP doubles. No compiler/runner is exercised here.
async (page) => {
  const checks = [];
  const assert = (condition, label) => { if (!condition) throw new Error(label); checks.push(label); };
  await page.goto('http://127.0.0.1:4173');
  await page.locator('.react-flow').waitFor();
  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar traza JSON' }).click();
  const download = await pendingDownload;
  let text = '';
  for await (const chunk of await download.createReadStream()) text += chunk.toString();
  const fixture = JSON.parse(text);
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await slider.fill('2');
  await page.locator('input[type=file]').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"snapshots":[]}') });
  await page.getByRole('status').filter({ hasText: 'no cumple el contrato' }).waitFor();
  assert(await slider.inputValue() === '2', 'invalid import preserves cursor and previous trace');
  await page.route('**/api/v1/analyze', async route => {
    const input = route.request().postDataJSON();
    await route.fulfill({ json: { contractVersion: '0.1', requestId: 'controlled-ui-test', clientRevision: input.clientRevision, sourceSha256: fixture.sourceSha256, outcome: 'trace', trace: { ...fixture, clientRevision: input.clientRevision } } });
  });
  await page.getByRole('button', { name: 'Analizar', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Análisis completo.' }).waitFor();
  assert(await slider.inputValue() === '0', 'accepted HTTP trace atomically resets cursor');
  await page.getByRole('button', { name: 'Borrador', exact: true }).click();
  const editor = page.getByRole('textbox', { name: 'Código Rust' });
  await page.unroute('**/api/v1/analyze');
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/api/v1/analyze', async route => { await held; try { await route.fulfill({ status: 503, body: '{}' }); } catch { /* Request already aborted by the edit/cancel. */ } });
  await page.getByRole('button', { name: 'Analizar', exact: true }).click();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).waitFor();
  await editor.fill('fn main() { let nuevo = 2; }');
  await page.getByRole('status').filter({ hasText: 'cambió el código' }).waitFor();
  release();
  assert(await page.getByRole('button', { name: 'Analizar', exact: true }).isVisible(), 'editing cancels request and ends loading');
  await page.getByRole('button', { name: 'Fuente de la traza', exact: true }).click();
  assert((await editor.innerText()).includes('let s2'), 'old trace keeps its original source after edit');
  await page.unroute('**/api/v1/analyze');
  await page.getByRole('button', { name: 'Borrador', exact: true }).click();
  await page.route('**/api/v1/analyze', async route => { try { await new Promise(resolve => setTimeout(resolve, 150)); await route.fulfill({ status: 503, body: '{}' }); } catch { /* Aborted by cancel. */ } });
  await page.getByRole('button', { name: 'Analizar', exact: true }).click();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Solicitud cancelada.' }).waitFor();
  assert(await page.getByRole('button', { name: 'Analizar', exact: true }).isVisible(), 'explicit cancellation leaves loading state');
  await page.unroute('**/api/v1/analyze');
  const prefix = '// á 😀\r\n';
  const unicode = { ...fixture, source: prefix + fixture.source.replaceAll('\n', '\r\n') };
  const hashSource = source => page.evaluate(async source => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
    return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  }, source);
  unicode.sourceSha256 = await hashSource(unicode.source);
  const map = span => span ? { start: prefix.length + fixture.source.slice(0, span.start).replaceAll('\n', '\r\n').length, end: prefix.length + fixture.source.slice(0, span.end).replaceAll('\n', '\r\n').length } : null;
  unicode.snapshots = fixture.snapshots.map(s => ({ ...s, span: map(s.span) }));
  unicode.diagnostics = fixture.diagnostics.map(d => ({ ...d, span: map(d.span), related: d.related.map(r => ({ ...r, span: map(r.span) })) }));
  await page.locator('input[type=file]').setInputFiles({ name: 'unicode.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(unicode)) });
  await page.getByRole('status').filter({ hasText: 'Traza importada y validada.' }).waitFor();
  await slider.fill('2');
  await page.getByRole('button', { name: 'Fuente de la traza', exact: true }).click();
  assert((await page.locator('.cm-step').innerText()) === 'let s2 = s1;', 'UTF-16 highlight matches CRLF and astral Unicode source');
  await page.screenshot({ path: 'output/playwright/unicode-source.png' });
  await page.getByText('Validación local (ANTLR)', { exact: true }).click();
  await page.getByText('Validación de sintaxis y soporte completada para el borrador.').waitFor();
  await page.getByText('AST normalizado', { exact: true }).click();
  assert(JSON.parse(await page.locator('details details pre').textContent()).id === 'node:0', 'real Worker returns a normalized AST');

  const invalidSource = '// á 😀\r\nfn main() { let n = @; }\r\n';
  const invalidDraft = {
    ...unicode, source: invalidSource, sourceSha256: await hashSource(invalidSource), diagnostics: [],
    snapshots: unicode.snapshots.map(step => ({ ...step, span: null })),
  };
  await page.locator('input[type=file]').setInputFiles({
    name: 'unicode-draft.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(invalidDraft)),
  });
  await page.getByRole('status').filter({ hasText: 'Traza importada y validada.' }).waitFor();
  const start = invalidSource.indexOf('@');
  await page.getByText(`Rango UTF-16 [${start}, ${start + 1})`).first().waitFor();
  assert(await page.locator('.cm-local-diagnostic').count() === 0, 'draft diagnostics do not mark the trace source');
  await page.getByRole('button', { name: 'Borrador', exact: true }).click();
  await page.locator('.cm-local-diagnostic').filter({ hasText: '@' }).first().waitFor();
  assert(true, 'local UTF-16 diagnostic highlights the correct token with CRLF');
  await editor.fill('fn main() { let n = 2; }');
  await page.getByText('Validación de sintaxis y soporte completada para el borrador.').waitFor();
  assert(await page.locator('.cm-local-diagnostic').count() === 0, 'revised draft clears the earlier local diagnostic');
  await page.unroute('**/api/v1/analyze');
  return checks;
}
