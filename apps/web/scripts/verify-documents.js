// Playwright CLI: run-code --filename=apps/web/scripts/verify-documents.js
// Real HTTP analyses only; isolates browser storage from the existing page.
async (page) => {
  const context = await page.context().browser().newContext();
  const review = await context.newPage();
  const checks = [], errors = [];
  const verify = async (page) => {
    const assert = (ok, label) => { if (!ok) throw Error(label); checks.push(label); };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.goto('http://127.0.0.1:18088');
    await page.locator('[data-canvas-ready="true"]').waitFor();
    const editor = page.getByRole('textbox', { name: 'Código Rust', exact: true });
    const text = () => editor.innerText();
    const select = page.getByRole('combobox', { name: 'Ejemplo didáctico' });
    const slider = page.getByRole('slider', { name: 'Índice del paso' });
    const main = 'fn main() {\n    let dato: u8 = 7;\n    println!("{}", dato);\n}';
    const submit = async () => {
      const response = page.waitForResponse((r) => r.url().endsWith('/api/v1/analyze'));
      await page.getByRole('button', { name: 'Analizar', exact: true }).click();
      const reply = await response;
      if (reply.status() !== 200) throw new Error(`HTTP ${reply.status()}: ${reply.request().postData()}`);
      const request = reply.request().postDataJSON();
      await page.getByRole('status').filter({ hasText: 'Análisis completo.' }).waitFor();
      // Inspect the same validated trace that the UI persisted, avoiding reliance
      // on Chromium retaining a second copy of a streamed network response body.
      const documentId = await page.getByRole('tablist', { name: 'Archivos abiertos' }).locator('[aria-selected="true"]').getAttribute('id');
      const key = documentId === 'documents-tab-main' ? 'latest' : `document:${documentId.replace('documents-tab-', '')}`;
      const handle = await page.waitForFunction(async ({ key, revision, source }) => new Promise((resolve) => {
        const open = indexedDB.open('rustor-workspace', 1);
        open.onerror = () => resolve(false);
        open.onsuccess = () => {
          const db = open.result;
          const read = db.transaction('analysis').objectStore('analysis').get(key);
          read.onsuccess = () => {
            const saved = read.result;
            resolve(saved?.provenance === 'backend' && saved.trace.clientRevision === revision && saved.trace.source === source ? saved.trace : false);
            db.close();
          };
          read.onerror = () => { db.close(); resolve(false); };
        };
      }), { key, revision: request.clientRevision, source: request.source });
      const trace = await handle.jsonValue(); await handle.dispose();
      assert(!!trace, 'real analysis returns a validated, independently persisted trace');
      return trace;
    };
    await editor.fill(main);
    await page.getByRole('tab', { name: 'Input', exact: true }).click();
    await page.getByRole('textbox', { name: 'Entrada estándar (stdin)' }).fill('mi entrada');
    const mainTrace = await submit();
    await slider.fill(String(mainTrace.snapshots.length - 2));
    const mainCursor = await slider.inputValue();
    await editor.focus(); await editor.press('ControlOrMeta+End'); await editor.press('Enter'); await editor.pressSequentially('// borrador main');
    assert((await text()).includes('// borrador main'), 'main draft is editable');
    await select.selectOption('tipos');
    await page.getByRole('tab', { name: 'tipos.rs', exact: true }).waitFor();
    assert(await page.getByRole('tab', { name: 'main.rs', exact: true }).count() === 1, 'opening an example preserves main tab');
    assert((await text()).includes('let byte: u8'), 'example opens its own source');
    assert(await page.getByRole('table', { name: 'Memoria Stack', exact: true }).count() === 0 && await slider.count() === 0, 'new example never displays another file’s trace or steps');
    assert(await page.getByRole('button', { name: 'Restaurar análisis anterior', exact: true }).count() === 0, 'new example cannot restore another file’s source');
    const types = await submit();
    const index = types.snapshots.findIndex((s) => s.runtime?.stack.frames.some((f) => f.locals.some((l) => l.name === 'par')));
    await slider.fill(String(index));
    const stack = page.getByRole('table', { name: 'Memoria Stack', exact: true });
    const scopes = page.getByRole('table', { name: 'Ámbitos y bindings', exact: true });
    for (const [name, type] of [['byte', 'u8'], ['indice', 'usize'], ['entero', 'i32'], ['distancia', 'i64'], ['proporcion', 'f32'], ['s', '&[u8]'], ['texto', '&str']]) {
      for (const table of [stack, scopes]) {
        const row = table.locator('tbody tr').filter({ has: page.getByRole('button', { name, exact: true }) }).first();
        assert(await row.locator('td').first().innerText() === type, `${name} retains ${type} in ${table === stack ? 'stack' : 'scopes'}`);
      }
    }
    const eyes = page.getByRole('button', { name: 'Mover Memoria Stack', exact: true });
    await eyes.click();
    assert(await page.getByText('Mover tabla', { exact: true }).count() === 0 && await page.getByRole('button', { name: 'Mover Memoria Stack a la izquierda' }).count() === 0, 'eyes do not open movement controls');
    const node = page.locator('.react-flow__node[data-id="stack"]');
    const before = await node.getAttribute('style'); await eyes.press('ArrowRight');
    assert(await node.getAttribute('style') !== before, 'eyes retain keyboard movement');
    const collision = await stack.locator('tbody tr').evaluateAll((rows) => rows.filter((row) => {
      const span = row.lastElementChild?.querySelector('span');
      const port = row.querySelector('.react-flow__handle-right[data-active-port="true"]');
      return span && port && span.getBoundingClientRect().right > port.getBoundingClientRect().left;
    }).length);
    assert(collision === 0, 'state text does not overlap right connection ports');
    await page.getByRole('tab', { name: 'main.rs', exact: true }).click();
    await page.getByRole('heading', { name: 'src/main.rs', exact: true }).waitFor();
    assert((await text()).includes('// borrador main') && await slider.inputValue() === mainCursor, 'returning to main restores draft and replay cursor');
    assert(await page.getByText('Ln 5, Col 17', { exact: true }).isVisible(), 'returning to a file restores caret position and its status');
    await page.getByRole('tab', { name: 'Input', exact: true }).click();
    assert(await page.getByRole('textbox', { name: 'Entrada estándar (stdin)' }).inputValue() === 'mi entrada', 'main stdin survives example switching');
    await editor.focus(); await editor.press('ControlOrMeta+z');
    assert(!(await text()).includes('// borrador main'), 'editor undo history survives tab switching');
    await page.getByRole('tab', { name: 'tipos.rs', exact: true }).click();
    await page.getByRole('tab', { name: 'Lifetimes', exact: true }).click();
    assert(await page.getByRole('searchbox', { name: 'Buscar binding' }).count() === 0 && await page.getByRole('combobox', { name: 'Contexto', exact: true }).count() === 0 && await page.getByRole('checkbox', { name: 'Presentes en esta ventana' }).count() === 0, 'timeline omits removed filters');
    const lifetimeTable = page.getByRole('table', { name: /Lifetimes por snapshot/ });
    assert((await lifetimeTable.innerText()).includes('&[u8]'), 'lifetimes shares precise reference types');
    const max = types.snapshots.length - 6;
    await page.getByRole('slider', { name: 'Posición de ventana de lifetimes' }).fill(String(max));
    assert(await lifetimeTable.locator('thead th').count() === 8, 'long traces keep a six-step window');
    await page.getByRole('spinbutton', { name: 'Ir al paso de lifetimes' }).fill('2');
    assert(await slider.inputValue() === '2', 'direct lifetime navigation seeks replay locally');
    await page.getByRole('button', { name: 'Cerrar tipos.rs', exact: true }).click();
    assert((await text()).includes('let dato: u8'), 'closing an example returns to main');
    await select.selectOption('tipos');
    assert((await text()).includes('let byte: u8') && await slider.inputValue() === '2', 'reopening restores example source and independent cursor');
    await page.reload();
    await page.getByRole('tab', { name: 'tipos.rs', exact: true }).waitFor();
    await page.waitForFunction(() => document.querySelector('[id="documents-tab-tipos"]')?.getAttribute('aria-selected') === 'true');
    assert((await text()).includes('let byte: u8') && await slider.inputValue() === '2', 'reload restores active document, source and replay');
    await select.selectOption('recursion'); const recursive = await submit();
    await page.getByRole('tab', { name: 'Lifetimes', exact: true }).click();
    assert(await lifetimeTable.locator('tbody').count() > 4 && recursive.snapshots.length > 30, 'recursive invocations have separate lifetime groups');
    await select.selectOption('hilos'); const threads = await submit();
    assert(threads.snapshots.at(-1).stdout === '24 + 3 = 27\n', 'thread example executes and joins through real API');
    const threadIndex = threads.snapshots.findIndex((s) => s.runtime?.stack.frames.some((f) => f.threadId === 1 && f.name.endsWith('sumar')));
    await slider.fill(String(threadIndex));
    await page.getByRole('tab', { name: 'Memoria', exact: true }).click();
    assert((await stack.innerText()).includes('Hilo 1') && (await scopes.innerText()).includes('Hilo 1'), 'memory scopes and stack identify worker thread');
    await page.getByRole('tab', { name: 'Lifetimes', exact: true }).click();
    assert((await lifetimeTable.innerText()).includes('Hilo 0') && (await lifetimeTable.innerText()).includes('Hilo 1'), 'lifetime contexts distinguish threads');
    await page.screenshot({ path: 'output/playwright/documents-threads.png', fullPage: true });
    const activeTab = page.getByRole('tab', { name: 'hilos.rs', exact: true });
    assert(await activeTab.evaluate((tab) => {
      const bounds = tab.getBoundingClientRect(), list = tab.parentElement.getBoundingClientRect();
      return bounds.left >= list.left - 1 && bounds.right <= list.right + 1;
    }), 'opening a file scrolls its complete tab into view');
    await activeTab.focus(); await activeTab.press('Home');
    assert(await activeTab.getAttribute('aria-selected') === 'true', 'file tab focus does not discard the active editor');
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'src/main.rs', exact: true }).waitFor();
    assert((await text()).includes('let dato: u8'), 'keyboard activates the focused file with Enter');
    const longSource = 'fn main() {\n' + Array.from({ length: 60 }, (_, i) => `    let v${i}: u16 = ${i};`).join('\n') + '\n    let valores = [' + Array.from({ length: 60 }, (_, i) => `v${i}`).join(', ') + '];\n    println!("{}", valores[59]);\n}';
    await editor.fill(longSource); const longTrace = await submit();
    const longIndex = longTrace.snapshots.findLastIndex((step) => step.runtime?.stack.frames.some((f) => f.locals.length >= 60));
    assert(longIndex >= 0 && longTrace.snapshots.length > 60, 'long source creates a real trace with sixty simultaneous bindings');
    await slider.fill(String(longIndex));
    await page.getByRole('tab', { name: 'Lifetimes', exact: true }).click();
    const scroll = page.getByRole('region', { name: 'Timeline de lifetimes, desplazable' });
    assert(await lifetimeTable.locator('tbody tr').count() >= 60 && await lifetimeTable.locator('thead th').count() === 8, 'long traces add scrollable lanes while keeping six step columns');
    const headerTop = await lifetimeTable.locator('thead th').first().evaluate((el) => el.getBoundingClientRect().top);
    await scroll.evaluate((el) => { el.scrollTop = 500; });
    const headerAfter = await lifetimeTable.locator('thead th').first().evaluate((el) => el.getBoundingClientRect().top);
    assert(Math.abs(headerTop - headerAfter) < 2 && await scroll.evaluate((el) => el.scrollTop > 0), 'lifetime headers stay visible while scrolling many bindings');
    await page.setViewportSize({ width: 390, height: 844 });
    await scroll.scrollIntoViewIfNeeded();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'small screens contain horizontal timeline scrolling inside its region');
    await scroll.evaluate((el) => { el.scrollLeft = 300; });
    assert(await scroll.evaluate((el) => el.scrollLeft > 0), 'small screens can explore all timeline columns');
    await page.setViewportSize({ width: 1440, height: 1024 });
    await page.route('**/__axe-documents.js', (route) => route.fulfill({ path: 'apps/web/node_modules/axe-core/axe.min.js', contentType: 'text/javascript' }));
    await page.addScriptTag({ url: '/__axe-documents.js' }); await page.unroute('**/__axe-documents.js');
    const violations = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })));
    assert(!violations.length, `documents and lifetimes pass Axe: ${JSON.stringify(violations)}`);
    await page.screenshot({ path: 'output/playwright/documents-lifetimes.png', fullPage: true });
    assert(!errors.length, `no browser exceptions: ${errors.join('; ')}`);
    return checks;
  };
  try { return await verify(review); }
  catch (error) {
    await review.screenshot({ path: 'output/playwright/documents-failure.png', fullPage: true });
    throw new Error(String(error) + '\nPassed checks: ' + checks.join('; '));
  }
  finally { await context.close(); }
}
