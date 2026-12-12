// Requires the real single-container API/supervisor/worker. No HTTP responses are mocked.
// Playwright CLI: run-code --filename=apps/web/scripts/verify-real-analysis.js
async (page) => {
  const checks = [];
  const assert = (condition, label) => { if (!condition) throw new Error(label); checks.push(label); };
  const errors = [];
  let calls = 0;
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (request.url().includes('/api/v1/analyze')) calls++; });
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.goto('http://127.0.0.1:8088');
  const editor = page.getByRole('textbox', { name: 'Código Rust' });
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await editor.waitFor();
  const submit = async source => {
    await editor.fill(source);
    const pending = page.waitForResponse(response => response.url().endsWith('/api/v1/analyze'));
    await page.getByRole('button', { name: 'Analizar', exact: true }).click();
    const response = await pending;
    assert(response.status() === 200, `real API returns 200 (received ${response.status()}: ${response.status() === 200 ? '' : await response.text()})`);
    await page.getByRole('button', { name: 'Cancelar', exact: true }).waitFor({ state: 'hidden' });
    return response.json();
  };
  const exported = async () => {
    const pending = page.waitForEvent('download');
    if (!await page.getByRole('button', { name: 'Exportar traza JSON' }).isVisible()) await page.locator('button[aria-label="Más opciones"]').click();
    await page.getByRole('button', { name: 'Exportar traza JSON' }).click();
    const download = await pending;
    let text = '';
    for await (const chunk of await download.createReadStream()) text += chunk.toString();
    return JSON.parse(text);
  };
  const firstSource = 'fn main() {\n    let answer = 7;\n    println!("{}", answer);\n}';
  const first = await submit(firstSource);
  await page.getByRole('status').filter({ hasText: 'Análisis completo.' }).waitFor();
  assert(first.outcome === 'trace', 'server generates a trace for the first program');
  await page.getByRole('table', { name: 'Memoria Stack', exact: true }).getByRole('button', { name: 'answer', exact: true }).waitFor();
  assert(await slider.inputValue() === '1', 'new analysis immediately shows its first variable');
  assert(await editor.count() === 1 && await editor.getAttribute('aria-readonly') === 'false', 'exactly one editable code field');
  assert(await page.getByRole('button', { name: 'Fuente de la traza', exact: true }).count() === 0, 'no separate trace-source mode');
  assert(JSON.stringify(await exported()) === JSON.stringify(first.trace), 'displayed/exported trace is exactly the real backend result');
  const secondSource = 'fn main() {\n    let message = String::from("nueva traza");\n    let duplicate = message.clone();\n    println!("{}", duplicate);\n}';
  await editor.fill(secondSource);
  assert(await slider.isEnabled() && await page.locator('.react-flow').count() === 1 && await page.getByText('Resultado anterior', { exact: true }).isVisible(), 'editing preserves old replay and clearly identifies the previous result');
  await page.getByRole('button', { name: 'Restaurar análisis anterior', exact: true }).click();
  assert((await editor.innerText()).includes('let answer') && await slider.isEnabled(), 'last analyzed source and replay can be restored in the same editor');
  const second = await submit(secondSource);
  await page.getByRole('status').filter({ hasText: 'Análisis completo.' }).waitFor();
  await page.getByRole('table', { name: 'Memoria Stack', exact: true }).getByRole('button', { name: 'message', exact: true }).waitFor();
  assert(second.trace.traceId !== first.trace.traceId && second.trace.source === secondSource, 'second program replaces the previous trace');
  assert(JSON.stringify(await exported()) === JSON.stringify(second.trace), 'second export contains the new source and snapshots');
  await page.screenshot({ path: 'output/playwright/real-analysis-loaded.png' });
  const beforeReplay = calls;
  await page.getByRole('button', { name: 'Último paso', exact: true }).click();
  assert((await page.getByRole('tabpanel', { name: /Consola/ }).innerText()).includes('nueva traza'), 'console shows stdout from the new program');
  await page.getByRole('button', { name: 'Primer paso', exact: true }).click();
  await slider.fill('1');
  assert(calls === beforeReplay && await slider.inputValue() === '1', 'replay uses local snapshots without another analysis request');
  await page.getByRole('button', { name: 'Plegar panel de salida' }).click();
  const invalid = await submit('fn main() {\n let a = String::from("hola");\n let b = a;\n println!("{}", a);\n}');
  const diagnostics = page.getByRole('tabpanel', { name: /Diagnósticos/ });
  await diagnostics.waitFor();
  assert(invalid.outcome === 'diagnostics' && invalid.stage === 'compile', 'invalid program receives compiler diagnostics, not a trace');
  assert((await diagnostics.innerText()).includes('E0382'), 'real compiler error automatically opens the diagnostics panel');
  assert(await slider.isEnabled() && await page.locator('.react-flow').count() === 1 && await page.getByText('Resultado anterior', { exact: true }).isVisible(), 'compile failure preserves and identifies the previous result');
  await page.screenshot({ path: 'output/playwright/real-analysis-error.png' });
  const longSource = '// ' + 'horizontal '.repeat(80) + '\nfn main() { let value = 9; }';
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await editor.fill(longSource);
    const scroller = page.locator('.cm-scroller');
    assert(await scroller.evaluate(el => el.scrollWidth > el.clientWidth), `${width}px: long code scrolls horizontally without wrapping`);
    await scroller.hover();
    await page.mouse.wheel(400, 0);
    await page.waitForFunction(() => document.querySelector('.cm-scroller').scrollLeft > 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width}px: code overflow stays inside the editor`);
  }
  await editor.focus();
  await page.keyboard.press('Escape'); await page.keyboard.press('Tab');
  assert(await editor.evaluate(el => el !== document.activeElement), 'Escape then Tab leaves the editor');
  assert(errors.length === 0, `no runtime errors: ${errors.join('; ')}`);
  return checks;
}
