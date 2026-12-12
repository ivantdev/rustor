// Playwright CLI: run-code --filename=apps/web/scripts/verify-workspace-recovery.js
// Isolated browser contexts exercise corrupt/denied storage and the no-Popover fallback.
async (page) => {
  const checks = [];
  const assert = (value, label) => { if (!value) throw new Error(label); checks.push(label); };
  const context = await page.context().browser().newContext();
  const review = await context.newPage();
  try {
    await review.goto('http://127.0.0.1:18088');
    await review.locator('[data-canvas-ready="true"]').waitFor();
    await review.waitForFunction(async () => {
      const db = await new Promise(resolve => { const r = indexedDB.open('rustor-workspace', 1); r.onsuccess = () => resolve(r.result); });
      try { return await new Promise(resolve => { const r = db.transaction('analysis').objectStore('analysis').get('latest'); r.onsuccess = () => resolve(!!r.result); }); } finally { db.close(); }
    });
    await review.evaluate(async () => {
      const db = await new Promise(resolve => { const r = indexedDB.open('rustor-workspace', 1); r.onsuccess = () => resolve(r.result); });
      try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction('analysis', 'readwrite'), store = tx.objectStore('analysis');
          const get = store.get('latest');
          get.onsuccess = () => { get.result.trace.sourceSha256 = 'f'.repeat(64); store.put(get.result, 'latest'); };
          tx.oncomplete = resolve; tx.onerror = reject;
        });
      } finally { db.close(); }
      localStorage.setItem('rustor:workspace:v1:draft', JSON.stringify('fn main() { let own = 5; }'));
      localStorage.setItem('rustor:workspace:v1:editor-width', '999999');
      localStorage.setItem('rustor:workspace:v1:camera', '{broken');
    });
    await review.reload();
    await review.locator('[data-canvas-ready="true"]').waitFor();
    assert((await review.getByRole('textbox', { name: 'Código Rust', exact: true }).innerText()).includes('let own = 5'), 'corrupt saved trace does not discard the draft');
    assert(await review.getByRole('separator', { name: 'Ancho del editor' }).getAttribute('aria-valuenow') === '310', 'invalid saved geometry falls back to a usable editor width');
    assert(await review.getByText('Resultado anterior', { exact: true }).isVisible() && await review.getByText('Ejemplo preparado · sin ejecutar', { exact: true }).isVisible(), 'invalid hash is rejected and fallback example is identified honestly');
  } finally { await context.close(); }
  const blockedContext = await page.context().browser().newContext();
  const blocked = await blockedContext.newPage(); const errors = [];
  blocked.on('pageerror', e => errors.push(e.message));
  try {
    await blocked.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
      Object.defineProperty(window, 'indexedDB', { value: undefined });
      delete HTMLElement.prototype.popover;
    });
    await blocked.goto('http://127.0.0.1:18088');
    await blocked.locator('[data-canvas-ready="true"]').waitFor();
    await blocked.getByText('El navegador no permite guardar este espacio de trabajo.', { exact: true }).waitFor();
    const editor = blocked.getByRole('textbox', { name: 'Código Rust', exact: true });
    await editor.fill('fn main() { let offline = 7; }');
    assert(await blocked.getByText('Resultado anterior', { exact: true }).isVisible(), 'denied storage keeps editing and the previous canvas functional');
    await blocked.getByRole('button', { name: 'Limpiar código', exact: true }).click();
    await editor.press('ControlOrMeta+z');
    assert((await editor.innerText()).includes('let offline = 7'), 'clear and undo work even when saving is unavailable');
    const options = blocked.getByRole('button', { name: 'Más opciones', exact: true });
    await options.click();
    assert(await blocked.getByRole('button', { name: 'Importar traza JSON' }).isVisible(), 'options fallback opens without native Popover');
    await blocked.getByRole('heading', { name: 'src/main.rs' }).click();
    assert(!await blocked.getByRole('button', { name: 'Importar traza JSON' }).isVisible(), 'fallback dismisses on outside click');
    await options.click(); await blocked.keyboard.press('Tab'); await blocked.keyboard.press('Escape');
    assert(!await blocked.getByRole('button', { name: 'Importar traza JSON' }).isVisible() && await options.evaluate(el => el === document.activeElement), 'fallback dismisses on Escape and restores focus');
    assert(!errors.length, 'storage failures do not produce uncaught browser errors: ' + errors.join(', '));
  } finally { await blockedContext.close(); }
  return { checks: checks.length, passed: checks };
}
