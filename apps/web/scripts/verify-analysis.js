// Real Worker in Chrome and controlled HTTP doubles. No compiler/runner is exercised here.
async (page) => {
  const checks = [];
  const assert = (condition, label) => { if (!condition) throw new Error(label); checks.push(label); };
  const exportTrace = async () => {
    const pending = page.waitForEvent('download');
    if (!await page.getByRole('button', { name: 'Exportar traza JSON' }).isVisible()) await page.locator('button[aria-label="Más opciones"]').click();
    await page.getByRole('button', { name: 'Exportar traza JSON' }).click();
    const download = await pending;
    let contents = '';
    for await (const chunk of await download.createReadStream()) contents += chunk.toString();
    return JSON.parse(contents);
  };
  await page.goto('http://127.0.0.1:4173');
  await page.locator('.react-flow').waitFor();
  const pendingDownload = page.waitForEvent('download');
  if (!await page.getByRole('button', { name: 'Exportar traza JSON' }).isVisible()) await page.locator('button[aria-label="Más opciones"]').click();
  await page.getByRole('button', { name: 'Exportar traza JSON' }).click();
  const download = await pendingDownload;
  let text = '';
  for await (const chunk of await download.createReadStream()) text += chunk.toString();
  const fixture = JSON.parse(text);
  const stdin = page.getByRole('textbox', { name: 'Entrada estándar (stdin)' });
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await slider.fill('2');
  await page.locator('input[type=file]').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"snapshots":[]}') });
  await page.getByRole('status').filter({ hasText: 'no cumple el contrato' }).waitFor();
  assert(await slider.inputValue() === '2', 'invalid import preserves cursor and previous trace');
  const inputText = 'primero\r\ná\r\n';
  const pasteExact = async value => {
    await page.getByRole('tab', { name: 'Input', exact: true }).click();
    return stdin.evaluate((element, text) => {
    element.focus();
    element.select();
    const clipboard = new DataTransfer();
    clipboard.setData('text/plain', text);
    element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: clipboard }));
  }, value); };
  await pasteExact(inputText);
  const stdinHash = async value => page.evaluate(async value => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  }, value);
  let calls = 0;
  await page.route('**/api/v1/analyze', async route => {
    calls++;
    const input = route.request().postDataJSON();
    if (input.contractVersion !== '0.2' || input.stdin !== inputText) throw new Error('analysis sends the exact stdin text with contract 0.2');
    const inputHash = await stdinHash(input.stdin);
    const trace = { ...fixture, contractVersion: '0.2', clientRevision: input.clientRevision, stdin: input.stdin, stdinSha256: inputHash };
    await route.fulfill({ json: { contractVersion: '0.2', requestId: 'controlled-ui-test', clientRevision: input.clientRevision, sourceSha256: fixture.sourceSha256, stdinSha256: inputHash, outcome: 'trace', trace } });
  });
  await page.getByRole('button', { name: 'Analizar', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Análisis completo.' }).waitFor();
  assert(await slider.inputValue() === '1', 'accepted HTTP trace opens the first populated snapshot');
  assert((await exportTrace()).stdin === inputText, 'export preserves pasted CRLF and Unicode stdin exactly');
  const imported = await exportTrace();
  await page.locator('input[type=file]').setInputFiles({ name: 'stdin.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(imported)) });
  await page.getByRole('status').filter({ hasText: 'Traza importada y validada.' }).waitFor();
  await slider.fill('2');
  const callsBeforeReplay = calls;
  await slider.fill('1');
  assert(calls === callsBeforeReplay, 'replay after import uses local snapshots and makes no POST');
  const editor = page.getByRole('textbox', { name: 'Código Rust' });
  await editor.fill('fn main() { let edited = 2; }');
  await pasteExact('cambio\r\n');
  assert(await slider.isEnabled(), 'editing either source or stdin preserves old replay');
  await page.getByRole('button', { name: 'Restaurar análisis anterior', exact: true }).click();
  assert((await editor.innerText()).includes('let s2') && (await exportTrace()).stdin === inputText, 'restore recovers source and the exact analyzed stdin');

  await page.unroute('**/api/v1/analyze');
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/api/v1/analyze', async route => { await held; try { await route.fulfill({ status: 503, body: '{}' }); } catch { /* Request already aborted by the edit/cancel. */ } });
  await page.getByRole('button', { name: 'Analizar', exact: true }).click();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).waitFor();
  await pasteExact('nuevo stdin\r\n');
  await page.getByRole('status').filter({ hasText: 'cambió stdin' }).waitFor();
  release();
  assert(await page.getByRole('button', { name: 'Analizar', exact: true }).isVisible(), 'editing cancels request and ends loading');
  assert((await editor.innerText()).includes('let s2') && await stdin.inputValue() === 'nuevo stdin\n' && await slider.isEnabled(), 'editing stdin retains the edit and preserves previous replay');
  assert(await page.locator('.react-flow').count() === 1 && await page.getByText('Resultado anterior', { exact: true }).isVisible(), 'old memory remains visible and is identified as the previous analysis');
  await page.getByRole('button', { name: 'Restaurar análisis anterior', exact: true }).click();
  assert((await editor.innerText()).includes('let s2') && await slider.isEnabled(), 'restoring the analyzed source and input recovers replay');
  await page.unroute('**/api/v1/analyze');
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
  assert((await page.locator('.cm-step').innerText()) === 'let s2 = s1;', 'UTF-16 highlight matches CRLF and astral Unicode source');
  await page.screenshot({ path: 'output/playwright/unicode-source.png' });
  assert(await page.locator('.cm-local-diagnostic').evaluateAll(elements => elements.every(element => element.title.includes('unused variable'))), 'valid Unicode/CRLF source retains only the imported compiler warning');

  const invalidSource = '// á 😀\r\nfn main() { let n = @; }\r\n';
  const invalidDraft = {
    ...unicode, source: invalidSource, sourceSha256: await hashSource(invalidSource), diagnostics: [],
    snapshots: unicode.snapshots.map(step => ({ ...step, span: null })),
  };
  await page.locator('input[type=file]').setInputFiles({
    name: 'unicode-draft.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(invalidDraft)),
  });
  await page.getByRole('status').filter({ hasText: 'Traza importada y validada.' }).waitFor();
  await page.locator('.cm-local-diagnostic').filter({ hasText: '@' }).first().waitFor();
  assert(await page.getByRole('textbox', { name: 'Código Rust' }).count() === 1, 'one editable field shows local UTF-16 diagnostics with CRLF');
  await editor.fill('fn main() { let n = 2; }');
  await page.waitForFunction(() => document.querySelectorAll('.cm-local-diagnostic').length === 0);
  assert(await page.locator('.cm-local-diagnostic').count() === 0, 'revised draft clears the earlier local diagnostic');
  await page.unroute('**/api/v1/analyze');
  return checks;
}
