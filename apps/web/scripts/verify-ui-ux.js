// Playwright CLI: run-code --filename=apps/web/scripts/verify-ui-ux.js
// Verify Stitch composition and educational distinctions with manual demo fixtures.
async (page) => {
  const checks = [];
  const assert = (condition, label) => { if (!condition) throw new Error(label); checks.push(label); };
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('http://127.0.0.1:4173');
  const stack = page.getByRole('table', { name: 'Memoria Stack', exact: true });
  await stack.waitFor();
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await slider.fill('2');
  assert(await page.getByRole('complementary', { name: 'Inspector' }).count() === 0, 'canvas uses three tables without a fixed inspector');
  await stack.getByRole('button', { name: 'Mostrar campos de s2', exact: true }).click();
  const descriptor = await stack.innerText();
  for (const name of ['ptr', 'len', 'cap']) assert(descriptor.includes(name), `String descriptor ${name}`);
  assert(/cap\s+—/.test(descriptor), 'unrecorded capacity stays unknown');
  const heap = page.getByRole('table', { name: 'Memoria Heap', exact: true });
  await heap.getByRole('button', { name: 'Mostrar campos de heap:1', exact: true }).click();
  assert((await heap.innerText()).includes('68 6f 6c 61'), 'heap shows actual UTF-8 bytes');
  assert(!!await page.locator('.react-flow__edge-path').first().getAttribute('marker-end'), 'ownership has a directed arrowhead');
  assert(await page.locator('.cm-invalid-binding').innerText() === 's1', 'moved declaration invalidated without deleting code');
  assert(await page.locator('.cm-execution-gutter').innerText() === '3', 'gutter marks executed line');
  const syntax = await page.locator('.cm-content').evaluate(el => Array.from(el.querySelectorAll('span')).map(s => ({ text: s.textContent, color: getComputedStyle(s).color })));
  assert(syntax.some(s => s.text === 'String' && s.color === 'rgb(94, 234, 212)') && syntax.some(s => s.text === '"hola"' && s.color === 'rgb(196, 181, 253)'), 'Rust syntax colors match reference');
  assert(await page.locator('.cm-scroller').evaluate(el => getComputedStyle(el).overflowX === 'auto'), 'code editor has native horizontal scrolling');
  const source = page.getByRole('textbox', { name: 'Código Rust', exact: true });
  assert(await source.getAttribute('tabindex') === '0' && await source.getAttribute('aria-readonly') === 'false', 'single source stays editable and keyboard accessible');
  const memory = page.getByRole('tab', { name: 'Memoria', exact: true });
  await memory.focus(); await page.keyboard.press('ArrowRight');
  assert(await page.getByRole('tab', { name: 'Lifetimes', exact: true }).getAttribute('aria-selected') === 'true', 'keyboard switches to lifetimes');
  await page.keyboard.press('End');
  assert(await page.getByRole('tab', { name: 'Lifetimes', exact: true }).getAttribute('aria-selected') === 'true', 'End selects lifetimes');
  await page.keyboard.press('Home');
  assert(await memory.getAttribute('aria-selected') === 'true', 'Home returns to memory');
  const consoleTab = page.getByRole('tab', { name: 'Consola', exact: true });
  await consoleTab.click();
  const stdout = page.getByRole('tabpanel', { name: 'Consola', exact: true });
  assert((await stdout.innerText()).includes('(sin salida en stdout)') && !(await stdout.innerText()).includes('fixture'), 'console contains stdout only');
  await consoleTab.focus(); await page.keyboard.press('ArrowRight');
  assert((await page.getByRole('tabpanel', { name: /Diagnósticos/ }).innerText()).includes('advertencias'), 'diagnostics have a separate keyboard-accessible panel');
  await page.keyboard.press('End');
  assert(await page.getByRole('textbox', { name: 'Entrada estándar (stdin)' }).isVisible(), 'Input opens with keyboard');
  const summary = page.locator('button[aria-label="Más opciones"]');
  await summary.click();
  await page.getByRole('button', { name: 'Reducir movimiento', exact: true }).click();
  assert(await page.getByRole('button', { name: 'Reducir movimiento', exact: true }).getAttribute('aria-pressed') === 'true', 'manual reduced-motion control');
  await page.keyboard.press('Escape');
  assert(await summary.evaluate(el => el === document.activeElement && !el.parentElement.open), 'Escape closes options and restores focus');
  for (const width of [1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width}px: no page overflow`);
  }
  await page.setViewportSize({ width: 1280, height: 600 });
  await consoleTab.click();
  await stdout.scrollIntoViewIfNeeded();
  const outputBounds = await stdout.boundingBox();
  assert(outputBounds.y >= 0 && outputBounds.y + outputBounds.height <= 600, '600px height: document scroll keeps output reachable');
  await page.setViewportSize({ width: 1440, height: 1024 });
  return checks;
}
