// Playwright CLI: run-code --filename=apps/web/scripts/verify-ui-ux.js
// Verify the new Stitch composition and educational distinctions using manual fixtures.
async (page) => {
  const checks = [];
  const assert = (condition, label) => { if (!condition) throw new Error(label); checks.push(label); };
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('http://127.0.0.1:4173');
  await page.locator('.react-flow').waitFor();
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await slider.fill('2');
  const inspector = page.getByRole('complementary', { name: 'Inspector' });
  await inspector.getByRole('heading', { name: 's2', exact: true }).waitFor();
  const stack = await page.getByRole('heading', { name: 'Stack', exact: true }).boundingBox();
  const heap = await page.getByRole('heading', { name: 'Heap', exact: true }).boundingBox();
  const flow = await page.locator('.react-flow').boundingBox();
  assert(stack.x >= flow.x + 12 && heap.x > stack.x + stack.width, 'Stack/Heap separated with unclipped headings');
  assert(await page.getByRole('checkbox', { name: /historial/i }).count() === 0, 'no invented history checkbox');
  const descriptor = page.locator('.react-flow__node[data-id="binding:s2"]');
  for (const name of ['ptr', 'len', 'cap']) assert((await descriptor.innerText()).includes(name), `String descriptor ${name}`);
  assert((await descriptor.innerText()).includes('cap no registrada'), 'capacity is explicitly unknown');
  await descriptor.click();
  assert(await inspector.getByRole('button', { name: 'Selección anterior' }).isDisabled(), 'reselecting the current variable does not create an empty history entry');
  assert((await page.locator('.react-flow__node[data-id="heap:1"]').innerText()).includes('0x68'), 'heap shows UTF-8 bytes');
  assert(!!await page.locator('.react-flow__edge-path').getAttribute('marker-end'), 'ownership has a directed arrowhead');
  assert(await page.locator('.cm-invalid-binding').innerText() === 's1', 'moved declaration invalidated without deleting code');
  assert(await page.locator('.cm-execution-gutter').innerText() === '3', 'gutter marks the executed line');
  const syntax = await page.locator('.cm-content').evaluate(el => Array.from(el.querySelectorAll('span')).map(s => ({ text: s.textContent, color: getComputedStyle(s).color })));
  assert(syntax.some(s => s.text === 'String' && s.color === 'rgb(94, 234, 212)') && syntax.some(s => s.text === '"hola"' && s.color === 'rgb(196, 181, 253)'), 'Rust type/string syntax colors match reference');
  assert(await page.locator('.cm-scroller').evaluate(el => el.scrollWidth <= el.clientWidth), 'long source lines wrap within the editor');
  await page.getByRole('button', { name: 'Fuente de la traza', exact: true }).click();
  const source = page.getByRole('textbox', { name: 'Código Rust' });
  await source.focus();
  assert(await source.getAttribute('tabindex') === '0' && await source.getAttribute('aria-readonly') === 'true', 'readonly source remains keyboard accessible');
  const properties = inspector.getByRole('tab', { name: 'Propiedades', exact: true });
  await properties.focus();
  await page.keyboard.press('ArrowRight');
  assert(await inspector.getByRole('tab', { name: 'Relaciones' }).getAttribute('aria-selected') === 'true', 'tab selection follows keyboard focus');
  await page.keyboard.press('End');
  assert(await inspector.getByRole('tab', { name: 'Historial' }).getAttribute('aria-selected') === 'true', 'End selects the last inspector tab');
  await page.keyboard.press('Home');
  assert(await properties.getAttribute('aria-selected') === 'true', 'Home selects the first inspector tab');
  await inspector.getByRole('button', { name: 'Ver recurso' }).click();
  await inspector.getByRole('heading', { name: 'heap:1', exact: true }).waitFor();
  await inspector.getByRole('button', { name: 'Selección anterior' }).click();
  await inspector.getByRole('heading', { name: 's2', exact: true }).waitFor();
  await inspector.getByRole('button', { name: 'Selección siguiente' }).click();
  await inspector.getByRole('heading', { name: 'heap:1', exact: true }).waitFor();
  assert(true, 'inspector follows relations with back/forward navigation');
  await inspector.getByRole('button', { name: 'Ver propietario' }).click();
  await inspector.getByRole('tab', { name: 'Historial' }).click();
  await inspector.getByRole('button', { name: /P3 · drop/ }).click();
  assert(await slider.inputValue() === '3', 'entity history seeks the actual event snapshot');
  await slider.fill('2');
  await page.getByRole('tab', { name: /Consola \(stdout\)/ }).click();
  const stdout = page.getByRole('tabpanel', { name: /Consola \(stdout\)/ });
  assert((await stdout.innerText()).includes('(sin salida en stdout)') && !(await stdout.innerText()).includes('fixture'), 'console contains stdout only');
  await page.getByRole('tab', { name: /Diagnósticos/ }).click();
  const diagnostics = page.getByRole('tabpanel', { name: /Diagnósticos/ });
  assert((await diagnostics.innerText()).includes('advertencias') && !(await diagnostics.innerText()).includes('(sin salida en stdout)'), 'diagnostics have their own panel');
  await page.getByRole('tab', { name: 'Eventos', exact: true }).click();
  assert((await page.getByRole('tabpanel', { name: 'Eventos', exact: true }).innerText()).includes('move'), 'execution events have their own panel');
  await page.getByRole('button', { name: 'Reducir movimiento' }).click();
  assert(await page.getByRole('button', { name: 'Reducir movimiento' }).getAttribute('aria-pressed') === 'true', 'manual reduced-motion control');
  for (const width of [1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width}px: no page overflow`);
    assert(await page.getByRole('button', { name: 'Analizar', exact: true }).isVisible(), `${width}px: analyze remains available`);
  }
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.getByRole('tab', { name: /Consola \(stdout\)/ }).click();
  const outputBounds = await stdout.boundingBox();
  const footerBounds = await page.getByRole('contentinfo').boundingBox();
  assert(outputBounds.y + outputBounds.height <= footerBounds.y, '700px height: output fits above playback');
  const touch = await page.context().browser().newContext({ viewport: { width: 320, height: 800 }, hasTouch: true, isMobile: true });
  try {
    const mobile = await touch.newPage();
    await mobile.goto('http://127.0.0.1:4173');
    await mobile.locator('.react-flow').waitFor();
    const touchTargets = await mobile.evaluate(() => ({
      coarse: matchMedia('(pointer: coarse)').matches,
      small: Array.from(document.querySelectorAll('button, select, summary')).filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && !el.disabled && (r.width < 44 || r.height < 44);
      }).map(el => el.getAttribute('aria-label') || el.textContent),
    }));
    assert(touchTargets.coarse && touchTargets.small.length === 0, `touch controls >=44px: ${touchTargets.small.join(', ')}`);
    assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), '320px touch: no page overflow');
  } finally {
    await touch.close();
  }
  await page.setViewportSize({ width: 1440, height: 1024 });
  return checks;
}
