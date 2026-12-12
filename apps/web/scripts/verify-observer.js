// Real HTTP/MIR regression. Supply { scanner, tree } from examples/extended-language.
async (page, fixtures) => {
  const checks = [];
  const assert = (value, label) => { if (!value) throw new Error(label); checks.push(label); };
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.goto('http://127.0.0.1:8088');
  await page.evaluate(() => localStorage.setItem('rustor:workspace:v1:view', JSON.stringify('text')));
  await page.reload();
  const tabs = page.getByRole('tablist', { name: 'Vista de memoria' });
  assert(await tabs.getByRole('tab').count() === 2, 'only Memoria and Lifetimes remain');
  assert(await tabs.getByRole('tab', { name: 'Memoria', exact: true }).getAttribute('aria-selected') === 'true', 'old textual preference falls back to Memoria');
  await tabs.getByRole('tab', { name: 'Memoria', exact: true }).focus();
  await page.keyboard.press('End');
  assert(await tabs.getByRole('tab', { name: 'Lifetimes', exact: true }).getAttribute('aria-selected') === 'true', 'End selects Lifetimes');
  await page.keyboard.press('Home');
  await page.getByRole('button', { name: 'Ayuda de Rustor' }).click();
  assert(!/textual/i.test(await page.getByRole('dialog').innerText()), 'help has no removed view');
  await page.keyboard.press('Escape');
  const editor = page.getByRole('textbox', { name: 'Código Rust' });
  const submit = async (source, stdin) => {
    await editor.fill(source);
    await page.getByRole('tab', { name: 'Input', exact: true }).click();
    await page.getByRole('textbox', { name: 'Entrada estándar (stdin)' }).fill(stdin);
    const pending = page.waitForResponse(response => response.url().endsWith('/api/v1/analyze'));
    await page.getByRole('button', { name: 'Analizar', exact: true }).click();
    const response = await pending;
    assert(response.status() === 200, 'real program completes with HTTP 200');
    await page.getByRole('status').filter({ hasText: 'Análisis completo.' }).waitFor();
    return await page.evaluate(async () => {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('rustor-workspace', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const saved = await new Promise((resolve, reject) => {
        const request = db.transaction('analysis').objectStore('analysis').get('latest');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      db.close();
      const trace = saved.trace;
      return {
        count: trace.snapshots.length,
        stdout: trace.snapshots.at(-1).stdout,
        bytes: new TextEncoder().encode(JSON.stringify(trace)).length,
        nodeStep: trace.snapshots.findIndex(step => step.runtime?.heap.locations.filter(value => value.type === 'Adt' && ['RcInner', 'RcBox'].includes(value.value.name)).length === 6),
      };
    });
  };
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  const scanner = await submit(fixtures.scanner, '11\n11000100110\n');
  await page.getByRole('button', { name: 'Último paso', exact: true }).click();
  await page.getByRole('tab', { name: 'Consola', exact: true }).click();
  assert(scanner.stdout === '2\n' && (await page.getByRole('tabpanel', { name: 'Consola', exact: true }).innerText()).includes('2'), 'Scanner exact input outputs 2 in console');
  const tree = await submit(fixtures.tree, '');
  assert(tree.bytes > 7 * 1024 * 1024, 'full tree exceeds previous MIR capture budget');
  const index = tree.nodeStep;
  assert(index > 0, 'six Rc nodes are captured');
  await slider.fill(String(index));
  await page.locator('.react-flow__edge').first().waitFor();
  assert(await page.getByRole('table', { name: 'Memoria Stack', exact: true }).isVisible(), 'real tree is inspectable in memory tables');
  await page.screenshot({ path: 'output/playwright/observer-rc-weak.png', fullPage: true });
  await page.getByRole('button', { name: 'Último paso', exact: true }).click();
  await page.getByRole('tab', { name: 'Consola', exact: true }).click();
  assert((await page.getByRole('tabpanel', { name: 'Consola', exact: true }).innerText()).includes('B has a parent: false'), 'console reaches tree teardown');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Más opciones', exact: true }).click();
  await page.getByRole('button', { name: 'Exportar traza JSON' }).click();
  const download = await pending;
  await download.saveAs('output/playwright/observer-rc-weak.json');
  assert((await download.failure()) === null, 'full trace exports successfully');
  await page.locator('input[type=file]').setInputFiles('output/playwright/observer-rc-weak.json');
  await page.getByRole('status').filter({ hasText: 'Traza importada y validada.' }).waitFor();
  assert(await slider.inputValue() === '0', 'large trace imports and passes schema and hash validation');
  await page.reload();
  await page.getByRole('textbox', { name: 'Código Rust' }).filter({ hasText: 'RefCell' }).waitFor();
  assert(await page.getByRole('slider', { name: 'Índice del paso' }).getAttribute('max') === String(tree.count - 1), 'large real trace persists across reload');
  assert(errors.length === 0, `no browser exceptions: ${errors.join('; ')}`);
  return checks;
}
